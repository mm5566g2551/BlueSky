// 電腦版按鍵設定：每個動作一個鍵，可自己換；換到已被用的鍵會自動互換
// 做法：在最前面攔下鍵盤事件，把「玩家設定的鍵」翻成遊戲原本認得的預設鍵，
// 被搬走的預設鍵則擋掉。主畫面與 3D 島（iframe）都套用同一份對照表。
const KEY_ACTS=[
 ['up','往上','KeyW'],['down','往下','KeyS'],['left','往左','KeyA'],['right','往右','KeyD'],
 ['atk','普攻','KeyZ'],['sk1','技能欄 V','KeyV'],['sk2','技能欄 Q','KeyQ'],['sk3','技能欄 E','KeyE'],
 ['roll','翻滾','KeyX'],['pot','喝藥水','KeyH'],['use','互動／撿取','KeyF'],['ride','坐騎上下','KeyR'],
 ['map','世界地圖','KeyM'],['bag','背包','KeyI'],['skills','技能','KeyK'],['tree','天賦','KeyP'],['job','職業','KeyJ'],['shop','商店','KeyB']]
const KEY_DEF=Object.fromEntries(KEY_ACTS.map(a=>[a[0],a[2]]))
let KEYS={...KEY_DEF},keyWait=null
function keysLoad(v){if(!v||typeof v!=='object')return;let n={...KEY_DEF};for(const a in KEY_DEF)if(v[a]==='')n[a]='';else if(typeof v[a]==='string'&&/^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|F([1-9]|1[0-2])|Comma|Period|Slash|Semicolon|Quote|BracketLeft|BracketRight|Minus|Equal|Backquote|Backslash|Tab|CapsLock|ControlLeft|AltLeft)$/.test(v[a]))n[a]=v[a]
 // 重複的鍵：後面的回到預設，避免一鍵兩用
 let seen={};for(const a in n){if(!n[a])continue;if(seen[n[a]])n[a]=KEY_DEF[a];seen[n[a]]=1}KEYS=n}
try{keysLoad(JSON.parse(localStorage.getItem('blue-keys')||'null'))}catch{}
function keysSave(){try{localStorage.setItem('blue-keys',JSON.stringify(KEYS))}catch{};if(typeof save==='function')save()}
// 對照表：實體鍵 → 預設鍵（null 表示擋掉）
function keyXlate(){let T={};for(const a in KEY_DEF){T[KEY_DEF[a]]=null}for(const a in KEYS)if(KEYS[a])T[KEYS[a]]=KEY_DEF[a];for(const c in T)if(T[c]===c)delete T[c];return T}
window.keyXlate=keyXlate
const keyName=c=>c?c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'數字鍵 ').replace('Comma',',').replace('Period','.').replace('Slash','/').replace('Semicolon',';').replace('Quote',"'").replace('BracketLeft','[').replace('BracketRight',']').replace('Minus','-').replace('Equal','=').replace('Backquote','`').replace('Backslash','\\').replace('ControlLeft','Ctrl').replace('AltLeft','Alt').replace('CapsLock','Caps'):'—'
// 把翻譯層裝到某個 window（主畫面或島的 iframe）
function keyHook(w){if(!w||w.__keyHook)return;w.__keyHook=1
 const f=e=>{if(e.__bs)return;if(keyWait){if(w!==window){e.stopImmediatePropagation();e.preventDefault();if(e.type==='keydown')keyCapture(e.code)}return}let t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName||''))return;let T=keyXlate();if(!(e.code in T))return
  e.stopImmediatePropagation();e.preventDefault();let to=T[e.code];if(!to)return
  let n=new w.KeyboardEvent(e.type,{code:to,key:to.startsWith('Key')?to.slice(3).toLowerCase():e.key,repeat:e.repeat,bubbles:true,cancelable:true,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,altKey:e.altKey});n.__bs=1;(t||w).dispatchEvent(n)}
 w.addEventListener('keydown',f,true);w.addEventListener('keyup',f,true)}
