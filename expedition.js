// 貓咪大遠征（單人版）：一場 15 分鐘。
// 從營地出發，自己選要去哪個區域（花園、沙漠、工廠、火山，越危險獎勵越好）。
// 場內：打怪累積「遠征經驗」→ 升級選祝福（可疊加）；事件、精英、寶箱給「星屑」與「遺物」；祭壇用星屑換遺物。
// 時間到全體傳送到首領房，打倒「星落貓王」才算成功。倒下一次會被鳳凰羽毛救起，再倒就結束。
// 場內成長每場重來；帶回來的是副本徽章、裝備、金幣與貓掌點。原本的角色、裝備、存檔都不會被改動。
// 在 rooms.js 之後、game.js 之前載入。
const EX_ID=31,EX_TIME=900,EX_LV=10
const EX_ZONES=[
 {k:'garden',map:13,name:'貓薄荷花園',star:1,lv:0,hp:1},
 {k:'desert',map:15,name:'金字塔沙漠',star:2,lv:2,hp:1.15},
 {k:'factory',map:14,name:'罐頭工廠',star:2,lv:2,hp:1.15},
 {k:'volcano',map:16,name:'熔岩火山',star:3,lv:4,hp:1.35}]
const EX_BL=[
 {k:'dmg',n:'利爪',d:'所有傷害 +12%',max:5},{k:'cast',n:'疾風',d:'攻擊與施放速度 +12%',max:5},{k:'crit',n:'貓眼',d:'暴擊率 +8%',max:4},
 {k:'hp',n:'厚毛',d:'最大生命 +15%，並回滿生命',max:5},{k:'leech',n:'吸血爪',d:'吸血 +2%',max:4},{k:'spd',n:'貓步',d:'移動速度 +10%',max:3},
 {k:'aoe',n:'大範圍',d:'技能範圍 +15%',max:4},{k:'kill',n:'飽餐一頓',d:'打倒敵人回復 2% 生命',max:3},{k:'xp',n:'好學',d:'遠征經驗 +25%',max:3},
 {k:'gold',n:'招財',d:'星屑掉落 +30%',max:3}]
const EX_RL=[
 {k:'bell',n:'雷鳴鈴鐺',ic:'🔔',d:'命中時 12% 機率放出連鎖閃電'},{k:'paw',n:'爆裂肉球',ic:'🐾',d:'打倒敵人時爆炸，波及周圍'},
 {k:'feather',n:'鳳凰羽毛',ic:'🪶',d:'多一次倒下後復活的機會'},{k:'hourglass',n:'狂熱沙漏',ic:'⏳',d:'生命低於一半時，傷害 +35%'},
 {k:'first',n:'先手之爪',ic:'⚡',d:'對滿血的敵人傷害 +60%'},{k:'thorn',n:'荊棘毛',ic:'🌵',d:'受傷時對周圍敵人反擊'},
 {k:'heart',n:'貓咪之心',ic:'💗',d:'每 20 秒回復 15% 生命'},{k:'magnet',n:'星屑磁鐵',ic:'🧲',d:'事件、寶箱給的星屑加倍'},
 {k:'boss',n:'屠王之牙',ic:'👑',d:'對首領傷害 +30%'}]
const EX_AFF={fire:{n:'燃燒的',c:'#ff7a2a'},blink:{n:'瞬移的',c:'#b07aff'},split:{n:'分裂的',c:'#5ad0ff'}}
let exRun=null,exSave={runs:0,wins:0,bestLv:0,bestT:0},exLoading=0,exHeartT=0
const exIn=()=>!!(exRun&&mapId===EX_ID&&!exRun.ended)
const exB=k=>exIn()?(exRun.bl[k]||0):0
const exR=k=>!!(exIn()&&exRun.rl.includes(k))
function exSaveData(){return exSave}
function exLoad(v){exSave={runs:0,wins:0,bestLv:0,bestT:0};if(v&&typeof v==='object')for(const k in exSave)if(Number.isInteger(v[k])&&v[k]>=0)exSave[k]=Math.min(v[k],1e7)}
const exNeed=()=>5+exRun.lv*3
function exBanner(s,c='#ffe27a'){if(exRun)exRun.banner={s,c,t:clock}}
// ---------- 地圖 ----------
function exLay(W){let st=[[0,W,688]],ld=[],tops=[]
 for(let a=520;a<W-700;a+=Math.round(640+Math.random()*240)){let w=Math.round(320+Math.random()*160);st.push([a,a+w,480]);ld.push([a+36,480])
  if(Math.random()<.65){let b=a+50;st.push([b,b+250,300]);ld.push([b+44,300,480]);tops.push(b+150)}}
 if(!tops.length){st.push([W-900,W-650,300]);ld.push([W-860,300]);tops.push(W-775)}
 return {stages:st,ladders:ld,tops}}
