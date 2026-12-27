// 房間式副本：一場 7 間房（戰鬥／精英／機關／事件／休息，最後是首領），打完一間選下一扇門。
// 場內：每扇門標示獎勵（裝備／祝福／金幣／徽章），祝福只在這一場有效。
// 場外：通關拿「副本徽章」，在副本管理員那裡換技能點數、毛線球、暗金裝；打過才開下一個難度。
// 每個主題（貓薄荷花園、罐頭工廠……）用同一套框架，只換怪物、機關與首領。
// 在 garden.js 之後、game.js 之前載入。
const RD_ID=30
const RD_THEMES=[
 {k:'garden',map:13,name:'貓薄荷花園',lv:[30,40],trap:'garden',boss:['knight','影貓試煉官',1.35]},
 {k:'factory',map:14,name:'罐頭工廠',lv:[40,50],trap:'drop',boss:['robot','暴走罐頭機甲',1.5]},
 {k:'desert',map:15,name:'金字塔沙漠',lv:[50,60],trap:'drop',boss:['mummy','沙漠法老貓',1.5]},
 {k:'volcano',map:16,name:'熔岩火山',lv:[60,70],trap:'drop',boss:['magma','熔岩巨獸',1.45]}]
const RD_DIFF=[{n:'普通',hp:1,dmg:1,rw:1},{n:'困難',hp:1.9,dmg:1.45,rw:1.7},{n:'惡夢',hp:3.2,dmg:2,rw:2.6}]
const RD_ROOMS={fight:{n:'戰鬥房',c:'#ff8a5a'},elite:{n:'精英房',c:'#ff5a7a'},trap:{n:'機關房',c:'#7ac84a'},event:{n:'事件房',c:'#ffc83a'},rest:{n:'休息房',c:'#7ad8ff'},boss:{n:'首領房',c:'#c84aff'}}
const RD_REW={item:{n:'裝備',ic:'⚔️'},bless:{n:'祝福',ic:'✨'},coin:{n:'金幣',ic:'🪙'},badge:{n:'徽章',ic:'🏅'}}
const RD_BLESS=[
 {k:'dmg',n:'利爪',d:'傷害 +25%'},{k:'cast',n:'疾風',d:'攻擊與施放速度 +25%'},{k:'crit',n:'貓眼',d:'暴擊率 +15%'},
 {k:'multi',n:'多一隻貓',d:'技能投射物、落下物數量增加'},{k:'hp',n:'厚毛',d:'最大生命 +30%'},{k:'leech',n:'吸血爪',d:'吸血 +4%'},
 {k:'dash',n:'翻滾爆破',d:'翻滾結束時在腳下爆炸'},{k:'kill',n:'飽餐一頓',d:'擊殺回復 4% 生命'},{k:'cd',n:'時間貓',d:'刺客欄位 2、3 冷卻 −30%'},
 {k:'shield',n:'肉球護盾',d:'每 12 秒擋下一次傷害'},{k:'spd',n:'貓步',d:'移動速度 +20%'},{k:'gold',n:'招財',d:'金幣掉落 +50%'}]
const RD_SHOP=[
 {k:'sp',n:'技能點數 +1',cost:30,d:'用在技能面板升級技能（最多換 60 點）'},
 {k:'chaos',n:'混沌毛線球',cost:10,d:'重洗裝備詞綴'},{k:'exalt',n:'金色鈴鐺',cost:25,d:'替裝備加一條詞綴'},
 {k:'uniq',n:'隨機暗金裝',cost:50,d:'依目前等級產生一件暗金裝備'},{k:'cash',n:'貓掌點 +40',cost:20,d:'商城用的點數'}]
