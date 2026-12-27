// 特殊副本「貓咪遺跡・星落聖殿」：3～4 人副本的原型。
// 目前專案沒有多人連線，所以這一版只能單人進入試玩；組隊按鈕會標示「尚未開放」，不會有假隊友。
// 流程：入口準備區 → 小怪區（含精英）→ 星光結晶機關（限時點亮 3 顆）→ 首領「星殿守護貓」→ 個人獎勵。
// 在 world2.js 之後、game.js 之前載入；執行時才用到 game.js 的變數。
const DG_ID=22
// ---------- 可調整的數值（第一版以容易測試為主） ----------
const DGC={
 lvMin:30,                       // 怪物等級 = max(玩家等級, 30)
 trashHp:2.5,trashDmg:1,         // 小怪：一般怪的倍率
 eliteHp:7,eliteDmg:1.4,         // 精英：一般怪的倍率
 bossHp:8,bossDmg:1,           // 首領：一般地圖王的倍率（單人）
 party:{1:1,2:1.7,3:2.4,4:3.1},  // 多人時首領血量倍率（依開始時的人數）
 partyTrash:{1:1,2:1.35,3:1.7,4:2},// 多人時小怪、精英血量倍率
 crystalTime:25,channel:1.4,crystalR:95, // 機關：第一顆點亮後的限時、站在結晶旁要幾秒、範圍
 waveEvery:7,waveMax:6,          // 機關進行中每幾秒冒出星屑精靈、同時最多幾隻
 sweep:{warn:.95,warn2:.75,len:560,mul:1.5},   // 前方揮擊：預警秒數（二階段）、長度、傷害倍率
 star:{warn:1.25,r:115,n:4,n2:6,mul:1.2},      // 地面星光：預警秒數、半徑、數量（二階段）、傷害倍率
 wave:{warn:1.1,speed:640,mul:1.3},            // 星環衝擊（二階段）：預警秒數、速度、傷害倍率
 summon:3,addMax:5,              // 每次召喚幾隻、場上最多幾隻
 gap:2.1,gap2:1.55,              // 首領兩招之間的間隔（二階段）
 reward:{mat:[3,5],firstMat:5,eliteMat:1,uniq:.3,cos:.05,coinPerLv:20,craft:10}}
// ---------- 地圖配置 ----------
const DGL={W:9200,gate1:1500,gate2:4750,gate3:6400,bossL:6500,bossR:9120,
 stages:[[0,9200,688],[700,1100,470],
  [1750,2200,470],[2300,2700,300],[2850,3350,470],[3450,3850,300],[3950,4450,470],
  [5200,5550,470],[5450,5850,300],
  [6750,7150,470],[7550,8050,300],[8450,8850,470]],
 ladders:[[760,470],[1800,470],[2650,300],[2900,470],[3800,300],[4000,470],[5250,470],[5500,300,470],[6800,470],[7800,300],[8800,470]],
 crystals:[[4980,688],[5760,300],[6230,688]],
 mobs:[['relic',1950,688],['relic',2100,688],['rune',2050,470],['starmote',2550,688],['rune',2650,688],['starmote',2500,300],
  ['rune',3000,688],['relic',3150,688,1],['rune',3300,688],['relic',3100,470],['rune',3600,300],['rune',3750,300],
  ['relic',3700,688],['starmote',3900,688],['relic',4150,470],['relic',4250,688],['rune',4400,688],['starmote',4520,688,1]]}
// ---------- 新怪物 ----------
Object.assign(kinds,{
 relic:{n:'遺跡石貓',c:'#c8d0e8',hp:1.35,dmg:1.1,reach:120,mid:50,top:118,sp:75},
 starmote:{n:'星屑精靈',c:'#ffe46a',hp:.8,dmg:1,reach:110,mid:46,top:96,sp:150,fly:1},
 rune:{n:'貓掌符文石',c:'#8ae8ff',hp:1,dmg:1.05,reach:110,mid:38,top:88,sp:125,hop:1},
 guardian:{n:'星殿守護貓',c:'#fff4d8',hp:1,dmg:1,reach:200,mid:62,top:150,sp:90}})
