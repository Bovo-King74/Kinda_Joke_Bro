import { RoomMotion } from "./RoomMotion";
import { RoomVeil } from "./RoomVeil";
import { pointArt } from "./pointArt";
import { elevationAt } from "../domain/elevation";
import { discovery } from "../domain/discovery";
import Phaser from "phaser";
import Label from "phaser3-rex-plugins/templates/ui/label/Label.js";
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
  prompt?: Label;
  veil?: RoomVeil;
  roomMotion?: RoomMotion;
  atmosphere?: Phaser.GameObjects.Graphics;
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  objects: Phaser.GameObjects.GameObject[] = [];
  actors: Phaser.GameObjects.Sprite[] = [];
  markers: Phaser.GameObjects.Image[] = [];
  ground!: Phaser.GameObjects.Graphics;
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
    this.load.spritesheet("fixtures","/assets/world/fixtures.png",{frameWidth:72,frameHeight:72});
    this.load.atlas("interiors","/assets/world/interiors.png","/assets/world/interiors.json");
    this.load.image("rampa", "/assets/world/ambienti/rampa.webp");
    this.load.atlas("soglie", "/assets/world/ambienti/soglie.webp", "/assets/world/ambienti/soglie.json");
    for (const id of Object.keys(rooms)) {
      if (id !== "ingresso") this.load.image("ambiente-" + id, "/assets/world/ambienti/" + id + ".webp");
    }
    this.load.image("ingresso-galleria", "/assets/world/ingresso-galleria.webp");
    this.load.image("window-light","/assets/world/window-light.png");
    this.load.image("drawers","/assets/world/drawers.png");
    this.load.spritesheet("objects", "/assets/world/objects.png", {frameWidth:48,frameHeight:48});
    this.load.atlas("world-props", "/assets/world/props.png", "/assets/world/props.json");
    const ids = [...heroes.map((h) => h.asset), ...Object.values(npcAssets), ...expansionContent.characters.map(c => c.asset)];
    for (const id of new Set(ids)) {
      this.load.spritesheet(id, `/assets/characters/${id}/atlas.png`, {
        frameWidth: 48,
        frameHeight: 48,
      });
      this.load.json("anim-" + id, `/assets/characters/${id}/animations.json`);
    }
    this.load.image("portrait", "/assets/horcrox/foscarinda/icon_128.png");
    this.load.on("loaderror", (file: Phaser.Loader.File) => {
      console.error("Risorsa non caricata", file.key, file.src);
      this.bridge.onError("Risorsa non caricata: " + file.key);
    });
  }
  create() {
    for (const id of new Set([
      ...heroes.map((h) => h.asset),
      ...Object.values(npcAssets), ...expansionContent.characters.map(c => c.asset),
    ])) {
      const data = this.cache.json.get("anim-" + id);
      if (!this.textures.exists(id)) {
        const g = this.make.graphics({x:0,y:0});
        g.fillStyle(0x282039).fillRoundedRect(12, 6, 24, 35, 6);
        g.fillStyle(0xe4b958).fillCircle(24, 16, 7).fillRect(20, 27, 8, 8);
        g.generateTexture(id,48,48); g.destroy();
        this.textures.get(id).add(0,0,0,0,48,48);
      }
      const texture = this.textures.get(id);
      const animations = {...data?.animations};
      const required = ["pickup","sweep","cook","pushup","read","eat","guitar","speech",
        ...["idle","walk","run"].flatMap(kind=>["down","left","right","up"].map(dir=>kind+"_"+dir))];
      for (const name of required) {
        if (!animations[name]) animations[name] = {frames:[0],durations_ms:[600],loop:true};
      }
      for (const [name, raw] of Object.entries(animations)) {
        const a = raw as {
          frames: number[];
          durations_ms: number[];
          loop: boolean;
        };
        this.anims.create({
          key: id + "-" + name,
          frames: (a.frames?.length ? a.frames : [0]).map((frame, i) => ({
            key: id,
            frame: texture.has(String(frame)) ? frame : 0,
            duration: (a.durations_ms?.[i] || 200) - 1,
          })),
          frameRate: 1000,
          repeat: a.loop ? -1 : 0,
        });
      }
    }
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x443626).fillCircle(8, 8, 7);
    g.lineStyle(1, 0xfae7ad).strokeCircle(8, 8, 6);
    g.fillStyle(0xffe6a1).fillPoints([{x:8,y:2},{x:10,y:6},{x:14,y:8},{x:10,y:10},{x:8,y:14},{x:6,y:10},{x:2,y:8},{x:6,y:6}],true);
    g.generateTexture("inspect-glint",16,16);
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
      const active = this.interactionPoints().filter(q => !["item","key","coins"].includes(q.kind) || !pointStatus(this.bridge.state,q));
      const hit = [...this.markers, ...this.actors]
        .filter(sprite => sprite.visible && sprite.getBounds().contains(p.x, p.y))
        .sort((a, b) => b.depth - a.depth)[0];
      const spritePoint = hit?.getData("point") as Point | undefined;
      const partnerPoint = this.partner?.getBounds().contains(p.x, p.y)
        ? active.find(q => q.kind === "npc" && npcAssets[q.ref] === this.partnerAsset)
        : undefined;
      const point = active.find(
        (q) =>
          Phaser.Math.Distance.Between(
            p.x,
            p.y,
            (q.x * r.width) / 640,
            (q.y * r.height) / 360,
          ) < 25,
      );
      const nearbyDoor = r.doors.find(
        (q) =>
          Phaser.Math.Distance.Between(
            p.x,
            p.y,
            (q.x * r.width) / 640,
            (q.y * r.height) / 360,
          ) < 28,
      );
      const furnishing = this.art?.occluders.filter(o => o.getData("pointId") && o.getBounds().contains(p.x,p.y))
        .sort((a,b)=>b.depth-a.depth)[0];
      const linked = furnishing && active.find(q=>q.id===furnishing.getData("pointId"));
      // In the painted entrance the face of each door is clickable above its threshold.
      const onGalleryDoor = (anchorX: number, halfWidth: number, top: number) =>
        r.id === "ingresso" && p.y >= top && p.y <= 75 * r.height / 360 &&
        Math.abs(p.x - anchorX * r.width / 640) <= halfWidth;
      const portal = this.art?.portals.find(sprite => sprite.getBounds().contains(p.x, p.y));
      const door = nearbyDoor ?? r.doors.find(d => d.to === portal?.getData("destination") || onGalleryDoor(d.x, 19, 53));
      const paintedLock = active.find(q => q.kind === "lock" && onGalleryDoor(q.x, 43, 32));
      const selected = partnerPoint ?? spritePoint ?? point ?? linked ?? paintedLock;
      if (selected) this.go(selected);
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
    this.partner?.destroy(); this.partner = undefined;
    this.prompt?.destroy(); this.atmosphere?.destroy(); this.ground?.destroy();
    this.veil?.destroy(); this.veil=undefined;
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
    this.prompt = new Label(this, {
      background: this.add.rectangle(0, 0, 1, 1, 0x182e26).setStrokeStyle(1, 0xd8bc80),
      icon: this.add.text(0, 0, "E", { fontFamily: "Arial", fontSize: "11px", fontStyle: "bold",
        color: "#182e26", backgroundColor: "#f5dd9f", padding: { x: 4, y: 1 } }),
      text: this.add.text(0, 0, "", { fontFamily: "Arial", fontSize: "12px", color: "#fff3d8" }),
      space: { left: 3, right: 7, top: 3, bottom: 3, icon: 5 },
    });
    this.add.existing(this.prompt);
    this.prompt.setOrigin(.5, 1).layout().setDepth(20000).setScrollFactor(0).setVisible(false);
    if (["bagno4","magazzino"].includes(r.id)) this.veil=new RoomVeil(this,r.id);
    this.atmosphere = this.add.graphics().setDepth(9000);
    const motionLayer = this.add.graphics().setDepth(8800);
    this.objects.push(motionLayer);
    this.roomMotion = new RoomMotion(motionLayer, r, this.art);
    this.ground = this.add.graphics().setDepth(-700);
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
        .text(x, y, discovery(this.bridge.state, d.to) === "blocked" ? "Porte riservate" : rooms[d.to].name.split(" · ")[0], {
          fontFamily: "Arial",
          fontSize: "9px",
          color: "#ffffff",
        })
        .setOrigin(0.5);
      rect.setDepth(y + 3); label.setDepth(y + 4);
      this.objects.push(rect, label);
    }
    this.addPoints();
    const asset = heroes.find((h) => h.id === this.bridge.state.hero)!.asset;
    this.player = this.add
      .sprite(this.bridge.state.x, this.bridge.state.y, asset, 0)
      .setOrigin(0.5, 42 / 48);
    this.player.play(asset + "-idle_down");
    this.cameras.main.setBounds(0, 0, r.width, r.height).setZoom(1.075);
    this.cameraAnchor.x=this.player.x;this.cameraAnchor.y=this.player.y-70;
    this.cameras.main.startFollow(this.cameraAnchor, true, 1, 1);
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
  private interactionPoints() {
    const points = pointsFor(this.bridge.state);
    const guest = coopSession(this.bridge.state);
    const room = rooms[this.roomId];
    const partner = this.partner;
    if (!guest.joined || !partner) return points;
    return points.map(p => p.kind === "npc" && npcAssets[p.ref] === this.partnerAsset
      ? {...p, x:partner.x * 640 / room.width, y:partner.y * 360 / room.height}
      : p);
  }
  addPoints() {
    const r = rooms[this.roomId];
    const points = pointsFor(this.bridge.state);
    this.lastPoints = points.map((p) => p.id + pointStatus(this.bridge.state, p)).join();
    for (const p of points) {
      const x = (p.x * r.width) / 640,
        y = (p.y * r.height) / 360;
      if (["item", "key", "coins"].includes(p.kind) && pointStatus(this.bridge.state, p)) continue;
      if (p.container && !has(this.bridge.state,"open-"+p.id)) continue;
      if (p.kind === "npc" && p.ref !== "leati") {
        const id = npcAssets[p.ref];
        const a = this.add
          .sprite(x, y, id, 0)
          .setOrigin(0.5, 42 / 48);
        a.setDepth(y);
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
        if (p.ref === "spirito") {
          a.setScale(0.44).setPosition(x,y-22);
          const tv = this.add.image(x,y+5,"interiors","crt-green").setOrigin(.5,1).setDisplaySize(45,61).setDepth(y-1);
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
        a.setData("speaker",p.ref).setData("point",p).setData("nameplate",name);
        this.objects.push(name);
      } else {
        const art = pointArt(p);
        const surface = p.furniture !== undefined && this.art?.occluders.find(o=>o.getData("pointId")===p.id);
        const raised = surface && (["item","key","coins"].includes(p.kind) ||
          (r.id === "ingresso" && p.id === "segreto-ingresso"));
        const markerX = p.mount === "east" ? r.width - 14 : raised ? surface.x : x;
        const markerY = p.mount === "north" ? r.height * 75 / 360 - 14 :
          raised ? surface.y - surface.displayHeight * .48 : y - 3;
        const marker = this.add.image(markerX, markerY, art.texture, art.frame)
          .setOrigin(.5,1).setDepth(raised ? surface.depth+1 : y+1);
        marker.setScale(art.width / marker.width);
        this.objects.push(marker);
        marker.setData("point", p);
        this.markers.push(marker);
      }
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
      if (Math.hypot(this.player.x - x, this.player.y - y) < 0.01) done?.();
      else
        this.bridge.onError(
          "Il percorso è occupato. Avvicinati dal passaggio libero.",
        );
    }
  }
  go(p: Point) {
    p = this.interactionPoints().find(live=>live.id===p.id) ?? p;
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
    }, this.direction,this.interactionPoints());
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
    const target = nearestInteraction({...this.bridge.state, x:this.partner.x, y:this.partner.y},undefined,this.interactionPoints().filter(p=>p.kind!=="npc" || npcAssets[p.ref]!==this.partnerAsset));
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
    const asset = heroes.find(h=>h.id===character)?.asset ?? expansionContent.characters.find(c=>c.id===character)?.asset;
    if (!this.partner && !joined) return;
    if (!this.partner || !joined || this.partnerAsset!==asset) {
      this.actors.forEach(actor=>{
        const visible = !joined || npcAssets[actor.getData("speaker")] !== asset;
        actor.setVisible(visible);
        actor.getData("nameplate")?.setVisible(visible);
      });
    }
    if (!joined || !asset) { this.partner?.destroy(); this.partner=undefined; return; }
    if (this.partner && this.partnerAsset===asset) return;
    this.partner?.destroy(); this.partnerAsset=asset;
    const room = rooms[this.roomId];
    const offset = [[22,-12],[-22,-12],[22,12],[-22,12],[0,-16],[0,16]].find(([dx,dy]) =>
      !blocked(room, this.player.x + dx, this.player.y + dy)) ?? [0,0];
    this.partner=this.add.sprite(this.player.x + offset[0],this.player.y + offset[1],asset,0).setOrigin(.5,42/48).setTint(0xd6efff);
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
  private drawGround() {
    const g=this.ground.clear();
    for(const actor of [this.player,...this.actors,this.partner]) {
      if(!actor?.visible || actor.getData("speaker")==="spirito") continue;
      const y=actor.y-elevationAt(this.roomId,actor.x,actor.y);
      g.fillStyle(0x362b26,.13).fillEllipse(actor.x+2,y,25,9);
      g.fillStyle(0x332b28,.24).fillEllipse(actor.x,y,15,5);
    }
    // Only the route selected by the player is marked. Keyboard input clears it.
    if(!this.path.length) return;
    const dest=this.path[this.path.length-1];
    g.lineStyle(1,0x332a21,.9).strokeEllipse(dest.x,dest.y+1,16,7);
    g.lineStyle(1,0xffdfa1,.95).strokeEllipse(dest.x,dest.y,16,7);
    for(let i=2;i<this.path.length-1;i+=3) {
      const p=this.path[i];
      g.fillStyle(0x5d513e,.65).fillCircle(p.x,p.y+1,2);
      g.fillStyle(0xf8dfa1,.85).fillCircle(p.x,p.y,1.3);
    }
  }
  drawAtmosphere(time:number) {
    const g=this.atmosphere; if(!g)return;g.clear();
    const r=rooms[this.roomId],s=this.bridge.state,c=this.cameras.main;
    this.veil?.draw(time,s);
    if (!["scale","bagno3","salotto"].includes(r.id)) return;
    const mist=r.id==="bagno3" && !has(s,'vent-'+r.id);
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
      this.actors.forEach((a) => a.anims.pause());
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
      v = this.path.length ? Math.min(len, speed(s, dash) * dt) : speed(s, dash) * dt;
    const r = rooms[s.room];
    const ox = this.player.x,
      oy = this.player.y;
    if (len) {
      dx = (dx / len) * v;
      dy = (dy / len) * v;
      const slices=Math.ceil(v/3);
      for(let i=0;i<slices;i++){
        if(!blocked(r,this.player.x+dx/slices,this.player.y))this.player.x+=dx/slices;
        if(!blocked(r,this.player.x,this.player.y+dy/slices))this.player.y+=dy/slices;
      }
      this.direction =
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up";
    }
    const tethered = this.partner && Math.hypot(this.player.x-this.partner.x,this.player.y-this.partner.y)>220;
    if (tethered) this.player.setPosition(ox,oy);
    this.updatePartner(dt);
    this.cameraAnchor.x=this.partner ? (this.player.x+this.partner.x)/2 : this.player.x;
    // Leave room for the northern elevation while keeping both players in frame.
    this.cameraAnchor.y=this.partner ? (this.player.y+this.partner.y)/2-25 : this.player.y-70;
    const moving = Math.hypot(this.player.x - ox, this.player.y - oy) > 0.01;
    this.player.play(
      this.time.now < this.gestureUntil ? asset + "-pickup" : asset +
        "-" +
        (moving ? (dash ? "run_" : "walk_") : "idle_") +
        this.direction,
      true,
    );
    this.player.anims.timeScale=moving?speed(s)/100:1;
    const elevation=elevationAt(s.room,this.player.x,this.player.y);
    this.player.setOrigin(.5,(42+elevation)/48).setDepth(this.player.y + elevation + 1);
    s.x = this.player.x;
    s.y = this.player.y;
    const waypoint = this.path[0];
    if (waypoint && Math.hypot(s.x - waypoint.x, s.y - waypoint.y) < 0.001) {
      this.path.shift();
      if (!this.path.length && this.arrival) {
        const done = this.arrival;
        this.arrival = undefined;
        done();
        return;
      }
    }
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
      const view = c.worldView;
      const edge = view.width * 120 / 640;
      this.fog.fillRect(view.left, view.top, edge, view.height);
      this.fog.fillRect(view.right - edge, view.top, edge, view.height);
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
      m.setAlpha(resolved && m.getData("point").kind !== "expansion" ? 0.55 : 1);
      m.setTint(nearby ? 0xffd17d : 0xffffff);
    });
    let label = "";
    const target = nearestInteraction(s, this.direction,this.interactionPoints());
    this.drawGround();
    this.drawAtmosphere(_time);
    this.roomMotion?.update(dt, this.bridge.reduced, this.cameras.main.worldView);
    const solar = (1-Math.cos((s.minutes%1440)*Math.PI/720))/2;
    this.art?.daylight.forEach(light=>light.setAlpha(light.getData("moon") ? .35+.6*(1-solar) : .22+.73*solar));
    this.art?.animated.forEach((p,i)=>{if(this.cameras.main.worldView.contains(p.x,p.y))p.setAngle(this.bridge.reduced?0:p.getData("fan") && has(s,"vent-"+s.room)?_time*.3:Math.sin(_time/1400+i)*.8);});
    this.art?.occluders.forEach(p=>p.setAlpha(p.y>this.player.y && Math.abs(p.x-this.player.x)<p.displayWidth/2 && p.y-this.player.y<p.displayHeight ? .38:1));
    if(target && this.prompt){
      const c=this.cameras.main, verb=target.kind==='door'?(discovery(s,target.door.to)==='blocked'?'Esamina':'Apri'):target.point.kind==='npc'?'Parla':target.point.kind==='item'||target.point.kind==='key'?'Raccogli':'Esamina';
      const tx=target.x*r.width/640, ty=target.y*r.height/360;
      this.ground.lineStyle(1,0x382e24,.9).strokeEllipse(tx,ty+1,25,9);
      this.ground.lineStyle(1,0xffe3a1).strokeEllipse(tx,ty,24,8);
      if (this.prompt.text !== verb) this.prompt.setText(verb).layout();
      this.prompt.setVisible(true).setPosition(Phaser.Math.Clamp(tx-c.scrollX,72,568),Phaser.Math.Clamp(ty-c.scrollY-48,57,320));
    }else this.prompt?.setVisible(false);
    if (target?.kind === "door")
      label = discovery(s,target.door.to) === "blocked" ? "E · Esamina la porta chiusa" : "E · Vai a " + rooms[target.door.to].name;
    else if (target?.kind === "point") label = "E · " + target.point.label;
    if (
      s.room === s.portraitRoom &&
      has(s, "portrait-start") &&
      !s.relics.includes("portrait")
    )
      label += " · Un filo dorato entra qui";
    if (tethered) label = "Avvicina il secondo giocatore con le frecce per proseguire insieme.";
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
