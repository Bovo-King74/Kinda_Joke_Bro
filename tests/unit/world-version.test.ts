import { expect, it } from "vitest";
import { fresh } from "../../src/domain/engine";
import { currentWorld, migrateWorld } from "../../src/domain/worldVersion";
import { readSave, save, PREFIX } from "../../src/domain/save";
import { rooms } from "../../src/domain/content";
import { blocked } from "../../src/domain/navigation";

for (const generation of ["originale", "world-v2"]) {
  it(`migra una volta la posizione ${generation} e conserva i byte originali al primo autosave`, () => {
    const old = fresh();
    old.x = generation === "originale" ? 320 : 960;
    old.y = generation === "originale" ? 280 : 560;
    old.flags = ["intro", "goat-open"];
    if (generation === "world-v2") old.flags.push(generation);
    const raw = JSON.stringify(old);
    const data = new Map([[PREFIX + "auto", raw]]);
    const storage: Storage = {
      get length() { return data.size; },
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => { data.set(key, value); },
      removeItem: key => { data.delete(key); },
      clear: () => data.clear(),
      key: index => [...data.keys()][index] ?? null,
    };
    const s = readSave(storage, "auto").state!;
    expect(s.x).toBe(rooms.ingresso.width / 2);
    expect(s.y).toBe(rooms.ingresso.height * 280 / 360);
    expect(s.flags).toEqual(["intro", "goat-open", currentWorld]);
    expect(migrateWorld(s)).toEqual(s);
    expect(data.get(PREFIX + "auto")).toBe(raw);
    save(storage, "auto", s);
    expect([...data.entries()].some(([k,v])=>k.includes("recovery") && v === raw)).toBe(true);
  });
}
it("mantiene liberi i piedi accanto a ogni bordo dopo la riduzione", () => {
  for (const r of Object.values(rooms)) {
    const old = { ...fresh(), room:r.id, x:16, y:r.height / .85 - 16, flags:["intro","world-v2"] };
    const s = migrateWorld(old);
    expect(s.flags).toContain(currentWorld);
    expect(blocked(r, s.x, s.y)).toBe(false);
  }
});
it("rifiuta coordinate corrotte o non numeriche nella versione di origine", () => {
  const old = { ...fresh(), flags:["intro","world-v2"] };
  expect(migrateWorld({...old, x:"320"}).x).toBe("320");
  expect(migrateWorld({...old, x:-10}).flags).not.toContain(currentWorld);
});

it("sposta solo i piedi di un vecchio salvataggio coperto dal nuovo lavabo", () => {
  const room = rooms.bagno1;
  const [a, b, w, h] = room.obstacles[1];
  const old = {...fresh(), room: room.id, flags: ["intro", "world-v3", "goat-open"],
    x: (a + w / 2) * room.width / 640, y: (b + h / 2) * room.height / 360};
  expect(blocked(room, old.x, old.y)).toBe(true);
  const updated = migrateWorld(old);
  expect(blocked(room, updated.x, updated.y)).toBe(false);
  expect(updated).toEqual({...old, x: updated.x, y: updated.y, flags: ["intro", "goat-open", currentWorld]});
  expect(migrateWorld(updated)).toEqual(updated);
});
