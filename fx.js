// BlueSky 特效與割草技能：粒子、刀刃風暴、連鎖閃電、隕石雨、連殺、地圖氛圍
// 在 rpg.js 之後、game.js 之前載入；執行時才用到 game.js 的變數。

// ---------- 粒子 ----------
let parts=[],flashA=0,flashC='#fff'
function burst(px,py,n,col,sp=320,life=.55,size=5,grav=500){
 for(let i=0;i<n;i++){
  let a=Math.random()*6.283,v=sp*(.3+Math.random()*.7)
  parts.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,t:clock,life:life*(.6+Math.random()*.6),s:size*(.5+Math.random()),col,grav})
 }
 if(parts.length>600)parts.splice(0,parts.length-600)
}
function flash(c,a){flashC=c;flashA=Math.max(flashA,Math.min(a,.1))}

// ---------- 刀刃風暴：環繞飛刃，碰到就砍 ----------
let blades=[]
function castVortex(q){
 let n=((links.includes(0)?5:3)+more()*2)*(uHas('yarnKing')?2:1)
 for(let i=0;i<n;i++)blades.push({until:clock+5,a:Math.random()*6.283,p:q.power,g:links.slice(),col:q.col,r:q.aoe,hit:new Map})
 blades=blades.slice(uHas('bladeBoom')||uHas('yarnKing')?-24:-12);sfx('vortex')
}
// ---------- 連鎖閃電：瞬間在敵人之間彈跳 ----------
let bolts=[]
function castArc(q){
 let n=(5+(links.includes(3)?3:0)+(links.includes(0)?2:0)+more()*2+(uHas('arcPlus')?4:0)+(asp(6)?3:0))*(cs(5,6)?2:1),seen=new Set,fx=x+dir*30,fy=y-55,p=q.power
 let cur=nearest(x,y-52,seen,650*q.aoe,dir)||nearest(x,y-52,seen,650*q.aoe)
 if(!cur){bolts.push({a:[fx,fy],b:[fx+dir*420,fy+Math.random()*60-30],t:clock,col:q.col})}
 while(cur&&n-->0){
  seen.add(cur);let tx=cur.x,ty=cur.y-cur.mid*cur.r
  bolts.push({a:[fx,fy],b:[tx,ty],t:clock,col:q.col})
  hit(cur,{p,k:8,g:links.slice(),color:q.col},1);burst(tx,ty,12,q.col,380,.35,4,200);if(uHas('arcPlus'))p*=1.1;if(cs(5,4))p*=1.15
  fx=tx;fy=ty;cur=nearest(fx,fy,seen,380*q.aoe)
 }
 flash('#bfefff',.12);sfx('zap')
}
// ---------- 隕石雨：前方降下多顆隕石 ----------
let meteors=[]
function castMeteor(q){
 let n=Math.round((5+(links.includes(0)?3:0)+more()*2)*(uHas('pharaoh')?1.5:1)),cx=x+dir*320
 for(let i=0;i<n;i++){
  let tg=cs(3,4)&&nearest(cx,y-52,new Set,700*q.aoe),tx=tg?tg.x+(Math.random()*2-1)*40:cx+(Math.random()*2-1)*220*q.aoe
  meteors.push({sx:tx-dir*220,sy:-80,x:tx,y,t0:clock+i*.13,dur:.42,p:q.power,g:links.slice(),r:125*q.aoe,col:q.col,done:false})
 }
}

// ---------- 暗金裝用的小工具 ----------
// max：最多打幾隻（爆裂毛球用 4，避免一團怪疊在一起時傷害和特效爆量）
function explode(x0,y0,p,col,r=120,max=99,pn=22){
 let L=mobs.filter(m=>m.h>0&&!m.dead&&m.wait<=clock&&Math.hypot(m.x-x0,m.y-m.mid*m.r-y0)<r+30*m.r)
 if(L.length>max)L=L.sort((a,b)=>Math.hypot(a.x-x0,a.y-y0)-Math.hypot(b.x-x0,b.y-y0)).slice(0,max)
 for(let m of L)hit(m,{p,k:12,g:[],color:col},1)
 rings.push({x:x0,y:y0,t:clock,r,c:col});burst(x0,y0,pn,col,380,.5,5,200);shake=Math.max(shake,5)
}
// 爆裂毛球全域上限：每 0.5 秒最多 5 次爆炸
let gbT=0,gbN=0
function gemBoomOK(){if(clock-gbT>.5||clock<gbT){gbT=clock;gbN=0}return ++gbN<=5}
function chainFrom(x0,y0,n,p,col){
 let seen=new Set,cur=nearest(x0,y0,seen,420)
 while(cur&&n-->0){seen.add(cur);let tx=cur.x,ty=cur.y-cur.mid*cur.r;bolts.push({a:[x0,y0],b:[tx,ty],t:clock,col});hit(cur,{p,k:8,g:[],color:col,nc:1},1);x0=tx;y0=ty;cur=nearest(x0,y0,seen,380)}
}
let trails=[],trailT=0
function spawnCrescent(){
 spells.push({x:x+dir*40,y:y-52,a:dir>0?0:pi,p:Math.round((80+level*5+flatAtk())*1.3*(1+stat('atk')/100)),color:'#c8a4ff',k:10,g:[],r:28,life:.85,seen:new Set,chain:0,pierce:99,split:false})
 sfx('vortex')
}

