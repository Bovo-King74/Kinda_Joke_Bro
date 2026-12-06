import { rooms } from "./content";
import type { State } from "./engine";
import { blocked } from "./navigation";

import previousFurniture from "./world-v3-furniture.json" with { type: "json" };

export const currentWorld = "world-v4";

/** Original room sizes and hitboxes are used only when reading an older save. */
export const legacyWorldSizes: Record<string, [number, number]> = {
  ingresso: [640, 360], scale: [640, 540], salotto: [1280, 720], cucina: [640, 360],
  corridoio: [640, 720], piacere: [640, 360], bagno1: [640, 360], bagno2: [640, 360],
  bagno3: [640, 360], bagno4: [640, 360], magazzino: [640, 360], notte: [1280, 360],
  camera1: [640, 360], camera2: [1280, 720],
};
const largeV2 = new Set(["ingresso", "scale", "salotto", "corridoio", "notte", "camera2"]);

export function migrateWorld<T>(input: T): T {
  if (!input || typeof input !== "object") return input;
  const s = input as unknown as State;
  if (s.version !== 1 || typeof s.room !== "string" || !Object.hasOwn(rooms, s.room) ||
      !Number.isFinite(s.x) || !Number.isFinite(s.y) || !Array.isArray(s.flags) ||
      s.flags.includes(currentWorld)) return input;

  const r = rooms[s.room];
  const v2 = s.flags.includes("world-v2");
  const v3 = s.flags.includes("world-v3");
  const [width, height] = v3 ? [r.width, r.height] :
    v2 ? (largeV2.has(s.room) ? [1920, 720] : [960, 540]) : legacyWorldSizes[s.room];
  const origins: Record<string, number[]> = previousFurniture[s.room as keyof typeof previousFurniture] ?? {};
  const oldFurniture = r.obstacles.map((rect, index) =>
    origins[index] ? [...origins[index], ...rect.slice(2)] : rect);
  const obstacles = v3 ? oldFurniture : v2 ? oldFurniture.map(rect => rect.slice(0, 4))
    : r.legacyObstacles ?? oldFurniture.slice(0, r.furnitureStart);
  if (blocked({ ...r, width, height, obstacles }, s.x, s.y)) return input;

  // Room proportions change, while the player's body and edge clearance keep their pixel sizes.
  const x = Math.max(16, Math.min(r.width - 16, s.x * r.width / width));
  const y = Math.max(r.height * 75 / 360, Math.min(r.height - 16, s.y * r.height / height));
  const flags = [...s.flags.filter(flag => flag !== "world-v2" && flag !== "world-v3"), currentWorld];
  if (!blocked(r, x, y)) return { ...s, x, y, flags } as T;

  // Old furniture can cover the mapped position. Keep the nearest clear point in the same room.
  for (let radius = 1; radius <= Math.max(r.width, r.height); radius++) {
    for (let i = 0; i < 16; i++) {
      const px = x + radius * Math.cos(i * Math.PI / 8);
      const py = y + radius * Math.sin(i * Math.PI / 8);
      if (!blocked(r, px, py)) return { ...s, x: px, y: py, flags } as T;
    }
  }
  return input;
}
