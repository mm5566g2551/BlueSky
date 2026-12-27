// 貓薄荷花園試點（地圖 13）：地圖機制、隨機事件、功能怪。其他地圖不受影響。
// 地圖機制：
//  ・彈跳花：站在花上按 ↑（或從空中落到花上）會被彈到高處，上平台不用一直跳。
//  ・貓薄荷花叢：每隔一段時間鼓起來（有預警圈），接著噴出花粉：
//    圈內的怪暈 2 秒、受到傷害 +30%；玩家在圈內的話獲得「貓薄荷亢奮」5 秒，傷害 +20%。
// 功能怪：治癒花精（會替附近的怪補血，最好先打）。
// 隨機事件（每 2～3 分鐘一次，畫面上方會提示方向與倒數）：
//  ・偷寶兔：揹著大袋子到處逃，25 秒內打倒會掉一堆金幣、裝備和毛線球。
//  ・花海怪潮：走到標記處開始，45 秒內撐過三波怪，打完出現獎勵寶箱。
// 在 assassin.js 之後、game.js 之前載入。
const GDN=13,GDC={bounceV:-1380,pollenR:175,pollenCharge:1.3,daze:2,buff:5,healEvery:3.5,healPct:.15,healR:320,evFirst:60,evGap:[120,180],thiefTime:25,waveTime:45}
let gdn={flowers:[],bushes:[],ev:null,evNext:0,buffT:0,beams:[],landY:688,wasAir:false}
const gdnOn=()=>mapId===GDN||(typeof rd!=='undefined'&&rd&&mapId===RD_ID&&RD_THEMES[rd.t].trap==='garden')
function gardenSpawn(M){
 gdn.flowers=[];gdn.bushes=[];gdn.ev=null;gdn.evNext=clock+GDC.evFirst;gdn.beams=[]
 // 彈跳花放在每個高台左下方的地面
 for(const [l,r,b] of M.stages.slice(1)){let fx=l-70;if(b<=480&&l>300&&!gdn.flowers.some(f=>Math.abs(f.x-fx)<200)&&!ladders.some(L=>Math.abs(L[0]-fx)<90)&&!(M.npcs||[]).some(n=>Math.abs(n.x-fx)<110))gdn.flowers.push({x:fx,cd:0,sq:0})}
 for(const bx of [1150,2250,3150])gdn.bushes.push({x:bx,next:clock+4+Math.random()*4,charge:0,puff:0})
 // 治癒花精：跟著怪群
 for(const hx of [1400,2500,3350]){mob('butterfly',hx,688,.95);let m=mobs.at(-1);m.healer=1;m.asnMap=1;m.name='治癒花精';m.healT=clock+2;roll(m)}}
