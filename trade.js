// 面對面交易（RO 式）：點玩家 →「交易」→ 對方同意 → 雙方放物品和金幣 → 兩人都「鎖定」→ 兩人都「確認」→ 成交
// 談的過程走主城連線的私訊（伺服器只轉送）；真正成交由 Supabase 的 bs_trade_commit 一次完成：
// 伺服器檢查物品真的在背包、金幣夠，再同時改雙方的存檔，物品數值以伺服器存檔為準，防止複製或改數值
window.TRV=window.TRV||0
let TRADE=null
const TR_MAX=8
const trUid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^Math.random()*16>>c/4).toString(16))
const trSend=b=>{if(TRADE)peerSend(TRADE.w.id,{...b,tid:TRADE.id})}
// 給對方看的物品摘要（成交時伺服器用自己存的資料，這裡只是顯示）
const trBrief=it=>({id:it.id,name:String(it.name||'').slice(0,24),r:it.r|0,slot:it.slot,ilvl:it.ilvl|0,up:it.up|0,cs:it.cs,anc:it.anc?1:0,mods:Object.fromEntries(Object.entries(it.mods||{}).slice(0,6))})
function trNew(w,id,via){TRADE={id,w,via,mine:{ids:[],coin:0},his:{items:[],coin:0},lockMe:0,lockHim:0,okMe:0,okHim:0,busy:0,msg:'',done:null}}
function trStart(w){if(PEER.via!=='hub'){say3d('要在主城才能交易');return}if(TRADE){openPanel('trade');return}
 trNew(w,trUid(),'hub');TRADE.wait=1;TRADE.msg='等待 '+(w.nm||'對方')+' 回應…';trSend({k:'tr?'});openPanel('trade')}
function trOffer(){if(!TRADE)return;TRADE.lockMe=TRADE.lockHim=TRADE.okMe=TRADE.okHim=0
 let items=TRADE.mine.ids.map(id=>bag.find(i=>i.id===id)).filter(Boolean).map(trBrief);trSend({k:'tro',items,coin:TRADE.mine.coin})}
function trClose(msg,silent){if(TRADE&&!silent&&!TRADE.done)trSend({k:'trx'});let t=TRADE;TRADE=null;if(msg)say3d(msg);if(typeof panel!=='undefined'&&panel==='trade')openPanel('')}
// 收到對方的交易訊息
{const _p=window.peerPm;window.peerPm=(d,via)=>{let b=d.b||{},from=String(d.from)
 if(!b.k||!/^tr/.test(b.k))return _p(d,via)
 if(b.k==='tr?'){if(TRADE||(typeof exFrame!=='undefined'&&exFrame)){peerSend(from,{k:'trno',tid:b.tid,why:'busy'});return}trAsk({id:from,nm:d.nm||'玩家'},b.tid,via);return}
 if(!TRADE||TRADE.id!==b.tid||TRADE.w.id!==from)return
 if(b.k==='trno'){trClose(b.why==='busy'?'對方正在忙，等一下再試':'對方婉拒了交易',true);return}
 if(b.k==='trok'){TRADE.wait=0;TRADE.msg='';sfx('ok');if(panel==='trade')display();else openPanel('trade');return}
 if(b.k==='trx'){if(!TRADE.busy)trClose('對方取消了交易',true);return}
 if(b.k==='tro'){let L=Array.isArray(b.items)?b.items.slice(0,TR_MAX):[];TRADE.his={items:L,coin:Math.max(0,Math.floor(+b.coin||0))};TRADE.lockMe=TRADE.lockHim=TRADE.okMe=TRADE.okHim=0}
 if(b.k==='trl')TRADE.lockHim=1
 if(b.k==='trc'){TRADE.okHim=1;trMaybeCommit()}
 if(panel==='trade')display()}}
function trAsk(w,tid,via){document.querySelectorAll('.pmenu').forEach(e=>e.remove());let d=document.createElement('div');d.className='pmenu'
 d.innerHTML='<div class="pm-box"><b>🤝 '+esc(w.nm)+' 想跟你交易</b><button data-pm="ok">接受</button><button class="pm-x" data-pm="no">婉拒</button></div>'
 let t=setTimeout(()=>{d.remove();peerSend(w.id,{k:'trno',tid})},20000)
 d.onclick=e=>{let b=e.target.closest('[data-pm]');if(!b)return;clearTimeout(t);d.remove()
  if(b.dataset.pm==='ok'){if(TRADE){peerSend(w.id,{k:'trno',tid,why:'busy'});return}PEER.via=via;trNew(w,tid,via);peerSend(w.id,{k:'trok',tid});openPanel('trade')}else peerSend(w.id,{k:'trno',tid})}
 document.body.append(d)}