for(const k of ['relic','starmote','rune','guardian']){kindName[k]=kinds[k].n;kindCol[k]=kinds[k].c;speeds[k]=kinds[k].sp}
Object.assign(MOBM,{
 relic(o){let {B,add,E,T}=o,c='#c8d0e8',d='#8a94b8';B(c,0,34,0,30,32,26,1.6);B(c,0,84,0,28,24,25,1.6);B('#e8ecf8',0,80,18,18,14,10,0)
  for(let s of [-1,1]){add(new T.ConeGeometry(9,20,4),c,s*18,108,0,1.3,{r:[0,0,-s*.32]});B(d,s*12,86,21,5,3.4,2,0);B('#8ae8ff',s*12,86,23,2.4,1.6,1,0);B(c,s*34,40,4,11,22,12,1.3,[0,0,s*.2]);B(d,s*14,6,8,13,8,14,1.2)}
  for(let k=0;k<3;k++)add(new T.BoxGeometry(4,2,30),d,-8+k*8,58,18,0);Cat.ball(o.g,'#8ae8ff',0,36,26,6,6,3,.8)},
 starmote(o){let {B,add,E,blush,T}=o;add(Cat.starG(26),'#ffe46a',0,56,0,1.4,{s:[1,1,2.2]});B('#fff8d0',0,56,6,15,13,8,0);E(7,58,13,.7);blush(13,51,12)
  for(let s of [-1,1]){add(new T.ConeGeometry(6,12,4),'#ffe46a',s*12,80,0,1,{r:[0,0,-s*.35]});B('#c8f0ff',s*30,62,-6,16,9,2,1,[0,0,s*.5])}},
 rune(o){let {B,add,E,blush,T}=o,c='#8ae8ff';add(new T.CylinderGeometry(26,30,18,6),'#7a84a8',0,10,0,1.4);B(c,0,44,0,26,26,20,1.5);for(const [a,b] of [[-14,64],[-5,70],[5,70],[14,64]])B(c,a,b,6,6,7,6,1.2);B('#e8faff',0,40,18,13,11,6,0);E(8,46,19,.75);blush(15,38,18)},
 guardian(o){let {B,add,E,blush,T}=o,w='#fff8ec',g='#ffd24a',bl='#5a7ad8'
  B(bl,0,40,-10,40,46,26,1.6);for(let s of [-1,1])B(bl,s*30,30,-14,16,40,10,1.4,[0,0,s*.25])                       // 披風
  B(w,0,44,0,32,38,28,1.7);B(g,0,52,24,20,22,6,1);add(Cat.starG(10),'#ffffff',0,54,29,.8)                          // 身體與胸甲
  B(w,0,104,2,34,28,30,1.7);B('#ffffff',0,98,24,20,15,10,0);E(11,106,28,.95);blush(21,97,27)                        // 頭
  for(let s of [-1,1]){add(new T.ConeGeometry(11,26,4),w,s*22,134,0,1.4,{r:[0,0,-s*.3]});add(new T.ConeGeometry(6,14,4),'#ffb8c8',s*22,132,4,0,{r:[0,0,-s*.3]})
   B(w,s*40,52,6,12,26,12,1.4,[0,0,s*.25]);B(g,s*42,30,8,10,8,10,1.2);B(w,s*16,8,8,15,9,16,1.3)}
  add(Cat.tor(30,3,32),g,0,126,-4,1,{r:[Math.PI/2-.2,0,0]});for(let k=0;k<5;k++){let q=-Math.PI/2+(k-2)*.5;add(Cat.starG(7),g,Math.cos(q)*36,150+Math.sin(q)*-10,-4,.8)}  // 星冠
  add(Cat.caps(3,110),g,56,64,10,1);add(Cat.starG(16),'#8ae8ff',56,124,10,1.2,{s:[1,1,1.6]});B('#ffffff',56,124,12,7,7,4,0)}})            // 星杖
// ---------- 地圖、背景、地面主題 ----------
function addDungeon(maps){
 maps[DG_ID]={name:'貓咪遺跡・星落聖殿',sub:'特殊副本 3～4 人（原型）',lv:[30,30],style:'starfall',art:true,width:DGL.W,start:300,filter:'',bg:'',dg:1,
  stages:DGL.stages,ladders:DGL.ladders,portals:[],chests:[],mobs:['relic','starmote','rune'],boss:['guardian','星殿守護貓',2.2],
  desc:'漂浮在雲海裡的古代貓咪聖殿。清掉守衛、點亮星光結晶，挑戰守護聖殿的星殿守護貓。',
  npcs:[{x:620,name:'遺跡引導貓 星婆',role:'dg',look:{kind:'elder',cloth:'#5a6ad8',scarf:'#ffe27a',acc:'beard'},line:'星光結晶亮起來，聖殿的門才會打開喵。'}],
  spawn(){dgSpawn()}}}
Object.assign(WTHEME,{starfall:{base:'#5a6ab0',stone:['#f4f0ff',['#d8d8f4','#e4e2f8','#cccdf0'],'#8a8ec8'],edge:'#7a80c0',speck:'#ffffff88',shade:['#3a4a8a88','#3a4a8a33','#3a4a8a00'],
 vine:['#8ab8ff','#b8d8ff','#e0f0ff'],lip:['#ffffff','#ffe9a0','#c8a04a'],blade:['#c8a04a',['#ffe27a','#ffd24a','#ffe9a0']],top:['#ffffff','#fff4c8','#ffe9a0'],
 tip:['#ffe27a','#ffd24a','#ffffffaa','#fff4c8'],tuft:['#8ab8ff','#c8e0ff'],ladder:['#e8d8a8','#8a6a3a','#fff4c8','#e0c890','#8a6a3a'],bush:['#8aa8e8','#b8c8f0','#d8e4ff'],sky:['#ffffff04','#e0f0ff33','#ffffff44']}})
Object.assign(WDECO,{starfall:(a,b,s)=>{if(hash(a)>.55)crystal(a,b+10,s*1.5,['#8ae8ff','#ffe27a','#c8b8ff'][Math.floor(hash(a+1)*3)]);else{oval(a,b+8,s*.7,s*.32,'#e8e4ff',0,'#8a8ec8',2);pawShape(a,b+6,s*.42,'#ffe27a')}}})
Object.assign(WART,{starfall:{
 far(w){skyGrad(['#5ab4ff','#8ad0ff','#c8ecff','#fff4e8']);for(let i=0;i<w;i+=260)puff(i+hash(i)*120,140+hash(i+1)*240,46+hash(i+2)*30)
  for(let i=0;i<w;i+=760){let X=i+300+hash(i)*120,Y=250+hash(i+3)*120;ctx.beginPath();ctx.moveTo(X-150,Y);ctx.lineTo(X+150,Y);ctx.lineTo(X+90,Y+70);ctx.lineTo(X-90,Y+70);ctx.closePath();fill('#c8ccec','#7a80b8',3)
   for(let k=-1;k<=1;k++)box(X+k*80-14,Y-120,28,120,6,'#eef0ff','#7a80b8',3);ctx.beginPath();ctx.moveTo(X-130,Y-118);ctx.lineTo(X,Y-200);ctx.lineTo(X+130,Y-118);ctx.closePath();fill('#e4e2fa','#7a80b8',3);pawShape(X,Y-150,16,'#ffe27a')}
  for(let i=0;i<w;i+=180)puff(i+hash(i+7)*90,700+hash(i+8)*40,70,'#ffffff')},
 mid(w){for(let i=0;i<w;i+=540){let X=i+160+hash(i)*80;for(let k of [0,1]){box(X+k*230,330,50,380,8,'#f4f2ff','#7a80b8',4);box(X+k*230-12,312,74,26,6,'#e8e6fa','#7a80b8',3);box(X+k*230-12,690,74,22,6,'#e8e6fa','#7a80b8',3)}
   ctx.beginPath();ctx.arc(X+140,330,140,Math.PI,0);fill(null,'#7a80b8',10);ctx.beginPath();ctx.arc(X+140,330,140,Math.PI,0);fill(null,'#f4f2ff',5);oval(X+140,248,30,30,'#ffe27a',0,'#c8a04a',4);pawShape(X+140,250,18,'#ffffff')
   for(let k=0;k<3;k++){let cx=X+60+k*90,cy=150+hash(i+k)*90;ctx.beginPath();ctx.moveTo(cx,cy-26);ctx.lineTo(cx+12,cy);ctx.lineTo(cx,cy+26);ctx.lineTo(cx-12,cy);ctx.closePath();fill('#8ae8ffcc','#ffffff',2)}}}}})
