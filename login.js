// 登入畫面：帳號＋密碼（不用 email），雲端存檔放在 Supabase 的 bs_ 函式裡。
// 登入成功才依序載入遊戲程式；沒網路時可以先離線玩，進度只存在這台裝置。
const BS={user:null,ukey:null,token:null,gm:false,offline:false,char:null,charName:'',chars:[],stash:[]}
const SB_URL='https://loppsqagbgtclziidpnw.supabase.co',SB_KEY='sb_publishable_7WDQ1q0u53a3yMnF0wcxNw_gDmdr2_i'
const GAME_JS=['vendor/three.min.js','net-sync.js','ui.js','keys.js','world.js','talents.js','combat-spec.js','rpg.js','music.js','cash-shop.js','jobs.js','union.js','diff.js','endgame.js','builds.js','rift.js','fx.js','hero.js','catkit.js','cos3d.js','hero3d.js','move.js','towns.js','world2.js','world3.js','dungeon.js','skills2.js','assassin.js','garden.js','rooms.js','expedition.js','dmode.js','gm.js','ink.js','game.js','mp.js','exsimple.js','glowfx.js','hub.js','trade.js','shop.js','fields.js','shopui.js','merchants.js','cashui.js','friends.js','chat.js','bgm2.js']
// 選角預先載入模型模組，進入遊戲時重用，避免重複宣告全域物件。
const menuScripts=new Map()
function menuLoadScript(path){
 if(menuScripts.has(path))return menuScripts.get(path)
 let promise=new Promise((resolve,reject)=>{let s=document.createElement('script');s.src=path+(['net-sync.js','mp.js','combat-spec.js','dmode.js','hero3d.js','catkit.js','cash-shop.js','hero.js','rpg.js','union.js','chat.js','jobs.js','talents.js','assassin.js','game.js','music.js','bgm2.js','gm.js','move.js','skills2.js','fields.js','hub.js','expedition.js','cashui.js','cos3d.js'].includes(path)?'?v=20270102-05':'');s.onload=resolve;s.onerror=()=>{s.remove();reject(new Error('無法載入 '+path))};document.body.appendChild(s)})
 menuScripts.set(path,promise);promise.catch(()=>{if(menuScripts.get(path)===promise)menuScripts.delete(path)});return promise
}
let selectionStop=null,selectionEpoch=0
function stopSelectionPreview(){selectionEpoch++;if(selectionStop){selectionStop();selectionStop=null}}
async function mountSelectionPreview(ch){
 const stage=document.querySelector('#lart .preview-stage');if(!stage)return
 const epoch=selectionEpoch
 try{
  for(let path of ['vendor/three.min.js','jobs.js','hero.js','catkit.js','hero3d.js','selection-anim.js']){if(epoch!==selectionEpoch)return;await menuLoadScript(path)}
  if(epoch===selectionEpoch&&stage.isConnected)selectionStop=SelectionAnim.mount(stage,ch)
 }catch(e){console.warn('選角展示載入失敗，保留原本圖片',e)}
}
addEventListener('pagehide',stopSelectionPreview)
async function rpc(fn,args,keep){
 let r=await fetch(SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',keepalive:!!keep,headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args)})
 if(!r.ok)throw new Error('伺服器回應 '+r.status)
 return r.json()}
const LS={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}}}

// ---------- 雲端存檔 ----------
let cloudDirty=false,cloudT=0,cloudBusy=false
// The character tracks only its uncommitted net change to the shared account wallet.
let wallet=null
function walletSync(r){
 if(!wallet||!Number.isSafeInteger(r?.wallet_balance)||!Number.isSafeInteger(r?.wallet_net))return
 wallet.balance=r.wallet_balance;wallet.ack=r.wallet_net
}
function walletReload(message){LS.del('blue-saved-at');alert(message);location.reload()}
function cloudSave(){if(BS.offline||!BS.token)return;LS.set('blue-saved-at',Date.now());cloudDirty=true;if(wallet&&wallet.net!==wallet.ack){clearTimeout(cloudT);cloudT=setTimeout(cloudFlush,600)}else if(!cloudT)cloudT=setTimeout(cloudFlush,12000)}
let stashDirty=false
function stashSave(){LS.set('blue-stash',JSON.stringify(BS.stash));if(BS.offline||!BS.token)return;stashDirty=true;cloudDirty=true;clearTimeout(cloudT);cloudT=setTimeout(cloudFlush,3000)}
async function cloudFlush(keep){
 if(cloudBusy){if(keep){const end=Date.now()+10000;while(cloudBusy&&Date.now()<end)await new Promise(r=>setTimeout(r,80));if(cloudBusy)return false}else{clearTimeout(cloudT);cloudT=setTimeout(cloudFlush,1000);return}}
 clearTimeout(cloudT);cloudT=0;if(!cloudDirty||!BS.token||!BS.char)return
 cloudDirty=false;cloudBusy=true
 try{let d=JSON.parse(LS.get('blue-save')||'null'),l=JSON.parse(LS.get('blue-links')||'null'),r=await rpc('bs_char_save',{p_token:BS.token,p_id:BS.char,p_data:d,p_links:l},keep);if(r&&['stale','wallet_conflict'].includes(r.error)){cloudBusy=false;walletReload('角色或帳號點數已在其他地方更新，重新讀取最新存檔。');return}if(r&&r.error)cloudDirty=true;else{const prior=wallet?.balance;walletSync(r);if(prior!==wallet?.balance&&typeof modal!=='undefined'&&modal&&panel==='cash')display()}
  if(stashDirty){stashDirty=false;let q=await rpc('bs_stash_save',{p_token:BS.token,p_stash:BS.stash},keep);if(q&&q.error)stashDirty=cloudDirty=true}}
 catch{cloudDirty=true}
 cloudBusy=false;if(cloudDirty&&!cloudT)cloudT=setTimeout(cloudFlush,20000)}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')cloudFlush(true)})
addEventListener('pagehide',()=>cloudFlush(true))
async function cloudWipe(){if(BS.offline||!BS.token||!BS.char)return;try{await rpc('bs_char_save',{p_token:BS.token,p_id:BS.char,p_data:null,p_links:null})}catch{}}
async function switchChar(){
 if(BS.offline||!BS.token)return false
 let end=Date.now()+12000
 while(cloudBusy&&Date.now()<end)await new Promise(r=>setTimeout(r,120))
 if(cloudBusy)return false
 await cloudFlush()
 if(cloudDirty||stashDirty)return false
 LS.set('blue-select','1');location.reload();return true
}
async function logout(){await cloudFlush();try{if(BS.token)await rpc('bs_logout',{p_token:BS.token})}catch{};LS.del('blue-session');location.reload()}

