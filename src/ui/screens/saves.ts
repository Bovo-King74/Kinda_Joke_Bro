import type { App } from "../App";
import { save, readSave, importCandidates, type Slot } from "../../domain/save";
import { heroes, rooms } from "../../domain/content";
import { clockLabel, type State } from "../../domain/engine";

export function saves(this: App, canSave: boolean) {
  const slots: Slot[] = ["auto", "1", "2", "3"];
  const snapshots = slots.map((slot) => ({
    slot,
    ...readSave(localStorage, slot),
  }));
  this.panel(
    "Le tue partite",
    `<p>Un autosave e tre slot manuali. Le copie sostituite restano recuperabili; i salvataggi incompatibili non vengono convertiti automaticamente.</p><div class="save-list">${snapshots.map(({ slot, state, error, raw }) => `<article><h3>${slot === "auto" ? "Autosalvataggio" : "Slot " + slot}</h3><p>${state ? `${heroes.find((h) => h.id === state.hero)!.name} · ${rooms[state.room].name} · ${state.relics.length}/3 HorcRox · ${clockLabel(state)}` : (error ?? "Slot vuoto")}</p>${state ? `<button data-load="${slot}">Carica ${slot === "auto" ? "autosave" : "slot " + slot}</button>` : ""}${canSave && slot !== "auto" ? `<button data-save="${slot}">Salva nello slot ${slot}</button>` : ""}${raw ? `<button data-export="${slot}">Esporta ${slot}</button>` : ""}</article>`).join("")}</div><label class="import-label">Importa una copia JSON <input id="import-save" type="file" accept="application/json,.json"></label>`,
    canSave
      ? [
          {
            label: "Esporta la partita attuale",
            run: () =>
              this.download(
                "kjb-partita.json",
                JSON.stringify(this.state, null, 2),
              ),
          },
          {
            label: "Esporta tutte le copie di recupero",
            run: () => this.exportRecovery(),
          },
        ]
      : [
          {
            label: "Esporta tutte le copie di recupero",
            run: () => this.exportRecovery(),
          },
        ],
  );
  document.querySelectorAll<HTMLButtonElement>("[data-save]").forEach(
    (b) =>
      (b.onclick = () => {
        try {
          save(localStorage, b.dataset.save as Slot, this.state, true);
          this.toast("Partita salvata.");
          this.saves(canSave);
        } catch {
          this.toast("Spazio locale esaurito: esporta una copia JSON.");
        }
      }),
  );
  document.querySelectorAll<HTMLButtonElement>("[data-load]").forEach(
    (b) =>
      (b.onclick = () => {
        const found = readSave(localStorage, b.dataset.load as Slot);
        if (found.state) {
          this.persist();
          this.state = found.state;
          this.start();
          this.close();
        }
      }),
  );
  document
    .querySelectorAll<HTMLButtonElement>("[data-export]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          this.download(
            "kjb-" + b.dataset.export + ".json",
            readSave(localStorage, b.dataset.export as Slot).raw!,
          )),
    );
  document.querySelector<HTMLInputElement>("#import-save")!.onchange = async (
    e,
  ) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw Error();
      const data = JSON.parse(await file.text());
      if (!input.isConnected || input.files?.[0] !== file) return;
      const candidates = importCandidates(data);
      if (!candidates.length) throw Error();
      const load = (state: State) => {
        this.persist();
        this.state = state;
        this.start();
        this.close();
        this.toast("Copia importata e verificata.");
      };
      if (candidates.length === 1) load(candidates[0].state);
      else
        this.panel(
          "Scegli una copia di recupero",
          "<p>Vengono mostrate solo le copie compatibili. La partita attuale resta intatta fino alla scelta.</p>",
          candidates.map(({ label, state }) => ({
            label: `${label} · ${heroes.find((h) => h.id === state.hero)!.name} · ${clockLabel(state)} · ${state.relics.length}/3 HorcRox`,
            run: () => load(state),
          })),
        );
    } catch {
      this.toast(
        "File incompatibile o corrotto. La partita attuale è intatta.",
      );
    }
  };
}

export function download(this: App, name: string, text: string) {
  const url = URL.createObjectURL(
      new Blob([text], { type: "application/json" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportRecovery(this: App) {
  const all: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.toLowerCase().includes("kjb") && !k.endsWith("settings"))
      all[k] = localStorage.getItem(k)!;
  }
  this.download("kjb-recupero-completo.json", JSON.stringify(all, null, 2));
}
