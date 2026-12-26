// BlueSky 介面設計系統：「天空秘境」
// 深靛玻璃面板、金色細框與切角、襯線標題字。畫布 HUD 與 HTML 視窗共用同一組顏色。
const UI={
 glass:'#0d1426',glass2:'#18233d',edge:'#d8b46a',edge2:'#8c6a2e',ink:'#f3e9cf',mute:'#9fb0c8',sky:'#7fd4ff',hp:'#ff5468',hp2:'#b8203a',exp:'#ffd86a',
 serif:'"Noto Serif TC","Songti TC",serif',sans:'"Noto Sans TC","Noto Sans CJK TC",sans-serif'}

// 切角面板路徑
function cut(x0,y0,w,h,c){
 ctx.beginPath();ctx.moveTo(x0+c,y0);ctx.lineTo(x0+w-c,y0);ctx.lineTo(x0+w,y0+c);ctx.lineTo(x0+w,y0+h-c);ctx.lineTo(x0+w-c,y0+h);ctx.lineTo(x0+c,y0+h);ctx.lineTo(x0,y0+h-c);ctx.lineTo(x0,y0+c);ctx.closePath()
}
function hudPanel(x0,y0,w,h,c=12,alpha='e8'){
 cut(x0,y0,w,h,c);let g=ctx.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,UI.glass2+alpha);g.addColorStop(1,UI.glass+alpha);ctx.fillStyle=g;ctx.fill()
 ctx.lineWidth=1.6;ctx.strokeStyle=UI.edge+'cc';ctx.stroke()
 cut(x0+4,y0+4,w-8,h-8,c-3);ctx.lineWidth=1;ctx.strokeStyle='#ffffff14';ctx.stroke()
 for(let [a,b] of [[x0+w/2,y0],[x0+w/2,y0+h]]){ctx.save();ctx.translate(a,b);ctx.rotate(pi/4);ctx.fillStyle=UI.edge;ctx.fillRect(-3.5,-3.5,7,7);ctx.restore()}
}
function hudBar(x0,y0,w,h,v,c1,c2){
 cut(x0,y0,w,h,h/2);ctx.fillStyle='#060a14cc';ctx.fill()
 v=Math.max(0,Math.min(1,v));if(v>0){cut(x0+1,y0+1,Math.max(h,(w-2)*v),h-2,(h-2)/2);let g=ctx.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fill()
  ctx.fillStyle='#ffffff40';ctx.fillRect(x0+h/2,y0+2,Math.max(0,(w-2)*v-h),Math.max(1,h*.22))}
 cut(x0,y0,w,h,h/2);ctx.lineWidth=1;ctx.strokeStyle=UI.edge+'88';ctx.stroke()
}
function ttl(s,x0,y0,n,c=UI.ink,align='left'){ctx.font='900 '+n+'px '+UI.serif;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='#0a0f1c';ctx.strokeText(s,x0,y0);ctx.fillStyle=c;ctx.fillText(s,x0,y0)}
function lbl(s,x0,y0,n,c=UI.mute,align='left',wgt=700){ctx.font=wgt+' '+n+'px '+UI.sans;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(s,x0,y0)}
function diamond(x0,y0,r,c,s=UI.edge){ctx.beginPath();ctx.moveTo(x0,y0-r);ctx.lineTo(x0+r,y0);ctx.lineTo(x0,y0+r);ctx.lineTo(x0-r,y0);ctx.closePath();fill(c,s,2)}

