import { isTextEntry } from "../input";
import type { Challenge } from "./index";
import { challenges } from "../../domain/content";
import rhythm from "../../../public/assets/audio/rhythm_cues.json";
export function dance(this: Challenge, assist: boolean) {
  this.stop();
  const generation = this.generation;
  let index = 0,
    score = 0,
    miss = 0;
  const names = challenges.dance;
  if (assist) {
    const render = () =>
      this.h.panel(
        "Borlotti, un passo alla volta",
        `<p>Ripeti la sequenza senza fretta: <strong>${names.join(" → ")}</strong></p><p>Passi giusti: ${index}/4</p><p class="challenge-cue">${names[index]}</p>`,
        names.map((n) => ({
          label: n,
          run: () => {
            if (n === names[index]) {
              index++;
              void this.h.mixer.effect("rhythm_cue");
              if (index === 4) this.end("dance", 8);
              else render();
            } else this.h.toast("Riprova questo passo: " + names[index]);
          },
        })),
      );
    void this.h.mixer.play("05_borlotti_a_tempo", true);
    render();
    return;
  }
  const cues = rhythm.cues_seconds;
  const used = new Set<number>();
  let ready = false;
  let next = 0;
  let lastAudioTime = 0,
    stalled = 0;
  const hit = (n: string) => {
    if (!ready || isPaused()) return;
    const t = this.h.mixer.position() + this.h.latency / 1000;
    const window =
      ({ Relax: 0.3, Standard: 0.18, Caos: 0.12 } as Record<string, number>)[
        this.h.difficulty
      ] +
      (miss >= 3 ? 0.15 : 0) +
      (this.h.precision() ? 0.1 : 0);
    const i = cues.findIndex(
      (c, i) => !used.has(i) && Math.abs(t - c) <= window,
    );
    if (i >= 0) {
      used.add(i);
      if (names[i % 4] === n) {
        score++;
        miss = 0;
        void this.h.mixer.effect("rhythm_cue");
      } else miss++;
    } else miss++;
  };
  this.h.panel(
    "Borlotti a tempo",
    `<p>30 secondi · 12 richieste · servono 8 successi. Premi il passo quando la barra raggiunge il centro. Dopo tre errori la finestra si allarga.</p><div class="beat-track"><span id="beat-dot"></span><b></b></div><p id="rhythm-cue" class="challenge-cue">Preparati…</p><p id="rhythm-score" aria-live="polite">0 / 12</p>${this.pauseButton()}`,
    names.map((n) => ({ label: n, run: () => hit(n) })),
  );
  void this.h.mixer.play("05_borlotti_a_tempo", true).then((loaded) => {
    if (generation !== this.generation) return;
    ready = loaded;
    if (isPaused()) {
      // Loading can finish while the player has already paused the trial.
      this.h.mixer.pause();
    }
    if (!ready) {
      this.h.toast("Audio non disponibile: puoi usare la sequenza assistita.");
      this.h.useAssist();
      this.dance(true);
    }
  });
  const key = (e: KeyboardEvent) => {
    if (e.isComposing || isTextEntry(e.target)) return;
    const map: Record<string, string> = {
      ArrowLeft: "Sinistra",
      ArrowUp: "Su",
      ArrowRight: "Destra",
      ArrowDown: "Giù",
    };
    if (map[e.key]) {
      e.preventDefault();
      hit(map[e.key]);
    }
  };
  window.addEventListener("keydown", key);
  this.cleanup = () => window.removeEventListener("keydown", key);
  const isPaused = this.loop((dt) => {
    if (!ready) return;
    const t = this.h.mixer.position();
    stalled = t > lastAudioTime + 0.001 ? 0 : stalled + dt;
    lastAudioTime = t;
    if (stalled >= 2.5) {
      this.h.toast(
        "L’orologio audio è fermo: continuiamo con la prova assistita.",
      );
      this.h.useAssist();
      this.dance(true);
      return;
    }
    while (next < 12 && t > cues[next] + 0.46) {
      if (!used.has(next)) {
        used.add(next);
        miss++;
      }
      next++;
    }
    const i = Math.min(11, next),
      until = cues[i] - t;
    const cue = document.querySelector("#rhythm-cue"),
      count = document.querySelector("#rhythm-score"),
      dot = document.querySelector<HTMLElement>("#beat-dot");
    if (cue)
      cue.textContent = names[i % 4] + (Math.abs(until) < 0.3 ? " · Ora!" : "");
    if (count)
      count.textContent = `${score} successi · ${Math.min(12, used.size)}/12 richieste · ${Math.max(0, 30 - t).toFixed(1)} s`;
    if (dot) dot.style.left = Math.max(0, Math.min(100, 50 - until * 35)) + "%";
    if (t >= 30) this.end("dance", score);
  });
}