keyHook(window)
// 島的 iframe 載入時也裝上
new MutationObserver(()=>{for(const f of document.querySelectorAll('iframe'))try{if(f.contentWindow&&!f.contentWindow.__keyHook){let h=()=>{try{keyHook(f.contentWindow)}catch{}};h();f.addEventListener('load',h)}}catch{}}).observe(document.documentElement,{childList:true,subtree:true})
// 設定畫面
function keysHTML(){return '<div class="settings-card keyset"><div class="settings-line"><b>按鍵設定</b><button class="ghost" data-keyreset>恢復預設</button></div><small>點一個動作，再按想用的鍵；按 Esc 設為空白。跟別的動作重複會自動互換。方向鍵、空白鍵、Shift 一直都能用。</small><div class="keygrid">'+KEY_ACTS.map(([a,n])=>'<button class="keyrow'+(keyWait===a?' wait':'')+(KEYS[a]!==KEY_DEF[a]?' mod':'')+(KEYS[a]?'':' none')+'" data-keyset="'+a+'"><span>'+n+'</span><kbd>'+(keyWait===a?'請按鍵…':KEYS[a]?keyName(KEYS[a]):'空白')+'</kbd></button>').join('')+'</div></div>'}
addEventListener('keydown',e=>{if(!keyWait)return;e.preventDefault();e.stopImmediatePropagation();keyCapture(e.code)},true)
function keyCapture(c){let a=keyWait;keyWait=null
 if(c==='Escape'){KEYS[a]='';keysSave();if(typeof note!=='undefined')note='「'+KEY_ACTS.find(x=>x[0]===a)[1]+'」已設為空白，記得再設定一個鍵';if(typeof display==='function')display();return}
 if(!/^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|F([1-9]|1[0-2])|Comma|Period|Slash|Semicolon|Quote|BracketLeft|BracketRight|Minus|Equal|Backquote|Backslash|Tab|CapsLock|ControlLeft|AltLeft)$/.test(c)){if(typeof note!=='undefined')note='這個鍵不能用，請換一個';if(typeof display==='function')display();return}
 let o=Object.keys(KEYS).find(k=>KEYS[k]===c&&k!==a);if(o){KEYS[o]=KEYS[a];if(typeof note!=='undefined')note='「'+KEY_ACTS.find(x=>x[0]===o)[1]+'」改成 '+keyName(KEYS[o])}
 KEYS[a]=c;keysSave();if(typeof display==='function')display()}
addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-keyset],[data-keyreset]');if(!b)return;e.preventDefault();e.stopPropagation()
 if(b.dataset.keyreset!=null){KEYS={...KEY_DEF};keyWait=null;keysSave()}else keyWait=keyWait===b.dataset.keyset?null:b.dataset.keyset
 if(typeof display==='function')display()},true)
{const st=document.createElement('style');st.textContent='.keyset small{display:block;margin:.3em 0 .6em;opacity:.8}.keygrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.keyrow{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 10px;border:2px solid var(--line,#e8cfae);border-radius:10px;background:var(--card,#fff8ec);font:inherit;font-weight:700;color:inherit;cursor:pointer}.keyrow kbd{min-width:2.2em;padding:2px 8px;border-radius:7px;background:#fff;border:1px solid #d8b890;font:inherit;font-weight:800;text-align:center}.keyrow.mod kbd{background:#ffe9c8;border-color:#e89a4a}.keyrow.none kbd{color:#c84a4a;background:#ffecec;border-color:#e8a0a0}.keyrow.wait{border-color:#e8762a;background:#fff1de}.keyrow.wait kbd{color:#e8762a}body.vport .keyset{display:none}@media (pointer:coarse){.keyset{display:none}}';document.head.append(st)}
window.keyLabel=a=>KEYS[a]?keyName(KEYS[a]):''
addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-fparty]');if(!b)return;e.preventDefault();e.stopPropagation();try{localStorage.setItem('blue-fparty',localStorage.getItem('blue-fparty')!=='0'?'0':'1')}catch{}if(typeof display==='function')display()},true)

// 畫質：高／中／低（手機預設「中」比較省電；3D 畫面每秒會自己讀這個設定）
function gfxQ(){try{return localStorage.getItem('blue-gfx')||(typeof touchUI!=='undefined'&&touchUI?'mid':'high')}catch{return 'high'}}
try{if(!localStorage.getItem('blue-gfx')&&(/iPhone|iPad|Android/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches))localStorage.setItem('blue-gfx','mid')}catch{}
function gfxQHTML(){const o=[['high','高','最清楚，最耗電'],['mid','中','清楚又省電（手機建議）'],['low','低','最省電：解析度較低、沒有陰影、每秒 30 張']],c=gfxQ()
 return '<div class="settings-card"><div class="settings-line"><b>畫質</b></div><div class=dgfx>'+o.map(([k,n])=>'<button class="'+(c===k?'cta':'ghost')+'" data-gfxq="'+k+'">'+n+'</button>').join('')+'</div><small>'+o.find(x=>x[0]===c)[2]+'。手機很燙或很耗電時選「低」。</small></div>'}
addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-gfxq]');if(!b)return;e.preventDefault();e.stopPropagation();try{localStorage.setItem('blue-gfx',b.dataset.gfxq)}catch{}if(typeof display==='function')display()},true)

// 卡住了：主城回到出生點；野外島直接回主城
function stuckHTML(){if(!((typeof hubFrame!=='undefined'&&hubFrame)||(typeof fieldFrame!=='undefined'&&fieldFrame)))return ''
 return '<div class="settings-card"><div class="settings-line"><b>卡住了？</b></div><div class=dgfx><button class="ghost" data-stuck>🏠 卡死回城</button></div><small>被房子或地形卡住走不出來時按這個：在主城會回到出生點，在野外島會直接回主城。</small></div>'}
function stuckGo(){openPanel('')
 if(typeof fieldFrame!=='undefined'&&fieldFrame){fieldClose();return}
 try{hubFrame&&hubFrame.contentWindow.townHome&&hubFrame.contentWindow.townHome();hubFrame&&hubFrame.contentWindow.focus()}catch{}}
addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-stuck]');if(!b)return;e.preventDefault();e.stopPropagation();stuckGo()},true)