// 雲海聖殿的氛圍：飄落的星光
const _dgAmb=worldAmbient2
worldAmbient2=function(t){if(maps[mapId].style==='starfall'){for(let i=0;i<34;i++){let a=(i*263+t*(24+i%4*8))%(VW+160)-80,b=(i*151+t*(30+i%5*10))%920-10;star(a,b,3+i%3*1.5,i%3?'#ffe27acc':'#ffffffcc')}return true}return _dgAmb(t)}
// ---------- 副本專屬裝備（首領掉落、或用星落結晶交換）與特殊外觀 ----------
const DG_UNIQ=[
 {k:'starBlade',slot:'weapon',name:'星殿守護劍',mods:{atk:28,crit:6},d:'普攻命中時 20% 機率落下星光，造成 60% 範圍傷害'},
 {k:'starCrown',slot:'hat',name:'星落貓冠',mods:{hp:80,spell:14},d:'對首領的傷害 +25%'},
 {k:'starCloak',slot:'armor',name:'星光守護斗篷',mods:{hp:160,leech:2},d:'受到的傷害 -12%'},
 {k:'starPaw',slot:'amulet',name:'星之肉球項圈',mods:{spd:8,crit:5},d:'翻滾後 2 秒內傷害 +20%'}]
for(const U of DG_UNIQ)UNIQUES.push({...U,boss:DG_ID})
function makeDgUnique(ilvl,k){let U=k?DG_UNIQ.find(u=>u.k===k):DG_UNIQ[Math.floor(Math.random()*DG_UNIQ.length)],it=makeItem(ilvl)
 Object.assign(it,{slot:U.slot,r:4,name:U.name,u:U.k,mods:{}});let bk=BASESTAT[U.slot][0];it.base=Math.round(bk==='flat'?6+ilvl*2.2:bk==='hp'?20+ilvl*7:bk==='spd'?4+ilvl*.4:6+ilvl)
 for(const m in U.mods)it.mods[m]=Math.round(U.mods[m]*(1+ilvl*.05));return it}
{const _cah=csAfterHit,_chm=csHitMul,_chu=csHurt
 csAfterHit=function(m,s,n){_cah(m,s,n);if(uHas('starBlade')&&s.k===-1&&!s.sp&&Math.random()<.2){explode(m.x,m.y-m.mid*m.r,Math.round(n*.6),'#ffe27a',110);dgFx.push({k:'pillar',x:m.x,y:m.y,t:clock,r:60})}}
 csHitMul=function(m,s){let k=_chm(m,s);if(m.boss&&uHas('starCrown'))k*=1.25;if(uHas('starPaw')&&clock<dashBuff)k*=1.2;return k}
 csHurt=function(n){n=_chu(n);if(uHas('starCloak'))n=Math.round(n*.88);return n}}
// ---------- 狀態與存檔 ----------
let dg=null,dgPrev={map:7,x:480},dgFx=[]
// 目前副本裡所有玩家的位置：[x,y,id]。單人時只有自己；多人時 mp.js 會加上隊友
let dgPlayers=()=>[[x,y,'me']]
// 怪物、機關、首領是否由這台電腦計算（單人一定是；多人時只有主機是）
const dgSim=()=>!dg||!dg.mp||dg.host
let dgSave={clears:0,best:0,mat:0,cos:0,cosOn:1,fx:'full'}
function dgLoad(v){if(!v||typeof v!=='object')return;const ok=n=>Number.isInteger(n)&&n>=0
 for(const k of ['clears','best','mat','cos','cosOn'])if(ok(v[k]))dgSave[k]=v[k];if(['full','simple','fade'].includes(v.fx))dgSave.fx=v.fx}
const dgLv=()=>Math.max(DGC.lvMin,level)
function dgEnter(o={}){
 if(mapId!==DG_ID)dgPrev={map:mapId,x}
 let L=dgLv();maps[DG_ID].lv=[L-D().lv,L-D().lv];maps[DG_ID].start=300
 dg={mp:!!o.mp,host:!o.mp||!!o.host,n:o.n||1,nid:0,state:'prep',t0:0,tEnd:0,deaths:0,gate:[1,1,1],cry:DGL.crystals.map(([cx,cy])=>({x:cx,y:cy,lit:0,ch:0})),evT:0,waveT:0,boss:null,warns:[],elites:0,trash:0}
 openPanel('');dgFx=[];loadMap(DG_ID,o.mp?260+Math.random()*120:300);hp=maxHP()
 flash('#ffffff',.5);sfx('portal');damage.push({x:300,y:420,n:'貓咪遺跡・星落聖殿',t:clock,c:'#fff4c8'})
 hookHurt()}
function dgLeave(){openPanel('');dg=null;let T=TOWNS.includes(dgPrev.map)?dgPrev.map:lastTown;loadMap(T)}
// 倒下時記錄次數（hurt 在 game.js，這裡只多記一筆，不改原本的倒下流程）
function hookHurt(){if(hurt._dg)return;const h=hurt;hurt=function(n){let a=hp;h(n);if(dg&&mapId===DG_ID&&a>0&&hp===maxHP()&&a-n<=0){dg.deaths++;damage.push({x,y:y-170,n:'倒下了！從記錄點重新出發',t:clock,c:'#ffb0b0'})}};hurt._dg=1}
// 生成小怪（地圖載入時）
function dgSpawn(){if(!dg)return
 for(const [type,mx,my,el] of DGL.mobs){mob(type,mx,my,type==='relic'?1:type==='rune'?.9:.85);let o=mobs[mobs.length-1];o.mid=++dg.nid;dgMark(o,el?'elite':'trash');o.lo=Math.max(o.lo,DGL.gate1+40);o.hi=Math.min(o.hi,DGL.gate2-40)}
 dg.trash=DGL.mobs.length}
