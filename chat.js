// 聊天視窗：世界（所有線上玩家）、地區（同分流／同一座島）、隊伍、密語
// 世界與密語走大廳（每 2.5 秒拿一次新訊息），地區走主城／野圖連線，隊伍走隊伍連線
let CH={seen:new Set,log:[],tab:'all',ch:'area',to:null,tn:'',open:false,after:0,unread:0,msg:'',mt:0,busy:false,inp:'',t:0}
const CH_N={world:'世界',area:'地區',party:'隊伍',w:'密語',sys:'系統'}
// 主城 iframe 會保留在 DOM，但進野圖後已隱藏；必須選目前可操作的畫面。
const chGameFrame=()=>[typeof fieldFrame!=='undefined'?fieldFrame:null,typeof hubFrame!=='undefined'?hubFrame:null].find(f=>f&&f.isConnected&&f.style.display!=='none')||null
const chIn3D=()=>!!chGameFrame()
const chCanParty=()=>typeof mpHas==='function'&&mpHas()
function chatIn(m){m.ts=m.ts||Date.now();m.me=String(m.from||'')===String(BS.char);CH.log.push(m);if(CH.log.length>150)CH.log.splice(0,CH.log.length-150)
 if(!CH.open||(CH.tab!=='all'&&CH.tab!==m.c))CH.unread++
 if(m.c==='w'&&!m.me){CH.lastW={id:m.from,nm:m.nm}}
 chatDraw()}
window.chatIn=chatIn
{const _o=mpOn;mpOn=function(d){if(d&&d.t==='say'){chatIn({c:'party',from:d.from,nm:d.nm,x:d.x,ts:d.ts});return}return _o(d)}}
// 世界頻道與密語：輪詢大廳
async function chatPoll(op,o={}){if(!frOK())return
 try{let r=await fetch('/mp/chat',{method:'POST',body:JSON.stringify({tok:BS.token,cid:String(BS.char),name:BS.charName||BS.user||'貓咪',after:CH.after,op:op||'get',...o})});let j=await r.json()
  if(j.error){CH.msg=j.error;CH.mt=Date.now()}else{if(j.msg){CH.msg=j.msg;CH.mt=Date.now()}for(const m of j.m||[]){if(CH.seen.has(m.id))continue;CH.seen.add(m.id);CH.after=Math.max(CH.after,m.id);chatIn(m)}}
 }catch(e){if(op==='say'){CH.msg='連線失敗';CH.mt=Date.now()}}
 CH.t=Date.now();chatDraw()}
setInterval(()=>{if(frOK()&&!CH.busy&&Date.now()-CH.t>2400){CH.busy=true;chatPoll('get').finally(()=>CH.busy=false)}chatDraw(true)},1000)
function chatSend(){let el=document.getElementById('chIn'),x=(el?el.value:CH.inp).trim().slice(0,80);if(!x)return
 let c=CH.ch
 if(c==='area'){if(!chIn3D()){CH.msg='要在主城或野圖才能用地區頻道';CH.mt=Date.now();chatDraw();return}
  try{(typeof fieldFrame!=='undefined'&&chGameFrame()===fieldFrame?fieldNet:hubNet).send({t:'say',x})}catch{}}
 else if(c==='party'){if(!chCanParty()){CH.msg='還沒有隊伍';CH.mt=Date.now();chatDraw();return}mpSend({t:'say',x})}
 else if(c==='w'){if(!CH.to){CH.msg='先選要密語的對象';CH.mt=Date.now();chatDraw();return}chatPoll('say',{x,to:CH.to,tn:CH.tn})}
 else chatPoll('say',{x})
 CH.inp='';if(el)el.value=''}