// ---------- 二轉技能 ----------
function castHoly(q){
 let n=4+(links.includes(0)?2:0)+more(),seen=new Set,list=[]
 for(let i=0;i<n;i++){let m=nearest(x,y-52,seen,720*q.aoe);if(!m)break;seen.add(m);list.push(m)}
 if(!list.length)list=[{x:x+dir*220,y,mid:0,r:1}]
 list.forEach((m,i)=>meteors.push({sx:m.x,sy:-60,x:m.x,y:m.y,t0:clock+i*.08,dur:.22,p:q.power,g:links.slice(),r:85*q.aoe,col:q.col,done:false,beam:true}))
}
function castRain(q){
 let n=Math.round((14+(links.includes(0)?8:0)+more()*5)*(uHas('pharaoh')?1.5:1)*(asp(11)?1.3:1)),cx=cs(7,4)?x:x+dir*300
 for(let i=0;i<n;i++){let tx=cx+(Math.random()*2-1)*260*q.aoe;meteors.push({sx:tx-dir*80,sy:-40,x:tx,y,t0:clock+i*.05,dur:.32,p:q.power,g:links.slice(),r:55*q.aoe,col:q.col,done:false,arrow:true})}
 sfx('vortex')
}
function castShadow(q){
 let x0=x,x1=Math.max(48,Math.min(width-48,x+dir*380*q.aoe*(asp(13)?1.5:1)))
 let L=mobs.filter(m=>m.h>0&&!m.dead&&m.wait<=clock&&Math.abs(m.y-y)<100&&(m.x-Math.min(x0,x1))>=-30&&(m.x-Math.max(x0,x1))<=30),dk=csDashMul(L.length,13)
 for(let m of L){hit(m,{p:q.power*dk,k:13,g:links.slice(),color:q.col},1);burst(m.x,m.y-m.mid*m.r,10,q.col,300,.4,4,100)}
 echoes.push({x:x0,to:x1,y:y-50,t:clock});x=x1;inv=Math.max(inv,.35);shake=Math.max(shake,6);sfx('zap')
 for(let i=0;i<8;i++)burst(x0+(x1-x0)*i/8,y-50,4,q.col,160,.5,4,0)
}

// ---------- 連殺 ----------
let streak=0,streakT=0
function onKill(m){
 burst(m.x,m.y-m.mid*m.r,m.boss?70:m.elite?40:18,kindCol[m.type],m.boss?520:360,.7,6)
 burst(m.x,m.y-m.mid*m.r,8,'#ffffff',240,.4,4)
 rings.push({x:m.x,y:m.y-m.mid*m.r,t:clock,r:m.boss?260:110,c:kindCol[m.type]})
 bountyKill(m);streak=clock<streakT?streak+1:1;streakT=clock+3;if(streak>bestStreak)bestStreak=streak
 if(uHas('sporeCap')&&Math.random()<.2){rings.push({x:m.x,y:m.y-40,t:clock,r:220,c:'#b7ff6a'});burst(m.x,m.y-40,20,'#b7ff6a',300,.6,5,0);for(let o of mobs)if(o!==m&&o.h>0&&!o.dead&&o.wait<=clock&&Math.hypot(o.x-m.x,o.y-m.y)<220)o.dot={dps:Math.round(stats().power*.3),until:clock+4,next:clock+.5,c:'#b7ff6a'}}
 if(uHas('boneBlade'))explode(m.x,m.y-m.mid*m.r,Math.round(stats().power*.6),'#fff0d8',150)
 if(uHas('pearHeart')&&Math.random()<.2){hp=Math.min(maxHP(),hp+maxHP()*.1);burst(x,y-60,10,'#7dff9a',200,.5,4,-100)}
 if(uHas('plague')&&m.dot&&m.dot.c==='#b7ff6a'){let d=m.dot;rings.push({x:m.x,y:m.y-40,t:clock,r:200,c:'#b7ff6a'});burst(m.x,m.y-40,24,'#b7ff6a',300,.7,6,0)
  for(let o of mobs)if(o!==m&&o.h>0&&!o.dead&&o.wait<=clock&&Math.hypot(o.x-m.x,o.y-m.y)<200)o.dot={dps:d.dps,until:clock+4,next:clock+.5,c:d.c}}
 if(streak%25===0){flash('#ffe9a0',.25);sfx('level');damage.push({x,y:y-190,n:'連殺 ×'+streak+'！',t:clock,c:'#ffd84a'})}
 if(m.boss){flash('#ffffff',.5);shake=Math.max(shake,18);stop=.15}
}

