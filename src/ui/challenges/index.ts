import { dance } from "./dance";
import { dodge } from "./dodge";
import { micro } from "./micro";
import { clean } from "./clean";
import type { Mixer } from "../../audio/Mixer";
export interface ChallengeHost {
  panel: (
    title: string,
    body: string,
    actions: { label: string; run: () => void }[],
  ) => void;
  close: () => void;
  toast: (text: string) => void;
  mixer: Mixer;
  difficulty: string;
  latency: number;
  useAssist: () => void;
  sponsors: () => string[];
  consumeSponsor: (id: string) => boolean;
  precision: () => boolean;
  done: (id: string, score: number) => void;
}
export class Challenge {
  cleanup = () => {};
  generation = 0;
  h: ChallengeHost;
  constructor(h: ChallengeHost) {
    this.h = h;
  }
  stop() {
    this.generation++;
    this.cleanup();
    this.cleanup = () => {};
  }
  select(id: string) {
    this.stop();
    this.h.panel(
      (
        {
          dance: "Le Borlotti a tempo",
          dodge: "Schivate di cartone",
          micro: "Le gare stupide",
          clean: "La grande pulizia",
          search: "Una cornice, tre nascondigli",
        } as Record<string, string>
      )[id] ?? id,
      "<p>Puoi scegliere una prova a tempo o una variante assistita. La storia e le ricompense restano le stesse.</p>",
      [
        {
          label: "Modalità assistita",
          run: () => {
            this.h.useAssist();
            this.start(id, true);
          },
        },
        { label: "Prova a tempo", run: () => this.start(id, false) },
      ],
    );
  }
  start(id: string, assist: boolean) {
    if (id === "dance") this.dance(assist);
    if (id === "dodge") this.dodge(assist);
    if (id === "micro") this.micro(assist);
    if (id === "clean") this.clean(assist);
  }
  loop(update: (dt: number) => void) {
    let last = performance.now(),
      raf = 0,
      paused = false,
      alive = true;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!paused && !document.hidden) update(dt);
      if (alive) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const toggle = () => {
      paused = !paused;
      const b = document.querySelector<HTMLButtonElement>("#challenge-pause");
      if (b) b.textContent = paused ? "Riprendi prova" : "Metti in pausa";
      if (paused) this.h.mixer.pause();
      else void this.h.mixer.resume();
    };
    document
      .querySelector("#challenge-pause")
      ?.addEventListener("click", toggle);
    const vis = () => {
      if (document.hidden && !paused) toggle();
    };
    const blur = () => { if (!paused) toggle(); };
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", vis);
    const old = this.cleanup;
    this.cleanup = () => {
      alive = false;
      old();
      cancelAnimationFrame(raf);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", vis);
    };
    return () => paused;
  }
  end(id: string, score: number) {
    this.stop();
    this.h.done(id, score);
  }
  pauseButton() {
    return '<button id="challenge-pause" type="button">Metti in pausa</button>';
  }
  dance = dance.bind(this);
  dodge = dodge.bind(this);
  micro = micro.bind(this);
  clean = clean.bind(this);
}
