import type { Challenge } from "./index";
import { challenges } from "../../domain/content";
import { escapeHtml as escape } from "../shared/html";
export function micro(this: Challenge, assist: boolean) {
  this.stop();
  let wins = 0;
  const poses = challenges.memory;
  let index = 0;
  const memory = () => {
    this.h.panel(
      "Gare stupide · Memoria",
      `<p>Memorizza quattro pose: <strong>${poses.join(" → ")}</strong>.</p><p>Premi «Pronto» per ripeterle.</p>`,
      [{ label: "Pronto", run: () => recall() }],
    );
  };
  const recall = () =>
    this.h.panel(
      "Qual è la prossima posa?",
      `<p>Posa ${index + 1} di 4${assist || this.h.sponsors().includes("baldi") ? " · " + poses.join(" → ") : ""}</p>`,
      ["Spazza", "Pausa", "Ventila"].map((p) => ({
        label: p,
        run: () => {
          if (p !== poses[index]) {
            this.h.toast("Memoria non riuscita. Restano due prove.");
            slalom();
          } else if (++index === 4) {
            wins++;
            slalom();
          } else recall();
        },
      })),
    );
  const slalom = () => {
    let x = 0,
      y = 3,
      steps = 0;
    const obstacles = new Set(["1,3", "2,2", "3,1"]);
    const draw = () => {
      this.h.panel(
        "Gare stupide · Slalom",
        `<p>Porta la Pentola dalla partenza all’uscita in alto a destra. Evita i letti. ${assist ? "Nessun limite." : "Massimo 18 passi."}</p><div class="slalom">${Array.from(
          { length: 16 },
          (_, i) => {
            const xx = i % 4,
              yy = Math.floor(i / 4);
            return `<div class="${obstacles.has(`${xx},${yy}`) ? "obstacle" : ""}">${xx === x && yy === y ? "Pentola" : xx === 3 && yy === 0 ? "Uscita" : obstacles.has(`${xx},${yy}`) ? "Letto" : ""}</div>`;
          },
        ).join("")}</div><p>Passi: ${steps}</p>`,
        [
          ["Su", 0, -1],
          ["Destra", 1, 0],
          ["Giù", 0, 1],
          ["Sinistra", -1, 0],
        ].map(([n, dx, dy]) => ({
          label: String(n),
          run: () => {
            const nx = x + Number(dx),
              ny = y + Number(dy);
            if (nx < 0 || ny < 0 || nx > 3 || ny > 3) return;
            if (obstacles.has(`${nx},${ny}`)) {
              this.h.toast("Un letto: scegli un altro passaggio.");
              return;
            }
            x = nx;
            y = ny;
            steps++;
            if (x === 3 && y === 0) {
              wins++;
              quotes();
            } else if (!assist && steps >= 18) {
              quotes();
            } else draw();
          },
        })),
      );
    };
    draw();
  };
  let q = 0,
    correct = 0;
  const quotes = () => {
    this.h.panel(
      "Gare stupide · Chi l’ha detto?",
      `<p class="challenge-cue">${escape(challenges.quotes[q].q)}</p><p>Associa la battuta al personaggio.${q === 0 && this.h.sponsors().includes("goat") ? " Goat suggerisce: Ori." : ""}</p>`,
      ["Ori", "Creams", "Pera"].map((n) => ({
        label: n,
        run: () => {
          if (n === challenges.quotes[q].answer) correct++;
          if (++q === 3) {
            if (correct === 3) wins++;
            this.end("micro", wins);
          } else quotes();
        },
      })),
    );
  };
  memory();
}