let rd=null,rdSave={badges:0,best:{},open:{},sp:0,runs:0},rdTheme=0,rdDiff=0,rdShieldT=0,rdDashWas=0
const rdHas=k=>!!(rd&&mapId===RD_ID&&rd.bless.includes(k))
function rdSaveData(){return rdSave}
function rdLoad(v){rdSave={badges:0,best:{},open:{},sp:0,runs:0};if(v&&typeof v==='object'){for(const k of ['badges','sp','runs'])rdSave[k]=Number.isInteger(v[k])&&v[k]>=0?Math.min(v[k],1e7):0;if(v.best&&typeof v.best==='object')rdSave.best={...v.best};if(v.open&&typeof v.open==='object')rdSave.open={...v.open}}}
// ---------- 房間版面（地面固定 688） ----------
const RD_LAYOUTS=[
 W=>({stages:[[0,W,688],[480,820,470],[W-820,W-480,470]],ladders:[[540,470],[W-540,470]]}),
 W=>({stages:[[0,W,688],[260,660,470],[W-660,W-260,470],[W/2-260,W/2+260,300]],ladders:[[320,470],[W-320,470],[W/2-200,300]]}),
 W=>({stages:[[0,W,688],[W/2-380,W/2+380,500],[300,700,320],[W-700,W-300,320]],ladders:[[W/2-320,500],[360,320,500],[W-360,320,500]]}),
 W=>({stages:[[0,W,688],[380,760,440],[W/2-180,W/2+180,330],[W-760,W-380,440]],ladders:[[440,440],[W/2-120,330],[W-440,440]]})]
function rdBuild(type){let T=RD_THEMES[rd.t],src=maps[T.map],W=Math.max(1900,Math.round(VW)+240),L=RD_LAYOUTS[type==='boss'||type==='rest'?0:Math.floor(Math.random()*RD_LAYOUTS.length)](W)
 maps[RD_ID]={name:T.name+'副本',sub:RD_DIFF[rd.d].n+'・第 '+(rd.i+1)+' / '+rd.total+' 間',lv:T.lv,style:src.style,art:src.art,filter:src.filter||'',bg:src.bg||'',ranged:src.ranged,mobs:src.mobs,boss:[T.boss[0],T.boss[1],T.boss[2]],width:W,start:150,...L,chests:[],npcs:[],portals:[],spawn(){rdSpawn(this)}}}
function rdMob(type,x,y,r){mob(type,x,y,r);let m=mobs.at(-1),D0=RD_DIFF[rd.d];m.rdm=1;m.asnMap=1;roll(m);m.max=m.h=Math.round(m.max*D0.hp);m.dmg=Math.round(m.dmg*D0.dmg);return m}
function rdSpawn(M){let R=rd.room,T=M.mobs,W=M.width,ups=M.stages.slice(1)
 R.waves=0;R.wave=null;gdn.flowers=[];gdn.bushes=[];gdn.ev=null;R.drops=[]
 if(R.type==='fight'||R.type==='trap'){rdWave()}
 else if(R.type==='elite'){let e=rdMob(T[0],W*.6,688,.95);e.fixElite=1;roll(e);e.max=e.h=Math.round(e.max*RD_DIFF[rd.d].hp*1.4);for(let j=0;j<4;j++)rdMob(T[j%2],W*.45+j*90,688,.82);if(RD_THEMES[rd.t].trap==='garden'){let h=rdMob('butterfly',W*.7,688,.95);h.healer=1;h.name='治癒花精';h.healT=clock+2}R.waves=9}
 else if(R.type==='event'){let m=rdMob('bunny',W*.55,688,.8);m.thief=1;m.name='偷寶兔';m.max=m.h=Math.round(m.base.max*10*RD_DIFF[rd.d].hp);m.lo=200;m.hi=W-200;m.xp*=5;R.thief=m;R.until=clock+20;for(let j=0;j<3;j++)rdMob(T[j%2],W*.3+j*300,688,.82);R.waves=9}
 else if(R.type==='boss'){let B=RD_THEMES[rd.t].boss,b=rdMob(B[0],W-520,688,B[2]);b.tb=1;b.name=B[1];b.lo=280;b.hi=W-280;b.fixElite=0;asnRoll(b);b.max=b.h=Math.round(b.max*RD_DIFF[rd.d].hp*(1+rd.i*.05));b.dmg=Math.round(b.dmg*RD_DIFF[rd.d].dmg);R.waves=9}
 else R.waves=9
 if(R.type==='trap'){if(RD_THEMES[rd.t].trap==='garden'){for(const [l,r,b] of ups)if(b<=480&&l>200)gdn.flowers.push({x:l-70,cd:0,sq:0});gdn.bushes=[{x:W*.3,next:clock+3,charge:0,puff:0},{x:W*.7,next:clock+5,charge:0,puff:0}]}else R.hz={next:clock+2.5,warns:[]}}}
