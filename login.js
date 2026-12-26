// 登入畫面：帳號＋密碼（不用 email），雲端存檔放在 Supabase 的 bs_ 函式裡。
// 登入成功才依序載入遊戲程式；沒網路時可以先離線玩，進度只存在這台裝置。
const BS={user:null,ukey:null,token:null,gm:false,offline:false}
const SB_URL='https://loppsqagbgtclziidpnw.supabase.co',SB_KEY='sb_publishable_7WDQ1q0u53a3yMnF0wcxNw_gDmdr2_i'
const GAME_JS=['vendor/three.min.js','ui.js','world.js','rpg.js','jobs.js','rift.js','fx.js','hero.js','catkit.js','hero3d.js','move.js','towns.js','world2.js','skills2.js','gm.js','game.js']
async function rpc(fn,args,keep){
 let r=await fetch(SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',keepalive:!!keep,headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args)})
 if(!r.ok)throw new Error('伺服器回應 '+r.status)
 return r.json()}
const LS={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}}}

// ---------- 雲端存檔 ----------
let cloudDirty=false,cloudT=0,cloudBusy=false
function cloudSave(){if(BS.offline||!BS.token)return;LS.set('blue-saved-at',Date.now());cloudDirty=true;if(!cloudT)cloudT=setTimeout(cloudFlush,12000)}
async function cloudFlush(keep){
 clearTimeout(cloudT);cloudT=0;if(!cloudDirty||!BS.token||cloudBusy&&!keep)return
 cloudDirty=false;cloudBusy=true
 try{let d=JSON.parse(LS.get('blue-save')||'null'),l=JSON.parse(LS.get('blue-links')||'null'),r=await rpc('bs_save',{p_token:BS.token,p_data:d,p_links:l},keep);if(r&&r.error)cloudDirty=true}
 catch{cloudDirty=true}
 cloudBusy=false;if(cloudDirty&&!cloudT)cloudT=setTimeout(cloudFlush,20000)}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')cloudFlush(true)})
addEventListener('pagehide',()=>cloudFlush(true))
async function cloudWipe(){if(BS.offline||!BS.token)return;try{await rpc('bs_save',{p_token:BS.token,p_data:null,p_links:null})}catch{}}
async function logout(){await cloudFlush();try{if(BS.token)await rpc('bs_logout',{p_token:BS.token})}catch{};LS.del('blue-session');location.reload()}

