// Run with the preview server active; each check uses isolated browser storage.
import {chromium, expect} from "@playwright/test";
import {existsSync, readFileSync} from "node:fs";

const read = path => JSON.parse(readFileSync(path, "utf8"));
const rooms = read("content/rooms.json");
const audio = read("content/audio.json");
const story = read("content/dialogues/it/story.json");
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ?? (existsSync(chrome) ? chrome : undefined),
  args:["--disable-audio-output","--autoplay-policy=no-user-gesture-required"],
});
function observeAudio() {
  const paths = new WeakMap(), connections = new WeakMap();
  window.plays = [];
  const originalRead = Response.prototype.arrayBuffer;
  Response.prototype.arrayBuffer = async function() {
    const bytes = await originalRead.call(this);
    paths.set(bytes, new URL(this.url).pathname);
    return bytes;
  };
  const decode = AudioContext.prototype.decodeAudioData;
  AudioContext.prototype.decodeAudioData = async function(bytes) {
    const path = paths.get(bytes);
    const decoded = await decode.call(this,bytes);
    paths.set(decoded,path);
    return decoded;
  };
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function(...args) {
    connections.set(this,args[0]);
    return connect.apply(this,args);
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(...args) {
    const event = {path:paths.get(this.buffer), offset:args[1] ?? 0, ended:false, gain:connections.get(this), bus: connections.get(connections.get(this))};
    window.plays.push(event);
    this.addEventListener("ended",()=>event.ended = true);
    return start.apply(this,args);
  };
}
const url = process.env.KJB_URL ?? "http://127.0.0.1:4173";
const page = await browser.newPage();
await page.addInitScript(observeAudio);
const heard = async (tail,n=1,timeout=10000) => {
  await expect.poll(()=>page.evaluate(t=>window.plays.filter(e=>e.path?.endsWith(t)).length,tail),{timeout}).toBe(n);
};
async function visibility(hidden) {
  await page.evaluate(value => {
    Object.defineProperty(document, "hidden", {configurable:true, value});
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.hidden;
  }, hidden);
}
async function load(room,point,additional={}) {
  await page.goto(url);
  const state = read("tests/fixtures/fresh.json");
  Object.assign(state,{room:room.id,visited:[...new Set(["ingresso",room.id])],flags:["intro","world-v4","goat-open"],
    x:Math.round(point.x*room.width/640),y:Math.round(point.y*room.height/360)+3,...additional});
  await page.evaluate(s=>localStorage.setItem("kjb-oikia-v1-auto",JSON.stringify(s)),state);
  await page.locator("#resume").click();
  await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#room-label"), `Caricamento della stanza ${room.id}`).toHaveText(room.name);
  await expect(page.locator("#loading")).toBeHidden();
}
try {
  await page.goto(url);
  const introPath = "/assets/audio/voice/leati/intro.ogg";
  const introRequests = [];
  page.on("request", request => {
    if (new URL(request.url()).pathname === introPath) introRequests.push(request);
  });
  await page.locator("#new-game").click();
  await expect.poll(() => introRequests.length).toBe(1);
  await page.locator('[data-hero="mef"]').click();
  await heard("/voice/leati/intro.ogg");
  expect(introRequests).toHaveLength(1);
  await expect(page.locator(".panel-body")).not.toContainText(story.intro.text);
  await page.getByText("Salta intro e gioca",{exact:true}).click();
  await heard("/music/passo-del-ficus.ogg");
  await page.waitForTimeout(500);
  await page.keyboard.press("Escape");
  await heard("/music/fermata-a-soffietto.ogg");
  await page.getByRole("button",{name:"Come si gioca",exact:true}).click();
  await heard("/music/fermata-a-soffietto.ogg");
  await visibility(true);
  await visibility(false);
  await heard("/music/fermata-a-soffietto.ogg",2);
  await page.keyboard.press("Escape");
  for(let i=0;i<4;i++){await page.keyboard.press("Escape");await page.keyboard.press("Escape");}
  await page.getByRole("button",{name:"Riprendi",exact:true}).click();
  await page.waitForTimeout(500);
  const tracks=await page.evaluate(()=>window.plays.filter(e=>e.path?.includes("/music/")&&!e.ended).map(e=>[e.path,e.offset]));
  expect(tracks).toHaveLength(1);
  expect(tracks[0][0]).toContain("passo-del-ficus");
  expect(tracks[0][1]).toBeGreaterThan(.25);
  console.log("Intro, annullamento, pausa rapida e ripresa",tracks);

  await page.locator('[data-nav="inventory"]').click();
  const starts = await page.evaluate(()=>window.plays.filter(e=>e.path.endsWith("/passo-del-ficus.ogg")).length);
  await visibility(true);
  await visibility(false);
  await heard("/music/passo-del-ficus.ogg",starts+1);
  await page.keyboard.press("Escape");

  for(const [id,file] of Object.entries(audio.npc)) {
    const room=Object.values(rooms).find(r=>r.points.some(p=>p.kind==="npc"&&p.ref===id)) ?? rooms.ingresso;
    const point=room.points.find(p=>p.ref===id) ?? {id:"rebecca",x:380,y:280};
    await load(room,point,{minutes:id==="rebecca"?1080:965,
      ...(id==="tommaso"?{flags:["intro","world-v4","minecraft"]}:{})});
    const clip="/npc/"+file+".ogg";
    await heard(clip,0);
    await page.locator('[data-nav="explore"]').click();
    await page.locator(`[data-point="${point.id}"]`).click();
    await expect(page.locator("#panel-title")).toHaveText(story[id].speaker,{timeout:30000});
    await heard(clip);
    await page.keyboard.press("e"); await page.keyboard.press("e");
    await heard(clip);
    const level=await page.evaluate(t=>window.plays.find(e=>e.path.endsWith(t)).gain.gain.value,clip);
    expect(level).toBeLessThan(.65);
    if (id==="tommaso") {
      await page.getByRole("button",{name:"Parla di Minecraft"}).click();
      await page.getByRole("button",{name:"Continua",exact:true}).click();
      await heard("/voice/leati/opened.ogg");
    }
    if(id==="ori"){
      await page.getByRole("button",{name:"Ricorda la ricetta"}).click();
      await expect.poll(()=>page.evaluate(t=>window.plays.find(e=>e.path.endsWith(t)).ended,clip)).toBe(true);
      await page.getByRole("button",{name:"Torna da Ori"}).click();
      await heard(clip,2);
      for(let n=0;n<2;n++)await page.getByRole("button",{name:"Offri il panino",exact:true}).click();
      await heard("/voice/leati/sandwich.ogg",0);
      await page.keyboard.press("Escape");
      await heard("/voice/leati/sandwich.ogg");
    }
    console.log(id,file,level);
  }
  await load(rooms.ingresso,rooms.ingresso.points.find(p=>p.id==="leati"));
  await page.locator('[data-nav="explore"]').click();await page.locator('[data-point="leati"]').click();
  await heard("/voice/leati/leati.ogg");
  await page.getByRole("button",{name:"Riascolta Leati"}).click();
  await heard("/voice/leati/leati.ogg",2);
  await expect(page.locator(".panel-body")).not.toContainText(story.leati.text);
  await page.getByRole("button",{name:"Aiuto: La cornice in fuga"}).click();
  await page.getByRole("button",{name:"Usa 10 minuti di gioco"}).click();
  await heard("/voice/leati/portrait-1.ogg");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  expect(await page.evaluate(()=>window.plays.filter(e=>!e.ended&&e.path?.includes("/voice/")).length)).toBe(0);
  for (const quest of read("content/quests.json")) {
    for(let n=1;n<=quest.hint.length;n++) {
      await load(rooms.ingresso,rooms.ingresso.points.find(p=>p.id==="leati"), {hintLevels:{[quest.id]:n-1}});
      await page.locator('[data-nav="explore"]').click();await page.locator('[data-point="leati"]').click();
      await page.getByRole("button",{name:"Aiuto: "+quest.title}).click();
      await page.getByRole("button",{name:`Usa ${10*n} minuti di gioco`}).click();
      await heard(`/voice/leati/${quest.id}-${n}.ogg`);
      await expect(page.locator(".panel-body")).not.toContainText(quest.hint[n-1]);
    }
  }
  const mist=read("tests/fixtures/mist.json");
  await load(rooms.bagno3,{x:400,y:240},{...mist,daily:{...mist.daily,health:1}});
  await page.getByRole("button",{name:"Riprova dall’ingresso"}).click();
  await heard("/voice/leati/recovery.ogg");
  await expect(page.locator("#room-label")).toHaveText("Ingresso");
  console.log("Nove foglie vocali e ritorno al checkpoint.");
  const lock=rooms.ingresso.points.find(p=>p.kind==="lock");
  const seals={relics:["portrait","book","pot"], words:{portrait:"STAI",book:"CHILL",pot:"BALDI"}};
  for (const ending of [false,true]) {
    await load(rooms.ingresso,lock,{...seals,finished:ending,bossRound:ending?5:0,flags:ending?["intro","world-v4","truth"]:["intro","world-v4"]});
    await page.locator('[data-nav="explore"]').click();
    await page.locator(`[data-point="${lock.id}"]`).click();
    if (!ending) {
      await page.locator("#phrase").fill("STAI CHILL BALDI");
      await page.locator("#lock-form button").click();
    }
    const scene=ending?"ending":"revelation";
    await heard("/voice/leati/"+scene+".ogg");
    await expect(page.locator(".panel-body")).not.toContainText(story[scene].text);
    await page.waitForTimeout(700);
    const gain=await page.evaluate(()=>window.plays.findLast(e=>e.path?.includes("/music/")&&!e.ended)?.bus.gain.value);
    expect(gain).toBeLessThan(.065);
    expect(gain).toBeGreaterThan(0);
    if (!ending) {
      await page.getByRole("button",{name:"Comincia la gara"}).click();
      await heard("/music/07_pulizie_finali.ogg");
    }
  }
  await page.route("**/audio/voice/leati/intro.*",route=>route.abort());
  await page.goto(url);
  await page.locator("#new-game").click();
  await page.locator('[data-hero="mef"]').click();
  await expect(page.locator(".leati-caption")).toHaveText(story.intro.text);
  await page.getByText("Salta intro e gioca",{exact:true}).click();
  await expect(page.locator("#loading")).toBeHidden();
  await expect(page.locator("#room-label")).toHaveText("Ingresso");
  console.log("Rivelazione, finale, attenuazione della musica e continuazione senza clip.");
  await page.unroute("**/audio/voice/leati/intro.*");
  for (const settings of [{muted:true},{effects:0},{subtitles:true}]) {
    await page.evaluate(settings=>localStorage.setItem("kjb-oikia-v1-settings", JSON.stringify(settings)),settings);
    await load(rooms.ingresso,rooms.ingresso.points.find(p=>p.id==="leati"));
    await page.locator('[data-nav="explore"]').click();
    await page.locator('[data-point="leati"]').click();
    await expect(page.locator(".leati-caption")).toHaveText(story.leati.text);
    await heard("/voice/leati/leati.ogg",settings.subtitles?1:0);
    await page.getByRole("button",{name:"Aiuto: La cornice in fuga"}).click();
    await page.getByRole("button",{name:"Usa 10 minuti di gioco"}).click();
    await expect(page.locator(".leati-caption")).toHaveText(read("content/quests.json")[0].hint[0]);
    await page.getByRole("button",{name:"Annota e continua"}).click();
  }
  console.log("Sottotitoli, muto e volume effetti a zero: saluto e indizio leggibili.");
  await page.evaluate(()=>localStorage.removeItem("kjb-oikia-v1-settings"));
  for (const [to,line] of [["piacere","club"],["bagno4","shower"]]) {
    const room=rooms.corridoio, door=room.doors.find(d=>d.to===to);
    await load(room,door,{flags:["intro","world-v4"],minutes:800});
    await page.keyboard.press("e");
    await page.waitForTimeout(500);
    await page.keyboard.press("e");
    await heard("/voice/leati/"+line+".ogg");
  }
  if (process.argv.includes("--stall")) {
    const door=rooms.ingresso.doors.find(d=>d.to==="cucina");
    await load(rooms.ingresso,door,{minutes:600});
    await heard("/voice/leati/frame.ogg",1,100000);
    await heard("/voice/leati/nail.ogg",1,125000);
    await page.keyboard.press("e");
    await expect(page.locator("#room-label")).toHaveText("Cucina");
    await page.waitForTimeout(300);
    expect(await page.evaluate(()=>window.plays.filter(e=>!e.ended&&e.path?.includes("/voice/")).length)).toBe(0);
    for (const [room,first,second] of [[rooms.salotto,"chalk","board"],[rooms.cucina,"kitchen","recipe"]]) {
      await load(room,room.doors[0],{flags:["intro","world-v4"],minutes:360});
      await heard("/voice/leati/"+first+".ogg",1,100000);
      await heard("/voice/leati/"+second+".ogg",1,125000);
    }
    console.log("Stallo in tre stanze, due livelli e annullamento al cambio stanza.");
  }
} finally { await browser.close(); }
