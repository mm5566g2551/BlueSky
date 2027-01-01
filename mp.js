// 多人連線（玩家端）：組隊大廳、副本同步、隊友顯示、斷線重連、伺服器發的個人獎勵。
// 伺服器在 server/worker.js。副本裡的怪物、機關、首領由「主機」（通常是隊長）計算，
// 其他人收主機每秒 10 次的狀態；隊員打怪的傷害送給主機結算；首領預警大家各自判定自己有沒有被打到。
// 最後載入（在 game.js 之後），所以可以直接接手 game.js 的函式。
const MP={ws:null,on:false,want:false,code:null,me:null,rk:null,leader:null,host:null,phase:'lobby',members:[],msg:'',peers:{},fx:[],list:[],tries:0,stT:0,snapT:0,infoT:0,lastMo:null,hurtTo:null,silent:false,rw:null,seed:0,inbox:BlueNet.inbox(),timer:null}
const MPCOL=['#5ab4ff','#7ad86a','#ff8ad0','#c89aff']
const mpCan=()=>!BS.offline&&!!BS.token&&!!BS.char
const mpIn=()=>!!(dg&&dg.mp&&mapId===DG_ID)
const mpPeerCol=id=>MPCOL[Math.max(0,MP.members.filter(m=>m.id!==MP.me).findIndex(m=>m.id===id))%4]
function mpSend(o){return BlueNet.send(MP.ws,o)}
function mpSaveSlot(v){try{if(v)localStorage.setItem('blue-party',JSON.stringify(v));else localStorage.removeItem('blue-party')}catch{}}
// ---------- 連線 ----------
// 野外也能組隊（設定裡可以關掉）
const mpFieldOK=()=>{try{return localStorage.getItem('blue-fparty')!=='0'}catch{return true}}
const mpPlaceOK=()=>TOWNS.includes(mapId)||(typeof fieldId!=='undefined'&&fieldId!=null&&mpFieldOK())
async function mpCreate(){if(!mpCan()){MP.msg='要登入帳號才能組隊（離線模式不行）';display();return}
 if(!mpPlaceOK()){MP.msg='要在主城（或開啟「野外也能組隊」）才能建立隊伍';display();return}
 try{let r=await fetch('/mp/new');let j=await r.json();mpConnect(j.code,true)}catch{MP.msg='連不上多人伺服器';display()}}
function mpJoin(code){code=String(code||'').toUpperCase().replace(/[^A-Z2-9]/g,'');if(code.length!==5){MP.msg='隊伍代碼是 5 個英文或數字';display();return}
 if(!mpCan()){MP.msg='要登入帳號才能組隊（離線模式不行）';display();return}
 if(!mpPlaceOK()){MP.msg='要在主城（或開啟「野外也能組隊」）才能加入隊伍';display();return}
 mpConnect(code,false)}
