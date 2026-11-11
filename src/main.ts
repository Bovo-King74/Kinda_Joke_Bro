import './ui/styles.css';
import Phaser from 'phaser';
import { App } from './ui/App';
import { HouseScene } from './game/HouseScene';
const app=new App(document.querySelector('#app')!);
const scene=new HouseScene(app.bridge);
const game=new Phaser.Game({type:Phaser.CANVAS,parent:'world',width:640,height:384,pixelArt:true,roundPixels:true,backgroundColor:'#192e2a',banner:false,scene:[scene],audio:{noAudio:true},fps:{target:60,forceSetTimeOut:true},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}});
app.attach(scene);
window.addEventListener('pagehide',()=>{app.dispose();game.destroy(true);});

if(import.meta.env.DEV)window.__KJB_DEBUG__={state:()=>app.snapshot()};
