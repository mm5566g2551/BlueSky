// BlueSky 多人連線伺服器（Cloudflare Worker + Durable Objects）
// 網站檔案照舊由 ASSETS 提供；/mp/ 開頭的網址交給這裡：
//   GET  /mp/new           建立隊伍代碼
//   GET  /mp/list          列出可加入的隊伍
//   WS   /mp/town          主城（霓虹貓街）：看得到其他玩家走來走去
//   WS   /mp/field/ID      野外島：怪物由伺服器計算，大家打同一批怪
//   WS   /mp/party/CODE    隊伍房間（同時也是這支隊伍自己的副本實例）
// 每支隊伍一個 Party 物件，彼此完全隔開。副本裡的怪物由「主機」（隊長的瀏覽器）計算，
// 伺服器負責：隊伍、準備、開始、轉發、主機交接、斷線重連，以及每位玩家各自的通關獎勵（伺服器擲骰，一場只能領一次）。
import FD from './fields.json'
const SB_URL='https://loppsqagbgtclziidpnw.supabase.co',SB_KEY='sb_publishable_7WDQ1q0u53a3yMnF0wcxNw_gDmdr2_i'
const MAX=4,GRACE_HOST=8000,GRACE_LOBBY=60000,GRACE_RUN=180000
const EXLV=[1,10,40,70,100],MODK=['swift','tough','fury','meteor','horde','gold','bless','elite']
const REWARD={mat:[3,5],firstMat:5,eliteMat:1,uniq:.3,cos:.05,uniqKinds:['starBlade','starCrown','starCloak','starPaw']}
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}})
const code=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=crypto.getRandomValues(new Uint8Array(5));return [...b].map(n=>A[n%A.length]).join('')}
const rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296

export default {
 async fetch(req,env){
  const u=new URL(req.url)
  if(!u.pathname.startsWith('/mp/'))return env.ASSETS.fetch(req)
  if(u.pathname==='/mp/new')return json({code:code()})
  if(u.pathname==='/mp/list')return env.LOBBY.get(env.LOBBY.idFromName('main')).fetch('https://lobby/list')
  if(u.pathname==='/mp/chat'&&req.method==='POST')return env.LOBBY.get(env.LOBBY.idFromName('main')).fetch('https://lobby/chat',{method:'POST',body:await req.text()})
  if(u.pathname==='/mp/friend'&&req.method==='POST')return env.LOBBY.get(env.LOBBY.idFromName('main')).fetch('https://lobby/fr',{method:'POST',body:await req.text()})
  if(u.pathname==='/mp/where')return env.LOBBY.get(env.LOBBY.idFromName('main')).fetch('https://lobby/where?cid='+encodeURIComponent(u.searchParams.get('cid')||''))
  let fm=u.pathname.match(/^\/mp\/field\/(\d{1,2})$/)
  if(fm&&FD.fields.some(f=>f.id===+fm[1])){if(req.headers.get('Upgrade')!=='websocket')return json({error:'需要 WebSocket'},426);return env.FIELD.get(env.FIELD.idFromName('field-'+fm[1])).fetch(req)}
  if(u.pathname==='/mp/towns'){let L=await Promise.all([1,2,3,4,5].map(async c=>{try{let r=await env.TOWN.get(env.TOWN.idFromName('town-'+c)).fetch('https://town/n');return (await r.json()).n|0}catch{return 0}}));return json({ch:L,max:TOWN_MAX,net:2})}
  if(u.pathname==='/mp/town'){if(req.headers.get('Upgrade')!=='websocket')return json({error:'需要 WebSocket'},426);let ch=Math.max(1,Math.min(5,+u.searchParams.get('ch')||1));return env.TOWN.get(env.TOWN.idFromName('town-'+ch)).fetch(req)}
  let m=u.pathname.match(/^\/mp\/party\/([A-Z2-9]{5})$/)
  if(m){if(req.headers.get('Upgrade')!=='websocket')return json({error:'需要 WebSocket'},426);return env.PARTY.get(env.PARTY.idFromName(m[1])).fetch(req)}
  return json({error:'找不到'},404)}}

// ---------- 主城：大家的位置互相轉送（不存任何東西） ----------
const TOWN_MAX=60
// Modern clients accept a single latest-state batch instead of N separate WebSocket frames.
// Small groups retain immediate relay; crowded areas coalesce at 20 Hz. Legacy clients stay compatible.
const MOVE_BATCH_AT=9,MOVE_NEAR=2800,MOVE_FAR_MS=350
const finite=(v,d=0)=>Number.isFinite(+v)?+v:d
function movePeer(d){return {net:d.net===2?2:1,sid:Date.now().toString(36)+crypto.getRandomValues(new Uint32Array(1))[0].toString(36),seq:0,lookRev:0,lookKey:'',sent:new Map}}
function moveState(me,d,now,field=false){
 const o={t:'st',ts:finite(d.ts,now)||now,srv:now,seq:++me.seq,sid:me.sid,w:String(d.w||'').slice(0,10),x:finite(d.x),z:finite(d.z),y:finite(d.y),h:finite(d.h),hp:finite(d.hp),mh:finite(d.mh,1)||1,dead:field&&d.dead?1:0,da:d.da?1:0,lv:Math.max(1,Math.min(field?200:999,d.lv|0)),nm:me.name,a:Array.isArray(d.a)?d.a.slice(0,5):0,rd:String(d.rd||'').slice(0,16),pc:String(d.pc||'').slice(0,16)}
 for(const k of ['vx','vz','roll','aid'])if(Number.isFinite(d[k]))o[k]=Math.max(-1000000000,Math.min(1000000000,d[k]))
 if(d.o&&typeof d.o==='object'){let key=JSON.stringify(d.o);if(key.length<4000&&key!==me.lookKey){me.lookKey=key;me.o=d.o;me.lookRev++}}
 me.x=o.x;me.z=o.z;me.dead=o.dead;me.lv=o.lv;me.gl=me.lv>=120?200:me.lv;me.pc=o.pc;me.pt=d.pt?1:0;me.st={...o,o:me.o};return o
}
function moveOut(q,me,now,near=true){
 const prev=q.sent.get(me.id)
 if(prev?.sid===me.sid&&prev.seq===me.seq)return null
 if(!near&&prev?.sid===me.sid&&now-prev.at<MOVE_FAR_MS)return null
 const {o,...data}=me.st,look=prev?.sid!==me.sid||prev?.look!==me.lookRev||now-(prev?.lookAt||0)>2500
 q.sent.set(me.id,{sid:me.sid,seq:me.seq,look:me.lookRev,lookAt:look?now:prev.lookAt,at:now})
 return {...data,from:me.id,...(look&&o?{o}:{})}
}
function compactMove(d){return [d.from,d.sid,d.seq,d.ts,d.x,d.z,d.y,d.h,d.vx??null,d.vz??null,d.hp,d.mh,d.dead,d.da,d.roll??null,d.aid??null,d.a,d.rd,d.pc,d.w,d.lv,d.nm,d.o??null]}
function moveFlush(room){const now=Date.now(),list=[...room.m.values()]
 if(list.length<MOVE_BATCH_AT){clearInterval(room.moveTimer);room.moveTimer=null}
 for(const q of list){if(q.net!==2||q.ws.bufferedAmount>65536)continue
  let states=[];for(const me of list){if(q===me||!me.st)continue
   const near=(q.pc&&q.pc===me.pc)||Math.abs(q.x-me.x)<MOVE_NEAR&&Math.abs(q.z-me.z)<MOVE_NEAR
   const d=moveOut(q,me,now,near||list.length<MOVE_BATCH_AT);if(d)states.push(d)}
  if(states.length)send(q.ws,{t:'moves',s:states.map(compactMove)})
 }}