// ---------- 畫面 ----------
const LCSS=`#login{--cream:#fff5df;--teal:#09575b;--ink:#243e3b;--gold:#bd9454;--muted:#775b3c;--sz:clamp(12px,1.25vw,20px);position:fixed;inset:0;z-index:50;overflow:auto;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));font:700 var(--sz)/1.4 "Noto Sans TC","PingFang TC",system-ui,sans-serif;color:var(--ink);background:#90cbe3 url("assets/menu-login.webp") center/cover fixed;isolation:isolate;display:grid;place-items:center}
#login[data-screen=select],#login[data-screen=create]{background-image:url("assets/menu-village.webp")}
#login{touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain}
#login *{touch-action:manipulation;box-sizing:border-box}
#login input{user-select:text;-webkit-user-select:text;touch-action:manipulation;font-size:16px}
#login button{font:inherit;cursor:pointer;transition:filter .15s,transform .15s,box-shadow .15s}
#login button:hover:not(:disabled){filter:brightness(1.07)}
#login button:active:not(:disabled){transform:translateY(2px)}
#login button:disabled{cursor:default;opacity:.55}
#login button:focus-visible{outline:3px solid #54ded6;outline-offset:3px}
#login svg{flex:none;width:1.15em;height:1.15em;vertical-align:middle}
.lwrap{width:min(100%,1680px);min-height:min(94dvh,960px);display:grid;grid-template-columns:1.55fr 1fr;gap:clamp(18px,4vw,70px);align-items:center;position:relative}
.lart{position:relative;align-self:stretch;min-height:290px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:3vh 0 5vh}
.brand{text-align:center;position:relative;filter:drop-shadow(0 3px 2px #102c3480);align-self:flex-start;white-space:nowrap}
.brand b{font:bold italic clamp(48px,8vw,128px)/.93 Georgia,serif;letter-spacing:-.065em;color:#fff4d5;-webkit-text-stroke:clamp(1px,.45vw,6px) #154950;paint-order:stroke fill;text-shadow:0 3px 0 #143b40}
.brand b svg{width:.48em;height:.48em;margin-left:.12em;color:#e9be68;transform:rotate(14deg)}
.brand b svg g{fill:currentColor}
.brand span{display:block;width:max-content;margin:6px auto 0;background:linear-gradient(#fff8e3,#f0d5a1);border:2px solid #b48948;border-radius:8px;padding:3px 18px;color:#224a48;font-size:clamp(16px,2.2vw,34px);letter-spacing:.13em;box-shadow:0 2px 0 #123c3b}
.lhero{width:100%;height:auto;max-height:39dvh;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 7px 3px #263c3a4d);pointer-events:none;animation:floatHero 4.5s ease-in-out infinite}
@keyframes floatHero{50%{transform:translateY(-5px)}}
.lcard{position:relative;width:100%;padding:clamp(16px,2.6vw,42px);background:radial-gradient(ellipse at 50% 0,#fffdf3,#fff3d8 72%,#efdbb5);border:3px solid #b88a45;border-radius:clamp(18px,2.2vw,34px);box-shadow:inset 0 0 0 4px #fff6d8,inset 0 0 0 6px #d9ae6d,0 6px 0 #74532d,0 17px 40px #172f3c80;align-self:center}
.lcard:before{content:"";position:absolute;inset:9px;border:1px solid #d9b985;border-radius:inherit;pointer-events:none}
.ltitle{text-align:center;font-size:clamp(24px,3.3vw,53px);color:#123f46;font-weight:900;line-height:1.15;margin:0 0 .6em;letter-spacing:.07em}
.lcrest{display:flex;align-items:center;justify-content:center;margin:0 0 clamp(12px,2vh,22px);gap:12px;color:#b48743}
.lcrest:before,.lcrest:after{content:"";height:1px;background:linear-gradient(90deg,transparent,#b48743);width:38%}
.lcrest:after{transform:scaleX(-1)}.lcrest svg g{fill:currentColor}
.ltabs{display:grid;grid-template-columns:1fr 1fr;gap:3px;background:#f4e5c9;border:1.5px solid #be9c64;border-radius:999px;padding:3px;margin-bottom:clamp(9px,2vh,24px)}
.ltabs button{font-weight:900;padding:.55em .4em;color:#6c5437;border-radius:999px}
.ltabs button.on,.gender.on{color:#fff6dc;background:linear-gradient(#16757a,#084c51);border:1px solid #cfa35a;box-shadow:0 2px 4px #422e2655}
.lf{display:flex;flex-direction:column;gap:3px;margin-bottom:clamp(9px,1.5vh,16px)}
.lf label{font-weight:900;color:#243f3d;font-size:.99em}
.lf input{border:1.5px solid #ab926c;border-radius:9px;background:#fffcf4;color:#243f3d;padding:.6em .8em;font:inherit;font-size:max(16px,var(--sz));line-height:1.3;width:100%;outline:none;box-shadow:inset 0 1px 3px #6f522214}
.lf input:focus{border-color:#1f8588;box-shadow:0 0 0 3px #1da2a22f}
.lmsg{min-height:1.4em;font-size:.82em;color:#a33a37;text-align:center;font-weight:800;margin:.25em 0 .5em;overflow-wrap:anywhere}
.lmsg.ok{color:#197365}
.lgo{display:flex;align-items:center;justify-content:center;gap:.6em;width:100%;border:2px solid #c99d55;border-radius:16px;padding:.65em 1em;font-weight:900!important;font-size:clamp(17px,2.0vw,31px)!important;letter-spacing:.06em;color:#fff7dc!important;background:linear-gradient(180deg,#178084,#0b5f64 40%,#083e47);box-shadow:inset 0 0 0 2px #ffe4a2,inset 0 4px 2px #5daead44,0 4px 0 #74552f,0 7px 13px #5a4b3155;text-shadow:0 2px 2px #022e35}
.lnote{margin-top:1em;text-align:center;font-size:.78em;color:#6d654c;font-weight:700}
.lsub{display:flex;justify-content:center;gap:12px;margin-top:1em}.lsub button{color:#31676a;text-decoration:underline;text-underline-offset:3px}
.lwho{text-align:center;margin:.5em 0}.lwho small,.lwho b{display:block}.lwho b{font-size:1.4em;overflow-wrap:anywhere}
.lwrap.sel,.lwrap.create{grid-template-columns:.88fr 1.28fr;gap:clamp(14px,2.6vw,48px);padding-top:clamp(58px,11vh,104px)}
.lwrap.create{grid-template-columns:1.15fr 1fr}
.lwrap.sel .lart,.lwrap.create .lart{position:static;justify-content:center;padding:0;min-height:0;align-self:center}
.lwrap.sel .brand,.lwrap.create .brand{position:absolute;left:0;top:0;z-index:2;transform-origin:top left;transform:scale(.42)}
.menuhead{display:none;position:absolute;top:0;left:27%;right:27%;margin:auto;text-align:center;background:linear-gradient(#16686c,#0b4149);color:#fff4d4;border:2px solid #d3aa61;box-shadow:inset 0 0 0 2px #f4dc99,0 3px 0 #624a32;border-radius:15px;font-size:clamp(18px,3vw,38px);font-weight:900;letter-spacing:.12em;padding:.24em .5em;white-space:nowrap}
.lwrap.sel .menuhead,.lwrap.create .menuhead{display:block}
.lnav{display:none;position:absolute;top:0;right:0;z-index:5;padding:.45em .9em;background:linear-gradient(#fff9e9,#eccc99);border:2px solid #a67a42;border-radius:11px;box-shadow:0 3px 0 #725331;color:#354e47;font-weight:900!important}
.lwrap.sel .lnav,.lwrap.create .lnav{display:block}
.preview{width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:min(66dvh,700px);position:relative}
.preview img{height:clamp(130px,48dvh,480px);width:95%;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 5px 2px #132f3355);z-index:2;animation:floatHero 4s ease-in-out infinite}
.pedestal{position:relative;height:clamp(26px,6.8vh,70px);width:76%;margin-top:-3px;background:linear-gradient(#dcd3ba 0 24%,#b2a48d 25%,#807b6c 90%);border:2px solid #827b66;border-radius:50% 50% 18% 18%/35% 35% 24% 24%;box-shadow:inset 0 -5px 0 #6c746550,0 5px 7px #37402b55}
.pedestal:before{content:"";position:absolute;top:-12%;left:0;right:0;height:38%;border-radius:50%;background:linear-gradient(#fff7d9,#d7c9a6);border:2px solid #c3ac82;box-shadow:0 0 0 2px #f4e4b466}
.previewlabel{position:relative;margin-top:9px;background:linear-gradient(#fff9e7,#f0d4a3);color:#243e3b;border:2px solid #b78c4b;border-radius:12px;box-shadow:inset 0 0 0 3px #fff5d8,0 3px 0 #775b35;min-width:55%;text-align:center;padding:.4em 1em;font-weight:900;font-size:1.18em}
.previewlabel small{display:block;color:#705631;font-size:.77em}
.sh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:.7em;color:#304e45}
.sh .sn{font-size:1em;max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sh small,.leveltag{background:#12565b;padding:.3em .7em;color:#fff0cc;border:1px solid #c49a56;border-radius:9px;font-weight:900;white-space:nowrap}
.cgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(6px,.8vw,13px)}
.cc{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:.25em .15em .45em;min-width:0;height:clamp(96px,22vh,220px);color:#203d3a;background:radial-gradient(ellipse at center,#fff9e8,#ecd6aa);border:1.5px solid #b69766;border-radius:12px;box-shadow:inset 0 0 0 3px #fff6d9,0 2px 2px #4c35282a}
.cc img{height:70%;width:99%;object-fit:contain;min-height:0;filter:drop-shadow(0 2px 1px #513a352b)}
.cc b{font-size:.9em;font-weight:900;white-space:nowrap}.cc span{font-size:.72em;font-weight:800;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cc i{position:absolute;top:4px;right:4px;padding:1px 5px;font-size:.62em;color:#fff6d8;background:#906533;border-radius:6px;font-style:normal}
.cc.on{border:2px solid #16aaa2;background:radial-gradient(ellipse,#fff2bd,#f1d18c);box-shadow:inset 0 0 0 3px #fff6ce,0 0 0 2px #a3ffd5,0 0 14px #0bbeb58a}
.cc.add{background:linear-gradient(#f8e9cc,#eddbb8);color:#ae8c59;border:1.5px dashed #bf9c65}.cc.add b{font-size:clamp(24px,3.2vw,45px);line-height:1}.cc.add span{font-size:.62em}
.uni{min-height:2em;line-height:1.4;color:#356c63;font-size:.75em;text-align:center;margin-top:.75em;overflow-wrap:anywhere}
.sacts{display:flex;gap:.65em;align-items:center}.sacts .lgo{flex:1}.ldel{flex:none;border:1.5px solid #b09a76;border-radius:9px;padding:.62em .7em;color:#8f4036;background:#fff6e1;font-weight:800!important;font-size:.8em!important}
.create-avatars{display:flex;align-items:flex-end;width:100%;gap:2%;justify-content:center}
.avatar{display:flex;flex-direction:column;align-items:center;width:49%;position:relative;padding:0 0 4px;color:#25413e}
.avatar img{width:100%;height:clamp(100px,43dvh,420px);object-fit:contain;object-position:center bottom;filter:drop-shadow(0 4px 2px #26373455);z-index:2}
.avatar .pedestal{width:90%}.avatar.on .pedestal:before{background:#8be3d6;border-color:#e8fff0;box-shadow:0 0 18px #36ffe7,0 0 0 3px #d8ffea}
.avatar.on img{animation:floatHero 3s ease-in-out infinite;filter:drop-shadow(0 0 10px #ffeea4)}
.avatar span{margin-top:.4em;border:1px solid #ba925b;background:#fff2d8;border-radius:8px;padding:.2em .9em;font-size:.9em}
.create-info{text-align:center}.create-info .ltitle{margin-bottom:.3em}
.create-info h3{margin:1em 0 .55em;font-size:1em}
.genderrow{display:flex;gap:.6em}.gender{flex:1;padding:.65em .2em;border:1.5px solid #c6a471;border-radius:12px;background:#f7e9cc;color:#493c2d;font-weight:900!important}
.create-info .lnote{border-top:1px solid #cfb381;padding-top:.75em}
.future{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.3em;margin:.65em 0 .55em}.future img{width:100%;height:clamp(30px,7vh,77px);object-fit:contain;background:#f8e8c7;border:1px solid #d2af78;border-radius:10px;padding:3px}
@media(orientation:landscape) and (max-height:560px){#login{--sz:clamp(11px,1.4vw,15px);padding:8px 14px}.lwrap{min-height:calc(100dvh - 18px);gap:18px}.lart{min-height:0;padding:1vh 0 5vh}.brand b{font-size:clamp(44px,7vw,86px)}.brand span{font-size:clamp(13px,1.6vw,23px)}.lcard{padding:14px 18px}.ltitle{font-size:clamp(21px,3.2vw,34px);margin-bottom:.35em}.lcrest{margin-bottom:8px}.ltabs{margin-bottom:8px}.lf{margin-bottom:6px}.lf input{padding:5px 9px}.lgo{padding:.43em .75em}.lnote{margin-top:.5em}.lwrap.sel,.lwrap.create{padding-top:42px;gap:15px}.menuhead{font-size:clamp(17px,2.8vw,27px)}.cc{height:clamp(55px,19vh,105px);border-radius:9px;padding:2px}.cc img{height:59%}.cc b{font-size:.77em}.cc span{font-size:.66em}.sh{margin-bottom:5px}.uni{min-height:0;margin-top:4px}.lmsg{min-height:1em;margin:.15em 0 .35em}.preview{min-height:0}.preview img{height:clamp(105px,46dvh,300px)}.create-info h3{margin:.5em 0 .4em}.future{margin:.35em 0}.future img{height:clamp(21px,6vh,38px)}.gender{padding:.45em}.avatar img{height:44dvh}}
@media(orientation:portrait){#login{background-position:40% center;align-items:start;padding:16px max(12px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));--sz:15px}.lwrap,.lwrap.sel,.lwrap.create{width:min(100%,560px);display:flex;flex-direction:column;justify-content:center;min-height:calc(100dvh - 38px);gap:15px;padding-top:0}.lart{align-self:stretch;width:100%;min-height:180px;padding:0;justify-content:center;gap:22px}.brand{align-self:center}.brand b{font-size:clamp(52px,14vw,84px)}.brand span{font-size:19px}.lhero{max-height:21dvh}.lcard{width:100%;padding:20px}.lwrap.sel,.lwrap.create{padding-top:65px;justify-content:flex-start;gap:12px}.lwrap.sel .lart,.lwrap.create .lart{align-self:stretch}.lwrap.sel .brand,.lwrap.create .brand{display:none}.menuhead{left:0;right:26%;font-size:22px}.lnav{font-size:13px}.preview{min-height:0}.preview img{height:20dvh}.pedestal{height:24px;max-width:200px}.previewlabel{font-size:.95em;min-width:140px;margin-top:5px}.cc{height:clamp(80px,13dvh,130px)}.lwrap.create .lart{min-height:0}.avatar img{height:23dvh}.ltitle{font-size:30px}.future img{height:48px}.lgo{font-size:20px!important}}
@media(prefers-reduced-motion:reduce){#login *{animation:none!important;transition:none!important}}

.preview-stage{height:clamp(130px,48dvh,480px);width:95%;position:relative;display:grid;place-items:center;z-index:2;cursor:pointer;border-radius:18px;outline-offset:2px}
.preview-stage img{position:absolute;inset:0;margin:auto;height:100%;width:100%;max-height:100%;object-fit:contain;animation:none;transform-origin:center 92%}
.preview-stage canvas{position:absolute;inset:0;margin:auto;height:100%;width:100%;object-fit:contain;pointer-events:none}
.preview-stage.model-ready img{visibility:hidden}
.preview-stage .select-model{filter:drop-shadow(0 4px 2px #132f3335)}
.preview-stage .select-fx{z-index:3}
@media(orientation:landscape) and (max-height:560px){.preview-stage{height:clamp(105px,46dvh,300px)}.preview-stage img{height:100%}}
@media(orientation:portrait){.preview-stage{height:20dvh}.preview-stage img{height:100%}}

.preview-stage canvas{object-fit:fill}
.previewlabel{max-width:95%;width:min(85%,360px)}.previewlabel span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cc .ccname{font-size:.79em;font-weight:900;max-width:95%}.cc .ccjob{font-size:.68em;max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cc img{height:65%}.char-name-field{margin:.7em 0 .5em}.char-name-field small{font-size:.75em;color:#795d3f;line-height:1.3}
.lname{flex:none;border:1.5px solid #ac925d;background:#fff5da;color:#245b51;border-radius:9px;padding:.62em .7em;font-weight:900!important;font-size:.8em!important}
@media(orientation:landscape) and (max-height:560px){.cc img{height:52%}.cc .ccname{font-size:.7em}.cc .ccjob{font-size:.6em}.char-name-field{margin:.3em 0}.char-name-field small{font-size:.66em}}
@media(orientation:portrait){.cc img{height:57%}.cc .ccjob{font-size:.58em}.lname{font-size:.72em!important;padding:.52em .4em}}
`
const paw='<svg viewBox="-50 -50 100 100"><g fill="#fff"><ellipse cx="-30" cy="-12" rx="11" ry="15" transform="rotate(-20 -30 -12)"/><ellipse cx="-11" cy="-32" rx="11" ry="15" transform="rotate(-6 -11 -32)"/><ellipse cx="11" cy="-32" rx="11" ry="15" transform="rotate(6 11 -32)"/><ellipse cx="30" cy="-12" rx="11" ry="15" transform="rotate(20 30 -12)"/><path d="M0 -6C18 -6 30 12 24 26C18 36 8 28 0 28C-8 28-18 36-24 26C-30 12-18-6 0-6Z"/></g></svg>'
let lmode='login'
const JOBN={novice:['初心者',0,'human'],warrior:['劍士',1,'warrior'],mage:['法師',1,'mage'],archer:['弓箭手',1,'archer'],thief:['盜賊',1,'thief'],berserker:['狂戰士',2,'warrior'],paladin:['聖騎士',2,'warrior'],pyro:['火毒法師',2,'mage'],cryo:['冰雷法師',2,'mage'],hunter:['獵人',2,'archer'],ranger:['遊俠',2,'archer'],assassin:['刺客',2,'thief'],shadow:['暗影舞者',2,'thief'],lionheart:['獅心貓將',3,'warrior'],guardian:['守護聖貓',3,'warrior'],lava:['熔岩貓術士',3,'mage'],aurora:['極光貓賢者',3,'mage'],forest:['森羅貓獵手',3,'archer'],gale:['疾風貓遊俠',3,'archer'],moonfang:['月影貓刺客',3,'thief'],phantom:['幻影貓舞者',3,'thief'],beastking:['萬獸貓王',4,'warrior'],skyknight:['天堂貓騎士',4,'warrior'],inferno:['炎獄魔導貓',4,'mage'],astral:['星界大魔導貓',4,'mage'],starshot:['神射貓王',4,'archer'],skyrider:['天穹風行貓',4,'archer'],nightking:['冥夜貓皇',4,'thief'],voidcat:['虛空魅影貓',4,'thief'],pirate:['海盜',1,'pirate'],priest:['牧師',1,'priest'],ninja:['忍者',1,'ninja'],summoner:['召喚師',1,'summoner'],necro:['死靈法師',1,'necro'],gunner:['槍手',2,'pirate'],brawler:['拳霸',2,'pirate'],cleric:['祭司',2,'priest'],inquisitor:['審判官',2,'priest'],shinobi:['影忍',2,'ninja'],bladenin:['刃忍',2,'ninja'],tamer:['靈獸使',2,'summoner'],elementer:['元素使',2,'summoner'],bonemage:['骸骨術士',2,'necro'],hexer:['詛咒師',2,'necro'],captain:['船長',3,'pirate'],ironfist:['鐵拳貓',3,'pirate'],bishop:['大主教貓',3,'priest'],justicar:['光明審判貓',3,'priest'],jonin:['月影上忍',3,'ninja'],fuma:['風魔貓忍',3,'ninja'],beastlord:['萬獸召喚貓',3,'summoner'],elemlord:['元素領主貓',3,'summoner'],legion:['亡靈軍團長',3,'necro'],cursewitch:['咒怨貓巫',3,'necro'],seaking:['七海貓王',4,'pirate'],fistking:['拳皇貓',4,'pirate'],holygod:['聖光貓神',4,'priest'],smite:['天罰貓聖',4,'priest'],shadowlord:['影貓之主',4,'ninja'],asura:['修羅貓忍',4,'ninja'],spiritking:['靈獸貓王',4,'summoner'],elemgod:['元素貓神',4,'summoner'],hades:['冥王貓',4,'necro'],calamity:['災厄貓后',4,'necro'],dragoon:['龍騎士',2,'warrior'],dragonknight:['天龍貓騎',3,'warrior'],dragonemp:['龍神貓皇',4,'warrior'],chrono:['時空術士',2,'mage'],timesage:['時之貓賢',3,'mage'],eternal:['永恆貓神',4,'mage'],engineer:['機關射手',2,'archer'],gearsmith:['齒輪貓匠',3,'archer'],mechking:['機神貓王',4,'archer'],blademaster:['雙刀俠客',2,'thief'],bladedancer:['刀舞貓客',3,'thief'],swordsaint:['劍聖貓',4,'thief']}
const jn=j=>JOBN[j]||JOBN.novice
let selId=null,delSure=false
const brand=()=>'<div class="brand"><b>BlueSky'+paw+'</b><span>貓咪大冒險</span></div>'
const crest=()=>'<div class="lcrest">'+paw+'</div>'
function screen(mode,title='',nav=''){
 stopSelectionPreview()
 let d=document.getElementById('login'),w=d.querySelector('.lwrap')
 d.dataset.screen=mode;w.className='lwrap'+(mode==='login'?'':' '+(mode==='select'?'sel':'create'))
 w.querySelector('.menuhead').textContent=title
 let b=w.querySelector('.lnav');b.textContent=nav;b.onclick=mode==='select'?()=>{LS.del('blue-session');location.reload()}:()=>drawSelect()
}
function loginUI(){
 let st=document.createElement('style');st.textContent=LCSS;document.head.appendChild(st)
 let d=document.createElement('div');d.id='login';d.dataset.screen='login'
 d.innerHTML='<div class="lwrap"><div class="lart" id="lart"></div><h1 class="menuhead"></h1><button class="lnav" type="button"></button><div class="lcard" id="lcard"></div></div>'
 document.body.appendChild(d);draw()
}
const cardKind=ch=>{let k=jn(ch.job)[2];return k==='human'?(ch.pick?'girl':'boy'):k}
const iconArt=k=>'assets/c-'+k+'.png'
let creatingPick=0,creatingBusy=false,selectBusy=false,creatingName='',namingId=null,namingBusy=false
const normalizeCharName=v=>String(v??'').trim().normalize('NFKC')
function charNameError(v){
 let n=normalizeCharName(v)
 if(!/^[\p{L}\p{N}_]{2,12}$/u.test(n))return '請輸入 2～12 個字（文字、數字或底線）'
 if(['gm','admin','administrator','bluesky','管理員','官方','未命名'].includes(n.toLowerCase()))return '這個名稱是系統保留名稱'
 return ''
}
const charTitle=ch=>ch.display_name||'未命名'
function nameField(value,disabled=false){
 return '<div class="lf char-name-field"><label for="char-name">角色 ID</label><input id="char-name" name="char-name" type="text" placeholder="例如：月光貓" maxlength="24" autocomplete="off" value="'+esc0(value)+'" '+(disabled?'disabled':'')+'><small>2～12 字・文字、數字或底線・全伺服器不可重複</small></div>'
}
function drawName(id,msg=''){
 let ch=BS.chars.find(c=>c.id===id);if(!ch||ch.display_name){drawSelect();return}
 namingId=id;screen('create','設定角色 ID','← 返回')
 let nav=document.querySelector('.lnav');nav.disabled=namingBusy;nav.onclick=()=>{if(!namingBusy){namingId=null;drawSelect()}}
 document.getElementById('lart').innerHTML=brand()+'<div class="preview"><img src="'+iconArt(cardKind(ch))+'" alt="'+jn(ch.job)[0]+'"><div class="pedestal"></div><div class="previewlabel">'+jn(ch.job)[0]+'<small>Lv. '+Number(ch.level)+'</small></div></div>'
 let c=document.getElementById('lcard')
 c.innerHTML='<div class="create-info"><h2 class="ltitle">替你的角色取名</h2><p class="lnote">只設定角色 ID，不會更動等級、裝備或存檔。</p><form id="name-form">'+nameField(creatingName,namingBusy)+'<p class="lmsg" role="status">'+esc0(msg)+'</p><button class="lgo" '+(namingBusy?'disabled':'')+' type="submit">'+paw+(namingBusy?'儲存中…':'確認角色 ID')+'</button></form></div>'
 c.querySelector('#char-name').oninput=e=>creatingName=e.target.value
 c.querySelector('#name-form').onsubmit=e=>{e.preventDefault();setExistingName()}
}
async function setExistingName(){
 if(namingBusy||!namingId)return
 let name=normalizeCharName(creatingName),err=charNameError(name)
 if(err){drawName(namingId,err);return}
 let id=namingId;namingBusy=true;drawName(id)
 try{let r=await rpc('bs_char_set_name',{p_token:BS.token,p_id:id,p_name:name});if(r.error){namingBusy=false;drawName(id,r.error);return}
  await refreshChars();selId=id;namingBusy=false;namingId=null;drawSelect('角色 ID 已設定')}
 catch{namingBusy=false;drawName(id,'無法儲存角色 ID，請稍後再試')}
}
function drawSelect(msg=''){
 document.querySelector('.lnav').disabled=false
 screen('select','選擇角色','登出')
 let c=document.getElementById('lcard'),L=BS.chars
 if(!L.some(ch=>ch.id===selId))selId=(L.slice().sort((a,b)=>Date.parse(b.updated_at)-Date.parse(a.updated_at))[0]||{}).id||null
 let current=L.find(ch=>ch.id===selId)
 let cards=L.map(ch=>{let [n,t]=jn(ch.job),img=cardKind(ch)
 return '<button class="cc'+(ch.id===selId?' on':'')+'" aria-pressed="'+(ch.id===selId)+'" aria-label="'+esc0(charTitle(ch))+' '+n+' Lv.'+Number(ch.level)+'" data-cid="'+esc0(ch.id)+'"><img src="'+iconArt(img)+'" alt=""><span class="ccname">'+esc0(charTitle(ch))+'</span><b class="ccjob">'+n+' · Lv.'+Number(ch.level)+'</b>'+(t?'<i>'+['','一','二','三','四'][t]+'轉</i>':'')+'</button>'}).join('')
 for(let i=L.length;i<8;i++)cards+='<button class="cc add" data-new aria-label="建立新角色"><b>＋</b><span>建立角色</span></button>'
 document.getElementById('lart').innerHTML=brand()+(current?'<div class="preview"><div class="preview-stage" tabindex="0" role="button" aria-label="播放角色攻擊動作" title="點擊播放攻擊"><img src="'+iconArt(cardKind(current))+'" alt="'+jn(current.job)[0]+'"></div><div class="pedestal"></div><div class="previewlabel"><span>'+esc0(charTitle(current))+'</span><small>'+jn(current.job)[0]+' · Lv. '+Number(current.level)+'</small></div></div>':'<div class="preview"><img src="'+iconArt('boy')+'" alt="初心者"><div class="pedestal"></div><div class="previewlabel">新的冒險<small>選擇空白欄位建立角色</small></div></div>')
 let u=unionPreview()
 c.innerHTML='<div class="sh"><b class="sn">'+esc0(BS.user)+'</b><small>角色 '+L.length+' / 8</small></div><div class="cgrid">'+cards+'</div>'
 +'<p class="uni">聯盟加成'+(u?'：'+u:' · Lv.40、70、100 解鎖永久加成')+'</p>'
 +'<p class="lmsg" id="lmsg" role="status">'+esc0(msg)+'</p><div class="sacts">'+(current&&!current.display_name?'<button class="lname" id="lname">設定角色 ID</button>':'')+(selId?'<button class="ldel" id="ldel">'+(delSure?'確認刪除':'刪除角色')+'</button>':'')+'<button class="lgo" id="lgo" '+(selId?'':'disabled')+'>'+paw+'開始冒險</button></div>'
 c.querySelectorAll('[data-cid]').forEach(b=>b.onclick=()=>{if(selectBusy)return;selId=b.dataset.cid;delSure=false;drawSelect()})
 c.querySelectorAll('[data-new]').forEach(b=>b.onclick=()=>{if(!selectBusy){creatingPick=0;creatingName='';delSure=false;drawCreate()}})
 let nb=c.querySelector('#lname');if(nb)nb.onclick=()=>{if(!selectBusy){creatingName='';drawName(selId)}}
 let db=c.querySelector('#ldel');if(db)db.onclick=()=>{if(!selectBusy)delChar()}
 c.querySelector('#lgo').onclick=()=>{if(selId&&!selectBusy){selectBusy=true;playChar(selId).finally(()=>selectBusy=false)}}
 if(current)mountSelectionPreview(current)
}
function drawCreate(msg=''){
 screen('create','建立角色','← 返回')
 let c=document.getElementById('lcard'),art=document.getElementById('lart')
 let nav=document.querySelector('.lnav');nav.disabled=creatingBusy;nav.onclick=()=>{if(!creatingBusy)drawSelect()}
 art.innerHTML=brand()+'<div class="create-avatars">'+['boy','girl'].map((k,i)=>'<button class="avatar'+(creatingPick===i?' on':'')+'" data-pick="'+i+'" aria-pressed="'+(creatingPick===i)+'" aria-label="'+(i?'女':'男')+'初心者" '+(creatingBusy?'disabled':'')+'><img src="'+iconArt(k)+'" alt=""><div class="pedestal"></div><span>'+(i?'女':'男')+'</span></button>').join('')+'</div>'
 c.innerHTML='<div class="create-info"><h2 class="ltitle">初心者</h2><span class="leveltag">Lv. 1</span>'+nameField(creatingName,creatingBusy)+'<h3>選擇性別</h3><div class="genderrow">'+['♂ 男','♀ 女'].map((n,i)=>'<button class="gender'+(creatingPick===i?' on':'')+'" data-pick="'+i+'" aria-pressed="'+(creatingPick===i)+'" '+(creatingBusy?'disabled':'')+'>'+n+'</button>').join('')+'</div><p class="lnote">Lv.10 可進行第一次轉職</p><div class="future" aria-label="未來職業預覽">'+['warrior','mage','archer','thief','pirate','priest','ninja','summoner','necro'].map(k=>'<img src="'+iconArt(k)+'" alt="'+Object.values(JOBN).find(j=>j[1]===1&&j[2]===k)[0]+'">').join('')+'</div><p class="lmsg" id="lmsg" role="status">'+esc0(msg)+'</p><button class="lgo" id="lgo" '+(creatingBusy?'disabled':'')+'>'+paw+(creatingBusy?'建立中…':'建立角色')+'</button></div>'
 document.querySelectorAll('#login [data-pick]').forEach(b=>b.onclick=()=>{if(!creatingBusy){creatingPick=Number(b.dataset.pick);drawCreate()}})
 c.querySelector('#char-name').oninput=e=>creatingName=e.target.value
 c.querySelector('#char-name').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();newChar()}}
 c.querySelector('#lgo').onclick=()=>newChar()
}
function unionPreview(){let p={},out=[];for(let ch of BS.chars){let k=jn(ch.job)[2],v=(ch.level>=40)+(ch.level>=70)+(ch.level>=100);if(k!=='human'&&v)p[k]=Math.min(6,(p[k]||0)+v)}
 const N={warrior:'劍士系',mage:'法師系',archer:'弓箭手系',thief:'盜賊系',pirate:'海盜系',priest:'牧師系',ninja:'忍者系',summoner:'召喚師系',necro:'死靈法師系'};for(let k in p)out.push(N[k]+' '+p[k]+' 點');return out.join('、')}
