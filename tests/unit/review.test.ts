import { describe, it, expect, vi, afterEach } from "vitest";
import { fresh, validateState, flag, grade } from "../../src/domain/engine";
import {
  importCandidates,
  readSave,
  save,
  PREFIX,
} from "../../src/domain/save";
import { rooms, easterEggs } from "../../src/domain/content";
import { discoverEasterEgg } from "../../src/domain/easterEggs";
import { nearestInteraction, pointStatus } from "../../src/domain/world";
import { nextSteps } from "../../src/domain/objectives";
import { Mixer } from "../../src/audio/Mixer";

function memoryStorage() {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  } as Storage;
  return { data, storage };
}
describe("revisione: confine dei salvataggi", () => {
  it.each([
    { room: "constructor" },
    { room: ["ingresso"] },
    { portraitRoom: ["bagno1"] },
    { room: "__proto__" },
    { inventory: ["toString"] },
    { words: [] },
    { daily: [] },
    { hintLevels: [] },
    { x: 0, y: 0 },
    { x: 80, y: rooms.ingresso.height * 75 / 360 - 1 },
    { portraitClock: 1e30 },
    { minutes: 1e30 },
    { portraitLocked: true },
    { ventSeconds: 1e30 },
  ])("rifiuta dati non riproducibili senza lanciare eccezioni: %j", (patch) => {
    expect(validateState({ ...fresh(), ...patch })).toBe(false);
  });
  it("non moltiplica copie identiche; conserva due sostituzioni nello stesso millisecondo", () => {
    const { data, storage } = memoryStorage();
    const s = fresh();
    save(storage, "1", s, true);
    save(storage, "1", s, true);
    expect(data.size).toBe(1);
    vi.spyOn(Date, "now").mockReturnValue(123);
    s.coins = 1;
    save(storage, "1", s, true);
    s.coins = 2;
    save(storage, "1", s, true);
    expect([...data.keys()].filter((k) => k.includes("recovery"))).toHaveLength(
      2,
    );
  });
  it("recupera le copie esportate senza accettare versioni future o modificare gli slot", () => {
    const a = fresh("mef"),
      b = fresh("nanni");
    expect(
      importCandidates({
        [PREFIX + "auto"]: JSON.stringify(a),
        [PREFIX + "recovery-123"]: JSON.stringify(b),
        [PREFIX + "3"]: '{"version":999}',
        irrelevant: JSON.stringify(a),
      }).map((v) => v.state.hero),
    ).toEqual(["mef", "nanni"]);
    expect(importCandidates(a)[0].state).toEqual(a);
  });
  it("gestisce la memoria negata e conserva lo slot se il backup fallisce", () => {
    expect(
      readSave(
        {
          getItem() {
            throw new DOMException("denied");
          },
        } as unknown as Storage,
        "auto",
      ).error,
    ).toContain("non disponibile");
    const { data, storage } = memoryStorage();
    save(storage, "auto", fresh());
    const previous = data.get(PREFIX + "auto");
    storage.setItem = () => {
      throw new DOMException("QuotaExceededError");
    };
    expect(() => save(storage, "auto", fresh(), true)).toThrow();
    expect(data.get(PREFIX + "auto")).toBe(previous);
  });
});
describe("esplorazione e contenuti facoltativi", () => {
  for (const egg of easterEggs)
    it(
      egg.id + ": idempotente e senza effetti su inventario, grado e storia",
      () => {
        const s = fresh();
        s.room = egg.room;
        const before = grade(s);
        expect(discoverEasterEgg(s, egg.id)?.first).toBe(true);
        expect(discoverEasterEgg(s, egg.id)?.first).toBe(false);
        expect(s.journal.filter((t) => t.includes(egg.title))).toHaveLength(1);
        expect(s.inventory).toEqual([]);
        expect(s.secrets).toEqual([]);
        expect(s.relics).toEqual([]);
        expect(s.coins).toBe(0);
        expect(grade(s)).toBe(before);
        s.room = "bagno1";
        expect(discoverEasterEgg(s, egg.id)).toBeUndefined();
      },
    );
  it("usa la stessa selezione vicina per prompt e azione", () => {
    const s = fresh();
    s.room = "bagno1";
    s.x = rooms.bagno1.width / 2;
    s.y = rooms.bagno1.height * 295 / 360;
    expect(nearestInteraction(s)?.kind).toBe("point");
    const door = rooms.bagno1.doors[0];
    s.x = door.x * rooms.bagno1.width / 640;
    s.y = door.y * rooms.bagno1.height / 360 + 5;
    expect(nearestInteraction(s)?.kind).toBe("door");
  });
  it("propone passi diversi dopo indizio, accesso al club e premio", () => {
    const s = fresh();
    expect(nextSteps(s).find((q) => q.id === "book")?.text).toContain(
      "lavagnetta",
    );
    flag(s, "minecraft");
    expect(nextSteps(s).find((q) => q.id === "book")?.text).toContain(
      "Parla a Tommaso",
    );
    flag(s, "goat-open");
    expect(nextSteps(s).find((q) => q.id === "book")?.text).toContain("JB");
    s.relics.push("book");
    expect(nextSteps(s).find((q) => q.id === "book")?.text).toContain(
      "decifrare",
    );
    s.words.book = "CHILL";
    expect(nextSteps(s).some((q) => q.id === "book")).toBe(false);
  });
  it("un ingrediente depositato risulta raccolto nella stanza", () => {
    const s = fresh();
    s.kitchen.push("pane");
    expect(
      pointStatus(s, {
        id: "pane",
        label: "Pane",
        kind: "item",
        x: 0,
        y: 0,
        ref: "pane",
      }),
    ).toBe("Raccolto");
  });
});
function mixer() {
  const m = new Mixer();
  const nodes: {
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
  }[] = [];
  m.ctx = {
    currentTime: 0,
    createGain: () => ({ connect: vi.fn(), gain: {
      setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn(),
    } }),
    createBufferSource: () => {
      const n = { start: vi.fn(), stop: vi.fn(), connect: vi.fn() };
      nodes.push(n);
      return n;
    },
    decodeAudioData: vi.fn().mockResolvedValue({ duration: 30 }),
  } as unknown as AudioContext;
  m.musicGain = {} as GainNode;
  return { m, nodes };
}
describe("audio: caricamento, pausa e annullamento", () => {
  it("non avvia una traccia che termina il caricamento durante la pausa", async () => {
    const { m, nodes } = mixer();
    let resolve!: (b: AudioBuffer) => void;
    vi.spyOn(m, "buffer").mockImplementation(
      () => new Promise((r) => (resolve = r)),
    );
    const playing = m.play("05_borlotti_a_tempo", true);
    m.pause();
    resolve({ duration: 30 } as AudioBuffer);
    expect(await playing).toBe(true);
    expect(nodes).toHaveLength(0);
    expect(m.position()).toBe(0);
    vi.mocked(m.buffer).mockResolvedValue({ duration: 30 } as AudioBuffer);
    await m.resume();
    expect(nodes).toHaveLength(1);
    expect(nodes[0].start).toHaveBeenCalledWith(0, 0);
  });
  it("una vecchia richiesta non sovrascrive la nuova traccia", async () => {
    const { m, nodes } = mixer();
    let resolve!: (b: AudioBuffer) => void;
    vi.spyOn(m, "buffer")
      .mockImplementationOnce(() => new Promise((r) => (resolve = r)))
      .mockResolvedValue({ duration: 30 } as AudioBuffer);
    const old = m.play("05_borlotti_a_tempo");
    await m.play("02_oikia_in_giro");
    resolve({ duration: 30 } as AudioBuffer);
    expect(await old).toBe(false);
    expect(m.track).toBe("02_oikia_in_giro");
    expect(nodes).toHaveLength(1);
  });
  it("usa WAV anche se la richiesta OGG fallisce in rete e condivide il download", async () => {
    const { m } = mixer();
    const fetcher = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline ogg"))
      .mockResolvedValue({
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(4),
      });
    vi.stubGlobal("fetch", fetcher);
    const [a, b] = await Promise.all([
      m.buffer("sfx/retry"),
      m.buffer("sfx/retry"),
    ]);
    expect(a).toBe(b);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[1][0]).toMatch(/\.wav$/);
  });
  it("ripresa con audio mancante non genera una rejection non gestita", async () => {
    const { m } = mixer();
    m.track = "missing";
    m.paused = true;
    vi.spyOn(m, "buffer").mockRejectedValue(new Error("missing"));
    await expect(m.resume()).resolves.toBeUndefined();
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