// ---------- 畫面 ----------
const LCSS=`
#login{position:fixed;inset:0;z-index:50;display:grid;place-items:center;overflow:auto;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));font-family:"Zen Maru Gothic","Noto Sans TC","PingFang TC",system-ui,sans-serif;color:#4a2e28;
 background:radial-gradient(circle,#ffe2c4 2.5px,transparent 3px) 0 0/34px 34px,linear-gradient(#8fd4ff,#c8ecff 45%,#fff4dc 70%,#ffe0bc)}
#login *{touch-action:manipulation;user-select:none;-webkit-user-select:none}
#login input{user-select:text;-webkit-user-select:text}
#login .cl{position:absolute;border-radius:50%;background:#fff;opacity:.9;filter:drop-shadow(0 4px 0 #e8f2fa)}
#login .hill{position:absolute;left:-10%;right:-10%;bottom:-8vh;height:34vh;border-radius:50% 50% 0 0;background:#9ed88a;border-top:6px solid #7cc46a}
#login .hill.b{bottom:-14vh;height:30vh;left:30%;right:-30%;background:#7cc878;border-color:#5aae5a}
.lwrap{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:10px;width:min(100%,560px)}
.lhero{position:relative;z-index:0;width:min(100%,520px);height:auto;filter:drop-shadow(0 8px 0 #0000001a);margin-bottom:22px;pointer-events:none}
.lcard{z-index:1}
.lcard{position:relative;width:100%;max-width:420px;padding:22px 22px 18px;background:#fff7ea;border:4px solid #8a5640;border-radius:26px;box-shadow:0 8px 0 #c98a5a,0 18px 40px #8a564033}
.lcard::before,.lcard::after{content:"";position:absolute;top:-30px;width:58px;height:50px;background:radial-gradient(ellipse 46% 62% at 50% 80%,#ffb8b8 98%,transparent),#fff7ea;border:4px solid #8a5640;border-bottom:0;border-radius:62% 62% 0 0/100% 100% 0 0;z-index:-1}
.lcard::before{left:34px;rotate:-10deg}.lcard::after{right:34px;rotate:10deg}
.lcard::selection{background:none}
.llogo{text-align:center;margin:-4px 0 12px}.llogo b{display:block;font:900 40px/1 "Zen Maru Gothic","Noto Sans TC",sans-serif;color:#5ab8f0;-webkit-text-stroke:5px #3a5a8a;paint-order:stroke fill;letter-spacing:.02em}
.llogo span{display:inline-block;margin-top:6px;padding:3px 14px;font-weight:900;font-size:15px;color:#fff;background:#f08a3a;border:3px solid #8a5640;border-radius:99px}
.ltabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;margin-bottom:14px;background:#f3dcc4;border-radius:99px}
.ltabs button{padding:9px 0;font:900 16px inherit;font-family:inherit;color:#8a6656;background:none;border:0;border-radius:99px;cursor:pointer}.ltabs button.on{color:#fff;background:#c8743a;box-shadow:0 3px 0 #8a5640}
.lf{display:flex;flex-direction:column;gap:4px;margin-bottom:10px}.lf label{font-weight:800;font-size:14px;color:#94705f;padding-left:6px}
.lf input{width:100%;padding:12px 16px;font:700 17px inherit;font-family:inherit;color:#4a2e28;background:#fff;border:3px solid #e4c8a8;border-radius:16px;outline:0}
.lf input:focus{border-color:#f08a3a;box-shadow:0 0 0 4px #ffd8b0}
.lmsg{min-height:20px;margin:2px 4px 8px;font-weight:800;font-size:14px;color:#d03a4a;text-align:center}.lmsg.ok{color:#2f8a3a}
.lgo{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 0;font:900 19px inherit;font-family:inherit;color:#fff;background:#f08a3a;border:4px solid #8a5640;border-radius:99px;box-shadow:0 5px 0 #b85a22;cursor:pointer}
.lgo:active{translate:0 4px;box-shadow:0 1px 0 #b85a22}.lgo:disabled{background:#d8c0a8;box-shadow:none;cursor:default}
.lgo svg{width:22px;height:22px}
.lsub{display:flex;justify-content:center;gap:16px;margin-top:12px}.lsub button{font:800 14px inherit;font-family:inherit;color:#8a6656;background:none;border:0;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.lwho{text-align:center;margin-bottom:12px}.lwho small{display:block;color:#94705f;font-weight:700}.lwho b{font-size:26px;font-weight:900}
.lnote{margin-top:10px;font-size:12.5px;line-height:1.5;color:#94705f;text-align:center}
@media (orientation:landscape) and (max-height:560px){
 .lwrap{flex-direction:row;align-items:center;width:min(100%,900px);gap:18px;margin-top:22px}.lhero{width:48%;margin:0}.lcard{padding:16px 18px 12px}.llogo{margin:-6px 0 8px}.llogo b{font-size:30px}.ltabs{margin-bottom:8px}.lf{margin-bottom:6px}.lf input{padding:9px 14px}.lgo{padding:10px 0}.lnote{display:none}}`