function mpConnect(code,create,rk){
 clearTimeout(MP.timer);MP.timer=null
 if(MP.code!==code){MP.rk=null;MP.tries=0}
 if(MP.ws){let old=MP.ws;MP.ws=null;try{old.close()}catch{}}
 MP.code=code;MP.want=true;MP.on=false;MP.msg='連線中…';MP.inbox=BlueNet.inbox();if(panel==='party')display()
 const url=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/mp/party/'+code+(create?'?create=1':'')
 const retry=()=>{if(!MP.want)return;MP.on=false;MP.msg='斷線了，重新連線中…（'+(++MP.tries)+'）';MP.timer=setTimeout(()=>{MP.timer=null;if(MP.want&&MP.code===code&&!MP.ws)mpConnect(code,create&&!MP.rk,MP.rk)},BlueNet.retry(MP.tries-1));if(panel==='party')display()}
 try{MP.ws=BlueNet.connect(url,()=>({t:'hello',code,tok:BS.token,cid:String(BS.char),name:BS.charName||BS.user||'貓咪',job,lv:level,rk:rk||MP.rk}),(d,ws)=>{if(MP.ws!==ws||!MP.want)return;if(d.t==='welcome')MP.tries=0;mpOn(d)},ws=>{if(MP.ws!==ws)return;MP.ws=null;retry()})}catch{retry()}
}
function mpLeave(){mpSend({t:'leave'});MP.want=false;clearTimeout(MP.timer);MP.timer=null;try{MP.ws&&MP.ws.close()}catch{}MP.ws=null;MP.on=false;MP.code=null;MP.rk=null;MP.members=[];MP.phase='lobby';mpSaveSlot(null);mpDropPeers();if(dg&&dg.mp)dgLeave();display()}
// ---------- 收訊息 ----------
function mpOn(d){
 // 組隊遠征進行中：同步訊息交給大地圖
 if(exFrame&&window.EXL&&EXL.party&&['st','states','moves','snap','ev','dmg','host','fx','gone'].includes(d.t)){BlueNet.deliver(exFrame,d,MP.inbox);if(d.t==='host')MP.host=d.id;return}
 if(d.t==='welcome'){MP.on=true;MP.me=d.you;MP.rk=d.rk;MP.msg='';mpSaveSlot({code:MP.code,rk:d.rk,cid:String(BS.char)});mpInfo();if(exFrame&&window.EXL?.party)BlueNet.deliver(exFrame,{t:'welcome',me:d.you,peers:d.peers||[]},MP.inbox);if(d.reward)mpReward(d.reward)}
 else if(d.t==='party'){Object.assign(MP,{leader:d.leader,host:d.host,phase:d.phase,members:d.members,pick:d.pick||MP.pick});if(d.run)MP.seed=d.run.seed;if(exFrame&&window.EXL?.party){BlueNet.deliver(exFrame,{t:'host',id:MP.host},MP.inbox)}for(const id in MP.peers)if(!MP.members.some(m=>m.id===id&&m.on))mpDropPeer(id);if(panel==='party')display()}
 else if(d.t==='host'){MP.host=d.id;if(dg&&dg.mp){let was=dg.host;dg.host=d.id===MP.me;if(dg.host&&!was)mpBecomeHost()}}
 else if(d.t==='start'&&d.kind==='ex'){MP.phase='run';MP.seed=d.seed;if(d.rejoin&&exFrame)return;openPanel('');exGo(d.d|0,null,null,{ch:d.ch|0,mods:d.mods||'',me:MP.me,host:MP.host,n:d.n|0});if(!exFrame){damage.push({x,y:y-170,n:'等級不夠，沒辦法跟隊伍出發',t:clock,c:'#ffb0b0'})}else{mpInfo();if(d.rejoin)damage.push({x,y:y-170,n:'回到隊伍的遠征！（遠征等級重新開始）',t:clock,c:'#bfe8ff'})}}
 else if(d.t==='start'){MP.phase='run';MP.seed=d.seed;if(!(dg&&dg.mp&&mapId===DG_ID)){dgEnter({mp:1,host:MP.host===MP.me,n:d.n});dg.seed=d.seed}mpInfo();damage.push({x,y:y-170,n:d.rejoin?'回到副本了！':'隊伍出發！星落聖殿',t:clock,c:'#fff4c8'})}
 else if(d.t==='st'){let P=MP.peers[d.from]||(MP.peers[d.from]={x:d.x,y:d.y,rig:null,key:''});P.s=d;P.rt=clock;if(P.x==null||Math.abs(P.x-d.x)>500){P.x=d.x;P.y=d.y}}
 else if(d.t==='fx'||d.t==='sw'){if(mpIn())MP.fx.push({...d,t0:clock})}
 else if(d.t==='snap'){if(dg&&dg.mp&&!dg.host&&mapId===DG_ID)mpApply(d)}
 else if(d.t==='ev')mpEv(d)
 else if(d.t==='dmg'){if(dg&&dg.mp&&dg.host)mpDmg(d)}
 else if(d.t==='need'){if(dg&&dg.mp&&dg.host)mpSnap()}
 else if(d.t==='reward')mpReward(d)
 else if(d.t==='note'){MP.msg=d.msg;damage.push({x,y:y-170,n:d.msg,t:clock,c:'#bfe8ff'});if(panel==='party')display()}
 else if(d.t==='ended'){MP.phase='lobby';if(panel==='party')display()}
 else if(d.t==='err'){MP.msg=d.msg;if(!MP.on){MP.want=false;try{MP.ws.close()}catch{}MP.ws=null;mpSaveSlot(null)}display()}}