async function newChar(){
 if(creatingBusy||BS.chars.length>=8)return
 const name=normalizeCharName(creatingName),err=charNameError(name);if(err){drawCreate(err);return}
 creatingBusy=true;drawCreate()
 try{let r=await rpc('bs_char_new',{p_token:BS.token,p_data:{pick:creatingPick,display_name:name}})
 if(r.error){creatingBusy=false;drawCreate(r.error);return}
 await refreshChars();selId=r.id;creatingBusy=false;drawSelect('角色已建立')}
 catch{creatingBusy=false;try{await refreshChars();drawSelect('連線中斷，請確認角色是否已建立')}catch{drawCreate('連不上伺服器，請稍後再試')}}
}
async function delChar(){if(!delSure){delSure=true;drawSelect('刪除後這個角色的等級和裝備都會消失，沒辦法復原。');return}
 delSure=false;try{let r=await rpc('bs_char_delete',{p_token:BS.token,p_id:selId});selId=null;await refreshChars();drawSelect(r.error||'角色已刪除')}catch{drawSelect('連不上伺服器')}}
async function refreshChars(){let r=await rpc('bs_chars_list',{p_token:BS.token});if(r.error)throw new Error(r.error);BS.user=r.username;BS.ukey=r.username.toLowerCase();BS.gm=!!r.gm;BS.chars=r.chars||[];BS.stash=Array.isArray(r.stash)?r.stash:[];return r}
async function playChar(id){busy(true,'讀取中…')
 try{let r=await rpc('bs_wallet_load',{p_token:BS.token,p_id:id});if(r.error){drawSelect(r.error);return}
  BS.char=id;BS.charName=r.display_name||BS.chars.find(c=>c.id===id)?.display_name||'';let key=BS.ukey+':'+id,owner=LS.get('blue-owner'),local=LS.get('blue-save'),localAt=+LS.get('blue-saved-at')||0,cloudAt=r.updated_at?Date.parse(r.updated_at):0
  let keepLocal=local&&owner===key&&localAt>cloudAt+5000
  let pending=0
  if(keepLocal){let lc;try{lc=JSON.parse(local)?.cash}catch{}
   if(lc?.walletSession&&lc.walletSession===r.previous_session&&Number.isSafeInteger(lc.walletNet)&&lc.walletSeq>=r.previous_seq)pending=lc.walletNet-r.previous_net
   else if(!lc?.walletSession&&!r.previous_session)pending=(Number(lc?.pts)||0)-(Number(r.data?.cash?.pts)||0)
   else keepLocal=false
  }
  wallet={session:r.wallet_session,balance:r.wallet_balance,ack:0,net:pending,seq:0}
  if(wallet.balance+pending<0){keepLocal=false;wallet.net=0}
  if(!keepLocal){if(r.data){LS.set('blue-save',JSON.stringify(r.data));if(r.links)LS.set('blue-links',JSON.stringify(r.links));else LS.del('blue-links')}else{LS.del('blue-save');LS.del('blue-links')}}
  LS.set('blue-owner',key);LS.set('blue-stash',JSON.stringify(BS.stash));if(keepLocal){cloudDirty=true}
  start()}catch{lmode='offline';draw('連不上伺服器，請檢查網路')}}
