import type { Point } from "../domain/content";
import { objectFrame } from "./objectArt";

interface PointArt {
  texture: string;
  frame?: string | number;
  width: number;
}

const cutouts: Record<string, [string, number]> = {
  radio: ["radio", 37], murale: ["painting", 56],
  "segreto-pc": ["laptop", 36], rotonde: ["plan-frame", 45],
  crepa: ["mirror-crack", 36], "egg-vaso-in-ferie": ["flower-table", 45],
};
const pocket: Record<string, string> = {
  campanello: "bell", chiodo: "nail", verdure: "vegetables",
  "segreto-scale": "tag", "segreto-ingresso": "programma",
  alfabeto: "programma", "registro-magazzino": "dossier",
  "egg-tesoro-del-lavello": "drain", "egg-aggiornamento-eterno": "tag",
};

export function pointArt(p: Point): PointArt {
  const prop = p.kind === "item" || p.kind === "key" ? String(p.ref)
    : p.kind === "coins" ? "coins" : p.kind === "expansion" ? "dossier"
    : p.kind === "photo" ? "polaroid" : pocket[p.id];
  const frame = objectFrame(prop);
  if (frame !== undefined) return { texture: "objects", frame, width: 31 };
  const cut = cutouts[p.id];
  if (cut) return { texture: "interiors", frame: cut[0], width: cut[1] };
  return { texture: "inspect-glint", width: p.kind === "search" ? 16 : 12 };
}
