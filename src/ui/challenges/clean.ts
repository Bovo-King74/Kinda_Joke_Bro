import type { Challenge } from "./index";
export function clean(this: Challenge, assist: boolean) {
  this.stop();
  let dirt = 60,
    smoke = 0,
    elapsed = 0,
    added = 0,
    stun = 0;
  const cool: Record<string, number> = {
    spugna: 0,
    ventaglio: 0,
    mestolo: 0,
    telecomando: 0,
    riflesso: 0,
  };
  if (this.h.sponsors().includes("tommaso")) cool.tommaso = 0;
  if (this.h.sponsors().includes("spirit")) cool.spirito = 0;
  const advance = (dt: number) => {
    elapsed += dt;
    smoke += dt;
    stun = Math.max(0, stun - dt);
    for (const key in cool) cool[key] = Math.max(0, cool[key] - dt);
    if (stun <= 0) {
      added += dt;
      while (added >= 6) {
        dirt = Math.min(100, dirt + 8);
        added -= 6;
      }
    }
  };
  const update = () => {
    const e = document.querySelector("#clean-stats");
    if (e)
      e.innerHTML = `<label>Sporco ${Math.ceil(dirt)} / 100 <progress value="${dirt}" max="100"></progress></label><label>Fumo ${Math.ceil(smoke)} / 100 <progress value="${smoke}" max="100"></progress></label><p>${assist ? "Senza fretta" : Math.max(0, Math.ceil(90 - elapsed)) + " secondi"} · ${stun > 0 ? "Fosca interrotto" : "Fosca prepara altro sporco"}</p>`;
    for (const key in cool) {
      const b = document.querySelector<HTMLButtonElement>(
        `[data-power="${key}"]`,
      );
      if (b) {
        b.disabled = cool[key] > 0;
        b.textContent =
          powerNames[key] +
          (cool[key] > 90000
            ? " · usato"
            : cool[key] > 0
              ? ` · ${Math.ceil(cool[key])} s`
              : "");
      }
    }
  };
  const use = (id: string) => {
    if (isPaused() || cool[id] > 0) return;
    if (assist) advance(2);
    if (id === "tommaso" && this.h.consumeSponsor("tommaso")) {
      stun = 10;
      cool[id] = 99999;
    }
    if (id === "spirito" && this.h.consumeSponsor("spirit")) {
      dirt = Math.max(0, dirt - 20);
      cool[id] = 99999;
    }
    if (id === "spugna") {
      dirt -= 12;
      cool[id] = 2;
      void this.h.mixer.effect("brush_sweep");
    }
    if (id === "ventaglio") {
      smoke = Math.max(0, smoke - 20);
      cool[id] = 8;
    }
    if (id === "mestolo") {
      dirt /= 2;
      cool[id] = 25;
    }
    if (id === "telecomando") {
      stun = 5;
      cool[id] = 20;
    }
    if (id === "riflesso") {
      smoke = Math.max(0, smoke - 35);
      cool[id] = 25;
    }
    if (dirt <= 0) {
      this.end("clean", 1);
      return;
    }
    if (assist) for (const key in cool) cool[key] = Math.max(0, cool[key] - 2);
    update();
  };
  const powerNames: Record<string, string> = {
    spugna: "Spugna · −12 sporco",
    ventaglio: "Ventaglio · −20 fumo",
    mestolo: "Mestolo · dimezza sporco",
    telecomando: "Telecomando · ferma Fosca",
    riflesso: "Riflesso pulito · −35 fumo",
    tommaso: "Tommaso · blocca Fosca 10 s",
    spirito: "Spirito · restituisce Svelto",
  };
  this.h.panel(
    "Pulizie · L’ultimo round",
    `<p>Porta lo sporco a zero. Il fumo deve restare sotto 100. I tre HorcRox adesso sono dalla tua parte.</p><div id="clean-stats"></div>${assist ? "" : this.pauseButton()}<div class="power-buttons">${Object.keys(
      cool,
    )
      .map((k) => `<button data-power="${k}">${powerNames[k]}</button>`)
      .join("")}</div>`,
    [],
  );
  document
    .querySelectorAll<HTMLButtonElement>("[data-power]")
    .forEach((b) => (b.onclick = () => use(b.dataset.power!)));
  let isPaused = () => false;
  update();
  if (!assist)
    isPaused = this.loop((dt) => {
      advance(dt);
      update();
      if (elapsed >= 90 || smoke >= 100) this.end("clean", 0);
    });
}
