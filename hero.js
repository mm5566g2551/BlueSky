// 2D Q 版角色（楓之谷／RO 風格）：大頭、描邊、大眼睛，全部用畫布即時繪製。
// 主角、NPC、怪物共用同一套描邊與配色規則。
const OL='#2e1c2c'
function rr(x0,y0,w,h,r,c,s=OL,lw=2.4){ctx.beginPath();ctx.roundRect(x0,y0,w,h,r);fill(c,s,lw)}
function ov(x0,y0,w,h,c,a=0,s=OL,lw=2.4){ctx.beginPath();ctx.ellipse(x0,y0,w,h,a,0,pi*2);fill(c,s,lw)}
function shade(c,k){let n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return '#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}

// 武器：在手的座標系內，沿著 +y（手臂方向）畫
function weaponArt(w,col){
 if(w==='sword'){rr(-4,6,8,14,3,'#6b4426');rr(-12,18,24,6,3,col);ctx.beginPath();ctx.moveTo(-5,24);ctx.lineTo(5,24);ctx.lineTo(3,72);ctx.lineTo(0,80);ctx.lineTo(-3,72);ctx.closePath();fill('#eef4ff',OL,2.2);rr(-1,28,2,40,1,'#b8c8e0',null)}
 else if(w==='staff'){rr(-3,-6,6,72,3,'#8a5a32');ov(0,72,10,10,col,0,OL,2.2);ov(-3,69,3.5,3.5,'#ffffffcc',0,null)}
 else if(w==='bow'){ctx.beginPath();ctx.moveTo(-6,-26);ctx.quadraticCurveTo(26,10,-6,46);fill(null,OL,7);ctx.beginPath();ctx.moveTo(-6,-26);ctx.quadraticCurveTo(26,10,-6,46);fill(null,col,4);ctx.beginPath();ctx.moveTo(-6,-26);ctx.lineTo(-6,46);fill(null,'#f3e9cf',1.4)}
 else if(w==='claw'){rr(-6,4,12,12,4,col);for(let i of [-4,0,4]){ctx.beginPath();ctx.moveTo(i-2,14);ctx.lineTo(i+2,14);ctx.lineTo(i,34);ctx.closePath();fill('#eef4ff',OL,1.6)}}
 else{rr(-3,6,6,10,3,'#6b4426');ctx.beginPath();ctx.moveTo(-4,16);ctx.lineTo(4,16);ctx.lineTo(0,44);ctx.closePath();fill('#eef4ff',OL,2)}
}
// 帽子：依稀有度變化顏色
function hatArt(it){
 let c=['#8a6a4a','#4a7ad0','#d8a830','#e07030','#b07a3a'][it.r],t=Math.min(3,Math.floor(it.ilvl/3))
 if(t<2){ctx.beginPath();ctx.ellipse(0,-98,33,22,0,pi,0);ctx.closePath();fill(c,OL,2.4);rr(-34,-100,68,8,4,shade(c,-.25));ov(0,-122,6,6,shade(c,.4))}
 else{ctx.beginPath();ctx.moveTo(-36,-96);ctx.quadraticCurveTo(-30,-130,0,-134);ctx.quadraticCurveTo(30,-130,36,-96);ctx.closePath();fill(c,OL,2.4);rr(-38,-100,76,9,4,shade(c,-.25));ctx.beginPath();ctx.moveTo(14,-128);ctx.quadraticCurveTo(40,-150,30,-112);fill('#fff4d0',OL,2)}
}
// 通用 Q 版人物。o: {girl, look:{top,trim,pants,cape,weapon}, hair, hat, wcol, a:{walk,cycle,air,armF,armB,lean,climb,bob,cast}}
function drawChibi(o){
 let L=o.look,a=o.a,hair=o.hair||(o.girl?'#3a2c5a':'#f0c878'),skin='#ffdcc0',cyc=a.cycle||0
 let lw=a.walk||0,legF=a.climb?Math.sin(cyc)*.5:a.air?-.7:Math.sin(cyc)*.65*lw,legB=a.climb?-Math.sin(cyc)*.5:a.air?.45:-Math.sin(cyc)*.65*lw
 ctx.save();ctx.translate(0,a.bob||0)
 // 披風
 ctx.save();ctx.translate(-4,-56);ctx.rotate(.15+.35*(lw+(a.air?.6:0))+Math.sin(cyc*.5)*.05)
 ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(6,0);ctx.quadraticCurveTo(4,26,-6,38);ctx.quadraticCurveTo(-20,30,-14,4);ctx.closePath();fill(L.cape,OL,2.2);ctx.restore()
 // 後手
 ctx.save();ctx.translate(-8,-54);ctx.rotate(a.armB);rr(-5,0,10,22,5,shade(L.top,-.2));ov(0,24,5.5,5.5,skin);ctx.restore()
 // 長髮（女）
 if(o.girl){ctx.save();ctx.translate(-14,-92);ctx.rotate(.1*lw+Math.sin(cyc*.5)*.05+(a.air?.2:0));ctx.beginPath();ctx.moveTo(-8,-8);ctx.quadraticCurveTo(-30,20,-20,52);ctx.quadraticCurveTo(-4,58,6,40);ctx.quadraticCurveTo(12,10,8,-6);ctx.closePath();fill(hair,OL,2.4);ctx.restore()}
 // 腿
 for(let [sx,ang,back] of [[-6,legB,1],[6,legF,0]]){
  ctx.save();ctx.translate(sx,-30);ctx.rotate(ang);rr(-6,0,12,22,5,back?shade(L.pants,-.2):L.pants);ov(3,24,10,6,back?'#4a2e26':'#5a3a2e');ctx.restore()
 }
 // 身體
 ctx.save();ctx.rotate(a.lean||0)
 rr(-15,-60,30,32,10,L.top);rr(-15,-36,30,6,3,shade(L.top,-.35),OL,1.8);rr(-3,-36,6,6,2,L.trim,OL,1.2)
 ctx.beginPath();ctx.moveTo(-10,-60);ctx.lineTo(0,-48);ctx.lineTo(10,-60);fill(null,L.trim,3)
 if(o.robe)rr(-17,-44,34,40,12,L.top)
 // 頭
 let hx=2,hy=-88
 ov(hx,hy,31,29,skin)
 ov(hx-27,hy+4,6,8,skin,0,OL,2)
 // 臉
 for(let ex of [8,24]){ov(hx+ex-10,hy+2,4.6,7.2,'#2a1a30',0,null);ov(hx+ex-11.5,hy-1.5,1.8,2.4,'#fff',0,null);ov(hx+ex-9,hy+5,1,1.2,'#fff',0,null)}
 ctx.beginPath();ctx.moveTo(hx-4,hy-9);ctx.lineTo(hx+3,hy-10);ctx.moveTo(hx+11,hy-10);ctx.lineTo(hx+18,hy-9);fill(null,shade(hair,-.4),2)
 ov(hx-8,hy+12,5,2.6,'#ff9aa088',0,null);ov(hx+20,hy+12,4,2.4,'#ff9aa088',0,null)
 ctx.beginPath();ctx.moveTo(hx+4,hy+15);ctx.quadraticCurveTo(hx+7,hy+18,hx+10,hy+15);fill(null,'#8a3a3a',1.8)
 // 頭髮
 ctx.beginPath();ctx.ellipse(hx-2,hy-8,33,25,0,pi*.98,pi*2.02);fill(hair,OL,2.4)
 if(o.girl){
  ctx.beginPath();ctx.moveTo(hx-26,hy-14);ctx.quadraticCurveTo(hx-2,hy-30,hx+30,hy-10);ctx.lineTo(hx+22,hy-4);ctx.lineTo(hx+14,hy-12);ctx.lineTo(hx+6,hy-3);ctx.lineTo(hx-2,hy-12);ctx.lineTo(hx-12,hy-2);ctx.lineTo(hx-20,hy-10);ctx.lineTo(hx-30,hy+10);ctx.closePath();fill(hair,OL,2.2)
  ov(hx-20,hy-26,8,6,L.trim,.4);ov(hx-12,hy-28,8,6,L.trim,-.4);ov(hx-16,hy-27,3,3,shade(L.trim,-.3))
 }else{
  ctx.beginPath();ctx.moveTo(hx-30,hy-6);ctx.lineTo(hx-34,hy-26);ctx.lineTo(hx-18,hy-22);ctx.lineTo(hx-20,hy-40);ctx.lineTo(hx-2,hy-30);ctx.lineTo(hx+8,hy-42);ctx.lineTo(hx+14,hy-28);ctx.lineTo(hx+34,hy-30);ctx.lineTo(hx+28,hy-14)
  ctx.lineTo(hx+32,hy-2);ctx.lineTo(hx+20,hy-6);ctx.lineTo(hx+14,hy+2);ctx.lineTo(hx+8,hy-8);ctx.lineTo(hx,hy);ctx.lineTo(hx-6,hy-10);ctx.lineTo(hx-16,hy-2);ctx.lineTo(hx-22,hy-8);ctx.closePath();fill(hair,OL,2.4)
  ctx.beginPath();ctx.moveTo(hx-8,hy-30);ctx.lineTo(hx+2,hy-36);fill(null,shade(hair,.45),3)
 }
 if(o.hat){ctx.save();ctx.translate(hx,0);hatArt(o.hat);ctx.restore()}
 ctx.restore()
 // 前手 + 武器
 ctx.save();ctx.translate(8,-54);ctx.rotate(a.armF);rr(-5,0,10,22,5,L.top);ov(0,24,6,6,skin)
 if(a.cast){ctx.save();ctx.globalCompositeOperation='lighter';glow(0,30,28,(o.wcol||'#c8a4ff')+'cc');ctx.restore()}
 if(L.weapon){ctx.translate(0,24);ctx.rotate(L.weapon==='bow'?-pi/2:0);weaponArt(L.weapon,o.wcol||L.trim)}
 ctx.restore()
 ctx.restore()
}
// 手臂角度：向下為 0，往前揮為正方向增加（2.6 = 舉在後上方，4.7 = 正前方）
function heroAnim(t){
 let a={walk:0,cycle:0,air:0,armF:-.25,armB:.25,lean:0,bob:0,climb:0,cast:0}
 let m=motion,u=m?Math.min(1,(clock-m.start)/m.len):1,run=dx&&!jumps&&!climb?1:0
 a.walk=run;a.cycle=stride;a.air=jumps&&!climb?1:0;a.bob=run?-Math.abs(Math.sin(stride))*3:Math.sin(t*3.6)*1.2
 if(!run&&!a.air){a.armF=-.25+Math.sin(t*3.6)*.04;a.armB=.25}
 if(run){a.armF=-Math.sin(stride)*.6;a.armB=Math.sin(stride)*.6}
 if(a.air){a.armF=-.9;a.armB=.9}
 if(climb){a.climb=1;a.cycle=y*.08;a.armF=pi+Math.sin(y*.08)*.4;a.armB=pi-Math.sin(y*.08)*.4;a.bob=0}
 if(m&&u<1){
  if(m.kind>=5){a.cast=1;a.armF=mix(-.3,4.2,ease(u/.3));a.lean=.08}
  else{
   let k=m.kind,from=k===1?5.3:2.5,to=k===1?2.9:k===2?4.7:5.5
   a.armF=u<.18?mix(-.25,from,ease(u/.18)):u<.55?mix(from,to,ease((u-.18)/.37)):mix(to,6.03,ease((u-.55)/.45))
   a.lean=.14*pulse(u,.3,.5);a.armB=-.5
   if(u>.15&&u<.6){let len=JOBS[job].style.weapon==='sword'?100:JOBS[job].style.weapon==='staff'?96:70,ang=a.armF,sx=x+dir*8,sy=y-54
    let tx=sx+dir*(-Math.sin(ang))*len,ty=sy+Math.cos(ang)*len
    if(!trail.length||Math.hypot(tx-trail.at(-1).x,ty-trail.at(-1).y)>1)trail.push({x:tx,y:ty,t})}
  }
 }
 return a
}
function drawHero(t){
 ctx.save();ctx.translate(x,y)
 if(dash>0){let ph=1-dash/.27;ctx.translate(0,-50-Math.sin(pi*ph)*24);ctx.rotate(dir*2*pi*ease(ph));ctx.translate(0,50)}
 ctx.scale(dir,1)
 if(inv>0&&inv<.65&&Math.floor(t*20)%2)ctx.globalAlpha=.5
 let it=gear.weapon,wc=it?['#c8c8d8','#6fb2ff','#ffd84a','#ff9a3c','#e0a35a'][it.r]:null
 drawChibi({girl:pick===1,look:JOBS[job].style,hat:gear.hat,wcol:wc,a:heroAnim(t)})
 ctx.restore()
}
// NPC 也用同一個畫法
function drawNPCBody(n,X,t){
 ctx.save();ctx.translate(X,688);ctx.scale(x<X?-1:1,1)
 drawChibi({girl:true,hair:n.hair,robe:true,look:{top:n.robe,trim:'#f6e7c4',pants:shade(n.robe,-.3),cape:shade(n.robe,-.35),weapon:'staff'},wcol:'#9ef0ff',a:{walk:0,cycle:0,air:0,armF:-.15,armB:.3,lean:0,bob:Math.sin(t*2.4)*1.5}})
 ctx.restore()
}

// ---------- 怪物 ----------
function eyes(ex,ey,sx=20){for(let i of [0,1]){ov(ex+i*sx,ey,4.6,7,'#2a1a30',0,null);ov(ex+i*sx-1.4,ey-2.6,1.7,2.2,'#fff',0,null)}}
function drawMob(m,t){
 let face=x<m.x?-1:1,bob=m.type==='slime'?0:Math.abs(Math.sin(t*3+m.home))*6,sq=1+.04*Math.sin(t*6+m.home)
 if(m.type==='wisp')bob=8+Math.sin(t*2.4+m.home)*8
 ctx.save();ctx.translate(m.x,m.y-bob);ctx.scale(face*m.r,m.r)
 if(m.type==='pear'){
  ctx.scale(1/sq,sq);let c=m.boss?'#9a4ad6':'#f58830'
  ov(-24,-8,14,9,'#81402a');ov(24,-8,14,9,'#81402a')
  ov(0,-45,50,44,c);ov(8,-36,38,28,'#ffdd93',0,null)
  ov(-44,-30,10,13,shade(c,.2),.5);ov(46,-34,10,13,shade(c,.2),-.5)
  rr(-3,-104,6,16,3,'#7e4e2a');ov(-16,-98,16,8,'#70ae13',-.6);ov(16,-101,16,8,'#a3d921',.6)
  eyes(0,-48);ov(-6,-36,6,3,'#ff8a7088',0,null);ov(30,-36,6,3,'#ff8a7088',0,null)
  ctx.beginPath();ctx.moveTo(6,-34);ctx.quadraticCurveTo(10,-30,14,-34);fill(null,'#5d3124',2)
 }else if(m.type==='wisp'){
  ov(8,-3,6,6,'#a9b4ff');ov(4,-14,11,10,'#8d9bff');ov(0,-30,20,18,'#6f7dff')
  ov(0,-62,36,38,'#5b6cff');ov(4,-58,26,26,'#bfe9ff',0,null)
  ctx.save();ctx.globalCompositeOperation='lighter';glow(0,-104,26,'#8affffaa');ctx.restore();ov(0,-104,8,14,'#8affff');ov(0,-100,4,7,'#fff',0,null)
  eyes(-8,-62,18);ov(-36,-52,8,5,'#9fdcff',.5);ov(38,-52,8,5,'#9fdcff',-.5)
 }else if(m.type==='slime'){
  let h=Math.max(0,Math.sin(m.hop||0)),st=1+.18*Math.cos((m.hop||0)*2)*(h>0?0:1)
  ctx.translate(0,-h*34);ctx.scale(st>1?st:1/(1+.1*h),st>1?1/st:1+.1*h)
  ov(0,-30,50,32,'#3f8f5a');ov(0,-34,42,24,'#7fd38a',0,null);ov(-18,-48,9,5,'#e8ffe8',0,null)
  rr(-2,-72,4,12,2,'#6a4a2a');ov(10,-74,10,4,'#9be06a',.5);ov(-8,-72,8,4,'#9be06a',-.5)
  eyes(-6,-34,22)
 }else{
  ov(-26,-14,22,18,'#585f53');ov(26,-14,22,18,'#585f53')
  ov(-66,-72,24,38,'#666f60',.3);ov(0,-70,58,56,'#5e6658');ov(66,-72,24,38,'#666f60',-.3)
  ov(-76,-36,22,18,'#7b8574');ov(76,-36,22,18,'#7b8574')
  ov(-22,-102,30,10,'#4f8a3a',.3,null);ov(20,-92,22,8,'#67a84a',-.4,null)
  ov(0,-128,34,30,'#7b8574');ov(-6,-152,22,8,'#4f8a3a',0,null)
  ctx.save();ctx.globalCompositeOperation='lighter';glow(0,-80,30,'#7dfff0aa');for(let ex of [-2,18])glow(ex,-130,12,'#7dfff0ff');ctx.restore()
  ov(0,-80,10,10,'#7dfff0');for(let ex of [-2,18])ov(ex,-130,5,3.5,'#e8fffc',0,null)
 }
 ctx.restore()
}

// ---------- 角色選擇畫面 ----------
function drawPortrait(t){
 let a={walk:0,cycle:0,air:0,armF:-.2+Math.sin(t*2)*.05,armB:.25,lean:0,bob:Math.sin(t*2.4)*2}
 for(let i=0;i<2;i++){
  let X=i?1155:445
  ctx.save();ctx.globalCompositeOperation='lighter';glow(X,720,230,i===pick?'#ffd86a44':'#7fd4ff22');ctx.restore()
  ov(X,760,200,26,'#1a2540','#d8b46a',2)
  ctx.save();ctx.translate(X,752);ctx.scale(i?-2.6:2.6,2.6)
  drawChibi({girl:i===1,look:JOBS[job].style,hat:gear.hat,a})
  ctx.restore()
 }
}
