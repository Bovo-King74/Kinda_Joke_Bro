import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { z } from 'zod';
import { CharacterSchema, DialogueFileSchema, ItemSchema, QuestSchema, RelicSchema, RoomSchema } from '../src/domain/schema';
import type { DialogueFile } from '../src/domain/schema';
const root=resolve(import.meta.dirname,'..');
const json=async(p:string)=>JSON.parse(await readFile(resolve(root,p),'utf8'));
export async function readContent(){
 const paths=(await readdir(resolve(root,'content/dialogues/it'))).filter(p=>p.endsWith('.json')).sort();
 const files=await Promise.all(paths.map(async p=>DialogueFileSchema.parse(await json(`content/dialogues/it/${p}`))));
 return {files,cast:z.array(CharacterSchema).parse(await json('content/characters/cast.json')),items:z.array(ItemSchema).parse(await json('content/items/items.json')),relics:z.array(RelicSchema).parse(await json('content/items/relics.json')),rooms:z.array(RoomSchema).parse(await json('content/rooms/rooms.json')),quests:z.array(QuestSchema).parse(await json('content/quests/quests.json'))};
}
export function validate(data:Awaited<ReturnType<typeof readContent>>):string[]{
 const errors:string[]=[];const nodes=data.files.flatMap(f=>f.nodes);const ids=new Set(nodes.map(n=>n.id));const indexed=new Map(nodes.map(n=>[n.id,n]));
 const unique=(values:string[],kind:string)=>{if(new Set(values).size!==values.length)errors.push(`ID duplicato in ${kind}`);};
 unique(nodes.map(n=>n.id),'nodi');
 for(const key of ['cast','items','relics','rooms','quests','files'] as const) unique(data[key].map(v=>v.id),key);
 const scenes=new Set([...data.rooms.map(r=>r.id),...data.files.map(f=>f.id)]);
 const speakers=new Set(data.cast.map(c=>c.id));
 for(const n of nodes){
  if(!speakers.has(n.speaker))errors.push(`${n.id}: parlante ignoto ${n.speaker}`);
  if(!scenes.has(n.scene))errors.push(`${n.id}: scena ignota ${n.scene}`);
  unique(n.choices.map(c=>c.id),`scelte di ${n.id}`);
  if(n.integrated)for(const target of [...n.choices.map(c=>c.next),n.onExhausted])if(target&&indexed.has(target)&&!indexed.get(target)!.integrated)errors.push(`${n.id}: collegamento demo a contenuto non integrato ${target}`);
  for(const c of n.choices){if(c.next&&!ids.has(c.next))errors.push(`${n.id}: riferimento assente ${c.next}`);}
  if(n.onExhausted&&!ids.has(n.onExhausted))errors.push(`${n.id}: sconfitta assente ${n.onExhausted}`);
 }
 for(const r of data.rooms){for(const id of r.connections)if(!data.rooms.some(x=>x.id===id))errors.push(`${r.id}: stanza assente ${id}`);}
 for(const q of data.quests){for(const reward of q.rewards)if(![...data.items,...data.relics].some(i=>i.id===reward)&&!['rebecca_tip','gobbi_clue'].includes(reward))errors.push(`${q.id}: ricompensa ignota ${reward}`);}
 const reachable=new Set(nodes.filter(n=>n.entry).map(n=>n.id));
 for(let changed=true;changed;){changed=false;for(const n of nodes)if(reachable.has(n.id))for(const c of n.choices)if(c.next&&!reachable.has(c.next)){reachable.add(c.next);changed=true;} for(const n of nodes)if(reachable.has(n.id)&&n.onExhausted&&!reachable.has(n.onExhausted)){reachable.add(n.onExhausted);changed=true;}}
 for(const n of nodes)if(!reachable.has(n.id))errors.push(`Nodo irraggiungibile: ${n.id}`);
 const terminal=new Set(nodes.filter(n=>n.choices.some(c=>c.next===null)).map(n=>n.id));
 for(let changed=true;changed;){changed=false;for(const n of nodes)if(!terminal.has(n.id)&&n.choices.some(c=>c.next&&terminal.has(c.next))){terminal.add(n.id);changed=true;}}
 for(const n of nodes)if(!terminal.has(n.id))errors.push(`Nessuna uscita dal nodo ${n.id}`);
 return errors;
}
export function exportScript(f:DialogueFile):string {
 const show=(a:unknown[])=>a.length?JSON.stringify(a):'nessuna';
 return `ESPORTATO — NON MODIFICARE QUESTO TXT\nFonte unica: content/dialogues/it/${f.id}.json\nComando: npm run content:export\n${f.title}\n${f.note}\n\n`+f.nodes.map(n=>
 `[NODO: ${n.id}]\nSCENA: ${n.scene}\nPARLANTE: ${n.speaker}\nPROVENIENZA: ${n.provenance}\nINTEGRAZIONE: ${n.integrated?'demo':'solo scritto'}; INGRESSO: ${n.entry?'sì':'no'}\nA PAZIENZA ZERO: ${n.onExhausted??'nessuna transizione'}\nSTATI: ${n.tags.join(', ')||'raccordo'}\nCONDIZIONE: ${show(n.when)}\nTESTO: «${n.text}»\n`+n.choices.map(c=>`SCELTA ${c.id} (${c.tone}): ${c.label}\n  CONDIZIONE: ${show(c.when)}\n  CONSEGUENZA: ${show(c.effects)}\n  VAI A: ${c.next??'TERMINE'}\n`).join('')).join('\n')+'\nSTATI NON APPLICABILI\n'+Object.entries(f.notApplicable).map(([s,why])=>`${s}: ${why}`).join('\n')+'\n';
}
export function coverage(files:DialogueFile[]):string {
 return '# Matrice di copertura — esportata\n\nFonte unica: `content/dialogues/it/*.json`. Non modificare questa tabella a mano. “Solo scritto” significa che il copione esiste ma il percorso non è giocabile. I raccordi senza tag sono inclusi nei TXT. Inventario pieno usa il nodo trasversale `environment.inventory_full` per ogni ricompensa.\n\n| Personaggio / scena | Stato | Nodi | Integrazione | Copione |\n| --- | --- | --- | --- | --- |\n'+files.map(f=>{
  const tags=[...new Set(f.nodes.flatMap(n=>n.tags))].sort();
  return tags.map(t=>{const ns=f.nodes.filter(n=>n.tags.includes(t));return `| ${f.title} | ${t} | ${ns.map(n=>'`'+n.id+'`').join(', ')} | ${ns.every(n=>n.integrated)?'demo':ns.some(n=>n.integrated)?'mista':'solo scritto'} | [TXT](../narrative/scripts/it/${f.id}.txt) |`;}).join('\n')+'\n'+Object.entries(f.notApplicable).map(([s,why])=>`| ${f.title} | ${s} | N/A: ${why} | non applicabile | — |`).join('\n');
 }).join('\n')+'\n';
}
async function main(){
 const data=await readContent();const errors=validate(data);if(errors.length)throw new Error(errors.join('\n'));
 const command=process.argv[2]??'validate';
 if(command==='export'||command==='check'){
  await mkdir(resolve(root,'narrative/scripts/it'),{recursive:true});
  const artifacts=[...data.files.map(f=>({path:`narrative/scripts/it/${f.id}.txt`,text:exportScript(f)})),{path:'docs/COVERAGE.md',text:coverage(data.files)}];
  for(const a of artifacts){if(command==='export')await writeFile(resolve(root,a.path),a.text);else if(await readFile(resolve(root,a.path),'utf8')!==a.text)throw new Error(`${a.path}: export divergente. Esegui npm run content:export`);}
 }
 console.log(`${data.files.length} copioni, ${data.files.reduce((n,f)=>n+f.nodes.length,0)} nodi: schema, riferimenti, ingressi e uscite validi. ${command}`);
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename))main().catch(e=>{console.error(e);process.exitCode=1;});
