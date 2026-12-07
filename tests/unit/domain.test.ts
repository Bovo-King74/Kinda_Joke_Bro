import { describe, it, expect } from "vitest";
import {
  fresh,
  flag,
  craft,
  pickup,
  storeItem,
  travel,
  findPortrait,
  finishDuel,
  finishDance,
  decode,
  openFinale,
  bossWin,
  validateState,
  tick,
  shower,
  waitUntil,
  submitSandwich,
  speed,
  grade,
  type State,
  type Hero,
  type Relic,
} from "../../src/domain/engine";
import { rooms, challenges, heroes, npcAssets } from "../../src/domain/content";
import { roomRoute, blocked, pathTo } from "../../src/domain/navigation";
import { save, readSave, PREFIX } from "../../src/domain/save";
import fs from "node:fs";
const walk = (s: State, to: string) => {
  for (const r of roomRoute(s.room, to)) expect(travel(s, r)).toBe("");
};
function pot(s: State) {
  walk(s, "cucina");
  pickup(s, "pane");
  pickup(s, "mortadella");
  walk(s, "camera2");
  pickup(s, "nutella");
  walk(s, "cucina");
  expect(craft(s, "base")).toContain("pronto");
  walk(s, "camera1");
  pickup(s, "formaggio");
  walk(s, "magazzino");
  pickup(s, "pesce");
  walk(s, "cucina");
  pickup(s, "ketchup");
  expect(craft(s, "cima")).toContain("pronto");
  expect(craft(s, "panino")).toContain("pronto");
  expect(submitSandwich(s)).toBe(true);
  expect(finishDance(s, 8, true)).toBe(true);
  expect(decode(s, "pot", "BALDI")).toBe(true);
}
function book(s: State) {
  walk(s, "salotto");
  flag(s, "minecraft");
  flag(s, "goat-open");
  walk(s, "piacere");
  expect(
    finishDuel(
      s,
      challenges.duel.map((q) => q.answer),
    ),
  ).toBe(true);
  expect(decode(s, "book", "CHILL")).toBe(true);
}
function portrait(s: State) {
  walk(s, "scale");
  flag(s, "portrait-start");
  walk(s, s.portraitRoom);
  const spots: Record<string, string> = {
    bagno1: "specchio",
    bagno2: "nicchia",
    bagno3: "specchio",
    bagno4: "vano asciutto",
  };
  expect(findPortrait(s, spots[s.room])).toBe(true);
  expect(decode(s, "portrait", "STAI")).toBe(true);
}
const orders: Relic[][] = [
  ["pot", "book", "portrait"],
  ["pot", "portrait", "book"],
  ["book", "pot", "portrait"],
  ["book", "portrait", "pot"],
  ["portrait", "pot", "book"],
  ["portrait", "book", "pot"],
];
describe("24 percorsi indipendenti, senza monete o sponsor", () => {
  for (const h of heroes)
    for (const order of orders)
      it(h.name + " · " + order.join(" → "), () => {
        const s = fresh(h.id as Hero);
        for (const q of order) {
          ({ pot, book, portrait })[q](s);
          expect(validateState(s)).toBe(true);
        }
        expect(s.coins).toBe(0);
        walk(s, "ingresso");
        expect(openFinale(s, "STAI CHILL BALDI")).toBe(true);
        expect(s.keys).toEqual(expect.arrayContaining(["spugna", "ventaglio"]));
        for (let round = 1; round <= 4; round++)
          expect(bossWin(s, round)).toBe(true);
        expect(s.finished).toBe(true);
        expect(validateState(s)).toBe(true);
      });
});
describe("transazioni e recupero", () => {
  it("non perde ingredienti con zaino pieno; deposito e craft conservano quantità", () => {
    const s = fresh();
    walk(s, "cucina");
    for (const i of ["pane", "nutella", "mortadella", "formaggio", "pesce"])
      pickup(s, i);
    expect(pickup(s, "ketchup")).toContain("pieno");
    expect(s.inventory).toHaveLength(5);
    storeItem(s, "formaggio", "kitchen");
    pickup(s, "ketchup");
    expect(craft(s, "base")).toContain("pronto");
    storeItem(s, "formaggio", "kitchen", true);
    expect(craft(s, "cima")).toContain("pronto");
    expect(craft(s, "panino")).toContain("pronto");
    expect(s.inventory).toEqual(["panino"]);
    expect(validateState(JSON.parse(JSON.stringify(s)))).toBe(true);
  });
  it("rifiuta ricetta incompleta senza consumare; doppia ricompensa e fonte alternativa non duplicano", () => {
    const s = fresh();
    walk(s, "cucina");
    pickup(s, "pane");
    const before = [...s.inventory];
    craft(s, "base");
    expect(s.inventory).toEqual(before);
    pickup(s, "pane");
    expect(s.inventory).toEqual(before);
    flag(s, "sandwich");
    finishDance(s, 9);
    finishDance(s, 9);
    expect(s.relics).toEqual(["pot"]);
  });
  it("salvataggi corrotti o futuri protetti, sostituzione con recovery", () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
      get length() {
        return map.size;
      },
      clear: () => map.clear(),
      key: (i: number) => [...map.keys()][i] ?? null,
      removeItem: (k: string) => {
        map.delete(k);
      },
    } as Storage;
    storage.setItem(PREFIX + "auto", "{bad");
    expect(save(storage, "auto", fresh())).toBe(false);
    expect(readSave(storage, "auto").error).toContain("corrotto");
    expect(storage.getItem(PREFIX + "auto")).toBe("{bad");
    save(storage, "auto", fresh(), true);
    expect([...map.keys()].some((k) => k.includes("recovery"))).toBe(true);
    expect(readSave(storage, "auto").state).toBeDefined();
  });
  it("valida campi e invarianti del salvataggio", () => {
    const s = fresh();
    expect(validateState({ ...s, minutes: NaN })).toBe(false);
    expect(validateState({ ...s, version: 2 })).toBe(false);
    expect(validateState({ ...s, inventory: ["pane", "pane"] })).toBe(false);
    expect(validateState({ ...s, bossRound: 5, finished: true })).toBe(false);
    expect(validateState({ ...s, room: "missing" })).toBe(false);
  });
});
describe("orari, sicurezza e movimento", () => {
  it("quadro bloccato entrando prima della rotazione", () => {
    const s = fresh();
    flag(s, "portrait-start");
    s.portraitClock = 179;
    walk(s, "bagno1");
    tick(s, 2, true);
    expect(s.portraitRoom).toBe("bagno1");
    walk(s, "notte");
    tick(s, 2, true);
    expect(s.portraitRoom).toBe("bagno2");
  });
  it("doccia 13–16, attese, vapore e nessuna morte dopo domenica", () => {
    const s = fresh();
    s.minutes = 1440 + 13 * 60;
    expect(shower(s)).toBe(true);
    walk(s, "corridoio");
    expect(travel(s, "bagno4")).toContain("doccia");
    s.minutes += waitUntil(s, 16);
    expect(shower(s)).toBe(false);
    expect(travel(s, "bagno4")).toBe("");
    s.y = 240;
    tick(s, 13, true);
    expect(s.exposure).toBe(0);
    const room = rooms[s.room];
    expect(s.x).toBe(room.doors[0].x * room.width / 640);
    expect(s.y).toBe(room.doors[0].y * room.height / 360);
    s.minutes = 10000;
    expect(grade(s)).toBe("Bronzo");
    expect(validateState(s)).toBe(true);
  });
  it("peso massimo 15%, scatto successivo al peso", () => {
    const s = fresh("orfy");
    s.relics = ["pot"];
    s.inventory = ["pane", "nutella", "mortadella", "formaggio", "pesce"];
    expect(speed(s)).toBeCloseTo(100.3);
    expect(speed(s, true)).toBeCloseTo(160.48);
  });
  it("tutte le porte e tutti i punti sono raggiungibili senza collisione", () => {
    for (const r of Object.values(rooms)) {
      for (const d of r.doors) {
        expect(rooms[d.to].doors.some((q) => q.to === r.id)).toBe(true);
        const x = (d.x * r.width) / 640,
          y = (d.y * r.height) / 360;
        expect(blocked(r, x, y)).toBe(false);
        for (const other of r.doors) {
          const tx = (other.x * r.width) / 640,
            ty = (other.y * r.height) / 360;
          if (other !== d)
            expect(
              pathTo(r, x, y, tx, ty).length,
              `${r.id} ${d.to}→${other.to}`,
            ).toBeGreaterThan(0);
        }
      }
    }
  });
  it("ogni ostacolo blocca il centro e il corpo non attraversa i confini", () => {
    for (const r of Object.values(rooms)) {
      expect(blocked(r, 5, 200)).toBe(true);
      for (const [x, y, w, h] of r.obstacles)
        expect(
          blocked(
            r,
            ((x + w / 2) * r.width) / 640,
            ((y + h / 2) * r.height) / 360,
          ),
        ).toBe(true);
    }
  });
});
describe("asset consegnati", () => {
  it("12 atlanti, 64 pose e durate individuali per ogni personaggio", () => {
    const root = "public/assets/characters";
    // Le due sagome provvisorie sono verificate separatamente nel test successivo.
    const pack = fs.readdirSync(root, { withFileTypes: true })
      .filter(entry => entry.isDirectory() && !["baldi", "rebecca"].includes(entry.name));
    expect(pack).toHaveLength(12);
    for (const { name: dir } of pack) {
      const json = JSON.parse(
        fs.readFileSync(`${root}/${dir}/animations.json`, "utf8"),
      );
      const seqs = Object.values(json.animations) as {
        frames: number[];
        durations_ms: number[];
      }[];
      expect(seqs).toHaveLength(17);
      expect(new Set(seqs.flatMap((a) => a.frames)).size).toBe(64);
      for (const a of seqs) {
        expect(a.frames.length).toBe(a.durations_ms.length);
        expect(a.durations_ms.every((d) => d > 0)).toBe(true);
      }
    }
  });
  it("tutti gli incontri hanno uno sprite e un ritratto anche fuori dal cast animato", () => {
    const ids = new Set(["rebecca", ...Object.values(rooms).flatMap(room =>
      room.points.filter(p => p.kind === "npc" && p.ref !== "leati").map(p => String(p.ref))
    )]);
    for (const id of ids) {
      expect(npcAssets[id], id).toBeTruthy();
      for (const file of ["atlas.png", "idle_preview.png", "animations.json"])
        expect(fs.existsSync(`public/assets/characters/${npcAssets[id]}/${file}`), id + "/" + file).toBe(true);
    }
    for (const id of ["baldi", "rebecca"]) {
      const dir = `public/assets/characters/${npcAssets[id]}`;
      const { animations } = JSON.parse(fs.readFileSync(dir + "/animations.json", "utf8"));
      expect(animations.idle_down.frames).toEqual([0]);
      const png = fs.readFileSync(dir + "/atlas.png");
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([12*48,48]);
      for(const dir of ["up","down","left","right"]){
        expect(animations["idle_"+dir].frames).toHaveLength(1);
        expect(new Set(animations["walk_"+dir].frames).size).toBe(3);
      }
    }
  });
  it("loop e cue ritmo hanno i file runtime", () => {
    expect(
      fs
        .readdirSync("public/assets/audio/music")
        .filter((f) => f.endsWith(".ogg")),
    ).toHaveLength(10);
    expect(
      fs
        .readdirSync("public/assets/audio/sfx")
        .filter((f) => f.endsWith(".ogg")),
    ).toHaveLength(18);
    expect(
      JSON.parse(
        fs.readFileSync("src/audio/rhythm_cues.json", "utf8"),
      ),
    ).toBeTruthy();
  });
});
