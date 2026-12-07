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
  furniture?: number;
  container?: string;
  mount?: "north" | "east";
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
  doors: { to: string; x: number; y: number; wall?: "north" | "east" | "west" }[];
}
export const rooms = roomData as Record<string, Room>;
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
  goat: "samuele_gobbi",
  fosca: "giulio_foscarin",
  ori: "ori_leonardo_andres",
  tommaso: "tommaso_bianchini",
  jb: "jb",
  creams: "davide_crema",
  pera: "federico_perazzani",
  spirito: "berlusconi",
};

export const easterEggs = eggData;