function draw(msg='',ok=false){
 screen('login');document.querySelector('.lnav').disabled=false
 document.getElementById('lart').innerHTML=brand()+'<img class="lhero" src="assets/cats.png" alt="人類初心者與四隻職業貓">'
 let c=document.getElementById('lcard'),sess=JSON.parse(LS.get('blue-session')||'null')
 let logo='<h2 class="ltitle">'+(lmode==='register'?'建立帳號':'歡迎回來')+'</h2>'+crest()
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
  +'<p class=lnote>'+(reg?'不需要 email。密碼忘了就救不回來，請記好。':'☁ 雲端存檔 · 換裝置也能接續冒險')+'</p>'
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
 stopSelectionPreview()
 window.blueAudioWake?.()
 let d=document.getElementById('login');if(d)d.remove()
 loginBgmStop()
 // 3D 版：一進遊戲就先蓋一層讀取畫面，不讓 2D 主城閃出來（3D 畫面在它上面，面板也在它上面）
 if(!document.getElementById('boot')){let c=document.createElement('div');c.id='boot';c.innerHTML='<style>#boot{position:fixed;inset:0;z-index:8990;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:radial-gradient(ellipse at 50% 38%,#3a1a6a 0%,#1a1040 55%,#0b0718 100%);color:#fff;font:900 16px "Zen Maru Gothic","PingFang TC","Microsoft JhengHei",sans-serif}#boot i{width:90px;height:90px;border-radius:50%;border:3px solid transparent;border-top-color:#c07aff;border-right-color:#c07aff;animation:bootspin 1.1s linear infinite;filter:drop-shadow(0 0 8px #c07aff)}#boot b{font-size:34px;letter-spacing:.08em;text-shadow:0 0 18px #c07aff}#boot small{opacity:.75;font-weight:700}@keyframes bootspin{to{transform:rotate(360deg)}}</style><i></i><b>霓虹貓街</b><small>讀取中…</small>';document.body.append(c)}
 ;(async()=>{for(let path of GAME_JS){try{await menuLoadScript(path)}catch(e){if(path==='combat-spec.js'){console.warn('技能說明資料暫時不可用，繼續載入',e);continue}throw e}}let b=document.getElementById('boot');if(b){if(typeof HUB_ON!=='undefined'&&HUB_ON&&typeof hubOn==='function'&&!hubOn()&&typeof D2_OFF!=='undefined'&&D2_OFF&&FIELDS_OFF){loadMap(TOWNS.includes(lastTown)?lastTown:7);if(!hubOn())throw new Error('主城場景未建立')}document.getElementById('boot')?.remove()}})().catch(e=>{console.error(e);let b=document.getElementById('boot');if(b){b.querySelector('b').textContent='載入失敗';b.querySelector('small').textContent=e.message;let r=document.createElement('button');r.textContent='重新載入';r.style.cssText='padding:12px 24px;border-radius:12px';r.onclick=()=>location.reload();b.append(r)}else alert('遊戲載入失敗，請重新整理再試一次。')})
}
// 有登入過就直接顯示「歡迎回來」
lmode=LS.get('blue-session')?'resume':'login'
function boot(){loginUI();let s=JSON.parse(LS.get('blue-session')||'null');if(s)resume(s)}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else boot()




