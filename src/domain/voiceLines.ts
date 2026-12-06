import audio from "../../content/audio.json";
import { dialogues, quests } from "./content";

export const voiceLines = Object.fromEntries([
  ...(["intro", "leati", "revelation", "ending"] as const).map(id => [id, dialogues[id].text]),
  ...quests.flatMap(q => q.hint.map((text, i) => [`${q.id}-${i + 1}`, text])),
  ...Object.entries(audio.guide),
]);