// 兩人都確認 → 存檔 → 呼叫伺服器成交
async function trMaybeCommit(){let T=TRADE;if(!T||!T.okMe||!T.okHim||T.busy)return;T.busy=1;T.msg='交易中…請不要關閉遊戲';display()
 let give={ids:[...T.mine.ids].sort(),coin:T.mine.coin},get={ids:T.his.items.map(i=>i.id).sort(),coin:T.his.coin}
 try{
  if(BS.offline||!BS.token)throw new Error('離線模式不能交易')
  save();cloudDirty=true;await cloudFlush(true)
  let r=await rpc('bs_trade_commit',{p_token:BS.token,p_trade:T.id,p_char:BS.char,p_other:T.w.id,p_give:give,p_get:get})
  for(let k=0;r&&r.wait&&k<40&&TRADE===T;k++){await new Promise(z=>setTimeout(z,1000));r=await rpc('bs_trade_status',{p_token:BS.token,p_trade:T.id,p_char:BS.char})}
  if(!r||r.wait)throw new Error('對方沒有完成確認，交易取消')
  if(r.error)throw new Error(r.error)
  trApply(r,give,get.coin)
  T.done=1;TRADE=null;openPanel('');say3d('交易完成！');sfx('level')}
 catch(e){try{await rpc('bs_trade_cancel',{p_token:BS.token,p_trade:T.id,p_char:BS.char})}catch{}
  if(TRADE===T){T.busy=0;T.okMe=T.okHim=T.lockMe=T.lockHim=0;T.msg='❗ '+e.message;display()}}}
// 套用伺服器的結果：拿掉給出去的、放進拿到的，金幣照差額加減
function trApply(r,give,getCoin){let ids=new Set(give.ids);bag=bag.filter(i=>!ids.has(i.id));for(const it of r.got||[])bag.push(it)
 coins=Math.max(0,coins-give.coin+getCoin)
 window.TRV=+r.trev||Date.now();if(typeof invSel!=='undefined')invSel=null;save();cloudDirty=true;cloudFlush(true)}
// 交易視窗
function tradeHTML(){let T=TRADE;if(!T)return win('交易','','<p class=note>目前沒有交易。</p>','')
 let rc=['#7a6a58','#2a78d0','#a88400','#d8640a','#94602a','#2aa860']
 let card=(it,on,attr)=>'<button class="trit'+(on?' on':'')+'" '+attr+' style="--rc:'+(rc[it.r]||'#7a6a58')+'"><img src="'+Cat.icon(it.slot,typeof setOf==='function'&&it.cs==null?setOf(it):null,typeof wkNow==='function'?wkNow():'')+'" alt=""><span><b>'+esc(it.name)+(it.up?' +'+it.up:'')+'</b><small>Lv.'+it.ilvl+(it.anc?'・遠古':'')+(it.cs!=null&&typeof CSETS!=='undefined'&&CSETS[it.cs]?'・'+CSETS[it.cs][0]:'')+'</small></span></button>'
 if(T.wait)return win('交易',esc(T.w.nm),'<p class=note>'+esc(T.msg)+'</p>','<button class="ghost" data-trx>取消</button>')
 let mine=T.mine.ids.map(id=>bag.find(i=>i.id===id)).filter(Boolean)
 let lock=T.lockMe&&T.lockHim,st=T.busy?'交易中…':T.okMe?'已確認，等對方確認':lock?'雙方都鎖定了，按「確認交易」':T.lockMe?'已鎖定，等對方鎖定':T.lockHim?'對方已鎖定':'放好物品和金幣後按「鎖定」'
 let colA='<div class="trcol"><h4>我給 <small>'+mine.length+' / '+TR_MAX+'</small>'+(T.lockMe?'<i>🔒 已鎖定</i>':'')+'</h4><div class="trlist">'+(mine.length?mine.map(it=>card(trBrief(it),1,'data-trrm="'+it.id+'"'+(T.lockMe?' disabled':''))).join(''):'<p class=note>點下面背包裡的裝備放上來</p>')+'</div><label class="trcoin">金幣 <input id="trcoin" type="number" min="0" max="'+coins+'" value="'+T.mine.coin+'" '+(T.lockMe?'disabled':'')+'><small>持有 '+coins.toLocaleString()+'</small></label></div>'
 let colB='<div class="trcol"><h4>'+esc(T.w.nm)+' 給 <small>'+T.his.items.length+' 件</small>'+(T.lockHim?'<i>🔒 已鎖定</i>':'')+'</h4><div class="trlist">'+(T.his.items.length?T.his.items.map(it=>card(it,0,'disabled')).join(''):'<p class=note>對方還沒放東西</p>')+'</div><div class="trcoin">金幣 <b>'+T.his.coin.toLocaleString()+'</b></div></div>'
 let pick=T.lockMe?'':'<h4 class="trh">背包 <small>點一下放上去（身上穿的裝備不能交易）</small></h4><div class="trbag">'+bag.filter(i=>i&&i.slot&&!T.mine.ids.includes(i.id)).map(it=>card(trBrief(it),0,'data-tradd="'+it.id+'"')).join('')+'</div>'
 let body=TR_CSS+'<div class="trw"><div class="trtop">'+colA+'<div class="trmid">⇄</div>'+colB+'</div><p class="trst">'+esc(T.msg||st)+'</p>'+pick+'</div>'
 let foot='<button class="ghost" data-trx '+(T.busy?'disabled':'')+'>取消交易</button>'+(lock?'<button class="cta" data-trok '+(T.okMe||T.busy?'disabled':'')+'>'+(T.okMe?'已確認':'確認交易')+'</button>':'<button class="cta" data-trlock '+(T.lockMe?'disabled':'')+'>'+(T.lockMe?'已鎖定':'🔒 鎖定')+'</button>')
 return win('交易','和 '+esc(T.w.nm),body,foot)}
addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-tradd],[data-trrm],[data-trlock],[data-trok],[data-trx]');if(!b||!TRADE)return;e.preventDefault();e.stopPropagation();let d=b.dataset,T=TRADE
 if(d.trx!=null){if(!T.busy)trClose('交易已取消');return}
 if(T.busy)return
 if(d.tradd){if(T.lockMe)return;if(T.mine.ids.length>=TR_MAX){T.msg='一次最多放 '+TR_MAX+' 件';display();return}ensureIds&&ensureIds();let it=bag.find(i=>i.id===d.tradd);if(it){T.mine.ids.push(it.id);T.msg='';trOffer()}display();return}
 if(d.trrm){if(T.lockMe)return;T.mine.ids=T.mine.ids.filter(i=>i!==d.trrm);T.msg='';trOffer();display();return}
 if(d.trlock!=null){T.lockMe=1;trSend({k:'trl'});display();return}
 if(d.trok!=null){if(!(T.lockMe&&T.lockHim))return;T.okMe=1;trSend({k:'trc'});display();trMaybeCommit();return}},true)
addEventListener('change',e=>{if(e.target&&e.target.id==='trcoin'&&TRADE&&!TRADE.lockMe){let v=Math.max(0,Math.min(coins,Math.floor(+e.target.value||0)));TRADE.mine.coin=v;trOffer();display()}},true)
// 交易時不能動背包：換裝、賣東西會讓清單對不上，所以交易視窗開著時，背包裡的東西被拿走就自動移出
setInterval(()=>{if(!TRADE||TRADE.busy||TRADE.lockMe)return;let n=TRADE.mine.ids.length;TRADE.mine.ids=TRADE.mine.ids.filter(id=>bag.some(i=>i.id===id));if(TRADE.mine.ids.length!==n){trOffer();if(panel==='trade')display()}},1000)
// 面板
{const _h=panelHTML;panelHTML=function(){return panel==='trade'?tradeHTML():_h()}}
// 關掉交易視窗 = 取消
{const _o=openPanel;openPanel=function(n){if(TRADE&&!TRADE.busy&&panel==='trade'&&n!=='trade')trClose('交易已取消');return _o(n)}}
const TR_CSS='<style>.trw{display:flex;flex-direction:column;gap:8px}.trtop{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:stretch}.trmid{align-self:center;font-size:22px;font-weight:900;color:#c8a07a}.trcol{display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:12px;background:#fff6e6;border:2px solid #e8cfae;min-width:0}.trcol h4{margin:0;display:flex;gap:6px;align-items:center}.trcol h4 i{font-style:normal;font-size:.8em;color:#2a8a4a;margin-left:auto}.trlist,.trbag{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}.trbag{max-height:34vh;overflow:auto}.trit{display:flex;gap:6px;align-items:center;text-align:left;padding:5px 7px;border:2px solid var(--rc);border-radius:10px;background:#fff;font:inherit;cursor:pointer;min-width:0}.trit img{width:34px;height:34px;flex:none}.trit b{display:block;color:var(--rc);font-size:.88em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.trit small{font-size:.75em;opacity:.75}.trit span{min-width:0}.trit.on{background:#fff1de}.trcoin{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-weight:800}.trcoin input{width:9em;font:inherit;padding:3px 6px;border-radius:8px;border:2px solid #e8cfae}.trst{margin:0;text-align:center;font-weight:800;color:#8a5a3a}.trh{margin:4px 0 0}body.vport .trtop{grid-template-columns:1fr}body.vport .trmid{justify-self:center;transform:rotate(90deg)}body.vport .trlist,body.vport .trbag{grid-template-columns:1fr 1fr}</style>'