function rdWave(){let R=rd.room,M=maps[RD_ID],T=M.mobs,W=M.width,ups=M.stages.slice(1),n=R.type==='trap'?5:6;R.waves++
 for(let j=0;j<n;j++){let side=j%2?W-260-Math.random()*300:260+Math.random()*300;rdMob(T[j%T.length],side,688,.82+.06*(j%3))}
 for(const [l,r,b] of ups.slice(0,R.waves===1?2:3))rdMob(T[0],(l+r)/2,b,.85)
 damage.push({x,y:y-200,n:'第 '+R.waves+' 波',t:clock,c:'#ffb0d8'})}
function rdAlive(){return mobs.filter(m=>m.rdm&&m.h>0&&m.wait<=clock&&!m.dead)}
// ---------- 開始、換房、結束 ----------
function rdStart(t,d){
 rd={t,d,i:0,total:7,bless:[],badges:0,items:0,coins:0,t0:clock,room:{type:'fight',rew:'coin'},doors:null,restUsed:false,ended:false}
 rdBuild('fight');rd.loading=1;loadMap(RD_ID,150);rd.loading=0;hp=maxHP();openPanel('');damage.push({x,y:y-200,n:RD_THEMES[t].name+'副本・'+RD_DIFF[d].n,t:clock,c:'#ffe27a'})}
function rdEnter(door){rd.i++;rd.room={type:door.type,rew:door.rew};rd.doors=null;if(door.type==='rest')rd.restUsed=true
 rdBuild(door.type);rd.loading=1;loadMap(RD_ID,150);rd.loading=0
 if(door.type==='rest'){hp=maxHP();potions+=1;damage.push({x,y:y-200,n:'休息一下：生命全滿、貓罐頭 +1',t:clock,c:'#7ad8ff'});rd.room.cleared=true;rdReward();rdMakeDoors()}}
function rdMakeDoors(){let W=maps[RD_ID].width,last=rd.i>=rd.total-2
 if(rd.i>=rd.total-1){rd.doors=[];return rdFinish(true)}
 let pool=['fight','fight','elite','trap','event'];if(!rd.restUsed&&rd.i>=2)pool.push('rest','rest')
 let rews=['item','bless','coin','badge'],D=[]
 if(last)D=[{type:'boss',rew:'badge'}]
 else for(let k=0;k<2;k++){let ty,rw;do{ty=pool[Math.floor(Math.random()*pool.length)];rw=ty==='rest'?'bless':rews[Math.floor(Math.random()*rews.length)]}while(D.some(o=>o.type===ty&&o.rew===rw));D.push({type:ty,rew:rw})}
 rd.doors=D.map((o,k)=>({...o,x:W-200-k*300}))
 damage.push({x,y:y-180,n:'房間清空！到右邊選一扇門',t:clock,c:'#ffe27a'})}
