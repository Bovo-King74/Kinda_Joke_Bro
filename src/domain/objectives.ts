import copy from "../../content/objectives.json";
import { quests } from "./content";
import { has, hasItem, type State } from "./engine";
/** Contextual next actions; never reveal a decoding solution before its discovery. */
export function nextSteps(s: State): { id: string; text: string }[] {
  if (s.finished) return [{ id: "exit", text: copy.exit }];
  if (s.bossRound)
    return [
      {
        id: "finale",
        text: copy.round.replace("{round}", String(s.bossRound)),
      },
    ];
  if (quests.every((q) => s.words[q.id]))
    return [{ id: "lock", text: copy.lock }];
  return quests
    .filter((q) => !s.words[q.id])
    .map((q) => {
      if (s.relics.includes(q.id as "portrait" | "book" | "pot"))
        return { id: q.id, text: copy.decode };
      let text = "";
      if (q.id === "portrait")
        text = has(s, "portrait-start")
          ? copy.portraitSearch
          : copy.portraitStart;
      if (q.id === "book")
        text = has(s, "goat-open")
          ? copy.duel
          : has(s, "minecraft")
            ? copy.talkMinecraft
            : copy.readMinecraft;
      if (q.id === "pot") {
        if (has(s, "sandwich")) text = copy.dance;
        else if (hasItem(s, "panino")) text = copy.deliverSandwich;
        else if (!has(s, "recipe")) text = copy.recipe;
        else text = copy.craft;
      }
      return { id: q.id, text };
    });
}