function dgMark(o,kind){o.dg=kind;let b=o.base
 let pk=dg&&dg.mp?DGC.partyTrash[Math.min(4,dg.n)]||1:1
 if(kind==='elite'){o.elite=true;o.r=o.r0*1.3;o.max=Math.round(b.max*DGC.eliteHp*pk);o.dmg=Math.round(b.dmg*DGC.eliteDmg);o.xp=b.xp*3;o.coin=b.coin*3}
 else{o.elite=false;o.r=o.r0;o.max=Math.round(b.max*DGC.trashHp*(kind==='trash'?pk:1));o.dmg=Math.round(b.dmg*DGC.trashDmg);o.xp=b.xp;o.coin=b.coin}
 o.h=o.max}
function dgSpawnAdd(ax,ay){mob('starmote',ax,688,.8);let o=mobs[mobs.length-1];o.mid=++dg.nid;dgMark(o,'add');o.x=o.home=ax;o.y=ay??o.hy;o.lo=DGL.bossL;o.hi=DGL.bossR;burst(ax,(ay??660)-30,14,'#ffe27a',260,.5,5,0);rings.push({x:ax,y:(ay??660)-30,t:clock,r:80,c:'#ffe27a'});return o}
// ---------- 每幀 ----------
function updDungeon(dt){
 if(dg&&mapId!==DG_ID)dg=null
 dgFx=dgFx.filter(f=>clock-f.t<(f.life||.6))
 if(!dg)return
 // 打倒的副本怪不會重生
 for(let i=mobs.length-1;i>=0;i--){let m=mobs[i];if(m.dg&&m.h<=0){if(m.dg==='elite')dg.elites++;scene.remove(m.m);mobs.splice(i,1)}}
 // 星光屏障擋住去路
 const G=[DGL.gate1,DGL.gate2,DGL.gate3];G.forEach((g,i)=>{if(dg.gate[i]&&x>g-36&&x<g+60){x=g-36;vx=Math.min(vx,0)}})
 if(dg.state==='boss'&&dg.gate[2]&&x<DGL.gate3+40&&x>DGL.gate3-60){x=DGL.gate3+40;vx=Math.max(vx,0)}
 const left=mobs.filter(m=>m.dg==='trash'||m.dg==='elite').length,P=dgPlayers()
 if(!dgSim()){dgWarns();return}
 if(dg.state==='prep'){dg.gate[0]=0;if(P.some(p=>p[0]>DGL.gate1+20)){dg.state='run';dg.t0=clock;damage.push({x,y:y-170,n:'挑戰開始！清除遺跡守衛',t:clock,c:'#fff4c8'});sfx('portal')}}
 else if(dg.state==='run'){if(!left){dg.gate[1]=0;dg.state='event';maps[DG_ID].start=4850;dgOpenFx(DGL.gate2,'星光屏障解除了！去點亮 3 顆星光結晶')}}
 else if(dg.state==='event')dgEvent(dt)
 else if(dg.state==='bwait'){if(P.some(p=>p[0]>DGL.bossL+120))dgStartBoss()}
 else if(dg.state==='boss'){let b=dg.boss;if(b&&b.h>0)dgBossAI(b,dt)}
 dgWarns()}
function dgOpenFx(gx,msg){flash('#fff4c8',.35);shake=10;sfx('level');for(let k=0;k<12;k++)burst(gx,688-k*55,6,'#ffe27a',260,.6,5,0);damage.push({x,y:y-170,n:msg,t:clock,c:'#fff4c8'})}
// 星光結晶：站在結晶旁邊一下就會點亮；第一顆亮起開始倒數，時間內 3 顆全亮才成功
function dgEvent(dt){let C=dg.cry,lit=C.filter(c=>c.lit).length
 const P=dgPlayers()
 for(const c of C){if(c.lit)continue;let near=P.some(([px,py])=>Math.abs(px-c.x)<DGC.crystalR&&Math.abs(py-c.y)<70)
  c.ch=near?c.ch+dt:Math.max(0,c.ch-dt*2)
  if(c.ch>=DGC.channel){c.lit=1;c.ch=0;lit++;sfx('ok');rings.push({x:c.x,y:c.y-60,t:clock,r:160,c:'#ffe27a'});burst(c.x,c.y-60,30,'#ffe27a',380,.7,6,0)
   if(lit===1){dg.evT=clock+DGC.crystalTime;dg.waveT=clock+2;damage.push({x,y:y-170,n:'結晶亮了！'+DGC.crystalTime+' 秒內點亮全部 3 顆',t:clock,c:'#fff4c8'})}}}
 if(lit>0&&lit<3){
  if(clock>dg.evT){for(const c of C)c.lit=0;dg.evT=0;sfx('fail');damage.push({x,y:y-170,n:'時間到，結晶熄滅了……再試一次',t:clock,c:'#ffb0b0'})}
  else if(clock>dg.waveT&&mobs.filter(m=>m.dg==='wave').length<DGC.waveMax){dg.waveT=clock+DGC.waveEvery;for(let k=0;k<2;k++){let c=C[Math.floor(Math.random()*3)];mob('starmote',c.x+(k?150:-150),688,.8);let o=mobs[mobs.length-1];o.mid=++dg.nid;dgMark(o,'wave');o.lo=DGL.gate2+40;o.hi=DGL.gate3-40;rings.push({x:o.x,y:640,t:clock,r:80,c:'#ffe27a'})}}}
 if(lit===3){dg.state='bwait';dg.gate[2]=0;maps[DG_ID].start=DGL.bossL+60;for(const m of mobs)if(m.dg==='wave')m.h=0;dgOpenFx(DGL.gate3,'聖殿大門打開了！星殿守護貓在等著你')}}