function gardenUp(){if(!gdnOn())return false;let f=gdn.flowers.find(f=>Math.abs(f.x-x)<55&&y>=680);if(!f)return false;gdnBounce(f);return true}
function gdnBounce(f){if(clock<f.cd)return;f.cd=clock+.45;f.sq=clock;vel=GDC.bounceV;jumps=1;airDashed=false;jumpCut=true;climb=null;burst(f.x,676,16,'#ffb0d8',300,.45,5,300);sfx('swing')}
function gardenTick(dt){
 if(!gdnOn())return
 // 從空中落到彈跳花上
 let air=jumps>0;if(gdn.wasAir&&!air&&y>=686){let f=gdn.flowers.find(f=>Math.abs(f.x-x)<50);if(f)gdnBounce(f)}gdn.wasAir=jumps>0
 // 貓薄荷花叢
 for(const b of gdn.bushes){
  if(!b.charge&&clock>=b.next){b.charge=clock+GDC.pollenCharge}
  if(b.charge&&clock>=b.charge){b.charge=0;b.puff=clock;b.next=clock+6+Math.random()*4
   let n=0;for(const m of mobs)if(m.h>0&&!m.dead&&m.wait<=clock&&!m.tb&&Math.abs(m.x-b.x)<GDC.pollenR&&Math.abs(m.y-688)<160){m.daze=clock+GDC.daze;m.wind=0;n++}
   if(Math.abs(x-b.x)<GDC.pollenR&&Math.abs(y-688)<200){gdn.buffT=clock+GDC.buff;damage.push({x,y:y-170,n:'貓薄荷亢奮！傷害 +20%',t:clock,c:'#9affc8'})}
   burst(b.x,640,30,'#c8ffb0',380,.7,6,-60);rings.push({x:b.x,y:650,t:clock,r:GDC.pollenR,c:'#9ae86a'});if(n)damage.push({x:b.x,y:560,n:n+' 隻暈了',t:clock,c:'#e8ffb0'})}}
 // 治癒花精
 for(const m of mobs)if(m.healer&&m.h>0&&!m.dead&&m.wait<=clock&&clock>=(m.healT||0)&&!(m.daze>clock)){m.healT=clock+GDC.healEvery;let k=0
  for(const o of mobs)if(o!==m&&o.h>0&&!o.dead&&o.wait<=clock&&o.h<o.max&&Math.abs(o.x-m.x)<GDC.healR&&Math.abs(o.y-m.y)<200&&k<4){o.h=Math.min(o.max,o.h+o.max*GDC.healPct);gdn.beams.push({a:[m.x,m.y-m.mid*m.r],b:[o.x,o.y-o.mid*o.r],t:clock});k++}
  if(k)damage.push({x:m.x,y:m.y-m.top*m.r-30,n:'補血 ×'+k,t:clock,c:'#7aff9a'})}
 gdn.beams=gdn.beams.filter(b=>clock-b.t<.6)
 // 隨機事件
 let E=gdn.ev
 if(mapId!==GDN)return
 if(!E&&clock>=gdn.evNext)gdnStart(Math.random()<.5?'thief':'wave')
 else if(E)gdnEvTick(E,dt)}
function gdnStart(k){let W=maps[GDN].width,px=x,ex=Math.max(500,Math.min(W-1900,px+(px<W/2?700:-700)))
 if(k==='thief'){mob('bunny',ex,688,.8);let m=mobs.at(-1);m.evm=1;m.thief=1;m.name='偷寶兔';m.asnMap=1;roll(m);m.max=m.h=m.base.max*12;m.lo=400;m.hi=W-1700;m.xp*=6
  gdn.ev={k,until:clock+GDC.thiefTime,m,x:ex}}
 else gdn.ev={k,until:0,x:ex,wave:0,started:false,mobs:[]}
 damage.push({x,y:y-200,n:k==='thief'?'偷寶兔出現了！快追上去':'花海怪潮要來了！走到花圈開始',t:clock,c:'#ffe27a'});sfx('level')}
function gdnEnd(win){let E=gdn.ev;if(!E)return
 for(const m of (E.k==='thief'?[E.m]:E.mobs))if(m&&mobs.includes(m)){removeMob3D(m.m);mobs.splice(mobs.indexOf(m),1)}
 if(win){let X=E.k==='thief'?E.lastX:E.x,L=level+D().lv
  for(let i=0;i<8;i++)loot.push({x:X+(i-3.5)*30,y:688,t:clock,coin:Math.round(level*6+20)})
  for(let i=0;i<(E.k==='thief'?2:3);i++)drops.push({x:X+(i-1)*60,y:688,t:clock,it:makeItem(L,i?1:2,.08)})
  drops.push({x:X,y:688,t:clock,cur:Math.random()<.3?'exalt':'chaos'})
  if(typeof cashEarn==='function')cashEarn(20,'花園事件')
  damage.push({x,y:y-200,n:E.k==='thief'?'抓到偷寶兔了！':'怪潮擊退！獎勵寶箱打開了',t:clock,c:'#ffe27a'});burst(X,640,40,'#ffe27a',460,.7,6,300);sfx('level')}
 else damage.push({x,y:y-200,n:E.k==='thief'?'偷寶兔逃走了……':'怪潮時間到，下次再來',t:clock,c:'#c8c0d8'})
 gdn.ev=null;gdn.evNext=clock+GDC.evGap[0]+Math.random()*(GDC.evGap[1]-GDC.evGap[0])}
