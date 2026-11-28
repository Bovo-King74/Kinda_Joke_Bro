import eggData from "../../content/easter-eggs.json" with { type: "json" };
import roomData from "../../content/rooms.json" with { type: "json" };
import heroData from "../../content/characters.json" with { type: "json" };
import questData from "../../content/quests.json" with { type: "json" };
import itemData from "../../content/items.json" with { type: "json" };
import dialogueData from "../../content/dialogues/it/story.json" with { type: "json" };
import clueData from "../../content/clues.json" with { type: "json" };
import secretData from "../../content/secrets.json" with { type: "json" };
import challengeData from "../../content/challenges.json" with { type: "json" };
export interface Point {
  id: string;
  label: string;
  kind: string;
  x: number;
  y: number;
  ref: string | number;
  visual?: { asset: string; support: string; furniture?: number; offset?: [number, number] };
}
export interface Room {
  id: string;
  name: string;
  width: number;
  height: number;
  image: string;
  description: string;
  obstacles: number[][];
  furnitureStart?: number;
  furnitureKinds?: string[];
  legacyObstacles?: number[][];
  points: Point[];
  doors: { to: string; x: number; y: number }[];
}
/** A point follows its authored support; every consumer receives the same coordinates. */
export function resolveRoom(room: Room): Room {
 return {...room, points:room.points.map(p=>{
  const v=p.visual, support=v?.furniture===undefined?undefined:room.obstacles[v.furniture];
  return support && v?.offset ? {...p,x:support[0]+v.offset[0],y:support[1]+v.offset[1]} : p;
 })};
}
export const rooms = Object.fromEntries(Object.entries(roomData).map(([id,r])=>[id,resolveRoom(r as Room)]));
export const heroes = heroData;
export const quests = questData;
export const items: Record<string, string> = itemData;
export const dialogues = dialogueData;
export const clues: Record<string, string> = clueData;
export const secrets: Record<string, string> = secretData;
export const challenges = challengeData;
export const npcAssets: Record<string, string> = {
  baldi: "baldi",
  rebecca: "rebecca",
  goat: "goat",
  fosca: "giulio_foscarin",
  ori: "ori_leonardo_andres",
  tommaso: "tommaso_bianchini",
  jb: "jb",
  creams: "davide_crema",
  pera: "federico_perazzani",
  spirito: "berlusconi",
};

export const easterEggs = eggData;
