import { describe, expect, it } from "vitest";
import { fresh } from "../../src/domain/engine";
import { rooms } from "../../src/domain/content";
import {
  expansionContent as data, discover, discovered, solveRiddle, riddleHint,
  completed, tokens, sideStep, nextSideStep, unlockCharacter, joinCoop,
  leaveCoop, coopSession, armCoop, resolveCoop,
} from "../../src/domain/expansion";

describe("Optional Oikia expansion", () => {
  it("references existing rooms, complete clue chains and affordable optional cast", () => {
    expect(data.riddles).toHaveLength(6); expect(data.sidequests).toHaveLength(4); expect(data.cooperative).toHaveLength(2);
    for (const q of data.riddles) {
      expect(rooms[q.room]).toBeDefined(); expect(q.hints).toHaveLength(3);
      for (const clue of q.clues) expect(rooms[clue.room]).toBeDefined();
    }
    for (const q of data.sidequests) for (const step of q.steps) expect(rooms[step.room]).toBeDefined();
    expect(data.characters.reduce((n,c) => n+c.cost,0)).toBeLessThanOrEqual(
      [...data.riddles,...data.sidequests,...data.cooperative].reduce((n,q)=>n+q.reward,0));
  });
  it("requires local clues and accepts each riddle's equivalent answers exactly once", () => {
    for (const q of data.riddles) for (const answer of q.answers) {
      const s = fresh(); s.room = q.room;
      solveRiddle(s,q.id,answer); expect(completed(s,q.id)).toBe(false);
      for (const c of q.clues) { s.room=c.room; discover(s,c.id); }
      s.room=q.room;
      solveRiddle(s,q.id,"sbagliato"); expect(tokens(s)).toBe(0);
      solveRiddle(s,q.id,`  ${answer.toUpperCase()}!  `);
      expect(completed(s,q.id)).toBe(true); expect(tokens(s)).toBe(q.reward);
      solveRiddle(s,q.id,answer); expect(tokens(s)).toBe(q.reward);
      const loaded=JSON.parse(JSON.stringify(s));
      solveRiddle(loaded,q.id,answer); expect(tokens(loaded)).toBe(q.reward);
    }
  });
  it("does not discover remote clues; progressive hints cap and survive reload", () => {
    const s=fresh(); discover(s,"bis-1"); expect(discovered(s,"bis-1")).toBe(false);
    const q=data.riddles[0];
    expect(riddleHint(s,q.id)).toBe(q.hints[0]);
    const loaded=JSON.parse(JSON.stringify(s));
    expect(riddleHint(loaded,q.id)).toBe(q.hints[1]);
    expect(riddleHint(loaded,q.id)).toBe(q.hints[2]);
    expect(riddleHint(loaded,q.id)).toBe(q.hints[2]);
  });
  it("runs all sidequests sequentially with full inventory and atomic one-time rewards", () => {
    const s=fresh(); s.inventory=["pomodoro","pane","lattuga","pesce","formaggio"];
    const inventory=[...s.inventory];
    for (const q of data.sidequests) {
      s.room="bagno4"; sideStep(s,q.id); expect(nextSideStep(s,q.id)?.id).toBe(q.steps[0].id);
      for (const step of q.steps) { s.room=step.room; sideStep(s,q.id); }
      expect(completed(s,q.id)).toBe(true);
      const before=tokens(s); sideStep(s,q.id); expect(tokens(s)).toBe(before);
    }
    expect(tokens(s)).toBe(8); expect(s.inventory).toEqual(inventory);
  });
  it("requires complementary coop contributors, resets on departure and awards once", () => {
    const s=fresh(); const q=data.cooperative[0]; s.room=q.room;
    armCoop(s,q.id); expect(coopSession(s).armed).toBeUndefined();
    joinCoop(s); armCoop(s,q.id);
    resolveCoop(s,q.id,q.answer,1); expect(completed(s,q.id)).toBe(false);
    leaveCoop(s); expect(coopSession(s).armed).toBeUndefined();
    joinCoop(s); armCoop(s,q.id); s.room="ingresso";
    expect(coopSession(s).armed).toBeUndefined();
    s.room=q.room; armCoop(s,q.id); resolveCoop(s,q.id,"sbagliato",2);
    expect(coopSession(s).armed).toBe(q.id);
    resolveCoop(s,q.id,q.answer,2); expect(tokens(s)).toBe(q.reward);
    resolveCoop(s,q.id,q.answer,2); expect(tokens(s)).toBe(q.reward);
    const loaded=JSON.parse(JSON.stringify(s));
    expect(coopSession(loaded).joined).toBe(false); expect(tokens(loaded)).toBe(q.reward);
  });
  it("offers both cooperative missions without another human or time requirement", () => {
    const s=fresh();
    for (const q of data.cooperative) {
      s.room=q.room; armCoop(s,q.id,true); resolveCoop(s,q.id,q.answer,1);
      expect(completed(s,q.id)).toBe(true);
    }
    expect(tokens(s)).toBe(4);
  });
  it("unlocks optional characters once without changing original hero or story", () => {
    const s=fresh(); const original=s.hero;
    expect(joinCoop(s,"samuele")).toBe(false);
    unlockCharacter(s,"samuele"); expect(tokens(s)).toBe(0);
    for(const q of data.sidequests) for(const step of q.steps) {s.room=step.room; sideStep(s,q.id);}
    unlockCharacter(s,"samuele"); expect(tokens(s)).toBe(4);
    unlockCharacter(s,"samuele"); expect(tokens(s)).toBe(4);
    expect(joinCoop(s,"samuele")).toBe(true); expect(s.hero).toBe(original);
    expect(s.relics).toEqual([]); expect(s.coins).toBe(0);
  });
});
