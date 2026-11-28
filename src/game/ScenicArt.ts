import Phaser from 'phaser';

/** Pixel silhouettes, drawn at export scale: one projection and one light from upper left. */
export function createScenicArt(scene: Phaser.Scene) {
 const names=['stove','bread','radio','pot','drawers','mirror','plates','meat','bottle','jar','cheese','pasta','fish','torch','coins','book','lock','paper','vegetables','counter','sink','shower','sofa','table','bed','shelf','crate','stairs','ficus','fan'];
 for(const name of names){
  if(scene.textures.exists('scenic-'+name))continue;
  const g=scene.make.graphics({x:0,y:0});
  const box=(x:number,y:number,w:number,h:number,c:number)=>g.fillStyle(c).fillRect(x,y,w,h);
  const line=(x:number,y:number,w:number,c=0xe5cba0)=>box(x,y,w,2,c);
  // Shared contact shadow and dark edge, crisp two-pixel increments.
  box(8,84,80,6,0x352c27);
  switch(name){
   case 'bread': box(16,42,64,36,0x9d5d31);box(20,34,56,38,0xdba968);for(let x=30;x<70;x+=16)box(x,36,6,18,0xf4d79a);break;
   case 'radio': box(8,38,80,46,0x805639);box(22,20,48,4,0x292d2b);box(20,20,4,20,0x292d2b);box(68,20,4,20,0x292d2b);box(14,44,38,32,0x303d3c);for(let x=18;x<50;x+=6)box(x,48,2,24,0x72837a);box(60,46,20,10,0xd8c59b);box(65,64,10,10,0xd8c59b);break;
   case 'pot':box(22,30,52,50,0x627775);box(26,34,44,12,0x263b37);box(10,40,16,8,0xb7bbb0);box(72,40,14,8,0xb7bbb0);box(30,22,38,6,0xc4c6b6);box(44,14,12,8,0x383e38);line(26,50,4,0xdde1c7);break;
   case 'bottle':case 'jar':box(32,28,32,52,0x923d2c);box(32,20,32,8,0xcab58e);box(34,46,28,22,0xf1dcaa);break;
   case 'mirror': box(18,12,60,72,0x956d42);box(24,18,48,60,0x9cc6c2);box(28,22,6,46,0xd4e6d4);break;
   case 'plates': for(let y=64;y>=36;y-=8){box(16,y,64,12,0xb5b9a2);box(22,y,52,4,0xeee0b9);}break;
   case 'lock':box(30,22,36,36,0xd2ad66);box(36,28,24,26,0x302f29);box(24,48,48,36,0xbd8d43);box(46,58,6,16,0x302c25);break;
   case 'paper':case 'book':box(22,26,54,58,name==='book'?0x47685d:0xe2d1a5);box(28,30,4,48,0xf5e3b6);for(let y=38;y<72;y+=10)box(38,y,28,2,0x7c745e);break;
   case 'coins':for(let x=18;x<70;x+=20){box(x,64-(x%3)*8,18,16,0xc28b39);box(x+2,64-(x%3)*8,14,4,0xf4d684);}break;
   case 'torch':box(42,42,14,40,0x383f37);box(34,28,30,22,0xd7b364);break;
   case 'fish':box(20,48,50,24,0x8faca0);box(70,44,16,32,0x607f76);box(26,52,4,4,0x252d29);break;
   case 'meat':box(20,42,58,32,0xba7870);box(24,46,50,22,0xe0b396);for(let x=30;x<70;x+=12)box(x,52,4,6,0x9d5d57);break;
   case 'cheese':box(20,40,56,36,0xdcb459);box(26,46,8,8,0xa97c35);box(52,58,10,8,0xa97c35);break;
   case 'pasta':box(24,24,48,56,0xd4aa56);box(30,34,36,26,0x97653e);for(let x=36;x<62;x+=8)box(x,36,4,22,0xe5cb89);break;
   case 'vegetables':box(12,62,72,20,0x8c6740);for(let x=18;x<76;x+=18){box(x,42,14,24,0x668052);box(x+4,34,6,10,0xa8af67);}break;
   case 'ficus':box(34,62,28,24,0x9d6545);box(44,24,6,40,0x695a3c);for(const [x,y] of [[22,18],[44,10],[56,28],[20,38],[42,38]])box(x,y,24,20,0x56734e);break;
   case 'fan':box(14,14,68,68,0x6c8179);box(20,20,56,56,0x354e4b);box(42,24,12,48,0xa7b5a1);box(24,42,48,12,0xa7b5a1);break;
   default: {
    const wood=name==='sink'||name==='shower'?0x839e92:name==='sofa'?0x63715b:0x916944;
    box(8,36,80,48,0x473d30);box(10,38,76,42,wood);box(8,28,80,14,0xb49b70);line(10,28,76);
    if(name==='shelf'){for(let y=12;y<72;y+=22){box(8,y,80,6,0xa07b4d);for(let x=14;x<80;x+=12)box(x,y+6,8,14,[0x647660,0xbd9b65,0x985f45][x%3]);}box(6,8,4,76,0x594331);box(86,8,4,76,0x594331);}
    if(name==='drawers'||name==='counter'){for(let y=48;y<80;y+=14){line(14,y,68,0x574531);box(44,y+4,12,2,0xddbd7a);}}
    if(name==='bed'){box(12,10,72,72,0x70543a);box(16,18,64,20,0xe8d8b3);box(16,40,64,40,0x788b77);box(16,66,64,6,0xb4bd9a);}
    if(name==='sofa'){box(14,18,68,28,0x718167);box(6,36,12,46,0x4e604d);box(78,36,12,46,0x4e604d);line(20,60,54,0xa6ac82);}
    if(name==='stove'){box(10,22,76,22,0x53635b);for(const x of [20,56]){box(x,24,18,14,0x252e29);box(x+4,28,10,6,0xb8ac7a);}box(20,52,56,24,0x303a32);line(26,54,44,0x9ba68c);}
    if(name==='sink'){box(26,30,44,18,0xd0d2b8);box(32,32,32,12,0x405953);box(56,16,6,20,0xc9c7ac);}
    if(name==='shower'){box(10,6,76,74,0x6d938d);box(16,10,64,64,0xa7c3b7);box(22,12,4,56,0xd0dfcc);box(60,12,4,52,0x6c8b81);}
    if(name==='stairs')for(let y=10;y<82;y+=10){box(10,y,76,8,0xb4a386);line(10,y,76,0xe0cfad);}
    break;
   }
  }
  g.generateTexture('scenic-'+name,96,96);g.destroy();
 }
}
