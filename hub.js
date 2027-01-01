// 3D 主城「霓虹貓街」：一座島、所有 NPC 都在這裡（用 isle.html 的主城模式）。
// 2D 的五座主城還留著（HUB_ON 改成 false 就回到 2D）；去副本、時光貓洞時照舊切到 2D 地圖，回來再顯示 3D 主城。
// 最後載入（在 game.js、mp.js 之後）。
const HUB_ON=true
let hubFrame=null,hubNpcs=[]
const hubOn=()=>!!(hubFrame&&hubFrame.style.display!=='none')
// 把五座城的 NPC 收在一起（重複的只留一個），再加上時光貓洞和組隊
function hubList(){let L=[],seen=new Set
 const off=D2_OFF?['dg','rd','rift']:[]
 for(const t of TOWNS)(maps[t].npcs||[]).forEach((n,i)=>{if(off.includes(n.role))return;let key=n.role==='shop'||n.role==='talk'?n.name:n.role==='job'?n.name:n.role;if(seen.has(key))return;seen.add(key);L.push({id:t+':'+i,name:n.name,role:n.role,job:n.job||'',tag:n.role==='job'&&JOBS[n.job]?JOBS[n.job].n+'轉職':'',look:n.look||(n.job?{job:n.job,weapon:n.weapon,girl:!!n.girl}:{}),t,i})})
 if(!D2_OFF&&!L.some(n=>n.role==='dg'))L.push({id:'dg',name:'遺跡引導貓 星婆',role:'dg',look:{kind:'elder',cloth:'#5a6ad8',scarf:'#ffe27a',acc:'beard'}})
 const ord={field:-1,ex:0,party:1,dg:2,rd:3,rift:4,job:5,shop:6,talk:7};if(!D2_OFF)L.push({id:'rift',name:'時光守門貓',role:'rift',look:{kind:'british',cloth:'#5a3aa0',scarf:'#c8a8ff'}});L.push({id:'exch',name:'徽章兌換 斑斑',role:'shop',job:'',tag:'',look:{kind:'tabby',cloth:'#c8a03a',scarf:'#ffe27a'}});L.push({id:'field',name:'野外傳送門 貓導遊',role:'field',look:{kind:'persian',cloth:'#2a8a8a',scarf:'#7ae8ff'}});L.push({id:'party',name:'組隊看板貓',role:'party',look:{kind:'tabby',cloth:'#3a8a6a',scarf:'#ffe27a'}})
 L.sort((a,b)=>ord[a.role]-ord[b.role]);hubNpcs=L;return L}