function mpInfo(){mpSend({t:'info',job,lv:level,fc:dgSave.clears===0,dg:mpIn()||exFrame&&window.EXL&&EXL.party?1:0});MP.infoT=clock;MP.infoAt=BlueNet.now()}
// Main 2D loop is stopped in the 3D town/field; keep party presence alive independently.
setInterval(()=>{if(MP.on&&BlueNet.now()-(MP.infoAt||0)>2900)mpInfo()},3000)
// 組隊遠征結束：回報不在大地圖了；隊長把隊伍帶回大廳
function exPartyDone(){if(!MP.on)return;setTimeout(mpInfo,300)}
// ---------- 主機：世界狀態 ----------
function mpSnap(){let b=dg.boss
 mpSend({t:'snap',s:dg.state,g:dg.gate,c:dg.cry.map(c=>[c.lit,Math.round(c.ch*100)/100]),e:dg.evT?Math.round((dg.evT-clock)*10)/10:0,sp:maps[DG_ID].start,el:dg.elites,t0:Math.round((clock-dg.t0)*10)/10,n:dg.n,nid:dg.nid,
  m:mobs.filter(m=>m.mid!=null&&m.h>0&&m.dg).map(m=>[m.mid,m.type,Math.round(m.r0*100)/100,m.dg,Math.round(m.x),Math.round(m.y),Math.round(m.h),Math.round(m.max),m.wind?(m.aim||1):0,m.pose?[+(m.pose.rz||0).toFixed(2),Math.round(m.pose.y||0),Math.round(m.pose.x||0),+(m.pose.ry||0).toFixed(2),+(m.pose.s||1).toFixed(2)]:0,m.elite?1:0]),
  b:b&&b.h>0?{id:b.mid,ph2:b.bs?b.bs.ph2:0,name:b.name}:null})}
function mpBecomeHost(){for(const m of mobs)if(m.mid!=null){m.lo=m.lo||0;if(m.dg==='boss'){dg.boss=m;m.dgBoss=1;m.bs=m.bs||{next:clock+1.5,act:null,n:0,ph2:m.h<m.max*.5?1:0}}}
 damage.push({x,y:y-170,n:'你接手主持副本（原主機斷線）',t:clock,c:'#bfe8ff'})}
// 主機收到隊員的傷害：扣血，打死時照一般流程結算（主機自己的獎勵）
function mpDmg(d){let m=mobs.find(o=>o.mid===d.id);if(!m||m.h<=0)return;let n=Math.max(0,Math.min(1e12,+d.n||0));if(!n)return
 if(n>=m.h){m.h=1;hit(m,{p:1e12,k:-2,g:[],c:'#fff'},1)}else{m.h-=n;m.kick=clock;m.kdir=1}}
function mpBossDown(m){dg.state='clear';dg.tEnd=clock;dg.gate[2]=0;for(const o of mobs)if(o.dg==='add')o.h=0;dg.warns=[];mpSnap()
 mpSend({t:'ev',k:'clear',time:Math.round(dg.tEnd-dg.t0),elites:dg.elites});flash('#fff4c8',.6);sfx('level')}
// ---------- 隊員：套用主機狀態 ----------
function mpApply(d){
 dg.state=d.s;dg.gate=d.g;d.c.forEach(([l,ch],i)=>{if(dg.cry[i]){dg.cry[i].lit=l;dg.cry[i].ch=ch}});dg.evT=d.e?clock+d.e:0;maps[DG_ID].start=d.sp;dg.elites=d.el;dg.t0=clock-d.t0;dg.n=d.n;dg.nid=Math.max(dg.nid,d.nid)
 let seen=new Set
 for(const [id,type,r0,role,mx,my,h,max,wind,pose,el] of d.m){seen.add(id);let m=mobs.find(o=>o.mid===id)
  if(!m){if(!kinds[type])continue;let fly=kinds[type].fly,sy=fly?688:my;if(!stages.some(([l,r,a])=>a===sy&&mx>=l&&mx<=r))sy=688
   mob(type,mx,sy,r0,role==='boss');m=mobs[mobs.length-1];m.mid=id;m.dg=role;m.x=m.home=mx;m.y=my;if(role==='boss'){m.dgBoss=1;m.name=d.b?d.b.name:'星殿守護貓';dg.boss=m}}
  m.nx=mx;m.ny=my;m.h=h;m.max=max;m.elite=!!el;if(m.elite&&m.r<m.r0*1.2)m.r=m.r0*1.3;m.wind=wind?clock+.3:0;m.aim=wind||m.aim
  m.pose=pose?{rz:pose[0],y:pose[1],x:pose[2],ry:pose[3],s:pose[4]}:null}
 if(d.b&&dg.boss){dg.boss.name=d.b.name;dg.boss.bs=dg.boss.bs||{};dg.boss.bs.ph2=d.b.ph2}
 // 主機那邊已經死掉的怪：自己也結算（經驗、掉寶都是自己的）
 for(const m of mobs)if(m.mid!=null&&m.dg&&m.h>0&&!seen.has(m.mid))mpKillLocal(m)}