// ---------- 登入、註冊、選角色畫面的音樂：30 秒一段，無縫重複（用 Web Audio 的 loop，不會有空檔） ----------
// 登入與遊戲共用同一個 AudioContext。Safari 的使用者啟用必須在手指放開時同步 resume。
const BLUE_AUDIO={ctx:null,resuming:null,everRan:false,foreground:!document.hidden,failedAt:0,stalled:false,retry:[],generation:0}
window.blueAudioContext=()=>BLUE_AUDIO.ctx
window.blueAudioVisible=()=>BLUE_AUDIO.foreground&&!document.hidden
window.blueAudioWake=function(gesture=false){
 if(!window.blueAudioVisible())return BLUE_AUDIO.ctx
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 try{
  let C=BLUE_AUDIO.ctx,now=performance.now()
  // Safari 有時停在 interrupted/suspended，或顯示 running 但時鐘不走。
  // 只在已成功播放過、回到前景仍無法恢復且玩家再次觸碰時重建。
  if(C&&gesture&&BLUE_AUDIO.everRan&&(BLUE_AUDIO.stalled||(C.state!=='running'&&BLUE_AUDIO.failedAt&&now-BLUE_AUDIO.failedAt>1200))){
   try{C.close().catch(()=>{})}catch{}C=null
  }
  if(!C||C.state==='closed'){
   C=BLUE_AUDIO.ctx=new (window.AudioContext||window.webkitAudioContext)()
   BLUE_AUDIO.resuming=null;BLUE_AUDIO.failedAt=0;BLUE_AUDIO.stalled=false
   C.addEventListener('statechange',()=>{
    if(C!==BLUE_AUDIO.ctx)return
    if(C.state==='running'){BLUE_AUDIO.everRan=true;BLUE_AUDIO.failedAt=0}
    else if(!document.hidden&&!BLUE_AUDIO.failedAt)BLUE_AUDIO.failedAt=performance.now()
   })
   window.dispatchEvent(new Event('blueaudiocontextchange'))
  }
  if(C.state==='running'){BLUE_AUDIO.everRan=true;BLUE_AUDIO.failedAt=0}
  else{
   if(!BLUE_AUDIO.failedAt)BLUE_AUDIO.failedAt=now||1
   // 使用者手勢必須同步呼叫 resume，不能等待前次無手勢的 promise。
   if(gesture||BLUE_AUDIO.resuming!==C){
    BLUE_AUDIO.resuming=C
    C.resume().then(()=>{if(C===BLUE_AUDIO.ctx&&C.state==='running'){BLUE_AUDIO.everRan=true;BLUE_AUDIO.failedAt=0}}).catch(()=>{}).finally(()=>{if(BLUE_AUDIO.resuming===C)BLUE_AUDIO.resuming=null})
    try{let b=C.createBuffer(1,1,C.sampleRate),src=C.createBufferSource();src.buffer=b;src.connect(C.destination);src.start();src.onended=()=>src.disconnect()}catch{}
   }
  }
  return C
 }catch{return null}
}
function blueAudioBackground(){
 if(!BLUE_AUDIO.foreground)return
 BLUE_AUDIO.foreground=false;BLUE_AUDIO.generation++;BLUE_AUDIO.retry.forEach(clearTimeout);BLUE_AUDIO.retry=[]
 BLUE_AUDIO.resuming=null;BLUE_AUDIO.failedAt=0;BLUE_AUDIO.stalled=false
 window.dispatchEvent(new Event('blueaudiobackground'))
 // 不主動 suspend：由 Safari 管理背景音訊的中斷，避免回前景時永久停住。
}
function blueAudioForeground(){
 if(document.hidden)return
 const returning=!BLUE_AUDIO.foreground;BLUE_AUDIO.foreground=true
 if(returning){
  BLUE_AUDIO.resuming=null
  window.dispatchEvent(new Event('blueaudioforeground'))
 }
 const C=window.blueAudioWake()
 if(!returning)return
 const gen=++BLUE_AUDIO.generation,initial=C?.currentTime
 for(const delay of [150,500,1500,3000]){
  BLUE_AUDIO.retry.push(setTimeout(()=>{
   if(document.hidden||gen!==BLUE_AUDIO.generation)return
   let c=window.blueAudioWake()
   if(delay>=1500&&c===C&&c?.state==='running'&&BLUE_AUDIO.everRan)BLUE_AUDIO.stalled=c.currentTime<=initial+.01
  },delay))
 }
}
const LOGIN_BGM={src:null,gain:null,buf:null,on:false,epoch:0}
async function loginBgmStart(){if(document.hidden||LOGIN_BGM.on||!document.getElementById('login')||document.getElementById('boot'))return;try{if(localStorage.getItem('blue-bgm')==='off')return}catch{}
 let C=window.blueAudioWake();if(!C)return;LOGIN_BGM.on=true;let epoch=++LOGIN_BGM.epoch
 try{if(!LOGIN_BGM.buf){let r=await fetch('assets/music/login.mp3');if(!r.ok)throw Error('login music');LOGIN_BGM.buf=await C.decodeAudioData(await r.arrayBuffer())}
  if(epoch!==LOGIN_BGM.epoch||C!==BLUE_AUDIO.ctx||document.hidden||!document.getElementById('login')||document.getElementById('boot'))return
  let b=LOGIN_BGM.buf,d=b.getChannelData(0),s=0,e=d.length-1;while(s<d.length&&Math.abs(d[s])<.002)s++;while(e>s&&Math.abs(d[e])<.002)e--
  let g=C.createGain(),lv=1;try{let v=localStorage.getItem('blue-bgm-vol');if(v!=null&&Number.isFinite(+v))lv=Math.max(0,Math.min(100,+v))/100}catch{}
  g.gain.setValueAtTime(0,C.currentTime);g.gain.linearRampToValueAtTime(.55*lv,C.currentTime+.8);g.connect(C.destination)
  let src=C.createBufferSource();src.buffer=b;src.loop=true;src.loopStart=s/b.sampleRate;src.loopEnd=(e+1)/b.sampleRate;src.connect(g);src.start(0,s/b.sampleRate);src.onended=()=>{try{src.disconnect();g.disconnect()}catch{}}
  LOGIN_BGM.src=src;LOGIN_BGM.gain=g
 }catch(e){if(epoch===LOGIN_BGM.epoch)LOGIN_BGM.on=false}}