function rdReward(){let R=rd.room,L=level+D().lv,mul=RD_DIFF[rd.d].rw,X=Math.min(x+120,maps[RD_ID].width-300)
 if(R.rew==='item'){let n=R.type==='elite'?2:1;for(let i=0;i<n;i++)drops.push({x:X+i*60,y:688,t:clock,it:makeItem(L+1,rd.d?2:1,.08*mul)});rd.items+=n}
 else if(R.rew==='coin'){for(let i=0;i<6;i++)loot.push({x:X+(i-2.5)*36,y:688,t:clock,coin:Math.round((level*8+30)*mul*(rdHas('gold')?1.5:1))});rd.coins++}
 else if(R.rew==='badge'){let n=Math.round(3*mul);rd.badges+=n;damage.push({x,y:y-150,n:'副本徽章 +'+n+'（通關後入帳）',t:clock,c:'#ffd84a'})}
 else if(R.rew==='bless')rdOfferBless()
 if(R.type==='elite'&&R.rew!=='item'){drops.push({x:X,y:688,t:clock,it:makeItem(L+1,2,.1*mul)});rd.items++}
 if(R.type==='event'&&R.caught){for(let i=0;i<6;i++)loot.push({x:X+(i-2.5)*30,y:688,t:clock,coin:Math.round((level*6+20)*mul)});drops.push({x:X,y:688,t:clock,cur:'chaos'})}}
function rdOfferBless(){let P=RD_BLESS.filter(b=>!rd.bless.includes(b.k)&&!(b.k==='cd'&&!asnLine())),c=[];while(c.length<3&&P.length)c.push(P.splice(Math.floor(Math.random()*P.length),1)[0]);rd.offer=c;if(c.length)openPanel('rdBless')}
function rdFinish(win){if(!rd||rd.ended)return;rd.ended=true;rd.win=win;let T=RD_THEMES[rd.t],mul=RD_DIFF[rd.d].rw,time=Math.round(clock-rd.t0)
 let b=win?rd.badges+Math.round((8+rd.i)*mul):Math.floor(rd.badges/2);rd.gotBadges=b;rdSave.badges+=b;rdSave.runs++
 if(win){let key=T.k+rd.d;if(!rdSave.best[key]||time<rdSave.best[key])rdSave.best[key]=time;rdSave.open[T.k]=Math.max(rdSave.open[T.k]||0,Math.min(2,rd.d+1))
  let L=level+D().lv;drops.push({x:x+80,y:688,t:clock,it:Math.random()<.25+.15*rd.d?makeUnique(L+2):makeItem(L+2,2,.2*mul)});rd.items++
  if(typeof cashEarn==='function')cashEarn(Math.round(25*mul),'副本通關')
  flash('#fff4c8',.5);sfx('level')}
 rd.time=time;save();setTimeout(()=>{if(rd&&rd.ended)openPanel('rdEnd')},win?1600:300)}
function rdDeath(){if(!rd||mapId!==RD_ID||rd.ended)return false;hp=maxHP();inv=3;rdFinish(false);return true}
function rdLeave(){let back=lastTown;rd=null;loadMap(back);openPanel('')}
// ---------- 每幀 ----------
function rdTick(dt){
 if(!rd)return
 if(mapId!==RD_ID){if(!rd.loading)rd=null;return}
 let R=rd.room
 // 打死的怪直接移除（副本裡不重生）
 for(let i=mobs.length-1;i>=0;i--){let m=mobs[i];if(m.rdm&&(m.h<=0||m.wait>clock)){if(m.thief)R.caught=true;if(m.tb&&!rd.ended){mobs.splice(i,1);removeMob3D(m.m);rdFinish(true);continue}removeMob3D(m.m);mobs.splice(i,1)}}
 if(R.type==='event'&&R.thief&&!R.caught&&clock>R.until&&mobs.includes(R.thief)){let m=R.thief;removeMob3D(m.m);mobs.splice(mobs.indexOf(m),1);damage.push({x,y:y-200,n:'偷寶兔逃走了……',t:clock,c:'#c8c0d8'})}
 if(R.hz)rdHazard(R.hz)
 if(!R.cleared&&!rd.ended){let a=rdAlive().length
  if(!a){if((R.type==='fight'||R.type==='trap')&&R.waves<2){rdWave()}else if(R.type!=='boss'){R.cleared=true;R.hz=null;rdReward();rdMakeDoors()}}}
 // 祝福：翻滾爆破、護盾
 if(rdHas('dash')&&rdDashWas>0&&dash<=0)explode(x,y-40,Math.round(stats().power*1.2),'#ffb03a',150,6,12)
 rdDashWas=dash}
