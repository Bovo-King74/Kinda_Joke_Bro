import { rooms } from './content';
import { has, flag, shower, type State } from './engine';
export type Discovery = 'blocked' | 'unlocked' | 'visited' | 'explored';
export function accessible(s: State, id: string) {
  return id !== 'piacere' || has(s, 'goat-open');
}
/** Only adjacent, actually open doors reveal a destination; no global floorplan leaks. */
export function discovery(s: State, id: string): Discovery {
  if (!rooms[id] || !accessible(s, id)) return 'blocked';
  if (s.visited.includes(id)) {
    const details = rooms[id].points.filter(p => ['inspect', 'clue', 'secret', 'easter-egg'].includes(p.kind));
    return details.length > 0 && details.every(p => has(s, `seen:${id}:${p.id}`)) ? 'explored' : 'visited';
  }
  if (has(s, 'unlocked:' + id)) return 'unlocked';
  return s.visited.some(v => rooms[v]?.doors.some(d => d.to === id)) && !(id === 'bagno4' && shower(s)) ? 'unlocked' : 'blocked';
}
export function discoverExits(s: State) {
  for (const id of Object.keys(rooms))
    if (discovery(s, id) !== 'blocked') flag(s, 'unlocked:' + id);
}
export function knownRoute(s: State, to: string) {
  if (discovery(s, to) === 'blocked') return [];
  const queue = [[s.room]], seen = new Set([s.room]);
  for (const route of queue) {
    const last = route.at(-1)!;
    if (last === to) return route.slice(1);
    for (const d of rooms[last].doors) {
      if (!seen.has(d.to) && discovery(s, d.to) !== 'blocked') {
        seen.add(d.to); queue.push([...route, d.to]);
      }
    }
  }
  return [];
}
