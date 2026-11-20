import Phaser from "phaser";
import { rooms, heroes, npcAssets, type Point } from "../domain/content";
import { has, speed, type State } from "../domain/engine";
import { blocked, pathTo } from "../domain/navigation";
import { pointsFor, nearestInteraction, pointStatus } from "../domain/world";
export interface Bridge {
  state: State;
  paused: boolean;
  reduced: boolean;
  visualEffects: boolean;
  shake: boolean;
  inversion: boolean;
  fov: boolean;
  onInteract: (p: Point) => void;
  onDoor: (to: string) => void;
  onStep: (dt: number, moving: boolean) => void;
  onFoot: () => void;
  onNear: (label: string) => void;
  onReady: () => void;
  onError: (text: string) => void;
}
export class HouseScene extends Phaser.Scene {
  bridge: Bridge;
  player!: Phaser.GameObjects.Sprite;
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  objects: Phaser.GameObjects.GameObject[] = [];
  actors: Phaser.GameObjects.Sprite[] = [];
  markers: Phaser.GameObjects.Rectangle[] = [];
  path: { x: number; y: number }[] = [];
  arrival?: () => void;
  direction = "down";
  roomId = "";
  near = "";
  ready = false;
  dashTime = 0;
  dashCooldown = 0;
  foot = 0;
  safe = 3;
  lastPoints = "";
  touch = { x: 0, y: 0 };
  fog!: Phaser.GameObjects.Graphics;
  idle = 0;
  shadow!: Phaser.GameObjects.Image;
  constructor(b: Bridge) {
    super("house");
    this.bridge = b;
  }
  preload() {
    for (const r of Object.values(rooms))
      this.load.image("room-" + r.id, `/assets/rooms/${r.image}.png`);
    const ids = [...heroes.map((h) => h.asset), ...Object.values(npcAssets)];
    for (const id of new Set(ids)) {
      this.load.spritesheet(id, `/assets/characters/${id}/atlas.png`, {
        frameWidth: 48,
        frameHeight: 48,
      });
      this.load.json("anim-" + id, `/assets/characters/${id}/animations.json`);
    }
    this.load.image("portrait", "/assets/horcrox/foscarinda/icon_128.png");
    this.load.on("loaderror", (f: Phaser.Loader.File) =>
      this.bridge.onError("Risorsa non caricata: " + f.key),
    );
  }
  create() {
    for (const id of new Set([
      ...heroes.map((h) => h.asset),
      ...Object.values(npcAssets),
    ])) {
      const data = this.cache.json.get("anim-" + id);
      for (const [name, raw] of Object.entries(data.animations)) {
        const a = raw as {
          frames: number[];
          durations_ms: number[];
          loop: boolean;
        };
        this.anims.create({
          key: id + "-" + name,
          frames: a.frames.map((frame, i) => ({
            key: id,
            frame,
            duration: a.durations_ms[i] - 1,
          })),
          frameRate: 1000,
          repeat: a.loop ? -1 : 0,
        });
      }
    }
    const g = this.make.graphics({ x: 0, y: 0 });
    for (const [i, color] of [0x718691, 0xb59675, 0x738c68].entries()) {
      g.clear();
      g.fillStyle(0x24252a).fillRect(16, 9, 16, 10);
      g.fillStyle(0xd5b59a).fillRect(18, 17, 12, 10);
      g.fillStyle(color).fillRect(14, 27, 20, 10);
      g.fillStyle(0x292d39).fillRect(17, 37, 6, 5).fillRect(26, 37, 6, 5);
      g.generateTexture("standin-" + i, 48, 48);
    }
    g.destroy();
    this.keys = this.input.keyboard!.addKeys(
      "W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT,E,SPACE",
    ) as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.removeCapture([
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
    ]);
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.bridge.paused) return;
      const p = pointer.positionToCamera(
        this.cameras.main,
      ) as Phaser.Math.Vector2;
      const r = rooms[this.roomId];
      const point = pointsFor(this.bridge.state).find(
        (q) =>
          Phaser.Math.Distance.Between(
            p.x,
            p.y,
            (q.x * r.width) / 640,
            (q.y * r.height) / 360,
          ) < 25,
      );
      const door = r.doors.find(
        (q) =>
          Phaser.Math.Distance.Between(
            p.x,
            p.y,
            (q.x * r.width) / 640,
            (q.y * r.height) / 360,
          ) < 28,
      );
      if (point) this.go(point);
      else if (door) this.goDoor(door.to);
      else this.walk(p.x, p.y);
    });
    this.ready = true;
    this.loadRoom();
    this.bridge.onReady();
  }
  loadRoom() {
    if (!this.ready) return;
    this.objects.forEach((o) => o.destroy());
    this.objects = [];
    this.actors = [];
    this.markers = [];
    this.player?.destroy();
    this.fog?.destroy();
    this.shadow?.destroy();
    this.path = [];
    this.arrival = undefined;
    this.safe = 3;
    this.direction = "down";
    this.roomId = this.bridge.state.room;
    const r = rooms[this.roomId];
    this.objects.push(
      this.add
        .image(0, 0, "room-" + r.id)
        .setOrigin(0)
        .setDisplaySize(r.width, r.height),
    );
    for (const d of r.doors) {
      const x = (d.x * r.width) / 640,
        y = (d.y * r.height) / 360;
      const rect = this.add
        .rectangle(
          x,
          y,
          Math.min(136, Math.max(50, rooms[d.to].name.length * 5 + 12)),
          18,
          0x13252e,
          0.9,
        )
        .setStrokeStyle(2, 0xd8c182);
      const label = this.add
        .text(x, y, rooms[d.to].name.split(" · ")[0], {
          fontFamily: "Arial",
          fontSize: "9px",
          color: "#ffffff",
        })
        .setOrigin(0.5);
      this.objects.push(rect, label);
    }
    this.addPoints();
    const asset = heroes.find((h) => h.id === this.bridge.state.hero)!.asset;
    this.player = this.add
      .sprite(this.bridge.state.x, this.bridge.state.y, asset, 0)
      .setOrigin(0.5, 42 / 48);
    this.player.play(asset + "-idle_down");
    this.cameras.main.setBounds(0, 0, r.width, r.height);
    this.cameras.main.startFollow(this.player, true, 1, 1);
    this.cameras.main.setDeadzone(120, 70);
    this.cameras.main.roundPixels = true;
    if (!this.bridge.reduced) this.cameras.main.fadeIn(250, 0, 0, 0);
    this.fog = this.add.graphics().setDepth(10000);
    this.shadow = this.add
      .image(0, 0, "portrait")
      .setDisplaySize(25, 32)
      .setAlpha(0.65)
      .setVisible(false);
  }
  addPoints() {
    const r = rooms[this.roomId];
    const points = pointsFor(this.bridge.state);
    this.lastPoints = points.map((p) => p.id).join();
    for (const p of points) {
      const x = (p.x * r.width) / 640,
        y = (p.y * r.height) / 360;
      if (p.kind === "npc" && p.ref !== "leati") {
        const id = npcAssets[p.ref];
        const index = p.ref === "baldi" ? 0 : p.ref === "rebecca" ? 1 : 2;
        const a = this.add
          .sprite(x, y, id ?? "standin-" + index, 0)
          .setOrigin(0.5, 42 / 48);
        a.setDepth(y);
        if (id) {
          const special =
            (
              {
                ori: "cook",
                pera: "pushup",
                jb: "read",
                tommaso: "eat",
                creams: "guitar",
                spirito: "speech",
                fosca: "sweep",
              } as Record<string, string>
            )[p.ref] ?? "idle_down";
          a.play(id + "-" + special);
        }
        if (p.ref === "spirito") {
          a.setScale(0.65);
          const tv = this.add
            .rectangle(x, y - 16, 35, 30, 0x171919)
            .setDepth(y - 1);
          this.objects.push(tv);
        }
        this.actors.push(a);
        this.objects.push(a);
        const name = this.add
          .text(
            x,
            y + 5,
            p.ref === "spirito"
              ? "Spirito"
              : String(p.ref).charAt(0).toUpperCase() + String(p.ref).slice(1),
            {
              fontFamily: "Arial",
              fontSize: "10px",
              color: "#fff",
              backgroundColor: "#151719",
              padding: { x: 4, y: 2 },
            },
          )
          .setOrigin(0.5, 0)
          .setDepth(y + 2);
        this.objects.push(name);
      } else {
        const marker = this.add
          .rectangle(x, y, 6, 6, p.kind === "relic" ? 0xe5c273 : 0xf8f1d6)
          .setDepth(y + 1);
        this.objects.push(marker);
        marker.setData("point", p);
        this.markers.push(marker);
      }
    }
    // Cameos retain their own identity and never duplicate the selected hero.
    const cameo = (
      {
        scale: "nanni",
        salotto: "mef",
        camera2: "sbanghe",
        ingresso: "orfy",
      } as Record<string, string>
    )[r.id];
    if (cameo && cameo !== this.bridge.state.hero) {
      const h = heroes.find((h) => h.id === cameo)!;
      const x = r.width * 0.63,
        y = r.height * 0.73;
      const a = this.add
        .sprite(x, y, h.asset)
        .setOrigin(0.5, 42 / 48)
        .setDepth(y)
        .play(h.asset + "-idle_down");
      const label = this.add
        .text(x, y + 5, h.name, {
          fontFamily: "Arial",
          fontSize: "9px",
          backgroundColor: "#151719",
          padding: { x: 3, y: 2 },
        })
        .setOrigin(0.5, 0)
        .setDepth(y + 1);
      this.objects.push(a, label);
      this.actors.push(a);
    }
  }
  walk(x: number, y: number, done?: () => void) {
    if (!this.ready || !this.player) {
      this.bridge.onError("Attendi il caricamento della stanza.");
      return;
    }
    const r = rooms[this.roomId];
    this.path = pathTo(r, this.player.x, this.player.y, x, y);
    this.arrival = done;
    if (!this.path.length) {
      if (Math.hypot(this.player.x - x, this.player.y - y) < 24) done?.();
      else
        this.bridge.onError(
          "Il percorso è occupato. Avvicinati dal passaggio libero.",
        );
    }
  }
  go(p: Point) {
    if (!this.ready || !this.player) {
      this.bridge.onError("Attendi il caricamento della stanza.");
      return;
    }
    const r = rooms[this.roomId];
    const x = (p.x * r.width) / 640,
      y = (p.y * r.height) / 360;
    // Stop beside a speaker: the interaction anchor is not a place to stand.
    if (p.kind === "npc") {
      for (const [dx, dy] of [
        [-30, 12],
        [30, 12],
        [0, 34],
        [0, -34],
      ]) {
        if (
          !blocked(r, x + dx, y + dy) &&
          pathTo(r, this.player.x, this.player.y, x + dx, y + dy).length
        ) {
          this.walk(x + dx, y + dy, () => this.bridge.onInteract(p));
          return;
        }
      }
    }
    this.walk(x, y, () => this.bridge.onInteract(p));
  }
  goDoor(to: string) {
    if (!this.ready || !this.player) {
      this.bridge.onError("Attendi il caricamento della stanza.");
      return;
    }
    const r = rooms[this.roomId],
      d = r.doors.find((d) => d.to === to);
    if (d)
      this.walk((d.x * r.width) / 640, (d.y * r.height) / 360, () =>
        this.bridge.onDoor(to),
      );
  }
  stop() {
    this.path = [];
    this.arrival = undefined;
    this.touch = { x: 0, y: 0 };
    this.keys && Object.values(this.keys).forEach((k) => k.reset());
  }
  interact() {
    if (this.bridge.paused || !this.player) return;
    const target = nearestInteraction({
      ...this.bridge.state,
      x: this.player.x,
      y: this.player.y,
    });
    if (target?.kind === "door") this.bridge.onDoor(target.door.to);
    else if (target?.kind === "point") this.bridge.onInteract(target.point);
    else
      this.bridge.onError("Avvicinati a una persona, un oggetto o una porta.");
  }
  update(_time: number, delta: number) {
    if (!this.ready || !this.player) return;
    const s = this.bridge.state;
    const asset = heroes.find((h) => h.id === s.hero)!.asset;
    if (s.room !== this.roomId) {
      this.loadRoom();
      return;
    }
    const dt = Math.min(delta / 1000, 0.05);
    if (this.bridge.paused) {
      this.player.play(asset + "-idle_" + this.direction, true);
      this.player.anims.pause();
      this.actors.forEach((a) => a.anims.pause());
      return;
    }
    this.player.anims.resume();
    this.actors.forEach((a) => a.anims.resume());
    this.safe = Math.max(0, this.safe - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    let dx =
      Number(this.keys.D.isDown || this.keys.RIGHT.isDown) -
      Number(this.keys.A.isDown || this.keys.LEFT.isDown) +
      this.touch.x;
    let dy =
      Number(this.keys.S.isDown || this.keys.DOWN.isDown) -
      Number(this.keys.W.isDown || this.keys.UP.isDown) +
      this.touch.y;
    if (dx || dy) {
      this.path = [];
      this.arrival = undefined;
    } else if (this.path.length) {
      const p = this.path[0];
      dx = p.x - this.player.x;
      dy = p.y - this.player.y;
      if (Math.hypot(dx, dy) < 3) {
        this.player.setPosition(p.x, p.y);
        this.path.shift();
        if (!this.path.length) {
          const done = this.arrival;
          this.arrival = undefined;
          done?.();
        }
        dx = dy = 0;
      }
    }
    const inversion =
      s.hero === "mef" &&
      s.moving >= 300 &&
      s.moving % 300 < 30 &&
      this.bridge.inversion &&
      this.safe === 0 &&
      !this.path.length;
    if (inversion) {
      dx *= -1;
      dy *= -1;
    }
    const dash =
      this.keys.SHIFT.isDown && s.hero === "orfy" && this.dashCooldown === 0;
    if (dash) {
      this.dashTime += dt;
      if (this.dashTime >= 3) {
        this.dashTime = 0;
        this.dashCooldown = 8;
      }
    } else if (!this.keys.SHIFT.isDown && this.dashTime > 0) {
      this.dashCooldown = 8;
      this.dashTime = 0;
    }
    const len = Math.hypot(dx, dy),
      v = speed(s, dash) * dt;
    const r = rooms[s.room];
    const ox = this.player.x,
      oy = this.player.y;
    if (len) {
      dx = (dx / len) * v;
      dy = (dy / len) * v;
      if (!blocked(r, ox + dx, oy)) this.player.x += dx;
      if (!blocked(r, this.player.x, oy + dy)) this.player.y += dy;
      this.direction =
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up";
    }
    const moving = Math.hypot(this.player.x - ox, this.player.y - oy) > 0.01;
    this.player.play(
      asset +
        "-" +
        (moving ? (dash ? "run_" : "walk_") : "idle_") +
        this.direction,
      true,
    );
    this.player.setDepth(this.player.y + 1);
    s.x = this.player.x;
    s.y = this.player.y;
    if (moving) {
      this.idle = 0;
      this.foot += dt;
      if (this.foot > 0.32) {
        this.foot = 0;
        this.bridge.onFoot();
      }
    } else this.idle += dt;
    this.shadow
      .setPosition(this.player.x + 30, this.player.y)
      .setDepth(this.player.y)
      .setVisible(
        s.relics.includes("portrait") &&
          !has(s, "truth") &&
          this.idle >= 10 &&
          this.idle < 13 &&
          !this.bridge.reduced,
      );
    this.fog.clear();
    if (
      this.bridge.fov &&
      !this.bridge.reduced &&
      s.hero === "orfy" &&
      s.moving >= 240 &&
      s.moving % 240 < 30 &&
      this.safe === 0
    ) {
      const c = this.cameras.main;
      this.fog.fillStyle(0x101010, 0.65);
      this.fog.fillRect(c.scrollX, c.scrollY, 120, 360);
      this.fog.fillRect(c.scrollX + 520, c.scrollY, 120, 360);
    }
    if (
      this.bridge.shake &&
      !this.bridge.reduced &&
      s.hero === "nanni" &&
      s.moving >= 180 &&
      s.moving % 180 < 20 &&
      this.safe === 0
    )
      this.cameras.main.shake(40, 0.0005);
    this.bridge.onStep(dt, moving);
    // Environmental recovery is a domain transaction; mirror its safe position
    // before the next frame writes the player's coordinates back to the save.
    if (s.x !== this.player.x || s.y !== this.player.y) {
      this.player.setPosition(s.x, s.y);
      this.stop();
    }
    this.markers.forEach((m) => {
      const nearby =
        s.hero === "nanni" &&
        Math.hypot(m.x - this.player.x, m.y - this.player.y) <= 48;
      const resolved = pointStatus(s, m.getData("point") as Point);
      m.setAlpha(resolved ? 0.35 : 1);
      m.setFillStyle(nearby ? 0xffd17d : 0xf8f1d6);
      m.setSize(nearby ? 10 : 6, nearby ? 10 : 6);
    });
    let label = "Cammina con WASD o frecce · E per interagire";
    const target = nearestInteraction(s);
    if (target?.kind === "door")
      label = "E · Vai a " + rooms[target.door.to].name;
    else if (target?.kind === "point") label = "E · " + target.point.label;
    if (
      s.room === s.portraitRoom &&
      has(s, "portrait-start") &&
      !s.relics.includes("portrait")
    )
      label += " · Un filo dorato entra qui";
    if (s.exposure > 0) label += ` · Esposizione ${Math.round(s.exposure)}/100`;
    if (label !== this.near) {
      this.near = label;
      this.bridge.onNear(label);
    }
    if (
      pointsFor(s)
        .map((p) => p.id)
        .join() !== this.lastPoints
    ) {
      const route = this.path,
        arrival = this.arrival;
      this.loadRoom();
      this.path = route;
      this.arrival = arrival;
    }
  }
}