// ---------- 首領：星殿守護貓 ----------
function dgStartBoss(){
 mob('guardian',8100,688,2.2,true);let b=mobs[mobs.length-1];b.mid=++dg.nid;b.dg='boss';b.dgBoss=1;b.name='星殿守護貓';b.lo=DGL.bossL+60;b.hi=DGL.bossR-60
 let s=b.base;b.max=b.h=Math.round(s.max*DGC.bossHp*(DGC.party[Math.min(4,dg.n)]||1));b.dmg=Math.round(s.dmg*DGC.bossDmg);b.elite=false;b.r=b.r0
 b.bs={next:clock+2.2,act:null,n:0,ph2:0};dg.boss=b;dg.state='boss';dg.gate[2]=1
 flash('#ffffff',.5);shake=14;sfx('boom');damage.push({x:8100,y:380,n:'星殿守護貓 降臨！',t:clock,c:'#fff4c8'})}
function dgBossAI(b,dt){let B=b.bs,ph2=b.h<b.max*.5
 if(ph2&&!B.ph2){B.ph2=1;b.name='星殿守護貓（二階段）';B.next=clock+1.4;flash('#8ae8ff',.4);shake=12;sfx('boom');damage.push({x:b.x,y:b.y-380,n:'星殿守護貓認真起來了！',t:clock,c:'#8ae8ff'})}
 b.pose=null
 if(B.act){let A=B.act;b.pose=dgBossPose(A);if(clock>=A.until){B.act=null;B.next=clock+(ph2?DGC.gap2:DGC.gap)}return}
 if(b.ice>clock)return
 b.face=x<b.x?-1:1;let d=x-b.x
 if(Math.abs(d)>240){b.x+=Math.sign(d)*Math.min(Math.abs(d)-240,(ph2?120:92)*dt);b.x=Math.max(b.lo,Math.min(b.hi,b.x))}
 if(clock<B.next)return
 B.n++;let far=Math.abs(d),adds=mobs.filter(m=>m.dg==='add').length,r=Math.random()
 if(B.n%4===0&&adds<DGC.addMax)dgSummon(b)
 else if(ph2&&B.n%3===0)dgWave(b)
 else if(far<620&&r<.65)(ph2&&r<.3?dgSweep(b,1):dgSweep(b,0))
 else dgStars(b,ph2)}
function dgSweep(b,dbl){let dir=x<b.x?-1:1,W=DGC.sweep,wt=b.bs.ph2?W.warn2:W.warn,dm=Math.round(b.dmg*W.mul)
 const rect=(d,t1)=>({k:'rect',x0:Math.min(b.x,b.x+d*W.len),x1:Math.max(b.x,b.x+d*W.len),y0:b.y-230,y1:b.y+20,t0:clock,t1,dmg:dm,from:b.x,dir:d})
 dg.warns.push(rect(dir,clock+wt));if(dbl)dg.warns.push({...rect(-dir,clock+wt+.6),t0:clock+.2,second:1})
 b.bs.act={k:'sweep',start:clock,hit:clock+wt,until:clock+wt+(dbl?1.1:.5),dir,dbl}}
function dgStars(b,ph2){let S=DGC.star,P=dgPlayers(),n=(ph2?S.n2:S.n)+P.length-1,dm=Math.round(b.dmg*S.mul),pts=P.map(([px,py])=>[px,py])
 for(let k=0;pts.length<n&&k<40;k++){let px=DGL.bossL+80+Math.random()*(DGL.bossR-DGL.bossL-160);if(pts.every(([a])=>Math.abs(a-px)>S.r*2.2))pts.push([px,688])}
 pts.forEach(([px,py],i)=>dg.warns.push({k:'circle',cx:px,cy:py,r:S.r,t0:clock,t1:clock+S.warn+i*.12,dmg:dm}))
 b.bs.act={k:'stars',start:clock,hit:clock+S.warn,until:clock+S.warn+.4}}
function dgSummon(b){b.bs.act={k:'summon',start:clock,hit:clock+.8,until:clock+1.1}
 dg.warns.push({k:'cast',cx:b.x,cy:b.y,t0:clock,t1:clock+.8,dmg:0,fn:()=>{for(let k=0;k<DGC.summon;k++)dgSpawnAdd(Math.max(DGL.bossL+80,Math.min(DGL.bossR-80,b.x+(k-1)*240)),560)}})}
function dgWave(b){let W=DGC.wave,dm=Math.round(b.dmg*W.mul)
 dg.warns.push({k:'wave',x0:b.x,t0:clock,t1:clock+W.warn,dmg:dm,until:clock+W.warn+4})
 b.bs.act={k:'wave',start:clock,hit:clock+W.warn,until:clock+W.warn+.6}}
// 首領出招的身體動作：蓄力→出手→收招（x 前後位移、y 高度、rz 前後傾、ry 轉身、s 壓扁）
function dgBossPose(A){const e=Math.min(1,(clock-A.start)/(A.hit-A.start)),k=clock<A.hit?-1:Math.min(1,(clock-A.hit)/.18),d=A.dir||1,E=e*e*(3-2*e)
 if(A.k==='sweep'){if(k<0)return {rz:-d*.32*E,x:-d*22*E,y:6*E,s:1+.06*E}
  if(A.dbl&&clock>A.hit+.5){let q=Math.min(1,(clock-A.hit-.5)/.18);return {rz:d*.35*(1-q)-d*.3*q*(1-q)*4,x:d*30*(1-q),ry:Math.PI*q}}
  return {rz:d*.38*(1-k*.6),x:d*46*Math.sin(Math.PI*Math.min(1,k*1.4)),s:1-.08*(1-k)}}
 if(A.k==='stars'){if(k<0)return {y:34*E+Math.sin(clock*9)*4,ry:.4*Math.sin(clock*6)*E,s:1+.05*E};return {y:34*(1-k),s:1-.1*(1-k)}}
 if(A.k==='summon')return {ry:Math.PI*2*Math.min(1,(clock-A.start)/.8),y:16*Math.sin(Math.PI*Math.min(1,(clock-A.start)/.8))}
 if(A.k==='wave'){if(k<0)return {y:150*Math.sin(Math.PI/2*E),rz:.15*Math.sin(clock*12)*E,s:1};return {y:0,s:1-.22*(1-k),x:0}}
 return null}
