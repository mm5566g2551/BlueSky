// 好友：用角色名字加好友，對方接受後才算好友。好友可以看到彼此有沒有上線、在哪張地圖。
// 資料存在伺服器（大廳），每 20 秒回報一次自己的位置；好友面板打開時每 6 秒更新。
let FR={f:[],i:[],o:[],msg:'',busy:false,inp:'',rmArm:null,t:0,timer:null,seenI:0}
const frOK=()=>typeof BS!=='undefined'&&(BS.dev||BS.token&&!BS.offline)&&BS.char!=null
function frWhere(){
 try{if(typeof exFrame!=='undefined'&&exFrame)return '貓咪大遠征'}catch{}
 try{if(typeof fieldFrame!=='undefined'&&fieldFrame&&fieldId!=null&&maps[fieldId])return maps[fieldId].name}catch{}
 try{if(typeof hubFrame!=='undefined'&&hubFrame)return '霓虹貓街 第'+((typeof SHOPS!=='undefined'&&SHOPS.ch)||1)+'分流'}catch{}
 try{return maps[mapId].name}catch{return ''}}
async function frCall(op,o={}){if(!frOK())return
 FR.busy=op!=='hb'
 try{let r=await fetch('/mp/friend',{method:'POST',body:JSON.stringify({tok:BS.token,cid:String(BS.char),name:BS.charName||BS.user||'貓咪',w:frWhere(),lv:level,job:JOBS[job]?JOBS[job].n:'',op,...(op==='hb'&&typeof peerMine==='function'?{info:(()=>{try{return peerMine()}catch{return undefined}})()}:{}),...o})})
  let j=await r.json();if(j.error){if(op!=='hb'){FR.msg=j.error;FR.mt=Date.now()}}else{FR.f=j.f||[];FR.i=j.i||[];FR.o=j.o||[];if(j.msg){FR.msg=j.msg;FR.mt=Date.now()}}
 }catch(e){if(op!=='hb')FR.msg='連線失敗，等一下再試'}
 FR.busy=false;FR.t=Date.now();frBadge()
 if(op==='add'&&o.id&&panel==='peer'&&typeof PEER!=='undefined'){PEER.msg=FR.msg;display()}
 if(panel==='friend'&&!frTyping())display()}
const frTyping=()=>{let a=document.activeElement;return a&&a.id==='frIn'}
// 選單上的「好友」按鈕顯示待處理的邀請數
function frBadge(){let n=FR.i.length
 for(const f of [typeof hubFrame!=='undefined'?hubFrame:null,typeof fieldFrame!=='undefined'?fieldFrame:null])try{let b=f&&f.contentDocument.querySelector('#tmenu [data-h=friend] .tl');if(b)b.textContent=n?'好友 ('+n+')':'好友'}catch{}
 if(n>FR.seenI&&typeof damage!=='undefined'){try{damage.push({x,y:y-200,n:'💌 收到好友邀請（選單 → 好友）',t:clock,c:'#ffb0d8'})}catch{}}
 FR.seenI=n}
function frTick(){if(!frOK())return;let gap=panel==='friend'?6000:20000;if(Date.now()-FR.t>=gap&&!FR.busy)frCall('hb')}
setInterval(frTick,2000)
function frHTML(){
 if(!frOK())return win('好友','','<p class="fr-empty">要登入帳號才能使用好友功能。</p>')
 if(Date.now()-FR.t>6000&&!FR.busy)setTimeout(()=>frCall('hb'),0)
 let on=FR.f.filter(f=>f.on).length
 let add='<div class="fr-add"><input id="frIn" maxlength="16" placeholder="輸入對方的角色名字" value="'+esc(FR.inp)+'" oninput="FR.inp=this.value" onkeydown="event.stopPropagation();if(event.isComposing||event.keyCode===229)return;if(event.key===\'Enter\')rpgClick({dataset:{fr:\'add\'}})"><button class="cta" data-fr="add" '+(FR.busy?'disabled':'')+'>加好友</button></div>'
 let msg=FR.msg&&Date.now()-(FR.mt||0)<10000?'<p class="fr-msg">'+esc(FR.msg)+'</p>':''
 let inc=FR.i.length?'<h4>好友邀請 <small>'+FR.i.length+'</small></h4><div class="fr-list">'+FR.i.map(p=>'<div class="fr-row req"><span class="fr-dot"></span><div class="fr-n"><b>'+esc(p.n)+'</b><small>想加你為好友</small></div><button class="cta sm" data-fr="accept" data-fid="'+esc(p.id)+'">接受</button><button class="ghost sm" data-fr="decline" data-fid="'+esc(p.id)+'">拒絕</button></div>').join('')+'</div>':''
 let fl='<h4>好友 <small>'+on+' / '+FR.f.length+' 在線</small></h4>'+(FR.f.length?'<div class="fr-list">'+FR.f.map(p=>'<div class="fr-row'+(p.on?' on':'')+'"><span class="fr-dot"></span><div class="fr-n"><b>'+esc(p.n)+'</b><small>'+(p.on?'Lv.'+p.lv+(p.job?'・'+esc(p.job):''):'離線')+'</small></div><div class="fr-w">'+(p.on?'📍 '+esc(p.w||'不明'):'')+'</div>'+(p.on?'<button class="ghost sm" data-fr="wsp" data-fid="'+esc(p.id)+'" data-fname="'+esc(p.n)+'">💬 密語</button><button class="ghost sm" data-fr="info" data-fid="'+esc(p.id)+'">👤 資訊</button>':'')+'<button class="ghost sm'+(FR.rmArm===p.id?' arm':'')+'" data-fr="remove" data-fid="'+esc(p.id)+'">'+(FR.rmArm===p.id?'確定刪除？':'刪除')+'</button></div>').join('')+'</div>':'<p class="fr-empty">還沒有好友。在上面輸入名字，或在主城點其他玩家按「加好友」。</p>')
 let out=FR.o.length?'<h4>已送出的邀請</h4><div class="fr-list">'+FR.o.map(p=>'<div class="fr-row"><span class="fr-dot"></span><div class="fr-n"><b>'+esc(p.n)+'</b><small>等待對方接受</small></div><button class="ghost sm" data-fr="cancel" data-fid="'+esc(p.id)+'">收回</button></div>').join('')+'</div>':''
 return win('好友','雙方都同意才會成為好友，好友看得到彼此在哪裡',FR_CSS+'<div class="fr">'+add+msg+inc+fl+out+'</div>')}
