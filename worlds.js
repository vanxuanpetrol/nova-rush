'use strict';
// Route order defines progression. Weather, formations and boss motion vary per sector.
const worlds=[
 ['Cảng Nova','#54e7ff','Sao Đỏ','stars',0],
 ['Vịnh Băng','#78f6ff','Băng Nha','snow',1],
 ['Khe Dung Nham','#ff843d','Hỏa Ngục','fire',2],
 ['Rừng Ngọc Bích','#4effb7','Mộc Linh','leaf',3],
 ['Sa Mạc Mặt Trời','#ffdf85','Kim Giáp','sand',4],
 ['Vành Đai Thạch Anh','#d692ff','Tinh Thạch','gems',5],
 ['Thành Phố Trên Mây','#ffd687','Lôi Ưng','wind',6],
 ['Đền Dưới Biển','#34faec','Hải Vương','sea',7],
 ['Thung Lũng Anh Đào','#ff9dbd','Hồng Ảnh','petals',8],
 ['Lò Phản Ứng','#b0fb55','Lõi Sét','plasma',9],
 ['Chân Trời Sự Kiện','#ff613f','Hắc Nhật','eclipse',10]
].map(([name,tint,boss,weather,id])=>({name,tint,boss,weather,id,src:id?'zone'+id+'.webp':'cosmos.webp'}));
const fmtStage=n=>String(n).padStart(2,'0');
const areaImage=new Image();
let viewId=-1,activeWorld=worlds[0];
function selectWorld(i){
 if(viewId===i)return;
 viewId=i;activeWorld=worlds[Math.max(0,i)];
 if(i>0)areaImage.src=activeWorld.src;
 else areaImage.removeAttribute('src');
 document.documentElement.style.setProperty('--theme',activeWorld.tint);
 if(W)paintScene()
}
function paintScene(){
 if(viewId<0){drawSky();return}
 const pic=viewId>0&&areaImage.naturalWidth&&areaImage.complete?areaImage:landscape;
 bg.fillStyle='#080f27';bg.fillRect(0,0,W,H);
 if(!pic.naturalWidth)return;
 let h=H*(W/H<.8?.71:.86),w=Math.max(W,h*(viewId>=9?2.35:1.52));
 bg.drawImage(pic,C-w/2,0,w,h);
 bg.fillStyle=grad(bg,0,h,'#050521ac','#02052103','#0a082419','#080b25ab','#080f27');bg.fillRect(0,0,W,h);
 halo(bg,C,0,H*.56,activeWorld.tint+'40')
}
areaImage.onload=()=>{if(viewId>0)paintScene()};
function weather(t){
 let kind=activeWorld.weather;
 c.save();c.fillStyle=activeWorld.tint;
 for(let i=0;i<64;i++){
 let z=i*.171%1,progress=(i*.367+t*(.056+z*.11))%1;
 let y=progress*H,x=W*((i*.6180339+.06*Math.cos(t+i))%1),r=.65+z*1.85;
 let edge=Math.abs(C-x)>span(progress)*.87;
 c.globalAlpha=Math.sin(Math.PI*progress)*(edge?.92:.48);
 if(kind==='fire'||kind==='sea'||kind==='plasma')y=H-y;
 if(kind==='sand'||kind==='wind'){
  x=W*((i*.616+t*.19)%1);line(c,activeWorld.tint,1,x,y,x+r*6,y-3)
 }else if(kind==='leaf'||kind==='petals'||kind==='gems'){
  c.beginPath();c.ellipse(x,y,r*1.8,r*.72,t*1.5+i,0,Math.PI*2);c.fill()
 }else if(kind==='eclipse'){
  x=C+Math.cos(i+t*.27)*W*progress;y=.35*H+Math.sin(i+t*.27)*H*.72*progress;
  line(c,'#ff8647',r*.7,x,y,x+(x-C)*.05,y+(y-.35*H)*.05)
 }else if(kind==='plasma'||kind==='stars'){
  line(c,activeWorld.tint,1.15,x,y,x+1.2,y+r*4)
 }else{
  c.beginPath();c.arc(x,y,r*(kind==='sea'?1.7:1),0,Math.PI*2);
  if(kind==='sea'){c.strokeStyle=activeWorld.tint;c.lineWidth=.85;c.stroke()}else c.fill()
 }
 }
 c.restore()
}
function sectorMap(){
 panel('Bản đồ chiến dịch','<small class="center">'+profile.completed.filter(Boolean).length+' / 11 màn hoàn thành</small><div class="mapGrid">'+worlds.map((a,i)=>{
 const open=i<profile.unlocked;
 return '<button id="stage'+i+'" class="route '+(open?'available':'locked')+'" style="--land:url('+a.src+');--ink:'+a.tint+'"><span class="num">'+fmtStage(i+1)+'</span><b>'+a.name+'</b>'+(open?'<span class="stamp">'+(profile.completed[i]?'✓':'Chơi')+'</span>':icon('pad'))+'</button>'
 }).join('')+'</div>');
 worlds.forEach((a,i)=>$('stage'+i).onclick=()=>{
 const open=i<profile.unlocked;
 panel('Màn '+fmtStage(i+1),'<div class="preview" style="background-image:url('+a.src+')"><b>'+a.name+'</b></div><div class="row"><div>Trùm '+a.boss+'<small>1.500 m</small></div><span class="aqua">'+(profile.completed[i]?fmt(profile.completed[i])+' điểm':open?'Đã mở':'Đang khóa')+'</span></div>'+(open?'<button id="fly" class="primary">Bắt đầu</button>':'<small class="center">Hoàn thành màn '+i+' để mở khóa</small>')+'<button id="backmap" class="secondary">Bản đồ</button>');
 $('backmap').onclick=sectorMap;
 if(open)$('fly').onclick=()=>start(false,i+1)
 })
}
$('mapbtn').onclick=sectorMap;
function trajectory(e){
 let x=e.base,phase=e.phase,t=g.t,cycle=e.y*6;
 switch(viewId){
 case 1:return x+.15*Math.cos(cycle+phase);
 case 2:return x*(.85+.2*Math.cos(cycle))+.12*Math.sin(t*3);
 case 3:return x*.78+.25*Math.sin(cycle*1.65+phase);
 case 4:return x*(.7+.34*Math.cos(cycle*1.4))+.08*Math.cos(phase);
 case 5:return x*Math.cos(cycle*.75)+.14*Math.sin(phase);
 case 6:return x+.15*Math.sin(phase+t*4);
 case 7:return x*.8+.22*Math.sin(phase*.34+cycle*1.4);
 case 8:return x*(1-.58*Math.sin(cycle))+.09*Math.sin(t*3);
 case 9:return x*.78+.23*Math.tanh(3*Math.sin(t*2.5+phase));
 case 10:return x*.85*Math.sin(cycle+1.4)+.22*Math.cos(t*3+phase);
 default:return x+.135*Math.sin(t*2+phase)
 }
}
function bossPath(e){
 const t=e.t*(1.07+viewId*.027);
 const route=viewId%4;
 e.x=route===1?.55*Math.tanh(1.5*Math.sin(t)):route===2?.47*Math.sin(t)+.16*Math.sin(t*2.55):route===3?.62*Math.cos(t*.86):.61*Math.sin(t);
 e.y=Math.min(.05+e.t*.165,.295+.045*Math.sin(e.t*(.6+viewId*.13))*Math.min(viewId,1))
}
