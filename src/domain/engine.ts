import { currentWorld } from "./worldVersion";
import { exposureDamage } from "./vitality";
import { rooms, items, quests, clues, secrets, challenges } from "./content";
export type Hero = "mef" | "nanni" | "sbanghe" | "orfy";
export type Relic = "portrait" | "book" | "pot";
export interface State {
  version: 1;
  contentVersion: 1;
  assetVersion: 1;
  run: string;
  hero: Hero;
  difficulty: "Relax" | "Standard" | "Caos";
  room: string;
  x: number;
  y: number;
  minutes: number;
  active: number;
  moving: number;
  inventory: string[];
  kitchen: string[];
  spirit: string[];
  keys: string[];
  relics: Relic[];
  words: Record<string, string>;
  flags: string[];
  journal: string[];
  album: string[];
  secrets: string[];
  visited: string[];
  coins: number;
  aura: number;
  trust: number;
  patience: number;
  portraitRoom: string;
  portraitClock: number;
  portraitLocked: boolean;
  exposure: number;
  ventSeconds: number;
  bossRound: number;
  sponsors: string[];
  finished: boolean;
  assisted: boolean;
  hintLevels: Record<string, number>;
  daily: Record<string, number>;
  encouragements: number;
}
export function fresh(
  hero: Hero = "orfy",
  difficulty: State["difficulty"] = "Standard",
): State {
  return {
    version: 1,
    contentVersion: 1,
    assetVersion: 1,
    run: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
    hero,
    difficulty,
    room: "ingresso",
    x: rooms.ingresso.width / 2,
    y: rooms.ingresso.height * 280 / 360,
    minutes: 960,
    active: 0,
    moving: 0,
    inventory: [],
    kitchen: [],
    spirit: [],
    keys: [],
    relics: [],
    words: {},
    flags: ["intro", currentWorld],
    journal: [
      "Recupera Ritratto, Libro e Pentola. Il portone è chiuso da Fosca. Puoi iniziare da qualsiasi arco.",
    ],
    album: [],
    secrets: [],
    visited: ["ingresso"],
    coins: 0,
    aura: 100,
    trust: 0,
    patience: 3,
    portraitRoom: "bagno1",
    portraitClock: 0,
    portraitLocked: false,
    exposure: 0,
    ventSeconds: 0,
    bossRound: 0,
    sponsors: [],
    finished: false,
    assisted: false,
    hintLevels: {},
    daily: {},
    encouragements: 0,
  };
}
export function has(s: State, f: string) {
  return s.flags.includes(f);
}
export function flag(s: State, f: string) {
  if (!has(s, f)) s.flags.push(f);
}
export function note(s: State, t: string) {
  if (!s.journal.includes(t)) s.journal.push(t);
}
export function hour(s: State) {
  return (s.minutes % 1440) / 60;
}
export function day(s: State) {
  return Math.floor(s.minutes / 1440);
}
export function shower(s: State) {
  return hour(s) >= 13 && hour(s) < 16 && !has(s, `called-${day(s)}`);
}
export function clockLabel(s: State) {
  const d = [
    "Lunedì",
    "Martedì",
    "Mercoledì",
    "Giovedì",
    "Venerdì",
    "Sabato",
    "Domenica",
  ];
  return `${d[day(s) % 7]} ${String(Math.floor((s.minutes % 1440) / 60)).padStart(2, "0")}:${String(Math.floor(s.minutes % 60)).padStart(2, "0")}${s.minutes > 9840 ? " · Fuori orario" : ""}`;
}
export function tick(s: State, dt: number, moving: boolean) {
  s.minutes += dt;
  s.active += dt;
  if (moving) s.moving += dt;
  if (!s.portraitLocked && !s.relics.includes("portrait")) {
    s.portraitClock += dt;
    while (s.portraitClock >= 180) {
      s.portraitClock -= 180;
      let n = (Number(s.portraitRoom.slice(-1)) % 4) + 1;
      if (n === 4 && (shower(s) || !has(s, "vent-bagno4"))) n = 1;
      s.portraitRoom = "bagno" + n;
    }
  }
  if (s.ventSeconds > 0) {
    s.ventSeconds = Math.max(0, s.ventSeconds - dt);
    if (!s.ventSeconds) flag(s, "vent-" + s.room);
  }
  if (
    ["bagno3", "bagno4", "magazzino"].includes(s.room) &&
    !has(s, "vent-" + s.room)
  ) {
    const safe = s.y > rooms[s.room].height * 0.76;
    s.exposure = Math.max(
      0,
      s.exposure +
        dt *
          (safe ? -10 : ({ bagno3: 5, bagno4: 8, magazzino: 4 }[s.room] ?? 0)),
    );
    if (s.exposure >= 100) {
      const room = rooms[s.room];
      const exit = room.doors[0];
      s.x = exit.x * room.width / 640;
      s.y = exit.y * room.height / 360;
      s.minutes += 10;
      s.exposure = 0;
      note(s, "Esposizione alta: ritorno sulla soglia, nessun oggetto perso.");
      exposureDamage(s);
    }
  }
}
export function waitUntil(s: State, h: number) {
  const target = day(s) * 1440 + h * 60;
  return target > s.minutes ? target - s.minutes : target + 1440 - s.minutes;
}
export function travel(s: State, to: string): string {
  const door = rooms[s.room].doors.find((d) => d.to === to);
  if (!door) return "Questa porta non collega le due stanze.";
  if (to === "piacere" && !has(s, "goat-open"))
    return "Goat aspetta una parola di Tommaso. La lavagnetta Minecraft può aiutarti.";
  if (to === "bagno4" && shower(s))
    return "JB è in doccia fino alle 16:00. Puoi chiamarlo dal campanello o attendere sulla panca.";
  const from = s.room;
  s.room = to;
  s.daily.sipped=0; s.daily.darkSeconds=0;
  const back = rooms[to].doors.find((d) => d.to === from)!;
  s.x = (back.x * rooms[to].width) / 640;
  s.y = (back.y * rooms[to].height) / 360;
  s.exposure = 0;
  s.ventSeconds = 0;
  if (from === "bagno3" || from === "magazzino")
    s.flags = s.flags.filter((f) => f !== "vent-" + from);
  s.portraitLocked = to === s.portraitRoom;
  if (!s.visited.includes(to)) s.visited.push(to);
  flag(s, "safe-entry");
  return "";
}
export function hasItem(s: State, id: string) {
  return [...s.inventory, ...s.kitchen, ...s.spirit].includes(id);
}
export function pickup(s: State, id: string): string {
  if (!items[id]) return "Oggetto non riconosciuto.";
  if (has(s,"found-"+id) || hasItem(s, id) || has(s, "used-" + id))
    return "Hai già recuperato questo oggetto.";
  if (s.inventory.length >= 5)
    return "Zaino pieno: deposita un oggetto nei cassetti o combina Base e Cima al banco.";
  s.inventory.push(id);
  flag(s,"found-"+id);
  return `${items[id]} nello zaino.`;
}
export function storeItem(
  s: State,
  id: string,
  dest: "kitchen" | "spirit",
  take = false,
): string {
  if (
    (dest === "kitchen" && s.room !== "cucina") ||
    (dest === "spirit" && (s.room !== "magazzino" || !has(s, "storage")))
  )
    return "Il deposito non è accessibile qui.";
  const from = take ? s[dest] : s.inventory,
    to = take ? s.inventory : s[dest];
  if (!from.includes(id)) return "Oggetto assente.";
  if (to.length >= (take ? 5 : 3)) return "Non c’è spazio.";
  from.splice(from.indexOf(id), 1);
  to.push(id);
  return take
    ? `${items[id]} ritirato.`
    : `${items[id]} al sicuro nel deposito.`;
}
export const recipes: Record<string, string[]> = {
  base: ["pane", "nutella", "mortadella"],
  cima: ["formaggio", "pesce", "ketchup"],
  panino: ["base", "cima"],
};
export function craft(s: State, id: string): string {
  if (s.room !== "cucina") return "Usa il banco della Cucina.";
  if (!recipes[id]) return "Ricetta sconosciuta.";
  const missing = recipes[id].filter((i) => !s.inventory.includes(i));
  if (missing.length)
    return (
      "Ti manca " +
      missing.map((i) => items[i]).join(", ") +
      ". Ritira gli ingredienti depositati."
    );
  for (const i of recipes[id]) {
    s.inventory.splice(s.inventory.indexOf(i), 1);
    flag(s, "used-" + i);
  }
  s.inventory.push(id);
  return `${items[id]} pronto: occupa un solo slot.`;
}
export function award(s: State, id: Relic) {
  if (!s.relics.includes(id)) {
    s.relics.push(id);
    note(
      s,
      `${quests.find((q) => q.id === id)!.title}: HorcRox recuperato. Esaminalo per decifrare la parola.`,
    );
  }
}
export function decode(s: State, id: Relic, answer: string): boolean {
  if (!s.relics.includes(id)) return false;
  const q = quests.find((q) => q.id === id)!;
  if (answer.trim().toUpperCase() !== q.word) {
    flag(s, "error-" + id);
    return false;
  }
  s.words[id] = q.word;
  note(s, `${q.title} → ${q.word}`);
  return true;
}
export function submitSandwich(s: State) {
  if (has(s, "sandwich")) return true;
  const i = s.inventory.indexOf("panino");
  if (i < 0) return false;
  s.inventory.splice(i, 1);
  flag(s, "sandwich");
  flag(s, "used-panino");
  note(
    s,
    "Ori ha accettato il panino. La radio è pronta: 8 battiti su 12, oppure la sequenza assistita.",
  );
  return true;
}
export function finishDance(s: State, score: number, assisted = false) {
  if (!has(s, "sandwich") || score < 8) return false;
  s.assisted ||= assisted;
  flag(s, "ori-help");
  award(s, "pot");
  return true;
}
export function finishDuel(s: State, answers: string[]) {
  if (!has(s, "goat-open") || shower(s)) return false;
  const score = answers.filter(
    (v, i) => v === challenges.duel[i]?.answer,
  ).length;
  s.aura = Math.max(0, 100 - (6 - score) * 15);
  if (score < 4) {
    s.patience = Math.max(0, s.patience - 1);
    note(
      s,
      "JB: Ascolta le contraddizioni, Ribalta la battuta, chiudi con un Ricordo. Retry gratuito.",
    );
    return false;
  }
  flag(s, "jb-help");
  award(s, "book");
  return true;
}
export function findPortrait(s: State, spot: string) {
  if (s.room !== s.portraitRoom || !has(s, "portrait-start")) return false;
  const correct = (
    {
      bagno1: "specchio",
      bagno2: "nicchia",
      bagno3: "specchio",
      bagno4: "vano asciutto",
    } as Record<string, string>
  )[s.room];
  if (spot !== correct) {
    s.minutes += 1 / 3;
    return false;
  }
  award(s, "portrait");
  return true;
}
export function openFinale(s: State, phrase: string) {
  if (s.relics.length !== 3 || Object.keys(s.words).length !== 3) return false;
  if (phrase.trim().toUpperCase().replace(/\s+/g, " ") !== "STAI CHILL BALDI")
    return false;
  flag(s, "truth");
  s.bossRound = Math.max(1, s.bossRound);
  s.keys = [...new Set([...s.keys, "spugna", "ventaglio"])];
  return true;
}
export function bossWin(s: State, round: number) {
  if (s.bossRound !== round) return false;
  s.bossRound++;
  if (round === 4) {
    s.finished = true;
    flag(s, "exit-open");
  }
  return true;
}
export function grade(s: State) {
  return s.minutes <= 6960 && s.secrets.length >= 8
    ? "Oro"
    : s.minutes <= 9840 || s.secrets.length >= 6
      ? "Argento"
      : "Bronzo";
}
export const BASE_WALK_SPEED = 118;
export function speed(s: State, dash = false) {
  const weight =
    s.relics.includes("pot") && !has(s, "truth")
      ? 1 - s.inventory.length * 0.03
      : 1;
  const nap =
    s.hero === "sbanghe" && s.moving >= 180 && s.moving % 180 < 60 ? 0.7 : 1;
  return BASE_WALK_SPEED * weight * nap * (dash && s.hero === "orfy" ? 1.6 : 1);
}
export function examine(s: State, id: string) {
  if (clues[id]) {
    note(s, clues[id]);
    flag(s, id);
    if (id === "chiodo") flag(s, "portrait-start");
    return clues[id];
  }
  if (secrets[id]) {
    if (!s.secrets.includes(id)) {
      s.secrets.push(id);
      note(s, secrets[id]);
    }
    return secrets[id];
  }
  return "Osservi un dettaglio della stanza.";
}
export function hint(s: State, quest: string, pay: boolean) {
  const q = quests.find((q) => q.id === quest)!;
  const level = Math.min(s.hintLevels[quest] ?? 0, 2),
    cost = level + 1;
  if (pay && s.coins >= cost) s.coins -= cost;
  else s.minutes += cost * 10;
  s.hintLevels[quest] = Math.min(3, level + 1);
  note(s, q.hint[level]);
  return q.hint[level];
}
export { validateState } from "./validation";
