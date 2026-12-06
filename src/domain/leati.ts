import { has, type State } from "./engine";

type Pair = readonly [string, string];

function cluesHere(s: State): Pair | undefined {
  if (s.finished || s.bossRound) return;
  if (["ingresso", "scale"].includes(s.room) && !has(s, "portrait-start") && !s.relics.includes("portrait"))
    return ["frame", "nail"];
  if (s.room === "salotto" && !has(s, "minecraft") && !has(s, "goat-open") && !s.relics.includes("book"))
    return ["chalk", "board"];
  if (s.room === "cucina" && !has(s, "recipe") && !s.relics.includes("pot"))
    return ["kitchen", "recipe"];
}

/** Session-only hints. Only active exploration advances the two waiting periods. */
export class LeatiGuide {
  private elapsed = 0;
  private progress = "";
  private heard = new Set<string>();
  private attempts = new Map<string, number>();
  private openedIn = "";
  private sandwichPending = false;

  roomChanged() {
    this.elapsed = 0;
    this.attempts.clear();
    this.sandwichPending = false;
    this.openedIn = "";
  }
  sandwichRefused() {
    if (this.failure("sandwich")) this.sandwichPending = true;
  }
  pathOpened(room: string) { this.openedIn = room; }
  failure(id: string) {
    const attempts = (this.attempts.get(id) ?? 0) + 1;
    this.attempts.set(id, attempts);
    return attempts >= 2 ? this.once(id) : undefined;
  }
  private once(id: string) {
    if (this.heard.has(id)) return;
    this.heard.add(id);
    return id;
  }
  step(s: State, seconds: number) {
    if (this.sandwichPending) {
      this.sandwichPending = false;
      if (s.room === "cucina" && !s.inventory.includes("panino") && !has(s,"sandwich") && !s.relics.includes("pot")) return "sandwich";
    }
    if (this.openedIn) {
      const room = this.openedIn;
      this.openedIn = "";
      if (s.room === room && has(s, "goat-open") && !s.relics.includes("book")) return this.once("opened");
    }
    const pair = cluesHere(s);
    if (!pair) { this.elapsed = 0; return; }
    const progress = [s.room, s.flags.length, s.keys.length, s.journal.length, s.inventory.length, s.relics.length].join("/");
    if (progress !== this.progress) { this.progress = progress; this.elapsed = 0; }
    this.elapsed += seconds;
    if (this.elapsed >= 150) return this.once(pair[1]);
    if (this.elapsed >= 65) return this.once(pair[0]);
  }
}