// ---------- 每幀更新 ----------
function updFX(dt){
 parts=parts.filter(p=>clock-p.t<p.life);for(let p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.grav*dt;p.vx*=.985}
 flashA=Math.max(0,flashA-dt*2.2)
 blades=blades.filter(b=>b.until>clock)
 blades.forEach((b,i)=>{
  b.a+=dt*(6.5+i*.15)
  let R=(95+(i%3)*28)*b.r,bx=x+Math.cos(b.a)*R,by=y-52+Math.sin(b.a)*R*.55
  b.x=bx;b.y=by
  for(let m of mobs){
   if(m.h<=0||m.wait>clock||(b.hit.get(m)||0)>clock)continue
   if(Math.hypot(m.x-bx,m.y-m.mid*m.r-by)<42*m.r+20){b.hit.set(m,clock+.35);hit(m,{p:b.p,k:7,g:b.g,color:b.col,orb:b},1);burst(bx,by,6,b.col,260,.3,3,100);if(m.h<=0&&uHas('bladeBoom'))explode(m.x,m.y-m.mid*m.r,b.p*.7,b.col)}
  }
 })
 bolts=bolts.filter(b=>clock-b.t<.2)
 for(let mt of meteors){
  if(mt.done||clock<mt.t0+mt.dur)continue
  mt.done=true
  for(let m of mobs)if(m.h>0&&m.wait<=clock&&Math.hypot(m.x-mt.x,m.y-m.mid*m.r-(mt.y-30))<mt.r+30*m.r)hit(m,{p:mt.p,k:9,g:mt.g,color:mt.col},1)
  rings.push({x:mt.x,y:mt.y-20,t:clock,r:mt.r,c:mt.col})
  if(mt.arrow){burst(mt.x,mt.y-6,6,mt.col,200,.35,3,300);continue}
  burst(mt.x,mt.y-10,34,mt.col,520,.7,7,700);burst(mt.x,mt.y-10,14,'#fff3c0',300,.45,5,300)
  if(mt.beam){shake=Math.max(shake,7);flash('#fff6c8',.1);sfx('zap');continue}
  if(cs(3,6)&&!mt.second)meteors.push({...mt,t0:clock+.35,dur:.01,done:false,second:true,p:mt.p*.6,sx:mt.x,sy:mt.y-30})
  shake=Math.max(shake,13);flash('#ffb070',.16);sfx('boom')
  if(uHas('meteorArc'))chainFrom(mt.x,mt.y-30,3,mt.p*.6,'#9fe8ff')
 }
 meteors=meteors.filter(mt=>clock<mt.t0+mt.dur+1.2)
 // 冰痕足跡、灼日之靴
 if(clock>trailT){
  if(uHas('magmaBoots')&&dash>0){trails.push({x,y,t:clock,ice:false,hit:new Map});trailT=clock+.04}
  else if(uHas('frostTrail')&&dash>0){trails.push({x,y,t:clock,ice:true,hit:new Map});trailT=clock+.04}
  else if(uHas('fireTrail')&&dx&&!jumps){trails.push({x:x-dir*20,y,t:clock,ice:false,hit:new Map});trailT=clock+.09}
 }
 trails=trails.filter(p=>clock-p.t<2.2)
 for(let p of trails)for(let m of mobs){
  if(m.h<=0||m.dead||m.wait>clock||(p.hit.get(m)||0)>clock||Math.abs(m.x-p.x)>44||Math.abs(m.y-p.y)>50)continue
  p.hit.set(m,clock+.5);hit(m,{p:Math.round((26+level*3)*(1+stat('spell')/100)),k:11,g:p.ice?[7]:[8],color:p.ice?'#9fe8ff':'#ff8a3d'},1)
 }
}