// 預警到時間才判定傷害；畫面上一直看得到範圍
function dgWarns(){if(!dg)return;let keep=[]
 for(const w of dg.warns){
  if(!w.done&&clock>=w.t1){w.done=1
   if(w.k==='rect'){if(x>w.x0&&x<w.x1&&y>w.y0&&y<w.y1)hurt(w.dmg);dgFx.push({k:'slash',x0:w.x0,x1:w.x1,y:w.y1-60,t:clock,dir:w.dir});shake=Math.max(shake,8);sfx('boom')}
   else if(w.k==='circle'){if(Math.abs(x-w.cx)<w.r&&Math.abs(y-w.cy)<90)hurt(w.dmg);dgFx.push({k:'pillar',x:w.cx,y:w.cy,t:clock,r:w.r});sfx('zap')}
   else if(w.k==='cast'){w.fn&&w.fn()}
   else if(w.k==='wave'){sfx('boom');shake=Math.max(shake,10)}}
  if(w.k==='wave'&&w.done){let s=DGC.wave.speed*(clock-w.t1);for(const d of [-1,1]){let fx=w.x0+d*s;if(!w['h'+d]&&Math.abs(fx-x)<46&&y>688-95){w['h'+d]=1;hurt(w.dmg)}}
   if(clock<w.until&&(w.x0-s>DGL.bossL||w.x0+s<DGL.bossR))keep.push(w);continue}
  if(!w.done||clock-w.t1<.05)keep.push(w)}
 dg.warns=keep}
// 首領倒下：個人獎勵
function dgKill(m){if(m.dg!=='boss'||!dg)return
 if(dg.mp){if(dg.host&&typeof mpBossDown==='function')mpBossDown(m);return}
 dg.state='clear';dg.tEnd=clock;dg.gate[2]=0;for(const o of mobs)if(o.dg==='add')o.h=0;dg.warns=[]
 let R=DGC.reward,first=!dgSave.clears,mat=R.mat[0]+Math.floor(Math.random()*(R.mat[1]-R.mat[0]+1))+(first?R.firstMat:0)+dg.elites*R.eliteMat,coin=dgLv()*R.coinPerLv,got=[]
 dgSave.mat+=mat;coins+=coin;got.push(['星落結晶','×'+mat,'#8ae8ff'],['金幣','+'+coin,'#ffd24a'])
 if(Math.random()<R.uniq){let it=makeDgUnique(dgLv()+2);drops.push({x:m.x,y:m.y,t:clock,it});got.push(['副本專屬',it.name,'#ff9a3a'])}
 if(!dgSave.cos&&Math.random()<R.cos){dgSave.cos=1;got.push(['特殊外觀','星落光環','#ffe27a'])}
 let tm=Math.round(dg.tEnd-dg.t0);dgSave.clears++;if(!dgSave.best||tm<dgSave.best)dgSave.best=tm
 dg.got=got;dg.time=tm;save()
 flash('#fff4c8',.6);sfx('level');setTimeout(()=>{if(dg&&dg.state==='clear'&&mapId===DG_ID)openPanel('dgEnd')},2200)}