function exBuild(where){let s=exRun,L=level
 if(where==='hub'){let src=maps[21],W=2600
  maps[EX_ID]={name:'遠征營地',sub:'選一個區域出發',lv:[L,L],style:src.style,art:src.art,filter:src.filter||'',bg:src.bg||'',sky:21,mobs:[],width:W,start:1300,stages:[[0,W,688],[1050,1550,470]],ladders:[[1100,470]],chests:[],npcs:[],portals:[],spawn(){}}
  s.gates=[...EX_ZONES.map((z,i)=>({x:[480,860,1740,2120][i],z:i})),{x:1300,boss:1}];return}
 if(where==='boss'){let src=maps[22],W=Math.max(1900,Math.round(VW)+240)
  maps[EX_ID]={name:'星落王座',sub:'最終首領',lv:[L+3,L+3],style:src.style,art:src.art,filter:src.filter||'',bg:src.bg||'',sky:22,mobs:['knight'],width:W,start:240,stages:[[0,W,688]],ladders:[],chests:[],npcs:[],portals:[],spawn(){exSpawnBoss(this)}}
  s.gates=[];return}
 let z=EX_ZONES[where],src=maps[z.map],st=s.zs[z.k]||(s.zs[z.k]={...exLay(4200),open:[],guard:0,shrine:0})
 maps[EX_ID]={name:z.name,sub:'危險度 '+'★'.repeat(z.star),lv:[L+z.lv,L+z.lv+2],style:src.style,art:src.art,filter:src.filter||'',bg:src.bg||'',sky:z.map,ranged:src.ranged,mobs:src.mobs,width:4200,start:300,stages:st.stages,ladders:st.ladders,chests:[],npcs:[],portals:[],spawn(){exSpawnZone(this,z,st)}}
 s.gates=[{x:150,hub:1}]}
function exMob(type,xx,yy,r,once){mob(type,xx,yy,r);let m=mobs.at(-1);m.exm=1;if(once)m.exOnce=1;return m}
function exSpawnZone(M,z,st){let T=M.mobs,W=M.width
 for(let xx=620,j=0;xx<W-220;xx+=Math.round(250+Math.random()*110),j++){let m=exMob(T[j%T.length],xx,688,.82+.06*(j%3));m.max=m.h=Math.round(m.max*z.hp);m.base.max=Math.round(m.base.max*z.hp)}
 for(const [l,r,b] of M.stages.slice(1))if(b===480){let m=exMob(T[0],(l+r)/2,480,.85);m.max=m.h=Math.round(m.max*z.hp);m.base.max=m.max}
 if(!st.guard){let p=M.stages.filter(s=>s[2]===480).at(-1);exElite(T[1%T.length],p?(p[0]+p[1])/2:W-500,p?480:688,'guard')}
 exRun.shrineX=Math.round(W*.5)}
function exElite(type,xx,yy,tag){let m=exMob(type,xx,yy,.95,1);m.fixElite=1;m.asnMap=1;roll(m);m.max=m.h=Math.round(m.base.max*4.2);m.xp*=2
 let ks=Object.keys(EX_AFF),a=yy===688?ks[Math.floor(Math.random()*3)]:Math.random()<.5?'fire':'split';m.aff=a;m.affT=clock+2;m.exTag=tag;return m}
function exSpawnBoss(M){let W=M.width,b=exMob('knight',W-520,688,1.7,1);b.tb=1;b.asnMap=1;b.fixElite=0;asnRoll(b);b.name='星落貓王';b.lo=280;b.hi=W-280
 b.max=b.h=Math.round(b.max*1.6);b.dmg=Math.round(b.dmg*1.15);b.exBoss=1;exRun.boss=b;exRun.bz={rain:clock+5,adds:clock+12,warns:[]}}
function exGo(where,ax){exLoading=1;exRun.where=where;exBuild(where);loadMap(EX_ID,ax);exLoading=0;exRun.ev=null;exRun.fires=[];exRun.nextEv=clock+(where==='hub'||where==='boss'?9e9:35+Math.random()*20)
 if(typeof where==='number')exBanner(EX_ZONES[where].name+'　危險度 '+'★'.repeat(EX_ZONES[where].star),'#ffe9b0')}
// ---------- 開始／結束 ----------
function exStart(){if(level<EX_LV)return
 exRun={t0:clock,end:clock+EX_TIME,lv:1,xp:0,picks:0,bl:{},rl:[],shards:0,lives:1,kills:0,elites:0,events:0,zs:{},ended:false,warned:{},where:'hub'}
 hp=maxHP();exGo('hub');openPanel('');exBanner('貓咪大遠征開始！　'+Math.round(EX_TIME/60)+' 分鐘後全員傳送到首領房','#ffe27a')}
