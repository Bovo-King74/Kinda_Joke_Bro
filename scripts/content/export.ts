import { voiceLines } from "../../src/domain/voiceLines";
import audio from "../../content/audio.json" with { type: "json" };
import expansion from "../../content/expansion.json" with { type: "json" };
import fs from "node:fs";
import manifest from "../../src/audio/audio_manifest.json" with { type: "json" };
import rhythm from "../../src/audio/rhythm_cues.json" with { type: "json" };
import {
  rooms,
  heroes,
  quests,
  items,
  dialogues,
  challenges,
  easterEggs,
  clues,
  secrets,
} from "../../src/domain/content";
import { blocked, pathTo } from "../../src/domain/navigation";
const mode = process.argv[2];
const errors: string[] = [];
for (const r of Object.values(rooms)) {
  if (new Set(r.points.map((p) => p.id)).size !== r.points.length)
    errors.push("Duplicate point in " + r.id);
  if (!fs.existsSync(`public/assets/world/studies/${r.image}.webp`))
    errors.push("Missing image " + r.id);
  for (const d of r.doors) {
    if (!rooms[d.to]?.doors.some((back) => back.to === r.id))
      errors.push(`One-way door ${r.id} → ${d.to}`);
    const x = (d.x * r.width) / 640,
      y = (d.y * r.height) / 360;
    if (blocked(r, x, y)) errors.push(`Blocked door ${r.id} → ${d.to}`);
  }
  const spawn = r.doors[0];
  for (const p of r.points) {
    const x = (p.x * r.width) / 640,
      y = (p.y * r.height) / 360;
    if (blocked(r, x, y)) errors.push(`Blocked point ${r.id}/${p.id}`);
    else if (
      !pathTo(r, (spawn.x * r.width) / 640, (spawn.y * r.height) / 360, x, y)
        .length &&
      Math.hypot(
        x - (spawn.x * r.width) / 640,
        y - (spawn.y * r.height) / 360,
      ) > 16
    )
      errors.push(`Unreachable point ${r.id}/${p.id}`);
    if (p.kind === "npc" && !Object.hasOwn(dialogues, p.ref))
      errors.push("Unknown NPC " + p.ref);
    if (p.kind === "clue" && !Object.hasOwn(clues, p.ref))
      errors.push("Unknown clue " + p.ref);
    if (
      p.kind === "secret" &&
      !Object.hasOwn(secrets, p.ref) &&
      !Object.hasOwn(clues, p.ref)
    )
      errors.push("Unknown secret " + p.ref);
    if (
      p.kind === "easter-egg" &&
      !easterEggs.some((e) => e.id === p.ref && e.room === r.id)
    )
      errors.push("Unknown easter egg " + p.ref);
    if (p.kind === "item" && !items[String(p.ref)])
      errors.push("Unknown item " + p.ref);
  }
}
for (const h of heroes) {
  const p = `public/assets/characters/${h.asset}/animations.json`;
  if (!fs.existsSync(p)) errors.push("Missing hero " + h.id);
}
for (const [id, d] of Object.entries(dialogues))
  if (!d.source || !d.text) errors.push("Incomplete dialogue " + id);
if (quests.map((q) => q.word).join(" ") !== "STAI CHILL BALDI")
  errors.push("Wrong phrase");
if (challenges.quiz.length < 15) errors.push("Not enough quiz questions");
for (const e of easterEggs) {
  if (!e.proposal || !e.text || !rooms[e.room])
    errors.push("Incomplete easter egg " + e.id);
  if (e.image && !fs.existsSync(`public/assets/easter-eggs/${e.image}`))
    errors.push("Missing easter egg image " + e.id);
  if (
    !rooms[e.room]?.points.some(
      (p) => p.kind === "easter-egg" && p.ref === e.id,
    )
  )
    errors.push("Unreachable easter egg " + e.id);
}
if (new Set(easterEggs.map((e) => e.id)).size !== easterEggs.length)
  errors.push("Duplicate easter egg");
for (const q of [...expansion.riddles, ...expansion.cooperative]) {
  if (!rooms[q.room] || !q.proposal || !q.reward || !q.success) errors.push("Invalid expansion " + q.id);
}
for(const q of expansion.riddles) {
  if(q.answers.length === 0 || q.hints.length !== 3 || q.clues.some(c => !rooms[c.room] || !c.text)) errors.push("Incomplete riddle " + q.id);
}
for(const q of expansion.sidequests) if(!q.proposal || q.steps.some(st=>!rooms[st.room])) errors.push("Invalid sidequest " + q.id);
for(const c of expansion.characters) if(!fs.existsSync(`public/assets/characters/${c.asset}/atlas.png`)) errors.push("Missing unlock asset " + c.id);
const audioPaths = new Set([
  ...Object.keys(voiceLines).map(id => "voice/leati/" + id),
  ...Object.values(audio.npc).map(id => "npc/" + id),
  ...Object.values(audio.music).map(id => "music/" + id),
  ...manifest.music.map(track => "music/" + track.id),
  ...manifest.sfx.map(effect => "sfx/" + effect.id),
]);
if (!manifest.music.some(track => track.id === rhythm.track))
  errors.push("Unknown rhythm track " + rhythm.track);
