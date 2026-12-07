import type {App} from "../App";
import {cells,columns,steps,routeToExit} from "../../domain/maze";
import {flag,has,note} from "../../domain/engine";
import {lightRadius} from "../../domain/equipment";

export function maze(app:App){
  const s=app.state, start=cells.indexOf("S");
  let pos=s.daily.mazePos??start;
  if(!cells[pos]||cells[pos]==="#")pos=start;
  const labels=["Nord","Est","Sud","Ovest"];
  app.panel("Sotterranei della Oikia",`<p>[PROPOSTA] · Frecce o WASD per muoverti. La scala di servizio riporta al magazzino.</p><div id="maze-grid" role="img"></div><p id="maze-hint" role="status"></p><div class="maze-controls">${labels.map((l,i)=>`<button data-step="${i}">${l}</button>`).join("")}</div>`,[{label:"Risali nel magazzino",run:()=>app.close()}]);
  const grid=document.querySelector<HTMLElement>("#maze-grid")!,hint=document.querySelector<HTMLElement>("#maze-hint")!;
  function paint(message=""){
    const distance=(i:number)=>Math.hypot(i%columns-pos%columns,Math.floor(i/columns)-Math.floor(pos/columns));
    const radius=lightRadius(s)/44;
    grid.innerHTML=Array.from(cells,(tile,i)=>{
      const near=distance(i)<=radius,visited=has(s,"chalk-"+i)&&s.daily.gesso;
      const symbol=i===pos?"◆":!near&&!s.daily.piantina&&!visited?" ":tile==="#"?"█":tile==="E"?"⇧":tile==="S"?"⇩":tile==="C"&&near?"◇":tile==="B"&&near?"◊":tile==="X"&&near&&s.daily.lente?"⚡":visited?"•":"·";
      return `<span class="${i===pos?"hero":tile==="#"?"wall":"floor"}">${symbol}</span>`;
    }).join("");
    grid.setAttribute("aria-label",`Posizione ${pos%columns}, ${Math.floor(pos/columns)}`);
    const path=routeToExit(pos);
    hint.textContent=[message,s.daily.bussola&&path.length>1?"Bussola · "+labels[steps.indexOf(path[1]-pos)]:"",!radius?"Buio. Puoi risalire e accendere la torcia nello zaino.":""].filter(Boolean).join(" ");
  }
  function move(i:number){
    const next=pos+steps[i];
    if(cells[next]==="#"){paint("Parete.");return;}
    pos=next;s.daily.mazePos=pos;if(s.daily.gesso)flag(s,"chalk-"+pos);
    let msg="";
    if(cells[pos]==="X"){
      if(s.daily.guanti&&!has(s,"glove-hit")){flag(s,"glove-hit");msg="I guanti assorbono la scarica.";}
      else {app.hazard(20,"Scarica dalla grata");msg="Grata elettrica.";if(app.currentPanel!=="Sotterranei della Oikia")return;}
    }
    if(cells[pos]==="C"&&!has(s,"maze-curse")){
      flag(s,"maze-curse");app.hazard(15,"Sigillo maledetto");
      msg="Il sigillo si è spento.";if(app.currentPanel!=="Sotterranei della Oikia")return;
    }
    if(cells[pos]==="B"){
      if(lightRadius(s)){msg="Il pipistrello fugge dal fascio di luce.";}
      else {app.hazard(10,"Pipistrello al buio");msg="Un battito d’ali nel buio.";if(app.currentPanel!=="Sotterranei della Oikia")return;}
    }
    if(cells[pos]==="E"){
      if(!has(s,"maze-won")){flag(s,"maze-won");s.coins+=4;note(s,"[PROPOSTA] Hai raggiunto la sala delle registrazioni. Quattro monete recuperate.");}
      s.daily.mazePos=start;app.persist();app.mazeReward();return;
    }
    app.persist();paint(msg);
  }
  document.querySelectorAll<HTMLButtonElement>("[data-step]").forEach(b=>b.onclick=()=>move(Number(b.dataset.step)));
  const keys:Record<string,number>={ArrowUp:0,w:0,ArrowRight:1,d:1,ArrowDown:2,s:2,ArrowLeft:3,a:3};
  function key(e:KeyboardEvent){const i=keys[e.key];if(i!==undefined){e.preventDefault();move(i);}}
  document.addEventListener("keydown",key);app.pendingCleanup=()=>document.removeEventListener("keydown",key);paint();
}
