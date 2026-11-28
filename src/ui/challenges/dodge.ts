import { isTextEntry } from "../input";
import type { Challenge } from "./index";
import { escapeHtml as escape } from "../shared/html";
export function dodge(this: Challenge, assist: boolean) {
  this.stop();
  let lane = 1,
    elapsed = 0,
    hits = 0,
    wave = -1,
    resolved = -1;
  const target = (n: number) => (n * 2 + 1) % 3;
  const labels = ["Sinistra", "Centro", "Destra"];
  let turns = 0;
  const renderAssist = () => {
    const danger = target(turns);
    this.h.panel(
      "Schivate · Leggi il segnale",
      `<p>Un letto di cartone sta per cadere nella corsia <strong>${labels[danger]}</strong>. Scegli una corsia libera.</p><div class="lanes">${labels.map((n, i) => `<div class="lane ${i === danger ? "danger" : ""}">${escape(n)}<br>${i === danger ? "Letto in arrivo" : "Libera"}</div>`).join("")}</div><p>Schivate sicure: ${turns}/6</p>`,
      labels.map((n, i) => ({
        label: n,
        run: () => {
          if (i === danger)
            this.h.toast(
              "Segnale rosso: riprova, senza perdere il round precedente.",
            );
          else {
            turns++;
            if (turns === 6) this.end("dodge", 1);
            else renderAssist();
          }
        },
      })),
    );
  };
  if (assist) {
    renderAssist();
    return;
  }
  this.h.panel(
    "Schivate · 45 secondi",
    `<p>I letti sono annunciati 1,5 secondi prima. Cambia corsia con i pulsanti o le frecce. Tre urti fanno ripetere solo questo round.</p><div class="lanes">${labels.map((n, i) => `<div id="lane-${i}" class="lane">${n}<br><span></span></div>`).join("")}</div><p id="dodge-status"></p>${this.h.sponsors().includes("creams") ? "<p>Creams anticipa il primo letto: corsia centrale.</p>" : ""}${this.pauseButton()}`,
    labels.map((n, i) => ({
      label: n,
      run: () => {
        if (!isPaused()) lane = i;
      },
    })),
  );
  const key = (e: KeyboardEvent) => {
    if (e.isComposing || isTextEntry(e.target)) return;
    if (isPaused()) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      lane = Math.max(0, lane - 1);
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      lane = Math.min(2, lane + 1);
    }
  };
  window.addEventListener("keydown", key);
  this.cleanup = () => window.removeEventListener("keydown", key);
  const isPaused = this.loop((dt) => {
    elapsed += dt;
    wave = Math.floor(elapsed / 3);
    const phase = elapsed % 3,
      danger = target(wave);
    if (phase >= 1.5 && resolved !== wave) {
      resolved = wave;
      if (lane === danger) {
        if (this.h.consumeSponsor("ori"))
          this.h.toast("Ori ti recupera da un urto.");
        else hits++;
      }
    }
    for (let i = 0; i < 3; i++) {
      const el = document.querySelector("#lane-" + i);
      if (el) {
        el.className =
          "lane" +
          (i === danger ? " danger" : "") +
          (i === lane ? " selected" : "");
        el.querySelector("span")!.textContent =
          i === danger
            ? phase < 1.5
              ? "Attenzione: letto!"
              : "Cartone a terra"
            : i === lane
              ? "Tu"
              : "Libera";
      }
    }
    const status = document.querySelector("#dodge-status");
    if (status)
      status.textContent = `${Math.ceil(45 - elapsed)} secondi · Urti ${hits}/3`;
    if (hits >= 3) this.end("dodge", 0);
    else if (elapsed >= 45) this.end("dodge", 1);
  });
}
