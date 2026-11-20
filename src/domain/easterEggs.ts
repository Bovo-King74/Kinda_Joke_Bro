import { easterEggs } from "./content";
import { flag, has, note, type State } from "./engine";
/** Optional discoveries use their own flags, never inventory or the canonical secret score. */
export function discoverEasterEgg(s: State, id: string) {
  const egg = easterEggs.find((e) => e.id === id && e.room === s.room);
  if (!egg) return undefined;
  const first = !has(s, "egg-" + id);
  flag(s, "egg-" + id);
  note(s, `[PROPOSTA · Easter egg] ${egg.title}: ${egg.text}`);
  return { egg, first };
}