function mpKillLocal(m){MP.silent=true;try{m.h=1;hit(m,{p:1e12,k:-2,g:[],c:'#fff'},1)}finally{MP.silent=false}}
function mpEv(d){
 if(d.k==='hurt'){if(mapId===DG_ID)hurt(d.n|0)}
 else if(d.k==='warn'){if(!dg||!dg.mp)return;for(const w of d.w)dg.warns.push({...w,t0:clock+w.d0,t1:clock+w.d1,until:w.du!=null?clock+w.du:undefined})}
 else if(d.k==='clear'){if(dg&&dg.mp){dg.state='clear';dg.tEnd=clock;dg.gate[2]=0;dg.warns=[];if(dg.boss)dg.boss.h=0;flash('#fff4c8',.6);sfx('level')}}}
// 伺服器替自己擲的獎勵
function mpReward(r){let key=MP.code+':'+MP.seed+':'+r.time;try{if(localStorage.getItem('blue-party-rw')===key)return;localStorage.setItem('blue-party-rw',key)}catch{}
 let coin=dgLv()*DGC.reward.coinPerLv,got=[['星落結晶','×'+r.mat,'#8ae8ff'],['金幣','+'+coin,'#ffd24a']]
 dgSave.mat+=r.mat;coins+=coin
 if(r.uniq){let it=makeDgUnique(dgLv()+2,r.uniq);drops.push({x,y,t:clock,it});got.push(['副本專屬',it.name,'#ff9a3a'])}
 if(r.cos&&!dgSave.cos){dgSave.cos=1;got.push(['特殊外觀','星落光環','#ffe27a'])}
 dgSave.clears++;if(!dgSave.best||r.time<dgSave.best)dgSave.best=r.time
 if(dg){dg.got=got;dg.time=r.time}save();mpInfo()
 setTimeout(()=>{if(dg&&mapId===DG_ID)openPanel('dgEnd')},1800)}
// ---------- 接手 game.js / dungeon.js 的函式 ----------
// 誰離怪物最近，怪物就追誰；打到隊友時把傷害送給那位隊友
function mpAs(m,fn){let P=dgPlayers(),best=null,bd=1e9;for(const p of P){let dd=Math.abs(p[0]-m.x)+Math.abs(p[1]-m.y)*1.5;if(dd<bd){bd=dd;best=p}}
 if(!best||best[2]===MP.me||best[2]==='me')return fn()
 let sx=x,sy=y;x=best[0];y=best[1];MP.hurtTo=best[2];try{return fn()}finally{x=sx;y=sy;MP.hurtTo=null}}
{const _ai=ai,_en=enemy,_hurt=hurt,_hit=hit,_dl=dropLoot,_fire=fire,_bai=dgBossAI
 ai=function(m,dt){if(dg&&dg.mp&&m.mid!=null){if(!dg.host)return;return mpAs(m,()=>_ai(m,dt))}return _ai(m,dt)}
 enemy=function(m){if(dg&&dg.mp&&m.mid!=null){if(!dg.host)return;return mpAs(m,()=>_en(m))}return _en(m)}
 dgBossAI=function(b,dt){if(dg&&dg.mp){if(!dg.host)return;return mpAs(b,()=>_bai(b,dt))}return _bai(b,dt)}
 hurt=function(n){if(MP.hurtTo){mpSend({t:'ev',k:'hurt',to:MP.hurtTo,n:Math.round(n)});return}return _hurt(n)}
 // 隊員打怪：自己先扣（畫面立刻有反應），同時把傷害送給主機
 hit=function(m,s,scale){if(dg&&dg.mp&&!dg.host&&m.mid!=null&&!MP.silent){let h0=m.h;_hit(m,s,scale);if(h0>0){let n=Math.round(h0-Math.max(0,m.h));if(n>0)mpSend({t:'dmg',id:m.mid,n})}return}return _hit(m,s,scale)}
 dropLoot=function(m){if(m.rw)return;m.rw=1;return _dl(m)}
 fire=function(){_fire();if(mpIn())mpSend({t:'fx',sk:active,x:Math.round(x),y:Math.round(y),d:dir})}
 // 首領出招時把預警送給隊員
 for(const k of ['dgSweep','dgStars','dgSummon','dgWave']){const f=window[k];window[k]=function(...a){let n0=dg.warns.length;let r=f(...a)
  if(dg&&dg.mp&&dg.host){let W=dg.warns.slice(n0).map(w=>{let o={...w,d0:w.t0-clock,d1:w.t1-clock,du:w.until!=null?w.until-clock:null};delete o.t0;delete o.t1;delete o.until;delete o.fn;return o});if(W.length)mpSend({t:'ev',k:'warn',w:W})}return r}}}