function gdnEvTick(E,dt){
 if(E.k==='thief'){let m=E.m;if(!m||!mobs.includes(m))return gdnEnd(false)
  if(m.h<=0||m.wait>clock){E.lastX=m.x;return gdnEnd(true)}
  E.lastX=m.x;if(clock>=E.until)return gdnEnd(false)}
 else{let T=maps[GDN].mobs
  if(!E.started){if(Math.abs(x-E.x)<260&&Math.abs(y-688)<200){E.started=true;E.until=clock+GDC.waveTime;E.waveAt=clock}return}
  E.mobs=E.mobs.filter(m=>{if(m.h<=0||m.wait>clock){removeMob3D(m.m);mobs.splice(mobs.indexOf(m),1);return false}return true})
  if(!E.mobs.length&&E.wave>=3)return gdnEnd(true)
  if(clock>=E.until)return gdnEnd(false)
  if(E.wave<3&&(!E.mobs.length||clock>=E.waveAt)){E.wave++;E.waveAt=clock+14
   for(let j=0;j<6;j++){let sx=E.x+(j<3?-1:1)*(220+(j%3)*70);mob(T[j%2],sx,688,.85);let m=mobs.at(-1);m.evm=1;m.asnMap=1;roll(m);m.home=sx;m.lo=E.x-520;m.hi=E.x+520;E.mobs.push(m)}
   damage.push({x,y:y-200,n:'第 '+E.wave+' / 3 波',t:clock,c:'#ffb0d8'})}}}
// 偷寶兔：看到玩家就往反方向跑
function gdnThiefAI(m,dt){if(m.daze>clock)return;let d=m.x-x;if(Math.abs(d)<650){let want=Math.sign(d)||1;if(m.x<=m.lo+20)want=1;if(m.x>=m.hi-20)want=-1;m.x+=want*m.speed*1.55*dt;m.hop=(m.hop||0)+dt*14}m.x=Math.max(m.lo,Math.min(m.hi,m.x))}
function gardenDraw(t){
 if(gdnOn())gardenDrawMech(t)
 for(const m of mobs){if(m.h<=0||m.wait>clock)continue
  if(m.daze>clock)for(let i=0;i<3;i++){let a=clock*6+i*2.1;star(m.x+Math.cos(a)*30,m.y-m.top*m.r-14+Math.sin(a)*8,7,'#ffe27a')}
  if(m.healer){glow(m.x,m.y-m.mid*m.r,70,'#7aff9a55');txt('治癒花精',m.x,m.y-m.top*m.r-24,17,'#c8ffd8','center','#1a5a3a',4)}
  if(m.thief){let bob=Math.sin(clock*14)*4;oval(m.x-18*Math.sign(m.x-x||1),m.y-m.top*m.r+20+bob,26,24,'#e8c060',0,'#8a5a1a',3);txt('$',m.x-18*Math.sign(m.x-x||1),m.y-m.top*m.r+22+bob,20,'#8a5a1a','center','#ffe8a0',2);txt('偷寶兔',m.x,m.y-m.top*m.r-24,18,'#ffe27a','center','#6a3a0a',4)}}
 for(const b of gdn.beams){ctx.save();ctx.globalAlpha=1-(clock-b.t)/.6;ctx.beginPath();ctx.moveTo(...b.a);ctx.lineTo(...b.b);fill(null,'#7aff9a',5);ctx.restore()}}