// 從好友或點玩家打開密語
function chatWhisper(id,nm){CH.to=String(id);CH.tn=nm||'';CH.ch='w';CH.open=true;CH.tab='all';chatDraw();setTimeout(()=>{let e=document.getElementById('chIn');e&&e.focus()},30)}
window.chatWhisper=chatWhisper
window.chatFocus=()=>{if(!chIn3D())return;CH.open=true;chatDraw();setTimeout(()=>{let e=document.getElementById('chIn');e&&e.focus()},20)}
// 舊的密語視窗改用聊天視窗
peerWsp=w=>{document.querySelectorAll('.pmenu').forEach(e=>e.remove());chatWhisper(w.id,w.nm)}
wspLog=(nm,t,mine,from)=>{if(mine)return;chatIn({c:'w',nm,x:t,from:from||''})}
function chatBlurToGame(){let a=document.activeElement;if(a&&a.closest&&a.closest('#chat'))a.blur();let f=chGameFrame();if(!f)return;try{f.focus({preventScroll:true});f.contentWindow.focus()}catch{}}
// 手機直式：聊天縮成右側按鈕，跟隨遊戲選單；展開時保留隊伍完整區域。
function chPortraitLayout(box){
 if(!touchUI||!matchMedia('(orientation: portrait)').matches)return
 let f=chGameFrame();if(!f)return
 try{
  let frame=f.getBoundingClientRect(),doc=f.contentDocument;if(!doc)return
  const rect=id=>{let e=doc.getElementById(id);if(!e||e.hidden)return null;let r=e.getBoundingClientRect();return r.width>0&&r.height>0?r:null}
  let menu=rect('mbtn'),party=rect('pty'),me=rect('me'),map=rect('fhud')
  // 遊戲 iframe 與主頁都用 CSS 像素；換算為主頁固定定位。
  let right=menu?Math.max(8,Math.round(innerWidth-frame.left-menu.right)):10
  let top=menu?Math.ceil(frame.top+menu.bottom+10):null
  let clear=Math.ceil(frame.top+Math.max(party?.bottom||0,me?.bottom||0,map?.bottom||0)+8)
  if(party&&top!=null&&frame.left+party.right>innerWidth-right-46&&top<frame.top+party.bottom+6&&top+44>frame.top+party.top)top=Math.ceil(frame.top+party.bottom+8)
  if(top!=null){box.style.setProperty('--ch-port-top',top+'px');box.style.setProperty('--ch-port-right',right+'px')}
  else{box.style.removeProperty('--ch-port-top');box.style.removeProperty('--ch-port-right')}
  box.style.setProperty('--ch-clear-top',Math.max(0,clear)+'px')
 }catch{}
}
addEventListener('resize',()=>{let b=document.getElementById('chat');if(b&&!b.hidden)chPortraitLayout(b)})
function chatDraw(soft){let box=document.getElementById('chat')
 if(!chIn3D()||!frOK()){if(box)box.hidden=true;return}
 if(!box){box=document.createElement('div');box.id='chat';document.body.append(box);box.addEventListener('click',chatClick);box.insertAdjacentHTML('beforebegin','<style>'+CH_CSS+'</style>')}
 box.hidden=false;box.classList.toggle('t',!!touchUI);box.classList.toggle('open',CH.open);box.classList.toggle('modal',!!modal);chPortraitLayout(box)
 let typing=document.activeElement&&document.activeElement.id==='chIn'
 if(soft&&box._k===CH.log.length+'|'+CH.open+'|'+CH.tab+'|'+CH.ch+'|'+CH.unread+'|'+(CH.msg&&Date.now()-CH.mt<6000)+'|'+touchUI)return
 box._k=CH.log.length+'|'+CH.open+'|'+CH.tab+'|'+CH.ch+'|'+CH.unread+'|'+(CH.msg&&Date.now()-CH.mt<6000)+'|'+touchUI
 let L=CH.log.filter(m=>CH.tab==='all'||m.c===CH.tab),hm=m=>'<p class="c-'+m.c+(m.me?' me':'')+'"><i>'+CH_N[m.c]+'</i>'+(m.c==='w'?(m.me?'<b>→ '+esc(m.tn||'')+'</b>':'<b data-chw="'+esc(m.from)+'" data-chn="'+esc(m.nm)+'">'+esc(m.nm)+' →我</b>'):'<b'+(m.me||!m.from?'':' data-chw="'+esc(m.from)+'" data-chn="'+esc(m.nm)+'"')+'>'+esc(m.nm)+'</b>')+'<span>'+esc(m.x)+'</span></p>'
 if(!CH.open){let last=L.slice(-3);box._mode=null
  box.innerHTML='<button class="ch-open" data-cho aria-label="開啟聊天">💬'+(CH.unread?'<em>'+Math.min(99,CH.unread)+'</em>':'')+'</button><div class="ch-mini" data-cho>'+last.map(hm).join('')+'</div>';return}
 CH.unread=0
 let note=CH.msg&&Date.now()-CH.mt<6000?'<div class="ch-note">'+esc(CH.msg)+'</div>':''
 // 視窗已經開著：只更新訊息和分頁，不動輸入框
 let lgE=box.querySelector('.ch-log'),inE=box.querySelector('#chIn')
 if(lgE&&inE&&box._mode===String(touchUI)){
  box.querySelectorAll('nav [data-cht]').forEach(b=>b.classList.toggle('on',b.dataset.cht===CH.tab))
  let near=lgE.scrollHeight-lgE.scrollTop-lgE.clientHeight<40
  lgE.innerHTML=L.length?L.map(hm).join(''):'<p class="ch-empty">還沒有訊息。按 Enter 開始聊天，點別人的名字可以密語。</p>';if(near||!soft)lgE.scrollTop=lgE.scrollHeight
  let nE=box.querySelector('.ch-note');if(note&&!nE)lgE.insertAdjacentHTML('afterend',note);else if(nE&&!note)nE.remove();else if(nE)nE.textContent=CH.msg
  let sel=box.querySelector('#chSel');if(sel&&document.activeElement!==sel){if(sel.value!==CH.ch)sel.value=CH.ch;let wo=sel.querySelector('option[value=w]');if(wo)wo.textContent='密語'+(CH.tn?'：'+CH.tn:'')}
  return}
 box._mode=String(touchUI)
 let tabs=['all','world','area','party','w'].map(k=>'<button data-cht="'+k+'" class="'+(CH.tab===k?'on':'')+'">'+(k==='all'?'全部':CH_N[k])+'</button>').join('')
 let chs=['world','area','party','w'].map(k=>'<option value="'+k+'"'+(CH.ch===k?' selected':'')+'>'+CH_N[k]+(k==='w'&&CH.tn?'：'+esc(CH.tn):'')+'</option>').join('')
 box.innerHTML='<div class="ch-h"><nav>'+tabs+'</nav><button class="ch-x" data-chx aria-label="收起">—</button></div><div class="ch-log">'+(L.length?L.map(hm).join(''):'<p class="ch-empty">還沒有訊息。按 Enter 開始聊天，點別人的名字可以密語。</p>')+'</div>'+note
  +'<div class="ch-in"><select id="chSel">'+chs+'</select><input id="chIn" maxlength="80" placeholder="'+(touchUI?'說點什麼…':'說點什麼…（Enter 送出、Esc 離開）')+'" value="'+esc(CH.inp)+'"><button class="cta" data-chs>送出</button></div>'
 let lg=box.querySelector('.ch-log');lg.scrollTop=lg.scrollHeight
 let inp=box.querySelector('#chIn');inp.oninput=()=>CH.inp=inp.value
 inp.onkeydown=e=>{e.stopPropagation();if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();if(inp.value.trim())chatSend();else chatBlurToGame()}else if(e.key==='Escape'){e.preventDefault();chatBlurToGame();if(touchUI){CH.open=false;chatDraw()}}}
 inp.onkeyup=e=>e.stopPropagation();inp.onkeypress=e=>e.stopPropagation()
 box.querySelector('#chSel').onchange=e=>{CH.ch=e.target.value;if(CH.ch==='w'&&!CH.to&&CH.lastW){CH.to=CH.lastW.id;CH.tn=CH.lastW.nm}chatDraw();let i=document.getElementById('chIn');i&&i.focus()}}