function moveRelay(room,me,d,now){
 const crowded=room.m.size>=MOVE_BATCH_AT
 if(crowded&&!room.moveTimer)room.moveTimer=setInterval(()=>moveFlush(room),50)
 let legacy=null,withLook=me.o&&(me.lookRev!==me.legacyLook||now-(me.legacyLookAt||0)>2000)
 for(const q of room.m.values()){
  if(q===me||q.ws.bufferedAmount>65536)continue
  if(q.net!==2){legacy??=JSON.stringify({...d,from:me.id,...(withLook?{o:me.o}:{})});try{q.ws.send(legacy)}catch{}}
  else if(!crowded){const packet=moveOut(q,me,now);if(packet)send(q.ws,packet)}
 }
 if(me.o&&(me.lookRev!==me.legacyLook||now-(me.legacyLookAt||0)>2000)){me.legacyLook=me.lookRev;me.legacyLookAt=now}
}
function moveGone(room,id){for(const q of room.m.values())q.sent?.delete(id)}
export class Town{
 constructor(state,env){this.state=state;this.env=env;this.m=new Map}
 async fetch(req){if(new URL(req.url).pathname==='/n')return json({n:this.m.size});const pair=new WebSocketPair(),[c,s]=Object.values(pair);s.accept();let me=null
  let authing=false
  s.addEventListener('message',async e=>{let d;try{if(typeof e.data!=='string'||e.data.length>16384)return;d=JSON.parse(e.data)}catch{return}
   try{if(!me){if(d.t!=='hello'||authing)return;authing=true;let a;try{a=await authChar(this.env,d)}finally{authing=false}if(s.readyState!==1)return;const id=a.cid,old=this.m.get(id);if(!old&&this.m.size>=TOWN_MAX)throw new Error('這個分流人太多了，換一個分流試試')
     me={id,ws:s,name:String(d.name||a.user).slice(0,16),st:null,t:0,x:0,z:0,...movePeer(d)};this.m.set(id,me);if(old){try{old.ws.close()}catch{}}
     send(s,{t:'welcome',me:id,net:2,peers:[...this.m.values()].filter(o=>o!==me&&o.st).map(o=>({...o.st,from:o.id}))});return}
    if(this.m.get(me.id)!==me)return
    if(d.t==='ping'){send(s,{t:'pong',c:d.c});return}
    if(d.t==='st'){let now=Date.now();if(now-me.t<30)return;me.t=now;let o=moveState(me,d,now);moveRelay(this,me,o,now)}
    else if(d.t==='pm')relayPm(this.m,me,d)
    else if(d.t==='say')relaySay(this.m,me,d)
    else if(d.t==='shop'){let out=JSON.stringify({t:'shop',h:d.h|0,from:me.id});for(const q of this.m.values())if(q!==me)try{q.ws.send(out)}catch{}}}
   catch(err){send(s,{t:'err',msg:String(err.message||err)})}})
  const bye=()=>{if(me&&this.m.get(me.id)===me){this.m.delete(me.id);moveGone(this,me.id);let out=JSON.stringify({t:'gone',id:me.id});for(const q of this.m.values())try{q.ws.send(out)}catch{}}}
  s.addEventListener('close',bye);s.addEventListener('error',bye)
  return new Response(null,{status:101,webSocket:c})}}
const send=(s,o)=>{try{s.send(JSON.stringify(o))}catch{}}
// 玩家之間的私訊（查看裝備、組隊邀請）：伺服器只轉送；對方已有隊伍時直接擋下邀請
// 聊天：同一個分流／同一座島的人都看得到（地區頻道），每人 1 秒最多 1 句
const chatClean=t=>String(t||'').replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,80)
function relaySay(m,me,d){let now=Date.now(),x=chatClean(d.x);if(!x||now-(me.sayT||0)<1000)return;me.sayT=now;let out=JSON.stringify({t:'say',c:'area',from:me.id,nm:me.name,x,ts:now});for(const q of m.values())try{q.ws.send(out)}catch{}}
function relayPm(m,me,d){let q=m.get(String(d.to)),b=d.b&&typeof d.b==='object'?d.b:null;if(!b||JSON.stringify(b).length>3000)return
 if(!q||q===me){send(me.ws,{t:'pm',from:String(d.to),b:{k:'gone',re:b.k}});return}
 if(b.k==='inv'&&q.pt){send(me.ws,{t:'pm',from:q.id,nm:q.name,b:{k:'invno',why:'busy'}});return}
 send(q.ws,{t:'pm',from:me.id,nm:me.name,b})}
// 驗證帳號：用 Supabase 的登入憑證確認角色屬於這個帳號（開發模式略過）
async function authChar(env,d){
 if(env.DEV==='1')return {user:String(d.name||'測試').slice(0,16),cid:String(d.cid||d.name||'dev')}
 if(!d.tok||!d.cid)throw new Error('請先登入（離線模式不能連線）')
 let r=await fetch(SB_URL+'/rest/v1/rpc/bs_chars_list',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({p_token:d.tok})})
 let j=await r.json();if(!r.ok||j.error||!Array.isArray(j.chars))throw new Error('登入已過期，請重新登入')
 if(!j.chars.some(c=>String(c.id)===String(d.cid)))throw new Error('角色不屬於這個帳號')
 return {user:j.username,cid:String(d.cid)}}

