// 時光貓洞：3 分鐘一局、無限分層的終局玩法
// 擊殺怪物累積貓洞能量 → 召喚貓洞守衛 → 打倒即通關，依剩餘時間給 S/A/B 評價與寶箱。
let rift=null,riftBest=0,riftRank={},riftPick=1,riftPrev={map:0,x:480}
const riftMul=t=>({hp:1+.38*(t-1),dmg:1+.16*(t-1),ilvl:3+Math.round(t*1.6)})
function riftDur(){return 150+(uHas('riftTime')?30:0)}

function startRift(tier){
 if(mapId!==2)riftPrev={map:mapId,x}
 rift={tier,t0:clock,dur:riftDur(),kills:0,need:28+tier*4,guard:null,state:'run',spawnT:clock+.6,xp0:xp,lv0:level,coin0:coins,best:0}
 openPanel('');loadMap(2,800);streak=0
 flash('#c9a0ff',.6);sfx('portal');shake=10
 damage.push({x:800,y:420,n:'時光貓洞 第 '+tier+' 層',t:clock,c:'#e2ccff'})
}
function riftSpawn(){
 let tier=rift.tier,M=riftMul(tier),pool=tier<3?['pear','shroom','bee']:tier<6?['yarn','wisp','slime','button']:['crab','rat','bat','bunny','fish']
 let st=stages[Math.floor(Math.random()*stages.length)],n=2+Math.floor(Math.random()*2)
 for(let i=0;i<n;i++){
  let type=pool[Math.floor(Math.random()*pool.length)],sx=st[0]+40+Math.random()*(st[1]-st[0]-80)
  if(Math.abs(sx-x)<160)sx=x+(sx<x?-200:200)
  sx=Math.max(st[0]+30,Math.min(st[1]-30,sx))
  mob(type,sx,st[2],.7+Math.random()*.25,false,true)
  let o=mobs[mobs.length-1];o.rift=true;o.lv=M.ilvl;o.home=sx
  o.base.max=Math.round(o.base.max*M.hp*2.2);o.base.dmg=Math.round(o.base.dmg*M.dmg);o.base.xp=Math.round(o.base.xp*2);roll(o)
  burst(sx,st[2]-40,14,'#c9a0ff',260,.5,5,0);rings.push({x:sx,y:st[2]-40,t:clock,r:80,c:'#c9a0ff'})
 }
}
function updRift(dt){
 if(!rift||rift.state!=='run')return
 for(let i=mobs.length-1;i>=0;i--)if(mobs[i].dead){scene.remove(mobs[i].m);mobs.splice(i,1)}
 rift.best=Math.max(rift.best,streak)
 if(clock-rift.t0>=rift.dur){endRift(false);return}
 let alive=mobs.filter(m=>!m.dead&&m.h>0).length
 if(!rift.guard&&clock>rift.spawnT&&alive<18+rift.tier){rift.spawnT=clock+Math.max(.35,1-rift.tier*.04);riftSpawn()}
 if(!rift.guard&&rift.kills>=rift.need){
  let M=riftMul(rift.tier),type=['golem','yarn','rat','shroom','crab','snow'][(rift.tier-1)%6]
  mob(type,800,688,type==='golem'?1.35:1.9,true)
  let g=mobs[mobs.length-1];g.rift=true;g.name='貓洞守衛';g.base.max=Math.round((2400)*M.hp);g.base.dmg=Math.round(g.base.dmg*M.dmg);g.lv=M.ilvl;roll(g)
  rift.guard=g;flash('#ffffff',.5);shake=16;sfx('boom');damage.push({x:800,y:380,n:'貓洞守衛出現！',t:clock,c:'#ff9ae0'})
 }
}
function onRiftKill(m){
 if(!rift||rift.state!=='run')return
 m.dead=true
 rift.xpGot=(rift.xpGot||0)+m.xp
 if(m===rift.guard){endRift(true);return}
 rift.kills++
}
function endRift(win){
 let left=Math.max(0,rift.dur-(clock-rift.t0)),r=rift
 r.state='end';r.win=win;r.left=left
 r.rank=!win?'C':left>70?'S':left>35?'A':'B'
 r.gainLv=level-r.lv0
 let M=riftMul(r.tier),n=win?{S:3,A:2,B:1}[r.rank]:0,rew=[]
 if(win){
  riftBest=Math.max(riftBest,r.tier)
  if(!riftRank[r.tier]||'SAB'.indexOf(r.rank)<'SAB'.indexOf(riftRank[r.tier]))riftRank[r.tier]=r.rank
  for(let i=0;i<n;i++){
   let it=Math.random()<.04+r.tier*.012+(r.rank==='S'?.04:0)?makeUnique(M.ilvl):makeItem(M.ilvl,1,.03+r.tier*.01)
   if(bag.length<BAG_MAX)bag.push(it);rew.push(it)
  }
  let c=Math.round((60+r.tier*45)*(r.rank==='S'?2:r.rank==='A'?1.5:1));coins+=c;r.coins=c
  if(Math.random()<.6)orbs.chaos++,r.chaos=1
  if(Math.random()<.15+r.tier*.02)orbs.exalt++,r.exalt=1
  riftPick=Math.min(r.tier+1,riftBest+1);rkSubmit(r.tier,left)
 }
 r.rew=rew
 for(let m of mobs){scene.remove(m.m)}mobs.length=0
 sfx(win?'level':'fail');flash(win?'#ffe9a0':'#ff6a6a',.4)
 save();openPanel('riftEnd')
}
function leaveRift(){rift=null;loadMap(riftPrev.map,riftPrev.x)}

