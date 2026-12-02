import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import design from "../../content/interiors.json";
import { items, rooms } from "../../src/domain/content";
import { objectFrame, objectFrames } from "../../src/game/objectArt";
import { pointArt } from "../../src/game/pointArt";
import interiors from "../../public/assets/world/interiors.json";
import facades from "../../public/assets/world/facades.json";
import ambient from "../../public/assets/world/ambient.json";

describe("Atlanti della Oikia", () => {
  it("abbina pareti, luce e arredi a tutte le stanze e alle loro impronte", () => {
    const keys = Object.keys(rooms).sort();
    for (const data of [design,facades.frames,ambient.frames]) {
      expect(Object.keys(data).sort()).toEqual(keys);
    }
    for (const [id,room] of Object.entries(design)) {
      for (const place of [...room.wall,...room.carpets]) {
        expect(interiors.frames).toHaveProperty(String(place[0]));
      }
      for (const [index,frame] of Object.entries(room.furniture)) {
        expect(rooms[id].obstacles[Number(index)]).toBeDefined();
        expect(interiors.frames).toHaveProperty(frame);
      }
    }
  });

  it("assegna la stessa cella agli ingredienti raccolti e a quelli nella scena", () => {
    const atlas=readFileSync("public/assets/world/objects.png");
    expect(atlas.readUInt32BE(16)).toBe(objectFrames.length*48);
    expect(atlas.readUInt32BE(20)).toBe(48);
    expect(new Set(objectFrames).size).toBe(objectFrames.length);
    for(const id of Object.keys(items)) expect(objectFrame(id)).toBeDefined();
    for(const room of Object.values(rooms)) for(const point of room.points) {
      const art=pointArt(point);
      if(art.texture==="interiors") expect(interiors.frames).toHaveProperty(String(art.frame));
      if(["item","key"].includes(point.kind)) {
        expect(art.texture).toBe("objects");
        expect(art.frame).toBe(objectFrame(String(point.ref)));
      }
    }
  });
});