// 機關房（非花園主題）：天上掉罐頭，先出預警圈，砸到怪也會受傷
function rdHazard(H){if(clock>=H.next){H.next=clock+2.4;let W=maps[RD_ID].width;for(let k=0;k<3;k++)H.warns.push({x:k===0?x:200+Math.random()*(W-400),t:clock+1.1})}
 H.warns=H.warns.filter(w=>{if(clock<w.t)return true;rings.push({x:w.x,y:676,t:clock,r:110,c:'#ffb03a'});burst(w.x,670,18,'#ffd27a',360,.5,5,300);shake=Math.max(shake,5)
  if(Math.abs(x-w.x)<100&&Math.abs(y-688)<140)hurt(Math.round(40+level*4*RD_DIFF[rd.d].dmg))
  for(const m of mobs)if(m.rdm&&m.h>0&&Math.abs(m.x-w.x)<110)hit(m,{p:Math.round(stats().power*1.5),k:-2,g:[],c:'#ffb03a'},1);return false})}
function rdUp(){if(!rd||mapId!==RD_ID||!rd.doors)return false;let d=rd.doors.find(o=>Math.abs(o.x-x)<90&&y>=680);if(!d)return false;sfx('portal');flash('#bfefff',.3);rdEnter(d);return true}
function rdDraw(t){if(!rd||mapId!==RD_ID)return
 for(const d of rd.doors||[]){let R=RD_ROOMS[d.type],near=Math.abs(d.x-x)<90
  glow(d.x,600,110,R.c+'44');box(d.x-70,470,140,218,60,'#3a2a3a',R.c,6);box(d.x-56,486,112,202,50,near?'#5a4a6a':'#2a1e2e');oval(d.x,520,40,40,'#fff8ec',0,R.c,4)
  ctx.font='40px sans-serif';ctx.textAlign='center';ctx.fillText(RD_REW[d.rew].ic,d.x,535)
  txt(R.n,d.x,600,24,'#fff','center',R.c,5);txt(RD_REW[d.rew].n,d.x,636,20,'#ffe8a0','center','#3a2a3a',4);if(near)txt(touchUI?'按 ▲ 進入':'按 ↑ 進入',d.x,446,20,'#fff','center','#3a2a3a',5)}
 let H=rd.room.hz;if(H)for(const w of H.warns){let u=1-Math.max(0,(w.t-clock)/1.1);oval(w.x,684,100,24,'rgba(255,170,60,.25)',0,'#ff8a2a',3);oval(w.x,684,100*u,24*u,'rgba(255,170,60,.35)');let fy=-80+u*740;ctx.save();ctx.translate(w.x,fy);canShape(0,0,26,'#ffb03a');ctx.restore()}}
function rdHud(){if(!rd||mapId!==RD_ID||portrait||modal)return
 let R=rd.room,a=rdAlive().length,T=RD_THEMES[rd.t],s=T.name+'副本・'+RD_DIFF[rd.d].n+'　第 '+(rd.i+1)+' / '+rd.total+' 間　'+RD_ROOMS[R.type].n+(R.cleared?'　選一扇門 →':a?'　剩 '+a+' 隻':'')
 if(R.type==='event'&&R.thief&&!R.caught&&clock<R.until)s+='　偷寶兔 '+Math.ceil(R.until-clock)+' 秒'
 let w=Math.min(VW-760,Math.max(520,s.length*21+40)),X=VW/2-w/2,Y=touchUI?128:112
 hudPanel(X,Y,w,46,14,'f0');lbl(s,VW/2,Y+24,19,'#7a3a5a','center',900)
 if(rd.bless.length){let bs=rd.bless.map(k=>RD_BLESS.find(b=>b.k===k).n).join('・');hudPanel(X,Y+52,w,32,12,'e0');lbl('祝福：'+bs,VW/2,Y+69,15,'#5a3a2a','center',800)}}