// ---------- 繪製（世界座標，在 game.js 的 translate 之內） ----------
function drawFX(t){
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(let p of trails){let a=1-(clock-p.t)/2.2
  if(p.ice){ctx.globalAlpha=a*.7;oval(p.x,p.y-3,30,8,'#9fe8ff');ctx.globalAlpha=1}
  else{ctx.globalAlpha=a;for(let i=0;i<3;i++){let h=18+10*Math.sin(t*20+p.x+i*2);ctx.beginPath();ctx.moveTo(p.x-14+i*10,p.y);ctx.quadraticCurveTo(p.x-10+i*10,p.y-h,p.x-6+i*10+Math.sin(t*9+i)*4,p.y-h*1.4);ctx.quadraticCurveTo(p.x-2+i*10,p.y-h*.6,p.x-2+i*10,p.y);fill(i%2?'#ffb03a':'#ff6a2a')}ctx.globalAlpha=1}}
 for(let mt of meteors){
  let u=(clock-mt.t0)/mt.dur
  if(u<0)continue
  if(mt.beam){let k=u<1?u:Math.max(0,1-(u-1)*3);ctx.globalAlpha=k;box(mt.x-22*k,-20,44*k,mt.y+10,10,grad(-20,mt.y,'#fff6c800','#fff6c8cc','#ffe27aff'));glow(mt.x,mt.y-20,mt.r*k,'#fff2a8aa');ctx.save();ctx.globalCompositeOperation='source-over';pawShape(mt.x,mt.y-60*k-10,46*k+4,'#ffe27a','#c8781a',3);ctx.restore();ctx.globalAlpha=1;continue}
  if(mt.arrow){if(u<1){let px=mt.sx+(mt.x-mt.sx)*u,py=mt.sy+(mt.y-mt.sy)*u;ctx.save();ctx.globalCompositeOperation='source-over';ctx.translate(px,py);ctx.rotate(Math.atan2(mt.y-mt.sy,mt.x-mt.sx)+pi);fishShape(0,0,20,'#f5c088',OLC,2);ctx.restore()}continue}
  if(u<1){
   let px=mt.sx+(mt.x-mt.sx)*u,py=mt.sy+(mt.y-30-mt.sy)*u*u
   glow(px,py,70,mt.col+'cc');
   ctx.globalAlpha=.6;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-(mt.x-mt.sx)*.25,py-(mt.y-mt.sy)*.25);fill(null,mt.col,16);ctx.globalAlpha=1;ctx.save();ctx.globalCompositeOperation='source-over';ctx.translate(px,py);ctx.rotate(t*9+mt.x);canShape(0,0,34,['#ff7a5a','#5ab8e8','#ffc52e'][Math.abs(Math.round(mt.x))%3]);ctx.restore()
   oval(mt.x,mt.y,mt.r*.6*u,8*u,mt.col+'55')
  }else{ctx.globalAlpha=Math.max(0,1-(u-1)*mt.dur/1.2);glow(mt.x,mt.y-10,mt.r*.9,'#ff7a3a88');ctx.globalAlpha=1}
 }
 ctx.globalCompositeOperation='source-over'
 for(let b of blades){
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(t*24)
  ctx.globalCompositeOperation='lighter';glow(0,0,44,b.col+'cc');ctx.globalCompositeOperation='source-over'
  for(let s of [1,-1]){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(18*s,-26,42*s,-6);ctx.quadraticCurveTo(16*s,-8,0,0);fill(b.col,'#ffffff',2.5)}
  pawShape(0,1,11,'#ffffff',OLC,1.6)
  ctx.restore()
 }
 ctx.globalCompositeOperation='lighter'
 for(let b of bolts){
  ctx.globalAlpha=1-(clock-b.t)/.2
  for(let [w,c] of [[14,b.col+'88'],[7,b.col],[3,'#ffffff']]){
   ctx.beginPath();ctx.moveTo(...b.a)
   for(let i=1;i<8;i++){let f=i/8;ctx.lineTo(b.a[0]+(b.b[0]-b.a[0])*f+(Math.random()-.5)*36,b.a[1]+(b.b[1]-b.a[1])*f+(Math.random()-.5)*36)}
   ctx.lineTo(...b.b);fill(null,c,w)
  }
  ctx.globalAlpha=1
 }
 ctx.globalCompositeOperation=maps[mapId].style==='swamp'?'lighter':'source-over'
 for(let p of parts){let a=Math.max(0,1-(clock-p.t)/p.life);ctx.globalAlpha=a;oval(p.x,p.y,p.s*a+1,p.s*a+1,p.col)}
 ctx.restore()
}
// 螢幕空間：連殺、閃光
function drawFXScreen(t){
 if(streak>=5&&streakT>clock){
  let k=Math.min(streak,60),col=streak>=50?'#ff6a3d':streak>=25?'#ffb03a':'#ffe27a'
  ctx.globalAlpha=Math.min(1,(streakT-clock)*1.5)
  txt('連殺 ×'+streak,VW/2,(touchUI?250:170)+(mapId===DG_ID&&dg?(touchUI?110:110):0),34+k*.45,col,'center','#5a2140',7)
  box(VW/2-100,(touchUI?278:198)+k*.2,200*(streakT-clock)/3,5,2,col)
  ctx.globalAlpha=1
 }
 if(flashA>0){ctx.globalAlpha=flashA;box(0,0,VW,900,0,flashC);ctx.globalAlpha=1}
}