function exToBoss(early){if(!exRun||exRun.ended||exRun.where==='boss')return;exRun.early=!!early;exRun.bossT=clock;hp=maxHP();openPanel('');flash('#e8d8ff',.4);sfx('portal');exGo('boss');exBanner(early?'提早挑戰首領！':'時間到！傳送到星落王座','#d8b8ff')}
function exFinish(win){let s=exRun;if(!s||s.ended)return;s.ended=true;s.win=win;s.time=Math.round(clock-s.t0);let mul=1+Math.max(0,s.lv-1)*.04
 let badge=win?Math.round((12+s.lv)*mul):Math.floor((4+s.lv)/2);s.badge=badge;rdSave.badges+=badge;exSave.runs++;s.items=0
 if(win){exSave.wins++;let bt=Math.round(clock-(s.bossT||clock));if(!exSave.bestT||bt<exSave.bestT)exSave.bestT=bt
  let L=level+D().lv;for(let i=0;i<2;i++){drops.push({x:x+60+i*70,y:688,t:clock,it:i===0&&Math.random()<.35?makeUnique(L+2):makeItem(L+2,2,.15)});s.items++}
  for(let i=0;i<8;i++)loot.push({x:x-140+i*40,y:688,t:clock,coin:Math.round(level*10+40)})
  if(typeof cashEarn==='function')cashEarn(30,'遠征成功');flash('#fff4c8',.5);sfx('level')}
 exSave.bestLv=Math.max(exSave.bestLv,s.lv);save();setTimeout(()=>{if(exRun&&exRun.ended)openPanel('exEnd')},win?1800:400)}
function exDeath(){if(!exIn())return false;if(exRun.lives>0){exRun.lives--;hp=maxHP();inv=3;flash('#ffd8a0',.4);burst(x,y-60,40,'#ffb03a',420,.8,6,-200);exBanner('鳳凰羽毛救了你！（剩 '+exRun.lives+' 次）','#ffb070');return true}
 hp=maxHP();inv=3;exFinish(false);return true}
function exLeave(){exRun=null;loadMap(lastTown);openPanel('')}
// ---------- 祝福、遺物 ----------
function exOffer(){let P=EX_BL.filter(b=>(exRun.bl[b.k]||0)<b.max),c=[];while(c.length<3&&P.length)c.push(P.splice(Math.floor(Math.random()*P.length),1)[0]);exRun.offer=c;if(c.length)openPanel('exPick');else exRun.picks=0}
function exRelic(){exRun.rq=(exRun.rq||0)+1}
function exRelicOpen(){let P=EX_RL.filter(r=>!exRun.rl.includes(r.k)||r.k==='feather'),c=[];while(c.length<3&&P.length)c.push(P.splice(Math.floor(Math.random()*P.length),1)[0])
 if(!c.length){exRun.rq=0;exShards(10);return}exRun.roffer=c;openPanel('exRelic')}
function exShards(n,xx,yy,src){let k=(src&&exR('magnet')?2:1)*(1+.3*exB('gold'));n=Math.max(1,Math.round(n*k));exRun.shards+=n;damage.push({x:xx??x,y:(yy??y)-150,n:'星屑 +'+n,t:clock,c:'#a8e8ff'})}
// ---------- 每幀 ----------
function exTick(dt){let s=exRun;if(!s)return
 if(mapId!==EX_ID){if(!exLoading)exRun=null;return}
 if(s.ended)return
 let left=s.end-clock
 if(s.where!=='boss'){for(const w of [180,60,10])if(left<=w&&!s.warned[w]){s.warned[w]=1;exBanner(w>=60?'還剩 '+w/60+' 分鐘就要打首領！':'10 秒後傳送！','#ffb0b0');sfx('fail')}
  if(left<=0){exToBoss(false);return}}
 // 怪物：一次性的怪打倒就移除；精英特性
 for(let i=mobs.length-1;i>=0;i--){let m=mobs[i];if(!m.exm)continue
  if(m.h<=0||m.wait>clock){if(m.aff==='split'&&!m.splitDone){m.splitDone=1;for(let k=0;k<3;k++){let c=exMob(m.type,m.x+(k-1)*60,m.y,.6,1);c.max=c.h=Math.round(m.base.max*.35);c.lo=Math.max(30,m.x-300);c.hi=m.x+300}}
   if(m.exOnce){if(m.exTag==='guard'&&s.zs[EX_ZONES[s.where]?.k])s.zs[EX_ZONES[s.where].k].guard=1;if(m.aff){s.elites++;exShards(5,m.x,m.y);exRelic()}
    if(m.exCat){s.events++;exShards(14,m.x,m.y,1);for(let k=0;k<6;k++)loot.push({x:m.x+(k-2.5)*30,y:688,t:clock,coin:Math.round(level*6+20)});exRelic();s.ev=null;s.nextEv=clock+45+Math.random()*25;exBanner('抓到寶箱兔了！','#ffe27a')}
    if(m.exBoss){removeMob3D(m.m);mobs.splice(i,1);s.boss=null;exFinish(true);continue}
    removeMob3D(m.m);mobs.splice(i,1)}
   continue}
  if(m.aff)exAff(m,dt)}
 // 火焰地面
 s.fires=(s.fires||[]).filter(f=>clock<f.until);for(const f of s.fires)if(clock>f.t+.5&&Math.abs(x-f.x)<70&&Math.abs(y-f.y)<60&&clock>=(f.hitT||0)){f.hitT=clock+.6;hurt(Math.round(f.dmg))}
 // 區域：寶箱、事件
 let z=EX_ZONES[s.where]
 if(z){let st=s.zs[z.k];for(const cx of st.tops)if(!st.open.includes(cx)&&Math.abs(x-cx)<60&&Math.abs(y-300)<40){st.open.push(cx);sfx('drop',2);burst(cx,280,30,'#ffe27a',380,.7,6,300);exShards(8,cx,300,1);if(Math.random()<.45)exRelic();else drops.push({x:cx,y:300,t:clock,it:makeItem(level+D().lv+1,1,.05)})}
  if(!s.ev&&clock>=s.nextEv)exEvent(z)
  if(s.ev)exEvTick(s.ev,dt)}
 if(s.where==='boss'&&s.boss)exBossTick(s.boss)
 if(exR('heart')&&clock>=exHeartT){exHeartT=clock+20;if(hp<maxHP()){hp=Math.min(maxHP(),hp+maxHP()*.15);damage.push({x,y:y-140,n:'貓咪之心 +15%',t:clock,c:'#ff9ab0'})}}
 if(modal)return
 if(s.picks>0){if(s.offer)openPanel('exPick');else exOffer()}
 else if(s.rq>0){if(s.roffer)openPanel('exRelic');else exRelicOpen()}}