function gardenDrawMech(t){
 for(const f of gdn.flowers){let s=clock-f.sq<.25?1-.35*Math.sin((clock-f.sq)/.25*Math.PI):1+.04*Math.sin(t*3+f.x)
  glow(f.x,660,70,'#ffb0d855');ctx.save();ctx.translate(f.x,688);ctx.scale(1,s);ctx.beginPath();for(let k=0;k<5;k++){ctx.lineTo((k%2?-12:12),-4-k*7)}fill(null,'#3a8a3a',5);for(let i=0;i<8;i++){let a=i*Math.PI/4;oval(Math.cos(a)*36,-42+Math.sin(a)*12,26,13,i%2?'#ff7ab8':'#ffb0d8',a,'#c8507a',2.5)}oval(0,-42,18,11,'#ffe27a',0,'#c8902a',2.5);ctx.restore()
  {let u=(clock*1.5+f.x)%1;ctx.save();ctx.globalAlpha=.75*(1-u);txt('⇧',f.x,612-u*40,30,'#fff','center','#c8507a',4);ctx.restore()}
  if(Math.abs(f.x-x)<90&&!jumps)txt(touchUI?'按 ▲ 彈跳':'按 ↑ 彈跳',f.x,570,18,'#fff','center','#c8507a',4)}
 for(const b of gdn.bushes){let ch=b.charge?Math.max(0,Math.min(1,1-(b.charge-clock)/GDC.pollenCharge)):0,sw=1+ch*.35
  if(b.charge){ctx.save();ctx.globalAlpha=.35+.25*Math.sin(clock*24);oval(b.x,684,GDC.pollenR,30,'#c8ffb055',0,'#6ac84a',3);oval(b.x,684,GDC.pollenR*ch,30*ch,'#c8ffb066');ctx.restore()}
  for(let i=0;i<5;i++){let a=-Math.PI/2+(i-2)*.45;oval(b.x+Math.cos(a)*46*sw,664+Math.sin(a)*40*sw,36*sw,27*sw,i%2?'#7ac84a':'#5aa83a',0,'#2a6a2a',2)}
  for(let i=0;i<6;i++)oval(b.x-50+i*20,622-Math.abs(i-2.5)*9,8,8,'#d8a8ff',0,'#8a5ac8',2);if(!b.charge)txt('貓薄荷',b.x,586,16,'#e8ffd8','center','#2a6a2a',4)
  if(clock-b.puff<1.2){ctx.save();ctx.globalAlpha=1-(clock-b.puff)/1.2;for(let i=0;i<8;i++)oval(b.x+Math.cos(i)*90,620-((clock-b.puff)*60)+Math.sin(i*2)*30,30,22,'#e8ffd8aa');ctx.restore()}}
 let E=gdn.ev;if(E&&E.k==='wave'&&!E.started){let p=.5+.5*Math.sin(clock*4);oval(E.x,684,260,40,'#ffb0d833',0,'#ff8ab6',3);txt('花海怪潮・走進來開始',E.x,600-p*6,22,'#fff','center','#c8507a',5)}
 if(clock<gdn.buffT)glow(x,y-60,80,'#9affc855')}
function gardenHud(){if(!gdnOn()||portrait||modal)return;let E=gdn.ev,s=''
 if(E){let tx=E.k==='thief'?(E.m?E.m.x:E.x):E.x,arrow=Math.abs(tx-x)<200?'':tx>x?' →':' ←',left=E.until?Math.max(0,Math.ceil(E.until-clock)):0
  s=E.k==='thief'?'偷寶兔 '+left+' 秒'+arrow:E.started?'花海怪潮 第 '+E.wave+' / 3 波・'+left+' 秒':'花海怪潮在'+arrow+'的花圈'}
 else if(clock<gdn.buffT)s='貓薄荷亢奮 傷害 +20%　'+Math.ceil(gdn.buffT-clock)+' 秒'
 if(!s)return;let w=Math.max(300,s.length*24+40),X=VW/2-w/2,Y=touchUI?128:112
 hudPanel(X,Y,w,44,14,'f0');lbl(s,VW/2,Y+23,20,E?'#c8507a':'#3a8a4a','center',900)}
function gardenInit(){
 {const f=ai;ai=function(m,dt){if(m.daze>clock)return;if(m.thief)return gdnThiefAI(m,dt);return f(m,dt)}}
 {const f=enemy;enemy=function(m){if(m.daze>clock||m.thief){m.wind=0;return}return f(m)}}
 {const f=csHitMul;csHitMul=function(m,s){return f(m,s)*(m.daze>clock?1.3:1)*(clock<gdn.buffT&&mapId===GDN?1.2:1)}}
 {const f=loadMap;loadMap=function(...a){gdn.ev=null;gdn.buffT=0;return f(...a)}}}
