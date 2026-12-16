'use strict';
let profile={unlocked:1,completed:[],name:'Phi công',gems:0,level:[0,0,0],sound:true,runs:[]},saved=true;
try{Object.assign(profile,JSON.parse(localStorage.getItem('nr.v1')||'{}'))}catch{saved=false}
const modal=$('panel'),icon=id=>'<svg><use href="#'+id+'"/></svg>',gem=icon('gem'),fmt=n=>Math.floor(n).toLocaleString('vi-VN');
let state='home',g,ac,keys=new Set(),pointer=null,last=0;
function save(){
 try{localStorage.setItem('nr.v1',JSON.stringify(profile));saved=true}catch{saved=false}
 refresh()
}
function refresh(){
 $('start').innerHTML='<i></i><svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M4 2Q4 1 6 2L22 11Q24 12 22 13L6 22Q4 23 4 21Z"/></svg>'+(profile.unlocked>1?'MÀN '+fmtStage(profile.unlocked):'BẮT ĐẦU')+'<i></i>';
 $('record').hidden=!profile.runs.length;
 if(profile.runs.length)$('record').textContent='Kỷ lục '+fmt(profile.runs[0].pts);
 $('nick').textContent=profile.name;$('gems').textContent=fmt(profile.gems);
 $('audio').innerHTML=icon(profile.sound?'sound':'mute');$('audio').setAttribute('aria-pressed',String(profile.sound))
}
function tone(f,end,duration,volume=.04,type='sine',delay=0){
 if(!profile.sound||!ac)return;
 let osc=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
 v.gain.setValueAtTime(volume,t);v.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.connect(v).connect(ac.destination);osc.start(t);osc.stop(t+duration+.01)
}
document.addEventListener('click',e=>{
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}
 if(e.target.closest('button'))tone(520,740,.11)
},true);
function panel(title,content){
 $('heading').textContent=title;$('body').innerHTML=content;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function dismiss(){modal.close();if(state==='paused')state='playing';if(state==='done')home()}
$('close').onclick=dismiss;
modal.oncancel=e=>{e.preventDefault();dismiss()};
$('audio').onclick=()=>{profile.sound=!profile.sound;save();tone(440,880,.2)};
$('profile').onclick=()=>{
 panel('Tên phi công','<input id="name" maxlength="12" autocomplete="off" aria-label="Tên phi công"><button class="primary" id="rename">Lưu tên</button>');
 let input=$('name');input.value=profile.name;input.select();
 $('rename').onclick=()=>{profile.name=input.value.trim()||'Phi công';save();dismiss()};
 input.onkeydown=e=>{if(e.key==='Enter')$('rename').click()}
};
$('ranks').onclick=()=>{
 panel('Bảng điểm','<small class="center">10 lượt bay tốt nhất trên trình duyệt này</small>'+
 (profile.runs.length?profile.runs.map((r,i)=>'<div class="row"><span class="aqua">'+(i+1)+'</span><div style="flex:1"><span id="name'+i+'"></span><small>'+(r.loop?'Vô tận':'Màn '+(r.stage||1))+' · '+fmt(r.d)+' m</small></div><b>'+fmt(r.pts)+'</b></div>').join(''):'<p class="center">Chưa có điểm. Hoàn thành một lượt bay để ghi tên vào bảng.</p>'));
 profile.runs.forEach((r,i)=>$('name'+i).textContent=r.name)
};
$('guide').onclick=()=>{
 panel('Cách chơi','<p><strong>Kéo sang trái hoặc phải</strong> để lái tàu. Trên máy tính, dùng phím ← và → hoặc A và D. Tàu tự bắn.</p><p>Bay qua một trong hai cổng để tăng sức mạnh. Né đạn đỏ và tàu địch. Hạ liên tiếp nhiều mục tiêu để nhân điểm.</p><p>Khi năng lượng đầy, chạm <strong>Bùng nổ</strong> hoặc nhấn phím cách để quét đạn và gây sát thương diện rộng.</p><p>Mỗi màn dài 1.500 m. Hạ trùm để mở màn tiếp theo. Chọn <strong>Bản đồ</strong> để xem 11 màn hoặc chơi lại. Trong chế độ Vô tận, mỗi trùm tiếp theo sẽ mạnh hơn.</p><button class="primary" id="go">BẮT ĐẦU</button>');$('go').onclick=()=>start(false)
};
function upgrades(){
 const names=['Giáp tàu','Sức mạnh','Tốc độ bắn'],desc=['+20 máu ban đầu','+15% sát thương','+10% tốc độ bắn'];
 panel('Nâng cấp','<div class="bay"><img src="falcon.webp" alt=""></div><div class="cost">'+gem+fmt(profile.gems)+'</div>'+names.map((name,i)=>{
 let lv=profile.level[i],price=20*(lv+1);
 return '<div class="row"><div>'+name+' · '+lv+'/5<div class="ticks">'+'<i class="on"></i>'.repeat(lv)+'<i></i>'.repeat(5-lv)+'</div><small>'+desc[i]+'</small></div><button id="buy'+i+'" '+(lv===5||profile.gems<price?'disabled':'')+'>'+(lv===5?'Tối đa':gem+price)+'</button></div>'
 }).join('')+'<small class="center">'+(saved?'Nhận pha lê sau mỗi lượt bay. Nâng cấp áp dụng cho cả hai chế độ.':'Trình duyệt đang chặn lưu dữ liệu.')+'</small>');
 profile.level.forEach((lv,i)=>$('buy'+i).onclick=()=>{
 let price=20*(lv+1);if(profile.gems<price||lv>=5)return;
 profile.gems-=price;profile.level[i]++;tone(420,1280,.4);save();upgrades()
 })
}
$('shop').onclick=upgrades;
function home(){
 modal.close();state='home';selectWorld(-1);$('hud').hidden=true;$('home').hidden=false;refresh()
}
function start(loop,stage=loop?1:profile.unlocked){
 stage=clamp(stage,1,profile.unlocked);
 selectWorld(stage-1);
 modal.close();keys.clear();pointer=null;state='playing';$('home').hidden=true;$('hud').hidden=false;
 let hp=100+20*profile.level[0];
 g={loop,stage,hp,max:hp,pts:0,x:0,aim:0,v:0,t:0,d:0,sector:1,travel:0,enemies:[],bullets:[],orbs:[],dust:[],gates:[],fx:[],boss:null,
 nextGate:0,nextWave:1.6,wave:0,cool:0,immune:0,pulse:0,charge:0,combo:0,chain:0,shots:1,damage:1+.15*profile.level[1],speed:1+.1*profile.level[2],kills:0,earned:0,show:0,beat:0};
 notice(stage===1?'Kéo ngang để chọn cổng':activeWorld.name,1.78);tone(300,1120,.55);hud()
}
$('start').onclick=()=>start(false);$('endless').onclick=()=>start(true);
function pause(){
 if(state!=='playing')return;
 state='paused';pointer=null;keys.clear();panel('Tạm dừng','<button class="primary" id="resume">Tiếp tục</button><button class="secondary" id="toggle"></button><button class="secondary" id="quit">Kết thúc lượt bay</button>');
 $('resume').onclick=dismiss;let label=()=>$('toggle').textContent=profile.sound?'Tắt âm thanh':'Bật âm thanh';label();
 $('toggle').onclick=()=>{profile.sound=!profile.sound;save();label()};$('quit').onclick=()=>finish(false,true)
}
$('stop').onclick=pause;
function finish(won,quit=false){
 if(state==='done')return;
 state='done';let bonus=g.earned+Math.floor(g.d/120)+(won?25:0),pts=Math.floor(g.pts);
 const hasNext=won&&!g.loop&&g.stage<worlds.length;
 if(won&&!g.loop){
  profile.completed[g.stage-1]=Math.max(pts,profile.completed[g.stage-1]||0);
  if(hasNext)profile.unlocked=Math.max(profile.unlocked,g.stage+1);
 }
 profile.gems+=bonus;profile.runs.push({name:profile.name,d:g.d,stage:g.stage,loop:g.loop,pts});
 profile.runs.sort((a,b)=>b.pts-a.pts);profile.runs.length=Math.min(profile.runs.length,10);save();
 if(won)[392,523,659,784].forEach((f,i)=>tone(f,f,.5,.07,'triangle',i*.1));else tone(250,54,.7);
 panel(won?(hasNext?'Vượt màn '+fmtStage(g.stage):'Phá đảo!'):quit?'Đã kết thúc':'Tàu bị phá hủy','<div class="center"><div class="big">'+fmt(pts)+'</div><small>ĐIỂM · '+(g.loop?'VÔ TẬN':activeWorld.name.toUpperCase())+'</small></div><div class="row"><span>'+fmt(g.d)+' m</span><span>Hạ '+g.kills+' tàu</span><span class="cost">'+gem+'+'+bonus+'</span></div>'+(saved?'':'<small>Trình duyệt đã chặn lưu điểm.</small>')+(hasNext?'<div class="preview next" style="background-image:url('+worlds[g.stage].src+')"><b>'+fmtStage(g.stage+1)+' · '+worlds[g.stage].name+'</b></div><button id="next" class="primary">Màn tiếp theo</button>':'')+'<button id="retry" class="'+(hasNext?'secondary':'primary')+'">Chơi lại</button><button id="return" class="secondary">Về trang chủ</button>');
 if(hasNext)$('next').onclick=()=>start(false,g.stage+1);
 $('retry').onclick=()=>start(g.loop,g.stage);$('return').onclick=home
}
function notice(msg,d=1.25){g.show=d;$('notice').textContent=msg}
function hud(){
 $('life').textContent=Math.ceil(g.hp)+' / '+g.max;
 $('health').style.width=g.hp/g.max*100+'%';$('pts').textContent=fmt(g.pts);
 $('meters').textContent=fmt(g.d)+' m'+(g.loop?' · ∞':'');
 $('location').hidden=!!g.boss;$('area').textContent=(g.loop?'∞ '+g.sector:fmtStage(g.stage))+' · '+activeWorld.name;
 $('progress').style.width=Math.min(100,g.travel/30*100)+'%';
 $('bossbar').hidden=!g.boss;if(g.boss){$('bossnum').textContent=activeWorld.boss.toUpperCase();$('bosslife').style.width=g.boss.hp/g.boss.max*100+'%'}
 $('notice').hidden=g.show<=0;$('notice').style.top=g.t<2?'62%':g.boss?'44%':'23%';
 $('burst').style.setProperty('--fill',Math.floor(g.charge)+'%');
 $('chain').hidden=g.combo<3;if(g.combo>=3)$('chain').textContent='COMBO '+g.combo+' ×'+mult();
 const power='<b>'+g.shots+' tia</b> · '+Math.round(g.speed*100)+'% tốc độ<br>'+('Sức mạnh '+Math.round(g.damage*100)+'%');
 if($('power').innerHTML!==power)$('power').innerHTML=power;
 $('charge').textContent=g.charge>=100?'Bùng nổ':Math.floor(g.charge)+'%';$('burst').classList.toggle('ready',g.charge>=100)
}
function mult(){return Math.min(5,1+Math.floor(g.combo/3))}
function sparks(x,y,col,n){
 for(let i=0;i<n;i++)g.dust.push({x,y,vx:rand(-.55,.55),vy:rand(-.28,.28),age:rand(.12,.48),col})
}
function hit(e,p){
 if(e.dead)return;e.hp-=p;e.flash=.07;
 if(e.hp>0)return;
 e.dead=true;g.kills++;g.combo++;g.chain=2.4;g.pts+=(e.boss?1200:e.heavy?180:85)*mult();g.earned+=e.boss?18:e.heavy?2:1;
 g.charge=Math.min(100,g.charge+5);
 g.fx.push({x:e.x,y:e.y,age:0,boss:e.boss,n:(e.boss?1200:e.heavy?180:85)*mult()});
 sparks(e.x,e.y,'#ffbd4b',e.boss?75:16);sparks(e.x,e.y,'#ff427a',16);tone(135,30,.26,.055,'sawtooth');
 if(e.boss){
 g.orbs=[];g.boss=null;
 if(!g.loop){g.victory=.85;notice('Đã hạ trùm!');return}
 g.sector++;selectWorld((g.sector-1)%worlds.length);g.travel=0;g.nextWave=1.5;g.nextGate=.2;g.hp=Math.min(g.hp+35,g.max);
 notice(activeWorld.name+' · Hồi giáp',1.8)
 }
}
function hurt(n){
 if(g.immune>0||g.victory)return;
 g.hp=Math.max(0,g.hp-n);g.immune=1;g.combo=0;tone(160,40,.35,.06,'square');sparks(g.x,.8,'#ff457a',22);
 if(g.hp===0)finish(false)
}
function burst(){
 if(state!=='playing')return;
 if(g.charge<100){notice('Cần 100% năng lượng',.8);return}
 g.charge=0;g.pulse=.52;g.orbs=[];g.immune=1.3;
 for(let e of g.enemies)hit(e,e.boss?e.max*.24:999);
 tone(96,890,.55,.07,'triangle')
}
$('burst').onclick=burst;
const boosts=['+1 TIA','+30% LỰC','+25% TỐC','+30 MÁU','+40% PIN','+500 ĐIỂM'];
function choose(i){
 if(i===5)g.pts+=500;if(i===0)g.shots=Math.min(5,g.shots+1);
 if(i===1)g.damage+=.3;if(i===2)g.speed=Math.min(3,g.speed+.25);
 if(i===3)g.hp=Math.min(g.hp+30,g.max);if(i===4)g.charge=Math.min(100,g.charge+40);
 tone(480,970,.34);sparks(g.x,.79,'#5efaff',30);notice(boosts[i],.8);g.pts+=80
}
function spawnGate(){
 let options=[1];if(g.shots<5)options.push(0);if(g.speed<3)options.push(2);if(g.hp<g.max)options.push(3);if(g.charge<100)options.push(4);if(options.length===1)options.push(5);
 let take=()=>options.splice(Math.floor(Math.random()*options.length),1)[0]??1;
 g.gates.push({y:.055,ids:g.d<1?[0,2]:[take(),take()]})
}
function wave(){
 let n=g.wave++,count=n===0?1:n<3?2:Math.min(5,2+Math.floor(Math.random()*3)+Math.floor(g.sector/3)+Math.floor(viewId/6));
 for(let i=0;i<count;i++){
 let x=count===1?0:(i-(count-1)/2)*1.58/(count-1),heavy=n%3===2&&i===1,hp=(heavy?6:2)+Math.floor(n/9)+Math.floor(viewId/4);
 g.enemies.push({x,base:x,y:.04-Math.abs(i-(count-1)/2)*.048,hp,max:hp,heavy,shoot:heavy||n>3&&i===n%count,vy:rand(.178,.222)+Math.min(.09,g.sector*.009+viewId*.004),phase:n+i,flash:0})
 }
}
function boss(){
 let hp=195+(g.sector-1)*165+(g.loop?0:viewId*21);g.boss={x:0,y:.05,hp,max:hp,boss:true,flash:0,cool:1.7,t:0};
 g.enemies.push(g.boss);notice('Trùm '+activeWorld.boss,1.4);tone(240,100,.45,.04,'square')
}
function fire(e){
 let n=e.boss?Math.min(4,g.sector+1+Math.floor(viewId/4)):0;
 let spread=.235+viewId%4*.023;
 if(e.boss&&viewId>0&&e.t>3&&Math.round(e.t*3)%3===0)spread=.15;
 for(let j=-n;j<=n;j++)g.orbs.push({x:e.x,y:e.y,vx:(g.x-e.x)*(e.boss?.657:.62)+j*spread,vy:e.boss?.356+viewId*.005:.3})
}
function step(dt){
 g.t+=dt;g.show-=dt;g.immune-=dt;g.pulse-=dt;g.chain-=dt;if(g.chain<0)g.combo=0;
 for(let e of g.fx)e.age+=dt;g.fx=g.fx.filter(e=>e.age<.62);
 for(let p of g.dust){p.x+=p.vx*dt;p.y+=p.vy*dt;p.age-=dt}g.dust=g.dust.filter(p=>p.age>0);
 if(g.victory){g.victory-=dt;if(g.victory<=0)finish(true);return}
 let dx=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
 g.aim=clamp(g.aim+dx*dt*2.15,-.91,.91);let old=g.x;
 g.x+=(g.aim-g.x)*(1-Math.exp(-dt*16));g.v=(g.x-old)/dt;
 g.charge=Math.min(100,g.charge+dt*3.2);
 g.pts+=dt*12;
 if(!g.boss){
 g.travel+=dt;g.d=Math.min(g.sector*1500,(g.sector-1)*1500+g.travel*50);
 if(g.travel>=30)boss();
 else{
 if(g.travel>=g.nextWave&&g.travel<26){wave();g.nextWave+=Math.max(1.22,2.3-g.sector*.13-viewId*.05)}
 if(g.travel>=g.nextGate&&g.travel<26){spawnGate();g.nextGate+=5}
 }}
 for(let gate of g.gates){gate.y+=dt*.241;if(gate.y>=.79){if(Math.abs(g.x)>.065)choose(gate.ids[Number(g.x>=0)]);else notice("Lái sang một bên để nhận nâng cấp",1.35)}}
 g.gates=g.gates.filter(e=>e.y<.79);
 g.cool-=dt;
 if(g.cool<=0){
 g.cool+=.176/g.speed;
 for(let i=0;i<g.shots;i++){let dx=i-(g.shots-1)*.5;g.bullets.push({x:g.x+dx*.09,y:.77,vx:dx*.095})}
 tone(655,155,.085,.011,'triangle')
 }
 for(let e of g.enemies){
 e.flash-=dt;
 if(e.boss){e.t+=dt;bossPath(e);e.cool-=dt;if(e.cool<=0){fire(e);e.cool=Math.max(.58,1.38-g.sector*.09-viewId*.028)}}
 else{
 e.y+=dt*e.vy;e.x=clamp(trajectory(e),-.92,.92);
 if(e.shoot&&e.y>.32){fire(e);e.shoot=false}
 if(Math.abs(e.y-.8)<.036&&Math.abs(e.x-g.x)<.149){e.dead=true;hurt(18)}
 }
 }
 if(state!=='playing')return;
 for(let b of g.bullets){
 b.x+=b.vx*dt;b.y-=1.32*dt;
 for(let e of g.enemies)if(!e.dead&&Math.abs(e.y-b.y)<(e.boss?.065:.039)&&Math.abs(e.x-b.x)<(e.boss?.285:e.heavy?.15:.115)){
 hit(e,g.damage);b.y=-1;break
 }}
 g.enemies=g.enemies.filter(e=>!e.dead&&e.y<1);
 g.bullets=g.bullets.filter(b=>b.y>0);
 for(let b of g.orbs){
 b.y+=b.vy*dt;b.x+=b.vx*dt;
 if(Math.abs(b.y-.8)<.03&&Math.abs(b.x-g.x)<.108){b.y=2;hurt(16)}
 }
 g.orbs=g.orbs.filter(b=>b.y<1&&Math.abs(b.x)<1.25)
}
// World coordinates use a normalized lane so a resize never changes collisions.
function span(y){return Math.min(W*.48,H*.415)*(.67+.4125*y)}
function screen(x,y){return C+x*span(y)}
function drone(e){
 let x=screen(e.x,e.y),y=e.y*H,r=span(e.y)*(e.boss?.32:e.heavy?.16:.12);
 c.save();c.translate(x,y);c.scale(r/48,r/48);
 if(e.boss&&titan.naturalWidth){
  let width=103;
  halo(c,0,0,75,activeWorld.tint+'ab',.75);
  if(viewId&&'filter' in c)c.filter='hue-rotate('+[0,206,20,148,54,282,25,178,334,108,0][viewId]+'deg)';
  c.drawImage(titan,-width/2,-width/3,width,width*2/3);
  if(e.flash>0)halo(c,0,0,42,'#ffb149b3');
  c.restore();return
 }
 let main=e.boss?'#ff4163':e.heavy?'#ff8e33':'#f53e91',P=(f,...v)=>poly(c,f,...v);
 halo(c,0,2,68,main+'77');
 for(let s of [-1,1]){
 c.save();c.scale(s,1);
 if(e.boss){
 P('#9d2e85',8,-8,33,-30,45,-26,51,24,19,9);
 P('#fc5963',28,-11,34,-27,43,-24,46,10);
 P('#ffeda5',34,-25,40,-23,42,-11);
 P('#351043',36,-6,47,12,49,23,37,17)}
 P('#240d41',-1,-21,20,-19,33,-9,43,-21,46,9,20,21,13,27,-1,31);
 P(grad(c,-15,32,'#fff5d3',main,'#711058'),8,-10,28,1,42,-18,41,7,24,17,16,12);
 P('#fff2cb',23,8,42,-17,35,2);
 P(grad(c,-19,47,'#a99bdf','#56398b','#c42c74'),-1,-19,17,-17,27,-3,14,17,0,28);
 P(main,-1,-19,14,-17,21,-10,-1,3);
 P('#2b1040',-1,-8,17,-4,10,15,-1,22);
 P('#ff391e',-1,0,14,-3,8,7,-1,11);
 P('#fff8b9',-1,1,10,0,7,4,-1,6);
 line(c,'#ffeea2',1,17,3,26,9,38,1);
 P('#ff9186',9,-19,14,-29,18,-17);
 halo(c,0,3,21,'#ff432788',.7);
 c.restore()
 }
 if(e.flash>0)halo(c,0,0,47,'white');
 if(e.heavy&&!e.boss){line(c,'#1c104c',6,-27,-30,27,-30);line(c,'#ffc95e',4,-27,-30,-27+54*e.hp/e.max,-30)}
 c.restore()
}
function gateArt(a){
 let w=span(a.y),y=H*a.y,h=Math.min(w*.37,H*.093);
 const opacity=clamp((y-h/2-Math.max(H*.153,H<=570?H*.15+26:108))/(H*.045),0,1);
 if(!opacity)return;
 for(let i=0;i<2;i++){
 let x=C+(i-.5)*1.065*w,hot=i?'#ff65ff':'#3ffaff',sel=Math.abs(g.x)>.065&&(g.x>=0)==i;
 c.save();c.globalAlpha=opacity;c.translate(x,y);let u=w*.457,b=h/2,m=h*.15;
 const fill=grad(c,-b,h,i?'#cc47e4ee':'#129ee4ef',i?'#46135bed':'#052f60eb',i?'#9626baee':'#0574abf5');
 if(sel)halo(c,0,4,u*1.55,hot+'90',.65);
 poly(c,fill,-u+m,-b,u-m,-b,u,-b+m,u,b-m,u-m,b,-u+m,b,-u,b-m,-u,-b+m);
 c.strokeStyle=sel?'#fff':hot;c.lineWidth=sel?2.5:1.4;c.stroke();
 for(let s of [-1,1]){
  c.save();c.scale(s,1);
  poly(c,'#14143c',u-m,-b,u-m*.45,-b-m*.4,u+m*.3,-b+m,u+m*.3,b,u-m,b);
  line(c,hot,3,u-m,-b,u,-b+m,u,b);
  line(c,'#fff',1.5,u,-b+m,u,b*.34);
  line(c,hot,2,u-m*2,b,u,b,u,b-m);
  c.restore()
 }
 if(sel){
  let p=-b-8-2*Math.sin(g.t*9);
  poly(c,'#fff',-9,p-5,9,p-5,0,p+2);
  line(c,'#fffa',1,-u*.8,b-3,u*.8,b-3)
 }
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='700 '+Math.min(.188*w,h*.56)+'px Bar, sans-serif';
 c.shadowColor='#0b0424';c.shadowBlur=4;c.shadowOffsetY=2;c.fillText(boosts[a.ids[i]],0,-.05*h,.75*w);
 c.restore()
 }
}
function runway(t){
 let a=span(0)*1.06,b=span(1)*1.06;
 c.fillStyle='#06082726';c.fillRect(0,0,W,H);
 poly(c,grad(c,0,H,'#060726aa','#0a113451','#0e103990','#0b1234cb','#07071ae3'),C-a,0,C+a,0,C+b,H,C-b,H);
 for(let i=-4;i<=4;i++)line(c,'#7ca7ff2a',1,C+a*i/5,0,C+b*i/5,H);
 for(let i=0;i<16;i++){
 let z=(i/16+t*.26)%1,y=z*z*.45+z*.55,r=span(y)*1.06;
 line(c,'#92bfff25',1,C-r,y*H,C+r,y*H)
 }
 for(let s of [-1,1]){
 let color=g.boss?'#ff385b':activeWorld.tint,sx=v=>screen(s*1.06,v);
 line(c,'#0c102f',15,sx(0),0,sx(1),H);
 line(c,'#6b81ca',9,sx(0),0,sx(1),H);
 line(c,'#1a1848',7,sx(0),0,sx(1),H);
 line(c,color+'bb',1.4,sx(0)-s*5,0,sx(1)-s*5,H);
 for(let i=0;i<8;i++){
 let y=(i/8+t*.4)%1;
 line(c,color,4,sx(y),y*H,sx(y+.045),(y+.045)*H);
 line(c,'#efffff',1.25,sx(y),y*H,sx(y+.045),(y+.045)*H);
 line(c,color+'60',2,sx(y)-s*13,(y-.02)*H,sx(y)-s*13,y*H,sx(y)-s*19,y*H+6)
 }}
 weather(t);
 if(g.boss)halo(c,C,0,H*.65,'#e1084563',.72)
}
function impacts(){
 c.save();c.textAlign='center';c.font='700 '+clamp(H*.028,16,26)+'px Bar';
 for(let e of g.fx){
 let x=screen(e.x,e.y),y=e.y*H,f=e.age/.62,r=span(e.y)*(e.boss?.56:.19);
 c.globalAlpha=1-f;
 if(f<.66){
  c.globalCompositeOperation='lighter';
  halo(c,x,y,r*1.45,'#ff7324f0');halo(c,x,y,r*.67,'#fff8dd');
  c.beginPath();c.arc(x,y,r*Math.sqrt(f*1.6),0,Math.PI*2);
  c.strokeStyle='#ffb344';c.lineWidth=3*(1-f);c.stroke();
  c.globalCompositeOperation='source-over'
 }
 c.fillStyle='#ffdf76';c.fillText('+'+e.n,x,y-12-f*H*.07)
 }
 c.restore()
}
function draw(){
 let t=g.t,w=span(.8);
 runway(t);

 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
 for(let p of g.bullets){
 let x=screen(p.x,p.y),y=p.y*H,l=H*.047;
 line(c,grad(c,y,l,'#20b9ffb3','#0867ff00'),8,x,y,x,y+l);
 line(c,'#30deff',3,x,y,x,y+l*.51);line(c,'#f7ffff',1.6,x,y,x,y+l*.39);
 halo(c,x,y,7,'#0bcfff')
 }
 c.restore()
 for(let gate of g.gates)gateArt(gate);
 if(g.boss&&g.boss.cool<.52){
 let e=g.boss;
 c.save();c.setLineDash([7,10]);line(c,'#ff4a7399',2,screen(e.x,e.y),H*e.y,screen(g.x,.8),H*.8);c.restore()
 }
 for(let e of g.enemies)drone(e);
 impacts();
 for(let p of g.orbs){
 let x=screen(p.x,p.y),y=H*p.y,r=Math.max(5,w*.027);
 halo(c,x,y,r*3.7,'#ff0016');c.fillStyle='#ff183a';c.beginPath();c.arc(x,y,r,0,7);c.fill();
 c.fillStyle='#fff4a7';c.beginPath();c.arc(x,y,r*.57,0,7);c.fill()
 }
 let px=screen(g.x,.8);
 if(g.immune>0){c.beginPath();c.arc(px,H*.8,w*.21,0,Math.PI*2);c.strokeStyle='#66eeffcc';c.lineWidth=1.6;c.stroke();halo(c,px,H*.8,w*.28,'#0ac7ff55')}
 c.save();if(g.immune>0)c.globalAlpha=.75+.24*Math.sin(t*35);
 ship(px,H*.8,w*.00131,t,clamp(g.v*.06,-.27,.27));
 c.restore();
 for(let p of g.dust){let x=screen(p.x,p.y),y=p.y*H;
 line(c,p.col,2.4,x,y,x+w*p.vx*.08,y+H*p.vy*.066)}
 if(g.pulse>0){
 halo(c,px,H*.8,(.53-g.pulse)*2*H,'#2ddcff88');c.strokeStyle='#7bfbff';c.lineWidth=5;c.beginPath();c.arc(px,H*.8,(.53-g.pulse)*2*H,0,7);c.stroke()
 }
 if(g.immune>.81&&g.pulse<=0){c.fillStyle='#ff145522';c.fillRect(0,0,W,H)}
 c.fillStyle=grad(c,0,H*.17,'#05041dfd','#05041d00');c.fillRect(0,0,W,H*.17);
 c.fillStyle=grad(c,H*.865,H*.135,'#05041d00','#05041dee');c.fillRect(0,H*.865,W,H*.135)
}
function steer(e){g.aim=clamp((e.clientX-C)/span(.8),-.91,.91)}
cv.onpointerdown=e=>{
 if(state!=='playing'||pointer!==null)return;
 pointer=e.pointerId;cv.setPointerCapture(pointer);steer(e)
};
cv.onpointermove=e=>{if(e.pointerId===pointer&&state==='playing')steer(e)};
cv.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null};
window.addEventListener('keydown',e=>{
 if(state!=='playing'||modal.open)return;
 if(['KeyA','KeyD','ArrowLeft','ArrowRight','Space','Escape','KeyP'].includes(e.code))e.preventDefault();
 keys.add(e.code);
 if(!e.repeat&&e.code==='Space')burst();
 if(!e.repeat&&['Escape','KeyP'].includes(e.code))pause()
});
window.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',pause);window.addEventListener('resize',resize);
function frame(ms){
 const dt=Math.min(.05,(ms-last)/1000);last=ms;
 c.clearRect(0,0,W,H);
 if(state==='home'){clock+=dt;hangar(clock)}
 else{
 if(state==='playing'){
 let count=Math.ceil(dt*90);for(let i=0;i<count&&state==='playing';i++)step(dt/count);
 hud()
 }
 draw()
 }
 requestAnimationFrame(frame)
}
refresh();resize();requestAnimationFrame(frame)