function hubPowNow(){let B=(68+level*4+flatAtk())*(1+stat('atk')/100)*Math.min(1,.3+(level-1)*.03);return {atk:B/62,hp:maxHP()/1000,crit:Math.min(.75,stat('crit')/100),spd:1+Math.min(.5,stat('spd')/100),...combatTempoPower(),dr:upDR(),leech:stat('leech')/100,...talPower()}}
function hubOpenFrame(){if(hubFrame)return
 let p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(p);let S=getComputedStyle(p),safe=[S.paddingTop,S.paddingRight,S.paddingBottom,S.paddingLeft];p.remove()
 window.EXL={pfx:(typeof dgSave!=='undefined'&&dgSave.fx)||'full',name:BS.charName||'貓咪',job:JOBS[job].n,sk:typeof isleSk==='function'?isleSk():[],shoot:isShooter()?heroWK():'',opt:JSON.parse(JSON.stringify(heroOpt())),col:'',borrow:false,level,health:Math.max(1,Math.min(hp,maxHP())),pow:hubPowNow(),diff:{n:'',hp:1,dmg:1},safe,vol:muted?0:gameVolume/100,d:0,ch:1,mode:'town',isl:'',mods:'',party:null,me:String(BS.char),npcs:hubList().map(n=>({id:n.id,name:n.name,role:n.role,job:n.job,tag:n.tag,look:n.look}))}
 let f=document.createElement('iframe');f.src='isle.html?run&v=20270102-05';f.title='霓虹貓街';f.allow='autoplay';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9000;background:#120c22';f.onload=()=>{f.contentWindow?.focus();BlueNet.flush(f,HN.inbox)};document.body.append(f);hubFrame=f;document.getElementById('boot')?.remove()}
function hubShow(){if(!HUB_ON)return;if(portrait)toggle();let enter=!hubOn();if(!hubFrame)hubOpenFrame();hubFrame.style.display='';hubConnect();hold={};try{let w=hubFrame.contentWindow;w.gameAudioActive?.(true);w.fieldPow?.(hubPowNow());if(enter)w.fieldSetHealth?.(Math.max(1,Math.min(hp,maxHP())));w.focus()}catch{}}
function hubHide(){if(hubFrame){hubFrame.style.display='none';try{hubFrame.contentWindow.gameAudioActive?.(false)}catch{}}hubDisconnect();if(typeof hubLayer==='function')hubLayer()}
// 主城連線：看得到其他在霓虹貓街的玩家（離開主城就斷線）
const HN={ws:null,want:false,tries:0,timer:null,inbox:BlueNet.inbox()}
window.hubNet={send:o=>BlueNet.send(HN.ws,o),stats:()=>BlueNet.stats(HN.ws)}
function hubConnect(){HN.want=true;if(HN.ws||BS.offline||!BS.token&&!BS.dev||HN.timer||!hubOn())return
 const url=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/mp/town?ch='+(window.SHOPS?SHOPS.ch:1)
 HN.inbox=BlueNet.inbox()
 try{HN.ws=BlueNet.connect(url,()=>({t:'hello',tok:BS.token,cid:String(BS.char),name:BS.charName||BS.user||'貓咪'}),(d,ws)=>{
  if(HN.ws!==ws||!HN.want)return
  if(d.t==='welcome')HN.tries=0
  if(d.t==='say'&&window.chatIn)chatIn({c:'area',from:d.from,nm:d.nm,x:d.x,ts:d.ts})
  if(d.t==='pm'){peerPm(d,'hub');return}if(d.t==='shop'){window.shopPing&&shopPing(d);return}
  if(d.t==='err'){try{hubFrame.contentWindow.townSay(d.msg,3,'#ffb0b0')}catch{};return}
  BlueNet.deliver(hubFrame,d,HN.inbox)
 },ws=>{if(HN.ws!==ws)return;HN.ws=null;if(HN.want&&hubOn())HN.timer=setTimeout(()=>{HN.timer=null;if(HN.want)hubConnect()},BlueNet.retry(HN.tries++))})}catch{HN.timer=setTimeout(()=>{HN.timer=null;if(HN.want)hubConnect()},BlueNet.retry(HN.tries++))}
}
function hubDisconnect(){HN.want=false;clearTimeout(HN.timer);HN.timer=null;let w=HN.ws;HN.ws=null;HN.inbox=BlueNet.inbox();if(w)try{w.close()}catch{}}
// 2D 畫面跳出的提示文字，在 3D 主城裡也顯示
setInterval(()=>{if(!hubOn())return;for(const o of damage)if(o&&!o._hub&&typeof o.n==='string'&&/[^\d\s+\-,.!！]/.test(o.n)&&clock-o.t<1){o._hub=1;try{hubFrame.contentWindow.townSay(o.n,2.6,o.c||'#fff')}catch{}}},200)
// 主城裡跟 NPC 說話：照 2D 主城的規則打開面板（轉職要在那位師父的城，所以先把所在城換過去）
window.hubAct=id=>setTimeout(()=>{let n=hubNpcs.find(q=>q.id===id);if(!n)return;window.focus()
 if(n.role==='field'){openPanel('field');return}if(n.role==='rift'){openPanel('rift');return}if(n.id==='dg'){openPanel('dg');return}if(n.role==='party'){openPanel('party');mpRefreshList();return}
 let N=maps[n.t].npcs[n.i];if(!N)return;if(TOWNS.includes(n.t)&&mapId!==n.t){mapId=n.t;lastTown=n.t}shopNpc=N
 if(N.role==='talk')say(N.lines);else if(N.role==='dg')openPanel('dg');else if(N.role==='job')openJobTeacher(N);else openPanel(N.role==='rd'?'rd':N.role==='ex'?'ex':'shop')},0)
window.hubOpen=k=>setTimeout(()=>{window.focus();if(k==='party'){openPanel('party');mpRefreshList();return}openPanel({shop2:'cash',set:'settings'}[k]||k)},0)
if(HUB_ON){
 // 面板要蓋在 3D 主城上面：開面板時把整個 2D 畫面層提到最上面，但 2D 畫面本身隱藏、背景透明
 document.head.insertAdjacentHTML('beforeend','<style>main.hubm{background:transparent!important;box-shadow:none!important}main.hubm>img,main.hubm>canvas,main.hubm>#bar{visibility:hidden!important}</style>')
 function hubLayer(){let m=document.querySelector('main'),on=hubOn()&&modal;m.classList.toggle('hubm',on);m.style.zIndex=on?9500:''}
 {const _d=display;display=function(){let r=_d();hubLayer();return r}}
 {const _lm=loadMap;loadMap=function(id,ax){let r=_lm(id,ax);if(TOWNS.includes(mapId)&&!exFrame)hubShow();else hubHide();return r}}
 {const _go=exGo;exGo=function(...a){let r=_go(...a);if(exFrame)hubHide();return r}}
 {const _cl=exClose;exClose=function(){_cl();if(TOWNS.includes(mapId))hubShow()}}
 // 關掉面板就把鍵盤交回主城
 {const _op=openPanel;openPanel=function(name){let r=_op(name);if(!name)setTimeout(()=>{let f=(typeof fieldFrame!=='undefined'&&fieldFrame)||exFrame||(hubOn()?hubFrame:null);try{f&&f.contentWindow.focus()}catch{}},0);return r}}
 // 3D 主城開著時，2D 主城不用跑（省電）
 {const _fr=frame;frame=function(now){if(hubOn()&&!modal){last=now;requestAnimationFrame(frame);return}return _fr(now)}}
 // 舊存檔可能停在第三批野外或其他非主城圖；3D 模式一定要建立主城 iframe。
 if(TOWNS.includes(mapId))hubShow()
 else if(D2_OFF&&FIELDS_OFF)loadMap(TOWNS.includes(lastTown)?lastTown:7)
}
if(typeof D2_OFF!=='undefined'&&!D2_OFF)document.getElementById('boot')?.remove()


// ---------- 點其他玩家：角色資訊＋組隊邀請 ----------
// 私訊走主城／野外的連線（伺服器只轉送）。對方已有隊伍時伺服器直接擋下，要對方自己退出才能再組。
window.mpHas=()=>!!(typeof MP!=='undefined'&&MP.code)
const PEER={who:null,info:null,msg:'',inv:null,sentT:0,via:'hub'}
const peerNet=()=>PEER.via==='field'&&typeof fieldNet!=='undefined'?fieldNet:hubNet
function peerSend(to,b){peerNet().send({t:'pm',to:String(to),b})}
function peerMine(){let eq=SLOTS.map(([k,n])=>{let it=gear[k];return it?{k,s:n,n:String(it.name||'').slice(0,24),r:it.r|0,u:it.up|0,cs:it.cs!=null?(typeof CSETS!=='undefined'&&CSETS[it.cs]?CSETS[it.cs][0]:''):''}:{k,s:n}})
 let o=null;try{o=JSON.parse(JSON.stringify(heroOpt()));if(o.cos)delete o.cos.mount;if(JSON.stringify(o).length>1600)o={kind:o.kind,job:o.job,tier:o.tier,girl:o.girl,cosHat:o.cosHat,cosCape:o.cosCape,wskin:o.wskin,cloth:o.cloth,scarf:o.scarf}}catch{}
 return {nm:BS.charName||'貓咪',lv:level,job:JOBS[job].n,atk:flatAtk()+level*3,hp:maxHP(),eq,o,pt:mpHas()?1:0,ptn:typeof MP!=='undefined'?MP.members.length:0,crit:Math.round(stat('crit')),spd:Math.round(stat('spd')),wk:typeof wkNow==='function'?wkNow():''}}
// 點玩家先跳出小選單：角色資訊／邀請組隊／密語
window.peerOpen=o=>setTimeout(()=>{PEER.via=o.field?'field':'hub';PEER.who={id:String(o.id),nm:o.nm,lv:o.lv};PEER.info=null;PEER.msg='';peerSend(o.id,{k:'info?'});peerMenu()},0)
function peerMenu(){document.querySelectorAll('.pmenu').forEach(e=>e.remove());let w=PEER.who;if(!w)return
 let d=document.createElement('div');d.className='pmenu';d.innerHTML='<div class="pm-box"><b>'+esc(w.nm||'玩家')+'</b><small>Lv.'+(w.lv||1)+'</small><button data-pm="info">👤 角色資訊</button><button data-pm="inv">🐾 邀請組隊</button><button data-pm="wsp">💬 密語</button>'+(PEER.via==='hub'&&typeof trStart==='function'?'<button data-pm="trade">🤝 交易</button>':'')+'<button class="pm-x" data-pm="x">取消</button></div>'
 d.onclick=e=>{let b=e.target.closest('[data-pm]');if(!b){if(e.target===d)d.remove();return}let k=b.dataset.pm;d.remove()
  if(k==='info')openPanel('peer');else if(k==='inv'){openPanel('peer');peerInvite()}else if(k==='wsp')peerWsp(w);else if(k==='trade')trStart(w)}
 document.body.append(d)}
function peerWsp(w){document.querySelectorAll('.pmenu').forEach(e=>e.remove());let d=document.createElement('div');d.className='pmenu';d.innerHTML='<div class="pm-box wide"><b>密語給 '+esc(w.nm||'玩家')+'</b><input maxlength=60 placeholder="想說什麼？（60 字內）"><div class="pm-row"><button class="pm-x" data-pm="x">取消</button><button class="pm-go" data-pm="go">送出</button></div></div>'
 let inp=d.querySelector('input'),go=()=>{let t=inp.value.trim();if(!t)return;peerSend(w.id,{k:'wsp',t:t.slice(0,60),nm:BS.charName||'貓咪'});wspLog(w.nm,t,true);d.remove()}
 inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')go();if(e.key==='Escape')d.remove()})
 d.onclick=e=>{let b=e.target.closest('[data-pm]');if(!b){if(e.target===d)d.remove();return}if(b.dataset.pm==='go')go();else d.remove()}
 document.body.append(d);setTimeout(()=>inp.focus(),30)}
// 密語：右下角小對話框，最近 6 則
const WSP=[]
function wspLog(nm,t,mine,from){WSP.push({nm,t,mine,from,at:Date.now()});if(WSP.length>6)WSP.shift();let box=document.getElementById('wspbox');if(!box){box=document.createElement('div');box.id='wspbox';document.body.append(box)}
 box.innerHTML='<div class="wsp-h">密語<button aria-label="關閉">✕</button></div>'+WSP.map(m=>'<p class="'+(m.mine?'me':'')+'"><b>'+(m.mine?'→ '+esc(m.nm):esc(m.nm))+'</b>'+esc(m.t)+(!m.mine&&m.from?' <a data-wr="'+esc(m.from)+'">回覆</a>':'')+'</p>').join('')
 box.classList.add('on');clearTimeout(box._t);box._t=setTimeout(()=>box.classList.remove('on'),12000)
 box.querySelector('.wsp-h button').onclick=()=>box.classList.remove('on')
 box.querySelectorAll('[data-wr]').forEach(a=>a.onclick=()=>{let m=WSP.find(q=>q.from===a.dataset.wr);peerWsp({id:a.dataset.wr,nm:m?m.nm:''})})}
window.peerPm=(d,via)=>{let b=d.b||{},from=String(d.from)
 if(b.k==='info?'){PEER.via=via;peerSend(from,{k:'info',v:peerMine()});return}
 if(b.k==='info'){if(PEER.who&&PEER.who.id===from){PEER.info=b.v;if(modal&&panel==='peer')display()}return}
 if(b.k==='gone'){if(PEER.who&&PEER.who.id===from){PEER.msg='對方已經離開這張地圖了。';if(modal&&panel==='peer')display()}return}
 if(b.k==='wsp'){PEER.via=via;wspLog(d.nm||b.nm||'玩家',String(b.t||'').slice(0,60),false,from);return}
 if(b.k==='inv'){PEER.via=via
  if(mpHas()){peerSend(from,{k:'invno',why:'busy'});return}
  PEER.inv={from,nm:d.nm||b.nm||'玩家',code:b.code,lv:b.lv|0};openPanel('peerInv');return}
 if(b.k==='invno'){let w={busy:'對方已經在隊伍裡了，要等他自己退出隊伍才能邀請。',no:'對方婉拒了邀請。',town:'對方不在主城，要回主城才能加入隊伍。',full:'隊伍已經滿了。'}[b.why]||'邀請沒有成功。';PEER.msg=w;say3d(w);if(modal&&panel==='peer')display();return}
 if(b.k==='invok'){let w=(d.nm||'對方')+' 加入了你的隊伍！';PEER.msg=w;say3d(w);if(modal&&panel==='peer')display();return}}
function say3d(t){try{let f=(typeof fieldFrame!=='undefined'&&fieldFrame)||hubFrame;f&&f.contentWindow&&f.contentWindow.townSay?f.contentWindow.townSay(t,3,'#bfe8ff'):damage.push({x,y:y-140,n:t,t:clock,c:'#bfe8ff'})}catch(e){}}
async function peerInvite(){let w=PEER.who;if(!w)return
 if(!mpPlaceOK()){PEER.msg='要在主城才能邀請組隊（設定裡可以開啟「野外也能組隊」）。';display();return}
 if(typeof MP!=='undefined'&&MP.members.length>=4){PEER.msg='你的隊伍已經滿了（4 人）。';display();return}
 if(PEER.info&&PEER.info.pt){PEER.msg='對方已經在隊伍裡了，要等他自己退出隊伍才能邀請。';display();return}
 if(Date.now()-PEER.sentT<3000)return;PEER.sentT=Date.now()
 if(!mpHas()){PEER.msg='正在建立隊伍…';display();mpCreate();let t0=Date.now();while(!(MP.code&&MP.on)&&Date.now()-t0<6000)await new Promise(r=>setTimeout(r,200));if(!(MP.code&&MP.on)){PEER.msg='建立隊伍失敗，等一下再試。';display();return}}
 peerSend(w.id,{k:'inv',code:MP.code,nm:BS.charName||'貓咪',lv:level});PEER.msg='已經送出邀請，等對方回覆…';display()}
function peerAccept(){let v=PEER.inv;if(!v)return
 if(mpHas()){PEER.msg='你已經在隊伍裡了，要先退出隊伍才能加入別人的。';display();return}
 if(!mpPlaceOK()){peerSend(v.from,{k:'invno',why:'town'});PEER.inv=null;PEER.msg='';openPanel('');return}
 peerSend(v.from,{k:'invok'});PEER.inv=null;mpJoin(v.code);openPanel('party')}
function peerDecline(){let v=PEER.inv;if(v)peerSend(v.from,{k:'invno',why:'no'});PEER.inv=null;openPanel('')}
const PEER_RC=['#a89880','#3a8ae0','#e0a020','#e0702a','#b06a2a']
function peerHTML(){let w=PEER.who||{},v=PEER.info
 let pic='';if(v&&v.o){try{pic=portraitURL(-2,v.o)}catch{}}
 let eq=v?'<div class="pv-slots">'+v.eq.map(e=>'<div class="pv-slot'+(e.n?' on':'')+'" style="--rc:'+PEER_RC[e.r|0]+'"><img src="'+(e.k?Cat.icon(e.k,0,v.wk||''):'')+'" alt=""><span><small>'+e.s+'</small><b>'+(e.n?esc(e.n)+(e.u?' +'+e.u:''):'沒有裝備')+'</b>'+(e.cs?'<i>'+esc(e.cs)+'</i>':'')+'</span></div>').join('')+'</div>':'<p class="pv-note">讀取中…</p>'
 let me=mpHas(),inTown=mpPlaceOK(),busy=v&&v.pt,dis=!inTown||busy||!v
 let note=PEER.msg?'<p class="pv-msg">'+esc(PEER.msg)+'</p>':busy?'<p class="pv-msg">對方已經在隊伍裡（'+(v.ptn||'?')+' 人），要等他自己退出才能邀請。</p>':!inTown?'<p class="pv-msg">要在主城才能邀請組隊。</p>':''
 let st=v?'<div class="pv-st"><span>攻擊 <b>'+v.atk+'</b></span><span>生命 <b>'+v.hp+'</b></span>'+(v.crit!=null?'<span>暴擊 <b>+'+v.crit+'%</b></span><span>移速 <b>+'+v.spd+'%</b></span>':'')+'<span>隊伍 <b>'+(v.pt?'已有隊伍':'沒有隊伍')+'</b></span></div>':''
 return win(esc(v?v.nm:w.nm||'玩家'),'Lv.'+(v?v.lv:w.lv||1)+(v?'　'+esc(v.job):''),PV_CSS+'<div class="pv pv2"><div class="pv-pic">'+(pic?'<img src="'+pic+'" alt="">':'')+'<b>'+esc(v?v.nm:w.nm||'')+'</b><small>'+(v?esc(v.job)+'・Lv.'+v.lv:'')+'</small></div><div class="pv-r">'+st+eq+note+'</div></div>',
  (typeof FR!=='undefined'&&FR.f.some(f=>f.id===String(w.id))?'<button class="ghost" data-fr="wsp" data-fid="'+esc(String(w.id||''))+'" data-fname="'+esc(v?v.nm:w.nm||'')+'">💬 密語</button>':'<button class="ghost" data-fr="add" data-fid="'+esc(String(w.id||''))+'" data-fname="'+esc(v?v.nm:w.nm||'')+'" '+(w.id?'':'disabled')+'>➕ 加好友</button>')+'<button class="ghost" data-peer-trade '+(v&&inTown?'':'disabled')+'>🤝 交易</button><button class="cta" data-peer-inv '+(dis?'disabled':'')+'>邀請組隊</button>')}
const PV_CSS='<style>.pv2{display:grid;grid-template-columns:minmax(150px,220px) 1fr;gap:12px;align-items:start}.pv-pic{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px;border-radius:14px;background:radial-gradient(circle at 50% 40%,#fff,#ffe6c8);border:2px solid #ecc9a4}.pv-pic img{width:100%;max-width:200px;aspect-ratio:440/560;object-fit:contain}.pv-pic small{opacity:.75}.pv-r{display:flex;flex-direction:column;gap:8px;min-width:0}.pv-slots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.pv-slot{display:flex;gap:6px;align-items:center;padding:5px 8px;border:2px dashed #e0c8a8;border-radius:10px;background:#fffaf2;min-width:0;opacity:.7}.pv-slot.on{border:2px solid var(--rc);opacity:1;background:#fff}.pv-slot img{width:36px;height:36px;flex:none}.pv-slot span{display:flex;flex-direction:column;min-width:0}.pv-slot small{font-size:.75em;opacity:.7}.pv-slot b{color:var(--rc);font-size:.9em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pv-slot i{font-style:normal;font-size:.72em;color:#2a9a5a}body.vport .pv2{grid-template-columns:1fr}body.vport .pv-pic img{max-width:150px}</style>'
function peerInvHTML(){let v=PEER.inv||{},me=mpHas()
 return win('組隊邀請','','<div class="pv"><p class="pv-big"><b>'+esc(v.nm||'玩家')+'</b>（Lv.'+(v.lv||1)+'）邀請你加入隊伍</p>'+(me?'<p class="pv-msg">你已經在隊伍裡了，要先退出隊伍才能加入別人的。</p>':'')+(PEER.msg&&!me?'<p class="pv-msg">'+esc(PEER.msg)+'</p>':'')+'</div>',
  '<button class="ghost" data-peer-no>婉拒</button><button class="cta" data-peer-ok '+(me?'disabled':'')+'>加入</button>')}
{const _ph=panelHTML;panelHTML=function(){return panel==='peer'?peerHTML():panel==='peerInv'?peerInvHTML():_ph()}}
document.addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-peer-inv],[data-peer-ok],[data-peer-no],[data-peer-trade]');if(!b||b.disabled)return;e.stopPropagation()
 if(b.hasAttribute('data-peer-trade')){let w=PEER.who;openPanel('');if(w&&typeof trStart==='function')trStart(w)}else if(b.hasAttribute('data-peer-inv'))peerInvite();else if(b.hasAttribute('data-peer-ok'))peerAccept();else peerDecline()},true)