function exAff(m,dt){if(m.wait>clock||m.h<=0)return
 if(m.aff==='fire'&&clock>=m.affT){m.affT=clock+2.2;exRun.fires.push({x:m.x,y:m.y,t:clock,until:clock+4.2,dmg:m.dmg*.45})}
 if(m.aff==='blink'){if(!m.blinkAt&&clock>=m.affT&&Math.abs(x-m.x)<700&&Math.abs(y-m.y)<120){m.blinkAt=clock+.7}
  if(m.blinkAt&&clock>=m.blinkAt){m.blinkAt=0;m.affT=clock+4.5;let nx=Math.max(80,Math.min(width-80,x-dir*130));burst(m.x,m.y-50,16,'#b07aff',300,.4,5,0);m.x=nx;m.lo=Math.max(30,nx-400);m.hi=Math.min(width-30,nx+400);burst(nx,m.y-50,20,'#d0a8ff',360,.5,5,0);sfx('zap')}}}
// ---------- 隨機事件 ----------
function exEvent(z){let s=exRun,r=Math.random(),W=width,ax=Math.max(500,Math.min(W-500,x+(dir||1)*Math.round(380+Math.random()*200)))
 if(r<.36){s.ev={k:'ring',x:ax,r:190,need:7,prog:0,until:clock+45,next:clock+1};exBanner('金色光圈出現了！站在圈裡撐 7 秒','#ffd84a')}
 else if(r<.68){let m=exMob('bunny',ax,688,.85,1);m.exCat=1;m.max=m.h=Math.round(m.base.max*6);m.reach=-1;m.xp*=6;m.lo=m.hi=ax;s.ev={k:'cat',m,until:clock+25,h:m.h};exBanner('寶箱兔出現了！25 秒內追上牠','#ffe27a')}
 else{let T=maps[EX_ID].mobs;exElite(T[0],ax,688,'inv');for(let k=0;k<3;k++)exMob(T[(k+1)%T.length],ax+(k-1)*110,688,.85,1);s.ev={k:'elite',until:clock+1};exBanner('精英怪來襲！打倒牠拿遺物','#ff8a9a')}}
function exEvTick(e,dt){let s=exRun
 if(e.k==='ring'){let inside=Math.abs(x-e.x)<e.r&&Math.abs(y-688)<120
  if(inside)e.prog+=dt
  if(clock>=e.next){e.next=clock+3;let T=maps[EX_ID].mobs;for(let k=0;k<3;k++){let m=exMob(T[k%T.length],e.x+(k%2?1:-1)*(e.r+120+k*40),688,.85,1);m.lo=e.x-500;m.hi=e.x+500}}
  if(e.prog>=e.need){s.ev=null;s.events++;s.nextEv=clock+45+Math.random()*25;exShards(12,e.x,688,1);exRelic();s.xp+=12;exXp();burst(e.x,640,50,'#ffe27a',520,.9,6,-150);exBanner('光圈挑戰成功！','#ffe27a');sfx('level')}
  else if(clock>e.until){s.ev=null;s.nextEv=clock+40+Math.random()*20;exBanner('光圈消失了……','#c8c0d8')}}
 else if(e.k==='cat'){let m=e.m
  if(!mobs.includes(m)){s.ev=null;s.nextEv=clock+45+Math.random()*25;return}
  if(clock>e.until){removeMob3D(m.m);mobs.splice(mobs.indexOf(m),1);s.ev=null;s.nextEv=clock+40+Math.random()*20;exBanner('寶箱兔逃走了……','#c8c0d8');return}
  if(m.wait>clock||m.h<=0)return
  if(m.h<e.h){e.h=m.h;e.stun=clock+.45}
  let d=Math.sign(m.x-x)||1,near=Math.abs(m.x-x)<560,nx=m.x+(clock<e.stun?0:near?d*190:Math.sin(clock*2)*40)*dt
  if(nx<70||nx>width-70)nx=Math.max(70,Math.min(width-70,nx));m.x=nx;m.lo=m.hi=nx;m.dir=d}
 else if(e.k==='elite'&&clock>e.until){s.ev=null;s.nextEv=clock+50+Math.random()*25}}