for (const id of Object.keys(audio.npc))
  if (!Object.hasOwn(dialogues, id)) errors.push("Unknown audio NPC " + id);

for (const path of audioPaths) {
  for (const ext of ["ogg", "wav"]) {
    const asset = `assets/audio/${path}.${ext}`;
    const source = `public/${asset}`;
    if (!fs.statSync(source, { throwIfNoEntry: false })?.size) {
      errors.push("Missing or empty audio " + source);
      continue;
    }
    if (mode === "distribution") {
      const output = `build/web/${asset}`;
      if (!fs.existsSync(output) || !fs.readFileSync(output).equals(fs.readFileSync(source)))
        errors.push("Missing or different distributed audio " + output);
    }
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
const outputs: Record<string, string> = {};
outputs["narrative/scripts/it/leati-voce.txt"] = "[PROPOSTA] Regia e guida vocale\n\n" +
  Object.entries(voiceLines).map(([id,line]) => id + ".ogg\n" + line + "\n").join("\n");
for (const [id, d] of Object.entries(dialogues))
  outputs[`narrative/scripts/it/${id}.txt`] =
    `${d.speaker}\n${d.proposal ? "[PROPOSTA]" : "[BASE]"} ${d.source}\n\n${d.text}\n`;
outputs["narrative/scripts/it/easter-eggs.txt"] = easterEggs
  .map((e) => `[PROPOSTA] ${e.title} — ${e.room}\n${e.text}\n`)
  .join("\n");
outputs["docs/COVERAGE.md"] =
  "# Copertura generata dai contenuti\n\nNon modificare a mano.\n\n| Stanza | Dimensioni | Uscite | Interazioni |\n|---|---|---|---|\n" +
  Object.values(rooms)
    .map(
      (r) =>
        `| ${r.name} | ${r.width} × ${r.height} | ${r.doors.map((d) => rooms[d.to].name).join(", ")} | ${r.points.length} |`,
    )
    .join("\n") +
  "\n\n| Arco | Parola | Fonte |\n|---|---|---|\n" +
  quests.map((q) => `| ${q.title} | ${q.word} | ${q.source} |`).join("\n") +
  "\n";
outputs["docs/COVERAGE.md"] +=
  "\n## Easter egg facoltativi [PROPOSTA]\n\n" +
  easterEggs.map((e) => `- ${e.title}: ${rooms[e.room].name}`).join("\n") +
  "\n";
outputs["narrative/scripts/it/expansion.txt"] = "[PROPOSTA] Fuori programma\n\n" +
  expansion.riddles.map(q => `${q.title} — ${q.room}\n${q.prompt}\n${q.clues.map(c=>c.room+": "+c.text).join("\n")}\nSoluzioni: ${q.answers.join(" / ")}\nSuggerimenti: ${q.hints.join(" → ")}\n${q.success}\n`).join("\n") +
  expansion.sidequests.map(q=>`\n${q.title} — ${q.reward} token\n${q.steps.map(st=>st.room+": "+st.action+" — "+st.text).join("\n")}\n`).join("") +
  expansion.cooperative.map(q=>`\n${q.title} — ${q.room}\n${q.instructions}\n${q.reader}\nSoluzione: ${q.answer}\n${q.solo}\n${q.success}\n`).join("");
outputs["docs/COVERAGE.md"] += "\n## Fuori programma [PROPOSTA]\n\n" + [...expansion.riddles,...expansion.sidequests,...expansion.cooperative].map(q=>`- ${q.title}: ${q.reward} token`).join("\n") + "\n";
if (mode === "export")
  for (const [p, t] of Object.entries(outputs)) {
    fs.mkdirSync(p.slice(0, p.lastIndexOf("/")), { recursive: true });
    fs.writeFileSync(p, t);
  }
if (mode === "check")
  for (const [p, t] of Object.entries(outputs))
    if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== t) {
      console.error("Stale export " + p);
      process.exitCode = 1;
    }
console.log(
  `Contenuti verificati: ${Object.keys(rooms).length} stanze, ${Object.keys(dialogues).length} dialoghi, 3 archi, 4 protagonisti.`,
);

if (mode === "distribution") console.log(`Distribuzione audio verificata: ${audioPaths.size} coppie OGG/WAV.`);
