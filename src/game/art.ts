import type { RoomId } from '../domain/schema';
const palette={ink:'#28352e',wood:'#b77b4c',woodLight:'#c98c58',woodDark:'#8c5b3c',wall:'#e0c898',wallLight:'#f0dfb8',green:'#527465',greenLight:'#709582',cream:'#f5e4b7',dark:'#263e37',gold:'#e7b45f'};
export function canvas(w:number,h:number){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
export function person(shirt:string,hair:string,style='plain',frame=0):HTMLCanvasElement {
 const c=canvas(16,24),g=c.getContext('2d')!;const r=(x:number,y:number,w:number,h:number,color:string)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
 r(3,22,11,2,'#1d2e2966');r(5,16,3,6,'#344440');r(9,16,3,6,'#344440');r(4+(frame%2),21,4,2,'#25322f');r(9-(frame%2),21,4,2,'#25322f');
 r(3,10,11,7,shirt);r(2,12,2,6,'#dbaa7c');r(13,12,2,6,'#dbaa7c');r(5,4,8,7,'#e7b58a');r(4,2,9,4,hair);r(3,4,3,4,hair);r(12,3,2,4,hair);r(7,7,1,1,'#30332b');r(11,7,1,1,'#30332b');r(8,10,3,1,'#b36f56');
 r(5,12,1,4,'#ffffff44');
 if(style==='glasses'){r(6,6,7,1,'#23352e');r(6,7,3,2,'#23352e');r(10,7,3,2,'#23352e');}
 if(style==='camera'){r(6,13,6,4,'#e1d8bb');r(8,14,2,2,'#334d47');r(6,11,1,3,'#334d47');}
 if(style==='apron'){r(6,12,5,6,'#e9d9ab');r(4,16,9,2,'#e9d9ab');}
 if(style==='food'){r(10,13,6,3,'#d2a45f');r(11,12,3,1,'#8f633b');}
 if(style==='smoke'){r(13,11,3,1,'#e4d9b8');r(15,11,1,1,'#d18b60');}
 return c;
}
export function roomArt(room:RoomId):HTMLCanvasElement {
 const c=canvas(640,384),g=c.getContext('2d')!;const p=palette;
 const r=(x:number,y:number,w:number,h:number,color:string)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
 const line=(x:number,y:number,w:number,color:string)=>r(x,y,w,2,color);
 const shadow=(x:number,y:number,w:number,h:number)=>r(x+6,y+6,w,h,'#5e4b343b');
 function plant(x:number,y:number){r(x+4,y+10,16,12,'#a45f43');r(x+2,y+8,20,4,'#d08d5a');r(x+10,y-10,4,20,p.green);r(x,y-8,10,8,'#4e7355');r(x+14,y-14,12,8,'#71935e');r(x+2,y-18,12,8,'#648651');r(x+18,y-4,8,8,'#43634d');}
 function frame(x:number,y:number,w:number,h:number){shadow(x,y,w,h);r(x,y,w,h,'#8c6242');r(x+4,y+4,w-8,h-8,p.cream);r(x+8,y+8,w-16,h-16,'#859b81');r(x+10,y+h-18,w-20,8,'#58745f');r(x+w-20,y+10,6,6,p.gold);}
 function cabinet(x:number,y:number,w:number,h:number){shadow(x,y,w,h);r(x,y,w,h,p.woodDark);r(x,y,w,8,'#dfb77b');r(x+4,y+10,w-8,h-14,p.wood);r(x+w/2,y+12,2,h-18,p.woodDark);r(x+w/2-8,y+20,4,2,p.cream);r(x+w/2+6,y+20,4,2,p.cream);}
 function door(x:number,y:number,w:number,h:number,horizontal=false){r(x-4,y-4,w+8,h+8,p.woodDark);r(x,y,w,h,'#587466');r(x+4,y+4,w-8,h-8,'#314d43');r(x+w-8,y+h/2,4,4,p.gold);if(horizontal){r(x-4,y+h-4,w+8,4,'#d9b180');}}
 r(0,0,640,384,'#1c302a');
 // Two-pixel marks and a 32px grid keep the house coherent at integer scale.
 r(26,34,588,324,'#142720');r(32,32,576,48,p.wall);r(32,32,576,8,p.wallLight);r(32,78,576,6,p.woodDark);
 g.save();g.beginPath();g.rect(32,84,576,268);g.clip();
 for(let y=84;y<352;y+=32)for(let x=32;x<608;x+=64){const offset=((y-84)/32)%2?32:0;r(x,y,64,32,((x+y)/32)%3?'#bf8757':'#c58d5b');line(x+offset,y,62,'#a56f48');r(x+offset,y+2,2,30,'#ae754b');line(x+8,y+22,16,'#b57b4e');line(x+36,y+10,12,'#ce9662');}
 g.restore();
 r(24,32,8,328,p.wall);r(608,32,8,328,p.wall);r(32,352,576,10,p.woodDark);r(32,362,576,6,'#10271f');
 const window=(x:number,y:number)=>{r(x-8,y-4,80,48,'#f2dfb3');r(x,y,64,36,'#91b4a1');r(x+4,y+4,26,28,'#c6d7ad');r(x+34,y+4,26,28,'#abc5a4');r(x+30,y,4,36,'#f2dfb3');r(x-12,y-8,10,46,'#a97049');r(x+66,y-8,10,46,'#a97049');r(x-10,y-6,6,42,'#d29762');r(x+68,y-6,6,42,'#d29762');};
 if(room==='living'){
  window(78,40);frame(268,42,60,30);window(460,40);
  r(232,140,186,156,'#6c553d44');r(228,136,186,156,'#476e60');r(234,142,174,144,'#b7b289');r(240,148,162,132,'#a8aa7a');
  for(let x=244;x<400;x+=12){r(x,150,6,4,'#d3c599');r(x,274,6,4,'#d3c599');}for(let y=158;y<272;y+=12){r(242,y,4,6,'#d3c599');r(394,y,4,6,'#d3c599');}
  cabinet(74,72,118,30);r(90,66,8,10,'#f3dfb3');r(106,66,8,10,'#bc6650');r(122,66,8,10,'#6e8f78');
  cabinet(450,76,112,24);r(470,68,62,6,'#334f43');r(476,64,56,4,'#d1ba86');
  // Deep upholstered sofa, two loose pillows, turned wooden feet.
  shadow(66,170,140,52);r(72,164,128,52,'#345949');r(68,174,136,42,'#4e7965');r(76,178,56,28,'#73957b');r(138,178,56,28,'#6b8e75');r(66,176,12,40,'#3f6754');r(194,176,12,40,'#3f6754');r(78,216,6,6,p.woodDark);r(188,216,6,6,p.woodDark);r(86,178,22,18,'#d6b271');r(158,180,22,18,'#c97f5d');
  cabinet(56,268,64,40);r(78,254,24,18,'#d5b477');r(82,250,16,4,'#61583f');r(84,260,12,6,'#a8764d');
  cabinet(480,268,76,34);r(498,254,40,14,'#2c3d34');r(504,246,28,10,'#415c4b');r(516,260,4,4,p.gold);
  shadow(282,166,78,38);r(282,166,78,34,p.woodDark);r(278,160,82,34,'#d6a36c');r(284,164,70,26,'#e1b57a');r(296,168,16,18,'#f2e3be');r(298,170,12,11,'#7a9c8a');r(338,170,8,10,p.cream);r(346,172,4,4,p.cream);r(318,180,10,4,'#a8764d');
  plant(48,112);plant(568,280);frame(364,42,34,28);
  r(208,60,34,34,p.woodDark);for(let y=64;y<88;y+=10){r(212,y,26,2,p.cream);r(214,y+2,5,7,'#bd7555');r(221,y+2,4,7,'#69816b');r(227,y+2,6,7,'#d6b779');}
  door(290,340,60,14,true);r(598,192,16,64,p.woodDark);r(600,196,16,56,'#edd5a1');r(24,194,16,60,'#2e493e');r(40,194,6,60,p.woodDark);
  // A folded newspaper and a small lamp make corners identifiable.
  r(470,132,24,12,'#ead8ad');r(472,134,20,2,'#a39b7e');r(472,140,16,2,'#a39b7e');r(222,112,4,22,p.woodDark);r(212,104,24,12,'#e7bd75');
 }else if(room==='kitchen'){
  for(let y=36;y<110;y+=12)for(let x=36;x<604;x+=16){r(x,y,14,10,'#d8dcc2');r(x+2,y+2,10,6,'#e8e6c9');}
  window(80,40);cabinet(168,72,420,40);r(166,64,424,12,'#ede0b6');
  r(424,66,58,28,'#6c8980');r(428,70,50,18,'#a5c4b8');r(446,58,4,14,'#384e44');r(448,58,12,4,'#384e44');r(458,60,4,6,'#384e44');
  r(192,64,70,30,'#334a41');for(const x of [204,234])for(const y of [70,82]){r(x,y,16,8,'#6c7c66');r(x+4,y+2,8,4,'#253c32');}
  r(294,66,26,8,'#bc7350');r(298,62,18,4,'#d69a65');r(302,58,6,4,'#d7c399');
  r(538,110,50,76,'#667c70');r(538,108,48,72,'#e0dfc7');r(542,112,40,28,'#eae6ce');r(542,144,40,30,'#cfdbc4');r(546,120,4,12,'#748e7d');r(546,148,4,18,'#748e7d');r(562,116,12,10,'#d89a76');r(554,150,14,14,'#e6c47f');
  shadow(286,196,130,60);r(292,214,6,42,p.woodDark);r(400,214,6,42,p.woodDark);r(282,194,138,42,'#dfba81');r(288,198,126,34,'#ecd2a1');r(304,204,28,18,'#f5e6bd');r(310,208,16,10,'#c68754');r(376,206,16,16,'#728d6d');r(380,210,8,8,'#b9c79b');
  cabinet(478,274,94,34);r(498,268,48,6,'#719078');r(512,262,12,6,p.cream);plant(76,300);r(24,202,16,62,'#314e40');r(40,202,8,62,p.woodDark);
  for(let i=0;i<4;i++){r(336+i*16,58,8,8,'#b86d4d');r(338+i*16,52,4,10,'#806446');}
 }else{
  frame(94,40,60,30);cabinet(68,102,114,30);plant(506,122);
  r(268,180,104,96,'#6d584044');r(264,176,104,96,'#647c64');r(270,182,92,84,'#b2aa7c');for(let y=190;y<264;y+=12)r(278,y,76,2,'#89916c');
  door(278,280,84,64);r(286,286,68,44,'#395043');r(292,292,56,32,'#49634f');
  door(290,42,60,36);r(480,108,8,66,p.woodDark);r(464,108,42,6,p.woodDark);r(468,112,10,42,'#9d7953');r(486,112,14,48,'#72816a');
  r(180,218,40,26,p.cream);r(186,224,28,2,p.woodDark);r(186,230,24,2,p.woodDark);r(186,236,28,2,p.woodDark);
 }
 return c;
}