// ---------- 面板 ----------
function rdHTML(){let tab=rdTab
 let tabs='<div class="rdtabs"><button class="'+(tab==='go'?'cta':'ghost')+'" data-rdtab="go">挑戰副本</button><button class="'+(tab==='shop'?'cta':'ghost')+'" data-rdtab="shop">徽章兌換（'+rdSave.badges+'）</button></div>'
 let body
 if(tab==='shop')body='<p class=note>副本徽章：'+rdSave.badges+' 枚。已用徽章換到的技能點數：'+rdSave.sp+' / 60。</p><div class="grid g3">'+RD_SHOP.map(s=>'<div class="card"><b>'+s.n+'</b><small>'+s.d+'</small><div class=acts><button class="pri" data-rdbuy="'+s.k+'" '+(rdSave.badges<s.cost||(s.k==='sp'&&rdSave.sp>=60)?'disabled':'')+'>🏅 '+s.cost+'</button></div></div>').join('')+'</div>'
 else body='<p class=note>一場 7 間房，打完一間選下一扇門（門上寫著房型和獎勵）。中途選的「祝福」只在這一場有效。倒下就結束，只拿得到一半的徽章。通關才會開下一個難度。</p><div class="rdlist">'+RD_THEMES.map((T,i)=>{let op=rdSave.open[T.k]||0,ok=level>=T.lv[0]
  return '<div class="rdcard'+(ok?'':' lock')+'"><b>'+T.name+'副本</b><small>建議 Lv.'+T.lv[0]+'～'+T.lv[1]+'・首領：'+T.boss[1]+'</small><div class="rdd">'+RD_DIFF.map((D0,d)=>{let best=rdSave.best[T.k+d],can=ok&&d<=op
   return '<button class="'+(can?'cta':'ghost')+'" data-rdgo="'+i+'" data-rdd="'+d+'" '+(can?'':'disabled')+'>'+D0.n+(best?'<small>最快 '+Math.floor(best/60)+':'+String(best%60).padStart(2,'0')+'</small>':can?'':'<small>'+(ok?'先通關上一級':'Lv.'+T.lv[0]+' 開放')+'</small>')+'</button>'}).join('')+'</div></div>'}).join('')+'</div>'
 return win('副本管理員','房間式副本',tabs+body,'')}
let rdTab='go'
function rdBlessHTML(){return win('選一個祝福','只在這一場副本有效','<div class="grid g3">'+(rd&&rd.offer||[]).map(b=>'<button class="card rdbless" data-rdbless="'+b.k+'"><b>✨ '+b.n+'</b><small>'+b.d+'</small></button>').join('')+'</div>','')}
function rdEndHTML(){if(!rd)return '';let T=RD_THEMES[rd.t],t=rd.time||0
 let body='<div class="dgend"><span class="dgok" style="color:'+(rd.win?'#5a7ad8':'#c8507a')+'">'+(rd.win?'通關！':'倒下了…')+'</span><p>'+T.name+'副本・'+RD_DIFF[rd.d].n+'　時間 '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'　走到第 '+(rd.i+1)+' 間</p><ul><li><span>副本徽章</span><b>+'+rd.gotBadges+'</b></li><li><span>掉落裝備</span><b>'+rd.items+' 件</b></li><li><span>這場的祝福</span><b>'+(rd.bless.map(k=>RD_BLESS.find(b=>b.k===k).n).join('、')||'無')+'</b></li></ul>'+(rd.win&&rd.d<2?'<p class=note>下一個難度已開放。</p>':'')+'<p class=note>地上的裝備記得撿。</p></div>'
 return win(T.name+'副本','結算',body,'<button class="ghost" data-rdleave>回城</button><button class="cta" data-rdagain>再挑戰一次</button>')}