// ---------- 繪圖（世界座標；在技能特效之後畫，預警與平台邊緣才不會被蓋住） ----------
function drawDungeon(t){if(mapId!==DG_ID)return
 // 平台邊緣描一條亮線
 ctx.save();ctx.globalAlpha=.85;for(const [l,r,a] of stages){if(r-l>=width)continue;box(l+6,a-3,r-l-12,5,3,'#ffffff');oval(l+8,a,5,5,'#ffe27a');oval(r-8,a,5,5,'#ffe27a')}ctx.restore()
 if(!dg)return
 // 屏障
 [DGL.gate1,DGL.gate2,DGL.gate3].forEach((g,i)=>{if(!dg.gate[i])return;ctx.save();ctx.globalAlpha=.75+.15*sin(t*4);box(g-10,40,20,650,10,'#bfe8ff88','#ffffff',3);ctx.restore()
  for(let k=0;k<7;k++)star(g+sin(t*2+k)*14,650-((t*90+k*95)%610),7,'#ffe27a')
  if(Math.abs(x-g)<500)txt(i===1?'星光屏障（清除守衛後打開）':i===2?(dg.state==='boss'?'首領戰中，大門關閉':'點亮 3 顆結晶後打開'):'',g,330,20,'#fff4c8','center','#3a3a7a',5)})
 // 星光結晶
 for(const c of dg.cry){let L=c.lit,cy=c.y,cx=c.x
  ctx.save();ctx.globalCompositeOperation='lighter';glow(cx,cy-80,L?150:90,L?'#ffe27aaa':'#8ae8ff66');ctx.restore()
  oval(cx,cy-4,DGC.crystalR,DGC.crystalR*.26,L?'#ffe27a55':'#8ae8ff33',0,L?'#ffe27a':'#8ae8ff',3)
  ctx.save();ctx.translate(cx,cy-80+sin(t*2+cx)*6);ctx.beginPath();ctx.moveTo(0,-62);ctx.lineTo(28,0);ctx.lineTo(0,52);ctx.lineTo(-28,0);ctx.closePath();fill(L?'#fff4c8':'#bff4ff',L?'#c8901a':'#3a7ab8',4);ctx.beginPath();ctx.moveTo(0,-62);ctx.lineTo(9,0);ctx.lineTo(0,52);fill(null,'#ffffffcc',2);ctx.restore()
  if(c.ch>0&&!L){ctx.beginPath();ctx.arc(cx,cy-80,48,-pi/2,-pi/2+pi*2*c.ch/DGC.channel);fill(null,'#ffffff',7)}
  if(dg.state==='event'&&!L&&Math.abs(x-cx)<700)txt(c.ch>0?'點亮中…':'站過來點亮',cx,cy-170,18,'#fff4c8','center','#3a3a7a',4)}
 // 首領蓄力：星杖發光
 {let b=dg.boss;if(b&&b.h>0&&dg.warns.some(w=>clock<w.t1&&clock>=w.t0)){let f=x<b.x?-1:1,sx=b.x+f*90,sy=b.y-290,p=.6+.4*sin(t*18);ctx.save();ctx.globalCompositeOperation='lighter';glow(sx,sy,90*p,'#ffe27acc');ctx.restore();star(sx,sy,22*p,'#ffffff')}}
 // 首領預警
 for(const w of dg.warns){let p=Math.max(0,Math.min(1,(clock-w.t0)/(w.t1-w.t0))),pre=clock<w.t1
  if(clock<w.t0)continue
  if(w.k==='rect'&&pre){ctx.save();ctx.globalAlpha=w.second?.55:1;box(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0,18,'rgba(255,70,60,'+(.12+.22*p)+')');
   let fw=(w.x1-w.x0)*p;box(w.dir>0?w.x0:w.x1-fw,w.y1-26,fw,22,10,'#ff5a3acc');ctx.setLineDash([18,12]);box(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0,18,null,'#3a0a10',8);box(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0,18,null,'#ffe27a',4);ctx.setLineDash([]);ctx.restore()
   txt(w.second?'!!':'!',(w.x0+w.x1)/2,w.y0-20,46+6*sin(t*30),'#fff59e','center','#ba2329',8)}
  else if(w.k==='circle'&&pre){oval(w.cx,w.cy-4,w.r,w.r*.3,'rgba(255,80,60,.18)',0,'#3a0a10',8);oval(w.cx,w.cy-4,w.r,w.r*.3,null,0,'#ffe27a',4);oval(w.cx,w.cy-4,w.r*p,w.r*.3*p,'rgba(255,90,60,.45)');star(w.cx,w.cy-30-20*p,10+6*p,'#fff59e')}
  else if(w.k==='cast'&&pre){ctx.beginPath();ctx.arc(w.cx,w.cy-200,70,-pi/2,-pi/2+pi*2*p);fill(null,'#ffe27a',8);txt('召喚',w.cx,w.cy-200,20,'#fff4c8','center','#3a3a7a',4)}
  else if(w.k==='wave'){if(pre){ctx.save();ctx.globalAlpha=.35+.35*p;box(DGL.bossL,640,DGL.bossR-DGL.bossL,48,14,'rgba(255,90,60,.35)','#ffe27a',4);ctx.restore();for(let k=0;k<8;k++){let o=((t*260+k*120)%960);for(const d of [-1,1]){let ax=w.x0+d*o;if(ax<DGL.bossL||ax>DGL.bossR)continue;ctx.save();ctx.translate(ax,664);ctx.scale(d,1);ctx.beginPath();ctx.moveTo(-14,-14);ctx.lineTo(8,0);ctx.lineTo(-14,14);fill(null,'#fff59e',6);ctx.restore()}}txt('跳起來或上平台！',x,y-235,26,'#fff59e','center','#ba2329',6)}
   else{let s=DGC.wave.speed*(clock-w.t1);for(const d of [-1,1]){let fx=w.x0+d*s;if(fx<DGL.bossL||fx>DGL.bossR)continue;ctx.save();ctx.globalCompositeOperation='lighter';glow(fx,650,90,'#ffe27aaa');ctx.restore();box(fx-16,600,32,88,14,'#fff4c8','#ffb03a',4)}}}}
 // 打擊特效
 for(const f of dgFx){let a=(clock-f.t)/(f.life||.6)
  if(f.k==='slash'){ctx.save();ctx.globalAlpha=1-a;box(f.x0,f.y-24,f.x1-f.x0,48,24,'#fff4c8');box(f.x0,f.y-8,f.x1-f.x0,16,8,'#ffffff');ctx.restore()}
  else if(f.k==='pillar'){ctx.save();ctx.globalAlpha=1-a;ctx.globalCompositeOperation='lighter';box(f.x-f.r*.45,f.y-520,f.r*.9,520,f.r*.4,'#ffe27a88');box(f.x-f.r*.18,f.y-520,f.r*.36,520,f.r*.18,'#ffffff');ctx.restore()}}
 // 自己的標記（未來多人時，隊友用不同顏色）
 ctx.beginPath();ctx.moveTo(x-12,y-196);ctx.lineTo(x+12,y-196);ctx.lineTo(x,y-180);ctx.closePath();fill('#ffd24a','#5a3a1a',3)
 // 星落光環外觀
 if(dgSave.cos&&dgSave.cosOn){for(let k=0;k<6;k++){let q=t*1.6+k*1.047;star(x+cos(q)*46,y-150+sin(q)*12,6,'#ffe27a')}}}
// 星落光環在所有地圖都會顯示（在 game.js 畫完主角後呼叫）
function drawCosmetic(t){if(mapId===DG_ID||!dgSave.cos||!dgSave.cosOn)return;for(let k=0;k<6;k++){let q=t*1.6+k*1.047;star(x+cos(q)*46,y-150+sin(q)*12,6,'#ffe27a')}}
// 畫面上方的副本資訊（螢幕座標）
function drawDungeonHUD(t){if(mapId!==DG_ID||!dg||portrait||modal)return
 let W=touchUI?640:560,X=VW/2-W/2,Y=touchUI?128:18,H=touchUI?96:84,tm=dg.state==='prep'?0:Math.round((dg.state==='clear'?dg.tEnd:clock)-dg.t0)
 hudPanel(X,Y,W,H,16,'e8')
 lbl('星落聖殿・普通',X+18,Y+24,touchUI?22:19,UI.ink,'left',900);lbl((tm/60|0)+':'+String(tm%60).padStart(2,'0')+'　倒下 '+dg.deaths,X+W-18,Y+24,touchUI?20:17,UI.mute,'right',800)
 let left=mobs.filter(m=>m.dg==='trash'||m.dg==='elite').length,lit=dg.cry.filter(c=>c.lit).length
 let goal=dg.state==='prep'?'準備好了就往右走，穿過星門開始挑戰':dg.state==='run'?'清除遺跡守衛　剩 '+left+' 隻':dg.state==='event'?'點亮星光結晶 '+lit+' / 3'+(dg.evT?'　剩 '+Math.max(0,Math.ceil(dg.evT-clock))+' 秒':''):dg.state==='bwait'?'進入聖殿深處':dg.state==='boss'?'打倒星殿守護貓':'通關！'
 lbl(goal,X+18,Y+H-24,touchUI?22:18,dg.state==='event'&&dg.evT&&dg.evT-clock<6?'#d83a4a':'#c8602a','left',900)}