const paw='<svg viewBox="-50 -50 100 100"><g fill="#fff"><ellipse cx="-30" cy="-12" rx="11" ry="15" transform="rotate(-20 -30 -12)"/><ellipse cx="-11" cy="-32" rx="11" ry="15" transform="rotate(-6 -11 -32)"/><ellipse cx="11" cy="-32" rx="11" ry="15" transform="rotate(6 11 -32)"/><ellipse cx="30" cy="-12" rx="11" ry="15" transform="rotate(20 30 -12)"/><path d="M0 -6C18 -6 30 12 24 26C18 36 8 28 0 28C-8 28-18 36-24 26C-30 12-18-6 0-6Z"/></g></svg>'
let lmode='login'
function loginUI(){
 let st=document.createElement('style');st.textContent=LCSS;document.head.appendChild(st)
 let d=document.createElement('div');d.id='login'
 d.innerHTML='<div class=cl style="left:8%;top:9%;width:120px;height:44px"></div><div class=cl style="left:70%;top:14%;width:160px;height:52px"></div><div class=cl style="left:40%;top:5%;width:90px;height:34px"></div><div class=hill></div><div class="hill b"></div>'
  +'<div class=lwrap><img class=lhero src="assets/cats.png" alt="人類初心者與四隻職業貓"><div class=lcard id=lcard></div></div>'
 document.body.appendChild(d);draw()
}
function draw(msg='',ok=false){
 let c=document.getElementById('lcard'),sess=JSON.parse(LS.get('blue-session')||'null')
 let logo='<div class=llogo><b>BlueSky</b><span>貓咪大冒險</span></div>'
 if(lmode==='resume'&&sess){
  c.innerHTML=logo+'<div class=lwho><small>歡迎回來</small><b>'+esc0(sess.user)+'</b></div><p class="lmsg'+(ok?' ok':'')+'">'+msg+'</p><button class=lgo id=lgo>'+paw+'開始冒險</button><div class=lsub><button id=lsw>換一個帳號</button></div>'
  c.querySelector('#lgo').onclick=()=>resume(sess);c.querySelector('#lsw').onclick=()=>{LS.del('blue-session');lmode='login';draw()};return}
 if(lmode==='offline'){
  c.innerHTML=logo+'<p class=lmsg>'+msg+'</p><button class=lgo id=lgo>'+paw+'先離線玩</button><p class=lnote>離線時進度只存在這台裝置，下次連上線登入後會自動上傳。</p><div class=lsub><button id=lre>再試一次</button></div>'
  c.querySelector('#lgo').onclick=()=>{BS.offline=true;start()};c.querySelector('#lre').onclick=()=>{lmode=sess?'resume':'login';draw()};return}
 let reg=lmode==='register'
 c.innerHTML=logo+'<div class=ltabs><button id=tl class="'+(reg?'':'on')+'">登入</button><button id=tr class="'+(reg?'on':'')+'">註冊</button></div>'
  +'<form id=lfm autocomplete=on><div class=lf><label for=lu>帳號</label><input id=lu name=username autocomplete=username maxlength=16 placeholder="2 到 16 個字" required></div>'
  +'<div class=lf><label for=lp>密碼</label><input id=lp type=password name=password autocomplete="'+(reg?'new-password':'current-password')+'" maxlength=64 placeholder="至少 4 個字" required></div>'
  +(reg?'<div class=lf><label for=lp2>再輸入一次密碼</label><input id=lp2 type=password autocomplete=new-password maxlength=64 required></div>':'')
  +'<p class="lmsg'+(ok?' ok':'')+'" id=lmsg>'+msg+'</p><button class=lgo id=lgo type=submit>'+paw+(reg?'建立帳號':'登入')+'</button></form>'
  +'<p class=lnote>'+(reg?'不需要 email。密碼忘了就救不回來，請記好。':'進度會存在雲端，換手機或電腦登入都能接著玩。')+'</p>'
 c.querySelector('#tl').onclick=()=>{lmode='login';draw()};c.querySelector('#tr').onclick=()=>{lmode='register';draw()}
 c.querySelector('#lfm').onsubmit=e=>{e.preventDefault();submit(reg)}
}
const esc0=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
function busy(on,t){let b=document.getElementById('lgo');if(b){b.disabled=on;if(t)b.lastChild.textContent=t}}
async function submit(reg){
 let u=document.getElementById('lu').value.trim(),p=document.getElementById('lp').value,m=document.getElementById('lmsg')
 const say=t=>{m.className='lmsg';m.textContent=t}
 if(u.length<2)return say('帳號至少 2 個字')
 if(p.length<4)return say('密碼至少 4 個字')
 if(reg&&p!==document.getElementById('lp2').value)return say('兩次輸入的密碼不一樣')
 busy(true,reg?'建立中…':'登入中…')
 try{let r=await rpc(reg?'bs_register':'bs_login',{p_user:u,p_pass:p});if(r.error){busy(false,reg?'建立帳號':'登入');return say(r.error)}
  await enter(r.token,r.username)}
 catch(e){lmode='offline';draw('連不上伺服器，請檢查網路')}
}
async function resume(s){busy(true,'讀取中…');try{await enter(s.token,s.user)}catch(e){lmode='offline';draw('連不上伺服器，請檢查網路')}}
async function enter(token,user){
 let r=await rpc('bs_load',{p_token:token})
 if(r.error){LS.del('blue-session');lmode='login';draw(r.error);return}
 BS.token=token;BS.user=r.username;BS.ukey=r.username.toLowerCase();BS.gm=!!r.gm
 LS.set('blue-session',JSON.stringify({token,user:r.username}))
 let owner=LS.get('blue-owner'),local=LS.get('blue-save'),localAt=+LS.get('blue-saved-at')||0,cloudAt=r.updated_at?Date.parse(r.updated_at):0
 let keepLocal=local&&(owner===BS.ukey&&localAt>cloudAt+5000||!owner&&!r.data)
 if(!keepLocal){if(r.data){LS.set('blue-save',JSON.stringify(r.data));if(r.links)LS.set('blue-links',JSON.stringify(r.links));else LS.del('blue-links')}else{LS.del('blue-save');LS.del('blue-links')}}
 LS.set('blue-owner',BS.ukey)
 if(keepLocal){cloudDirty=true;cloudFlush()}
 start()
}
function start(){
 let d=document.getElementById('login');if(d)d.remove()
 let i=0;const next=()=>{if(i>=GAME_JS.length)return;let s=document.createElement('script');s.src=GAME_JS[i++];s.onload=next;document.body.appendChild(s)};next()
}
// 有登入過就直接顯示「歡迎回來」
lmode=LS.get('blue-session')?'resume':'login'
if(document.readyState==='loading')addEventListener('DOMContentLoaded',loginUI);else loginUI()
