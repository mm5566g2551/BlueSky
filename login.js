// 登入畫面：帳號＋密碼（不用 email），雲端存檔放在 Supabase 的 bs_ 函式裡。
// 登入成功才依序載入遊戲程式；沒網路時可以先離線玩，進度只存在這台裝置。
const BS={user:null,ukey:null,token:null,gm:false,offline:false,char:null,chars:[],stash:[]}
const SB_URL='https://loppsqagbgtclziidpnw.supabase.co',SB_KEY='sb_publishable_7WDQ1q0u53a3yMnF0wcxNw_gDmdr2_i'
const GAME_JS=['vendor/three.min.js','ui.js','world.js','rpg.js','jobs.js','union.js','diff.js','endgame.js','builds.js','rift.js','fx.js','hero.js','catkit.js','hero3d.js','move.js','towns.js','world2.js','skills2.js','gm.js','game.js']
async function rpc(fn,args,keep){
 let r=await fetch(SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',keepalive:!!keep,headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args)})
 if(!r.ok)throw new Error('伺服器回應 '+r.status)
 return r.json()}
const LS={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}}}

// ---------- 雲端存檔 ----------
let cloudDirty=false,cloudT=0,cloudBusy=false
function cloudSave(){if(BS.offline||!BS.token)return;LS.set('blue-saved-at',Date.now());cloudDirty=true;if(!cloudT)cloudT=setTimeout(cloudFlush,12000)}
let stashDirty=false
function stashSave(){LS.set('blue-stash',JSON.stringify(BS.stash));if(BS.offline||!BS.token)return;stashDirty=true;cloudDirty=true;clearTimeout(cloudT);cloudT=setTimeout(cloudFlush,3000)}
async function cloudFlush(keep){
 clearTimeout(cloudT);cloudT=0;if(!cloudDirty||!BS.token||!BS.char||cloudBusy&&!keep)return
 cloudDirty=false;cloudBusy=true
 try{let d=JSON.parse(LS.get('blue-save')||'null'),l=JSON.parse(LS.get('blue-links')||'null'),r=await rpc('bs_char_save',{p_token:BS.token,p_id:BS.char,p_data:d,p_links:l},keep);if(r&&r.error)cloudDirty=true
  if(stashDirty){stashDirty=false;let q=await rpc('bs_stash_save',{p_token:BS.token,p_stash:BS.stash},keep);if(q&&q.error)stashDirty=cloudDirty=true}}
 catch{cloudDirty=true}
 cloudBusy=false;if(cloudDirty&&!cloudT)cloudT=setTimeout(cloudFlush,20000)}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')cloudFlush(true)})