function rdClick(b){let d=b.dataset
 if(d.rdtab){rdTab=d.rdtab;display();return true}
 if(d.rdgo!=null){let t=+d.rdgo,dd=+d.rdd,T=RD_THEMES[t];if(T&&level>=T.lv[0]&&dd<=(rdSave.open[T.k]||0))rdStart(t,dd);return true}
 if(d.rdbless){if(rd&&rd.offer&&rd.offer.some(o=>o.k===d.rdbless)){rd.bless.push(d.rdbless);rd.offer=null;if(d.rdbless==='hp')hp=maxHP()}openPanel('');return true}
 if(d.rdleave!=null){rdLeave();return true}
 if(d.rdagain!=null){let t=rd.t,dd=rd.d;rd=null;rdStart(t,dd);return true}
 if(d.rdbuy){let s=RD_SHOP.find(o=>o.k===d.rdbuy);if(s&&rdSave.badges>=s.cost&&!(s.k==='sp'&&rdSave.sp>=60)){rdSave.badges-=s.cost
   if(s.k==='sp')rdSave.sp++;else if(s.k==='chaos')orbs.chaos++;else if(s.k==='exalt')orbs.exalt++;else if(s.k==='cash'&&typeof cash!=='undefined')cash.pts+=40
   else if(s.k==='uniq'){if(bag.length<BAG_MAX)bag.push(makeUnique(level+D().lv));else{rdSave.badges+=s.cost}}
   save()}display();return true}
 return false}
// 副本管理員放進每座主城
function rdAddNpcs(){for(const t of TOWNS){let M=maps[t];if(!M||!M.npcs)continue;let used=[...M.npcs.map(n=>n.x),...(M.portals||[]).map(p=>p.x),M.stone||-999,M.rift||-999],xx=null
 for(let c=M.start+260;c<M.width-200;c+=90)if(used.every(u=>Math.abs(u-c)>150)){xx=c;break}
 if(xx!=null)M.npcs.push({x:xx,name:'副本管理員',role:'rd',look:{kind:'british',cloth:'#5a3a8a',scarf:'#ffd84a'},line:'想挑戰副本嗎？一場七間房，打完選下一扇門。'})}}
function rdInit(){rdAddNpcs()
 {const f=stat;stat=function(k){let v=f(k);if(rd&&mapId===RD_ID){if(k==='crit'&&rdHas('crit'))v+=15;if(k==='cast'&&rdHas('cast'))v+=25;if(k==='leech'&&rdHas('leech'))v+=4;if(k==='spd'&&rdHas('spd'))v+=20}return v}}
 {const f=maxHP;maxHP=function(){return Math.round(f()*(rdHas('hp')?1.3:1))}}
 {const f=csHitMul;csHitMul=function(m,s){return f(m,s)*(rdHas('dmg')?1.25:1)}}
 {const f=onKill;onKill=function(m){f(m);if(rdHas('kill'))hp=Math.min(maxHP(),hp+maxHP()*.04)}}
 {const f=hurt;hurt=function(n){if(rdHas('shield')&&clock>=rdShieldT&&!gmGod&&dash<=0&&inv<=0){rdShieldT=clock+12;inv=.6;damage.push({x,y:y-140,n:'肉球護盾擋下了！',t:clock,c:'#7ad8ff'});return}return f(n)}}
 {const f=loadMap;loadMap=function(id,ax){if(rd&&id!==RD_ID&&!rd.loading)rd=null;return f(id,ax)}}}
