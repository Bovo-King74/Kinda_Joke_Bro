import { currentWorld } from "./worldVersion";
import type { State, Relic } from "./engine";
import { heroes, rooms, items, quests } from "./content";
import { blocked } from "./navigation";
export function validateState(value: unknown): value is State {
  if (!record(value)) return false;
  const s = value as unknown as State;
  if (
    s.version !== 1 ||
    s.contentVersion !== 1 ||
    s.assetVersion !== 1 ||
    !heroes.some((h) => h.id === s.hero) ||
    typeof s.room !== "string" ||
    !Object.hasOwn(rooms, s.room) ||
    !["Relax", "Standard", "Caos"].includes(s.difficulty) ||
    typeof s.run !== "string" ||
    !s.run.length ||
    s.run.length > 128
  )
    return false;
  for (const k of [
    "minutes",
    "active",
    "moving",
    "x",
    "y",
    "coins",
    "aura",
    "trust",
    "patience",
    "portraitClock",
    "exposure",
    "ventSeconds",
    "bossRound",
    "encouragements",
  ] as const)
    if (!Number.isFinite(s[k]) || s[k] < 0 || s[k] > Number.MAX_SAFE_INTEGER)
      return false;
  if (
    blocked(rooms[s.room], s.x, s.y) ||
    s.portraitClock >= 180 ||
    s.ventSeconds > 5 ||
    (s.portraitLocked && s.room !== s.portraitRoom) ||
    s.x > rooms[s.room].width ||
    s.y > rooms[s.room].height ||
    s.aura > 100 ||
    s.exposure > 100 ||
    s.bossRound > 5 ||
    !Number.isInteger(s.bossRound)
  )
    return false;
  for (const k of [
    "inventory",
    "kitchen",
    "spirit",
    "keys",
    "relics",
    "flags",
    "journal",
    "album",
    "secrets",
    "visited",
    "sponsors",
  ] as const)
    if (
      !Array.isArray(s[k]) ||
      s[k].some((x) => typeof x !== "string") ||
      new Set(s[k]).size !== s[k].length
    )
      return false;
  if (
    s.inventory.length > 5 ||
    s.kitchen.length > 3 ||
    s.spirit.length > 3 ||
    [...s.inventory, ...s.kitchen, ...s.spirit].some(
      (i) => !Object.hasOwn(items, i),
    )
  )
    return false;
  if (
    new Set([...s.inventory, ...s.kitchen, ...s.spirit]).size !==
    s.inventory.length + s.kitchen.length + s.spirit.length
  )
    return false;
  if (
    !s.flags.includes(currentWorld) ||
    s.relics.some((x) => !quests.some((q) => q.id === x)) ||
    s.visited.some((x) => !Object.hasOwn(rooms, x)) ||
    typeof s.portraitRoom !== "string" ||
    !/^bagno[1-4]$/.test(s.portraitRoom)
  )
    return false;
  if (
    !record(s.words) ||
    Object.entries(s.words).some(
      ([id, w]) =>
        !s.relics.includes(id as Relic) ||
        quests.find((q) => q.id === id)?.word !== w,
    )
  )
    return false;
  if (!record(s.daily) || !record(s.hintLevels)) return false;
  if (
    [...Object.values(s.daily), ...Object.values(s.hintLevels)].some(
      (x) => !Number.isFinite(x) || x < 0,
    )
  )
    return false;
  if (
    ["finished", "assisted", "portraitLocked"].some(
      (k) => typeof s[k as keyof State] !== "boolean",
    )
  )
    return false;
  if (
    s.bossRound > 0 &&
    (s.relics.length !== 3 ||
      Object.keys(s.words).length !== 3 ||
      !s.flags.includes("truth"))
  )
    return false;
  return s.finished === (s.bossRound === 5);
}

function record(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}