// ---------- 首領：本身三招（衝刺、地刺、跳砸）＋星星雨＋狂暴時召喚 ----------
function exBossTick(b){let B=exRun.bz,ph2=b.h<b.max*.5
 if(b.wait>clock||b.h<=0)return
 if(clock>=B.rain){B.rain=clock+(ph2?6:8.5);let xs=[x];for(let k=0;k<(ph2?6:4);k++)xs.push(200+Math.random()*(width-400));for(const sx of xs)B.warns.push({x:sx,t:clock+1.25})}
 B.warns=B.warns.filter(w=>{if(clock<w.t)return true;rings.push({x:w.x,y:676,t:clock,r:100,c:'#c8a4ff'});burst(w.x,660,18,'#e0c8ff',380,.5,5,300);if(Math.abs(x-w.x)<90&&Math.abs(y-688)<150)hurt(Math.round(b.dmg*1.1));return false})
 if(ph2&&!B.rage){B.rage=1;exBanner('星落貓王狂暴了！','#ff8aa8');flash('#ff8aa8',.3)}
 if(ph2&&clock>=B.adds){B.adds=clock+14;for(let k=0;k<3;k++){let m=exMob(['knight','bunny','knight'][k],k%2?120:width-120,688,.75,1);m.max=m.h=Math.round(m.base.max*1.2)}}}
// ---------- 經驗 ----------
function exXp(){let s=exRun;while(s.xp>=exNeed()){s.xp-=exNeed();s.lv++;s.picks++;burst(x,y-60,26,'#a8e8ff',360,.6,5,-100);exBanner('遠征等級 '+s.lv+'！選一個祝福','#a8e8ff');sfx('ok')}}
// ---------- ↑ 鍵 ----------
function exUp(){if(!exIn())return false
 let g=(exRun.gates||[]).find(o=>Math.abs(o.x-x)<90&&y>=680);if(g){sfx('portal');flash('#bfefff',.3)
  if(g.hub)exGo('hub',typeof exRun.where==='number'?[480,860,1740,2120][exRun.where]:1300)
  else if(g.boss)openPanel('exBossAsk');else exGo(g.z);return true}
 if(EX_ZONES[exRun.where]&&Math.abs(x-exRun.shrineX)<90&&y>=680){openPanel('exShrine');return true}
 return false}
