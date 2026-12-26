// BlueSky 特效與割草技能：粒子、刀刃風暴、連鎖閃電、隕石雨、連殺、地圖氛圍
// 在 rpg.js 之後、game.js 之前載入；執行時才用到 game.js 的變數。

// ---------- 粒子 ----------
let parts=[],flashA=0,flashC='#fff'
function burst(px,py,n,col,sp=320,life=.55,size=5,grav=500){
 for(let i=0;i<n;i++){
  let a=Math.random()*6.283,v=sp*(.3+Math.random()*.7)
  parts.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,t:clock,life:life*(.6+Math.random()*.6),s:size*(.5+Math.random()),col,grav})
 }
 if(parts.length>900)parts.splice(0,parts.length-900)
}
function flash(c,a){flashC=c;flashA=Math.max(flashA,a)}

// ---------- 刀刃風暴：環繞飛刃，碰到就砍 ----------
let blades=[]
function castVortex(q){
 let n=links.includes(0)?5:3
 for(let i=0;i<n;i++)blades.push({until:clock+5,a:Math.random()*6.283,p:q.power,g:links.slice(),col:q.col,r:q.aoe,hit:new Map})
 blades=blades.slice(-12);sfx('vortex')
}
// ---------- 連鎖閃電：瞬間在敵人之間彈跳 ----------
let bolts=[]
function castArc(q){
 let n=5+(links.includes(3)?3:0)+(links.includes(0)?2:0),seen=new Set,fx=x+dir*30,fy=y-55
 let cur=nearest(x,y-52,seen,650*q.aoe,dir)||nearest(x,y-52,seen,650*q.aoe)
 if(!cur){bolts.push({a:[fx,fy],b:[fx+dir*420,fy+Math.random()*60-30],t:clock,col:q.col})}
 while(cur&&n-->0){
  seen.add(cur);let tx=cur.x,ty=cur.y-cur.mid*cur.r
  bolts.push({a:[fx,fy],b:[tx,ty],t:clock,col:q.col})
  hit(cur,{p:q.power,k:8,g:links.slice(),color:q.col},1);burst(tx,ty,12,q.col,380,.35,4,200)
  fx=tx;fy=ty;cur=nearest(fx,fy,seen,380*q.aoe)
 }
 flash('#bfefff',.12);sfx('zap')
}
// ---------- 隕石雨：前方降下多顆隕石 ----------
let meteors=[]
function castMeteor(q){
 let n=5+(links.includes(0)?3:0),cx=x+dir*320
 for(let i=0;i<n;i++){
  let tx=cx+(Math.random()*2-1)*220*q.aoe
  meteors.push({sx:tx-dir*220,sy:-80,x:tx,y,t0:clock+i*.13,dur:.42,p:q.power,g:links.slice(),r:125*q.aoe,col:q.col,done:false})
 }
}

// ---------- 連殺 ----------
let streak=0,streakT=0
const kindCol={pear:'#ffb04a',wisp:'#8fa0ff',slime:'#7fe08a',golem:'#9aa88a'}
function onKill(m){
 burst(m.x,m.y-m.mid*m.r,m.boss?70:m.elite?40:18,kindCol[m.type],m.boss?520:360,.7,6)
 burst(m.x,m.y-m.mid*m.r,8,'#ffffff',240,.4,4)
 rings.push({x:m.x,y:m.y-m.mid*m.r,t:clock,r:m.boss?260:110,c:kindCol[m.type]})
 streak=clock<streakT?streak+1:1;streakT=clock+3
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
   if(Math.hypot(m.x-bx,m.y-m.mid*m.r-by)<42*m.r+20){b.hit.set(m,clock+.35);hit(m,{p:b.p,k:7,g:b.g,color:b.col},1);burst(bx,by,6,b.col,260,.3,3,100)}
  }
 })
 bolts=bolts.filter(b=>clock-b.t<.2)
 for(let mt of meteors){
  if(mt.done||clock<mt.t0+mt.dur)continue
  mt.done=true
  for(let m of mobs)if(m.h>0&&m.wait<=clock&&Math.hypot(m.x-mt.x,m.y-m.mid*m.r-(mt.y-30))<mt.r+30*m.r)hit(m,{p:mt.p,k:9,g:mt.g,color:mt.col},1)
  rings.push({x:mt.x,y:mt.y-20,t:clock,r:mt.r,c:mt.col})
  burst(mt.x,mt.y-10,34,mt.col,520,.7,7,700);burst(mt.x,mt.y-10,14,'#fff3c0',300,.45,5,300)
  shake=Math.max(shake,13);flash('#ffb070',.16);sfx('boom')
 }
 meteors=meteors.filter(mt=>clock<mt.t0+mt.dur+1.2)
}