// ---------- 面板 ----------
function dgTravelHTML(){let ub=(t,on)=>'<button class="'+(on?'cta':'ghost')+'" '+(on?'data-dgenter':'disabled')+'>'+t+'</button>'
 return '<div class=dgcard><div class=dgart><b>貓咪遺跡・星落聖殿</b><small>漂浮在雲海裡的古代貓咪聖殿</small></div>'
  +'<ul class=dgfacts><li><span>人數</span><b>3～4 人副本（也可以單人挑戰）</b></li><li><span>怪物等級</span><b>Lv.'+dgLv()+'（跟著你的等級，最低 '+DGC.lvMin+'）</b></li><li><span>流程</span><b>小怪與精英 → 星光結晶機關 → 首領「星殿守護貓」</b></li>'
  +'<li><span>獎勵</span><b>金幣、裝備、星落結晶、副本專屬裝、稀有外觀</b></li><li><span>紀錄</span><b>通關 '+dgSave.clears+' 次'+(dgSave.best?'　最快 '+(dgSave.best/60|0)+':'+String(dgSave.best%60).padStart(2,'0'):'')+'　星落結晶 '+dgSave.mat+'</b></li></ul>'
  +'<div class=dgdiff><button class="on">普通</button><button disabled>惡夢（之後開放）</button><button disabled>地獄（之後開放）</button></div>'
  +'<div class=dgbtns><button class="cta" data-mpopen '+(BS.offline?'disabled':'')+'>組隊挑戰（3～4 人）</button>'+ub('單人挑戰',1)+'</div>'
  +'<p class=note>'+(BS.offline?'離線模式不能組隊，登入帳號後才能和朋友一起挑戰。':'在主城建立或加入隊伍，大家準備好後由隊長出發。每支隊伍有自己的副本，掉寶每人各自拿。')+'</p></div>'}
function dgHTML(){let c=DGC.reward.craft,can=dgSave.mat>=c
 let body='<p class=note>星落結晶 <b>'+dgSave.mat+'</b> 個。每打倒一次星殿守護貓都會拿到，精英怪會多給。</p>'
  +'<div class=dgshop>'+DG_UNIQ.map(U=>'<div class=dgu><b>'+U.name+'</b><small>'+Object.fromEntries(SLOTS)[U.slot]+'・'+U.d+'</small></div>').join('')+'</div>'
  +'<div class=dgbtns><button class="cta" data-dgcraft '+(can?'':'disabled')+'>用 '+c+' 個星落結晶換一件（隨機）</button>'
  +(dgSave.cos?'<button class="ghost" data-dgcos>星落光環：'+(dgSave.cosOn?'顯示中':'隱藏')+'</button>':'<button class="ghost" disabled>星落光環（首領低機率掉落）</button>')+'</div>'
 return win('遺跡引導貓 星婆','星落結晶交換',body,'<span class=keys>交換的裝備等級 = 副本怪物等級 + 2</span>')}
function dgEndHTML(){if(!dg)return'';let tm=dg.time||0
 let body='<div class=dgend><b class=dgok>通關！</b><p>時間 '+(tm/60|0)+':'+String(tm%60).padStart(2,'0')+'　倒下 '+dg.deaths+' 次　擊敗精英 '+dg.elites+' 隻</p><ul>'+(dg.got||[]).map(([a,b,c])=>'<li><span>'+a+'</span><b style="color:'+c+'">'+b+'</b></li>').join('')+'</ul><p class=note>獎勵是你自己的，掉在地上的裝備只有你看得到。</p></div>'
 return win('星落聖殿','普通・通關獎勵',body,dg.mp?'<button class="ghost" data-dgleave>回城（隊伍保留）</button>'+(MP.leader===MP.me?'<button class="cta" data-mpend>結束這場，回隊伍準備再戰</button>':''):'<button class="ghost" data-dgleave>回城</button><button class="cta" data-dgenter>重新挑戰</button>')}
function dgFxHTML(){const o=[['full','完整'],['simple','簡化'],['fade','半透明']]
 return '<div class="settings-card"><div class="settings-line"><b>隊友技能特效</b></div><div class=dgfx>'+o.map(([k,n])=>'<button class="'+(dgSave.fx===k?'cta':'ghost')+'" data-dgfx="'+k+'">'+n+'</button>').join('')+'</div><small>組隊時套用在隊友的技能與普攻上。你自己的技能、首領預警和平台邊緣一律清楚顯示。</small></div>'}
function dgClick(b){let d=b.dataset
 if(d.dgenter!=null){dgEnter();return true}
 if(d.dgleave!=null){dgLeave();return true}
 if(d.glow!=null){gfxToggle();display();return true}
 if(d.dgfx){dgSave.fx=d.dgfx;save();display();return true}
 if(d.dgcos!=null){dgSave.cosOn=dgSave.cosOn?0:1;save();display();return true}
 if(d.dgcraft!=null){if(dgSave.mat<DGC.reward.craft)return true;if(bag.length>=BAG_MAX){note='背包滿了';display();return true}
  dgSave.mat-=DGC.reward.craft;let it=makeDgUnique(dgLv()+2);bag.push(it);sfx('drop',4);note='換到了 '+it.name;save();display();return true}
 return false}