const exShrineCost=()=>{let z=exRun.zs[EX_ZONES[exRun.where].k];return 12+(z.shrine||0)*10}
// ---------- 畫面 ----------
function exDraw(t){let s=exRun;if(!s||mapId!==EX_ID)return
 for(const g of s.gates||[]){let near=Math.abs(g.x-x)<90,z=EX_ZONES[g.z],c=g.boss?'#c08aff':g.hub?'#7ad8ff':['#7ae07a','#ffc85a','#9ab8d8','#ff7a4a'][g.z]
  glow(g.x,590,120,c+'40');box(g.x-72,460,144,228,64,'#2a2236',c,6);box(g.x-58,476,116,212,54,near?'#4a3e5e':'#1e1828')
  let swirl=t*2;for(let k=0;k<3;k++)oval(g.x,580,40-k*10+Math.sin(swirl+k)*4,62-k*14,null,0,c,3)
  let n=g.boss?'星落王座':g.hub?'回營地':z.name;txt(n,g.x,436,22,'#fff','center',c,5)
  if(z){txt('★'.repeat(z.star),g.x,410,18,'#ffe27a','center','#3a2a1a',4);if(s.zs[z.k]&&s.zs[z.k].open.length)txt('寶箱 '+s.zs[z.k].open.length+'/'+s.zs[z.k].tops.length,g.x,650,15,'#ffe8a0','center','#2a1e2e',4)}
  if(g.boss)txt('可提早挑戰',g.x,650,15,'#e8d8ff','center','#2a1e2e',4)
  if(near)txt(touchUI?'按 ▲ 進入':'按 ↑ 進入',g.x,380,19,'#fff','center','#3a2a3a',5)}
 let z=EX_ZONES[s.where]
 if(z){let st=s.zs[z.k],sx=s.shrineX,near=Math.abs(sx-x)<90
  glow(sx,600,90,'#a8e8ff40');box(sx-46,600,92,88,12,'#3a3a5a','#a8e8ff',4);box(sx-30,560,60,44,8,'#5a5a8a','#a8e8ff',3);oval(sx,540,20+Math.sin(t*3)*3,20+Math.sin(t*3)*3,'#d8f4ff',0,'#7ac8ff',3)
  txt('遺物祭壇',sx,500,20,'#e8f8ff','center','#2a3a5a',5);txt('星屑 '+exShrineCost(),sx,476,16,'#a8e8ff','center','#1a2a3a',4);if(near)txt(touchUI?'按 ▲ 使用':'按 ↑ 使用',sx,450,18,'#fff','center','#3a2a3a',5)
  for(const cx of st.tops){if(st.open.includes(cx))continue;let b=Math.sin(t*3+cx)*3;glow(cx,270,60,'#ffe27a55');box(cx-26,262+b,52,36,8,'#b8742a','#ffe27a',4);box(cx-26,262+b,52,12,6,'#d89a3a');oval(cx,282+b,5,5,'#fff3a0')}}
 for(const f of s.fires||[]){let a=Math.min(1,(clock-f.t)/.5)*Math.min(1,(f.until-clock)/.6),on=clock>f.t+.5;ctx.save();ctx.globalAlpha=a*.85;oval(f.x,f.y-4,70,18,on?'rgba(255,110,30,.45)':'rgba(255,110,30,.18)',0,'#ff7a2a',3);if(on)for(let k=0;k<4;k++){let fx=f.x-48+k*32,h=20+Math.sin(clock*12+k*2+f.x)*8;oval(fx,f.y-10-h/2,9,h/2,'#ffb03a')}ctx.restore()}
 let e=s.ev;if(e&&e.k==='ring'){let u=e.prog/e.need,p=.6+.4*Math.sin(t*6);ctx.save();ctx.globalAlpha=.9;oval(e.x,680,e.r,34,'rgba(255,216,74,'+(.14+p*.12)+')',0,'#ffd84a',5);oval(e.x,680,e.r*u,34*u,'rgba(255,240,160,.35)');ctx.restore()
  box(e.x-90,560,180,18,9,'#3a2a1a');box(e.x-88,562,176*u,14,7,'#ffd84a');txt('光圈 '+Math.ceil(Math.max(0,e.need-e.prog))+' 秒',e.x,540,20,'#fff4c0','center','#5a3a1a',5)}
 if(e&&e.k==='cat'&&mobs.includes(e.m)){let m=e.m;txt('寶箱兔 '+Math.ceil(e.until-clock)+' 秒',m.x,m.y-m.top*m.r-46,20,'#ffe27a','center','#5a3a1a',5);glow(m.x,m.y-50,70,'#ffe27a44')}
 for(const m of mobs){if(!m.aff||m.h<=0||m.wait>clock)continue;let A=EX_AFF[m.aff];txt(A.n+(kinds[m.type]?kinds[m.type].n:''),m.x,m.y-m.top*m.r-78,18,'#fff','center',A.c,5)
  if(m.blinkAt){let u=1-(m.blinkAt-clock)/.7,tx=Math.max(80,Math.min(width-80,x-dir*130));ctx.save();ctx.globalAlpha=.5+.4*Math.sin(clock*30);oval(tx,684,60*u+10,16,'rgba(176,122,255,.35)',0,'#b07aff',3);ctx.restore()}}
 if(s.bz)for(const w of s.bz.warns){let u=1-Math.max(0,(w.t-clock)/1.25);oval(w.x,684,92,22,'rgba(200,164,255,.22)',0,'#a87aff',3);oval(w.x,684,92*u,22*u,'rgba(220,190,255,.4)');let fy=-60+u*720;ctx.save();ctx.translate(w.x,fy);star(0,0,18,'#fff2c0');ctx.restore()}}
function exHud(){let s=exRun;if(!s||mapId!==EX_ID||portrait||modal)return
 let left=Math.max(0,s.end-clock),mm=Math.floor(left/60),ss=String(Math.floor(left%60)).padStart(2,'0'),W=Math.min(VW-520,660),X=VW/2-W/2,Y=touchUI?120:104,boss=s.where==='boss'
 hudPanel(X,Y,W,64,14,'f0')
 lbl(boss?'⚔ 首領戰':'⏳ '+mm+':'+ss,X+20,Y+22,26,left<60&&!boss?'#d83a4a':'#5a3a6a','left',900)
 lbl(maps[EX_ID].name,X+W-20,Y+22,18,'#7a5a6a','right',800)
 lbl('遠征 Lv.'+s.lv,X+20,Y+48,15,'#3a6a9a','left',900);box(X+116,Y+42,190,12,6,'#e0d8e8');box(X+116,Y+42,190*Math.min(1,s.xp/exNeed()),12,6,'#5ab0ff')
 lbl('星屑 '+s.shards+'　羽毛 '+s.lives,X+W-20,Y+48,16,'#4a5a7a','right',900)
 if(s.rl.length)lbl(s.rl.map(k=>EX_RL.find(r=>r.k===k).ic).join(''),X+330,Y+48,16,'#5a3a2a','left',800)
 let B=s.banner;if(B&&clock-B.t<2.8){let a=Math.min(1,(2.8-(clock-B.t))*2);ctx.save();ctx.globalAlpha=a;txt(B.s,VW/2,touchUI?300:290,34,B.c,'center','#2a1a34',8);ctx.restore()}
 if(boss&&s.boss){let b=s.boss,w=Math.min(760,VW-300),bx=VW/2-w/2,by=touchUI?236:220;txt('星落貓王'+(b.h<b.max*.5?'・狂暴':''),VW/2,by-14,24,'#ffe0f0','center','#3a1a3a',6);box(bx,by,w,20,10,'#2a1a2a');box(bx+2,by+2,(w-4)*Math.max(0,b.h/b.max),16,8,b.h<b.max*.5?'#ff4a7a':'#c87aff')}}