function drawRiftHUD(t){
 if(!rift||rift.state!=='run')return
 let left=Math.max(0,rift.dur-(clock-rift.t0)),mm=Math.floor(left/60),ss=String(Math.floor(left%60)).padStart(2,'0')
 const X=VW/2-190,Y=touchUI?120:14;hudPanel(X,Y,380,92,16,'f4',true)
 lbl('第 '+rift.tier+' 層',X+24,Y+28,19,'#7a4ab8','left',900);lbl(mm+':'+ss,X+356,Y+30,28,left<20?'#e0384a':UI.ink,'right',900)
 if(rift.guard){lbl('打倒貓洞守衛！',X+24,Y+56,15,'#c83a7a','left',900);hudBar(X+24,Y+68,332,11,1,'#ff9ac0','#e0508a')}
 else{lbl('貓洞能量 '+rift.kills+' / '+rift.need,X+24,Y+55,15,UI.ink,'left',800);hudBar(X+24,Y+67,332,13,rift.kills/rift.need,'#d0b0ff','#9a6ae0')}
}
// 貓洞入口：蜜梨谷與月影沼澤各一個
function drawRiftGate(t){
 let gx=maps[mapId].rift;if(!gx)return
 let gy=688-80
 ctx.save();ctx.globalCompositeOperation='lighter';glow(gx,gy,130,'#9a6aff88');ctx.restore()
 ctx.save();ctx.translate(gx,gy);ctx.rotate(t*.6)
 for(let i=0;i<3;i++){ctx.rotate(pi/3);ctx.beginPath();ctx.ellipse(0,0,46-i*8,74-i*14,0,0,pi*2);fill(i?'#2a0f4a55':'#12052acc','#d9b4ff',2)}
 ctx.restore()
 for(let i=0;i<6;i++){let a=t*2+i*1.05;oval(gx+Math.cos(a)*60,gy+Math.sin(a)*90,3,3,'#f1e4ff')}
 ttl('時光貓洞',gx,gy-118,20,'#e2ccff','center')
 if(Math.abs(gx-x)<90&&Math.abs(688-y)<40)txt('↑  進入貓洞',gx,gy-146,20,'#ffe376','center',dark,4)
}

// ---------- 面板 ----------
function riftHTML(){
 let top=riftBest+1,from=Math.max(1,top-7),tiers=[]
 for(let i=from;i<=top;i++)tiers.push(i)
 let t=riftPick,M=riftMul(t)
 let body='<div class="riftg"><div class="tiers">'+tiers.map(i=>'<button data-tier="'+i+'" class="tier'+(i===t?' on':'')+(i===top?' new':'')+'"><b>'+i+'</b><small>'+(riftRank[i]||(i===top?'新':'—'))+'</small></button>').join('')+'</div>'
  +'<div class="rinfo"><h3>第 '+t+' 層</h3><ul>'
  +'<li><span>時間限制</span><b>'+riftDur()+' 秒</b></li><li><span>怪物血量</span><b>×'+M.hp.toFixed(2)+'</b></li><li><span>怪物傷害</span><b>×'+M.dmg.toFixed(2)+'</b></li>'
  +'<li><span>經驗</span><b class="g">×2</b></li><li><span>裝備等級</span><b>Lv.'+M.ilvl+'</b></li><li><span>最佳評價</span><b class="rk">'+(riftRank[t]||'—')+'</b></li></ul>'
  +'<p class="note">擊殺 '+(28+t*4)+' 隻怪物召喚貓洞守衛，打倒它就通關。剩餘時間越多評價越高：S 評價開 3 件裝備，有機會出珍藏裝備。</p>'
  +'<button class="cta" data-go="'+t+'">進入貓洞</button></div></div>'
  +rkHTML()
 return win('時光貓洞','最高通關 第 '+riftBest+' 層',body)
}
function riftEndHTML(){
 let r=rift,rows=[['擊殺',r.kills+(r.win?1:0)],['最高連殺',r.best],['經驗','+'+Math.round(r.xpGot||0)+(r.gainLv?'（升 '+r.gainLv+' 級）':'')],['剩餘時間',Math.floor(r.left)+' 秒']]
 let body='<div class="result"><div class="rank r'+r.rank+'">'+r.rank+'</div><div class="rres"><h3>'+(r.win?'第 '+r.tier+' 層 通關':'挑戰失敗')+'</h3>'
  +'<ul>'+rows.map(([a,b])=>'<li><span>'+a+'</span><b>'+b+'</b></li>').join('')+'</ul>'
  +(r.win?'<h4>寶箱</h4><div class="rew">'+r.rew.map(it=>'<div class="card r'+it.r+'">'+itemHTML(it)+'</div>').join('')
   +'<div class="card"><b>金幣 +'+r.coins+'</b><small>'+(r.chaos?'混沌毛線球 +1<br>':'')+(r.exalt?'金色鈴鐺 +1':'')+'</small></div></div>':'<p class="note">時間到或倒下了。裝備越強、天賦越多，下一次就能更快打倒守衛。</p>')
  +'</div></div>'
 let foot='<button class="ghost" data-leave>離開貓洞</button><button class="cta" data-go="'+r.tier+'">再戰第 '+r.tier+' 層</button>'+(r.win?'<button class="cta hot" data-go="'+(r.tier+1)+'">挑戰第 '+(r.tier+1)+' 層 ▸</button>':'')
 return win('貓洞結算','',body,foot)
}
function riftClick(b){
 let d=b.dataset
 if(d.tier){riftPick=+d.tier;display();return true}
 if(d.go){startRift(+d.go);return true}
 if(d.leave!=null){openPanel('');return true}
 return false
}
