/** The world and the inventory use the same 48 px cells in objects.svg. */
export const objectFrames = [
  "pane",
  "ketchup",
  "mortadella",
  "formaggio",
  "pesce",
  "torcia",
  "nutella",
  "base",
  "cima",
  "panino",
  "pasta",
  "biscotto",
  "panno",
  "svelto",
  "spugna",
  "ventaglio",
  "cola",
  "programma",
  "polaroid",
  "maschera",
  "aux",
  "silenzio",
  "pass-amico",
  "dossier",
  "bell",
  "vegetables",
  "coins",
  "drain",
  "nail",
  "tag",
] as const;

const frames = new Map<string, number>(objectFrames.map((id, index) => [id, index]));
export function objectFrame(id: string) {
  return frames.get(id);
}
