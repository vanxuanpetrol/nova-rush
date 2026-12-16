'use strict';
const $=id=>document.getElementById(id), sky=$('sky'), cv=$('play'), bg=sky.getContext('2d'), c=cv.getContext('2d');
let W,H,D,U,C,Y,R,stars=[],sprites={},clock=0;
const rand=(a,b)=>a+Math.random()*(b-a), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function grad(ctx,y,h,...colors){let g=ctx.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function halo(ctx,x,y,r,color,ratio=1){
 ctx.save();ctx.translate(x,y);ctx.scale(1,ratio);let g=ctx.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore()
}
function poly(ctx,fill,...p){
 ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill()
}
function line(ctx,col,width,...p){
 ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()
}
function resize(){
 W=innerWidth;H=innerHeight;C=W/2;D=Math.min(2,devicePixelRatio||1);U=Math.min(H,W*1.72);Y=H*.57;R=Math.min(H*.16,W*.285);
 for(let el of [cv,sky]){el.width=W*D;el.height=H*D;el.getContext('2d').setTransform(D,0,0,D,0,0)}
 paintScene();sprites={}
}
// Hand-built mirrored panels of the ship. Local origin at the cockpit.
function hull(a){
 let P=(f,...v)=>poly(a,f,...v);
 for(let s of [-1,1]){
 a.save();a.scale(s,1);
 P('#090b30',-2,-32,16,-18,38,3,99,-12,147,-45,157,17,111,29,62,36,55,45,21,41,0,47);
 P('#ff4f97',129,0,146,-44,155,11);
 P('#fef4ff',139,-2,146,-44,147,3);
 P('#653ad8',105,12,149,-6,153,13,110,24);
 P('#b6bcff',19,4,113,-12,150,-26,146,1,58,29,21,21);
 P('#f6f8ff',29,7,109,-10,150,-26,128,-9,69,9);
 P('#e7116b',74,7,135,-8,112,5,79,15);
 P('#ff80ab',74,7,132,-8,106,1);
 P('#4135a0',70,19,146,0,146,10,75,29);
 P('#131342',68,23,148,5,151,13,61,33);
 P('#39dafa',81,23,145,8,138,13,80,26);
 P('#eaffff',85,23,130,13,125,15,86,24);
 P('#fe327d',148,2,152,13,146,15);
 P('#151339',22,6,53,-15,69,-51,75,20,48,37);
 P('#ff286a',41,11,68,-49,67,-6,58,14);
 P('#ff98be',42,6,68,-49,61,-25);
 P('#722272',67,-17,70,10,53,19);
 P('#5155c9',5,23,41,-4,65,4,80,23,76,36,32,37);
 P('#f7fcff',15,20,42,-4,63,3,72,14,51,10);
 P('#999ef8',39,-3,63,3,53,5,28,9);
 P('#362579',44,6,64,12,73,21,38,19);
 P('#090d32',16,16,63,15,76,25,70,41,31,42);
 P('#4446ae',27,23,63,20,68,26,64,38,30,37);
 P('#1678f7',30,25,64,23,61,36,32,35);
 P('#00e8ff',33,27,61,26,59,34,34,34);
 P('#fff',34,28,60,27,58,31,36,32);
 P('#859def',-1,-52,12,-36,29,-1,40,29,24,38,-1,34);
 P('#f5fbff',-1,-52,10,-36,24,-4,12,3,-1,-18);
 P('#4951ab',14,-10,38,25,24,22);
 P('#12123c',-1,-41,9,-30,16,-6,14,4,-1,13);
 P('#1777cd',-1,-37,8,-26,12,-7,-1,-12);
 P('#9cffff',-1,-37,6,-27,10,-17,-1,-28);
 P('#00c9f4',-1,5,13,-4,10,4,-1,9);
 P('#fa2867',-1,12,18,6,26,26,-1,36);
 P('#ff86ab',-1,12,18,6,0,17);
 P('#180e40',-1,23,24,17,33,37,19,50,-1,48);
 P('#7346c6',-1,28,20,22,24,37,17,45,-1,43);
 P('#0ba1ff',-1,31,18,27,20,36,15,42,-1,40);
 P('#44ffff',-1,33,16,30,15,38,-1,39);
 P('#fff',-1,33,14,31,13,34,-1,36);
 a.restore()
 }
}
function backupShip(x,y,k,t,angle=0,boost=1){
 if(!sprites.ship){let b=document.createElement('canvas');b.width=1280;b.height=464;let a=b.getContext('2d');a.scale(4,4);a.translate(160,58);hull(a);sprites.ship=b}
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
 for(let s of [-1,1,0]){
 let h=(s?48:66)*boost*(1+.08*Math.sin(t*28+s)),x=s*47,y=s?31:37;
 halo(c,x,y+13,39,'#0b86ffb3',1.6);
 poly(c,grad(c,y,h,'#fff','#00d9ff','#482fff00'),x-15,y,x+15,y,x+s*9,y+h);
 poly(c,grad(c,y,h*.61,'#fff','#60faff00'),x-10,y,x+10,y,x+s*5,y+h*.61)
 }
 c.drawImage(sprites.ship,-160,-58,320,116);
 c.globalCompositeOperation='lighter';
 for(let s of [-1,1]){halo(c,s*46,32,26,'#09baffbe',.72);halo(c,149*s,10,14,'#ff1c70cc');halo(c,149*s,10,26,'#ff3757be',.07)}
 halo(c,0,36,30,'#22eaffb5',.73);c.restore()
}
const landscape=new Image(), craft=new Image(), titan=new Image();
landscape.onload=()=>{if(W)paintScene()};
landscape.src='cosmos.webp';craft.src='falcon.webp';titan.src='titan.webp';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let horizon=0,roadWidth=0;
function drawSky(){
 const portrait=W/H<.87;
 const h=H*(portrait?.84:1),w=Math.max(W,Math.min(H*1.78,Math.max(W*1.96,H*1.10)));
 const cy=H*(portrait?.40:.392),offset=cy-h*.5;
 horizon=offset+h*.566;roadWidth=w;
 bg.fillStyle=grad(bg,0,H,'#080935','#521954','#181646','#030521');bg.fillRect(0,0,W,H);
 if(landscape.naturalWidth){
  const iw=landscape.naturalWidth,ih=landscape.naturalHeight,cut=Math.floor(.566*ih);
  bg.drawImage(landscape,0,0,iw,cut,C-w/2,offset,w,h*.566+1);
  bg.drawImage(landscape,0,cut,iw,ih-cut,C-w/2,horizon,w,H-horizon)
 }
 bg.fillStyle=grad(bg,0,H*.30,'#04052485','#05052825','#09082500');bg.fillRect(0,0,W,H*.30);
 bg.fillStyle=grad(bg,H*.52,H*.48,'#06092400','#0d0b2b33','#04051d85','#03041bee');
 bg.fillRect(0,H*.52,W,H*.48);
 stars=Array.from({length:Math.min(100,Math.round(W/10)+26)},()=>[Math.random()*W,Math.random()*H,Math.random()*6.28])
}
function ship(x,y,k,t,angle=0,boost=1){
 if(!craft.naturalWidth){backupShip(x,y,k,t,angle,boost);return}
 const width=k*320,small=width<240;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(width/1536,width/1536);
 if(small&&!sprites.mini){
 let img=document.createElement('canvas');img.width=480;img.height=320;
 let a=img.getContext('2d');a.imageSmoothingQuality='high';a.drawImage(craft,0,0,480,320);sprites.mini=img
 }
 c.drawImage(small?sprites.mini:craft,-768,-512,1536,1024);
 c.globalCompositeOperation='lighter';
 for(let i of [-1,0,1]){
 let px=i===0?6:i===1?234:-225,py=i?156:199,r=i?60:24;
 let h=r*(small?9:4.2)*boost*(1+.08*Math.sin(t*21+i));
 c.save();c.translate(px,py);
 halo(c,0,h*.43,r*1.75,'#088affc0',.78*h/r);
 c.save();c.transform(1,0,i*.10,1,0,0);
 halo(c,0,h*.27,r*.85,'#00cfffbe',h*.71/r);
 halo(c,0,h*.28,r*.46,'#d1feffbe',h*1.05/r);
 poly(c,grad(c,0,h,'#f4ffff','#76eaff90','#1a63ff00'),-r*.53,0,r*.53,0,0,h);
 c.restore();
 halo(c,0,0,r*2.2,'#15baffab',.88);halo(c,0,1,r*4.5,'#4acbff77',.055);
 c.restore()
 }
 c.restore()
}
function hangar(time){
 let t=still?0:time;
 c.save();c.globalCompositeOperation='lighter';
 for(let [x,y,z] of stars){
  if(y<H*.39){
   c.globalAlpha=.56+.38*Math.sin(t*2+z);c.fillStyle='#daedff';c.beginPath();c.arc(x,y,z*.19+.3,0,6.29);c.fill()
  }else{
   let f=(y/H+t*.066)%1;
   c.globalAlpha=Math.sin(f*Math.PI)*.76;
   c.fillStyle=z<3?'#ffbe69':'#4fcfff';c.beginPath();c.arc(x+Math.sin(t+z)*15,H*(.88-f*.52),z*.29+.2,0,6.29);c.fill()
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<9;i++){
   let f=((t*.43+i*.236)%1)**2,dx=roadWidth*.52*f*s,dy=H*f*(i%2?.126:.074);
   c.globalAlpha=.72*Math.sin(f*3.14);
   line(c,i%2?'#53d7ff':'#fb4d97',Math.max(.7,3*f),C+dx,horizon+dy,C+dx*1.14,horizon+dy*1.14)
  }
 }
 c.restore();
 let w=Math.min(W*.926,H*.69,860),y=H*.468+w*.009*Math.sin(2*t);
 halo(c,C,H*.604,w*.53,'#080629db',.087);
 for(let i of [-1,1])halo(c,C+i*w*.16,H*.611,w*.11,'#00cfff75',.94);
 ship(C+Math.sin(.76*t)*3,y,w/320,t,Math.sin(.99*t)*.021)
}