// ---------- 野外島：怪物在伺服器上跑 ----------
// 怪物數值照 2D 的公式（mobStat）；玩家打怪只送傷害，伺服器檢查上限；怪物打人送 hurt 給那位玩家，閃避／無敵由玩家那邊判斷。
const KIND=FD.kinds,FIELD_MAX=40
const mobXp=L=>5+1.5*L
const EXH=1.5,EXD=1.1
function mobStat(t,L,boss){let k=KIND[t]||{hp:1,dmg:1},H=L<=30?70*Math.pow(1.115,L-1):70*Math.pow(1.115,29)*Math.pow(L/30,2.5),D=(9+L*2.1)*(L<=30?1:1+(L-30)/150)
 // 120 以後的畢業圖：怪物額外變強，越高越需要好裝備（暗黑式，等級懲罰在 120 以後不生效）
 if(L>120){let t=Math.min(1,(L-120)/80),u=Math.min(1,(L-120)/20)*.85+t*.15;H*=1+EXH*u;D*=1+EXD*u}
 return {max:Math.round(H*k.hp*(boss?20:1)),dmg:Math.round(D*k.dmg*(boss?1.7:1))}}
const hitCap=lv=>(200+lv*16)*30
// 等級差（跟前端同一套）：怪比玩家高超過 5 級，每多 1 級玩家傷害 -3%（最低 25%）、怪的傷害 +6%（最高 3.5 倍）
const gapP=(me,mob)=>{let g=(mob|0)-(me|0)-5;return g>0?Math.max(.25,1-.03*g):1},gapD=(me,mob)=>{let g=(mob|0)-(me|0)-5;return g>0?Math.min(3.5,1+.06*g):1}
export class Field{
 constructor(state,env){this.state=state;this.env=env;this.m=new Map;this.mobs=[];this.nid=0;this.F=null;this.timer=null;this.bossAt=0;this.idle=0;this.event=null;this.eventAt=0;this.eventIndex=-1}
 async fetch(req){const u=new URL(req.url),id=+u.pathname.split('/').pop();if(!this.F){this.F=FD.fields.find(f=>f.id===id);this.init()}
  const pair=new WebSocketPair(),[c,s]=Object.values(pair);s.accept();let me=null
  let authing=false
  s.addEventListener('message',async e=>{let d;try{if(typeof e.data!=='string'||e.data.length>16384)return;d=JSON.parse(e.data)}catch{return}
   try{if(!me){if(d.t!=='hello'||authing)return;authing=true;let a;try{a=await authChar(this.env,d)}finally{authing=false}if(s.readyState!==1)return;const cid=a.cid,old=this.m.get(cid);if(!old&&this.m.size>=FIELD_MAX)throw new Error('這座島人太多了，等一下再試')
     me={id:cid,ws:s,name:String(d.name||a.user).slice(0,16),lv:Math.max(1,Math.min(200,d.lv|0)),x:this.F.start[0],z:this.F.start[1],dead:0,st:null,t:0,o:null,...movePeer(d)};this.m.set(cid,me);if(old){try{old.ws.close()}catch{}}
     send(s,{t:'welcome',me:cid,net:2,peers:[...this.m.values()].filter(o=>o!==me&&o.st).map(o=>({...o.st,from:o.id}))});this.start();return}
    if(this.m.get(me.id)!==me)return
    if(d.t==='ping'){send(s,{t:'pong',c:d.c});return}
    if(d.t==='st'){let now=Date.now();if(now-me.t<30)return;me.t=now;let o=moveState(me,d,now,true);moveRelay(this,me,o,now)}
    else if(d.t==='warp'){let a=this.F.portals.find(p=>p.k==='warp'&&p.id===d.id),b=a&&this.F.portals.find(p=>p.id===a.to);if(!b||me.dead||Date.now()<(me.warpAt||0)||Math.hypot(me.x-a.x,me.z-a.z)>240)return;me.warpAt=Date.now()+1800;me.x=b.x;me.z=b.z;send(s,{t:'ev',k:'warp',x:b.x,z:b.z,n:b.n});return}
    else if(d.t==='dmg'){let M=this.mobs.find(q=>q.i===d.i);if(!M||M.hp<=0)return;const ha=()=>{if(d.k&&M.hp>0)send(s,{t:'ha',i:M.i,hp:Math.ceil(M.hp)})};if(me.dead||this.safe(me.x,me.z)||M.at>Date.now()||Math.hypot(M.x-me.x,M.z-me.z)>1600)return ha()
     let n=Math.max(0,Math.min(+d.n||0,hitCap(me.gl||me.lv)*gapP(me.gl||me.lv,M.lv)));if(!n)return ha();M.hp-=n;M.by[me.id]=(M.by[me.id]||0)+n;{let out=JSON.stringify({t:'hd',i:M.i,n:Math.round(n),from:me.id});for(const q of this.m.values())if(q!==me&&Math.hypot(q.x-M.x,q.z-M.z)<1800)try{q.ws.send(out)}catch{}}if(M.st!=='chase'){M.st='chase';M.tg=me.id}if(M.hp<=0)this.kill(M);else ha()}
    else if(d.t==='pm')relayPm(this.m,me,d)
    else if(d.t==='say')relaySay(this.m,me,d)
    else if(d.t==='fx'){let out=JSON.stringify({...d,from:me.id});for(const q of this.m.values())if(q!==me&&((me.pc&&q.pc===me.pc)||Math.hypot(q.x-finite(d.x,me.x),q.z-finite(d.z,me.z))<2400))try{q.ws.send(out)}catch{}}}
   catch(err){send(s,{t:'err',msg:String(err.message||err)})}})
  const bye=()=>{if(me&&this.m.get(me.id)===me){this.m.delete(me.id);moveGone(this,me.id);let out=JSON.stringify({t:'gone',id:me.id});for(const q of this.m.values())try{q.ws.send(out)}catch{}}}
  s.addEventListener('close',bye);s.addEventListener('error',bye)
  return new Response(null,{status:101,webSocket:c})}
 init(){this.mobs=[];this.F.nests.forEach((N,k)=>{for(let j=0;j<N.n;j++)this.spawn(k,0)});this.bossAt=Date.now()+60000;this.event=null;this.eventAt=Date.now()+90000;this.eventIndex=-1}
 safe(x,z){let c=this.F.safe;return !!c&&Math.hypot(x-c.x,z-c.z)<c.r}
 spawn(k,delay){let N=this.F.nests[k];return this.spawnNest(N,k,delay)}
 spawnNest(N,k,delay=0){let a=Math.random()*Math.PI*2,r=Math.random()*N.r,S=mobStat(N.t,N.lv),K=KIND[N.t]||{sp:100};if(N.elite){S.max=Math.round(S.max*3.5);S.dmg=Math.round(S.dmg*1.35)}
  this.mobs.push({i:++this.nid,t:N.t,k,x:N.x+Math.cos(a)*r,z:N.z+Math.sin(a)*r,h:Math.random()*6,hp:S.max,max:S.max,dmg:S.dmg,lv:N.lv,sp:Math.max(70,K.sp||100),st:'idle',tg:null,atk:0,wt:0,tx:N.x,tz:N.z,hx:N.x,hz:N.z,by:{},elite:N.elite?1:0,name:N.name,s:N.s,event:N.event||null,range:N.r,at:Date.now()+(delay||0)})}
 // 王每次出現在隨機的巢穴附近（不固定地點），並告訴大家大概的方向
 spawnBoss(){let B=this.F.boss,S=mobStat(B.t,B.lv,1),[cx,cz]=FD.ellipse,F=this.F,c=F.safe,far=F.nests.filter(n=>!n.elite&&Math.hypot(n.x-F.start[0],n.z-F.start[1])>1400&&(!c||Math.hypot(n.x-c.x,n.z-c.z)>c.r+800)&&F.portals.every(p=>Math.hypot(p.x-n.x,p.z-n.z)>500)),choices=far.length?far:F.nests.filter(n=>!n.elite),pool=choices.filter(n=>n!==this.lastBossNest),N=(pool.length?pool:choices)[Math.floor(Math.random()*(pool.length||choices.length))];this.lastBossNest=N;let x=N.x,z=N.z
  this.mobs.push({i:++this.nid,t:B.t,k:-1,x,z,h:3.14,hp:S.max,max:S.max,dmg:S.dmg,lv:B.lv,sp:90,st:'idle',tg:null,atk:0,wt:0,tx:x,tz:z,hx:x,hz:z,by:{},boss:1,name:B.n,s:B.s,at:Date.now()})
  let dx=x-cx,dz=z-cz,dir=(Math.abs(dz)>500?(dz<0?'北':'南'):'')+(Math.abs(dx)>500?(dx<0?'西':'東'):'')||'中間';this.all({t:'ev',k:'say',m:B.n+' 出現在島的'+dir+(dir==='中間'?'':'邊')+'！',c:'#ffb0b0'})}
 startEvent(now){let L=this.F.events;if(!L?.length)return;let ix=Math.floor(Math.random()*L.length);if(ix===this.eventIndex)ix=(ix+1)%L.length;this.eventIndex=ix;let E=L[ix];let [cx,cz]=FD.ellipse,dx=E.x-cx,dz=E.z-cz,dir=(Math.abs(dz)>500?(dz<0?'北':'南'):'')+(Math.abs(dx)>500?(dx<0?'西':'東'):'')||'中間';this.event={id:E.id,n:E.n,x:E.x,z:E.z,area:E.area,dir,end:now+90000,left:E.count};for(let i=0;i<E.count;i++)this.spawnNest({t:E.t,lv:E.lv,x:E.x,z:E.z,r:E.count>1?220:60,elite:E.elite,name:E.elite?E.n:undefined,s:E.elite?1.4:1,event:E.id},-2);this.all({t:'ev',k:'say',m:E.n+'・'+(E.area||'野外')+'（'+dir+'）！90 秒內前往挑戰',c:'#ffe27a'})}
 finishEvent(now,ok){if(!this.event)return;let E=this.event;this.event=null;this.eventAt=now+180000;this.mobs=this.mobs.filter(m=>!m.event);this.all({t:'ev',k:'say',m:E.n+(ok?'：挑戰完成！':'：活動結束'),c:ok?'#ffe27a':'#fff8dc'})}
 kill(M){M.hp=0;let by=Object.keys(M.by)
  // 組隊：同隊、在附近（1500 內）的隊員都拿經驗；掉落物每隊隨機給一個人。沒組隊的照舊：有出手就拿經驗和掉落
  let xp=new Set(by),loot=[],pcs=new Set
  for(const h of by){let q=this.m.get(h),pc=q&&q.pc;if(pc)pcs.add(pc);else loot.push(h)}
  for(const pc of pcs){let c=[...this.m.values()].filter(q=>q.pc===pc&&!q.dead&&Math.hypot(q.x-M.x,q.z-M.z)<1500).map(q=>q.id);for(const h of by){let q=this.m.get(h);if(q&&q.pc===pc&&!c.includes(h))c.push(h)}c.forEach(i=>xp.add(i));if(c.length)loot.push(c[Math.floor(Math.random()*c.length)])}
  this.all({t:'ev',k:'kill',i:M.i,mt:M.t,lv:M.lv,boss:M.boss?1:0,elite:M.elite?1:0,event:M.event||null,x:Math.round(M.x),z:Math.round(M.z),by,xp:[...xp],loot});this.mobs=this.mobs.filter(q=>q!==M)
  if(M.boss){this.bossAt=Date.now()+600000;this.all({t:'ev',k:'say',m:'打倒 '+M.name+'！10 分鐘後會再出現',c:'#ffe27a'})}else if(M.event){if(this.event&&--this.event.left<=0)this.finishEvent(Date.now(),true)}else this.spawn(M.k,this.F.nests[M.k].respawn||6000+Math.random()*4000)}
 all(o){let out=JSON.stringify(o);for(const q of this.m.values())try{q.ws.send(out)}catch{}}
 start(){if(this.timer)return;this.last=Date.now();this.timer=setInterval(()=>this.tick(),50)}
 tick(){let now=Date.now(),dt=Math.min(.25,(now-this.last)/1000);this.last=now
  if(!this.m.size){if(++this.idle>1200){clearInterval(this.timer);this.timer=null;this.idle=0;this.init()}return}this.idle=0
  if(!this.mobs.some(q=>q.boss)&&now>this.bossAt)this.spawnBoss()
  if(this.event&&now>=this.event.end)this.finishEvent(now,false);else if(!this.event&&this.F.events?.length&&now>=this.eventAt)this.startEvent(now)
  let P=[...this.m.values()].filter(p=>!p.dead&&!this.safe(p.x,p.z))
  for(const M of this.mobs){if(M.at>now)continue
   if(M.st==='chase'&&this.safe(M.x,M.z)){M.st='home';M.tg=null}
   if(M.st==='chase'){let p=this.m.get(M.tg);if(!p||p.dead||this.safe(p.x,p.z)){p=null;let bd=500;for(const q of P){let d=Math.hypot(q.x-M.x,q.z-M.z);if(d<bd){bd=d;p=q}}M.tg=p?p.id:null}
    if(!p||Math.hypot(M.x-M.hx,M.z-M.hz)>(M.boss?1400:1000)){M.st='home';M.tg=null;continue}
    let dx=p.x-M.x,dz=p.z-M.z,d=Math.hypot(dx,dz),reach=M.boss?150:80
    M.h=Math.atan2(dx,dz);if(d>reach){let v=M.sp*(M.boss?1.1:1)*dt;M.x+=dx/d*Math.min(v,d-reach+5);M.z+=dz/d*Math.min(v,d-reach+5)}
    else if(now>M.atk){M.atk=now+(M.boss?1600:1300);M.swing=now;let q=p;try{q.ws.send(JSON.stringify({t:'ev',k:'hurt',n:Math.round(M.dmg*gapD(q.gl||q.lv,M.lv)),x:Math.round(M.x),z:Math.round(M.z),i:M.i}))}catch{}}}
   else if(M.st==='home'){let dx=M.hx-M.x,dz=M.hz-M.z,d=Math.hypot(dx,dz);if(d<40){M.st='idle';M.hp=M.max;M.by={}}else{M.h=Math.atan2(dx,dz);let v=M.sp*1.6*dt;M.x+=dx/d*Math.min(v,d);M.z+=dz/d*Math.min(v,d)}}
   else{for(const q of P)if(Math.hypot(q.x-M.x,q.z-M.z)<(M.boss?500:340)){M.st='chase';M.tg=q.id;break}
    if(M.st==='idle'){if(now>M.wt){M.wt=now+2000+Math.random()*4000;let N=M.boss||M.event?{x:M.hx,z:M.hz,r:M.event?M.range:200}:this.F.nests[M.k],a=Math.random()*Math.PI*2,r=Math.random()*N.r;M.tx=N.x+Math.cos(a)*r;M.tz=N.z+Math.sin(a)*r}
     let dx=M.tx-M.x,dz=M.tz-M.z,d=Math.hypot(dx,dz);if(d>10){M.h=Math.atan2(dx,dz);let v=M.sp*.4*dt;M.x+=dx/d*Math.min(v,d);M.z+=dz/d*Math.min(v,d)}}}}
  // AI 20 Hz; 10 Hz nearby snapshots stay bandwidth-bounded.
  if(now-(this.snapAt||0)<96)return;this.snapAt=now
  // 每位玩家只收附近的怪
  for(const p of this.m.values()){let L=[];for(const M of this.mobs){if(M.at>now||Math.abs(M.x-p.x)>2400||Math.abs(M.z-p.z)>2000)continue
    L.push([M.i,M.t,Math.round(M.x),Math.round(M.z),Math.round(M.h*100),Math.round(M.hp),M.max,(M.boss?1:0)|(M.elite?2:0),M.boss||M.elite?M.name:0,0,0,Math.round((M.s||1)*100),M.lv,M.swing&&now-M.swing<400?1:0])}
   try{if(!(p.ws.bufferedAmount>65536))p.ws.send(JSON.stringify({t:'snap',ts:now,m:L,...(this.F.events?{fieldEvent:this.event}: {})}))}catch{}}}}