// ---------- 面板 ----------
function exHTML(){let ok=level>=EX_LV
 let body='<p class=note>一場 '+Math.round(EX_TIME/60)+' 分鐘。從營地出發，自己選要去哪個區域：越危險，怪越強、經驗越多。</p><ul class="exrules"><li>打怪升「遠征等級」，每升一級選一個<b>祝福</b>（可以重複疊加）。</li><li>金色光圈、寶箱兔、精英怪隨機出現，打贏給<b>星屑</b>和<b>遺物</b>。高處藏著寶箱。</li><li>每個區域中間有<b>遺物祭壇</b>，用星屑換遺物。</li><li>時間到全部傳送到<b>星落王座</b>打首領（準備好也可以提早去）。</li><li>倒下一次會被鳳凰羽毛救起，再倒下就結束。</li><li>場內的等級、祝福、遺物只在這一場有效；帶回來的是副本徽章、裝備、金幣、貓掌點。</li></ul>'
  +'<p class=note>紀錄：出發 '+exSave.runs+' 次・成功 '+exSave.wins+' 次・最高遠征等級 '+exSave.bestLv+(exSave.bestT?'・最快擊敗首領 '+Math.floor(exSave.bestT/60)+':'+String(exSave.bestT%60).padStart(2,'0'):'')+'</p>'
 return win('遠征隊長','貓咪大遠征・單人',body,ok?'<button class="cta" data-exgo>出發！</button>':'<button class="ghost" disabled>Lv.'+EX_LV+' 開放</button>')}
function exPickHTML(){let s=exRun;return win('遠征等級 '+(s?s.lv:'')+'！','選一個祝福（只在這一場有效，可以疊加）','<div class="grid g3">'+(s&&s.offer||[]).map(b=>{let n=s.bl[b.k]||0;return '<button class="card rdbless" data-expick="'+b.k+'"><b>✨ '+b.n+(n?' '+'Ⅰ Ⅱ Ⅲ Ⅳ Ⅴ'.split(' ')[n]:'')+'</b><small>'+b.d+'</small><small>已有 '+n+' / '+b.max+'</small></button>'}).join('')+'</div>','')}
function exRelicHTML(){let s=exRun;return win('找到遺物！','選一個帶在身上（只在這一場有效）','<div class="grid g3">'+(s&&s.roffer||[]).map(r=>'<button class="card rdbless" data-exrelic="'+r.k+'"><b>'+r.ic+' '+r.n+'</b><small>'+r.d+'</small></button>').join('')+'</div>','')}
function exShrineHTML(){let c=exShrineCost(),ok=exRun.shards>=c;return win('遺物祭壇','用星屑換一個遺物（每次使用價格會變高）','<p class=note>你有 ✦ '+exRun.shards+' 星屑。</p>','<button class="ghost" data-exclose>先不要</button><button class="'+(ok?'cta':'ghost')+'" data-exshrine '+(ok?'':'disabled')+'>✦ '+c+' 換遺物</button>')}
function exBossAskHTML(){let left=Math.max(0,exRun.end-clock),mm=Math.floor(left/60);return win('提早挑戰首領？','星落王座','<p class=note>還有 '+mm+' 分多鐘可以練。現在進去就不能再回來練功了。</p>','<button class="ghost" data-exclose>再練一下</button><button class="cta" data-exboss>現在挑戰！</button>')}
function exEndHTML(){let s=exRun;if(!s)return '';let t=s.time||0
 let body='<div class="dgend"><span class="dgok" style="color:'+(s.win?'#5a7ad8':'#c8507a')+'">'+(s.win?'遠征成功！':'遠征失敗…')+'</span><p>時間 '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'　遠征等級 '+s.lv+'　事件 '+s.events+' 次　精英 '+s.elites+' 隻</p><ul><li><span>副本徽章</span><b>+'+s.badge+'</b></li><li><span>掉落裝備</span><b>'+(s.items||0)+' 件</b></li><li><span>這場的遺物</span><b>'+(s.rl.map(k=>EX_RL.find(r=>r.k===k).n).join('、')||'無')+'</b></li></ul><p class=note>副本徽章可以在副本管理員那裡兌換。'+(s.win?'地上的裝備記得撿。':'')+'</p></div>'
 return win('貓咪大遠征','結算',body,'<button class="ghost" data-exleave>回城</button><button class="cta" data-exagain>再出發一次</button>')}