// 已經有隊伍時不能再建立或加入別的隊伍：要自己先退出
{const _c=mpCreate;mpCreate=function(){if(mpHas()){MP.msg='你已經在隊伍裡了，要先退出隊伍才能建立新的。';display();return}return _c.apply(this,arguments)}}
{const _j=mpJoin;mpJoin=function(c){if(mpHas()){MP.msg='你已經在隊伍裡了，要先退出隊伍才能加入別的隊伍。';display();return}return _j.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`
.pv{display:flex;flex-direction:column;gap:calc(.6*var(--u))}
.pv-st{display:flex;gap:calc(.6*var(--u));flex-wrap:wrap}.pv-st span{background:#fff;border:2px solid #f0dcc0;border-radius:99px;padding:.2em .9em;color:#8a6a4e;font-size:calc(.85*var(--u))}.pv-st b{color:#5a3a2a}
.pv-eq{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:calc(.4*var(--u))}
.pv-eq li{background:#fff;border:2px solid #f0dcc0;border-radius:calc(.7*var(--u));padding:.45em .7em;display:flex;flex-direction:column}
.pv-eq li span{font-size:calc(.72*var(--u));color:#a07a5e}.pv-eq li b{font-size:calc(.88*var(--u))}.pv-eq li b.empty{color:#c8b8a8;font-weight:600}.pv-eq li.wait{grid-column:1/-1;text-align:center;color:#a07a5e}
.pv-msg{margin:0;background:#fff1e8;border:2px dashed #f0b090;border-radius:calc(.7*var(--u));padding:.5em .8em;color:#b0502a;font-size:calc(.85*var(--u))}
.pmenu{position:fixed;inset:0;z-index:99980;display:flex;align-items:center;justify-content:center;background:#2a183033}
.pm-box{background:#fff8ec;border:3px solid #e8cfae;border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;min-width:200px;box-shadow:0 10px 30px #0004}
.pm-box.wide{min-width:280px}.pm-box b{color:#5a3a2a;font-size:17px}.pm-box small{color:#a07a5e;margin-top:-6px}
.pm-box button{font:inherit;font-weight:800;border:2px solid #f0dcc0;background:#fff;border-radius:12px;padding:9px 12px;text-align:left;color:#5a3a2a;cursor:pointer}.pm-box button:hover{background:#fff1dc}
.pm-box .pm-x{text-align:center;color:#a07a5e}.pm-box .pm-go{background:#ff9a5a;border-color:#e07a3a;color:#fff;text-align:center}.pm-row{display:flex;gap:8px}.pm-row button{flex:1}
.pm-box input{font:inherit;border:2px solid #f0dcc0;border-radius:12px;padding:9px 12px;outline:none}
#wspbox{position:fixed;right:12px;bottom:120px;z-index:99970;width:min(300px,80vw);background:#fff8ecf2;border:2px solid #e8cfae;border-radius:14px;padding:8px 10px;font-size:13px;color:#5a3a2a;box-shadow:0 6px 18px #0003;transform:translateX(120%);transition:transform .3s}
#wspbox.on{transform:none}.wsp-h{display:flex;justify-content:space-between;font-weight:900;color:#c8602a}.wsp-h button{border:0;background:none;cursor:pointer;color:#a07a5e}
#wspbox p{margin:4px 0}#wspbox p b{margin-right:6px;color:#3a8ae0}#wspbox p.me b{color:#c8602a}#wspbox a{color:#2ab090;cursor:pointer;font-weight:800;margin-left:4px}
.pv-note{margin:0;color:#8a6a4e;font-size:calc(.82*var(--u))}.pv-big{margin:.4em 0;font-size:calc(1.05*var(--u));color:#5a3a2a;text-align:center}
body.vport .pv-eq{grid-template-columns:1fr}`;document.head.append(st)}
