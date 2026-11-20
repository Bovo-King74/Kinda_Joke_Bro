// Test-only checkpoints, never loaded by the game or included in dist.
import fs from "node:fs";
import {
  fresh,
  flag,
  award,
  decode,
  openFinale,
} from "../../src/domain/engine";
fs.mkdirSync("tests/fixtures", { recursive: true });
fs.writeFileSync("tests/fixtures/fresh.json", JSON.stringify(fresh()));
const pot = fresh();
pot.room = "cucina";
pot.x = 230;
pot.y = 190;
pot.visited.push("cucina");
flag(pot, "sandwich");
fs.writeFileSync("tests/fixtures/dance.json", JSON.stringify(pot));
const boss = fresh();
for (const [id, word] of [
  ["portrait", "STAI"],
  ["book", "CHILL"],
  ["pot", "BALDI"],
] as const) {
  award(boss, id);
  decode(boss, id, word);
}
openFinale(boss, "STAI CHILL BALDI");
boss.bossRound = 2;
fs.writeFileSync("tests/fixtures/boss.json", JSON.stringify(boss));
const duel = fresh();
duel.room = "piacere";
duel.x = 395;
duel.y = 240;
duel.visited.push("piacere");
duel.inventory = ["biscotto"];
flag(duel, "goat-open");
fs.writeFileSync("tests/fixtures/duel.json", JSON.stringify(duel));
const mist = fresh("nanni");
mist.room = "bagno3";
mist.x = 400;
mist.y = 240;
mist.visited.push("bagno3");
mist.exposure = 94;
fs.writeFileSync("tests/fixtures/mist.json", JSON.stringify(mist));