// ---------- 大廳：可加入的隊伍清單 ----------
export class Lobby{
 constructor(state,env){this.state=state;this.env=env;this.list=new Map;this.on=new Map;this.ac=new Map}
 async fetch(req){const u=new URL(req.url)
  if(u.pathname==='/chat'){try{return json(await this.chat(await req.json()))}catch(e){return json({error:String(e.message||e)})}}
  if(u.pathname==='/fr'){try{return json(await this.fr(await req.json()))}catch(e){return json({error:String(e.message||e)})}}
  if(u.pathname==='/mem'){let p=await req.json(),code=String(p.code||'');for(const id of p.ids||[])await this.state.storage.put('m:'+id,code);for(const id of p.gone||[]){let c=await this.state.storage.get('m:'+id);if(c===code)await this.state.storage.delete('m:'+id)}return json({ok:1})}
  if(u.pathname==='/where'){let c=await this.state.storage.get('m:'+String(u.searchParams.get('cid')||''));return json({code:c||null})}
  if(u.pathname==='/up'){let p=await req.json();if(p.gone||p.state!=='lobby'||p.n>=MAX)this.list.delete(p.code);else this.list.set(p.code,{...p,at:Date.now()});return json({ok:1})}
  let now=Date.now();for(const [k,v] of this.list)if(now-v.at>120000)this.list.delete(k)
  return json({parties:[...this.list.values()].sort((a,b)=>b.at-a.at).slice(0,20)})}
 // 好友：雙方都同意才算好友；只有好友看得到對方有沒有上線、在哪裡
 async who(p){let key=String(p.tok||'')+'|'+String(p.cid||''),A=this.ac.get(key),now=Date.now()
  if(!A||now-A.t>600000){let r=await authChar(this.env,p);A={cid:r.cid,t:now};this.ac.set(key,A);if(this.ac.size>5000)this.ac.clear()}
  return A.cid}
 // 世界頻道與密語：只放在記憶體裡（最近 300 則），大家每幾秒來拿新的
 async chat(p){const me=await this.who(p),now=Date.now();this.cm=this.cm||[];this.cn=this.cn||0;this.cs=this.cs||new Map
  let msg=''
  if(p.op==='say'){let x=chatClean(p.x),to=p.to?String(p.to):'',last=this.cs.get(me)||0
   if(!x)msg='沒有內容'
   else if(now-last<(to?800:2500))msg=to?'說太快了':'世界頻道每 2.5 秒才能說一句'
   else{let o=this.on.get(me),nm=String(p.name||'').slice(0,16)||'貓咪',tn=''
    if(to){let t=this.on.get(to);if(!t||now-t.at>75000)msg='對方現在不在線上';else{let F=await this.state.storage.get('f:'+to);tn=F&&F.n||String(p.tn||'').slice(0,16)}}
    if(!msg){this.cs.set(me,now);this.cm.push({id:++this.cn,ts:now,from:me,nm,x,...(to?{to,tn}:{})});if(this.cm.length>300)this.cm.splice(0,this.cm.length-300)}}}
  let after=+p.after||0,L=this.cm.filter(m=>m.id>after&&(!m.to||m.to===me||m.from===me))
  if(!after)L=L.slice(-30);else L=L.slice(-60)
  return {msg,last:this.cn,m:L.map(m=>({id:m.id,ts:m.ts,c:m.to?'w':'world',from:m.from,nm:m.nm,x:m.x,...(m.to?{to:m.to,tn:m.tn}:{})}))}}
 async fr(p){
  let now=Date.now()
  const me=await this.who(p),S=this.state.storage,get=async id=>(await S.get('f:'+id))||{n:'',f:[],i:[],o:[]},put=(id,X)=>S.put('f:'+id,X),rm=(L,x)=>L.filter(y=>y!==x)
  let M=await get(me),name=String(p.name||'').trim().slice(0,16)
  if(name&&M.n!==name){if(M.n&&(await S.get('n:'+M.n.toLowerCase()))===me)await S.delete('n:'+M.n.toLowerCase());M.n=name}
  if(name)await S.put('n:'+name.toLowerCase(),me)
  let prev=this.on.get(me),pinfo=p.info&&typeof p.info==='object'&&JSON.stringify(p.info).length<4000?p.info:(prev&&prev.info||null)
  this.on.set(me,{at:now,w:String(p.w||'').slice(0,24),lv:Math.max(0,Math.min(200,p.lv|0)),job:String(p.job||'').slice(0,12),info:pinfo})
  if(this.on.size>20000)for(const [k,v] of this.on)if(now-v.at>120000)this.on.delete(k)
  let msg='',op=String(p.op||'hb'),tid=String(p.id||'')
  if(op==='add'){let t=null
   if(tid&&await S.get('f:'+tid))t=tid;else t=await S.get('n:'+String(p.target||'').trim().toLowerCase())||null
   if(!t)msg='找不到這個角色（名字要完全一樣，而且對方要上線過）'
   else if(t===me)msg='不能加自己'
   else if(M.f.includes(t))msg='你們已經是好友了'
   else{let T=await get(t)
    if(M.i.includes(t)){M.i=rm(M.i,t);T.o=rm(T.o,me);M.f.push(t);T.f.push(me);msg='你們成為好友了！'}
    else if(M.o.includes(t))msg='已經送過邀請，等對方接受'
    else if(M.f.length>=100)msg='好友最多 100 人'
    else if(T.i.length>=50)msg='對方收到的邀請太多了'
    else{M.o.push(t);T.i.push(me);msg='已送出好友邀請給「'+(T.n||'對方')+'」'}
    await put(t,T)}}
  else if(op==='accept'&&M.i.includes(tid)){let T=await get(tid);M.i=rm(M.i,tid);T.o=rm(T.o,me);if(!M.f.includes(tid))M.f.push(tid);if(!T.f.includes(me))T.f.push(me);await put(tid,T);msg='你們成為好友了！'}
  else if(op==='decline'&&M.i.includes(tid)){let T=await get(tid);M.i=rm(M.i,tid);T.o=rm(T.o,me);await put(tid,T);msg='已拒絕邀請'}
  else if(op==='cancel'&&M.o.includes(tid)){let T=await get(tid);M.o=rm(M.o,tid);T.i=rm(T.i,me);await put(tid,T);msg='已收回邀請'}
  else if(op==='remove'&&M.f.includes(tid)){let T=await get(tid);M.f=rm(M.f,tid);T.f=rm(T.f,me);await put(tid,T);msg='已刪除好友'}
  if(op==='info'){if(!M.f.includes(tid))return {error:'只能看好友的資訊'};let o=this.on.get(tid);if(!o||now-o.at>75000||!o.info)return {error:'對方不在線上'};return {info:o.info}}
  await put(me,M)
  const nm=async id=>({id,n:(await get(id)).n||'（還沒上線過）'})
  const info=async id=>{let o=this.on.get(id),on=!!o&&now-o.at<75000;return {...(await nm(id)),on,w:on?o.w:'',lv:on?o.lv:0,job:on?o.job:''}}
  let f=await Promise.all(M.f.map(info));f.sort((a,b)=>(b.on-a.on)||a.n.localeCompare(b.n))
  return {msg,f,i:await Promise.all(M.i.map(nm)),o:await Promise.all(M.o.map(nm))}}}

