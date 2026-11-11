export interface Settings {music:number;effects:number;muted:boolean;reducedMotion:boolean;largeText:boolean;highContrast:boolean}
const defaults:Settings={music:.16,effects:.35,muted:false,reducedMotion:false,largeText:false,highContrast:false};
export function readSettings():Settings {
 try{const raw=JSON.parse(localStorage.getItem('kjb.oikia.settings')??'{}');return {...defaults,...Object.fromEntries(Object.entries(raw).filter(([k,v])=> k in defaults && typeof v===typeof defaults[k as keyof Settings] && (typeof v!=='number'||(v>=0&&v<=1))))};}catch{return {...defaults};}
}
export class AudioSystem {
 private ctx?:AudioContext;
 private timer?:ReturnType<typeof setInterval>;
 private step=0;
 private active=false;
 settings=readSettings();
 activate(){if(!this.ctx)this.ctx=new AudioContext();void this.ctx.resume();}
 save(){try{localStorage.setItem('kjb.oikia.settings',JSON.stringify(this.settings));}catch{/* Settings remain usable in memory. */}}
 private tone(freq:number,duration:number,volume:number,type:OscillatorType='sine'){
  if(!this.ctx||this.settings.muted||this.ctx.state!=='running')return;
  const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),now=this.ctx.currentTime;
  osc.type=type;osc.frequency.value=freq;gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(volume*.14,now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(gain);gain.connect(this.ctx.destination);osc.start(now);osc.stop(now+duration+.01);
 }
 click(){this.tone(530,.09,this.settings.effects,'triangle');}
 reward(){[392,494,587,784].forEach((f,i)=>setTimeout(()=>this.tone(f,.5,this.settings.effects,'triangle'),i*120));}
 music(active:boolean){
  this.active=active;if(this.timer){clearInterval(this.timer);this.timer=undefined;}
  if(!active)return;
  // Original, replaceable eight-note motif. No external recording is loaded.
  const notes=[196,246.94,293.66,246.94,220,261.63,329.63,293.66];
  this.timer=setInterval(()=>{if(this.active)this.tone(notes[this.step++%notes.length],.7,this.settings.music,'triangle');},760);
 }
 suspend(){if(this.ctx)void this.ctx.suspend();}
 resume(){if(this.ctx)void this.ctx.resume();}
 dispose(){if(this.timer)clearInterval(this.timer);void this.ctx?.close();}
}
