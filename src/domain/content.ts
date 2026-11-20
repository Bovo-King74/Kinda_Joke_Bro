import eggData from "../../content/easter-eggs.json";
import roomData from "../../content/rooms.json";
import heroData from "../../content/characters.json";
import questData from "../../content/quests.json";
import itemData from "../../content/items.json";
import dialogueData from "../../content/dialogues/it/story.json";
import clueData from "../../content/clues.json";
import secretData from "../../content/secrets.json";
import challengeData from "../../content/challenges.json";
export interface Point {
  id: string;
  label: string;
  kind: string;
  x: number;
  y: number;
  ref: string | number;
}
export interface Room {
  id: string;
  name: string;
  width: number;
  height: number;
  image: string;
  description: string;
  obstacles: number[][];
  points: Point[];
  doors: { to: string; x: number; y: number }[];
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
  fosca: "giulio_foscarin",
  ori: "ori_leonardo_andres",
  tommaso: "tommaso_bianchini",
  jb: "jb",
  creams: "davide_crema",
  pera: "federico_perazzani",
  spirito: "berlusconi",
};

export const easterEggs = eggData;