// ---------- 隊伍房間 ----------
export class Party{
 constructor(state,env){this.state=state;this.env=env;this.m=new Map;this.leader=null;this.host=null;this.phase='lobby';this.created=false;this.diff=0;this.run=null;this.timer=null;this.pick={kind:'ex',ch:1,d:0}}
 async fetch(req){
  const u=new URL(req.url),pair=new WebSocketPair(),[c,s]=Object.values(pair);s.accept()
  const create=u.searchParams.get('create')==='1'
  let me=null,authing=false
  s.addEventListener('message',async e=>{let d;try{if(typeof e.data!=='string'||e.data.length>240000)return;d=JSON.parse(e.data)}catch{return}
   try{if(!me){if(d.t==='hello'&&!authing){authing=true;try{me=await this.hello(s,d,create)}finally{authing=false}}return}if(this.m.get(me)?.ws!==s)return;await this.onMsg(me,d)}catch(err){this.send(s,{t:'err',msg:String(err.message||err)})}})
  const bye=()=>{if(me)this.offline(me,s)}
  s.addEventListener('close',bye);s.addEventListener('error',bye)
  return new Response(null,{status:101,webSocket:c})}
 send(s,o){try{s.send(JSON.stringify(o))}catch{}}
 to(id,o){let M=this.m.get(id);if(M&&M.ws)this.send(M.ws,o)}
 all(o,except){let raw=JSON.stringify(o);for(const [id,M] of this.m)if(id!==except&&M.ws)try{M.ws.send(raw)}catch{}}
 view(){return {t:'party',code:this.code,leader:this.leader,host:this.host,phase:this.phase,diff:this.diff,pick:this.pick,run:this.run?{seed:this.run.seed,n:this.run.n,kind:this.run.kind}:null,
  members:[...this.m.values()].map(M=>({id:M.id,name:M.name,job:M.job,lv:M.lv,ready:M.ready,on:!!M.ws,dg:!!M.inDg}))}}
 sync(){this.all(this.view());this.lobby()}
 async lobby(gone){this.lastLobbyAt=Date.now();try{let L=this.env.LOBBY.get(this.env.LOBBY.idFromName('main'));let lead=this.m.get(this.leader)
  await L.fetch('https://lobby/up',{method:'POST',body:JSON.stringify({code:this.code,gone:gone||!this.m.size,state:this.phase,n:this.m.size,leader:lead?lead.name:'',lv:lead?lead.lv:0,dungeon:this.pick.kind==='ex'?'貓咪大遠征':'星落聖殿'})})}catch{}}
 // 驗證帳號：用 Supabase 的登入憑證確認角色屬於這個帳號（開發模式略過）
 async auth(d){
  if(this.env.DEV==='1')return {user:String(d.name||'測試').slice(0,16),cid:String(d.cid||d.name||'dev')}
  if(!d.tok||!d.cid)throw new Error('請先登入（離線模式不能組隊）')
  let r=await fetch(SB_URL+'/rest/v1/rpc/bs_chars_list',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({p_token:d.tok})})
  let j=await r.json();if(!r.ok||j.error||!Array.isArray(j.chars))throw new Error('登入已過期，請重新登入')
  if(!j.chars.some(c=>String(c.id)===String(d.cid)))throw new Error('角色不屬於這個帳號')
  return {user:j.username,cid:String(d.cid)}}
 async hello(s,d,create){
  if(!this.code)this.code=d.code
  await this.load()
  let a=await this.auth(d),id=a.cid,M=this.m.get(id);if(s.readyState!==1)return null
  if(M){if(M.rk!==d.rk&&M.ws)throw new Error('這個角色已經在隊伍裡');let old=M.ws;M.ws=s;M.left=0;if(old&&old!==s){try{old.close()}catch{}}}
  else{
   if(!this.created&&!create)throw new Error('找不到這個隊伍代碼')
   if(this.phase!=='lobby')throw new Error('隊伍已經在副本裡，不能中途加入')
   if(this.m.size>=MAX)throw new Error('隊伍滿了（最多 4 人）')
   this.created=true
   M={id,name:String(d.name||a.user).slice(0,16),job:String(d.job||'novice').slice(0,20),lv:Math.max(1,Math.min(120,d.lv|0)),ready:false,ws:s,rk:code()+code(),left:0}
   this.m.set(id,M);if(!this.leader)this.leader=id}
  Object.assign(M,movePeer(d));M.st=null;M.moveAt=0
  this.pickHost();this.save()
  this.send(s,{t:'welcome',you:id,rk:M.rk,peers:[...this.m.values()].filter(o=>o!==M&&o.ws&&o.st).map(o=>({...o.st,from:o.id})),reward:this.run&&this.run.rewards&&this.run.rewards[id]||null})
  this.sync()
  // 副本進行中重新連線：請主機補一份完整狀態
  if(this.phase==='run'){this.send(s,{t:'start',seed:this.run.seed,diff:this.diff,n:this.run.n,rejoin:1,kind:this.run.kind,ch:this.run.ch,d:this.run.d,mods:this.run.mods});if(this.host&&this.host!==id)this.to(this.host,{t:'need',from:id})}
  return id}
 // 主機：隊長在線（副本中還要人在副本裡）就由隊長；否則換下一位
 pickHost(){let L=this.m.get(this.leader),ok=M=>M&&M.ws&&(this.phase!=='run'||M.inDg)
  // 大遠征進行中：主機還在就不換（主機的電腦上才有完整的怪物狀態）
  if(this.phase==='run'&&this.run&&this.run.kind==='ex'&&ok(this.m.get(this.host)))return
  let h=ok(L)?this.leader:([...this.m.values()].find(ok)||[...this.m.values()].find(M=>M.ws)||{}).id||null
  if(h!==this.host){this.host=h;this.all({t:'host',id:h})}}
 offline(id,ws){let M=this.m.get(id);if(!M||M.ws!==ws)return;M.ws=null;M.st=null;this.all({t:'gone',id},id);M.left=Date.now();this.sync()
  if(this.timer)return
  this.timer=setInterval(()=>this.sweep(),2000)}
 sweep(){let now=Date.now(),changed=false
  for(const [id,M] of [...this.m]){if(M.ws)continue
   let gone=now-M.left
   if(id===this.leader&&gone>GRACE_HOST){let nx=[...this.m.values()].find(o=>o.ws);if(nx){this.leader=nx.id;changed=true;this.all({t:'note',msg:M.name+' 斷線了，'+nx.name+' 成為新隊長'})}}
  }
  if(this.phase==='run'&&![...this.m.values()].some(M=>M.ws)&&Math.min(...[...this.m.values()].map(M=>now-M.left))>GRACE_RUN){this.phase='lobby';this.run=null;changed=true}
  if(changed){this.pickHost();this.sync()}else this.pickHost()
  if(![...this.m.values()].some(M=>!M.ws)||![...this.m.values()].some(M=>M.ws)&&this.phase==='lobby'){clearInterval(this.timer);this.timer=null}
  if(changed)this.save()
  if(!this.m.size){this.phase='lobby';this.run=null;this.created=false;this.lobby(true)}}
 // 隊伍成員存起來：伺服器重開或所有人都下線，隔天上線還是同一隊（只有按「離開隊伍」才會退出）
 async load(){if(this.loadPromise)return this.loadPromise;this.loadPromise=(async()=>{try{let p=await this.state.storage.get('p');if(p&&p.members&&!this.m.size){for(const o of p.members)this.m.set(o.id,{...o,ready:false,ws:null,left:Date.now()-GRACE_RUN-1});this.leader=p.leader||(p.members[0]||{}).id||null;this.created=this.m.size>0}}catch{}})();return this.loadPromise}
 save(gone){try{this.env.LOBBY.get(this.env.LOBBY.idFromName('main')).fetch('https://lobby/mem',{method:'POST',body:JSON.stringify({code:this.code,ids:[...this.m.keys()],gone:gone||[]})})}catch{}try{if(!this.m.size)this.state.storage.delete('p');else this.state.storage.put('p',{leader:this.leader,members:[...this.m.values()].map(M=>({id:M.id,name:M.name,job:M.job,lv:M.lv,rk:M.rk}))})}catch{}}
 async onMsg(id,d){let M=this.m.get(id);if(!M)return
  switch(d.t){
   case 'say':{let now=Date.now(),x=chatClean(d.x);if(!x||now-(M.sayT||0)<1000)break;M.sayT=now;this.all({t:'say',c:'party',from:id,nm:M.name,x,ts:now});break}
   case 'ready':if(this.phase==='lobby'){M.ready=!!d.v;this.sync()}break
   // 隊長選目的地：星落聖殿或貓咪大遠征（章節、難度）
   case 'pick':if(id===this.leader&&this.phase==='lobby'){let ex=d.kind==='ex',ch=Math.max(0,Math.min(4,d.ch|0)),dd=Math.max(0,Math.min(2,d.d|0));this.pick={kind:ex?'ex':'dg',ch,d:dd};this.sync()}break
   case 'info':{let oldJob=M.job,oldLv=M.lv,oldIn=M.inDg,oldPhase=this.phase;M.job=String(d.job||M.job).slice(0,20);M.lv=Math.max(1,Math.min(120,d.lv|0));M.fc=!!d.fc;let w=!!d.dg;if(w!==M.inDg){M.inDg=w;this.pickHost()}
    // 大遠征：所有人都離開大地圖，隊伍就回到大廳
    if(this.phase==='run'&&this.run&&this.run.kind==='ex'&&Date.now()-this.run.t>5000&&![...this.m.values()].some(o=>o.ws&&o.inDg)){this.phase='lobby';this.run=null;for(const o of this.m.values())o.ready=false;this.all({t:'ended'})}
    if(oldJob!==M.job||oldLv!==M.lv||oldIn!==M.inDg||oldPhase!==this.phase)this.sync();else if(this.phase==='lobby'&&Date.now()-(this.lastLobbyAt||0)>30000)this.lobby();break}
   // 隊長在遠征隊長那裡選好難度：問每個隊員要不要參加，大家同意（ready）後隊長那邊自動出發
   case 'ask':if(id===this.leader&&this.phase==='lobby'){let ch=Math.max(0,Math.min(4,d.ch|0)),dd=Math.max(0,Math.min(2,d.d|0));this.pick={kind:'ex',ch,d:dd};for(const o of this.m.values())o.ready=o.id===this.leader;this.all({t:'ask',ch,d:dd,from:M.name});this.sync()}break
   case 'deny':if(this.phase==='lobby'){M.ready=false;this.all({t:'deny',name:M.name});this.sync()}break
   case 'start':
    if(id!==this.leader)throw new Error('只有隊長可以開始')
    if(this.phase!=='lobby')return
    if([...this.m.values()].some(o=>o.ws&&!o.ready&&o.id!==this.leader))throw new Error('還有隊員沒有準備好')
    {let P=this.pick,ex=P.kind==='ex';if(!ex)throw new Error('星落聖殿暫時關閉，請選貓咪大遠征');if(ex&&[...this.m.values()].some(o=>o.ws&&o.lv<EXLV[P.ch]))throw new Error('有隊員等級不夠進這一章（要 Lv.'+EXLV[P.ch]+'）')
    let mods=ex?String(d.mods||'').split(',').filter(k=>MODK.includes(k)).slice(0,3).join():''
    this.phase='run';this.diff=0;this.run={seed:Math.floor(rnd()*1e9),n:[...this.m.values()].filter(o=>o.ws).length,members:[...this.m.keys()],cleared:false,elites:0,rewards:{},t:Date.now(),kind:P.kind,ch:P.ch,d:P.d,mods}
    this.all({t:'start',seed:this.run.seed,diff:this.diff,n:this.run.n,kind:P.kind,ch:P.ch,d:P.d,mods});this.sync()}break
   case 'leave':this.m.delete(id);this.all({t:'gone',id});try{M.ws&&M.ws.close()}catch{}
    if(id===this.leader){let nx=[...this.m.values()].find(o=>o.ws)||[...this.m.values()][0];this.leader=nx?nx.id:null;if(nx)this.all({t:'note',msg:M.name+' 離開了，'+nx.name+' 成為新隊長'})}
    else this.all({t:'note',msg:M.name+' 離開了隊伍'})
    if(!this.m.size){this.phase='lobby';this.run=null;this.created=false}
    this.save([id])
    this.pickHost();this.sync();break
   case 'lead':if(id===this.leader&&this.m.has(d.to)){this.leader=d.to;this.pickHost();this.all({t:'note',msg:this.m.get(d.to).name+' 成為新隊長'});this.sync()}break
   case 'end':if(id===this.leader&&this.phase==='run'){this.phase='lobby';this.run=null;for(const o of this.m.values())o.ready=false;this.all({t:'ended'});this.sync()}break
   // 主機送出的世界狀態與事件：轉給其他人（受傷事件只給被打的人）
   case 'snap':case 'ev':
    if(id!==this.host)return
    if(d.t==='ev'&&d.k==='clear'){if(this.run&&this.run.kind!=='ex')this.clear(d);return}
    if(d.to){this.to(d.to,d);return}
    this.all(d.t==='snap'?{...d,ts:finite(d.ts,Date.now())||Date.now()}:d,id);break
   // 隊員打怪的傷害交給主機結算
   case 'dmg':if(this.host&&id!==this.host)this.to(this.host,{...d,from:id});break
   // 玩家自己的位置、動作、技能特效：轉給其他人
   case 'st':{
    let now=Date.now();if(now-(M.moveAt||0)<30)break;M.moveAt=now
    let o={...d,from:id,ts:finite(d.ts,now)||now,srv:now,sid:M.sid,seq:++M.seq}
    if(d.o&&typeof d.o==='object'&&JSON.stringify(d.o).length<4000)M.o=d.o
    M.st={...o,o:M.o};for(const q of this.m.values())if(q!==M&&q.ws&&!(q.ws.bufferedAmount>65536))this.send(q.ws,o);break}
   case 'fx':case 'sw':this.all({...d,from:id},id);break
   case 'ping':this.send(M.ws,{t:'pong',c:d.c});break}}
 // 首領倒下：伺服器替每位參加的玩家各自擲獎勵（一場只算一次）
 clear(d){let R=this.run;if(!R||R.cleared)return;R.cleared=true;R.elites=Math.max(0,Math.min(10,d.elites|0))
  for(const id of R.members){let M=this.m.get(id);if(!M)continue
   let first=!!M.fc,mat=REWARD.mat[0]+Math.floor(rnd()*(REWARD.mat[1]-REWARD.mat[0]+1))+(first?REWARD.firstMat:0)+R.elites*REWARD.eliteMat
   let rw={t:'reward',mat,uniq:rnd()<REWARD.uniq?REWARD.uniqKinds[Math.floor(rnd()*REWARD.uniqKinds.length)]:null,cos:rnd()<REWARD.cos,time:d.time|0}
   R.rewards[id]=rw;this.to(id,rw)}
  this.all({t:'ev',k:'clear',time:d.time|0,elites:R.elites},this.host);this.to(this.host,{t:'ev',k:'clearok'})}}
