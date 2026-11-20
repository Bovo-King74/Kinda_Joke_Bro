import { rooms, type Room } from "./content";
export function blocked(r: Room, x: number, y: number) {
  if (
    x < 16 ||
    y < (75 * r.height) / 360 ||
    x > r.width - 16 ||
    y > r.height - 16
  )
    return true;
  return r.obstacles.some(
    ([a, b, w, h]) =>
      x + 6 > (a * r.width) / 640 &&
      x - 6 < ((a + w) * r.width) / 640 &&
      y > (b * r.height) / 360 &&
      y - 6 < ((b + h) * r.height) / 360,
  );
}
export function pathTo(
  r: Room,
  sx: number,
  sy: number,
  tx: number,
  ty: number,
): { x: number; y: number }[] {
  const cell = 8,
    cols = Math.ceil(r.width / cell);
  const key = (x: number, y: number) =>
    Math.round(y / cell) * cols + Math.round(x / cell);
  const pos = (k: number) => ({
    x: (k % cols) * cell,
    y: Math.floor(k / cols) * cell,
  });
  const start = key(sx, sy),
    target = key(tx, ty);
  const queue = [start],
    prev = new Map<number, number>();
  prev.set(start, -1);
  let found = -1;
  for (let i = 0; i < queue.length && i < 30000; i++) {
    const k = queue[i],
      p = pos(k);
    if (k === target || Math.hypot(p.x - tx, p.y - ty) <= 12) {
      found = k;
      break;
    }
    for (const [dx, dy] of [
      [8, 0],
      [-8, 0],
      [0, 8],
      [0, -8],
    ]) {
      const x = p.x + dx,
        y = p.y + dy,
        n = key(x, y);
      if (!prev.has(n) && !blocked(r, x, y)) {
        prev.set(n, k);
        queue.push(n);
      }
    }
  }
  if (found < 0) return [];
  const path = [];
  for (let k = found; k !== start && k !== -1; k = prev.get(k) ?? -1)
    path.push(pos(k));
  return path.reverse();
}
export function roomRoute(from: string, to: string) {
  const queue = [[from]];
  const seen = new Set([from]);
  for (const route of queue) {
    const last = route.at(-1)!;
    if (last === to) return route.slice(1);
    for (const d of rooms[last].doors)
      if (!seen.has(d.to)) {
        seen.add(d.to);
        queue.push([...route, d.to]);
      }
  }
  return [];
}