function loginBgmStop(immediate=false){LOGIN_BGM.epoch++;LOGIN_BGM.on=false;let C=BLUE_AUDIO.ctx,g=LOGIN_BGM.gain,src=LOGIN_BGM.src;LOGIN_BGM.src=null;LOGIN_BGM.gain=null;if(!immediate)LOGIN_BGM.buf=null;if(!C||!g||!src)return;try{if(immediate){src.onended=null;src.stop();src.disconnect();g.disconnect();return}g.gain.cancelScheduledValues(C.currentTime);g.gain.setValueAtTime(g.gain.value,C.currentTime);g.gain.linearRampToValueAtTime(0,C.currentTime+.4);src.stop(C.currentTime+.45)}catch{}}
function loginAudioRecover(){if(document.hidden||!document.getElementById('login'))return;loginBgmStart()}
for(const ev of ['pointerup','touchend','click','keydown'])addEventListener(ev,e=>{
 if(document.hidden)return
 window.blueAudioWake(e.isTrusted);loginAudioRecover()
}, {capture:true,passive:true})
document.addEventListener('visibilitychange',()=>document.hidden?blueAudioBackground():blueAudioForeground())
window.addEventListener('pagehide',blueAudioBackground)
window.addEventListener('pageshow',blueAudioForeground)
window.addEventListener('focus',blueAudioForeground)
window.addEventListener('blueaudiobackground',()=>loginBgmStop(true))
window.addEventListener('blueaudioforeground',loginAudioRecover)
window.addEventListener('blueaudiocontextchange',()=>{if(LOGIN_BGM.on){loginBgmStop(true);queueMicrotask(loginAudioRecover)}})
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loginAudioRecover,{once:true});else loginAudioRecover()