function exClick(b){let d=b.dataset
 if(d.exgo!=null){exStart();return true}
 if(d.expick){let s=exRun;if(s&&s.offer&&s.offer.some(o=>o.k===d.expick)){s.bl[d.expick]=(s.bl[d.expick]||0)+1;if(d.expick==='hp')hp=maxHP();s.offer=null;s.picks--}openPanel('');return true}
 if(d.exrelic){let s=exRun;if(s&&s.roffer&&s.roffer.some(o=>o.k===d.exrelic)){if(d.exrelic==='feather')s.lives++;if(!s.rl.includes(d.exrelic))s.rl.push(d.exrelic);s.rq--;s.roffer=null}openPanel('');return true}
 if(d.exshrine!=null){let c=exShrineCost();if(exRun&&exRun.shards>=c){exRun.shards-=c;exRun.zs[EX_ZONES[exRun.where].k].shrine++;openPanel('');exRelic()}return true}
 if(d.exboss!=null){exToBoss(true);return true}
 if(d.exclose!=null){openPanel('');return true}
 if(d.exleave!=null){exLeave();return true}
 if(d.exagain!=null){exRun=null;exStart();return true}
 if(d.exquit!=null){if(exRun&&!exRun.ended){openPanel('');exFinish(false)}return true}
 return false}
// 遠征隊長放進每座主城（排在副本管理員旁邊）
function exAddNpcs(){for(const t of TOWNS){let M=maps[t];if(!M||!M.npcs)continue;let used=[...M.npcs.map(n=>n.x),...(M.portals||[]).map(p=>p.x),M.stone||-999,M.rift||-999],xx=null
 for(let c=M.start+260;c<M.width-200;c+=90)if(used.every(u=>Math.abs(u-c)>150)){xx=c;break}
 if(xx!=null)M.npcs.push({x:xx,name:'遠征隊長',role:'ex',look:{kind:'tabby',cloth:'#2a5a8a',scarf:'#ffb03a'},line:'十五分鐘，練到多強就打多強。準備好就出發吧！'})}}
function exInit(){exAddNpcs()
 {const f=stat;stat=function(k){let v=f(k);if(exIn()){if(k==='crit')v+=8*exB('crit');if(k==='cast')v+=12*exB('cast');if(k==='leech')v+=2*exB('leech');if(k==='spd')v+=10*exB('spd');if(k==='aoe')v+=15*exB('aoe')}return v}}
 {const f=maxHP;maxHP=function(){return Math.round(f()*(1+.15*exB('hp')))}}
 {const f=csHitMul;csHitMul=function(m,s){let k=f(m,s);if(exIn()){k*=1+.12*exB('dmg');if(exR('hourglass')&&hp<maxHP()*.5)k*=1.35;if(exR('first')&&m.h>=m.max)k*=1.6;if(exR('boss')&&m.exBoss)k*=1.3}return k}}
 {const f=csAfterHit;csAfterHit=function(m,s,n){f(m,s,n);if(exR('bell')&&s.k!==-2&&!s.nc&&Math.random()<.12)chainFrom(m.x,m.y-m.mid*m.r,3,n*.5,'#ffe04a')}}
 {const f=onKill;onKill=function(m){f(m);if(!exIn())return;let s=exRun;s.kills++;s.xp+=(m.elite||m.aff?6:1)*(1+.25*exB('xp'))*(EX_ZONES[s.where]?[1,1.25,1.25,1.6][s.where]:1);exXp()
  if(Math.random()<.06)exShards(1,m.x,m.y);if(exB('kill'))hp=Math.min(maxHP(),hp+maxHP()*.02*exB('kill'));if(exR('paw'))explode(m.x,m.y-m.mid*m.r,Math.round(stats().power*.9),'#ff9a3a',130,6,12)}}
 {const f=hurt;hurt=function(n){let h0=hp;let r=f(n);if(exR('thorn')&&hp<h0)for(const m of mobs)if(m.h>0&&m.wait<=clock&&Math.abs(m.x-x)<200&&Math.abs(m.y-y)<120)hit(m,{p:Math.round(stats().power*.8),k:-2,g:[],c:'#8ae07a'},1);return r}}
 {const f=loadMap;loadMap=function(id,ax){if(exRun&&!exLoading&&id!==EX_ID){if(!exRun.ended&&mapId===EX_ID){exBanner('遠征中不能離開！（設定裡可以放棄這場）','#ffb0b0');return}exRun=null}return f(id,ax)}}
 {const f=dgFxHTML;dgFxHTML=function(){return (exRun&&!exRun.ended&&mapId===EX_ID?'<div class="settings-card"><div class="settings-line"><b>貓咪大遠征</b><button class="ghost" data-exquit>放棄這場</button></div><small>放棄只拿得到一半的徽章。</small></div>':'')+f()}}}
