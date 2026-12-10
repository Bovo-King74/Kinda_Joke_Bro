import audio from "../../../content/audio.json";
import { escapeHtml as esc } from "../shared/html";
import type { App } from "../App";
import type { Settings } from "../shared/types";

export function options(this: App) {
  this.panel(
    "Come preferisci giocare",
    `<div class="settings-grid"><div><h3>Audio</h3><p>Musica ed effetti separati. Tutti gli indizi sono anche visivi.</p></div><div><label><input id="muted" type="checkbox" ${this.settings.muted ? "checked" : ""}> Audio disattivato</label><label>Musica <input id="music" type="range" min="0" max="1" step=".05" value="${this.settings.music}"></label><label>Effetti <input id="effects" type="range" min="0" max="1" step=".05" value="${this.settings.effects}"></label><button id="sound-test">Prova un suono</button></div><div><h3>Leggibilità</h3><p>Il mondo mantiene le proporzioni. I pannelli si adattano allo schermo.</p></div><div>${[
      ["subtitles", "Sottotitoli di Leati"],
      ["large", "Testo grande"],
      ["contrast", "Contrasto alto"],
      ["reduced", "Movimento ridotto"],
      ["assist", "Prove assistite senza timer"],
      ["shake", "Consenti tremolio di Nanni"],
      ["distortion", "Consenti inversione di Mef"],
      ["fov", "Consenti campo ridotto di Orfy"],
    ]
      .map(
        ([id, label]) =>
          `<label><input id="${id}" type="checkbox" ${this.settings[id as keyof Settings] ? "checked" : ""}> ${label}</label>`,
      )
      .join(
        "",
      )}</div><div><h3>Ritmo</h3><p>Correggi l’anticipo o il ritardo del tuo dispositivo. La modalità assistita non richiede calibrazione.</p></div><div><label>Compensazione (ms) <input type="number" id="latency" min="-500" max="500" step="10" value="${this.settings.latency}"></label><button id="calibration">Calibra battendo il tempo</button></div></div>`,
    [
      {
        label: "Salva preferenze",
        run: () => {
          for (const k of [
            "muted",
            "subtitles",
            "large",
            "contrast",
            "reduced",
            "assist",
            "shake",
            "distortion",
            "fov",
          ] as const)
            this.settings[k] = (
              document.querySelector("#" + k) as HTMLInputElement
            ).checked;
          for (const k of ["music", "effects", "latency"] as const)
            this.settings[k] = Number(
              (document.querySelector("#" + k) as HTMLInputElement).value,
            );
          this.settings.latency = Math.max(
            -500,
            Math.min(500, this.settings.latency),
          );
          this.applySettings();
          this.close();
          this.toast("Preferenze salvate sul dispositivo.");
        },
      },
    ],
  );
  document.querySelector("#sound-test")!.addEventListener("click", async () => {
    await this.mixer.unlock();
    void this.mixer.effect("ui_confirm");
  });
  document
    .querySelector("#calibration")!
    .addEventListener("click", () => this.nested(() => this.calibrate(), () => this.options()));
}

export function calibrate(this: App) {
  let start = performance.now(),
    samples: number[] = [];
  this.panel(
    "Calibrazione del ritmo",
    '<p>Premi «Batti» quando compare ORA. Otto pressioni calcolano la compensazione media.</p><p id="calibration-cue" class="challenge-cue">Preparati</p>',
    [
      {
        label: "Batti",
        run: () => {
          const t = (performance.now() - start) / 1000,
            nearest = Math.round(t);
          samples.push((t - nearest) * 1000);
          if (samples.length === 8) {
            this.settings.latency = -Math.round(
              samples.reduce((a, b) => a + b, 0) / 8,
            );
            this.applySettings();
            this.options();
            this.toast(
              "Compensazione impostata: " + this.settings.latency + " ms",
            );
          }
        },
      },
    ],
  );
  const t = setInterval(() => {
    const phase = ((performance.now() - start) / 1000) % 1;
    const e = document.querySelector("#calibration-cue");
    if (e) e.textContent = phase < 0.18 ? "ORA" : "…";
    if (phase < 0.1) void this.mixer.effect("rhythm_cue");
  }, 80);
  this.pendingCleanup = () => clearInterval(t);
}

export function credits(this: App) {
  this.panel(
    "Kinda Joking Bro",
    `<p>Gioco creato da <strong>Samuele Gobbi (Bovo-King74)</strong>. © 2026 Samuele Gobbi. Il codice originale è distribuito con licenza MIT. Le copie del codice conservano il copyright e la licenza. Foto, suoni e illustrazioni conservano i rispettivi diritti.</p><p>Storia e ambientazione: il documento illustrato della Oikia e il materiale del gruppo. Il mistero riguarda la società segreta, senza un omicidio.</p><p>Sprite, HorcRox, illustrazioni e musica: KJB Asset Pack del 18 novembre 2026. Le nuove musiche «Passo del ficus» e «Fermata a soffietto» sono composizioni originali del progetto, rilasciate in CC0 1.0. Voce italiana di Leati sintetizzata con Qwen3-TTS a partire dai tre vocali originali. I panorami del DOCX hanno ispirato i fondali originali delle stanze e le nuove soglie illustrate.</p><p>Le aggiunte narrative e le regole di adattamento sono [PROPOSTA]. Samuele Gobbi interpreta Goat. Baldi e Rebecca usano sagome provvisorie. Leati è il ficus.</p><p>Icone Color Pixels: <a href="https://icons8.com/" target="_blank" rel="noopener noreferrer">Icons8</a>, licenza gratuita con attribuzione. Fonti e checksum in assets/icons/icons8/manifest.json.</p><details><summary>Audio dei personaggi · MyInstants</summary><ul>${Object.values(audio.npcCredits).map(clip => `<li><strong>${esc(clip.personaggio)}</strong> · ${esc(clip.originale)}</li>`).join("")}</ul><p>I diritti dei campioni appartengono ai rispettivi titolari.</p></details><details id="software-notices"><summary>Licenze del software</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere"></pre></details><p>Grazie per essere passato. Dovevano essere solo due minuti.</p>`,
    [
      {
        label: this.started ? "Torna alla Oikia" : "Torna al menu",
        run: () => this.close(),
      },
    ],
  );
  const notices = document.querySelector<HTMLDetailsElement>("#software-notices")!;
  notices.ontoggle = async () => {
    const output = notices.querySelector("pre")!;
    if (!notices.open || output.textContent) return;
    try {
      const response = await fetch("/licenze-software.txt");
      if (!response.ok) throw Error();
      output.textContent = await response.text();
    } catch {
      output.textContent = "Licenze non disponibili. Consulta il file licenze-software.txt della distribuzione.";
    }
  };
}