dgPlayers=()=>{let L=[[x,y,MP.me||'me']];if(mpIn())for(const id in MP.peers){let P=MP.peers[id];if(P.s&&P.s.dg&&clock-P.rt<4)L.push([P.s.x,P.s.y,id])}return L}
{const _leave=dgLeave;dgLeave=function(){_leave();mpDropPeers();if(MP.on)setTimeout(mpInfo,300)}}
// ---------- 每幀 ----------
{const _upd=updDungeon;updDungeon=function(dt){_upd(dt);mpTick(dt)}}
function mpTick(dt){
 if(!MP.on)return
 if(BlueNet.now()-(MP.infoAt||0)>3000)mpInfo()
 if(!mpIn())return
 // 自己的位置與動作（每秒 15 次）
 if(clock-MP.stT>.066){MP.stT=clock;let mo=motion,o=heroOpt()
  mpSend({t:'st',x:Math.round(x),y:Math.round(y),d:dir,j:jumps?1:0,cl:climb?1:0,da:dash>0?1:0,vx:Math.round(vx),mk:mo?mo.kind:-1,mu:mo?Math.round((clock-mo.start)*100)/100:0,ml:mo?Math.round(mo.len*100)/100:1,hp:Math.round(hp),mh:maxHP(),k:o.kind,job,tier:o.tier,g:pick,eq:o.eq,rar:o.rar,nm:BS.charName||BS.user||'',lv:level,dg:1})}
 if(motion&&motion!==MP.lastMo&&motion.kind<5){MP.lastMo=motion;mpSend({t:'sw',k:motion.kind,wk:heroWK(),sh:isShooter()?1:0,x:Math.round(x),y:Math.round(y),d:dir})}
 // 主機：每秒 10 次世界狀態
 if(dg.host){if(clock-MP.snapT>.1){MP.snapT=clock;mpSnap()}}
 else for(const m of mobs)if(m.mid!=null&&m.nx!=null){m.x+=(m.nx-m.x)*Math.min(1,dt*10);m.y+=(m.ny-m.y)*Math.min(1,dt*10)}
 for(const id in MP.peers){let P=MP.peers[id];if(!P.s)continue;P.x+=(P.s.x-P.x)*Math.min(1,dt*14);P.y+=(P.s.y-P.y)*Math.min(1,dt*14)}
 MP.fx=MP.fx.filter(f=>clock-f.t0<.7)}
// ---------- 畫隊友 ----------
function mpDropPeer(id){let P=MP.peers[id];if(P&&P.rig&&R3)drop3D(P.rig);delete MP.peers[id]}
function mpDropPeers(){for(const id in MP.peers)mpDropPeer(id);MP.fx=[]}
function mpPose(P,t){let s=P.s,wk=AK(P.rig.wk),rest=AN_REST[wk]||{}
 if(s.da)return pz({aR:-1.4,aL:-1.4,lR:-1.35,lL:-1.35,lean:.7,hx:.3,gw:-1.2,gl:-1.2,tail:1})
 if(s.cl){let p=P.y*.07;return pz({aR:-2.9+.45*Math.sin(p),aL:-2.9-.45*Math.sin(p),zR:.12,zL:.12,lR:-.35+.5*Math.sin(p),lL:-.35-.5*Math.sin(p),back:1,tail:.3*Math.sin(p),gw:0,gl:0})}
 let base
 if(s.j)base=pz({...rest,aR:-1.9,zR:.6,aL:-2.3,zL:.6,lR:.45,lL:-.95,lean:.06,tail:-.6})
 else if(Math.abs(s.vx)>40){let q=Math.sin(t*14),c=Math.cos(t*14);base=pz({...rest,lR:-q,lL:q,aR:.75*q-.35,aL:-.75*q-.35,zR:.22,zL:.22,lean:.26,y:Math.abs(c)*5,hx:-.12,tw:q*.12})}
 else base=pz({...rest,y:Math.sin(t*2.6)*.5,tail:Math.sin(t*1.7)*.3})
 if(s.mk>=0){let u=(s.mu+(clock-P.rt))/s.ml;if(u<1){let A=s.mk>=5?kf(CS,u):kf(SETS_A[wk][Math.min(4,s.mk)],u),w=u<.12?u/.12:u>.75?1-(u-.75)/.25:1;base=lp(base,A,w)}}
 return base}
