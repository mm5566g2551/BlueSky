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
 const ord={field:-1,ex:0,party:1,dg:2,rd:3,rift:4,job:5,shop:6,talk:7};if(!D2_OFF)L.push({id:'rift',name:'時光守門貓',role:'rift',look:{kind:'british',cloth:'#5a3aa0',scarf:'#c8a8ff'}});L.push({id:'field',name:'野外傳送門 貓導遊',role:'field',look:{kind:'orange',cloth:'#2a8a8a',scarf:'#7ae8ff'}});L.push({id:'party',name:'組隊看板貓',role:'party',look:{kind:'tabby',cloth:'#3a8a6a',scarf:'#ffe27a'}})
 L.sort((a,b)=>ord[a.role]-ord[b.role]);hubNpcs=L;return L}
function hubOpenFrame(){if(hubFrame)return
 let p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(p);let S=getComputedStyle(p),safe=[S.paddingTop,S.paddingRight,S.paddingBottom,S.paddingLeft];p.remove()
 window.EXL={pfx:(typeof dgSave!=='undefined'&&dgSave.fx)||'full',name:BS.charName||'貓咪',job:JOBS[job].n,sk:typeof isleSk==='function'?isleSk():[],shoot:isShooter()?heroWK():'',opt:JSON.parse(JSON.stringify(heroOpt())),col:'',borrow:false,level,pow:{atk:1,hp:1,crit:0,spd:1,as:1},diff:{n:'',hp:1,dmg:1},safe,vol:muted?0:gameVolume/100,d:0,ch:1,mode:'town',isl:'',mods:'',party:null,me:String(BS.char),npcs:hubList().map(n=>({id:n.id,name:n.name,role:n.role,job:n.job,tag:n.tag,look:n.look}))}
 let f=document.createElement('iframe');f.src='isle.html?run';f.title='霓虹貓街';f.allow='autoplay';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9000;background:#120c22';f.onload=()=>f.contentWindow&&f.contentWindow.focus();document.body.append(f);hubFrame=f}
function hubShow(){if(!HUB_ON)return;if(portrait)toggle();if(!hubFrame)hubOpenFrame();hubFrame.style.display='';hubConnect();hold={};try{hubFrame.contentWindow.focus()}catch{}}
function hubHide(){if(hubFrame)hubFrame.style.display='none';hubDisconnect();if(typeof hubLayer==='function')hubLayer()}
// 主城連線：看得到其他在霓虹貓街的玩家（離開主城就斷線）
const HN={ws:null,want:false,tries:0,timer:null}
window.hubNet={send:o=>{if(HN.ws&&HN.ws.readyState===1)HN.ws.send(JSON.stringify(o))}}
function hubConnect(){HN.want=true;if(HN.ws||BS.offline||!BS.token&&!BS.dev||HN.timer)return
 let ws;try{ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/mp/town')}catch{return}HN.ws=ws
 ws.onopen=()=>{HN.tries=0;ws.send(JSON.stringify({t:'hello',tok:BS.token,cid:String(BS.char),name:BS.charName||BS.user||'貓咪'}))}
 ws.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}try{hubFrame&&hubFrame.contentWindow.netOn&&hubFrame.contentWindow.netOn(d)}catch{}}
 ws.onclose=()=>{if(HN.ws!==ws)return;HN.ws=null;if(HN.want){let w=Math.min(30000,2000*2**HN.tries++);HN.timer=setTimeout(()=>{HN.timer=null;if(HN.want)hubConnect()},w)}}}
function hubDisconnect(){HN.want=false;clearTimeout(HN.timer);HN.timer=null;let w=HN.ws;HN.ws=null;if(w)try{w.close()}catch{}}
// 2D 畫面跳出的提示文字，在 3D 主城裡也顯示
setInterval(()=>{if(!hubOn())return;for(const o of damage)if(o&&!o._hub&&typeof o.n==='string'&&/[^\d\s+\-,.!！]/.test(o.n)&&clock-o.t<1){o._hub=1;try{hubFrame.contentWindow.townSay(o.n,2.6,o.c||'#fff')}catch{}}},200)
// 主城裡跟 NPC 說話：照 2D 主城的規則打開面板（轉職要在那位師父的城，所以先把所在城換過去）
window.hubAct=id=>setTimeout(()=>{let n=hubNpcs.find(q=>q.id===id);if(!n)return;window.focus()
 if(n.role==='field'){openPanel('field');return}if(n.role==='rift'){openPanel('rift');return}if(n.id==='dg'){openPanel('dg');return}if(n.role==='party'){openPanel('party');mpRefreshList();return}
 let N=maps[n.t].npcs[n.i];if(!N)return;if(TOWNS.includes(n.t)&&mapId!==n.t){mapId=n.t;lastTown=n.t}shopNpc=N
 if(N.role==='talk')say(N.lines);else if(N.role==='dg')openPanel('dg');else openPanel(N.role==='job'?'job':N.role==='rd'?'rd':N.role==='ex'?'ex':'shop')},0)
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
 if(TOWNS.includes(mapId))hubShow()
}
if(typeof D2_OFF!=='undefined'&&!D2_OFF){let b=document.getElementById('boot');if(b)b.remove()}