// ---------- 地圖氛圍 ----------
let lamps=[]
function mushroom(x0,y0,s,hue){
 box(x0-s*.25,y0-s*1.1,s*.5,s*1.1,s*.2,'#d8f0e6','#2a4a44',1.5)
 ctx.beginPath();ctx.ellipse(x0,y0-s*1.1,s,s*.62,0,pi,0);ctx.closePath();fill(hue,'#173a3a',2)
 for(let i=0;i<3;i++)oval(x0+(i-1)*s*.45,y0-s*1.35+Math.abs(i-1)*s*.15,s*.13,s*.1,'#ffffffcc')
 lamps.push([x0,y0-s,s,hue])
}
function crystal(x0,y0,s,hue){
 ctx.beginPath();ctx.moveTo(x0,y0-s*2.2);ctx.lineTo(x0+s*.6,y0-s*.6);ctx.lineTo(x0,y0);ctx.lineTo(x0-s*.6,y0-s*.6);ctx.closePath();fill(hue,'#2a1650',1.5)
 ctx.beginPath();ctx.moveTo(x0,y0-s*2.2);ctx.lineTo(x0+s*.6,y0-s*.6);ctx.lineTo(x0,y0-s*.9);ctx.closePath();fill('#ffffff55')
 lamps.push([x0,y0-s,s*1.1,hue])
}
function drawAmbient(t){
 let M=maps[mapId]
 if(worldAmbient(t))return
 if(M.style==='rift'){
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let i=0;i<70;i++){let a=(i*389)%VW,b=(i*211)%640,p=.5+.5*Math.sin(t*2+i*1.3);oval(a,b,1.6*p+.5,1.6*p+.5,'#f1e4ffcc')}
  ctx.translate(VW/2,330);ctx.rotate(t*.08);ctx.globalAlpha=.16
  for(let r of [250,205,160]){oval(0,0,r,r,null,0,'#c9a0ff',2)}
  for(let i=0;i<12;i++){ctx.save();ctx.rotate(i*pi/6);diamond(0,-228,9,null,'#e2ccff');ctx.restore()}
  ctx.rotate(-t*.2);for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*pi/3);ctx.beginPath();ctx.moveTo(0,-160);ctx.lineTo(138,80);ctx.lineTo(-138,80);ctx.closePath();fill(null,'#c9a0ff',1.5);ctx.restore()}
  ctx.restore();ctx.globalAlpha=1
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let [lx,ly,s,c] of lamps)glow(lx,ly,s*3*(.8+.2*Math.sin(t*2.5+lx)),c+'66')
  for(let i=0;i<24;i++){let a=(i*263+t*(20+i%4*8))%VW,b=900-((i*151+t*(30+i%3*10))%900);glow(a,b,8,'#d9b4ffaa')}
  ctx.restore()
  let v=ctx.createRadialGradient(VW/2,450,360,VW/2,450,VW*.62);v.addColorStop(0,'#10062000');v.addColorStop(1,'#0a0418bb');box(0,0,VW,900,0,v)
  return
 }
 if(M.style==='rock'){
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let i=0;i<40;i++){let a=(i*263+Math.sin(t*.8+i)*40)%VW,b=900-((i*151+t*(40+i%5*12))%900);oval(a,b,2,2,'#ffb050cc');glow(a,b,8,'#ff8a3a66')}
  ctx.restore();let v=ctx.createRadialGradient(VW/2,450,420,VW/2,450,VW*.62);v.addColorStop(0,'#3a140000');v.addColorStop(1,'#2a0a00aa');box(0,0,VW,900,0,v);return
 }
 if(M.style==='arcane'){
  ctx.save();ctx.translate(-viewOffset,0);ctx.globalCompositeOperation='lighter'
  for(let [lx,ly,s,c] of lamps){if(lx<viewOffset-100||lx>viewOffset+VW+100)continue;glow(lx,ly,s*3*(.8+.2*Math.sin(t*2+lx)),c+'55')}
  ctx.restore();ctx.save();ctx.globalCompositeOperation='lighter'
  for(let i=0;i<50;i++){let a=(i*263+t*(10+i%5*5)+Math.sin(t+i)*40)%VW,b=(i*151+Math.sin(t*.6+i*2)*50+t*4)%820+20,p=.5+.5*Math.sin(t*2.5+i*1.3);glow(a,b,10*p+3,['#9ef0ffcc','#c8a0ffcc','#9affc8cc'][i%3])}
  ctx.restore();let v=ctx.createRadialGradient(VW/2,450,400,VW/2,450,VW*.62);v.addColorStop(0,'#06081a00');v.addColorStop(1,'#06081a99');box(0,0,VW,900,0,v);return
 }
 if(M.style==='street'){
  ctx.save();ctx.globalAlpha=.35;ctx.strokeStyle='#a8b8ff';ctx.lineWidth=1.4;ctx.beginPath()
  for(let i=0;i<110;i++){let a=(i*197+t*260)%(VW+100)-50,b=(i*311+t*1300)%960-40;ctx.moveTo(a,b);ctx.lineTo(a-6,b+26)}
  ctx.stroke();ctx.restore()
  let v=ctx.createRadialGradient(VW/2,450,380,VW/2,450,VW*.62);v.addColorStop(0,'#0a061400');v.addColorStop(1,'#0a0614bb');box(0,0,VW,900,0,v);return
 }
 if(M.style==='swamp'){
  ctx.save();ctx.translate(-viewOffset,0);ctx.globalCompositeOperation='lighter'
  for(let [lx,ly,s,c] of lamps){if(lx<viewOffset-100||lx>viewOffset+VW+100)continue;glow(lx,ly,s*3.2*(.8+.2*Math.sin(t*2+lx)),c+'55')}
  ctx.restore()
  for(let i=0;i<4;i++){
   let fx=((i*530+t*(18+i*6))%2400)-400,fy=560+i*38+Math.sin(t*.4+i)*12
   ctx.globalAlpha=.16;oval(fx,fy,520,46,'#cfefff');oval(fx+300,fy-20,360,30,'#e8fbff');ctx.globalAlpha=1
  }
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let i=0;i<36;i++){
   let a=(i*263+t*(14+i%5*4)+Math.sin(t+i)*30)%VW,b=(i*151+Math.sin(t*.7+i*2)*60+t*6)%760+40,p=.5+.5*Math.sin(t*3+i*1.7)
   glow(a,b,14*p+4,'#c8ff8acc');oval(a,b,2.2,2.2,'#f8ffe0')
  }
  ctx.restore()
  let v=ctx.createRadialGradient(VW/2,450,380,VW/2,450,VW*.62);v.addColorStop(0,'#0a142000');v.addColorStop(1,'#050a14aa')
  box(0,0,VW,900,0,v)
 }else{
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let i=0;i<3;i++){
   let a=1050+i*210+Math.sin(t*.3+i)*30
   ctx.globalAlpha=.07+.03*Math.sin(t*.8+i)
   ctx.beginPath();ctx.moveTo(a,-20);ctx.lineTo(a+90,-20);ctx.lineTo(a-380,900);ctx.lineTo(a-560,900);ctx.closePath();fill('#fff6c8')
  }
  ctx.restore();ctx.globalAlpha=1
  for(let i=0;i<30;i++){
   let a=(i*271+t*(26+i%4*6))%(VW+100)-50,b=(i*127+t*(22+i%3*8))%820,r=t*2+i
   ctx.save();ctx.translate(a+Math.sin(t+i)*20,b);ctx.rotate(r)
   oval(0,0,7,3.5,i%3?'#ffd6e4':'#fffaf0');ctx.restore()
  }
 }
}