// ---------- 下一步目標：永遠顯示離完成最近的 3 件事 ----------
let bestStreak=0
function goals(){
 let g=[['升到 Lv.'+(level+1),xp/needXp(),UI.exp]]
 if(gemLv[active]<20)g.push([skills[active][0]+' → Lv.'+(gemLv[active]+1),gemXp[active]/(gemLv[active]*60),'#b9a4ff'])
 let eq=SLOTS.map(s=>gear[s[0]]).filter(it=>it&&it.up<10).sort((a,b)=>upCost(a)-upCost(b))[0]
 if(eq)g.push(['強化 '+eq.name+' +'+(eq.up+1),Math.min(1,coins/upCost(eq)),'#ffb04a'])
 if(streak>0&&streakT>clock)g.push(['刷新連殺紀錄 '+bestStreak,Math.min(1,streak/Math.max(10,bestStreak)),'#ff8a5a'])
 g.push(['時光裂隙 第 '+(riftBest+1)+' 層',Math.min(.95,riftBest?.3+.6*Math.min(1,level/(riftBest*3+3)):level/4),'#c9a0ff'])
 g.sort((a,b)=>b[1]-a[1])
 let nj=nextJobs().map(k=>JOBS[k].lv)[0]
 if(nj&&level<nj)g.push([(JOBS[job].tier?'二':'一')+'轉：Lv.'+nj,level/nj,'#ffe27a'])
 g.sort((a,b)=>b[1]-a[1])
 if(freePts())g.unshift(['分配天賦點 ×'+freePts()+'（P）',1,UI.sky])
 if(canAdvance())g.unshift(['可以轉職了！（J）',1,'#ffe27a'])
 return g.slice(0,3)
}

// ---------- 遊玩時間提醒（每滿 1 小時一次，不打斷遊戲） ----------
const sessionStart=performance.now();let playHour=1,toast=null
function checkPlaytime(){
 let h=(performance.now()-sessionStart)/3.6e6
 if(h>=playHour){toast={text:'已經連續玩了 '+playHour+' 小時，起來喝口水、動一動吧',t:clock};playHour++}
}

