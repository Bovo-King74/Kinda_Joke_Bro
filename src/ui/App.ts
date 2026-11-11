import { cast, character, item, nodeMap, nodes, relics, rooms, dialogues } from '../domain/content';
import { choose, eligible, finishDishes, objective, startDialogue, claimDelivery } from '../domain/engine';
import { advanceTime, clone, newGame, timeLabel, type GameState } from '../domain/state';
import { archivePrevious, loadGame, saveGame, type StorageLike } from '../domain/save';
import type { DialogueNode, HeroId, ItemId, RoomId } from '../domain/schema';
import type { HouseBridge, HouseScene } from '../game/HouseScene';
import { canStand, maps, type Interaction } from '../game/maps';
import { person } from '../game/art';
import { AudioSystem } from './audio';
import { escapeHtml as esc, icon } from './icons';
type Screen='menu'|'select'|'play';
function browserStorage():StorageLike {
 try{return window.localStorage;}catch{const unavailable=()=>{throw new Error('Archivio locale non accessibile');};return {getItem:unavailable,setItem:unavailable,removeItem:unavailable};}
}
export class App {
 private state:GameState=newGame('orfeo');
 private storage=browserStorage();
 private screen:Screen='menu';
 private modal:HTMLDialogElement;
 private modalBody:HTMLElement;
 private modalKind='';
 private scene?:HouseScene;
 private activeNode?:DialogueNode;
 private typer?:ReturnType<typeof setInterval>;
 private typeComplete=true;
 private displayText='';
 private plateTimer?:ReturnType<typeof setInterval>;
 private gameMinutes=0;
 private lastFrame=performance.now();
 private clockTimer:ReturnType<typeof setInterval>;
 private autosaveTimer:ReturnType<typeof setInterval>;
 private audio=new AudioSystem();
 private savingEnabled=true;
 private selected:HeroId='orfeo';
 private pauseNext?:string;
 private returnFocus?:HTMLElement;
 private lastWasBlocked=true;
 private plate={index:0,step:0,remaining:45};
 private destroyed=false;
 bridge:HouseBridge={state:()=>this.state,blocked:()=>this.blocked(),move:(x,y)=>{this.state.position={x,y};},interact:i=>this.interact(i),prompt:text=>{this.root.querySelector('#prompt')!.textContent=text;},reduced:()=>this.reduced()};
 constructor(private root:HTMLElement){
  root.innerHTML=`<div class="shell"><header class="topbar"><a class="brand" href="./" aria-label="KJB Murder Mistery, menu iniziale">${icon('ladle','KJB')}<span>KJB<span>MURDER MISTERY</span></span></a><span class="edition">Un’avventura nell’Oikia <span>Bozza giocabile · v0.1</span></span><nav aria-label="Menu"><button id="sound" class="plain" aria-label="Disattiva audio">Audio on</button><button id="settings" class="plain">Impostazioni</button><button id="pause" class="plain" hidden>Pausa <kbd>Esc</kbd></button></nav></header>
  <main class="main-layout menu-mode"><section id="menu-panel" class="menu-panel"><span class="chapter-label">Una casa. Tre reliquie. Nessuna fretta.</span><h1>L’ultima<br><em>mezz’ora.</em></h1><p class="menu-copy">Ti svegli all’Oikia. Il portone è chiuso.<br>I tuoi amici hanno un piano.<br>Tu vorresti solo uscire.</p><div class="menu-actions"><button id="new" class="primary">Entra nell’Oikia <span>↗</span></button><button id="continue" class="secondary">Riprendi partita <span>↗</span></button></div><p id="save-note" class="save-note"></p><p class="demo-note">Capitolo 01 — Prima i piatti<br><span>Una piccola avventura fino al primo HorcRox.</span></p></section>
  <section class="world-panel" aria-label="Esplorazione dell’Oikia"><div class="room-bar"><span><span class="status-dot"></span><strong id="room-name">Oikia · Salotto</strong></span><span class="clock">${icon('clock','Orologio')}<time id="clock">17:10</time></span></div><div class="canvas-wrap"><div id="world"></div><div class="world-caption" id="world-caption"><span>Qualcuno ha detto</span><strong>«Ancora cinque minuti.»</strong></div><div class="room-transition" aria-hidden="true"></div></div><div class="interaction-bar"><span><kbd>E</kbd> <span id="prompt">Il pomeriggio può cominciare.</span></span><span class="move-hint">W A S D <span>/ muoviti</span></span></div><div class="touch-controls" aria-label="Comandi touch"><div class="dpad"><button data-dir="0,-1" aria-label="Muovi su">↑</button><button data-dir="-1,0" aria-label="Muovi sinistra">←</button><button data-dir="0,1" aria-label="Muovi giù">↓</button><button data-dir="1,0" aria-label="Muovi destra">→</button></div><button id="interact-touch">Interagisci</button></div></section>
  <aside id="journal" class="journal" hidden><span class="chapter-label">Il tuo pomeriggio</span><h2>Prima i piatti.</h2><p id="objective"></p><ol id="quest-list"></ol><div class="relic-heading"><h3>Cintura HorcRox</h3><span id="relic-count">0 / 3</span></div><div id="relics" class="relic-slots"></div><div class="bag-heading"><h3>In tasca</h3><button id="inventory" class="text-button">Apri <kbd>I</kbd></button></div><div id="slots" class="bag-slots"></div><div class="journal-bottom"><span id="hero-name"></span><button id="memories" class="text-button">Ricordi <kbd>R</kbd></button></div><button id="wait" class="wait-button">Aspetta 10 minuti <span>→</span></button><p class="boundary">Il resto dell’Oikia arriverà nei prossimi capitoli.</p></aside></main>
  <footer><span>KJB / Oikia stories</span><span id="footer-controls">WASD o frecce per muoverti · E per interagire · Esc per pausa</span><span>Fatto per restare ancora un po’.</span></footer><p id="toast" role="status" class="toast" hidden></p><details id="debug" class="debug" hidden><summary>Debug sviluppo</summary><div id="debug-body"></div></details></div><dialog id="modal" aria-label="Pannello di gioco"><div id="modal-body"></div></dialog>`;
  this.modal=root.querySelector('#modal')!;this.modalBody=root.querySelector('#modal-body')!;
  const bind=(id:string,fn:()=>void)=>root.querySelector<HTMLButtonElement>(`#${id}`)!.addEventListener('click',()=>{this.audio.activate();this.audio.click();fn();});
  bind('new',()=>this.showSelection());bind('continue',()=>this.resumeSave());bind('settings',()=>this.showSettings());bind('pause',()=>this.showPause());bind('inventory',()=>this.showInventory());bind('memories',()=>this.showMemories());bind('wait',()=>this.wait());bind('sound',()=>{this.audio.settings.muted=!this.audio.settings.muted;this.audio.save();this.applySettings();});bind('interact-touch',()=>this.scene?.interactNearby());
  root.querySelector('.brand')!.addEventListener('click',e=>{e.preventDefault();if(this.screen==='play')this.showPause();else this.showMenu();});
  root.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);const [x,y]=b.dataset.dir!.split(',').map(Number);this.scene?.setTouch(x,y);});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>this.scene?.setTouch(0,0));});
  this.modal.addEventListener('cancel',e=>{e.preventDefault();this.escape();});
  document.addEventListener('keydown',this.keydown);
  document.addEventListener('visibilitychange',this.visibility);
  window.addEventListener('blur',this.blur);
  this.clockTimer=setInterval(()=>this.tick(),200);
  this.autosaveTimer=setInterval(()=>{if(this.screen==='play'&&!this.blocked())this.save(false);},15000);
  this.applySettings();this.showMenu();
  if(import.meta.env.DEV){root.querySelector<HTMLElement>('#debug')!.hidden=false;this.renderDebug();}
 }
 attach(scene:HouseScene){this.scene=scene;}
 private reduced(){return this.audio.settings.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;}
 private blocked(){return this.screen!=='play'||this.modal.open||document.hidden;}
 private applySettings(){const s=this.audio.settings;this.root.classList.toggle('large-text',s.largeText);this.root.classList.toggle('high-contrast',s.highContrast);this.root.classList.toggle('reduced-motion',this.reduced());this.root.querySelector('#sound')!.textContent=s.muted?'Audio off':'Audio on';this.root.querySelector('#sound')!.setAttribute('aria-label',s.muted?'Attiva audio':'Disattiva audio');}
 private showMenu(){this.pauseNext=undefined;this.screen='menu';this.closeModal();this.root.querySelector('.main-layout')!.classList.add('menu-mode');this.root.querySelector<HTMLElement>('#menu-panel')!.hidden=false;this.root.querySelector<HTMLElement>('#journal')!.hidden=true;this.root.querySelector<HTMLElement>('#pause')!.hidden=true;this.root.querySelector<HTMLElement>('#world-caption')!.hidden=false;const save=loadGame(this.storage);this.root.querySelector<HTMLButtonElement>('#continue')!.disabled=!save.ok;this.root.querySelector('#save-note')!.textContent=save.ok?`Ultima partita: ${character(save.state.hero).name} · ${timeLabel(save.state)}`:save.message;this.audio.music(false);}
 private showSelection(){this.screen='select';this.open('selection',`<span class="chapter-label">PRIMA DI COMINCIARE</span><h2>Chi si è addormentato?</h2><p>Stessa casa, tre punti di vista. Le voci sono ancora una proposta.</p><div class="hero-options">${cast.filter(c=>c.role==='hero').map(c=>`<button class="hero-card ${c.id===this.selected?'selected':''}" data-hero="${c.id}" aria-pressed="${c.id===this.selected}"><img src="${person(c.color,'#4c382b',c.id==='matteo'?'camera':c.id==='giovanni'?'glasses':'plain').toDataURL()}" alt="Sprite di ${c.name}"><strong>${c.name}</strong><span>${esc(c.playHint)}</span></button>`).join('')}</div><p id="hero-quote" class="hero-quote"></p><div class="modal-actions"><button id="start" class="primary">Svegliati all’Oikia →</button><button id="back" class="secondary">Indietro</button></div><p class="fineprint">Una nuova partita conserva una copia del salvataggio precedente.</p>`);
  this.modalBody.querySelectorAll<HTMLButtonElement>('[data-hero]').forEach(b=>b.addEventListener('click',()=>{this.selected=b.dataset.hero as HeroId;this.audio.click();this.showSelection();}));
  this.modalBody.querySelector('#hero-quote')!.textContent=nodeMap.get(`heroes.${this.selected}_selection`)!.text;
  this.on('start',()=>this.startNew());this.on('back',()=>this.showMenu());
 }
 private startNew(){this.audio.activate();const archived=archivePrevious(this.storage);this.savingEnabled=archived.ok;this.state=newGame(this.selected);this.gameMinutes=0;this.beginPlay();this.showNode('prologue.wake');if(!archived.ok)this.toast(archived.message);}
 private resumeSave(){const result=loadGame(this.storage);if(!result.ok){this.toast(result.message);return;}this.state=result.state;this.savingEnabled=true;
  if(!maps[this.state.room]){this.toast('La stanza salvata appartiene a un capitolo futuro. Riparti dal salotto con il progresso conservato.');this.state.room='living';this.state.position={x:290,y:246};}
  if(!canStand(this.state.room,this.state.position.x,this.state.position.y))this.state.position={...maps[this.state.room]!.spawn};
  this.gameMinutes=0;this.beginPlay();if(!this.state.flags.intro_done)this.showNode('prologue.wake');
 }
 private beginPlay(){this.screen='play';this.closeModal();this.root.querySelector('.main-layout')!.classList.remove('menu-mode');this.root.querySelector<HTMLElement>('#menu-panel')!.hidden=true;this.root.querySelector<HTMLElement>('#journal')!.hidden=false;this.root.querySelector<HTMLElement>('#pause')!.hidden=false;this.root.querySelector<HTMLElement>('#world-caption')!.hidden=true;this.renderState();this.audio.music(true);this.lastFrame=performance.now();this.scene?.clearInput();}
 private open(kind:string,html:string){
  if(this.typer)clearInterval(this.typer);if(this.plateTimer)clearInterval(this.plateTimer);this.plateTimer=undefined;
  if(!this.modal.open)this.returnFocus=document.activeElement as HTMLElement;
  this.modalKind=kind;this.modalBody.innerHTML=html;this.modal.className=`modal-${kind}`;
  if(!this.modal.open)this.modal.showModal();
  this.modal.setAttribute('aria-label',kind==='dialogue'?'Dialogo':kind==='dishes'?'Lava i piatti':'Pannello di gioco');
  this.scene?.clearInput();this.modalBody.querySelector<HTMLElement>('button:not(:disabled),input,select')?.focus();
 }
 private closeModal(){if(this.typer)clearInterval(this.typer);if(this.plateTimer)clearInterval(this.plateTimer);this.typer=undefined;this.plateTimer=undefined;this.modal.close();this.activeNode=undefined;this.modalKind='';this.scene?.clearInput();this.lastFrame=performance.now();if(this.returnFocus?.isConnected)this.returnFocus.focus();}
 private on(id:string,fn:()=>void){this.modalBody.querySelector<HTMLElement>(`#${id}`)!.addEventListener('click',()=>{this.audio.click();fn();});}
 private showNode(id:string){
  const node=nodeMap.get(id);if(!node||!node.integrated)throw new Error(`Nodo non integrato: ${id}`);
  this.activeNode=node;this.displayText=node.text+(id==='prologue.wake'?`\n\n${character(this.state.hero).name}: ${nodeMap.get(`heroes.${this.state.hero}_wake`)!.text}`:'');const spokenText=this.displayText;const speaker=character(node.speaker);const isNpc=speaker.role==='npc';
  this.open('dialogue',`<div class="dialogue-head"><img class="portrait" src="${person(speaker.color,'#4f3d2d',speaker.id==='ori'?'apron':speaker.id==='tommy'?'food':speaker.id==='matteo'?'camera':'plain').toDataURL()}" alt="Ritratto di ${esc(speaker.name)}"><div><span class="chapter-label">${isNpc?'CONVERSAZIONE':'NEL FRATTEMPO, ALL’OIKIA'}</span><h2>${esc(speaker.name)}</h2></div>${isNpc&&this.state.duel.npc===speaker.id?`<div class="duel-stats"><label>Pazienza <strong>${this.state.duel.patience}/6</strong><meter min="0" max="6" value="${this.state.duel.patience}"></meter></label><label>Fiducia <strong>${this.state.duel.trust}/3</strong><meter min="0" max="3" value="${Math.min(3,this.state.duel.trust)}"></meter></label></div>`:''}</div><p class="dialogue-text" id="dialogue-text"></p><div class="dialogue-tools"><button id="complete-text" class="text-button">Mostra tutto <kbd>Spazio</kbd></button><span>Scelte: ↑ ↓ · Invio</span></div><div class="dialogue-choices">${node.choices.filter(c=>eligible(this.state,c.when)).map((c,i)=>`<button class="choice" data-choice="${c.id}"><span class="choice-index">${i+1}</span><span>${esc(c.label)}</span>${c.tone!=='azione'?`<small>${c.tone}</small>`:''}</button>`).join('')}</div>`);
  const text=this.modalBody.querySelector<HTMLElement>('#dialogue-text')!;this.typeComplete=this.reduced();let count=0;
  if(this.typeComplete)text.textContent=spokenText;else{this.typer=setInterval(()=>{count=Math.min(spokenText.length,count+3);text.textContent=spokenText.slice(0,count);if(count>=spokenText.length)this.completeText();},18);}
  this.on('complete-text',()=>this.completeText());
  this.modalBody.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(b=>b.addEventListener('click',()=>{this.audio.click();this.selectChoice(node,b.dataset.choice!);}));
  this.activeNode=node;
 }
 private completeText(){if(this.typer)clearInterval(this.typer);this.typer=undefined;this.typeComplete=true;if(this.activeNode)this.modalBody.querySelector('#dialogue-text')!.textContent=this.displayText;const b=this.modalBody.querySelector<HTMLButtonElement>('#complete-text');if(b)b.hidden=true;}
 private selectChoice(node:DialogueNode,id:string){
  const before=this.state.delivery.length;const result=choose(this.state,node,id,nodeMap);this.state=result.state;this.renderState();
  if(result.signals.includes('dishes')){this.showDishes();return;}
  if(result.signals.includes('demo')){this.showReward();return;}
  if(result.signals.includes('pause')){const next=result.next;this.showPause(next??undefined);return;}
  if(result.next)this.showNode(result.next);else{this.closeModal();this.save(false);}
  if(this.state.delivery.length>before)this.toast(nodeMap.get('environment.inventory_full')!.text);
 }
 private interact(i:Interaction){
  if(this.blocked())return;this.audio.click();
  if(i.kind==='door'){this.changeRoom(i.target as RoomId);return;}
  if(i.kind==='npc'){
   if(i.target==='baldi'){this.showNode('baldi.demo_boundary');return;}
   const result=startDialogue(this.state,i.target,nodes.filter(n=>n.integrated));this.state=result.state;this.showNode(result.node.id);return;
  }
  const t=i.target;
  if(t==='sink'){if(this.state.flags.ori_active&&!this.state.flags.dishes_done)this.showDishes();else this.toast(this.state.flags.dishes_done?'Tre piatti puliti. Torna da Ori.':'Chiedi prima a Ori come puoi aiutarla.');return;}
  if(t==='photo')this.showNode(this.state.flags.photo_taken?'environment.photo_repeat':'environment.photo');
  else if(t==='jar')this.showNode(this.state.acquired.includes('cookie')?'environment.jar_repeat':'environment.jar');
  else if(t==='fan')this.showNode(this.state.acquired.includes('fan')?'environment.fan_repeat':'environment.fan');
  else this.showNode(`environment.${t}`);
 }
 private changeRoom(room:RoomId){
  if(!maps[room])return;const previous=this.state.room;this.state=advanceTime(this.state,2);this.state.room=room;
  this.state.position=room==='living'?(previous==='kitchen'?{x:560,y:236}:{x:320,y:290}):{...maps[room]!.spawn};
  this.scene?.clearInput();this.renderState();this.save(false);
  const el=this.root.querySelector('.room-transition')!;el.classList.remove('flash');if(!this.reduced()){void (el as HTMLElement).offsetWidth;el.classList.add('flash');}
 }
 private renderState(){
  this.root.querySelector('#room-name')!.textContent=`Oikia · ${maps[this.state.room]?.name??'Salotto'}`;
  this.root.querySelector('#clock')!.textContent=timeLabel(this.state);
  this.root.querySelector('#objective')!.textContent=objective(this.state);
  this.root.querySelector('#quest-list')!.innerHTML=[['Il portone è bloccato',this.state.flags.door_seen],['Tommy sa qualcosa',this.state.flags.tutorial_done],['Aiuta Ori in cucina',this.state.flags.demo_done]].map(([label,done],i)=>`<li class="${done?'done':''}"><span>${done?icon('check','Completato'):`${i+1}`}</span>${label}</li>`).join('');
  this.root.querySelector('#relic-count')!.textContent=`${this.state.relics.length} / 3`;
  this.root.querySelector('#relics')!.innerHTML=relics.map(r=>`<div class="relic ${this.state.relics.includes(r.id)?'owned':''}" title="${esc(r.name)}">${icon(r.id,r.name)}<span>${r.id==='ladle'?'Mestolo':r.id==='remote'?'Telecomando':'Tazza'}</span></div>`).join('');
  this.root.querySelector('#slots')!.innerHTML=Array.from({length:5},(_,i)=>`<button class="bag-slot" aria-label="${this.state.inventory[i]?esc(item(this.state.inventory[i]).name):`Slot ${i+1} vuoto`}">${this.state.inventory[i]?icon(this.state.inventory[i],item(this.state.inventory[i]).name):'<span>·</span>'}</button>`).join('');
  this.root.querySelectorAll('.bag-slot').forEach(b=>b.addEventListener('click',()=>this.showInventory()));
  this.root.querySelector('#hero-name')!.textContent=character(this.state.hero).name;
  this.renderDebug();
 }
 private showInventory(){
  this.open('inventory',`<span class="chapter-label">OGGETTI ORDINARI, DESTINI STRAORDINARI</span><h2>Le tue cinque tasche.</h2><div class="inventory-list">${this.state.inventory.length?this.state.inventory.map(id=>`<article>${icon(id,item(id).name)}<div><h3>${esc(item(id).name)}</h3><p>${esc(item(id).description)}</p></div><button class="secondary small" data-deposit="${id}">Deposita</button></article>`).join(''):'<p>Per ora, solo le mani libere. Guarda sul tavolino.</p>'}</div><h3>Deposito dell’Oikia <span>(${this.state.delivery.length})</span></h3><p class="fineprint">Gli oggetti restano qui al sicuro. Se le tasche sono piene, deposita prima un oggetto. Gli HorcRox hanno la loro cintura.</p><div class="delivery-list">${this.state.delivery.length?this.state.delivery.map(id=>`<button class="secondary" data-claim="${id}" ${this.state.inventory.length===5?'disabled':''}>${icon(id,item(id).name)} Ritira ${esc(item(id).name)}</button>`).join(''):'<p>Niente in deposito.</p>'}</div><button id="close" class="primary">Torna all’Oikia</button>`);
  this.modalBody.querySelectorAll<HTMLButtonElement>('[data-deposit]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.deposit as ItemId;this.state.inventory=this.state.inventory.filter(i=>i!==id);if(!this.state.delivery.includes(id))this.state.delivery.push(id);this.renderState();this.save(false);this.showInventory();}));
  this.modalBody.querySelectorAll<HTMLButtonElement>('[data-claim]').forEach(b=>b.addEventListener('click',()=>{this.state=claimDelivery(this.state,b.dataset.claim as ItemId);this.renderState();this.save(false);this.showInventory();}));this.on('close',()=>this.closeModal());
 }
 private showMemories(){
  const labels:Record<string,[string,string]>={shared_dinner:['Una cena fuori fuoco','Tutti a tavola. Anche Tommy ascoltava, tra un boccone e l’altro.'],photo_album:['Album di Matteo','Matteo fotografa tutto. Durante il tutorial ha una risposta in più.'],gobbi_clue:['Appunti al contrario','Aspetta il via. Due biscotti per persona. Una tazza sul tavolo.'],rebecca_tip:['Il consiglio di Rebecca','Gobbi mente sempre: inverti le sue tre frasi.']};
  this.open('memories',`<span class="chapter-label">LE COSE CHE RESTANO</span><h2>Ricordi & indizi.</h2>${this.state.memories.length?this.state.memories.map(id=>`<article class="memory"><h3>${labels[id][0]}</h3><p>${labels[id][1]}</p></article>`).join(''):'<p>La Polaroid sul tavolino è un buon inizio. Tutti possono ricordare.</p>'}<button id="close" class="primary">Torno al presente</button>`);this.on('close',()=>this.closeModal());
 }
 private wait(){this.state=advanceTime(this.state,10);this.renderState();this.save(false);this.toast(this.state.flags.rebecca_arrived?'Sono passate le 18. L’arrivo di Rebecca appartiene al prossimo capitolo.':'Passano dieci minuti nell’Oikia. Nessuna attesa reale.');}
 private showPause(next?:string){
  if(this.screen!=='play')return;this.pauseNext=next;this.open('pause',`<span class="chapter-label">ANCORA CINQUE MINUTI</span><h2>Anche l’Oikia aspetta.</h2><p>Orologio e piatti sono in pausa. Riprendi quando vuoi.</p><div class="pause-actions"><button id="resume" class="primary">Riprendi →</button><button id="save" class="secondary">Salva partita</button><button id="options" class="secondary">Impostazioni</button><button id="menu" class="text-button">Salva e torna al menu</button></div>`);this.on('resume',()=>this.resumePause());this.on('save',()=>this.save(true));this.on('options',()=>this.showSettings());this.on('menu',()=>{this.save(false);this.showMenu();});
 }
 private resumePause(){const next=this.pauseNext;this.pauseNext=undefined;if(next)this.showNode(next);else this.closeModal();}
 private showSettings(){
  const previous=this.screen;const s=this.audio.settings;
  this.open('settings',`<span class="chapter-label">A MODO TUO</span><h2>Un po’ di comfort.</h2><label class="setting-row">Musica <input id="music-volume" aria-label="Volume musica" type="range" min="0" max="1" step="0.05" value="${s.music}"></label><label class="setting-row">Effetti <input id="effects-volume" aria-label="Volume effetti" type="range" min="0" max="1" step="0.05" value="${s.effects}"></label>${[['muted','Silenzia tutto'],['reducedMotion','Riduci movimento e mostra subito il testo'],['largeText','Testo più grande'],['highContrast','Contrasto elevato']].map(([id,label])=>`<label class="setting-row">${label}<input id="${id}" type="checkbox" ${s[id as keyof typeof s]?'checked':''}></label>`).join('')}<button id="close" class="primary">Fatto</button>`);
  for(const id of ['music','effects'] as const)this.modalBody.querySelector<HTMLInputElement>(`#${id}-volume`)!.addEventListener('input',e=>{s[id]=+(e.target as HTMLInputElement).value;this.audio.save();});
  for(const id of ['muted','reducedMotion','largeText','highContrast'] as const)this.modalBody.querySelector<HTMLInputElement>(`#${id}`)!.addEventListener('change',e=>{s[id]=(e.target as HTMLInputElement).checked;this.audio.save();this.applySettings();});
  this.on('close',()=>{if(previous==='play')this.showPause(this.pauseNext);else this.closeModal();});
 }
 private showDishes(reset=true){
  if(!this.state.flags.ori_active||this.state.flags.dishes_done)return;
  if(reset)this.plate={index:0,step:0,remaining:45};
  this.open('dishes',`<span class="chapter-label">MINIGIOCO / IL LAVELLO DEL DESTINO</span><h2>Prima i piatti.</h2><p>Insapona → strofina → risciacqua. Tre piatti, una sola leggenda.</p><div class="wash-scene"><div class="tap"></div><div class="wash-plate step-${this.plate.step}" aria-hidden="true"><i></i><i></i><i></i></div><div class="bubbles" aria-hidden="true">○ · ○</div></div><div class="wash-info"><strong id="plate-progress">Piatto ${this.plate.index+1} / 3</strong><span id="wash-time">${Math.ceil(this.plate.remaining)} s</span></div><progress id="wash-progress" max="9" value="${this.plate.index*3+this.plate.step}" aria-label="Avanzamento piatti"></progress><button id="wash" class="primary wash-action">${['Insapona','Strofina','Risciacqua'][this.plate.step]} <kbd>Spazio</kbd></button><button id="wash-pause" class="text-button">Pausa / esci dal lavello</button>`);
  this.on('wash',()=>this.washStep());this.on('wash-pause',()=>this.pauseDishes());
  this.plateTimer=setInterval(()=>{
   if(document.hidden)return;this.plate.remaining=Math.max(0,this.plate.remaining-.1);
   const label=this.modalBody.querySelector('#wash-time');if(label)label.textContent=`${Math.ceil(this.plate.remaining)} s`;
   if(this.plate.remaining<=0)this.dishesLost();
  },100);
 }
 private washStep(){
  this.audio.click();this.plate.step++;if(this.plate.step===3){this.plate.index++;this.plate.step=0;}
  if(this.plate.index===3){this.state=finishDishes(this.state);this.renderState();this.save(false);this.audio.reward();const {state,node}=startDialogue(this.state,'ori',nodes.filter(n=>n.integrated));this.state=state;this.showNode(node.id);return;}
  this.showDishes(false);
 }
 private pauseDishes(){this.open('washpause',`<span class="chapter-label">IL SAPONE PUÒ ASPETTARE</span><h2>Pausa al lavello.</h2><p>Il cronometro è fermo. Tornando all’esplorazione ricomincerai i tre piatti, senza perdere oggetti.</p><button id="resume" class="primary">Riprendi i piatti</button><button id="leave" class="secondary">Torna a esplorare</button>`);this.on('resume',()=>this.showDishes(false));this.on('leave',()=>{this.closeModal();this.save(false);});}
 private dishesLost(){this.open('washlost',`<span class="chapter-label">NESSUN PIATTO È STATO MALTRATTATO</span><h2>Il tempo ha fatto schiuma.</h2><p>Ori: «${esc(nodeMap.get('environment.dishes_loss')!.text)}» Nessun oggetto perso.</p><button id="retry" class="primary">Riprova · 45 secondi</button><button id="leave" class="secondary">Torno più tardi</button>`);this.on('retry',()=>this.showDishes());this.on('leave',()=>this.closeModal());}
 private showReward(){
  this.audio.reward();const result=this.save(false);this.open('reward',`<span class="chapter-label">HORCROX 01 / 03</span><div class="reward-icon">${icon('ladle','Mestolo del Destino')}</div><h2>Il Mestolo<br>del Destino.</h2><p>Un oggetto normale. Un pomeriggio decisamente meno.</p><div class="reward-extra">${icon('sponge','Spugna')}<span>Hai ottenuto anche la <strong>Spugna</strong>${this.state.delivery.includes('sponge')?' · ti aspetta al deposito':''}.</span></div>${this.state.delivery.includes('sponge')?`<p class="fineprint">${esc(nodeMap.get('environment.inventory_full')!.text)}</p>`:''}<p class="save-confirm">${esc(result)}</p><button id="explore" class="primary">Resta ancora un po’ →</button><p class="fineprint">Fine della demo. Puoi continuare a esplorare salotto, ingresso e cucina. Le altre due reliquie arriveranno nei prossimi capitoli.</p>`);this.on('explore',()=>this.closeModal());
 }
 private save(announce:boolean):string{
  if(!this.savingEnabled){const message='Partita in memoria: archivio precedente conservato, salvataggio locale non disponibile.';if(announce)this.toast(message);return message;}
  const result=saveGame(this.storage,this.state);if(announce)this.toast(result.message);return result.message;
 }
 private toast(message:string){const toast=this.root.querySelector<HTMLElement>('#toast')!;toast.textContent=message;toast.hidden=false;setTimeout(()=>{toast.hidden=true;},6000);}
 private tick(){
  if(this.destroyed)return;const now=performance.now();const elapsed=Math.min(500,now-this.lastFrame);this.lastFrame=now;
  const blocked=this.blocked();if(blocked||this.lastWasBlocked){this.lastWasBlocked=blocked;return;}
  this.gameMinutes+=elapsed;
  if(this.gameMinutes>=5000){const amount=Math.floor(this.gameMinutes/5000);this.gameMinutes%=5000;const was=this.state.flags.rebecca_arrived;this.state=advanceTime(this.state,amount);this.renderState();if(!was&&this.state.flags.rebecca_arrived)this.toast('Sono le 18. Rebecca entrerà nel prossimo capitolo: la demo resta esplorabile.');}
 }
 private escape(){if(this.modalKind==='pause'){this.resumePause();return;}if(this.modalKind==='settings'&&this.screen==='play'){this.showPause(this.pauseNext);return;}if(this.modalKind==='dishes'){this.pauseDishes();return;}if(this.modalKind==='dialogue'){if(!this.typeComplete)this.completeText();else{if(this.activeNode?.id.startsWith('prologue.'))this.state.flags.intro_done=true;this.closeModal();this.save(false);}return;}if(this.modalKind==='selection'){this.showMenu();return;}if(this.modal.open)this.closeModal();else if(this.screen==='play')this.showPause();}
 private keydown=(e:KeyboardEvent)=>{
  if(e.key==='Escape'){e.preventDefault();this.escape();return;}
  if((e.target as HTMLElement)?.matches('input,select,textarea'))return;
  if(this.modal.open){
   if(this.modalKind==='dialogue'){
    if(e.code==='Space'){e.preventDefault();e.stopPropagation();this.completeText();return;}
    const buttons=[...this.modalBody.querySelectorAll<HTMLButtonElement>('[data-choice]')];
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const current=buttons.indexOf(document.activeElement as HTMLButtonElement);buttons[(current+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus();}
    if(/^[1-9]$/.test(e.key)){e.preventDefault();buttons[Number(e.key)-1]?.click();}
   }else if(this.modalKind==='dishes'&&e.code==='Space'&&!e.repeat){e.preventDefault();this.washStep();}
   return;
  }
  // Actions are handled once per native keydown; Phaser owns continuous movement only.
  if(this.screen==='play'&&(e.key.toLowerCase()==='e'||e.code==='Space')&&!e.repeat){e.preventDefault();this.scene?.interactNearby();return;}
  if(this.screen==='play'){if(e.key.toLowerCase()==='i'){e.preventDefault();this.showInventory();}if(e.key.toLowerCase()==='r'){e.preventDefault();this.showMemories();}}
 };
 private visibility=()=>{if(document.hidden){this.audio.suspend();if(this.screen==='play'){this.save(false);if(this.modalKind==='dishes')this.pauseDishes();else if(!this.modal.open)this.showPause();}}else{this.lastFrame=performance.now();this.audio.resume();}};
 private blur=()=>{if(this.screen==='play'&&!this.modal.open)this.showPause();else if(this.modalKind==='dishes')this.pauseDishes();};
 private renderDebug(){
  if(!import.meta.env.DEV)return;const el=this.root.querySelector<HTMLElement>('#debug-body')!;el.innerHTML=`<p>${this.state.room} · ${timeLabel(this.state)} · ${this.state.hero}</p><p>Flag: ${Object.entries(this.state.flags).filter(([,v])=>v).map(([k])=>k).join(', ')||'nessuno'}</p><p>Tasche: ${this.state.inventory.join(', ')||'vuote'} · Deposito: ${this.state.delivery.join(', ')||'vuoto'}</p><label>Stanza <select id="debug-room">${rooms.filter(r=>r.integrated).map(r=>`<option value="${r.id}" ${r.id===this.state.room?'selected':''}>${r.name}</option>`).join('')}</select></label><button id="debug-time">+60 minuti</button><button id="debug-view">Leggi copioni futuri</button>`;
  el.querySelector('#debug-room')!.addEventListener('change',e=>{if(this.screen==='play'){const r=(e.target as HTMLSelectElement).value as RoomId;this.changeRoom(r);}});
  el.querySelector('#debug-time')!.addEventListener('click',()=>{this.state=advanceTime(this.state,60);this.renderState();});el.querySelector('#debug-view')!.addEventListener('click',()=>this.showScriptViewer());
 }
 private showScriptViewer(){
  this.open('viewer',`<span class="chapter-label">SOLO SVILUPPO / CONTENUTO SCRITTO</span><h2>Copioni della bozza.</h2><p>Consultazione: le quest future e i loro effetti non vengono eseguiti.</p><label>Copione <select id="script-file">${dialogues.map(d=>`<option value="${d.id}">${esc(d.title)}</option>`).join('')}</select></label><div id="script-preview" class="script-preview"></div><button id="close" class="primary">Chiudi</button>`);
  const render=()=>{const id=this.modalBody.querySelector<HTMLSelectElement>('#script-file')!.value;this.modalBody.querySelector('#script-preview')!.innerHTML=dialogues.find(d=>d.id===id)!.nodes.map(n=>`<article><code>${n.id} · ${n.integrated?'demo':'solo scritto'}</code><p><strong>${character(n.speaker).name}:</strong> ${esc(n.text)}</p>${n.choices.map(c=>`<p>→ ${esc(c.label)} <code>${c.next??'fine'}</code></p>`).join('')}</article>`).join('');};render();this.modalBody.querySelector('#script-file')!.addEventListener('change',render);this.on('close',()=>this.closeModal());
 }
 dispose(){this.destroyed=true;if(this.screen==='play')this.save(false);clearInterval(this.clockTimer);clearInterval(this.autosaveTimer);if(this.typer)clearInterval(this.typer);if(this.plateTimer)clearInterval(this.plateTimer);document.removeEventListener('keydown',this.keydown);document.removeEventListener('visibilitychange',this.visibility);window.removeEventListener('blur',this.blur);this.audio.dispose();}
 // Public observation only; tests use normal keyboard controls for the playable route.
 snapshot(){return clone(this.state);}
}