function chatClick(e){let b=e.target.closest('[data-cho],[data-chx],[data-cht],[data-chs],[data-chw]');if(!b)return
 let d=b.dataset
 if(d.cho!=null){CH.open=true;chatDraw();if(!touchUI)setTimeout(()=>{let i=document.getElementById('chIn');i&&i.focus()},20)}
 else if(d.chx!=null){CH.open=false;chatDraw();chatBlurToGame()}
 else if(d.cht){CH.tab=d.cht;chatDraw()}
 else if(d.chs!=null)chatSend()
 else if(d.chw){chatWhisper(d.chw,d.chn)}}
// Enter 開聊天（主畫面；島的畫面在 net.js 轉過來）
addEventListener('keydown',e=>{if(e.code!=='Enter'||e.repeat)return;let t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName||''))return;if(modal||!chIn3D())return;e.preventDefault();e.stopImmediatePropagation();chatFocus()},true)
const CH_CSS='#chat{position:fixed;z-index:9100;left:calc(12px + env(safe-area-inset-left));bottom:calc(12px + env(safe-area-inset-bottom));font:600 13px "Zen Maru Gothic","PingFang TC","Microsoft JhengHei",sans-serif;color:#3a2a20}#chat[hidden]{display:none}#chat.modal{opacity:.35;pointer-events:none}'
+'#chat .ch-open{position:relative;width:42px;height:42px;border-radius:14px;border:3px solid #7a5a40;background:#fffaf0;font-size:20px;cursor:pointer;box-shadow:0 4px 0 #0002}#chat .ch-open em{position:absolute;top:-7px;right:-7px;min-width:18px;height:18px;border-radius:9px;background:#e8485a;color:#fff;font:800 11px/18px sans-serif;font-style:normal;padding:0 4px}'
+'#chat:not(.open){display:flex;align-items:flex-end;gap:8px}#chat .ch-mini{max-width:340px;cursor:pointer;display:flex;flex-direction:column;gap:2px}#chat .ch-mini p{margin:0;padding:2px 8px;border-radius:8px;background:#1a1028a8;color:#fff;font-size:12.5px;text-shadow:0 1px 1px #000;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
+'#chat.open{width:380px;display:flex;flex-direction:column;background:#fffaf0f2;border:3px solid #7a5a40;border-radius:18px;box-shadow:0 10px 28px #0005;overflow:hidden}'
+'#chat .ch-h{display:flex;align-items:center;gap:4px;padding:6px 6px 4px;border-bottom:2px dashed #e6d2b6}#chat nav{display:flex;gap:3px;flex:1;overflow-x:auto}#chat nav button{flex:none;border:0;border-radius:9px;padding:3px 9px;background:#f3e6d2;color:#7a5a40;font:800 12px inherit;cursor:pointer}#chat nav button.on{background:#f0883a;color:#fff}#chat .ch-x{border:0;background:#f3e6d2;border-radius:9px;width:28px;height:24px;font-weight:900;cursor:pointer;color:#7a5a40}'
+'#chat .ch-log{height:190px;overflow-y:auto;padding:6px 8px;display:flex;flex-direction:column;gap:3px;-webkit-overflow-scrolling:touch}#chat .ch-log p,#chat .ch-mini p{margin:0;line-height:1.4;word-break:break-word}#chat p i{font-style:normal;font-size:10.5px;font-weight:900;border-radius:6px;padding:0 4px;margin-right:4px;color:#fff;background:#9a8a7a}#chat p b{margin-right:5px;cursor:pointer}#chat p b:not([data-chw]){cursor:default}'
+'#chat .c-world i{background:#e0a020}#chat .c-area i{background:#4a8ad8}#chat .c-party i{background:#3aa85a}#chat .c-w i{background:#d0508a}#chat .ch-log .c-w{color:#b0306a}#chat .ch-log .me b{color:#c86a1a}#chat .ch-empty{opacity:.6;font-size:12px}'
+'#chat .ch-note{margin:0 8px 4px;padding:3px 8px;border-radius:8px;background:#fff0d8;color:#8a5a1a;font-size:12px;font-weight:800}'
+'#chat .ch-in{display:flex;gap:5px;padding:6px;border-top:2px dashed #e6d2b6}#chat select{flex:none;max-width:96px;border:2px solid #e6cfae;border-radius:10px;background:#fff;font:800 12px inherit;color:#5a4030;padding:0 4px}#chat input{flex:1;min-width:0;border:2px solid #e6cfae;border-radius:10px;padding:6px 8px;font:600 14px inherit;background:#fff}#chat .ch-in .cta{flex:none;padding:6px 12px;font-size:13px}'
+'#chat.t:not(.open){left:calc(10px + env(safe-area-inset-left));top:calc(env(safe-area-inset-top) + var(--chtop,140px));bottom:auto;align-items:flex-start}#chat.t .ch-open{width:38px;height:38px;font-size:18px}#chat.t .ch-mini{max-width:58vw}#chat.t .ch-mini p{font-size:11.5px}'
+'#chat.t.open{left:0;right:0;bottom:0;width:auto;border-radius:20px 20px 0 0;border-bottom:0;padding-bottom:env(safe-area-inset-bottom);z-index:9200}#chat.t .ch-log{height:34vh}#chat.t input{font-size:16px}'
+'@media (orientation:landscape) and (max-height:500px){#chat.t:not(.open){--chtop:120px}#chat.t .ch-mini{max-width:40vw}#chat.t .ch-mini p:not(:last-child){display:none}#chat.t.open{left:auto;right:auto;left:calc(10px + env(safe-area-inset-left));width:min(440px,60vw);top:10px;bottom:10px;border-radius:18px;border-bottom:3px solid #7a5a40;display:flex}#chat.t.open .ch-log{height:auto;flex:1}}'

+'@media (orientation:portrait){#chat.t:not(.open){left:auto;right:var(--ch-port-right,calc(10px + env(safe-area-inset-right)));top:var(--ch-port-top,calc(min(120px,30vw)*.882 + 76px + env(safe-area-inset-top)));bottom:auto}#chat.t:not(.open) .ch-mini{display:none}#chat.t.open{box-sizing:border-box;max-height:calc(100% - var(--ch-clear-top,0px))}#chat.t.open .ch-log{flex:0 1 34vh;min-height:0;height:34vh}#chat.t.open .ch-h,#chat.t.open .ch-in,#chat.t.open .ch-note{flex:none}}'
