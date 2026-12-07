import { film,soundtrack } from "./screens/film";
import {lightRadius,pointsAura} from "../domain/equipment";
import { maze } from "./screens/maze";
import { fieldGuide } from "./screens/fieldGuide";
import { mountMenuAmbience } from "./menuAmbience";
import { expansion } from "./screens/expansion";
import { tokens, coopSession } from "../domain/expansion";
import { hearts, MAX_HEARTS, hurt, retry, recoverHealth } from "../domain/vitality";
import { discoverExits } from "../domain/discovery";
import { InputContexts, isTextEntry, enterFullscreen } from "./input";
import { saves, download, exportRecovery } from "./screens/saves";
import { options, calibrate, credits } from "./screens/settings";
import { inventory, storage, recipeInfo, crafting } from "./screens/inventory";
import { journal } from "./screens/journal";
import { map, explore } from "./screens/map";
import { talk, hintMenu, showHint, creams } from "./screens/dialogues";
import Phaser from "phaser";
import {
  rooms,
  heroes,
  quests,
  dialogues,
  challenges,
  type Point,
} from "../domain/content";
import {
  fresh,
  has,
  flag,
  note,
  tick,
  travel,
  clockLabel,
  pickup,
  examine,
  decode,
  findPortrait,
  finishDuel,
  finishDance,
  openFinale,
  bossWin,
  grade,
  hour,
  day,
  shower,
  waitUntil,
  type State,
  type Hero,
  type Relic,
} from "../domain/engine";
import { save, PREFIX } from "../domain/save";
import { HouseScene, type Bridge } from "../game/HouseScene";
import { discoverEasterEgg } from "../domain/easterEggs";
import audio from "../../content/audio.json";
import { voiceLines } from "../domain/voiceLines";
import { LeatiGuide } from "../domain/leati";
import { Mixer } from "../audio/Mixer";
import { Challenge } from "./challenges";
import { escapeHtml as esc } from "./shared/html";
import type { Action, Settings } from "./shared/types";
export class App {
  state: State = fresh();
  settings: Settings = {
    subtitles: false,
    muted: false,
    music: 0.25,
    effects: 0.5,
    large: false,
    contrast: false,
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    shake: false,
    distortion: false,
    fov: false,
    latency: 0,
    assist: false,
  };
  mixer = new Mixer();
  guide = new LeatiGuide();
  scene?: HouseScene;
  game?: Phaser.Game;
  bridge?: Bridge;
  challenge: Challenge;
  started = false;
  panelOpen = false;
  currentPanel = "";
  route: string[] = [];
  auto = 0;
  hudClock = 0;
  saveWarning = false;
  beltMarkup = "";
  returnFocus?: HTMLElement;
  inputContexts: InputContexts;
  menuCleanup = () => {};
  pendingCleanup = () => {};
  constructor() {
    try {
      const stored = JSON.parse(
        localStorage.getItem(PREFIX + "settings") ?? "{}",
      );
      for (const k of Object.keys(this.settings) as (keyof Settings)[]) {
        if (
          typeof stored[k] === typeof this.settings[k] &&
          (typeof stored[k] !== "number" || Number.isFinite(stored[k]))
        )
          Object.assign(this.settings, { [k]: stored[k] });
      }
    } catch {}
    this.applySettings();
    document.querySelector("#app")!.innerHTML =
      `<header class="topbar"><h1>KJB Escape Room</h1><div id="belt" class="belt"></div><span id="clock"></span><button id="fullscreen" aria-label="Schermo intero">Schermo intero</button></header><main><div id="welcome"></div><div id="play" hidden><div id="game-frame"><div id="game" tabindex="0" role="img" aria-label="Oikia, esplorazione in pixel art. Usa WASD o frecce, E per interagire, oppure il menu Esplora."></div><div id="loading">Caricamento della Oikia…</div><div id="room-label"></div><div id="world-hud"><div class="vitality"><div id="hearts" aria-label="Punti Aura"></div><span id="token-count"></span></div></div></div><div class="game-bottom"><p id="near"></p><nav aria-label="Comandi del gioco"><button data-nav="explore">Esplora</button><button data-nav="inventory">Zaino · I</button><button data-nav="journal">Diario · R</button><button data-nav="map">Mappa · M</button><button data-nav="expansion">Fuori programma</button><button data-nav="pause">Pausa · Esc</button></nav><div id="status"></div></div><div class="touch-controls" aria-label="Controlli touch"><div class="dpad"><button data-move="0,-1" aria-label="Muovi su">↑</button><button data-move="-1,0" aria-label="Muovi a sinistra">←</button><button data-move="0,1" aria-label="Muovi giù">↓</button><button data-move="1,0" aria-label="Muovi a destra">→</button></div><button id="touch-interact">Interagisci</button></div></div></main><div id="modal-root"></div><div id="toast" role="status" aria-live="polite"></div><footer id="footer">Kinda Joking Bro · Oikia, Bovolone · Un’avventura del gruppo</footer>`;
    this.inputContexts = new InputContexts(this);
    this.challenge = new Challenge({
      panel: (t, b, a) => this.panel(t, b, a),
      close: () => this.close(),
      toast: (t) => this.toast(t),
      mixer: this.mixer,
      difficulty: this.state.difficulty,
      latency: this.settings.latency,
      useAssist: () => {
        this.state.assisted = true;
      },
      sponsors: () => this.state.sponsors,
      consumeSponsor: (id) => {
        if (
          !this.state.sponsors.includes(id) ||
          has(this.state, "sponsor-used-" + id)
        )
          return false;
        flag(this.state, "sponsor-used-" + id);
        this.persist();
        return true;
      },
      precision: () =>
        has(this.state, "pera-help") ||
        (this.state.daily.colaUntil ?? 0) > this.state.active,
      done: (id, score) => this.challengeDone(id, score),
    });
    document.querySelector("#fullscreen")!.addEventListener("click", () => {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      else enterFullscreen(() => this.toast("Schermo intero non disponibile: puoi continuare nella finestra."));
    });
    document.addEventListener("fullscreenchange", () => {
      this.inputContexts.reset();
      this.game?.scale.refresh();
      const button = document.querySelector("#fullscreen")!;
      button.textContent = document.fullscreenElement ? "Esci da schermo intero" : "Schermo intero";
      button.setAttribute("aria-label", button.textContent);
    });
    document
      .querySelectorAll<HTMLButtonElement>("[data-nav], [data-hud]")
      .forEach((b) => (b.onclick = () => this.nav((b.dataset.nav ?? b.dataset.hud)!)));
    document.querySelectorAll<HTMLButtonElement>("[data-move]").forEach((b) => {
      b.onpointerdown = (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        const [x, y] = b.dataset.move!.split(",").map(Number);
        if (this.scene) this.scene.touch = { x, y };
      };
      b.onpointerup = b.onpointercancel = () => {
        if (this.scene) this.scene.touch = { x: 0, y: 0 };
      };
    });
    document
      .querySelector("#touch-interact")!
      .addEventListener("click", () => this.scene?.interact());
    window.addEventListener("keydown", (e) => this.key(e));
    window.addEventListener("blur", () => {
      this.scene?.stop();
      if (this.started && !this.panelOpen) this.pause();
    });
    let resumeOnReturn = false;
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.scene?.stop();
        this.persist();
        if (this.started && !this.panelOpen) this.pause();
        this.mixer.silenceDialogue();
        resumeOnReturn = !this.mixer.paused && !document.querySelector("#challenge-pause");
        this.mixer.pause();
      } else if (resumeOnReturn) {
        resumeOnReturn = false;
        void this.mixer.resume();
      }
    });
    window.addEventListener("pagehide", () => this.persist());
    this.welcome();
  }
  applySettings() {
    if(this.settings.reduced) this.menuCleanup?.();
    this.mixer.muted = this.settings.muted;
    this.mixer.music = Math.max(0, Math.min(1, this.settings.music));
    this.mixer.effects = Math.max(0, Math.min(1, this.settings.effects));
    this.mixer.apply(this.panelOpen);
    document.documentElement.classList.toggle(
      "large-text",
      this.settings.large,
    );
    document.documentElement.classList.toggle(
      "high-contrast",
      this.settings.contrast,
    );
    document.documentElement.classList.toggle(
      "reduced-motion",
      this.settings.reduced,
    );
    if (this.bridge) {
      this.bridge.reduced = this.settings.reduced;
      this.bridge.visualEffects =
        this.settings.shake || this.settings.distortion || this.settings.fov;
      this.bridge.shake = this.settings.shake;
      this.bridge.inversion = this.settings.distortion;
      this.bridge.fov = this.settings.fov;
    }
    try {
      localStorage.setItem(PREFIX + "settings", JSON.stringify(this.settings));
    } catch {}
  }
  welcome() {
    this.menuCleanup();
    this.mixer.silenceDialogue();
    this.mixer.leavePauseMenu(audio.music.explore);
    this.started = false;
    document.querySelector<HTMLElement>("#play")!.hidden = true;
    const el = document.querySelector<HTMLElement>("#welcome")!;
    el.hidden = false;
    el.innerHTML = `
      <div class="welcome-copy">
        <h2>Due minuti.<br>Poi esci.</h2>
        <p>Ritrova i tre HorcRox, decifra le loro parole e apri il portone della Oikia.</p>
        <button class="primary" id="new-game">Entra nella Oikia <span aria-hidden="true">→</span></button>
        <button id="resume">Riprendi una partita</button>
        <div class="welcome-links">
          <button id="welcome-guide">Come si gioca</button>
          <button id="welcome-settings">Impostazioni</button>
          <button id="credits">Crediti e fonti</button>
        </div>
      </div>
      <figure class="welcome-scene">
        <div class="welcome-art">
          <img src="/assets/world/menu-oikia.png" alt="Il portone, il ficus e gli arredi della Oikia">
          <div id="menu-ambience"></div><span class="menu-character" aria-hidden="true"></span>
        </div>
        <figcaption><span>Oikia <small>Bovolone</small></span><div class="welcome-relics">
          ${quests.map(q => `<img src="/assets/horcrox/${q.asset}/icon_128.png" alt="${esc(q.title)}">`).join("")}
        </div></figcaption>
      </figure>`;

    el.querySelector("#new-game")!.addEventListener("click", () =>
      this.selectHero(),
    );
    el.querySelector("#resume")!.addEventListener("click", () =>
      this.saves(false),
    );
    el.querySelector("#welcome-settings")!.addEventListener("click", () =>
      this.options(),
    );
    el.querySelector("#welcome-guide")!.addEventListener("click", () => this.instructions());
    el.querySelector("#credits")!.addEventListener("click", () =>
      this.credits(),
    );
    document.querySelector("#clock")!.textContent = "";
    document.querySelector("#belt")!.innerHTML = "";
    this.beltMarkup = "";
    document.querySelector<HTMLElement>("#footer")!.hidden = false;
    void mountMenuAmbience(el.querySelector<HTMLElement>("#menu-ambience")!, this.settings.reduced).then(cleanup => { if(this.started) cleanup(); else this.menuCleanup = cleanup; }).catch(() => {});
    void this.mixer.play("01_due_minuti");
  }
  private instructions() {
    this.panel("Come si gioca", fieldGuide(), [{ label: "Ho capito", run: () => this.dismiss() }]);
  }
  async selectHero() {
    await this.mixer.unlock();
    void this.mixer.play("01_due_minuti");
    this.panel(
      "Chi entra nella Oikia?",
      `<p>Quattro protagonisti, la stessa storia. Scegli chi esplorerà la casa.</p><div class="hero-select">${heroes.map((h) => `<button data-hero="${h.id}"><img src="/assets/characters/${h.asset}/idle_preview.png" alt=""><strong>${h.name}</strong><span>${h.fullName}</span><span>${h.bonus}</span><small>${h.malus}</small></button>`).join("")}</div><label class="select-label">Difficoltà <select id="difficulty"><option>Relax</option><option selected>Standard</option><option>Caos</option></select></label>`,
      [],
    );
    document.querySelectorAll<HTMLButtonElement>("[data-hero]").forEach(
      (b) =>
        (b.onclick = () => {
          const d = (document.querySelector("#difficulty") as HTMLSelectElement)
            .value as State["difficulty"];
          this.state = fresh(b.dataset.hero as Hero, d);
          this.start();
          this.panel(
            "Due minuti e poi esci",
            `<p>Sei davanti al portone. Apri <strong>Esplora</strong> e scegli «Esamina il poster» per iniziare. Puoi anche camminare con WASD o le frecce e premere E quando sei vicino. Ritrovi la guida in <strong>Pausa → Come si gioca</strong>.</p>`,
            [
              { label: "Ascolta Leati", run: () => this.talk("leati") },
              { label: "Salta intro e gioca", run: () => this.close() },
            ],
          );
          this.speakLeati("intro", () => this.close());
        }),
    );
  }
  start() {
    this.menuCleanup();
    this.guide = new LeatiGuide();
    this.mixer.silenceDialogue();
    if (location.protocol !== "oikia:") enterFullscreen(() => this.toast("Schermo intero non disponibile: la partita continua nella finestra."));
    this.started = true;
    this.route = [];
    document.querySelector<HTMLElement>("#welcome")!.hidden = true;
    document.querySelector<HTMLElement>("#play")!.hidden = false;
    document.querySelector<HTMLElement>("#footer")!.hidden = true;
    this.challenge.h.difficulty = this.state.difficulty;
    this.challenge.h.latency = this.settings.latency;
    if (!this.game) {
      this.bridge = {
        state: this.state,
        paused: true,
        reduced: this.settings.reduced,
        visualEffects: false,
        shake: this.settings.shake,
        inversion: this.settings.distortion,
        fov: this.settings.fov,
        onInteract: (p) => this.interact(p),
        onDoor: (to) => this.door(to),
        onStep: (dt, moving) => {
          if(!hearts(this.state)){this.gameOver();return;}
          const previousRoom = this.state.room;
          const previousHearts = hearts(this.state);
          tick(this.state, dt, moving);
          if (this.state.room !== previousRoom) {
            this.scene?.loadRoom(); this.persist();
            this.guide.roomChanged();
            this.mixer.silenceDialogue();
            this.speakLeati("recovery");
          } else if (hearts(this.state) < previousHearts) {
            this.persist(); void this.mixer.effect("aura_hit");
            this.toast("Esposizione alta · −20 Punti Aura.");
            if(!hearts(this.state)){this.gameOver();return;}
          }
          const s=this.state;
          if(s.room==="magazzino"&&!lightRadius(s)&&!has(s,"fused")&&!s.daily.talismano){
            s.daily.darkSeconds=(s.daily.darkSeconds??0)+dt;
            if(s.daily.darkSeconds>=18){s.daily.darkSeconds=0;this.hazard(10,"Buio prolungato");}
          }else s.daily.darkSeconds=0;
          if(s.room==="bagno4"&&moving&&!s.daily.stivali&&!s.daily.svelto&&
            Math.abs(s.x/rooms.bagno4.width-.5)<.055&&Math.abs(s.y/rooms.bagno4.height-.64)<.035){
            this.hazard(10,"Piastrelle bagnate");
          }
          if (!this.panelOpen && !this.mixer.speaking) {
            const line = this.guide.step(this.state, dt);
            if (line) this.speakLeati(line);
          }
          this.auto += dt;
          this.hudClock += dt;
          if (this.auto >= 15) {
            this.auto = 0;
            this.persist();
          }
          if (
            hour(this.state) >= 20 &&
            hour(this.state) < 20.15 &&
            !has(this.state, "dinner-" + day(this.state)) &&
            !this.panelOpen && !this.scene?.path.length
          ) {
            flag(this.state, "dinner-" + day(this.state));
            this.panel(
              "È ora di cena",
              "<p>Il gruppo si ritrova in Salotto. Gli scambi restano disponibili. Dopo la breve pausa ognuno torna al suo posto.</p>",
              [{ label: "Continua", run: () => this.close() }],
            );
          }
          if (this.hudClock > 0.25) {
            this.hudClock = 0;
            this.hud();
          }
        },
        onFoot: () => {
          void this.mixer.effect(
            ["camera1", "camera2", "piacere"].includes(this.state.room)
              ? "footstep_legno"
              : "footstep_cotto",
          );
        },
        onNear: (t) => {
          document.querySelector("#near")!.textContent = t;
        },
        onReady: () => {
          this.inputContexts.sync(true);
          document.querySelector<HTMLElement>("#loading")!.hidden = true;
          this.hud();
        },
        onError: (t) => this.toast(t),
      };
      this.scene = new HouseScene(this.bridge);
      this.game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: "game",
        width: 640,
        height: 360,
        pixelArt: true,
        roundPixels: true,
        backgroundColor: "#171614",
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        scene: this.scene,
        audio: { noAudio: true },
        banner: false,
      });
    } else {
      this.bridge!.state = this.state;
      this.scene!.loadRoom();
    }
    this.persist(true);
    this.hud();
    void this.mixer.unlock().then(() => this.music());
  }
  music() {
    const track = this.state.finished
      ? "08_bro_apparecchia"
      : this.state.bossRound > 0
        ? "07_pulizie_finali"
        : audio.music.explore;
    if (this.mixer.inPauseMenu) return;
    if (this.mixer.track === track && this.mixer.paused)
      void this.mixer.resume();
    else void this.mixer.play(track);
  }
  hud() {
    if (!this.started) return;
    document.querySelector("#clock")!.textContent = clockLabel(this.state);
    const balance = tokens(this.state);
    const tokenCount = document.querySelector<HTMLElement>("#token-count")!;
    tokenCount.hidden = balance === 0;
    tokenCount.textContent = `${balance} token`;
    const health = hearts(this.state);
    const heartEl = document.querySelector("#hearts")!;
    const amount=pointsAura(this.state);
    heartEl.setAttribute("aria-label",`Punti Aura ${amount} su 100`);
    heartEl.setAttribute("title",`Punti Aura · ${amount}/100`);
    if(heartEl.getAttribute("data-amount")!==String(amount)){
      const previous=heartEl.getAttribute("data-amount");
      heartEl.setAttribute("data-amount",String(amount));
      heartEl.innerHTML=Array.from({length:MAX_HEARTS},(_,i)=>`<span class="aura-crystal"><img src="/assets/icons/aura.png" class="empty" alt=""><img src="/assets/icons/aura.png" alt="" style="clip-path:inset(0 ${100-Math.max(0,Math.min(1,health-i))*100}% 0 0)"></span>`).join("");
      if(previous!==null&&!this.settings.reduced)heartEl.animate([{filter:amount<Number(previous)?"drop-shadow(0 0 8px #f66)":"brightness(1.9)",transform:"scale(1.08)"},{filter:"none",transform:"scale(1)"}],420);
    }
    document.querySelector("#room-label")!.textContent =
      rooms[this.state.room].name;
    const beltMarkup = quests
      .map(
        (q) =>
          `<button class="relic ${this.state.relics.includes(q.id as Relic) ? "owned" : ""}" data-relic="${q.id}" aria-label="${q.title}: ${this.state.words[q.id] ?? (this.state.relics.includes(q.id as Relic) ? "da decifrare" : "da trovare")}"><img src="/assets/horcrox/${q.asset}/icon_32.png" alt=""><span>${this.state.words[q.id] ?? "—"}</span></button>`,
      )
      .join("");
    if (beltMarkup !== this.beltMarkup) {
      document.querySelector("#belt")!.innerHTML = beltMarkup;
      this.beltMarkup = beltMarkup;
      document
        .querySelectorAll<HTMLButtonElement>("[data-relic]")
        .forEach(
          (b) => (b.onclick = () => this.relic(b.dataset.relic as Relic)),
        );
    }
    const h = heroes.find((h) => h.id === this.state.hero)!;
    const period = ({ mef: 300, nanni: 180, sbanghe: 180, orfy: 240 } as const)[
      this.state.hero
    ];
    const warning =
      this.state.moving % period > period - 5
        ? " · Malus fra " +
          Math.ceil(period - (this.state.moving % period)) +
          " s"
        : "";
    document.querySelector("#status")!.textContent =
      `${h.name} · Aura ${Math.round(this.state.aura)} · Zaino ${this.state.inventory.length}/5 · ${this.state.coins} monete${this.state.hero === "orfy" ? " · Scatto: " + (this.scene?.dashCooldown ? Math.ceil(this.scene.dashCooldown) + " s" : "pronto") : ""}${warning}`;
  }
  persist(replace = false) {
    if (!this.started) return;
    try {
      const ok = save(localStorage, "auto", this.state, replace);
      if (!ok && !this.saveWarning) {
        this.saveWarning = true;
        this.toast(
          "Autosave indisponibile o incompatibile: nessun dato precedente eliminato. Usa uno slot manuale o esporta una copia.",
        );
      }
    } catch (e) {
      this.toast("Salvataggio non riuscito. Esporta una copia dal menu Pausa.");
    }
  }
  speakLeati(id: string, finished?: () => void) {
    const body = document.querySelector(".panel-body");
    const showText = () => {
      if (!body) { this.toast("Leati · " + voiceLines[id]); return; }
      if (!body.isConnected) return;
      let caption = body.querySelector(".leati-caption");
      if (!caption) {
        caption = document.createElement("p");
        caption.className = "leati-caption";
        caption.setAttribute("role", "status");
        body.append(caption);
      }
      caption.textContent = voiceLines[id];
    };
    if (this.settings.subtitles) showText();
    void this.mixer.speak(id, this.settings.subtitles ? undefined : finished,
      this.settings.subtitles ? undefined : showText);
  }
  toast(text: string) {
    const el = document.querySelector("#toast")!;
    el.textContent = text;
    el.classList.add("show");
    window.setTimeout(() => {
      if (el.textContent === text) el.classList.remove("show");
    }, 5500);
  }
  private parents: {title:string, show:()=>void, focus:string}[] = [];
  nested(show:()=>void, back:()=>void) {
    const focus = document.activeElement?.textContent ?? "";
    this.parents.push({title:this.currentPanel, show:back, focus});
    show();
  }
  private openerPlace?: Comment;
  private opener?: HTMLButtonElement;
  private openerEvents = new AbortController();
  private restoreOpener() {
    this.openerEvents.abort();
    this.openerEvents = new AbortController();
    if (this.opener && this.openerPlace) this.openerPlace.replaceWith(this.opener);
    this.opener = undefined;
    this.openerPlace = undefined;
  }
  private dismiss() {
    if(this.currentPanel==="Punti Aura esauriti")return;
    this.challenge.stop();
    const parent = this.parents.pop();
    if (parent) {
      parent.show();
      Array.from(document.querySelectorAll<HTMLButtonElement>(".panel button"))
        .find(button=>button.textContent===parent.focus)?.focus();
    }
    else this.close();
  }
  panel(title: string, body: string, actions: Action[]) {
    this.mixer.silenceDialogue();
    const openingChild = this.panelOpen && this.parents.at(-1)?.title === this.currentPanel;
    const trigger = title === this.currentPanel && this.opener ? this.opener : document.activeElement;
    this.restoreOpener();
    if (this.parents.at(-1)?.title === title) this.parents.pop();
    if (!this.panelOpen)
      this.returnFocus = document.activeElement as HTMLElement;
    this.pendingCleanup();
    this.pendingCleanup = () => {};
    document
      .querySelectorAll<HTMLElement>("#app > header, #app > main, #footer")
      .forEach((e) => (e.inert = true));
    this.panelOpen = true;
    this.inputContexts.sync(true);
    this.currentPanel = title;
    if (this.bridge) this.bridge.paused = true;
    this.scene?.stop();
    this.mixer.apply(true);
    const root = document.querySelector("#modal-root")!;
    root.innerHTML = `<div class="modal-shade"><section class="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title"><div class="panel-heading"><h2 id="panel-title">${esc(title)}</h2><button id="close-panel" aria-label="Chiudi pannello">Chiudi</button></div><div class="panel-body">${body}</div><div class="actions">${actions.map((a, i) => `<button data-action="${i}" ${i === 0 ? 'class="primary"' : ""}>${esc(a.label)}</button>`).join("")}</div></section></div>`;
    const closeButton = root.querySelector("#close-panel")!;
    closeButton.addEventListener("click", () => this.dismiss());
    if (trigger instanceof HTMLButtonElement && (openingChild || trigger.matches("[data-nav], [data-hud], [data-relic], #new-game, #resume, #credits, #welcome-settings"))) {
      this.opener = trigger;
      this.openerPlace = document.createComment("comando");
      trigger.replaceWith(this.openerPlace);
      closeButton.before(trigger);
      trigger.addEventListener("click", event => {
        if (trigger !== this.opener) return;
        event.stopImmediatePropagation();
        this.dismiss();
      }, {capture:true, signal:this.openerEvents.signal});
    }
    const shade = root.querySelector(".modal-shade")!;
    shade.addEventListener("click", event => {
      if (event.target === shade && !root.querySelector("#challenge-pause")) { event.stopPropagation(); this.dismiss(); }
    });
    root.querySelectorAll<HTMLButtonElement>(".actions [data-action]").forEach(
      (b) =>
        (b.onclick = () => {
          void this.mixer.effect("ui_confirm");
          actions[Number(b.dataset.action)].run();
          if (this.started) {
            this.persist();
            this.hud();
          }
        }),
    );
    const initialFocus = root.querySelector<HTMLElement>(".pause-location")
      ? root.querySelector<HTMLButtonElement>(".actions .primary")
      : root.querySelector<HTMLElement>(".actions button, .panel-body button, input, #close-panel");
    initialFocus?.focus();
    if (
      this.started &&
      this.state.hero === "mef" && title !== dialogues.leati.speaker &&
      (Object.values(dialogues).some((d) => title.startsWith(d.speaker)) ||
        title.startsWith("JB ·"))
    ) {
      const transcript =
        title +
        ": " +
        (root.querySelector(".panel-body")?.textContent ?? "") +
        " Scelte: " +
        actions.map((a) => a.label).join(" / ");
      if (!this.state.album.includes(transcript))
        this.state.album.push(transcript);
    }
  }
  close() {
    this.mixer.silenceDialogue();
    this.mixer.leavePauseMenu(audio.music.explore);
    this.restoreOpener();
    this.parents = [];
    this.pendingCleanup();
    this.pendingCleanup = () => {};
    this.panelOpen = false;
    document
      .querySelectorAll<HTMLElement>("#app > header, #app > main, #footer")
      .forEach((e) => (e.inert = false));
    this.currentPanel = "";
    document.querySelector("#modal-root")!.innerHTML = "";
    if (this.bridge) this.bridge.paused = !this.started;
    this.scene?.stop();
    this.inputContexts.sync(true);
    this.mixer.apply();
    if (this.started && coopSession(this.state).joined) document.querySelector<HTMLElement>("#game")?.focus();
    else if (this.returnFocus?.isConnected) this.returnFocus.focus();
    else
      document
        .querySelector<HTMLButtonElement>(
          this.started ? '[data-nav="explore"]' : "#new-game",
        )
        ?.focus();
    if (this.started) {
      this.persist();
      this.hud();
      this.music();
    }
  }
  key(e: KeyboardEvent) {
    const target = e.target as HTMLElement;
    if (e.isComposing || this.inputContexts.composing) return;
    if (isTextEntry(target) && e.key !== "Tab" && e.key !== "Escape") return;
    if (this.panelOpen) {
      const toggle: Record<string,string> = {i:"Lo zaino", m:"La Oikia", j:"Diario della Oikia", r:"Diario della Oikia"};
      if (e.key === "Escape" || toggle[e.key.toLowerCase()] === this.currentPanel) {
        e.preventDefault();
        if (!e.repeat) this.dismiss();
        return;
      }
      const panel = document.querySelector(".panel")!;
      if (e.key === "Tab") {
        const focus = [
          ...panel.querySelectorAll<HTMLElement>(
            "button:not(:disabled),input,textarea,select,a[href],[contenteditable=\"true\"],[tabindex=\"0\"]",
          ),
        ];
        const first = focus[0],
          last = focus.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
        return;
      }
      if (["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) return;
      if (/^[1-4]$/.test(e.key)) {
        const b = panel.querySelector<HTMLButtonElement>(
          `.actions [data-action="${Number(e.key) - 1}"]`,
        );
        b?.click();
        e.preventDefault();
      }
      return;
    }
    if (!this.started) return;
    if (
      ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName) ||
      (e.key === " " && target.closest("button, a[href]"))
    )
      return;
    if (
      e.key === " "
    )
      e.preventDefault();
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    if (key === "enter" && coopSession(this.state).joined && !target.closest("button, a[href]")) {
      e.preventDefault();
      this.scene?.interactPartner();
    }
    if (key === "e" || key === " ") this.scene?.interact();
    const shortcuts: Record<string, string> = { i: "inventory", r: "journal", j: "journal", m: "map", escape: "pause" };
    const screen = shortcuts[key];
    if (screen) {
      document.querySelector<HTMLElement>("#game")?.focus({ preventScroll: true });
      this.nav(screen);
    }
  }
  nav(name: string) {
    if (this.panelOpen) { this.dismiss(); return; }
    if (name === "expansion") this.expansion();
    if (name === "explore") this.explore();
    if (name === "inventory") this.inventory();
    if (name === "journal") this.journal();
    if (name === "map") this.map();
    if (name === "pause") this.pause();
  }
  expansion = expansion.bind(this);
  explore = explore.bind(this);
  door(to: string) {
    const error = travel(this.state, to);
    if (error) {
      this.route = [];
      this.toast(error);
      const line = to === "piacere" || to === "bagno4" ? this.guide.failure(to === "piacere" ? "club" : "shower") : undefined;
      if (line && !this.mixer.speaking) this.speakLeati(line);
      return;
    }
    this.guide.roomChanged();
    this.mixer.silenceDialogue();
    discoverExits(this.state);
    void this.mixer.effect("door_open");
    this.scene?.loadRoom();
    this.persist();
    this.hud();
    this.music();
    if (this.route[0] === to) this.route.shift();
    if (this.route.length) this.scene?.goDoor(this.route[0]);
    if (hour(this.state) < 8 && !this.state.keys.includes("torcia"))
      this.panel(
        "La Oikia di notte",
        "<p>La torcia gratuita è nell’Ingresso. Vuoi continuare oppure riposare fino alle 08:00?</p>",
        [
          { label: "Continua a esplorare", run: () => this.close() },
          {
            label: "Riposa fino alle 08:00",
            run: () => {
              this.state.minutes += waitUntil(this.state, 8);
              this.close();
            },
          },
        ],
      );
  }
  map = map.bind(this);
  interact(p: Point) {
    if (this.panelOpen) return;
    this.route = [];
    const s = this.state;
    flag(s, `seen:${s.room}:${p.id}`);
    this.persist();
    void this.mixer.effect("ui_confirm");
    if (p.container && !has(s,"open-"+p.id)) {
      if (p.id === "nutella-alt" && !has(s,"creams-help")) {
        this.toast("Il cassetto è chiuso. Parla con Creams.");
        return;
      }
      flag(s,"open-"+p.id);
      this.scene?.loadRoom();
      this.persist();
      const original = rooms[s.room].points.find(q=>q.id===p.id) ?? p;
      this.panel("Contenitore aperto", `<p>Hai ispezionato ${esc(p.container)}.</p><p>${esc(original.label)}</p>`, [
        {label:"Raccogli",run:()=>{this.close();this.interact(original);}}
      ]);
      return;
    }
    switch (p.kind) {
      case "maze": maze(this);return;
      case "expansion": this.expansion(); return;
      case "easter-egg": {
        const found = discoverEasterEgg(s, String(p.ref));
        if (!found) return;
        if (found.first) void this.mixer.effect("clue_found");
        const e = found.egg;
        this.panel(
          e.title,
          `<p class="small">[PROPOSTA] · Easter egg facoltativo</p>${e.image ? `<img class="egg-art" src="/assets/easter-eggs/${e.image}" alt="${esc(e.alt)}">` : ""}<p>${esc(e.text)}</p>`,
          [{ label: "Conserva il ricordo", run: () => this.close() }],
        );
        this.persist();
        return;
      }
      case "npc":
        if(p.ref==="fosca" && s.keys.includes("medaglia")){
          this.panel("La medaglia della casa","<p>Fosca riconosce il sigillo.</p>",[
            {label:"Consegna la medaglia",run:()=>{s.keys=s.keys.filter(k=>k!=="medaglia");flag(s,"found-medaglia");s.coins++;note(s,"Fosca: il passaggio sotterraneo è nel magazzino. Segui i muri fino alla grata.");this.close();this.toast("Indizio nel diario e una moneta.");}},
            {label:"Parla con Fosca",run:()=>this.talk("fosca")}]);return;
        }
        this.talk(String(p.ref));
        return;
      case "item":
        if (p.id === "nutella-alt" && !has(s, "creams-help")) {
          this.toast(
            "Creams apre il cassetto dopo uno scambio. La Nutella gratuita è nell’armadio di Camera 2.",
          );
          return;
        }
        {
          const previous = s.inventory.length;
          this.toast(pickup(s, String(p.ref)));
          if (s.inventory.length > previous) {
            void this.mixer.effect("item_pickup"); this.scene?.pickupFeedback();
          }
        }
        break;
      case "photo":
        if (s.daily.guests !== day(s)) {
          s.daily.guests = day(s);
          s.coins += 2;
          note(
            s,
            "Foto di gruppo delle 10:00: due monete e un ricordo della visita.",
          );
          if (!s.secrets.includes("ospiti")) s.secrets.push("ospiti");
          void this.mixer.effect("camera_shutter");
          this.toast("Foto di gruppo conservata. +2 monete.");
        } else this.toast("Foto di oggi già conservata.");
        break;
      case "key":
        if (!has(s,"found-"+p.ref) && !s.keys.includes(String(p.ref))) {
          s.keys.push(String(p.ref));
          flag(s,"found-"+p.ref);
          this.toast("Recuperato: " + p.ref);
          void this.mixer.effect("item_pickup");
        } else this.toast("È già fra i tuoi oggetti chiave.");
        break;
      case "coins":
        if (!has(s, p.id)) {
          flag(s, p.id);
          s.coins += Number(p.ref);
          this.toast(`${p.ref} monete recuperate.`);
        } else this.toast("Il cassetto è vuoto.");
        break;
      case "clue":
      case "secret": {
        this.nanniDetail(p.id);
        const text = examine(s, String(p.ref));
        void this.mixer.effect(
          p.ref === "murale" ? "camera_shutter" : "clue_found",
        );
        this.panel(p.label, `<p>${esc(text)}</p>`, [
          { label: "Annotato nel diario", run: () => this.close() },
        ]);
        return;
      }
      case "wait":
        this.waitMenu();
        return;
      case "craft":
        this.crafting();
        return;
      case "storage":
        this.storage(String(p.ref) as "kitchen" | "spirit");
        return;
      case "dance":
        if (!has(s, "sandwich")) {
          this.toast(
            "La radio funziona. Prima consegna a Ori il panino completo.",
          );
          break;
        }
        if (s.relics.includes("pot")) this.relic("pot");
        else this.runChallenge("dance");
        return;
      case "relic":
        this.relic(p.ref as Relic);
        return;
      case "search":
        this.search();
        return;
      case "inspect":
        this.nanniDetail(p.id);
        this.toast(
          s.room === s.portraitRoom
            ? "Un piccolo bordo dorato invita a cercare la cornice."
            : "Polvere e una freccia verso il prossimo bagno.",
        );
        break;
      case "vent":
        if (has(s, "vent-" + s.room)) {
          this.toast("La stanza è aerata.");
          break;
        }
        if (s.room === "bagno3") {
          flag(s, "vent-" + s.room);
        } else s.ventSeconds = s.room === "bagno4" ? 5 : 4;
        this.toast(
          s.ventSeconds
            ? `Ventilazione avviata: ${s.ventSeconds} secondi attivi. La soglia è sicura.`
            : "La foschia si dissolve.",
        );
        void this.mixer.effect("ventilation_start");
        break;
      case "call":
        if (!has(s, "goat-open")) {
          this.toast("Prima parla con Tommaso: Goat ti farà chiamare JB.");
          const line = this.guide.failure("club");
          if (line && !this.mixer.speaking) this.speakLeati(line);
        } else {
          if (shower(s)) {
            s.minutes += 10;
            flag(s, `called-${day(s)}`);
            this.toast(
              "JB finisce la doccia in dieci minuti di gioco. Lo trovi nella sua stanza.",
            );
          } else this.toast("JB è nella Stanza del Piacere.");
        }
        break;
      case "boxes":
        this.boxes();
        return;
      case "dishes":
        this.dishes();
        return;
      case "lock":
        this.lock();
        return;
    }
    this.persist();
    this.hud();
  }
  talk = talk.bind(this);
  hintMenu = hintMenu.bind(this);
  showHint = showHint.bind(this);
  creams = creams.bind(this);
  waitMenu() {
    const s = this.state;
    this.panel(
      "Aspetta quanto vuoi",
      "<p>Il tempo cambia solo dopo la conferma. Gli eventi tornano ogni giorno; non perdi gli oggetti.</p>",
      [
        ...([8, 13, 16, 18, 20, 23] as number[]).map((h) => ({
          label: `Fino alle ${h}:00 · +${Math.ceil(waitUntil(s, h))} min`,
          run: () => {
            s.minutes += waitUntil(s, h);
            this.close();
            this.scene?.loadRoom();
          },
        })),
        {
          label: "Dieci minuti di gioco",
          run: () => {
            s.minutes += 10;
            this.close();
          },
        },
      ],
    );
  }
  nanniDetail(id: string) {
    const s = this.state;
    if (s.hero !== "nanni") return;
    flag(s, "detail-" + s.room + "-" + id);
    if (
      s.flags.filter((f) => f.startsWith("detail-" + s.room + "-")).length >=
        3 &&
      !has(s, "insight-" + s.room)
    ) {
      flag(s, "insight-" + s.room);
      const q = quests.find((q) => !s.words[q.id]);
      if (q) {
        note(s, q.hint[1]);
        this.toast("Intuizione di Nanni: " + q.hint[1]);
      }
    }
  }
  inventory = inventory.bind(this);
  storage = storage.bind(this);
  recipeInfo = recipeInfo.bind(this);
  crafting = crafting.bind(this);
  journal = journal.bind(this);
  relic(id: Relic) {
    const s = this.state,
      q = quests.find((q) => q.id === id)!;
    if (!s.relics.includes(id)) {
      this.toast(
        id === "pot"
          ? "Ori affida la Pentola dopo panino e ballo."
          : id === "book"
            ? "JB consegna il Libro dopo il duello."
            : "Segui la cornice a partire dal chiodo sulle Scale.",
      );
      return;
    }
    const puzzle =
      id === "portrait"
        ? "<p>Una sagoma ferma, una in corsa. Sul retro: <strong>Tu ___ qui.</strong></p><p>Tessere: S · T · A · I · O · R</p>"
        : id === "book"
          ? `<p>Il segnalibro: «I capi parlano per primi».</p><blockquote>${challenges.bookLines.map(esc).join("<br>")}</blockquote>`
          : "<p>Sul fondo della Pentola: <strong>2 · 1 · 12 · 4 · 9</strong></p><p>Sul bordo: A = 1, Z = 26.</p>";
    this.panel(
      q.title,
      `<div class="relic-examine"><img src="/assets/horcrox/${q.asset}/icon_256.png" alt="${q.title}"><div>${puzzle}<form id="decode-form"><label for="word">La parola nascosta</label><input id="word" name="word" maxlength="20" autocomplete="off" value="${esc(s.words[id] ?? "")}"><button class="primary" type="submit">Decifra</button></form><p id="decode-result" role="status">${s.words[id] ? "Parola registrata: " + s.words[id] : ""}</p></div></div>`,
      [],
    );
    document.querySelector("#decode-form")!.addEventListener("submit", (e) => {
      e.preventDefault();
      const answer = (document.querySelector("#word") as HTMLInputElement)
        .value;
      const ok = decode(s, id, answer);
      document.querySelector("#decode-result")!.textContent = ok
        ? "Parola registrata nella cintura: " + q.word
        : "Non è questa. Osserva l’indizio; puoi riprovare senza perdere l’HorcRox.";
      if (ok) {
        void this.mixer.effect("clue_found");
        this.persist();
        this.hud();
      }
    });
  }
  search() {
    const s = this.state;
    if (!has(s, "portrait-start")) {
      this.toast("Sulle Scale c’è un chiodo vuoto: comincia da lì.");
      return;
    }
    if (s.relics.includes("portrait")) {
      this.relic("portrait");
      return;
    }
    if (s.room !== s.portraitRoom) {
      this.panel(
        "La cornice è passata di qui",
        `<p>La freccia di polvere conduce verso <strong>${rooms[s.portraitRoom].name}</strong>. La posizione si ferma quando entri nel bagno giusto.</p>`,
        [{ label: "Segui il filo dorato", run: () => this.map() }],
      );
      return;
    }
    s.portraitLocked = true;
    const correct = (
      {
        bagno1: "specchio",
        bagno2: "nicchia",
        bagno3: "specchio",
        bagno4: "vano asciutto",
      } as Record<string, string>
    )[s.room];
    const spots = rooms[s.room].points
      .filter((p) => p.kind === "inspect")
      .map((p) => String(p.ref));
    const start = (assist: boolean) => {
      if (assist) s.assisted = true;
      let left = 10;
      this.panel(
        "Trova il bordo dorato",
        `<p>Il quadro rimane in questa stanza durante il tentativo. ${assist ? "Nessuna fretta." : "Hai 10 secondi."}</p><p id="search-timer" role="status"></p>`,
        spots.map((p) => ({
          label: p === correct ? p + " · bordo dorato" : p,
          run: () => {
            this.pendingCleanup();
            if (findPortrait(s, p)) {
              void this.mixer.effect("horcrox_found");
              this.persist();
              this.relic("portrait");
            } else {
              this.toast(
                "Niente cornice. +20 secondi di gioco; puoi riprovare.",
              );
              this.search();
            }
          },
        })),
      );
      if (!assist) {
        const t = setInterval(() => {
          if (document.hidden) return;
          left--;
          const e = document.querySelector("#search-timer");
          if (e) e.textContent = left + " secondi";
          if (left <= 0) {
            clearInterval(t);
            s.minutes += 1 / 3;
            this.toast("Il quadro è ancora qui. Riprova, anche senza timer.");
            this.search();
          }
        }, 1000);
        this.pendingCleanup = () => clearInterval(t);
      }
    };
    this.panel(
      "Tre nascondigli",
      "<p>Cerca il dettaglio dorato fra specchio, mobili e nicchie.</p>",
      [
        { label: "Cerca senza timer", run: () => start(true) },
        { label: "Cerca in 10 secondi", run: () => start(false) },
      ],
    );
  }
  duel() {
    if (this.state.relics.includes("book")) {
      this.relic("book");
      return;
    }
    let i = 0;
    const answers: string[] = [];
    void this.mixer.play("04_aura_di_jb");
    const render = () => {
      const q = challenges.duel[i];
      this.panel(
        `JB · Round ${Math.floor(i / 3) + 1} di 2`,
        `<p class="opponent">${esc(q.line)}</p><p>${q.hint}</p><p>Scelta ${(i % 3) + 1} di 3 · Aura ${Math.max(0, 100 - answers.filter((a, j) => a !== challenges.duel[j].answer).length * 15)}</p>`,
        ["Ascolta", "Ribalta la battuta", "Ricorda", "Urla più forte"].map(
          (a) => ({
            label: a,
            run: () => {
              answers.push(a);
              if (a !== q.answer) {
                this.hazard(5,"Risposta sbagliata · −15 Aura duello");
                if(!hearts(this.state))return;
              }
              if (++i === 6) {
                if (finishDuel(this.state, answers)) {
                  void this.mixer.effect("horcrox_found");
                  this.persist();
                  this.relic("book");
                } else
                  this.panel(
                    "JB · Puoi riprovare",
                    "<p>Servono quattro risposte coerenti su sei. Le risposte scoperte restano nel diario. Nessun oggetto è perso.</p>",
                    [
                      { label: "Riprova il duello", run: () => this.duel() },
                      {
                        label: "Torna all’esplorazione",
                        run: () => this.close(),
                      },
                    ],
                  );
              } else render();
            },
          }),
        ),
      );
    };
    render();
  }
  debate() {
    let i = 0,
      score = 0;
    const qs = [
      ["La battuta si contraddice.", "Ascolta"],
      ["La pretesa è esagerata.", "Ribalta la battuta"],
      ["Chi urla perde il filo.", "Ascolta"],
    ];
    const render = () =>
      this.panel(
        "Il dibattito con Goat",
        `<p>${qs[i][0]}</p>`,
        ["Ascolta", "Ribalta la battuta", "Urla più forte"].map((a) => ({
          label: a,
          run: () => {
            if (a === qs[i][1]) score++;
            if (++i === 3) {
              this.state.hintLevels.goat =
                (this.state.hintLevels.goat ?? 0) + 1;
              if (score >= 2 || this.state.hintLevels.goat >= 2) {
                flag(this.state, "goat-help");
                flag(this.state, "moves");
                note(
                  this.state,
                  "Ascolta, Ribalta la battuta. Urla più forte è falsa. Tommaso apre l’accesso al club.",
                );
                this.toast("Mosse annotate. Goat ti aiuterà al finale.");
                this.close();
              } else
                this.panel(
                  "Goat ha ancora qualcosa da dire",
                  "<p>Puoi riprovare gratuitamente. Al prossimo tentativo ti mostrerà comunque le mosse.</p>",
                  [{ label: "Riprova", run: () => this.debate() }],
                );
            } else render();
          },
        })),
      );
    render();
  }
  quiz() {
    let i = 0,
      score = 0;
    const start = (day(this.state) * 5) % 15;
    const questions = Array.from(
      { length: 5 },
      (_, j) => challenges.quiz[(start + j) % 15],
    );
    const render = () =>
      this.panel(
        `Baldi · Domanda ${i + 1} di 5`,
        `<p>${questions[i].q}</p>`,
        questions[i].options.map((a, j) => ({
          label: a,
          run: () => {
            if (j === questions[i].answer) score++;
            if (++i === 5) {
              if (score >= 3) {
                flag(this.state, "baldi-help");
                this.panel(
                  "Quiz superato",
                  `<p>${score} risposte giuste. Scegli la ricompensa.</p>`,
                  [
                    {
                      label: "Tre monete · una volta al giorno",
                      run: () => {
                        if (this.state.daily.quiz === day(this.state))
                          this.toast(
                            "Monete già ricevute oggi. Torna domani o scegli il pass.",
                          );
                        else {
                          this.state.daily.quiz = day(this.state);
                          this.state.coins += 3;
                          this.close();
                        }
                      },
                    },
                    {
                      label: "Pass del silenzio",
                      run: () => {
                        if (!this.state.keys.includes("silenzio"))
                          this.state.keys.push("silenzio");
                        this.close();
                      },
                    },
                    {
                      label: "Un indizio",
                      run: () => {
                        note(
                          this.state,
                          "I capi parlano per primi: cerca le iniziali nel Libro.",
                        );
                        this.close();
                      },
                    },
                  ],
                );
              } else
                this.panel(
                  "Baldi · Riproviamo?",
                  `<p>${score}/5. Servono tre risposte, nessuna penalità.</p>`,
                  [{ label: "Riprova il quiz", run: () => this.quiz() }],
                );
            } else render();
          },
        })),
      );
    render();
  }
  boxes() {
    let count = 0;
    const render = () =>
      this.panel(
        "Tre scatole al loro posto",
        `<p>Riordina le scatole nell’ordine scritto sullo scaffale: Snack → Giochi → Pulizie.</p><p>${count}/3 sistemate.</p>`,
        ["Snack", "Giochi", "Pulizie"].map((n, i) => ({
          label: n,
          run: () => {
            if (i === count) {
              count++;
              if (count === 3) {
                flag(this.state, "spirit-help");
                flag(this.state, "storage");
                note(
                  this.state,
                  "Lo Spirito apre il deposito. Formaggio disponibile come favore; i debiti del club sono snack e pulizie.",
                );
                this.toast("Deposito aperto, senza scadenza.");
                this.close();
              } else render();
            } else this.toast("Leggi l’ordine sullo scaffale.");
          },
        })),
      );
    render();
  }
  dishes() {
    let count = 0;
    const steps = ["Insapona", "Strofina", "Risciacqua"];
    const render = () =>
      this.panel(
        "Il lavello · Tutorial facoltativo",
        `<p>Piatto ${Math.floor(count / 3) + 1} di 3. ${steps[count % 3]}, poi il passo successivo.</p>`,
        steps.map((n, i) => ({
          label: n,
          run: () => {
            if (i !== count % 3) {
              this.toast("Prima " + steps[count % 3].toLowerCase() + ".");
              return;
            }
            count++;
            if (count === 9) {
              flag(this.state, "dishes");
              if (!this.state.keys.includes("spugna"))
                this.state.keys.push("spugna");
              this.toast(
                "Piatti puliti. Spugna ottenuta; il panino non richiede questo tutorial.",
              );
              this.close();
            } else render();
          },
        })),
      );
    render();
  }
  runChallenge(id: string) {
    this.challenge.h.difficulty = this.state.difficulty;
    this.challenge.h.latency = this.settings.latency;
    if (this.settings.assist) {
      this.state.assisted = true;
      this.challenge.start(id, true);
    } else this.challenge.select(id);
  }
  challengeDone(id: string, score: number) {
    const s = this.state;
    let success = false;
    if (id === "dance") success = finishDance(s, score, s.assisted);
    else if (id === "dodge" && score > 0) success = bossWin(s, 2);
    else if (id === "micro" && score >= 2) success = bossWin(s, 3);
    else if (id === "clean" && score > 0) success = bossWin(s, 4);
    if (success) {
      void this.mixer.effect(
        id === "dance" ? "horcrox_found" : "quest_complete",
      );
      this.persist();
      if (id === "dance") this.relic("pot");
      else if (s.finished) this.ending();
      else this.boss();
    } else {
      void this.mixer.effect("retry");
      this.panel(
        "Un altro tentativo",
        `<p>${id === "dance" ? `Hai ottenuto ${score}/12. Servono 8 successi; il panino resta consegnato.` : id === "micro" ? `${score}/3 prove vinte. Ne servono due.` : "Questo round si ripete. I round precedenti e gli oggetti sono al sicuro."}</p>`,
        [
          { label: "Riprova", run: () => this.runChallenge(id) },
          {
            label: "Usa la modalità assistita",
            run: () => {
              s.assisted = true;
              this.challenge.start(id, true);
            },
          },
          { label: "Riposa un momento", run: () => this.close() },
        ],
      );
    }
  }
  lock() {
    const s = this.state;
    if (s.finished) {
      this.ending();
      return;
    }
    if (s.bossRound > 0) {
      this.boss();
      return;
    }
    this.panel(
      "La serratura del portone",
      `<p>Tre sedi, nello stesso ordine del poster: <strong>Quadro → Libro → Pentola</strong>.</p><p>${quests.map((q) => `${q.title}: ${s.words[q.id] ?? "parola mancante"}`).join("<br>")}</p><form id="lock-form"><label for="phrase">La frase d’uscita</label><input id="phrase" name="phrase" autocomplete="off" placeholder="Tre parole"><button class="primary" type="submit">Apri il verbale segreto</button></form><p id="lock-result" role="status"></p>`,
      [],
    );
    document.querySelector("#lock-form")!.addEventListener("submit", (e) => {
      e.preventDefault();
      if (
        openFinale(
          s,
          (document.querySelector("#phrase") as HTMLInputElement).value,
        )
      ) {
        this.persist();
        this.panel(
          dialogues.revelation.speaker,
          `<p>I malus degli HorcRox si dissolvono. Spugna e Ventaglio sono già nel kit.</p>`,
          [{ label: "Comincia la gara", run: () => this.boss() }],
        );
        this.speakLeati("revelation");
      } else {
        document.querySelector("#lock-result")!.textContent =
          s.relics.length < 3 || Object.keys(s.words).length < 3
            ? "Servono i tre HorcRox e le tre parole decifrate."
            : "Rileggi l’ordine sul poster. La serratura si sblocca fra 10 secondi attivi.";
        if (s.relics.length === 3 && Object.keys(s.words).length === 3) {
          const b =
            document.querySelector<HTMLButtonElement>("#lock-form button")!;
          b.disabled = true;
          let left = 10;
          const t = setInterval(() => {
            if (!document.hidden) left--;
            if (left <= 0) {
              clearInterval(t);
              b.disabled = false;
            }
          }, 1000);
          this.pendingCleanup = () => clearInterval(t);
        }
      }
    });
  }
  boss() {
    this.music();
    const s = this.state;
    if (s.bossRound === 1) {
      const names = [
        "jb",
        "ori",
        "pera",
        "tommaso",
        "baldi",
        "creams",
        "goat",
        "spirit",
      ];
      const available = names.filter((n) => has(s, n + "-help"));
      this.panel(
        "Tributi · Prima della gara",
        `<p>Scegli fino a tre sponsor che hai aiutato. Leati fornisce sempre un kit base equivalente: nessuna missione secondaria è obbligatoria.</p><div class="sponsors">${available.map((n) => `<label><input type="checkbox" value="${n}" name="sponsor"> ${n === "spirit" ? "Spirito" : n}</label>`).join("") || "<p>Kit di Leati: Spugna, Ventaglio e i poteri dei tre HorcRox.</p>"}</div>`,
        [
          {
            label: "Entra nell’arena",
            run: () => {
              const selected = [
                ...document.querySelectorAll<HTMLInputElement>(
                  '[name="sponsor"]:checked',
                ),
              ].map((e) => e.value);
              if (selected.length > 3) {
                this.toast("Scegli al massimo tre sponsor.");
                return;
              }
              s.sponsors = selected;
              if (selected.includes("jb")) s.aura = Math.min(100, s.aura + 20);
              bossWin(s, 1);
              this.persist();
              this.runChallenge("dodge");
            },
          },
        ],
      );
    } else if (s.bossRound === 2) this.runChallenge("dodge");
    else if (s.bossRound === 3) this.runChallenge("micro");
    else if (s.bossRound === 4) this.runChallenge("clean");
    else if (s.finished) this.ending();
  }
  hazard(amount:number,source:string){
    const lost=hurt(this.state,amount);
    if(!lost)return;
    this.toast(source+" · −"+lost+" Punti Aura");void this.mixer.effect("aura_hit");this.hud();this.persist();
    if(!hearts(this.state))this.gameOver();
  }
  gameOver(){
    this.persist();
    this.panel("Punti Aura esauriti","<p>La Oikia si spegne. Leati ti aspetta all’ingresso con gli oggetti e gli indizi raccolti.</p>",[{label:"Riprova dall’ingresso",run:()=>{retry(this.state);this.scene?.loadRoom();this.close();}}]);
    document.querySelector<HTMLButtonElement>("#close-panel")!.hidden=true;
  }
  mazeReward(){
    this.panel("Sala delle registrazioni","<p>Hai trovato l’uscita dei sotterranei e il registratore della casa.</p><button id=\"music-control\">Ascolta il nastro</button>",[{label:"Risali nel magazzino",run:()=>this.close()}]);
    soundtrack(this,"nastro.ogg",()=>{},()=>{document.querySelector("#music-control")!.textContent="Riascolta";});
  }
  ending() {
    this.music();
    this.panel(
      "Fuori. Finalmente.",
      `<div class="ending-art"><img src="/assets/world/studies/ingresso.webp" alt="Il portone della Oikia"></div><p class="ending-line">«Bro, apparecchia».</p><p><strong>Grado ${grade(this.state)}</strong> · ${this.state.secrets.length} segreti · ${this.state.assisted ? "Assistenze utilizzate" : "Prove standard"} · ${clockLabel(this.state)}</p><p>Tre HorcRox, una verità e un portone aperto.</p>`,
      [
        {
          label: "Rientra per la cena",
          run: () => {
            flag(this.state, "dinner-return");
            this.state.room = "salotto";
            this.state.x = 700;
            this.state.y = 440;
            this.state.portraitLocked = false;
            this.state.exposure = 0;
            this.state.ventSeconds = 0;
            this.close();
            this.scene?.loadRoom();
            this.toast(
              "La cena ricomincia. Puoi continuare a esplorare liberamente.",
            );
          },
        },
        { label: "Resta fuori · Crediti", run: () => film(this) },
      ],
    );
    this.speakLeati("ending");
  }
  pause() {
    this.mixer.enterPauseMenu(audio.music.pause);
    this.panel(
      "Un momento di pausa",
      `<div class="pause-location"><img src="/assets/world/studies/${this.state.room}.webp" alt=""><div><strong>${esc(rooms[this.state.room].name)}</strong><span>${esc(clockLabel(this.state))}</span></div></div><p>L’orologio, gli spostamenti e i malus sono fermi. Gli indizi ti aspettano.</p><details><summary>Comandi</summary><p>WASD o frecce per camminare, E o Spazio per interagire. Clic per raggiungere un punto. I apre lo zaino, M la mappa, R o J il diario. Maiusc attiva lo scatto di Orfy. In cooperativa P2 usa frecce e Invio. Tab cambia controllo, Invio conferma, Esc chiude.</p></details><details><summary>Punti Aura · [PROPOSTA]</summary><p>Le cinque gemme contengono 100 Punti Aura. Vapore, oscurità e trappole consumano energia. A zero puoi riprovare dall’ingresso con gli oggetti raccolti. Riposare da Leati recupera tutti i Punti Aura.</p></details>`,
      [
        { label: "Riprendi", run: () => this.close() },
        ...(this.state.room === "ingresso" ? [{ label: "Riposa da Leati · recupera Punti Aura", run: () => { recoverHealth(this.state); this.persist(); this.hud(); this.close(); this.toast("Punti Aura recuperati."); } }] : []),
        { label: "Come si gioca", run: () => this.nested(() => this.instructions(), () => this.pause()) },
        { label: "Salva o carica", run: () => this.nested(() => this.saves(true), () => this.pause()) },
        { label: "Impostazioni", run: () => this.nested(() => this.options(), () => this.pause()) },
        {
          label: "Torna al menu",
          run: () => {
            this.persist();
            this.close();
            this.welcome();
            if (this.bridge) this.bridge.paused = true;
          },
        },
      ],
    );
  }
  saves = saves.bind(this);
  download = download.bind(this);
  exportRecovery = exportRecovery.bind(this);
  options = options.bind(this);
  calibrate = calibrate.bind(this);
  credits = credits.bind(this);
}
