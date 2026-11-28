import { createScenicArt } from "./ScenicArt";
import { elevationAt } from "../domain/elevation";
import { discovery } from "../domain/discovery";
import Phaser from "phaser";
import { buildModularWorld, type WorldArt } from "./ModularWorld";
import { coopSession, expansionContent } from "../domain/expansion";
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
  cameraAnchor = {x:0,y:0};
  partner?: Phaser.GameObjects.Sprite;
  partnerAsset = "";
  gestureUntil = 0;
  art?: WorldArt;
  prompt?: Phaser.GameObjects.Text;
  atmosphere?: Phaser.GameObjects.Graphics;
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  objects: Phaser.GameObjects.GameObject[] = [];
  actors: Phaser.GameObjects.Sprite[] = [];
  markers: Phaser.GameObjects.Image[] = [];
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
    this.load.spritesheet("terrain", "/assets/world/terrain.png", {frameWidth:32,frameHeight:28});
    this.load.atlas("world-props", "/assets/world/props.png", "/assets/world/props.json");
    for (const icon of ["diary", "backpack", "token", "lock", "settings", "dialog"]) this.load.image("point-"+icon, `/assets/icons/icons8/${icon}.png`);
    const ids = [...heroes.map((h) => h.asset), ...Object.values(npcAssets), ...expansionContent.characters.map(c => c.asset)];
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
    createScenicArt(this);
    for (const id of new Set([
      ...heroes.map((h) => h.asset),
      ...Object.values(npcAssets), ...expansionContent.characters.map(c => c.asset),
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
      false, // Never let Phaser prevent native typing or browser button activation.
    ) as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture([Phaser.Input.Keyboard.KeyCodes.UP, Phaser.Input.Keyboard.KeyCodes.DOWN, Phaser.Input.Keyboard.KeyCodes.LEFT, Phaser.Input.Keyboard.KeyCodes.RIGHT]);
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.bridge.paused) return;
      const p = pointer.positionToCamera(
        this.cameras.main,
      ) as Phaser.Math.Vector2;
      const r = rooms[this.roomId];
      const drawn = this.markers.find(m=>m.getBounds().contains(p.x,p.y))?.getData("point") as Point | undefined;
      const speaker = this.actors.find(a=>a.getData("speaker") && a.getBounds().contains(p.x,p.y))?.getData("speaker");
      const point = drawn ?? pointsFor(this.bridge.state).find(
        (q) => q.ref===speaker ||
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
    this.input.on('pointermove',(pointer:Phaser.Input.Pointer)=>{
      if(this.bridge.paused)return;
      const p=pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      this.markers.forEach(m=>m.setData('hover',m.getBounds().contains(p.x,p.y)));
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
    this.partner?.destroy(); this.partner = undefined;
    this.prompt?.destroy(); this.atmosphere?.destroy();
    this.fog?.destroy();
    this.shadow?.destroy();
    this.path = [];
    this.arrival = undefined;
    this.safe = 3;
    this.direction = "down";
    this.roomId = this.bridge.state.room;
    const r = rooms[this.roomId];
    this.art = buildModularWorld(this, r, this.bridge.state);
    this.objects.push(...this.art.objects);
    this.prompt = this.add.text(0, 0, "", {fontFamily:"Georgia",fontSize:"12px",color:"#302419",backgroundColor:"#fff0c5",padding:{x:9,y:6}}).setOrigin(.5,1).setDepth(20000).setVisible(false);
    this.atmosphere = this.add.graphics().setDepth(9000);
    this.addPoints();
    const asset = heroes.find((h) => h.id === this.bridge.state.hero)!.asset;
    this.player = this.add
      .sprite(this.bridge.state.x, this.bridge.state.y, asset, 0)
      .setOrigin(0.5, 42 / 48);
    this.player.play(asset + "-idle_down");
    this.cameras.main.setBounds(0, 0, r.width, r.height);
    this.cameraAnchor.x=this.player.x;this.cameraAnchor.y=this.player.y;
    this.cameras.main.startFollow(this.cameraAnchor, true, .12, .12);
    this.cameras.main.setDeadzone(80, 40);
    this.frameCamera();
    this.scale.off("resize", this.frameCamera, this);
    this.scale.on("resize", this.frameCamera, this);
    this.cameras.main.roundPixels = true;
    if (!this.bridge.reduced) this.cameras.main.fadeIn(250, 0, 0, 0);
    this.fog = this.add.graphics().setDepth(10000);
    this.shadow = this.add
      .image(0, 0, "portrait")
      .setDisplaySize(25, 32)
      .setAlpha(0.65)
      .setVisible(false);
  }
  frameSpeaker(id: string) {
    const r=rooms[this.roomId], p=r.points.find(p=>p.kind==='npc'&&p.ref===id);
    if(!p)return;
    // Keep both participants in view above the accessible conversation panel.
    this.actors.forEach(a=>{
      const speaking=a.getData('speaker')===id;
      a.setData('speaking',speaking);
      if(speaking && this.anims.exists(a.texture.key+'-talk'))a.play(a.texture.key+'-talk');
    });
    this.cameras.main.stopFollow();
    this.cameras.main.centerOn((this.player.x+p.x*r.width/640)/2, p.y*r.height/360+70);
  }
  resumeCamera() {
    if(!this.ready || !this.player)return;
    this.actors.forEach(a=>{a.setData('speaking',false);const routine=a.getData('routine');if(routine)a.play(routine);});
    this.cameras.main.startFollow(this.cameraAnchor,true,.12,.12);
  }
  frameCamera() {
    if (!this.roomId) return;
    const r = rooms[this.roomId];
    const mobile = window.matchMedia("(max-width: 800px)").matches;
    this.cameras.main.setZoom(mobile ? 1.15 : Math.max(this.scale.width / r.width, this.scale.height / r.height));
  }
  addPoints() {
    const r = rooms[this.roomId];
    const points = pointsFor(this.bridge.state);
    this.lastPoints = points.map((p) => p.id + pointStatus(this.bridge.state, p)).join();
    for (const p of points) {
      const x = (p.x * r.width) / 640,
        y = (p.y * r.height) / 360;
      if (["item", "key", "coins"].includes(p.kind) && pointStatus(this.bridge.state, p)) continue;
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
        a.setData("speaker",p.ref).setData("routine",a.anims.currentAnim?.key);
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
        if(p.ref==='leati'||p.kind==='vent') continue;
        const art=p.visual?.asset ?? 'paper';
        const key=this.textures.exists('scenic-'+art)?'scenic-'+art:'scenic-paper';
        if(p.visual?.support && !['none','worktop'].includes(p.visual.support)){
          const support=this.add.image(x,y-5,'scenic-'+p.visual.support).setOrigin(.5,1).setDisplaySize(50,38).setDepth(y-2);
          this.objects.push(support);
        }
        const size=['drawers','counter','bed','sofa','mirror'].includes(art)?48:30;
        const marker = this.add.image(x, y-(p.visual?.support==='worktop'?30:8), key)
          .setOrigin(.5,1).setDisplaySize(size,size).setDepth(y + 1);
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
      a.setData("cameo", cameo).setData("cameoLabel", label);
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
    }, this.direction);
    if (target?.kind === "door") this.bridge.onDoor(target.door.to);
    else if (target?.kind === "point") this.bridge.onInteract(target.point);
    else
      this.bridge.onError("Avvicinati a una persona, un oggetto o una porta.");
  }
  interactPartner() {
    const session = coopSession(this.bridge.state);
    if (this.bridge.paused || !session.joined) return;
    // A key can arrive before the first frame after closing the join panel.
    // Materialize P2 here as well as in update so that first input is not lost.
    this.syncPartner(session.joined, session.character);
    if (!this.partner) return;
    const target = nearestInteraction({...this.bridge.state, x:this.partner.x, y:this.partner.y});
    if (target?.kind === "point") this.bridge.onInteract(target.point);
    else if (target?.kind === "door") this.bridge.onDoor(target.door.to);
  }
  pickupFeedback() {
    if (!this.player) return;
    const asset = heroes.find(h => h.id === this.bridge.state.hero)!.asset;
    this.gestureUntil=this.time.now+420;
    this.player.play(asset + "-pickup");
    if (this.bridge.reduced) return;
    const x=this.player.x, y=this.player.y;
    for(let i=0;i<6;i++) {
      const p=this.add.rectangle(x+(i-3)*3,y-12,3,3,0xffdb7f).setDepth(21000);
      this.tweens.add({targets:p,x:x+(i-3)*8,y:y-35-Math.abs(i-3)*2,alpha:0,duration:380,onComplete:()=>p.destroy()});
    }
  }
  syncPartner(joined: boolean, character: string) {
    // A playable guest replaces their decorative cameo while present as P2.
    this.actors.forEach(actor => {
      const cameo = actor.getData("cameo") as string | undefined;
      if (!cameo) return;
      const visible = !joined || character !== cameo;
      actor.setVisible(visible);
      (actor.getData("cameoLabel") as Phaser.GameObjects.Text).setVisible(visible);
    });
    const asset = heroes.find(h=>h.id===character)?.asset ?? expansionContent.characters.find(c=>c.id===character)?.asset;
    if (!joined || !asset) { this.partner?.destroy(); this.partner=undefined; return; }
    if (this.partner && this.partnerAsset===asset) return;
    this.partner?.destroy(); this.partnerAsset=asset;
    this.partner=this.add.sprite(this.player.x,this.player.y,asset,0).setOrigin(.5,42/48).setTint(0xd6efff);
    this.partner.play(asset+'-idle_down');
  }
  updatePartner(dt:number) {
    if(!this.partner)return;
    this.partner.anims.resume();
    const dx=Number(this.keys.RIGHT.isDown)-Number(this.keys.LEFT.isDown),dy=Number(this.keys.DOWN.isDown)-Number(this.keys.UP.isDown),n=Math.hypot(dx,dy);
    const r=rooms[this.roomId],v=speed(this.bridge.state,false)*dt;
    if(n){const x=this.partner.x+dx/n*v,y=this.partner.y+dy/n*v;
      if(Math.hypot(x-this.player.x,y-this.player.y)<=220){
        if(!blocked(r,x,this.partner.y))this.partner.x=x;
        if(!blocked(r,this.partner.x,y))this.partner.y=y;
      }
    }
    const dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
    const elevation=elevationAt(r.id,this.partner.x,this.partner.y);
    this.partner.play(this.partnerAsset+'-'+(n?'walk_'+dir:'idle_down'),true).setOrigin(.5,(42+elevation)/48).setDepth(this.partner.y+elevation+1);
  }
  drawAtmosphere(time:number) {
    const g=this.atmosphere; if(!g)return;g.clear();
    const r=rooms[this.roomId],s=this.bridge.state,c=this.cameras.main;
    // Esplora leaves a quiet route and a destination footprint in the real scene.
    if(this.path.length){
      g.fillStyle(0xffe4a2,.65);
      this.path.forEach((p,i)=>{if(i%4===0)g.fillCircle(p.x,p.y,2);});
      const end=this.path.at(-1)!;g.lineStyle(2,0xffe4a2,.8).strokeEllipse(end.x,end.y,22,10);
    }
    const mist=['bagno3','bagno4','magazzino'].includes(r.id) && !has(s,'vent-'+r.id);
    for(let i=0;i<(mist?12:5);i++){
      const x=c.scrollX+(i*137+(this.bridge.reduced?0:time/100*(i%2?1:-1))+640)%640;
      const y=c.scrollY+110+(i*47)%230;
      if(mist){g.fillStyle(r.id==='magazzino'?0xd7c89f:0xc4e1d1,.06);g.fillEllipse(x,y,100,30);}
      else {g.fillStyle(0xffd58a,.35);g.fillRect(x,y,1,1);}
    }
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
      this.prompt?.setVisible(false);
      this.partner?.anims.pause();
      this.player.play(asset + "-idle_" + this.direction, true);
      this.player.anims.pause();
      this.actors.forEach((a) => a.getData("speaking") && !this.bridge.reduced ? a.anims.resume() : a.anims.pause());
      return;
    }
    this.player.anims.resume();
    this.actors.forEach((a) => this.cameras.main.worldView.contains(a.x,a.y) ? a.anims.resume() : a.anims.pause());
    this.safe = Math.max(0, this.safe - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    const coop = coopSession(s);
    this.syncPartner(coop.joined, coop.character);
    let dx =
      Number(this.keys.D.isDown || (!coop.joined && this.keys.RIGHT.isDown)) -
      Number(this.keys.A.isDown || (!coop.joined && this.keys.LEFT.isDown)) +
      this.touch.x;
    let dy =
      Number(this.keys.S.isDown || (!coop.joined && this.keys.DOWN.isDown)) -
      Number(this.keys.W.isDown || (!coop.joined && this.keys.UP.isDown)) +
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
    if(this.bridge.paused) return;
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
    if (this.partner && Math.hypot(this.player.x-this.partner.x,this.player.y-this.partner.y)>220) this.player.setPosition(ox,oy);
    this.updatePartner(dt);
    this.cameraAnchor.x=this.partner ? (this.player.x+this.partner.x)/2 : this.player.x;
    this.cameraAnchor.y=this.partner ? (this.player.y+this.partner.y)/2 : this.player.y;
    const moving = Math.hypot(this.player.x - ox, this.player.y - oy) > 0.01;
    this.player.play(
      this.time.now < this.gestureUntil ? asset + "-pickup" : asset +
        "-" +
        (moving ? (dash ? "run_" : "walk_") : "idle_") +
        this.direction,
      true,
    );
    const elevation=elevationAt(s.room,this.player.x,this.player.y);
    this.player.setOrigin(.5,(42+elevation)/48).setDepth(this.player.y + elevation + 1);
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
      const nearby = Math.hypot(m.x - this.player.x, m.y - this.player.y) <= 48;
      const resolved = pointStatus(s, m.getData("point") as Point);
      m.setAlpha(resolved ? 0.65 : 1);
      m.setTint(nearby || m.getData("hover") ? 0xffd17d : 0xffffff);
    });
    let label = "Cammina con WASD o frecce · E per interagire";
    const target = nearestInteraction(s, this.direction);
    this.drawAtmosphere(_time);
    this.art?.animated.forEach((p,i)=>{if(this.cameras.main.worldView.contains(p.x,p.y))p.setAngle(this.bridge.reduced?0:p.getData("fan") && has(s,"vent-"+s.room)?_time*.3:Math.sin(_time/1400+i)*.8);});
    this.art?.occluders.forEach(p=>p.setAlpha(p.y>this.player.y && Math.abs(p.x-this.player.x)<p.displayWidth/2 && p.y-this.player.y<p.displayHeight ? .38:1));
    if(target && this.prompt){
      const verb=target.kind==='door'?'Apri':target.point.kind==='npc'?'Parla': ['item','key','coins'].includes(target.point.kind)?'Prendi': ['craft','storage','dance'].includes(target.point.kind)?'Usa':'Guarda';
      const x=target.x*r.width/640,y=target.y*r.height/360;
      const name=target.kind==='door'?(discovery(s,target.door.to)==='blocked'?'Porta chiusa':rooms[target.door.to].name):target.point.label.replace(/^(Parla con|Prendi|Raccogli|Esamina|Usa) /i,'');
      const c=this.cameras.main, view=c.worldView;
      this.prompt.setText(verb+' · '+name).setVisible(true);
      const half=this.prompt.width/2+8;
      this.prompt.setPosition(Phaser.Math.Clamp(x,view.left+half,view.right-half),Phaser.Math.Clamp(y-55,view.top+70,view.bottom-30));
    }else this.prompt?.setVisible(false);
    if (target?.kind === "door")
      label = discovery(s,target.door.to) === "blocked" ? "E · Esamina la porta chiusa" : "E · Vai a " + rooms[target.door.to].name;
    else if (target?.kind === "point") label = "E · " + target.point.label.replace(/^(Parla con|Prendi|Raccogli|Esamina|Usa) /i,'');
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
        .map((p) => p.id + pointStatus(s, p))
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