const FR_CSS='<style>.fr{display:flex;flex-direction:column;gap:8px}.fr-add{display:flex;gap:8px}.fr-add input{flex:1;min-width:0;font:700 15px inherit;padding:8px 12px;border:2px solid #e6cfae;border-radius:12px;background:#fff}.fr-msg{margin:0;padding:6px 10px;border-radius:10px;background:#fff3d6;color:#8a5a1a;font-weight:800;font-size:13px}.fr h4{margin:6px 0 0}.fr h4 small{opacity:.6;font-weight:700}.fr-list{display:flex;flex-direction:column;gap:6px}.fr-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:#fffdf8;border:2px solid #f1e1c9}.fr-row.req{background:#fff0f5;border-color:#f6c6d8}.fr-dot{flex:none;width:11px;height:11px;border-radius:50%;background:#c8bcb0}.fr-row.on .fr-dot{background:#3ac85a;box-shadow:0 0 0 3px #3ac85a33}.fr-n{display:flex;flex-direction:column;min-width:0;flex:1}.fr-n b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fr-n small{opacity:.7;font-size:12px}.fr-w{font-size:13px;font-weight:800;color:#3a6a9a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45%}.fr-row .sm{flex:none;padding:4px 9px!important;font-size:12px!important}.fr-row .arm{background:#ffe6e6!important;color:#b02a3a!important;border-color:#e0485a!important}.fr-empty{opacity:.7;margin:4px 0}@media (max-width:520px){.fr-row{flex-wrap:wrap}.fr-w{order:3;max-width:none;width:100%;padding-left:21px}}</style>'
{const _ph=panelHTML;panelHTML=function(){return panel==='friend'?frHTML():_ph()}}
{const _rc=rpgClick;rpgClick=function(b){let d=b.dataset||{}
 if(d.fr){let op=d.fr,id=d.fid||''
  if(op==='add'){let t=(FR.inp||'').trim();if(!id&&!t){FR.msg='請輸入角色名字';display();return true}frCall('add',id?{id,target:d.fname||''}:{target:t});if(!id)FR.inp='';FR.msg='處理中…';if(panel==='friend')display();return true}
  if(op==='wsp'){openPanel('');typeof chatWhisper==='function'&&chatWhisper(id,d.fname||'');return true}
  if(op==='info'){frInfo(id);return true}
  if(op==='remove'&&FR.rmArm!==id){FR.rmArm=id;display();return true}
  FR.rmArm=null;frCall(op,{id});return true}
 return _rc(b)}}
async function frInfo(id){FR.msg='讀取中…';FR.mt=Date.now();display()
 try{let r=await fetch('/mp/friend',{method:'POST',body:JSON.stringify({tok:BS.token,cid:String(BS.char),name:BS.charName||BS.user||'貓咪',w:frWhere(),lv:level,op:'info',id})});let j=await r.json()
  if(j.error||!j.info){FR.msg=j.error||'讀不到資料';FR.mt=Date.now();display();return}
  PEER.via='friend';PEER.who={id:String(id),nm:j.info.nm,lv:j.info.lv};PEER.info=j.info;PEER.msg='';openPanel('peer')}
 catch(e){FR.msg='連線失敗';FR.mt=Date.now();display()}}
