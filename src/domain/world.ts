import { blocked } from "./navigation";
import { rooms, type Point } from "./content";
import { has, hasItem, hour, shower, type State } from "./engine";
export function pointsFor(s: State): Point[] {
  let p = rooms[s.room].points.filter((p) => !(p.ref === "jb" && shower(s)));
  if (hour(s) >= 20 && hour(s) < 20.15) {
    p = p.filter((p) => p.kind !== "npc" || p.ref === "leati");
    if (s.room === "salotto")
      for (const [i, id] of [
        "tommaso",
        "baldi",
        "ori",
        "jb",
        "creams",
        "pera",
        "fosca",
        "goat",
      ].entries())
        p.push({
          id: "dinner-" + id,
          label: "Parla con " + id,
          kind: "npc",
          x: 350 + (i % 4) * 60,
          y: 320 - Math.floor(i / 4) * 35,
          ref: id,
        });
  }
  if (s.room === "salotto" && hour(s) >= 10 && hour(s) < 11)
    p.push({
      id: "ospiti",
      label: "Fotografa gli ospiti",
      kind: "photo",
      x: 340,
      y: 250,
      ref: "ospiti",
    });
  if (
    ["ingresso", "salotto", "corridoio", "notte"].includes(s.room) &&
    hour(s) >= 18 &&
    hour(s) < 23
  ) {
    const route = ["ingresso", "salotto", "corridoio", "notte"];
    if (route[Math.floor(((s.minutes - 1080) % 240) / 60 + 4) % 4] === s.room)
      p.push({
        id: "rebecca",
        label: "Parla con Rebecca",
        kind: "npc",
        x: 380,
        y: 280,
        ref: "rebecca",
      });
  }
  return p.map(point => point.container && !has(s,"open-"+point.id) ? {...point,label:"Ispeziona "+point.container} : point);
}

/** One spatial selection drives both the prompt and E, so the advertised action always wins. */
export function nearestInteraction(s: State, facing?: string, points = pointsFor(s)) {
  const r = rooms[s.room];
  const candidates = [
    ...points.map((point) => ({
      kind: "point" as const,
      point,
      x: point.x,
      y: point.y,
      radius: 42,
    })),
    ...r.doors.map((door) => ({
      kind: "door" as const,
      door,
      x: door.x,
      y: door.y,
      radius: 26,
    })),
  ];
  const visible = (x: number, y: number) => {
    const d=Math.hypot(x-s.x,y-s.y);
    for(let t=6;t<d-8;t+=4) if(blocked(r,s.x+(x-s.x)*t/d,s.y+(y-s.y)*t/d))return false;
    return true;
  };
  const dir=({up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]} as Record<string,number[]>)[facing??''];
  return candidates
    .filter(t=>t.kind!=='point'||!['item','key','coins'].includes(t.point.kind)||!pointStatus(s,t.point))
    .filter(t=>visible(t.x*r.width/640,t.y*r.height/360))
    .map((target) => ({
      target,
      distance: Math.hypot(
        (target.x * r.width) / 640 - s.x,
        (target.y * r.height) / 360 - s.y,
      ),
    }))
    .filter(({ target, distance }) => distance < target.radius)
    .sort((a, b) => {
      const score=(t:typeof a)=>t.distance-(dir?((t.target.x*r.width/640-s.x)*dir[0]+(t.target.y*r.height/360-s.y)*dir[1])*.25:0);
      return score(a)-score(b);
    })[0]?.target;
}
export function pointStatus(s: State, p: Point) {
  const ref = String(p.ref);
  if (p.kind === "expansion") return s.flags.filter(f=>f.startsWith("exp-done-")).length + " completati";
  if (p.kind === "item" && (has(s,"found-"+ref) || hasItem(s, ref) || has(s, "used-" + ref)))
    return "Raccolto";
  if (p.kind === "key" && (s.keys.includes(ref) || has(s,"found-"+ref))) return "Raccolto";
  if (p.kind === "coins" && has(s, p.id)) return "Vuoto";
  if (p.kind === "clue" && has(s, ref)) return "Annotato";
  if (p.kind === "secret" && s.secrets.includes(ref)) return "Scoperto";
  if (p.kind === "easter-egg" && has(s, "egg-" + ref)) return "Scoperto";
  return "";
}
