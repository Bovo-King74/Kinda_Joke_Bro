import { migrateWorld } from "./worldVersion";
import { validateState, type State } from "./engine";
export const PREFIX = "kjb-oikia-v1-";
export type Slot = "auto" | "1" | "2" | "3";
export function readSave(
  storage: Storage,
  slot: Slot,
): { state?: State; error?: string; raw?: string } {
  let raw: string | null;
  try {
    raw = storage.getItem(PREFIX + slot);
  } catch {
    return {
      error:
        "Memoria del browser non disponibile. Puoi importare ed esportare una copia JSON.",
    };
  }
  if (!raw) return {};
  try {
    const s = migrateWorld(JSON.parse(raw));
    if (!validateState(s))
      return {
        error: "Salvataggio incompatibile: conservato senza modifiche.",
        raw,
      };
    return { state: s, raw };
  } catch {
    return { error: "Salvataggio corrotto: conservato senza modifiche.", raw };
  }
}
export function save(storage: Storage, slot: Slot, s: State, replace = false) {
  if (!validateState(s))
    throw new Error("Stato non valido: salvataggio rifiutato.");
  const previous = readSave(storage, slot);
  if (previous.error && !replace) return false;
  const raw = JSON.stringify(s);
  if (previous.raw === raw) return true;
  if (previous.raw && (replace || previous.state?.run !== s.run || (!JSON.parse(previous.raw).flags?.includes("world-v2") || !JSON.parse(previous.raw).flags?.includes("scenery-v3"))))
    storage.setItem(
      PREFIX +
        "recovery-" +
        Date.now() +
        "-" +
        crypto.randomUUID() +
        "-" +
        slot,
      previous.raw,
    );
  storage.setItem(PREFIX + slot, raw);
  return true;
}

/** Read exported bundles without overwriting any existing slot. */
export function importCandidates(
  value: unknown,
): { label: string; state: State }[] {
  value = migrateWorld(value);
  if (validateState(value))
    return [{ label: "Partita importata", state: value }];
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  return Object.entries(value).flatMap(([label, raw]) => {
    if (!label.startsWith(PREFIX) || typeof raw !== "string") return [];
    try {
      const state: unknown = migrateWorld(JSON.parse(raw));
      return validateState(state) ? [{ label, state }] : [];
    } catch {
      return [];
    }
  });
}
