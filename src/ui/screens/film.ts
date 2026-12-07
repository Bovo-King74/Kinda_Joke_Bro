import type {App} from "../App";

/** The playback clock drives both the volume envelope and the credit roll. */
export function soundtrack(app:App,file:string,step:(fraction:number)=>void,ended:()=>void){
  const audio=new Audio("/assets/credits/"+file);
  const control=document.querySelector<HTMLButtonElement>("#music-control")!;
  let frame=0,live=true;
  const gain=()=>{audio.muted=app.settings.muted;audio.volume=Math.min(1,app.settings.music*Math.max(0,Math.min(1,audio.currentTime/1.3,(audio.duration-audio.currentTime)/1.8))||0);};
  const draw=()=>{if(!live)return;if(Number.isFinite(audio.duration)){gain();step(audio.currentTime/audio.duration);}frame=requestAnimationFrame(draw);};
  app.mixer.pause();audio.volume=0;
  const play=()=>void audio.play().then(()=>{if(live)control.textContent="Metti in pausa";}).catch(()=>{if(live)control.textContent="Avvia riproduzione";});
  control.onclick=()=>{if(audio.paused)play();else{audio.pause();control.textContent="Riprendi";}};
  audio.onended=ended;
  const visibility=()=>{if(document.hidden){audio.pause();control.textContent="Riprendi";}};
  document.addEventListener("visibilitychange",visibility);
  app.pendingCleanup=()=>{live=false;cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",visibility);audio.onended=null;audio.pause();audio.removeAttribute("src");audio.load();};
  draw();play();
}
export function film(app:App){
  const entries=[
    ["Un gioco di","Samuele Gobbi","Una sera all’aperto"],
    ["Storia e ambientazione","Oikia · Bovolone","Ritratto di gruppo"],
    ["Personaggi e battute","Il gruppo Kinda Joking Bro","Il pesce"],
    ["Le stanze della casa","KJB Asset Pack","In piazza"],
    ["Musica dei titoli","KJB Mix Completo","Attorno al tavolo"],
    ["Album della Oikia","Fotografie del gruppo","Al campetto"],
    ["Ringraziamenti","A chi ha giocato, raccontato e apparecchiato.","In palestra"]
  ];
  const finish=()=>app.panel("Grazie per aver giocato","<p>La porta è aperta. Alla prossima cena.</p>",[{label:"Torna al menu",run:()=>{app.close();app.welcome();if(app.bridge)app.bridge.paused=true;}}]);
  app.panel("Titoli di coda",`<div class="film-window"><div class="film-roll"><h2>Kinda Joking Bro</h2>${entries.map(([role,name,alt],i)=>`<section><p>${role}</p><h3>${name}</h3><img src="/assets/credits/foto-${i+1}.webp" alt="${alt}"></section>`).join("")}<h2>Fine</h2></div></div><button id="music-control">Avvia riproduzione</button>`,[{label:"Salta i titoli",run:finish}]);
  const roll=document.querySelector<HTMLElement>(".film-roll")!,viewport=roll.parentElement!;
  soundtrack(app,"mix.ogg",fraction=>{roll.style.transform=`translateY(${viewport.clientHeight-(roll.offsetHeight+viewport.clientHeight)*fraction}px)`;},finish);
}