// ---------- 整個 HUD ----------
function drawHUD(t){
 checkPlaytime()
 // 角色框
 hudPanel(22,20,376,112,14)
 ctx.save();ctx.translate(76,76);diamond(0,0,40,'#1d3a6a');diamond(0,0,31,null,UI.edge+'88');star(0,0,26,'#ffe799');star(0,0,13,'#fff');ctx.restore()
 ttl('Lv.'+level,128,46,24,UI.ink);lbl((pick?'女・':'男・')+JOBS[job].n,202,47,15,UI.mute);lbl('⇄',372,46,17,UI.edge,'right')
 hudBar(128,64,256,20,hp/maxHP(),UI.hp,UI.hp2);lbl(Math.ceil(hp)+' / '+maxHP(),256,74.5,13,'#fff','center',800)
 hudBar(128,90,256,9,Math.min(1,1-Math.max(0,recharge)),'#9fe8ff','#2a8fd0')
 hudBar(128,106,256,9,xp/needXp(),'#ffe9a0','#d89a2a');lbl('EXP '+Math.floor(xp*100/needXp())+'%',384,122,11,UI.mute,'right')
 // 金幣與通貨
 hudPanel(22,140,376,40,10)
 oval(46,160,10,10,'#ffb311',0,'#fff1b8',2);lbl(coins.toLocaleString(),62,161,17,UI.ink,'left',800)
 oval(196,160,8,8,'#c98a1e',0,'#ffcf5a',2);lbl('混沌 '+orbs.chaos,210,161,14,'#ffcf5a')
 oval(300,160,8,8,'#cfd8ea',0,'#fff',2);lbl('崇高 '+orbs.exalt,314,161,14,'#e8f0ff')
 // 小地圖
 let M=maps[mapId],S=246/width
 hudPanel(1288,20,290,132,14)
 ttl(M.name,1306,44,19,UI.ink);lbl(rift&&rift.state==='run'?'第 '+rift.tier+' 層':M.sub,1560,45,14,UI.mute,'right')
 ctx.save();cut(1304,60,258,80,6);ctx.fillStyle='#050912aa';ctx.fill();ctx.clip()
 for(let [l,r,h] of stages)box(1310+l*S,72+(h-200)*.13,(r-l)*S,4,2,'#e9dcc0aa')
 for(let m of mobs)if(m.h>0&&m.wait<=clock&&!m.dead)oval(1310+m.x*S,68+(m.y-200)*.13,m.boss?5:m.elite?3.5:2.5,m.boss?5:m.elite?3.5:2.5,m.boss?'#d67bff':m.elite?'#ffd84a':'#ff8a6a')
 for(let P of M.portals||[])diamond(1310+P.x*S,68+(688-200)*.13,5,'#8fd2ff',null)
 if(M.stone)diamond(1310+M.stone*S,68+(688-200)*.13,5,'#7fd4ff',null)
 for(let n of M.npcs||[])oval(1310+n.x*S,68+(688-200)*.13,3,3,'#9fffb0')
 if(M.rift)diamond(1310+M.rift*S,68+(688-200)*.13,5,'#c9a0ff',null)
 oval(1310+x*S,68+(y-200)*.13,5,5,'#fff36a',0,'#0a0f1c',2)
 ctx.restore()
 // 目標面板：主線 + 下一步
 let G=goals(),q=STORY[story].quest,ql=q.match(/.{1,16}/g).slice(0,2),h=58+ql.length*20+G.length*38
 hudPanel(1288,160,290,h,14)
 ttl('目標',1306,184,18,UI.edge)
 ql.forEach((l,i)=>lbl(l,1306,210+i*20,14,UI.ink,'left',600))
 G.forEach(([n,v,c],i)=>{let yy=218+ql.length*20+i*38;lbl(n,1306,yy,13,v>=1?c:UI.ink,'left',700);lbl(Math.floor(v*100)+'%',1560,yy,12,UI.mute,'right');hudBar(1306,yy+10,254,7,v,c,c+'88')})
 // 連擊
 if(hitEnd>t&&hits>=2){ttl(hits+' HIT',34,300,40,'#ffdc65');hudBar(34,322,170,5,(hitEnd-t)/1.38,'#ffe494','#d8a030')}
 if(focus>t)txt('反擊',x-viewOffset,y-140,30,'#ffe376')
 // 裂隙計時 / 王血條
 drawRiftHUD(t)
 let boss=mobs.find(m=>m.boss&&m.h>0&&m.wait<=clock&&!m.dead&&Math.abs(m.x-x)<900)
 if(boss){let bw=640,bx=800-bw/2,by=rift&&rift.state==='run'?118:28
  hudPanel(bx-14,by-8,bw+28,52,10,'dd');ttl(boss.name,800,by+10,18,'#ffd6f0','center');hudBar(bx,by+24,bw,13,boss.h/boss.max,'#e05aff','#6a1a8a')}
 drawFXScreen(t)
 if(toast&&clock-toast.t<6){let a=Math.min(1,(6-(clock-toast.t))*2,(clock-toast.t)*3);ctx.globalAlpha=a;hudPanel(520,800,560,46,10);lbl(toast.text,800,824,16,UI.ink,'center');ctx.globalAlpha=1}
 // 按鈕
 for(let [a,b,r,k] of buttons){
  ctx.save();ctx.translate(a,b)
  let util=k==='I'||k==='H'||k==='M'||k==='P'
  if(util){hudPanel(-r,-r,r*2,r*2,9,down(k)?'ff':'e0')}
  else{
   oval(0,3,r+3,r+3,'#05081077')
   let g=ctx.createRadialGradient(0,-r*.4,2,0,0,r);g.addColorStop(0,k==='S'?'#4a2a7a':'#22324f');g.addColorStop(1,k==='S'?'#1a0d33':'#0b1224')
   oval(0,0,r,r,down(k)?'#7a5a2a':g,0,UI.edge,2.5);oval(0,0,r-6,r-6,null,0,'#ffffff18',1.5)
  }
  if(k==='Q'||k==='E'){
   let qq=k==='Q',left=Math.max(0,cooldown[k]-clock),tot=qq?3:5,color=qq?'#c8a4ff':'#91f8ff'
   glow(0,-6,48,qq?'#763dfa88':'#00c6fa88')
   if(qq){for(let i of [-1,0,1]){ctx.beginPath();ctx.moveTo(-26,-12+13*i);ctx.lineTo(23,-22+9*i);fill(null,color,5)}}
   else for(let i=0;i<6;i++){ctx.save();ctx.translate(0,-10);ctx.rotate(i*pi/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-26);ctx.lineTo(6,-18);fill(null,color,4);ctx.restore()}
   if(left){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r-3,-pi/2,-pi/2+2*pi*left/tot);ctx.closePath();fill('#050912c8');lbl(left.toFixed(1),0,-4,24,'#fff','center',900)}
   lbl(qq?'影步':'霜環',0,r*.55,15,color,'center',800)
  }else if(k==='F'){let s=stats();glow(0,0,58,s.col+'cc');star(0,-4,40,s.col);star(0,-4,24,'#fff');lbl(skills[active][0],0,r*.62,14,UI.ink,'center',800)}
  else if(k==='I'){box(-14,-10,28,22,6,'#a86e3c','#ffd98a',2);box(-7,-16,14,8,3,null,'#ffd98a',2);lbl('背包',0,r-8,10,UI.mute,'center')}
  else if(k==='H'){box(-6,-20,12,7,2,'#e6d3b0');oval(0,-2,12,13,'#ff5a6e',0,'#ffe4e8',2);oval(-4,-6,3,4,'#ffffffaa');lbl(potions,r-6,r-8,13,'#fff','right',900)}
  else if(k==='P'){star(0,-4,17,freePts()?'#ffe27a':'#7f90a8');lbl('天賦',0,r-8,10,UI.mute,'center');if(freePts()){oval(r-4,-r+4,9,9,'#ff5468',0,'#fff',1.5);lbl(freePts(),r-4,-r+4.5,11,'#fff','center',900)}}
  else if(k==='M'){lbl(muted?'✕':'♪',0,-2,22,muted?'#ff8a8a':UI.ink,'center',900)}
  else if(k==='U')lbl('爬',0,0,30,UI.ink,'center',900)
  else if(k==='B')lbl('↓',0,0,40,UI.ink,'center',900)
  else if(k==='S'){ctx.rotate(.73);box(-7,-48,14,68,6,'#efffff','#81fffe',3);box(-5,16,10,34,4,brown,'#ffd477',2);box(-26,17,52,6,3,'#ffcf59');star(0,20,11,'#fff')}
  else if(k==='D'&&recharge>0)lbl(recharge.toFixed(1),0,0,24,UI.ink,'center',900)
  else if(k==='D'){for(let i of [-11,9]){ctx.beginPath();ctx.moveTo(i-7,-17);ctx.lineTo(i+7,0);ctx.lineTo(i-7,17);fill(null,UI.ink,7)}}
  else{ctx.rotate(k==='L'?-pi/2:k==='R'?pi/2:0);ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(-22,12);ctx.lineTo(0,5);ctx.lineTo(22,12);ctx.closePath();fill(UI.ink)}
  ctx.restore()
 }
}

// ---------- HTML 視窗外框（所有面板共用） ----------
function win(title,sub,body,foot='',tabs=null){
 let tb=tabs?'<nav class="tabs">'+tabs.map(([k,n])=>'<button data-tab="'+k+'" class="'+(panel===k?'on':'')+'">'+n+'</button>').join('')+'</nav>':''
 return '<div class="win"><div class="wi"><div class="wh"><div class="wt"><i class="dia"></i><h2>'+title+'</h2>'+(sub?'<span>'+sub+'</span>':'')+'</div>'+tb+'<button id="ok" class="x" aria-label="關閉">✕</button></div>'
  +'<div class="wb">'+body+'</div>'+(foot?'<div class="wf">'+foot+'</div>':'')+'</div></div>'
}
const CHAR_TABS=[['bag','裝備'],['skills','技能'],['tree','天賦'],['job','職業']]
