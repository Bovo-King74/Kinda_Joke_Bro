import TinyQueue from "tinyqueue";
import { rooms, type Room } from "./content";

type Position = { x: number; y: number };

// The fifth value, when present, is the narrower visible base of a tall furnishing.
// Coordinates use the 640 × 360 authoring grid; the player's feet stay 12 × 6 world pixels.
function blockedAlongAxis(r: Room, x: number, y: number, endX: number, endY: number) {
  const left = Math.min(x, endX), right = Math.max(x, endX);
  const top = Math.min(y, endY), bottom = Math.max(y, endY);
  if (left < 16 || top < 75 * r.height / 360 || right > r.width - 16 || bottom > r.height - 16) return true;
  return r.obstacles.some(([a, b, w, h, solid = w]) => {
    const start = a + (w - solid) / 2;
    return right + 6 > start * r.width / 640 &&
      left - 6 < (start + solid) * r.width / 640 &&
      bottom > b * r.height / 360 && top - 6 < (b + h) * r.height / 360;
  });
}
export function blocked(r: Room, x: number, y: number) {
  return blockedAlongAxis(r, x, y, x, y);
}

export function pathTo(r: Room, sx: number, sy: number, tx: number, ty: number): Position[] {
  if (sx === tx && sy === ty) return [];
  if (blocked(r, sx, sy) || blocked(r, tx, ty)) return [];
  const cell = 8, cols = Math.ceil(r.width / cell), rows = Math.ceil(r.height / cell);
  const pos = (k: number) => ({ x: (k % cols) * cell, y: Math.floor(k / cols) * cell });

  // Attach each exact endpoint by valid horizontal/vertical steps. Rounding the start
  // directly to a grid cell can put it inside furniture or on the other side of a corner.
  const connectors = (x: number, y: number) => {
    const links = new Map<number, Position[]>();
    for (const gx of new Set([Math.floor(x / cell), Math.ceil(x / cell)])) {
      for (const gy of new Set([Math.floor(y / cell), Math.ceil(y / cell)])) {
        const node = { x: gx * cell, y: gy * cell };
        for (const bend of [{ x: node.x, y }, { x, y: node.y }]) {
          if (blockedAlongAxis(r, x, y, bend.x, bend.y) ||
              blockedAlongAxis(r, bend.x, bend.y, node.x, node.y)) continue;
          links.set(gy * cols + gx, [bend, node]);
          break;
        }
      }
    }
    return links;
  };
  const starts = connectors(sx, sy), ends = connectors(tx, ty);
  if (!starts.size || !ends.size) return [];
  const parent = new Int32Array(cols * rows).fill(-2);
  // Manhattan distance is a lower bound for four-direction movement. At an
  // end connector it equals the remaining distance to the exact click.
  const distance = new Float64Array(parent.length).fill(Infinity);
  type Candidate = { key: number; cost: number; estimate: number; order: number };
  const frontier = new TinyQueue<Candidate>([], (a, b) =>
    a.estimate - b.estimate || b.cost - a.cost || a.order - b.order);
  let order = 0;
  function enqueue(key: number, previous: number, cost: number, p: Position) {
    distance[key] = cost;
    parent[key] = previous;
    frontier.push({ key, cost, estimate: cost + Math.abs(tx - p.x) + Math.abs(ty - p.y), order: order++ });
  }
  for (const key of starts.keys()) {
    const p = pos(key);
    enqueue(key, -1, Math.abs(sx - p.x) + Math.abs(sy - p.y), p);
  }
  while (frontier.length) {
    const { key: k, cost } = frontier.pop()!;
    if (cost !== distance[k]) continue;
    const p = pos(k);
    if (ends.has(k)) {
      const grid = [];
      let root = k;
      while (parent[root] !== -1) {
        grid.push(pos(root));
        root = parent[root];
      }
      const path = [...starts.get(root)!, ...grid.reverse(), ends.get(k)![0], { x: tx, y: ty }];
      return path.filter((point, index) => {
        const previous = index ? path[index - 1] : { x: sx, y: sy };
        return point.x !== previous.x || point.y !== previous.y;
      });
    }
    for (const next of [k + 1, k - 1, k + cols, k - cols]) {
      if (next < 0 || next >= distance.length || cost + cell >= distance[next]) continue;
      const n = pos(next);
      if (blockedAlongAxis(r, p.x, p.y, n.x, n.y)) continue;
      enqueue(next, k, cost + cell, n);
    }
  }
  return [];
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