function mpDraw(t){if(!mpIn())return
 let mode=dgSave.fx,A=mode==='fade'?.35:1
 for(const id in MP.peers){let P=MP.peers[id],s=P.s;if(!s||!s.dg||clock-P.rt>4){if(P.rig)P.rig.root.visible=false;continue}
  let col=mpPeerCol(id)
  if(R3){let o={kind:s.k,job:s.job,tier:s.tier,girl:s.g===1,eq:s.eq||{},rar:s.rar||0},key=JSON.stringify(o);if(P.key!==key){if(P.rig)drop3D(P.rig);P.rig=rig3D(o);P.key=key}
   P.rig.root.visible=P.x>viewOffset-200&&P.x<viewOffset+VW+200;if(P.rig.root.visible)poseCat(P.rig,mpPose(P,t),s.d||1,P.x-viewOffset,900-P.y,HS,150,!s.j&&!s.cl)}
  // 名字（ID）、血條、隊友顏色的標記
  txt(s.nm||'隊友',P.x,P.y-176,17,'#ffffff','center',col,4);ctx.beginPath();ctx.moveTo(P.x-10,P.y-198);ctx.lineTo(P.x+10,P.y-198);ctx.lineTo(P.x,P.y-185);ctx.closePath();fill(col,'#2a2a3a',2)
  box(P.x-34,P.y-160,68,8,4,'#3a2430');box(P.x-33,P.y-159,66*Math.max(0,s.hp/s.mh),6,3,'#7ad86a')}
 // 隊友的技能與普攻特效（完整／簡化／半透明）
 for(const f of MP.fx){let a=(clock-f.t0)/.7,P=MP.peers[f.from];if(!P)continue;ctx.save();ctx.globalAlpha=A*(1-a)
  if(f.t==='sw'){if(f.sh){ctx.beginPath();ctx.moveTo(f.x+f.d*40,f.y-50);ctx.lineTo(f.x+f.d*(60+500*a),f.y-50);fill(null,mpPeerCol(f.from),mode==='simple'?3:6)}
   else if(mode!=='simple'){ctx.translate(f.x,f.y-58);ctx.scale(f.d*.7,.7);meleeFX({wk:f.wk},a,1-(1-a)**3,f.k)}else{oval(f.x+f.d*120,f.y-58,30+40*a,30+40*a,null,0,mpPeerCol(f.from),3)}}
  else{let S=skills[f.sk]||['', '', '#ffffff'],col=S[2],d=f.sk>=14?skDef(f.sk):null,R=d?(d.r||d.spread||d.len*.4||d.rad||200):180
   if(mode==='simple')oval(f.x,f.y-50,40+60*a,40+60*a,null,0,col,3)
   else{oval(f.x+(d&&d.fwd?f.d*d.fwd:0),f.y-40,R*(.4+.6*a),R*.3*(.4+.6*a),col+'33',0,col,4);if(d&&d.g)for(let k=0;k<6;k++){let q=k*1.047+a*2;ctx.save();ctx.translate(f.x+Math.cos(q)*R*.6*a,f.y-60+Math.sin(q)*R*.25*a);glyph(d.g,14,col);ctx.restore()}}}
  ctx.restore()}}
{const _dd=drawDungeon;drawDungeon=function(t){_dd(t);mpDraw(t)}}
// 隊伍血條（螢幕左邊）
function mpHud(){if(!MP.on||portrait||modal||!MP.members.length)return
 let X=20,Y=(touchUI?18:30)+118*HK+12,W=touchUI?250:220,H=touchUI?40:34
 hudPanel(X,Y,W,22+MP.members.length*H,14,'e0');lbl('隊伍 '+MP.code+(mpIn()?'':'　'+(MP.phase==='run'?'副本中':'大廳')),X+12,Y+14,13,UI.mute,'left',800)
 MP.members.forEach((m,i)=>{let y0=Y+24+i*H,me=m.id===MP.me,P=MP.peers[m.id],hpk=me?hp/maxHP():P&&P.s?P.s.hp/P.s.mh:1,col=me?'#ffd24a':mpPeerCol(m.id)
  oval(X+18,y0+H/2-4,7,7,m.on?col:'#a8a0a0');lbl((m.id===MP.leader?'♛ ':'')+m.name+(me?'（你）':'')+(m.on?'':'　斷線'),X+32,y0+9,touchUI?15:13,m.on?UI.ink:UI.mute,'left',900)
  box(X+32,y0+18,W-48,7,4,'#3a2430');box(X+33,y0+19,(W-50)*Math.max(0,Math.min(1,hpk)),5,3,m.on?'#7ad86a':'#8a8a8a')})}
{const _hud=drawDungeonHUD;drawDungeonHUD=function(t){_hud(t);mpHud()}}
// ---------- 組隊面板 ----------
function mpHTML(){let body,foot=''
 const card=m=>'<li class="'+(m.on?'':'off')+'"><b style="color:'+(m.id===MP.me?'#c8602a':'#4a2e28')+'">'+(m.id===MP.leader?'♛ ':'')+esc(m.name)+(m.id===MP.me?'（你）':'')+'</b><span>'+(JOBS[m.job]?JOBS[m.job].n:'')+' Lv.'+m.lv+'</span><i class="'+(m.ready||m.id===MP.leader?'ok':'')+'">'+(!m.on?'斷線中':m.id===MP.leader?'隊長':m.ready?'準備好了':'還沒準備')+'</i>'+(MP.leader===MP.me&&m.id!==MP.me&&m.on?'<button class=ghost data-mplead="'+esc(m.id)+'">交給他當隊長</button>':'')+'</li>'
 if(!MP.on){
  body='<p class=note>和朋友一起去「貓咪大遠征」，1～4 人一起練功、打首領。自己建立隊伍後點其他玩家邀請，或從下面的清單直接加入。建議 3～4 人，人數越多王越硬，掉寶每人各自拿。</p>'
   +(mpCan()?'':'<p class="note warn">要登入帳號才能組隊（離線模式不行）。</p>')+(TOWNS.includes(mapId)?'':'<p class="note warn">要在主城才能建立或加入隊伍。</p>')
   +'<div class=mprow><button class=cta data-mpnew>建立隊伍</button><span class=note>建立後，在主城點其他玩家就能邀請他。</span></div>'
   +'<h4>可以加入的隊伍 <button class=ghost data-mplist>重新整理</button></h4><ul class=mplist>'+(MP.list.length?MP.list.map(p=>'<li><b>'+esc(p.leader)+' 的隊伍</b><span>'+p.n+' / 4 人・隊長 Lv.'+p.lv+'</span><button class=ghost data-mpjoinc="'+esc(p.code)+'">加入</button></li>').join(''):'<li class=off>目前沒有公開的隊伍</li>')+'</ul>'}
 else{let lead=MP.leader===MP.me,me=MP.members.find(m=>m.id===MP.me)||{},allReady=MP.members.every(m=>!m.on||m.ready||m.id===MP.leader)
  body='<p class=note>在主城點其他玩家，選「邀請組隊」就能拉他進來。</p><ul class=mpmem>'+MP.members.map(card).join('')+'</ul>'+(MP.phase==='run'?'':mpPickHTML(lead))
   +'<p class=note>'+(MP.phase==='run'?'隊伍正在副本裡。':lead?(allReady?'大家都準備好了，可以出發！':'等隊員按「準備好了」。'):'準備好了就按下面的按鈕，等隊長出發。')+'　'+MP.members.length+' / 4 人（建議 3～4 人）</p>'
  foot='<button class=ghost data-mpleave>離開隊伍</button>'+(MP.phase==='run'?(mpIn()?'':'<button class=cta data-mpback>回到副本</button>'):lead?'<button class=cta data-mpstart '+(allReady?'':'disabled')+'>出發！</button>':'<button class=cta data-mpready>'+(me.ready?'取消準備':'準備好了')+'</button>')}
 if(MP.msg)body+='<p class="note warn">'+esc(MP.msg)+'</p>'
 return win('組隊','貓咪大遠征・組隊',body,foot)}