addEventListener('pagehide',()=>cloudFlush(true))
async function cloudWipe(){if(BS.offline||!BS.token||!BS.char)return;try{await rpc('bs_char_save',{p_token:BS.token,p_id:BS.char,p_data:null,p_links:null})}catch{}}
async function switchChar(){await cloudFlush();LS.set('blue-select','1');location.reload()}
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
.lwrap.sel{width:min(100%,760px)}.lwrap.sel .lhero{display:none}.lwrap.sel .lcard{max-width:760px}
.sh{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.sn{font-size:24px;font-weight:900}.sh small{display:block;color:#94705f;font-weight:700}
.lout{padding:6px 16px;font:800 14px inherit;font-family:inherit;color:#8a6656;background:#fff;border:3px solid #e4c8a8;border-radius:99px;cursor:pointer}
.cgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.cc{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px 10px;font-family:inherit;color:#4a2e28;background:radial-gradient(circle at 50% 35%,#fff 0 40%,#ffecd4 80%);border:3px solid #e4c8a8;border-radius:18px;cursor:pointer}
.cc img{height:110px;width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 4px 0 #0000001a)}.cc b{font-size:17px;font-weight:900}.cc span{font-size:13.5px;font-weight:800;color:#8a6656}
.cc i{position:absolute;top:6px;right:6px;padding:1px 7px;font-style:normal;font-weight:900;font-size:11px;color:#fff;background:#c8743a;border-radius:99px}
.cc.on{border-color:#f08a3a;background:radial-gradient(circle at 50% 35%,#fff 0 40%,#ffd8b0 85%);box-shadow:0 0 0 4px #ffd8b0}
.cc.add{justify-content:center;border-style:dashed;background:#fff7ea;min-height:170px}.cc.add b{font-size:44px;color:#c8a080}
.uni{margin:12px 4px 0;font-size:13.5px;font-weight:800;color:#2f8a3a;text-align:center}
.sacts{display:flex;gap:10px;align-items:center}.sacts .lgo{flex:1}.ldel{padding:12px 16px;font:800 14px inherit;font-family:inherit;color:#d03a4a;background:#fff;border:3px solid #f0c0c0;border-radius:99px;cursor:pointer}
@media (max-width:620px){.cgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (orientation:landscape) and (max-height:560px){.lwrap.sel{margin-top:0}.lwrap.sel .lcard{padding:12px 14px}.cgrid{gap:6px}.cc img{height:62px}.cc.add{min-height:104px}.cc b{font-size:15px}.sh{margin-bottom:6px}.uni{margin-top:6px}}
.lnote{margin-top:10px;font-size:12.5px;line-height:1.5;color:#94705f;text-align:center}
@media (orientation:landscape) and (max-height:560px){
 .lwrap{flex-direction:row;align-items:center;width:min(100%,900px);gap:18px;margin-top:22px}.lhero{width:48%;margin:0}.lcard{padding:16px 18px 12px}.llogo{margin:-6px 0 8px}.llogo b{font-size:30px}.ltabs{margin-bottom:8px}.lf{margin-bottom:6px}.lf input{padding:9px 14px}.lgo{padding:10px 0}.lnote{display:none}}`
const paw='<svg viewBox="-50 -50 100 100"><g fill="#fff"><ellipse cx="-30" cy="-12" rx="11" ry="15" transform="rotate(-20 -30 -12)"/><ellipse cx="-11" cy="-32" rx="11" ry="15" transform="rotate(-6 -11 -32)"/><ellipse cx="11" cy="-32" rx="11" ry="15" transform="rotate(6 11 -32)"/><ellipse cx="30" cy="-12" rx="11" ry="15" transform="rotate(20 30 -12)"/><path d="M0 -6C18 -6 30 12 24 26C18 36 8 28 0 28C-8 28-18 36-24 26C-30 12-18-6 0-6Z"/></g></svg>'
let lmode='login'
const JOBN={novice:['初心者',0,'human'],warrior:['劍士',1,'warrior'],mage:['法師',1,'mage'],archer:['弓箭手',1,'archer'],thief:['盜賊',1,'thief'],berserker:['狂戰士',2,'warrior'],paladin:['聖騎士',2,'warrior'],pyro:['火毒法師',2,'mage'],cryo:['冰雷法師',2,'mage'],hunter:['獵人',2,'archer'],ranger:['遊俠',2,'archer'],assassin:['刺客',2,'thief'],shadow:['暗影舞者',2,'thief'],lionheart:['獅心貓將',3,'warrior'],guardian:['守護聖貓',3,'warrior'],lava:['熔岩貓術士',3,'mage'],aurora:['極光貓賢者',3,'mage'],forest:['森羅貓獵手',3,'archer'],gale:['疾風貓遊俠',3,'archer'],moonfang:['月影貓刺客',3,'thief'],phantom:['幻影貓舞者',3,'thief'],beastking:['萬獸貓王',4,'warrior'],skyknight:['天堂貓騎士',4,'warrior'],inferno:['炎獄魔導貓',4,'mage'],astral:['星界大魔導貓',4,'mage'],starshot:['神射貓王',4,'archer'],skyrider:['天穹風行貓',4,'archer'],nightking:['冥夜貓皇',4,'thief'],voidcat:['虛空魅影貓',4,'thief'],pirate:['海盜',1,'pirate'],priest:['牧師',1,'priest'],ninja:['忍者',1,'ninja'],summoner:['召喚師',1,'summoner'],necro:['死靈法師',1,'necro'],gunner:['槍手',2,'pirate'],brawler:['拳霸',2,'pirate'],cleric:['祭司',2,'priest'],inquisitor:['審判官',2,'priest'],shinobi:['影忍',2,'ninja'],bladenin:['刃忍',2,'ninja'],tamer:['靈獸使',2,'summoner'],elementer:['元素使',2,'summoner'],bonemage:['骸骨術士',2,'necro'],hexer:['詛咒師',2,'necro'],captain:['船長',3,'pirate'],ironfist:['鐵拳貓',3,'pirate'],bishop:['大主教貓',3,'priest'],justicar:['光明審判貓',3,'priest'],jonin:['月影上忍',3,'ninja'],fuma:['風魔貓忍',3,'ninja'],beastlord:['萬獸召喚貓',3,'summoner'],elemlord:['元素領主貓',3,'summoner'],legion:['亡靈軍團長',3,'necro'],cursewitch:['咒怨貓巫',3,'necro'],seaking:['七海貓王',4,'pirate'],fistking:['拳皇貓',4,'pirate'],holygod:['聖光貓神',4,'priest'],smite:['天罰貓聖',4,'priest'],shadowlord:['影貓之主',4,'ninja'],asura:['修羅貓忍',4,'ninja'],spiritking:['靈獸貓王',4,'summoner'],elemgod:['元素貓神',4,'summoner'],hades:['冥王貓',4,'necro'],calamity:['災厄貓后',4,'necro'],dragoon:['龍騎士',2,'warrior'],dragonknight:['天龍貓騎',3,'warrior'],dragonemp:['龍神貓皇',4,'warrior'],chrono:['時空術士',2,'mage'],timesage:['時之貓賢',3,'mage'],eternal:['永恆貓神',4,'mage'],engineer:['機關射手',2,'archer'],gearsmith:['齒輪貓匠',3,'archer'],mechking:['機神貓王',4,'archer'],blademaster:['雙刀俠客',2,'thief'],bladedancer:['刀舞貓客',3,'thief'],swordsaint:['劍聖貓',4,'thief']}
const jn=j=>JOBN[j]||JOBN.novice
let selId=null,delSure=false
function loginUI(){
 let st=document.createElement('style');st.textContent=LCSS;document.head.appendChild(st)
 let d=document.createElement('div');d.id='login'
 d.innerHTML='<div class=cl style="left:8%;top:9%;width:120px;height:44px"></div><div class=cl style="left:70%;top:14%;width:160px;height:52px"></div><div class=cl style="left:40%;top:5%;width:90px;height:34px"></div><div class=hill></div><div class="hill b"></div>'
  +'<div class=lwrap><img class=lhero src="assets/cats.png" alt="人類初心者與四隻職業貓"><div class=lcard id=lcard></div></div>'
 document.body.appendChild(d);draw()
}
function drawSelect(msg=''){
 let w=document.querySelector('.lwrap');w.classList.add('sel');let c=document.getElementById('lcard'),L=BS.chars
 if(!selId&&L.length)selId=(L.slice().sort((a,b)=>Date.parse(b.updated_at)-Date.parse(a.updated_at))[0]).id
 let cards=L.map(ch=>{let [n,t,k]=jn(ch.job),img=k==='human'?(ch.pick?'girl':'boy'):k
  return '<button class="cc'+(ch.id===selId?' on':'')+'" data-cid="'+ch.id+'"><img src="assets/c-'+img+'.png" alt=""><b>Lv.'+ch.level+'</b><span>'+n+'</span>'+(t?'<i>'+['','一','二','三','四'][t]+'轉</i>':'')+'</button>'}).join('')
  +(L.length<8?'<button class="cc add" data-new><b>＋</b><span>建立新角色</span></button>':'')
 let u=unionPreview()
 c.innerHTML='<div class=sh><div><b class=sn>'+esc0(BS.user)+'</b><small>選擇角色　'+L.length+' / 8</small></div><button class=lout id=lout>登出</button></div><div class=cgrid>'+cards+'</div>'
  +(u?'<p class=uni>聯盟加成：'+u+'</p>':'<p class=uni>每個角色練到 Lv.30、70、120，都會給其他角色永久加成。</p>')
  +'<p class=lmsg id=lmsg>'+msg+'</p><div class=sacts>'+(selId?'<button class=ldel id=ldel>'+(delSure?'再按一次確定刪除':'刪除角色')+'</button>':'')+'<button class=lgo id=lgo '+(selId?'':'disabled')+'>'+paw+'開始冒險</button></div>'
 c.querySelectorAll('[data-cid]').forEach(b=>b.onclick=()=>{selId=b.dataset.cid;delSure=false;drawSelect()})
 let nb=c.querySelector('[data-new]');if(nb)nb.onclick=()=>newChar()
 c.querySelector('#lout').onclick=()=>{LS.del('blue-session');location.reload()}
 let db=c.querySelector('#ldel');if(db)db.onclick=()=>delChar()
 c.querySelector('#lgo').onclick=()=>playChar(selId)
}
function unionPreview(){let p={},out=[];for(let ch of BS.chars){let k=jn(ch.job)[2],v=(ch.level>=30)+(ch.level>=70)+(ch.level>=120);if(k!=='human'&&v)p[k]=Math.min(6,(p[k]||0)+v)}
 const N={warrior:'劍士系',mage:'法師系',archer:'弓箭手系',thief:'盜賊系',pirate:'海盜系',priest:'牧師系',ninja:'忍者系',summoner:'召喚師系',necro:'死靈法師系'};for(let k in p)out.push(N[k]+' '+p[k]+' 點');return out.join('、')}
async function newChar(){busy(true,'建立中…');try{let r=await rpc('bs_char_new',{p_token:BS.token,p_data:null});if(r.error){drawSelect(r.error);return}
 await refreshChars();selId=r.id;await playChar(r.id)}catch{drawSelect('連不上伺服器')}}
async function delChar(){if(!delSure){delSure=true;drawSelect('刪除後這個角色的等級和裝備都會消失，沒辦法復原。');return}
 delSure=false;try{let r=await rpc('bs_char_delete',{p_token:BS.token,p_id:selId});selId=null;await refreshChars();drawSelect(r.error||'角色已刪除')}catch{drawSelect('連不上伺服器')}}
async function refreshChars(){let r=await rpc('bs_chars_list',{p_token:BS.token});if(r.error)throw new Error(r.error);BS.user=r.username;BS.ukey=r.username.toLowerCase();BS.gm=!!r.gm;BS.chars=r.chars||[];BS.stash=Array.isArray(r.stash)?r.stash:[];return r}
async function playChar(id){busy(true,'讀取中…')
 try{let r=await rpc('bs_char_load',{p_token:BS.token,p_id:id});if(r.error){drawSelect(r.error);return}
  BS.char=id;let key=BS.ukey+':'+id,owner=LS.get('blue-owner'),local=LS.get('blue-save'),localAt=+LS.get('blue-saved-at')||0,cloudAt=r.updated_at?Date.parse(r.updated_at):0
  let keepLocal=local&&owner===key&&localAt>cloudAt+5000
  if(!keepLocal){if(r.data){LS.set('blue-save',JSON.stringify(r.data));if(r.links)LS.set('blue-links',JSON.stringify(r.links));else LS.del('blue-links')}else{LS.del('blue-save');LS.del('blue-links')}}
  LS.set('blue-owner',key);LS.set('blue-stash',JSON.stringify(BS.stash));if(keepLocal){cloudDirty=true;cloudFlush()}
  start()}catch{lmode='offline';document.querySelector('.lwrap').classList.remove('sel');draw('連不上伺服器，請檢查網路')}}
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
async function resume(s){busy(true,'讀取中…');BS.user=s.user;try{await enter(s.token,s.user)}catch(e){lmode='offline';draw('連不上伺服器，請檢查網路')}}
async function enter(token,user){
 BS.token=token;let r
 try{r=await refreshChars()}catch(e){if(/過期/.test(e.message)){LS.del('blue-session');lmode='login';draw(e.message);return}throw e}
 LS.set('blue-session',JSON.stringify({token,user:BS.user}))
 // 登入前在這台裝置玩的進度：帳號還沒有角色時，自動變成第一個角色
 let local=LS.get('blue-save'),owner=LS.get('blue-owner')
 if(!BS.chars.length&&local&&!owner){let n=await rpc('bs_char_new',{p_token:token,p_data:JSON.parse(local)});if(!n.error){await refreshChars();selId=n.id}}
 LS.del('blue-select');drawSelect()
}
function start(){
 if(BS.offline)try{BS.stash=JSON.parse(LS.get('blue-stash')||'[]')}catch{BS.stash=[]}
 let d=document.getElementById('login');if(d)d.remove()
 let i=0;const next=()=>{if(i>=GAME_JS.length)return;let s=document.createElement('script');s.src=GAME_JS[i++];s.onload=next;document.body.appendChild(s)};next()
}
// 有登入過就直接顯示「歡迎回來」
lmode=LS.get('blue-session')?'resume':'login'
function boot(){loginUI();let s=JSON.parse(LS.get('blue-session')||'null');if(s)resume(s)}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else boot()