// ---------- 繪製（世界座標，在 game.js 的 translate 之內） ----------
function drawFX(t){
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(let mt of meteors){
  let u=(clock-mt.t0)/mt.dur
  if(u<0)continue
  if(u<1){
   let px=mt.sx+(mt.x-mt.sx)*u,py=mt.sy+(mt.y-30-mt.sy)*u*u
   glow(px,py,70,mt.col+'cc');oval(px,py,20,20,'#fff2c8')
   ctx.globalAlpha=.6;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-(mt.x-mt.sx)*.25,py-(mt.y-mt.sy)*.25);fill(null,mt.col,16);ctx.globalAlpha=1
   oval(mt.x,mt.y,mt.r*.6*u,8*u,mt.col+'55')
  }else{ctx.globalAlpha=Math.max(0,1-(u-1)*mt.dur/1.2);glow(mt.x,mt.y-10,mt.r*.9,'#ff7a3a88');ctx.globalAlpha=1}
 }
 ctx.globalCompositeOperation='source-over'
 for(let b of blades){
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(t*24)
  ctx.globalCompositeOperation='lighter';glow(0,0,44,b.col+'cc');ctx.globalCompositeOperation='source-over'
  for(let s of [1,-1]){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(18*s,-26,42*s,-6);ctx.quadraticCurveTo(16*s,-8,0,0);fill(b.col,'#ffffff',2.5)}
  oval(0,0,6,6,'#ffffff',0,b.col,2)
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
 for(let p of parts){let a=1-(clock-p.t)/p.life;ctx.globalAlpha=a;oval(p.x,p.y,p.s*a+1,p.s*a+1,p.col)}
 ctx.restore()
}
// 螢幕空間：連殺、閃光
function drawFXScreen(t){
 if(streak>=5&&streakT>clock){
  let k=Math.min(streak,60),col=streak>=50?'#ff6a3d':streak>=25?'#ffb03a':'#ffe27a'
  ctx.globalAlpha=Math.min(1,(streakT-clock)*1.5)
  txt('連殺 ×'+streak,800,150,34+k*.45,col,'center','#5a2140',7)
  box(700,178+k*.2,200*(streakT-clock)/3,5,2,col)
  ctx.globalAlpha=1
 }
 if(flashA>0){ctx.globalAlpha=flashA;box(0,0,1600,900,0,flashC);ctx.globalAlpha=1}
}

// ---------- 地圖氛圍 ----------
let lamps=[]
function mushroom(x0,y0,s,hue){
 box(x0-s*.25,y0-s*1.1,s*.5,s*1.1,s*.2,'#d8f0e6','#2a4a44',1.5)
 ctx.beginPath();ctx.ellipse(x0,y0-s*1.1,s,s*.62,0,pi,0);ctx.closePath();fill(hue,'#173a3a',2)
 for(let i=0;i<3;i++)oval(x0+(i-1)*s*.45,y0-s*1.35+Math.abs(i-1)*s*.15,s*.13,s*.1,'#ffffffcc')
 lamps.push([x0,y0-s,s,hue])
}
function drawAmbient(t){
 let M=maps[mapId]
 if(M.style==='swamp'){
  ctx.save();ctx.translate(-viewOffset,0);ctx.globalCompositeOperation='lighter'
  for(let [lx,ly,s,c] of lamps){if(lx<viewOffset-100||lx>viewOffset+1700)continue;glow(lx,ly,s*3.2*(.8+.2*Math.sin(t*2+lx)),c+'55')}
  ctx.restore()
  for(let i=0;i<4;i++){
   let fx=((i*530+t*(18+i*6))%2400)-400,fy=560+i*38+Math.sin(t*.4+i)*12
   ctx.globalAlpha=.16;oval(fx,fy,520,46,'#cfefff');oval(fx+300,fy-20,360,30,'#e8fbff');ctx.globalAlpha=1
  }
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let i=0;i<36;i++){
   let a=(i*263+t*(14+i%5*4)+Math.sin(t+i)*30)%1600,b=(i*151+Math.sin(t*.7+i*2)*60+t*6)%760+40,p=.5+.5*Math.sin(t*3+i*1.7)
   glow(a,b,14*p+4,'#c8ff8acc');oval(a,b,2.2,2.2,'#f8ffe0')
  }
  ctx.restore()
  let v=ctx.createRadialGradient(800,450,380,800,450,980);v.addColorStop(0,'#0a142000');v.addColorStop(1,'#050a14aa')
  box(0,0,1600,900,0,v)
 }else{
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let i=0;i<3;i++){
   let a=1050+i*210+Math.sin(t*.3+i)*30
   ctx.globalAlpha=.07+.03*Math.sin(t*.8+i)
   ctx.beginPath();ctx.moveTo(a,-20);ctx.lineTo(a+90,-20);ctx.lineTo(a-380,900);ctx.lineTo(a-560,900);ctx.closePath();fill('#fff6c8')
  }
  ctx.restore();ctx.globalAlpha=1
  for(let i=0;i<30;i++){
   let a=(i*271+t*(26+i%4*6))%1700-50,b=(i*127+t*(22+i%3*8))%820,r=t*2+i
   ctx.save();ctx.translate(a+Math.sin(t+i)*20,b);ctx.rotate(r)
   oval(0,0,7,3.5,i%3?'#ffd6e4':'#fffaf0');ctx.restore()
  }
 }
}