// 目的地：隊長選星落聖殿或大遠征（章節、難度）
function mpPickHTML(lead){let p=MP.pick||{kind:'ex',ch:1,d:0};if(D2_OFF&&p.kind!=='ex'){p={...p,kind:'ex'};if(lead&&MP.phase==='lobby'){MP.pick=p;mpSend({t:'pick',...p})}}let ex=p.kind==='ex',on=MP.members.filter(m=>m.on),minLv=on.length?Math.min(...on.map(m=>m.lv)):level
 if(!lead)return '<p class=note>目的地：<b>'+(ex?'貓咪大遠征・'+EX_CH[p.ch].n+'・'+EX_DIFF[p.d].n:'星落聖殿')+'</b>（隊長決定）</p>'
 let h='<div class=rdcard><b>目的地</b><div class=rdd>'+(D2_OFF?'':'<button class="'+(ex?'ghost':'cta')+'" data-mppick="dg">星落聖殿<small>多人副本</small></button>')+'<button class="'+(ex?'cta':'ghost')+'" data-mppick="ex">貓咪大遠征<small>大家一起練功打王</small></button></div>'
 if(ex)h+='<div class=rdd>'+EX_CH.map((q,i)=>{let ok=level>=q.lv&&(i<=1||exSave.st[i-1]>=1)&&minLv>=q.lv;return '<button class="'+(i===p.ch?'cta':'ghost')+'" data-mpch="'+i+'" '+(ok?'':'disabled')+'>'+q.n+'<small>'+(ok?'Lv.'+q.lv+'–'+q.max:minLv<q.lv?'有隊員不到 Lv.'+q.lv:exChWhy(i))+'</small></button>'}).join('')+'</div><div class=rdd>'+EX_DIFF.map((D0,d)=>{let ok=d<=Math.min(2,exSave.st[p.ch]);return '<button class="'+(d===p.d?'cta':'ghost')+'" data-mpd="'+d+'" '+(ok?'':'disabled')+'>'+D0.n+'</button>'}).join('')+'</div>'+(exMods(p.ch).length?'<p class=note>今日詞綴：'+exMods(p.ch).map(k=>EX_MODS[k].n).join('、')+'。每個人的遠征等級、祝福各自算，附近的怪倒下大家都有經驗。</p>':'')
 return h+'</div>'}
function mpPick(o){let p={...(MP.pick||{kind:'dg',ch:1,d:0}),...o};if(p.kind==='ex'&&p.d>Math.min(2,exSave.st[p.ch]))p.d=0;MP.pick=p;mpSend({t:'pick',...p});sfx('ok');display()}
async function mpRefreshList(){try{let r=await fetch('/mp/list');MP.list=(await r.json()).parties||[]}catch{MP.list=[]}if(panel==='party')display()}
function mpClick(b){let d=b.dataset
 if(d.mpopen!=null){openPanel('party');mpRefreshList();return true}
 if(d.mpnew!=null){mpCreate();return true}
 if(d.mpjoin!=null){mpJoin((document.getElementById('mpcode')||{}).value);return true}
 if(d.mpjoinc){mpJoin(d.mpjoinc);return true}
 if(d.mplist!=null){mpRefreshList();return true}
 if(d.mpready!=null){let me=MP.members.find(m=>m.id===MP.me);mpSend({t:'ready',v:!(me&&me.ready)});return true}
 if(d.mpstart!=null){let p=MP.pick||{};mpSend({t:'start',mods:p.kind==='ex'?exMods(p.ch).join():''});return true}
 if(d.mppick){mpPick({kind:d.mppick});return true}
 if(d.mpch!=null){mpPick({ch:+d.mpch});return true}
 if(d.mpd!=null){mpPick({d:+d.mpd});return true}
 if(d.mpleave!=null){mpLeave();return true}
 if(d.mplead){mpSend({t:'lead',to:d.mplead});return true}
 if(d.mpback!=null){mpConnect(MP.code,false,MP.rk);return true}
 if(d.mpend!=null){mpSend({t:'end'});dgLeave();setTimeout(()=>openPanel('party'),400);return true}
 return false}
// 輸入代碼時不要觸發遊戲按鍵
addEventListener('keydown',e=>{if(e.target&&e.target.id==='mpcode')e.stopImmediatePropagation()},true)
// 重新整理或重開後，自動回到原本的隊伍
// 換裝置登入時也問伺服器：這個角色在哪一隊（只有按「離開隊伍」才會退出）
{let tries=0;const go=async()=>{if(MP.ws||MP.on||MP.code)return;if(!mpCan()){if(++tries<30)setTimeout(go,2000);return}
 let s=null;try{s=JSON.parse(localStorage.getItem('blue-party'))}catch{}
 if(s&&s.code&&String(BS.char)===s.cid){MP.rk=s.rk;mpConnect(s.code,false,s.rk);return}
 try{let r=await (await fetch('/mp/where?cid='+encodeURIComponent(String(BS.char)))).json();if(r&&r.code&&!MP.ws&&!MP.code)mpConnect(r.code,false)}catch{}}
 setTimeout(go,800)}
