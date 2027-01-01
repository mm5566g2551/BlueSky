// 貓咪商城 v2：左邊試衣間（360 度轉、可以同時試穿好幾件），右邊精緻商品卡
// 金流之後接在 cashPay()，現在只顯示「即將開放」
let cashFit={}            // 試穿中的外觀：部位 → 商品 id
const CASH_ICON={'推薦':'⭐','頭飾':'🎩','背飾':'🧣','染色':'🎨','武器外觀':'🗡️','特效':'✨','寵物':'🐱','坐騎':'🦄','名牌':'🏷️','便利道具':'🎒','扭蛋':'🎰','我的物品':'📦','儲值':'💎'}
const CASH_TINT={'頭飾':['#fff1d6','#ffd89a'],'背飾':['#e8f0ff','#b8ccff'],'染色':['#ffe8f2','#ffb8d4'],'武器外觀':['#eef2f6','#c8d2de'],'特效':['#f3e8ff','#d4b8ff'],'寵物':['#fff0e0','#ffcfa0'],'坐騎':['#e6fbf4','#a8ead4'],'名牌':['#fffbe0','#ffe680'],'便利道具':['#eaf7ff','#b0dcff'],'扭蛋':['#ffe8f6','#ffb0e0']}
// 儲值方案（之後接金流；價格可以再改）
const CASH_PACKS=[{id:'p100',pts:100,price:30,tag:''},{id:'p350',pts:350,price:90,tag:'多送 10%'},{id:'p800',pts:800,price:190,tag:'人氣'},{id:'p2000',pts:2000,price:450,tag:'最划算'}]
function cashPay(id){/* 之後在這裡接金流：成功後 cash.pts+=pack.pts;save() */return '儲值即將開放，敬請期待！'}
const CASH_FIT_SLOTS=['hat','cape','dye','wskin','pet','mount','aura','tag']
cashLook=function(){let on={...cash.on};if(modal&&panel==='cash')for(const s in cashFit)on[s]=cashFit[s]
 let o={};if(on.hat)o.cosHat=on.hat;if(on.cape)o.cosCape=on.cape;if(on.wskin)o.wskin=on.wskin;if(on.dye){let d=cashItem(on.dye);if(d&&d.dye){o.cloth=d.dye[0];o.scarf=d.dye[1]}}if(on.pet||on.mount||on.aura||on.tag)o.cos={pet:modal&&panel==='cash'&&cashFit.pet?on.pet:petVisual(on.pet),mount:on.mount,aura:on.aura,tag:on.tag};return o}
const cashCart=()=>Object.values(cashFit).map(cashItem).filter(p=>p&&!cash.owned.includes(p.id)&&!p.gacha)
function cashCard(p,sel){let own=p.slot?cash.owned.includes(p.id):false,wear=p.slot&&cash.on[p.slot]===p.id,fit=p.slot&&cashFit[p.slot]===p.id,T=CASH_TINT[p.cat]||['#fff8ec','#ffe0b8']
 let badge=wear?'<em class="b-wear">穿戴中</em>':fit?'<em class="b-fit">試穿中</em>':own?'<em class="b-own">已擁有</em>':p.gacha?'<em class="b-gacha">扭蛋限定</em>':p.price>=600?'<em class="b-hot">精選</em>':''
 let price=own||wear?'<span class="cp own">✓ 已擁有</span>':p.use&&cash.items[p.id]?'<span class="cp">持有 '+cash.items[p.id]+'</span>':p.gacha?'<span class="cp">🎰 扭蛋</span>':'<span class="cp">🐾 '+p.price+'</span>'
 return '<button class="c2card'+(sel?' on':'')+(fit?' fit':'')+'" data-cash-select="'+p.id+'" style="--t1:'+T[0]+';--t2:'+T[1]+'">'+badge+'<span class="c2art"><i>'+p.icon+'</i></span><b>'+esc(p.name)+'</b><small>'+(p.slot?CASH_SLOTS[p.slot]:p.cat)+'</small>'+price+'</button>'}
function petPanel(item,confirm=cashConfirm){let own=petGet(item.id),p=own||petBase(item.id);if(!p)return '';let t=PET_TIERS[p.tier],active=cash.on.pet===item.id,locks=p.lines.filter(q=>q.lock).length,cost=petCost(p),tag=(k)=>'pet:'+k+':'+item.id,btn=(kind,txt,disabled=false)=>'<button class="'+(kind==='upgrade'?'cta':'ghost')+'" data-pet-act="'+kind+'" '+(disabled?'disabled':'')+'>'+(confirm===tag(kind)?'確認 '+txt:txt)+'</button>'
 let lines=p.lines.map((q,i)=>'<div class="petline"><span>'+PET_AFFIX[q.k]+'</span><b>+'+q.v+'%</b><small>上限 '+t.cap+'%</small>'+(own?'<button class="petlock'+(q.lock?' locked':'')+'" data-pet-lock="'+i+'" '+(!q.lock&&locks>=Math.min(2,t.slots-1)?'disabled':'')+' aria-label="'+(q.lock?'取消鎖定':'鎖定')+'">'+(q.lock?'已鎖定':'鎖定')+'</button>':'')+'</div>').join('')
 let skins=own?cash.owned.filter(id=>PET_PROFILES[id]).map(id=>'<option value="'+id+'" '+(p.skin===id?'selected':'')+'>'+esc(cashItem(id).name)+'</option>').join(''):''
 return '<section class="petpanel" style="--petgrade:'+t.c+'"><div class="petpanelhead"><div><b>'+esc(item.name)+'</b><span class="petgrade">'+t.n+'</span><small>'+(active?'能力生效中':own?'已擁有・出戰後生效':'購買後取得下列初始能力')+'</small></div><div class="petmat">培養晶石 <strong>'+cash.petDust.toLocaleString()+'</strong></div></div><div class="petlines">'+lines+'</div><div class="petpanelnote">詞綴 '+p.lines.length+'/'+t.slots+'・洗鍊數值 '+t.min+'–'+t.cap+'%，野外裝備掉落率為相對增幅；遠征為額外裝備機率。一次只生效一隻寵物。</div>'+(own?'<div class="petbuttons">'+btn('upgrade',p.tier===4?'已達神話':'升階 '+t.up+' 晶石',p.tier===4||cash.petDust<t.up)+btn('reroll','洗鍊 '+cost+' 晶石',cash.petDust<cost)+btn('material','20 晶石／80 貓掌點',cash.pts<80)+'</div><div class="petskin"><label for="petskin-sel">寵物造型</label><select id="petskin-sel">'+skins+'</select><button class="ghost" data-pet-act="skin">套用外觀</button></div><details class="petexplain"><summary>洗鍊與晶石取得說明</summary><p>未鎖詞綴自可用種類等機率抽取、數值在階級範圍內等機率產生，不重複。最多鎖定兩條，每條鎖定增加 10 晶石消耗。升階保留原詞綴，提升數值並依階級新增欄位。</p><p>符合等級的 12 隻野怪＝1 晶石、菁英＝2、首領＝8；遠征成功＝6–12。也可用遊戲貓掌點購買晶石。</p><p>可出現：'+Object.values(PET_AFFIX).join('、')+'。</p></details>':'<div class="petpanelnote">可免費培養低階寵物至神話；高階直接取得更多詞綴。晶石可透過狩獵與遠征獲得。</div>')+'</section>'}
cashHTML=function(){
 const item=cashItem(cashSelected)||CASH_ITEMS[0],shop=CASH_ITEMS.filter(p=>!p.gacha&&!p.ex)
 const cats=[...CASH_CATS.filter(c=>c!=='我的物品'),'我的物品','儲值']
 let list=cashCat==='推薦'?['halo','cloudcape','kitten','cloudmount','stardust','dye_pink','xp2','catpack','crown','starcape'].map(cashItem).filter(Boolean):cashCat==='我的物品'?CASH_ITEMS.filter(cashOwns):cashCat==='扭蛋'?CASH_ITEMS.filter(p=>p.gacha):shop.filter(p=>p.cat===cashCat)
 let grid=cashCat==='扭蛋'?cashGachaHTML():cashCat==='儲值'?'<div class="c2packs">'+CASH_PACKS.map(k=>'<div class="c2pack">'+(k.tag?'<em>'+k.tag+'</em>':'')+'<span class="c2art"><i>💎</i></span><b>🐾 '+k.pts.toLocaleString()+'</b><small>貓掌點・帳號共用</small><button class="cta" data-cash-pay="'+k.id+'">NT$ '+k.price+'</button></div>').join('')+'</div><p class="c2hint">儲值功能準備中，開放後就能在這裡購買貓掌點。貓掌點也可以每天在遊戲裡賺。</p>':list.length?'<div class="c2grid">'+list.map(p=>cashCard(p,p.id===item.id)).join('')+'</div>':'<p class="cash-empty">'+(cashCat==='我的物品'?'還沒有買任何東西，先逛逛吧！':'這一區還沒有商品。')+'</p>'
 // 商品說明與按鈕
 let act='',own=item.slot&&cash.owned.includes(item.id),wear=item.slot&&cash.on[item.slot]===item.id,canFit=item.slot&&CASH_FIT_SLOTS.includes(item.slot)
 if(item.slot)act=(canFit?'<button class="ghost" data-cash-fit>'+(cashFit[item.slot]===item.id?'脫下試穿':'👗 試穿')+'</button>':'')+(own?(wear?'<button class="ghost" data-cash-off>卸下</button>':'<button class="cta" data-cash-on>穿上</button>'):item.gacha?'<button class="ghost" disabled>只能從扭蛋獲得</button>':'<button class="cta" data-cash-buy '+(cash.pts<item.price?'disabled':'')+'>'+(cashConfirm===true?'確認購買':'購買 🐾 '+item.price)+'</button>')
 else{let lim=item.id==='catpack'&&cash.bagLv>=4;act=(item.use&&cash.items[item.id]&&!item.pas?'<button class="ghost" data-cash-use>使用（持有 '+cash.items[item.id]+'）</button>':'')+(item.gacha?'':'<button class="cta" data-cash-buy '+(cash.pts<item.price||lim?'disabled':'')+'>'+(lim?'已經買滿了':cashConfirm?'確認購買':'購買 🐾 '+item.price)+'</button>')}
 let wfit=item.slot==='wskin'?wskinFitTxt(item):'';
 let extra=item.id==='catpack'?'目前背包 '+BAG_MAX+' 格（已買 '+cash.bagLv+' / 4 次）':item.pas?'身上有 '+(cash.items[item.id]||0)+' '+(item.id==='protect'?'張':'個'):item.use&&cash.buffs[item.id]>0?'效果剩 '+Math.ceil(cash.buffs[item.id]/60)+' 分鐘':item.slot?'部位：'+CASH_SLOTS[item.slot]+'　・可以試穿'+wfit:''
 if(item.slot==='pet'&&item.price===0&&!own)act=act.replace('購買 🐾 0','免費領取');let detail=cashCat==='扭蛋'||cashCat==='儲值'?'':'<div class="c2detail"><span class="c2art big"><i>'+item.icon+'</i></span><div class="c2dt"><b>'+esc(item.name)+'</b><small>'+extra+'</small><p>'+esc(item.desc)+'</p></div><div class="c2act">'+act+'</div></div>'
 // 試衣間
 let cart=cashCart(),total=cart.reduce((n,p)=>n+p.price,0)
 let slots=CASH_FIT_SLOTS.map(s=>{let id=cashFit[s]||cash.on[s],p=id&&cashItem(id),f=!!cashFit[s];return '<div class="c2slot'+(f?' fit':'')+'"><small>'+CASH_SLOTS[s]+'</small><b>'+(p?p.icon+' '+esc(p.name):'—')+'</b>'+(f?'<button data-cash-unfit="'+s+'" aria-label="脫下">✕</button>':'')+'</div>'}).join('')
 let room='<section class="c2room"><div class="c2rh"><b>👗 試衣間</b><small>點商品就能直接試穿，可以同時試好幾件</small></div><div class="stage c2stage"><img class=pt src="'+(R3?portraitURL():'')+'" alt="角色預覽"><small class=rothint>⟲ 拖曳 360° 旋轉</small></div><div class="c2slots">'+slots+'</div>'
  +(Object.keys(cashFit).length?'<div class="c2cart">'+(cart.length?'<span>試穿中有 <b>'+cart.length+'</b> 件還沒買　合計 🐾 <b>'+total+'</b></span><button class="cta" data-cash-buyall '+(cash.pts<total?'disabled':'')+'>'+(cashConfirm==='all'?'確認全部購買':'全部買下')+'</button>':'<span>試穿的都已經擁有了</span>')+'<button class="ghost" data-cash-clearfit>全部脫下</button></div>':'')+'</section>'
 let left=CASH_EARN.dayCap-(cash.day===cashToday()?cash.dayEarn:0)
 let head='<div class="c2head"><div class="c2bal"><span>🐾</span><b>'+cash.pts.toLocaleString()+'</b><small>貓掌點・帳號共用</small></div><button class="c2top" data-cash-cat="儲值">💎 儲值</button><small class="c2earn">每天在遊戲裡也能賺（今天還能賺 '+left+'）</small></div>'
 let tabs='<nav class="c2tabs">'+cats.map(c=>'<button class="'+(cashCat===c?'on':'')+'" data-cash-cat="'+c+'"><i>'+(CASH_ICON[c]||'•')+'</i>'+c+'</button>').join('')+'</nav>'
 let body='<div class="c2">'+room+'<section class="c2main">'+head+tabs+'<div class="c2scroll">'+(item.slot==='pet'&&PET_PROFILES[item.id]&&(cashCat==='寵物'||cashCat==='我的物品'||cashCat==='推薦')?petPanel(item):'')+grid+'</div>'+detail+(cashMessage?'<p class="c2msg" role="status">'+esc(cashMessage)+'</p>':'')+'</section></div>'
 return win('貓咪商城','',body,'')}
{const _ck=cashClick;cashClick=function(b){const d=b.dataset
 if((d.petLock!=null||d.petAct)&&panel==='bag')return bagPetClick(b)
 if(d.petLock!=null){cashConfirm=false;cashMessage=petAction(cashSelected,'lock',d.petLock);display();return true}
 if(d.petAct){let id=cashSelected,k=d.petAct,p=petGet(id);if(!p)return true;if(k==='skin'){cashConfirm=false;cashMessage=petAction(id,k,document.querySelector('#petskin-sel')?.value);delete cashFit.pet;display();return true}if(!['reroll','upgrade','material'].includes(k))return true;let token='pet:'+k+':'+id;if(cashConfirm!==token){cashConfirm=token;cashMessage='請再確認一次操作與消耗。';display();return true}cashConfirm=false;cashMessage=petAction(id,k);display();return true}
 if(d.cashBuy!=null&&typeof cashConfirm==='string'&&cashConfirm.startsWith('pet:'))cashConfirm=false
 if(d.cashCat){cashCat=d.cashCat;cashConfirm=false;cashMessage='';if(cashCat!=='儲值'&&cashCat!=='扭蛋'){let L=cashCat==='推薦'?null:CASH_ITEMS.filter(p=>cashCat==='我的物品'?cashOwns(p):p.cat===cashCat&&!p.gacha&&!p.ex);if(L&&L.length&&!L.some(p=>p.id===cashSelected))cashSelected=L[0].id}display();return true}
 if(d.cashSelect){let p=cashItem(d.cashSelect);if(p){cashSelected=p.id;if(p.slot&&CASH_FIT_SLOTS.includes(p.slot)&&cash.on[p.slot]!==p.id)cashFit[p.slot]=p.id;else if(['cape','pet','aura'].includes(p.slot))delete cashFit[p.slot]}cashConfirm=false;cashMessage='';display();return true}
 if(d.cashFit!=null){let p=cashItem(cashSelected);if(p&&p.slot){if(cashFit[p.slot]===p.id)delete cashFit[p.slot];else cashFit[p.slot]=p.id}display();return true}
 if(d.cashUnfit){delete cashFit[d.cashUnfit];display();return true}
 if(d.cashClearfit!=null){cashFit={};cashConfirm=false;display();return true}
 if(d.cashBuyall!=null){let L=cashCart(),t=L.reduce((n,p)=>n+p.price,0);if(!L.length)return true
  if(cashConfirm!=='all'){cashConfirm='all';cashMessage='再按一次「確認全部購買」會用掉 🐾 '+t+'，買 '+L.length+' 件。';display();return true}
  cashConfirm=false;if(cash.pts<t){cashMessage='貓掌點不夠。';display();return true}
  for(const p of L){cash.pts-=p.price;cash.owned.push(p.id);cash.on[p.slot]=p.id;if(p.slot==='pet')petGet(p.id)}cashFit={};save();cashMessage='買好了，已經幫你穿上 '+L.length+' 件！';display();return true}
 if(d.cashPay){cashMessage=cashPay(d.cashPay);display();return true}
 if(d.cashBuy!=null&&cashConfirm==='all')cashConfirm=false
 if(d.cashBuy!=null){let p=cashItem(cashSelected);if(p&&p.slot&&cashConfirm===true){let r=_ck(b);if(cash.owned.includes(p.id))delete cashFit[p.slot];return r}}
 if(d.cashOn!=null){let p=cashItem(cashSelected);if(p&&p.slot)delete cashFit[p.slot]}
 if(d.cashOff!=null&&['cape','pet','aura'].includes(cashItem(cashSelected)?.slot))delete cashFit[cashItem(cashSelected).slot]
 return _ck(b)}}
// 關掉商城時，試穿的外觀自動脫掉（不會影響身上的）
{const _op=openPanel;openPanel=function(n){if(n!=='cash'&&panel==='cash')cashFit={};return _op(n)}}
document.head.insertAdjacentHTML('beforeend',`<style>
.c2{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,2fr);gap:calc(1*var(--u));min-height:0;height:100%}
.c2room{display:flex;flex-direction:column;gap:calc(.6*var(--u));padding:calc(.9*var(--u));background:linear-gradient(180deg,#fff8ec,#ffeedd);border:calc(.18*var(--u)) solid #ecc9a4;border-radius:calc(1.6*var(--u));min-height:0}
.c2rh b{font-size:calc(1.25*var(--u))}.c2rh small{display:block;color:#8a6656;font-size:calc(.88*var(--u))}
.c2stage{position:relative;flex:1;min-height:calc(18*var(--u));border-radius:calc(1.4*var(--u));overflow:hidden;background:radial-gradient(ellipse 55% 10% at 50% 88%,#e8c8a8 0 60%,transparent 62%),radial-gradient(circle at 50% 40%,#fff 0 25%,#ffe9cf 65%,#ffd8b0);border:calc(.16*var(--u)) solid #e8c8a6;touch-action:none;cursor:grab}
.c2stage .pt{position:absolute;left:50%;bottom:4%;height:92%;translate:-50% 0;pointer-events:none}
.c2stage .rothint{position:absolute;left:50%;top:6px;translate:-50% 0;font-size:calc(.85*var(--u));color:#a07a5e;background:#fff8;border-radius:9em;padding:.1em .7em;white-space:nowrap}
.c2slots{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:calc(.35*var(--u))}
.c2slot{position:relative;padding:calc(.35*var(--u)) calc(.6*var(--u));background:#fff;border:calc(.14*var(--u)) solid #ecd6be;border-radius:calc(.9*var(--u));min-width:0}
.c2slot.fit{border-color:#3ac0a0;background:#effcf7}.c2slot small{display:block;color:#a07a5e;font-size:calc(.8*var(--u))}.c2slot b{display:block;font-size:calc(.85*var(--u));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c2slot button{position:absolute;right:4px;top:4px;width:1.6em;height:1.6em;border-radius:50%;border:0;background:#ffd8d8;color:#a03030;font-size:calc(.75*var(--u));padding:0}
.c2cart{display:flex;flex-wrap:wrap;align-items:center;gap:calc(.5*var(--u));padding:calc(.6*var(--u));background:#fff;border:calc(.16*var(--u)) dashed #f0a860;border-radius:calc(1*var(--u));font-size:calc(.95*var(--u))}.c2cart span{flex:1 1 100%}
.c2main{display:flex;flex-direction:column;gap:calc(.6*var(--u));min-height:0}
.c2head{display:flex;align-items:center;gap:calc(.8*var(--u));flex-wrap:wrap}
.c2bal{display:flex;align-items:baseline;gap:.35em;padding:calc(.35*var(--u)) calc(1*var(--u));background:linear-gradient(#fff6d8,#ffe7a8);border:calc(.16*var(--u)) solid #d8a030;border-radius:9em;color:#7a4a10}.c2bal b{font-size:calc(1.4*var(--u))}.c2bal small{font-size:calc(.85*var(--u))}
.c2top{padding:calc(.45*var(--u)) calc(1.2*var(--u));font:900 calc(1.05*var(--u)) var(--f);color:#fff;background:linear-gradient(135deg,#7a8aff,#c07aff);border:calc(.16*var(--u)) solid #5a4aa0;border-radius:9em;box-shadow:0 calc(.2*var(--u)) 0 #4a3a90}
.c2earn{color:#8a6656;font-size:calc(.85*var(--u))}
.c2tabs{display:flex;gap:calc(.35*var(--u));overflow-x:auto;padding-bottom:calc(.2*var(--u));scrollbar-width:thin}
.c2tabs button{flex:none;display:flex;flex-direction:column;align-items:center;gap:.1em;min-width:calc(4.6*var(--u));padding:calc(.35*var(--u)) calc(.5*var(--u));font:900 calc(.85*var(--u)) var(--f);color:var(--mute);background:#fff;border:calc(.14*var(--u)) solid #ecd6be;border-radius:calc(1*var(--u))}
.c2tabs button i{font-style:normal;font-size:calc(1.3*var(--u))}
.c2tabs button.on{color:#fff;background:linear-gradient(#ffa24a,#f07a2a);border-color:var(--edge)}
.c2scroll{flex:1;min-height:0;overflow-y:auto;padding:calc(.2*var(--u))}
.c2grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(9.5*var(--u)),1fr));gap:calc(.7*var(--u))}
.c2card{position:relative;display:flex;flex-direction:column;align-items:center;gap:calc(.2*var(--u));padding:calc(.8*var(--u)) calc(.5*var(--u)) calc(.6*var(--u));background:linear-gradient(180deg,var(--t1),#fff 70%);border:calc(.16*var(--u)) solid #ecd6be;border-radius:calc(1.3*var(--u));font-family:var(--f);color:var(--ink);transition:transform .12s,box-shadow .12s}
.c2card:hover{transform:translateY(-2px);box-shadow:0 6px 14px #8a564030}
.c2card.on{border-color:var(--or);box-shadow:0 0 0 calc(.16*var(--u)) #f08a3a55}
.c2card.fit{border-color:#3ac0a0}
.c2art{display:grid;place-items:center;width:calc(5.2*var(--u));height:calc(5.2*var(--u));border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff 0 30%,var(--t2,#ffe0b8) 100%);box-shadow:inset 0 -4px 0 #0000000f,0 3px 8px #8a564025}
.c2art i{font-style:normal;font-size:calc(2.8*var(--u));filter:drop-shadow(0 2px 2px #0002)}
.c2art.big{width:calc(6.4*var(--u));height:calc(6.4*var(--u));flex:none}.c2art.big i{font-size:calc(3.4*var(--u))}
.c2card b{font-size:calc(1*var(--u));text-align:center;line-height:1.25}.c2card small{color:#a07a5e;font-size:calc(.8*var(--u))}
.cp{margin-top:calc(.15*var(--u));padding:.05em .8em;border-radius:9em;background:#fff;border:calc(.12*var(--u)) solid #ecc9a4;font-weight:900;font-size:calc(.9*var(--u));color:#7a4a10}.cp.own{color:#2a8a4a;border-color:#a8e0b8;background:#effcf2}
.c2card em{position:absolute;top:calc(.4*var(--u));left:calc(.4*var(--u));font-style:normal;font-size:calc(.72*var(--u));font-weight:900;padding:.1em .55em;border-radius:9em;color:#fff}
.b-wear{background:#3a9ae0}.b-fit{background:#2ab090}.b-own{background:#8ab070}.b-gacha{background:#e06ab0}.b-hot{background:linear-gradient(90deg,#ff7a5a,#ffb03a)}
.c2detail{display:flex;align-items:center;gap:calc(.9*var(--u));padding:calc(.8*var(--u));background:#fff;border:calc(.16*var(--u)) solid #ecc9a4;border-radius:calc(1.3*var(--u))}
.c2dt{flex:1;min-width:0}.c2dt b{font-size:calc(1.25*var(--u))}.c2dt small{display:block;color:#a07a5e;font-size:calc(.88*var(--u))}.c2dt p{margin:.2em 0 0;font-size:calc(.95*var(--u));color:#6a4a3a}
.c2act{display:flex;flex-direction:column;gap:calc(.4*var(--u));min-width:calc(9*var(--u))}
.c2msg{margin:0;text-align:center;font-weight:800;color:#2a6a3a;background:#e4f6e4;border-radius:calc(.8*var(--u));padding:calc(.35*var(--u))}
.c2packs{display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(10*var(--u)),1fr));gap:calc(.8*var(--u))}
.c2pack{position:relative;display:flex;flex-direction:column;align-items:center;gap:calc(.3*var(--u));padding:calc(1*var(--u));background:linear-gradient(180deg,#eef0ff,#fff 70%);border:calc(.16*var(--u)) solid #c8c8f0;border-radius:calc(1.3*var(--u))}
.c2pack em{position:absolute;top:calc(.4*var(--u));right:calc(.4*var(--u));font-style:normal;font-size:calc(.75*var(--u));font-weight:900;color:#fff;background:#ff7a5a;border-radius:9em;padding:.1em .6em}
.c2pack b{font-size:calc(1.3*var(--u))}.c2hint{color:#8a6656;font-size:calc(.9*var(--u));text-align:center}
.c2pack .cta{white-space:nowrap;width:100%}
</style>`)
// ---------- 商品縮圖：不用 emoji，改成真的 3D 圖（穿在自己角色身上）或手繪插圖 ----------
const CTH={},CTQ=[];let ctR=null,ctBusy=false
function ctDraw2D(id){let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d');g.translate(128,128);g.lineJoin='round';g.lineCap='round'
 const sh=(f)=>{g.save();g.shadowColor='#0003';g.shadowBlur=14;g.shadowOffsetY=8;f();g.restore()}
 const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
 const grad=(y0,y1,a,b)=>{let q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q}
 const paw=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y+r*.35,r*.55,r*.45,0,0,7);g.fill();for(const [a,b] of [[-.55,-.25],[-.2,-.6],[.2,-.6],[.55,-.25]]){g.beginPath();g.arc(x+a*r,y+b*r,r*.21,0,7);g.fill()}}
 if(id==='xp2'){sh(()=>{rr(-70,-80,140,160,18);g.fillStyle=grad(-80,80,'#fff4d6','#f0d6a0');g.fill()});g.lineWidth=6;g.strokeStyle='#a8743a';rr(-70,-80,140,160,18);g.stroke();for(const y of [-80,80]){g.fillStyle=grad(y-14,y+14,'#c8904a','#8a5a2a');rr(-84,y-14,168,28,14);g.fill()}g.fillStyle='#8a3ad0';g.font='900 50px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('EXP',0,-18);g.fillStyle='#f07a2a';g.font='900 56px sans-serif';g.fillText('×2',0,36)}
 else if(id==='drop2'){sh(()=>{rr(-76,-30,152,110,14);g.fillStyle=grad(-30,80,'#ff8ab0','#e0487a');g.fill()});rr(-86,-58,172,40,12);g.fillStyle=grad(-58,-18,'#ffa8c4','#ff6a98');g.fill();g.fillStyle='#ffe27a';g.fillRect(-14,-58,28,138);for(const q of [-1,1]){g.beginPath();g.ellipse(q*30,-74,34,20,q*.5,0,7);g.fill()}g.beginPath();g.arc(0,-66,14,0,7);g.fill();g.fillStyle='#fff';g.font='900 40px sans-serif';g.textAlign='center';g.fillText('×2',44,52)}
 else if(id==='protect'){sh(()=>{g.beginPath();g.moveTo(0,-100);g.bezierCurveTo(60,-86,84,-80,84,-80);g.lineTo(80,10);g.bezierCurveTo(70,64,30,90,0,104);g.bezierCurveTo(-30,90,-70,64,-80,10);g.lineTo(-84,-80);g.bezierCurveTo(-84,-80,-60,-86,0,-100);g.closePath();g.fillStyle=grad(-100,104,'#9ad8ff','#3a7ad8');g.fill()});g.lineWidth=7;g.strokeStyle='#ffd25a';g.stroke();g.fillStyle='#fff';g.font='bold 64px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('+',0,-6);paw(0,46,26,'#ffe9a8')}
 else if(id==='charm'){g.strokeStyle='#c8901a';g.lineWidth=6;g.beginPath();g.moveTo(-40,-100);g.quadraticCurveTo(0,-60,40,-100);g.stroke();sh(()=>{g.beginPath();g.arc(0,10,74,0,7);g.fillStyle=grad(-64,84,'#7ad0ff','#2a6ad0');g.fill()});g.lineWidth=9;g.strokeStyle='#ffd24a';g.beginPath();g.arc(0,10,74,0,7);g.stroke();g.beginPath();g.arc(0,10,44,0,7);g.fillStyle='#fff';g.fill();paw(0,14,46,'#2a6ad0');g.fillStyle='#ffffffaa';g.beginPath();g.ellipse(-34,-26,16,9,-.6,0,7);g.fill()}
 else if(id==='catpack'){sh(()=>{rr(-70,-56,140,140,34);g.fillStyle=grad(-56,84,'#ff8a6a','#d8483a');g.fill()});g.strokeStyle='#8a2a2a';g.lineWidth=9;g.beginPath();g.arc(0,-56,34,Math.PI,0);g.stroke();rr(-48,6,96,60,16);g.fillStyle=grad(6,66,'#ffb08a','#f07a5a');g.fill();for(const q of [-1,1]){g.fillStyle='#d8483a';g.beginPath();g.moveTo(q*30,-56);g.lineTo(q*58,-98);g.lineTo(q*68,-46);g.fill()}paw(0,34,30,'#fff3e0')}
 else if(id==='cans'){for(const [x,y] of [[-46,40],[46,40],[0,-34]])sh(()=>{rr(x-40,y-34,80,68,12);g.fillStyle=grad(y-34,y+34,'#e8ecf2','#a8b0bc');g.fill();g.fillStyle='#ff7a8a';g.fillRect(x-40,y-14,80,28);g.fillStyle='#fff';g.beginPath();g.ellipse(x-4,y,14,8,0,0,7);g.fill();g.beginPath();g.moveTo(x+8,y);g.lineTo(x+18,y-8);g.lineTo(x+18,y+8);g.fill();g.fillStyle='#d8dce4';g.beginPath();g.ellipse(x,y-34,40,8,0,0,7);g.fill()})}
 else if(/^tag_/.test(id)){let t=Cos3D.tagCanvas(id,'名牌');if(t){g.drawImage(t,-124,-31,248,62)}}
 return c.toDataURL()}
// 商城縮圖：只畫物品本身（帽子、披風、武器外觀、寵物、坐騎、光環），不放角色
function ctRender3D(p){const T=R3.T;if(!ctR){ctR=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});ctR.setPixelRatio(1);ctR.setSize(256,256,false)}
 if(p.slot==='dye')return ctDye(p)
 if(p.slot==='aura')return ctAura(p)
 const sc=new T.Scene;Cat.light(sc);let base={...heroOpt()};delete base.cos;delete base.cosHat;delete base.cosCape;delete base.wskin
 let rig=null,cos=null,obj=null,ry=0,rx=0,rz=0
 if(p.slot==='pet'||p.slot==='mount'||p.slot==='aura'){cos=Cos3D.build(T,{[p.slot]:p.id,name:''});cos.update(1.2);obj=cos.root
  if(p.slot==='pet'){let g=cos.root.children.find(q=>q.userData&&q.userData.cat);if(g){g.position.set(0,0,0);obj=g}ry=.4}
  else if(p.slot==='mount')rx=.5,ry=.5
  else rx=.35}
 else{let o={...base};if(p.slot==='hat')o.cosHat=p.id;else if(p.slot==='cape')o.cosCape=p.id;else if(p.slot==='wskin'){o.wskin=p.id;o.weapon={melee:'sword',magic:'staff',bow:'bow',gun:'gun',glove:'glove'}[Cat.WSK_GRP&&Cat.WSK_GRP[p.id]]||o.weapon}
  rig=Cat.build(o);rig.ph=0;rig.noSmooth=1;sc.add(rig.root);poseCat(rig,pz({}),1,0,0,1,0,true);rig.root.updateMatrixWorld(true)
  obj=p.slot==='hat'?rig.cosHat:p.slot==='cape'?rig.cape:(rig.w[0]||rig.w[1])
  if(p.slot==='hat'){ry=.45;rx=.22}else if(p.slot==="cape"&&obj){ry=Math.PI+.3;rx=.08;obj.traverse(m=>{if(m.isMesh&&m.material&&(m.material.isMeshBasicMaterial||m.material.side===T.BackSide))m.visible=false})}else{rz=-.75;ry=.25}}
 if(!obj){if(rig)Cat.dispose(rig.root);if(cos)Cos3D.dispose(cos);return ctSlotArt(p)}
 if(rig){obj.updateMatrixWorld(true)}
 const piv=new T.Group;sc.add(piv);piv.attach(obj);if(rig){rig.root.visible=false;obj.quaternion.identity();obj.updateMatrixWorld(true)}
 let b0=new T.Box3().setFromObject(obj),c0=b0.getCenter(new T.Vector3());obj.position.sub(c0)
 piv.rotation.set(rx,ry,rz);piv.updateMatrixWorld(true)
 let bx=new T.Box3().setFromObject(obj),c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3()),h=Math.max(sz.x,sz.y)*.62+2
 let cam=new T.OrthographicCamera(c.x-h,c.x+h,c.y+h,c.y-h,1,4000);cam.position.set(c.x,c.y,1500);cam.lookAt(c.x,c.y,0)
 ctR.setClearColor(0,0);ctR.render(sc,cam);let url=ctR.domElement.toDataURL()
 if(rig){Cat.dispose(rig.root);Cat.dispose(piv)}if(cos){if(obj!==cos.root)cos.root.attach(obj);Cos3D.dispose(cos)}return url}
// 特效：發光圓盤＋該特效的小圖樣
function ctAura(p){let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d');g.translate(128,128)
 if(typeof CosAura!=='undefined'&&CosAura.data[p.id]){let [c,k]=CosAura.data[p.id];g.save();g.scale(4.2,4.2);CosAura.symbol(g,k,c);g.restore();for(let i=0;i<2;i++){g.save();g.translate(i?65:-65,i?-60:60);g.scale(1.45,1.45);CosAura.symbol(g,k,c);g.restore()}return g.canvas.toDataURL()}
 const K={pawglow:['#ffe27a','paw'],stardust:['#a8d8ff','star'],hearts:['#ff8ab6','heart'],petals:['#ffb0d0','petal'],rainbow:['#b0f0d0','ring']}[p.id]||['#ffe27a','star'],col=K[0]
 let rg=g.createRadialGradient(0,0,8,0,0,110);rg.addColorStop(0,'#ffffff');rg.addColorStop(.35,col+'cc');rg.addColorStop(1,col+'00');g.fillStyle=rg;g.beginPath();g.arc(0,0,110,0,7);g.fill()
 const ol='#5a3a2a';g.lineJoin='round';g.lineWidth=5;g.strokeStyle=ol
 const star=(x,y,r,f)=>{g.beginPath();for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fillStyle=f;g.fill();g.stroke()}
 const heart=(x,y,r,f)=>{g.beginPath();g.moveTo(x,y+r*.9);g.bezierCurveTo(x-r*1.4,y-r*.1,x-r*.7,y-r*1.2,x,y-r*.45);g.bezierCurveTo(x+r*.7,y-r*1.2,x+r*1.4,y-r*.1,x,y+r*.9);g.fillStyle=f;g.fill();g.stroke()}
 const paw=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y+r*.35,r*.62,r*.5,0,0,7);g.fill();g.stroke();for(const [dx,dy] of [[-.62,-.35],[-.22,-.72],[.22,-.72],[.62,-.35]]){g.beginPath();g.arc(x+dx*r,y+dy*r,r*.24,0,7);g.fill();g.stroke()}}
 const petal=(x,y,r,f,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-r);g.quadraticCurveTo(r*.8,0,0,r);g.quadraticCurveTo(-r*.8,0,0,-r);g.fillStyle=f;g.fill();g.stroke();g.restore()}
 if(K[1]==='ring'){const R=['#ff6a8a','#ffb84a','#ffe24a','#6ad88a','#5ab0ff','#a87aff'];g.lineWidth=9;R.forEach((cc,i)=>{g.strokeStyle=cc;g.beginPath();g.ellipse(0,18,78-i*7,30-i*2.6,0,0,7);g.stroke()})}
 else if(K[1]==='paw'){paw(0,4,44,'#ffe27a');paw(-62,48,18,'#fff2b0');paw(60,-50,16,'#fff2b0')}
 else if(K[1]==='star'){star(0,0,46,'#ffe27a');star(-64,-34,16,'#bfe4ff');star(62,40,14,'#bfe4ff');star(50,-60,10,'#fff')}
 else if(K[1]==='heart'){heart(0,6,46,'#ff6a9a');heart(-60,-44,17,'#ffb0cc');heart(62,48,14,'#ffb0cc')}
 else{petal(0,0,44,'#ffb0d0',.3);petal(-58,-42,18,'#ffd0e4',-.6);petal(58,46,16,'#ff8ab6',1)}
 return c.toDataURL()}
// 染色：畫一件衣服＋圍巾的色票
function ctDye(p){let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d');g.lineJoin='round';g.lineCap='round'
 const [a,b]=p.dye||['#ffb0c8','#ff7aa8'],ol='#5a3a2a'
 g.translate(128,134)
 g.beginPath();g.moveTo(-46,-62);g.lineTo(-86,-36);g.lineTo(-66,-4);g.lineTo(-50,-14);g.lineTo(-50,70);g.quadraticCurveTo(0,80,50,70);g.lineTo(50,-14);g.lineTo(66,-4);g.lineTo(86,-36);g.lineTo(46,-62);g.quadraticCurveTo(0,-40,-46,-62);g.closePath()
 g.fillStyle=a;g.fill();g.lineWidth=7;g.strokeStyle=ol;g.stroke()
 g.globalAlpha=.25;g.fillStyle='#fff';g.beginPath();g.ellipse(-22,10,14,40,-.2,0,7);g.fill();g.globalAlpha=1
 g.beginPath();g.moveTo(-40,-56);g.quadraticCurveTo(0,-30,40,-56);g.lineTo(40,-40);g.quadraticCurveTo(0,-12,-40,-40);g.closePath();g.fillStyle=b;g.fill();g.lineWidth=6;g.stroke()
 g.beginPath();g.moveTo(14,-36);g.lineTo(28,20);g.lineTo(10,16);g.lineTo(4,-30);g.closePath();g.fill();g.stroke()
 for(const [x,y,r] of [[60,48,13],[76,22,8]]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=b;g.fill();g.lineWidth=5;g.stroke()}
 return c.toDataURL()}
// 3D 縮圖尚未生成時的插畫備援，不使用 Emoji。
const CTSLOT={}
function ctSlotArt(p){if(CTSLOT[p.id])return CTSLOT[p.id];if(p.slot==='cape'&&typeof backArt==='function'){let art=backArt(p.id);if(art)return CTSLOT[p.id]=art.toDataURL()}if(p.slot==='pet'&&typeof CosPet!=='undefined'&&CosPet.has(p.id))return CTSLOT[p.id]=CosPet.art(p.id);if(p.slot==='dye')return CTSLOT[p.id]=ctDye(p);if(p.slot==='aura')return CTSLOT[p.id]=ctAura(p);if(p.slot==='tag')return CTSLOT[p.id]=ctDraw2D(p.id);
 let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d');g.translate(64,64);g.lineJoin='round';g.lineCap='round';g.lineWidth=4;g.strokeStyle='#76513c';let pal={hat:'#df796e',cape:'#aa83c8',wskin:'#eab861',pet:'#eed1ab',mount:'#8bc7bd'};g.fillStyle=pal[p.slot]||'#e5b36e';let path=pts=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke()},ellipse=(x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();g.stroke()};
 if(p.slot==='hat'){if(/^hat_/.test(p.id)){let D={hat_pudding:['#f5cf76','#a96a38'],hat_berry:['#e65a68','#66ac65'],hat_mushroom:['#be6655','#fff3d8'],hat_sailor:['#f8f4e7','#405e91'],hat_tea:['#82bdb3','#fff6e2'],hat_pancake:['#e9b872','#a97642'],hat_top:['#604477','#ae91bf'],hat_pear:['#f4cb63','#75aa65'],hat_frost:['#a1d8ef','#778eaf'],hat_drum:['#bc5557','#e8bd6a']}[p.id];g.fillStyle=D[0];if(p.id==='hat_frost'){path([[0,-46],[28,-8],[0,36],[-28,-8]])}else if(p.id==='hat_berry'||p.id==='hat_pear'){ellipse(0,2,29,35)}else if(p.id==='hat_mushroom'){g.fillStyle=D[1];ellipse(0,15,14,23);g.fillStyle=D[0];ellipse(0,-11,39,22)}else{path([[-27,-26],[27,-26],[34,24],[-34,24]]);ellipse(0,-26,27,12)}g.fillStyle=D[1];ellipse(0,p.id==='hat_berry'||p.id==='hat_pear'?-33:23,26,6);if(p.id==='hat_tea'){g.strokeStyle=D[0];g.lineWidth=8;g.beginPath();g.arc(36,0,13,-1.5,1.5);g.stroke()}if(p.id==='hat_pancake'){g.strokeStyle=D[1];for(let y of [-6,10]){g.beginPath();g.moveTo(-27,y);g.lineTo(27,y);g.stroke()}}}else if(p.id==='halo'){g.strokeStyle='#c18b31';g.lineWidth=9;g.beginPath();g.ellipse(0,-2,36,19,0,0,Math.PI*2);g.stroke();g.strokeStyle='#ffe29a';g.lineWidth=4;g.stroke()}else{path([[-39,16],[-18,-24],[0,-43],[18,-24],[39,16]]);g.fillStyle='#ffeddb';ellipse(0,19,43,10)}}
 else if(p.slot==='cape'){path([[-19,-35],[19,-35],[42,35],[0,45],[-42,35]]);g.fillStyle='#f5cf86';ellipse(0,-28,16,8)}
 else if(p.slot==='wskin'){g.save();g.rotate(.65);path([[-7,-36],[7,-36],[7,45],[-7,45]]);g.fillStyle='#ffda88';ellipse(0,-37,17,17);g.restore()}
 else if(p.slot==='pet'){path([[-34,-18],[-31,-43],[-12,-31],[12,-31],[31,-43],[34,-18]]);ellipse(0,2,38,28);g.fillStyle='#76513c';ellipse(-12,0,2,3);ellipse(12,0,2,3)}
 else{ellipse(0,13,45,23);g.fillStyle='#faf0db';ellipse(-19,-3,19,20);ellipse(12,-8,26,25)}
 return CTSLOT[p.id]=c.toDataURL()}
function cashThumb(p){if(CTH[p.id])return CTH[p.id];if(!CTQ.includes(p.id))CTQ.push(p.id);ctPump();return ''}
function ctPump(){if(ctBusy||!CTQ.length||typeof R3==='undefined'||!R3)return;ctBusy=true;setTimeout(()=>{let id=CTQ.shift(),p=cashItem(id);try{if(p)CTH[id]=p.slot&&!/^tag/.test(p.slot)?ctRender3D(p):ctDraw2D(id)}catch(e){CTH[id]=p?ctSlotArt(p):'x'}ctBusy=false
 for(const im of document.querySelectorAll('img[data-th="'+id+'"]'))if(CTH[id]&&CTH[id]!=='x'){im.src=CTH[id];im.parentNode.classList.add('th')}
 ctPump()},16)}
const ctArt=(p,big)=>{let u=cashThumb(p);if(!u)u=ctSlotArt(p);return '<span class="c2art'+(big?' big':'')+(u&&u!=='x'?' th':'')+'"><img data-th="'+p.id+'" src="'+(u&&u!=='x'?u:'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==')+'" alt=""><i>'+p.icon+'</i></span>'}
{const _card=cashCard;cashCard=function(p,sel){let h=_card(p,sel).replace('<span class="c2art"><i>'+p.icon+'</i></span>',ctArt(p));if(p.slot==='pet'&&PET_PROFILES[p.id]){let a=petGet(p.id)||petBase(p.id),t=PET_TIERS[a.tier];h=h.replace('<small>寵物</small>','<small style="font-weight:800;color:'+t.c+'">'+t.n+'・'+t.slots+' 詞綴</small>');if(p.price===0&&!cash.owned.includes(p.id))h=h.replace('🐾 0</span>','免費領取</span>')}return h}}
{const _h=cashHTML;cashHTML=function(){let it=cashItem(cashSelected)||CASH_ITEMS[0],h=_h();return h.replace('<span class="c2art big"><i>'+it.icon+'</i></span>',ctArt(it,true))}}
document.head.insertAdjacentHTML('beforeend',`<style>
.c2art{position:relative;overflow:hidden}
.c2art img{position:absolute;inset:4%;width:92%;height:92%;object-fit:contain;opacity:0;transition:opacity .25s;filter:drop-shadow(0 3px 3px #0002)}
.c2art.th img{opacity:1}.c2art.th i{opacity:0}
.c2art i{transition:opacity .2s}
</style>`)

// ---------- GM 贈送的貓掌點：伺服器上有待領的就加進來並馬上存檔 ----------
async function cashClaim(){if(BS.offline||!BS.token||!BS.char||!wallet||cloudBusy)return
 cloudBusy=true
 try{let r=await rpc('bs_wallet_status',{p_token:BS.token,p_id:BS.char,p_session:wallet.session});if(r?.error==='stale'){walletReload('帳號已在其他裝置登入，重新讀取存檔。');return}walletSync(r);if(r?.pts>0){try{let f=(typeof fieldFrame!=='undefined'&&fieldFrame)||(typeof hubFrame!=='undefined'&&hubFrame);f?.contentWindow.townSay?.('收到贈送的貓掌點 '+r.pts+' 點！',4,'#ffe27a')}catch(e){}}if(modal&&panel==='cash')display()}catch(e){}finally{cloudBusy=false}}
setTimeout(cashClaim,4000);setInterval(cashClaim,45000)

// ---------- 扭蛋機動畫：轉把手 → 扭蛋翻滾 → 從出口滾出 → 放大裂開 → 獎品亮相 ----------
const GC_COLS=['#ff8ab6','#7ac8ff','#ffd24a','#8ae0a8','#b48aff','#ff9a5a','#ff8ab6','#7ac8ff','#8ae0a8','#ffd24a','#b48aff','#ff9a5a']
const GC_POS=[[18,130],[62,138],[106,134],[150,136],[38,92],[84,96],[128,92],[164,98],[56,54],[104,58],[146,62],[20,58]]
function gcMachine(){return '<div class="gcm"><span class="gce l"></span><span class="gce r"></span><div class="gcd"><div class="gcs"></div>'+GC_POS.map((p,i)=>'<div class="gcb" style="--c:'+GC_COLS[i]+';left:'+p[0]+'px;top:'+p[1]+'px"><i></i></div>').join('')+'</div><div class="gcbase"><span class="gcp">🐾 '+CASH_GACHA.price+'</span><div class="gck"><b></b></div><div class="gcc"></div></div></div>'}
cashGachaHTML=function(){let sum=CASH_GACHA.pool.reduce((a,b)=>a+b[1],0)
 return '<div class="gcw"><div class="gcstage">'+gcMachine()+'</div><div class="gcside"><b class="gct">貓咪扭蛋機</b><p>每次 🐾 '+CASH_GACHA.price+'。抽到已經有的外觀，會換回 🐾 '+CASH_GACHA.refund+'。</p><button class="cta gcgo" data-gc-go '+(cash.pts<CASH_GACHA.price?'disabled':'')+'>轉一次 🐾 '+CASH_GACHA.price+'</button>'
  +'<table class="cash-odds"><tr><th>獎品</th><th>機率</th></tr>'+CASH_GACHA.pool.map(([id,w])=>'<tr><td>'+(id==='pts'?'🐾 貓掌點 '+CASH_GACHA.refund:cashItem(id).icon+' '+cashItem(id).name)+'</td><td>'+(w*100/sum).toFixed(0)+'%</td></tr>').join('')+'</table></div></div>'}
// 抽一次：扣點、給獎，回傳結果（動畫播完才顯示）
function gcRoll(){if(cash.pts<CASH_GACHA.price)return null;cash.pts-=CASH_GACHA.price
 let sum=CASH_GACHA.pool.reduce((a,b)=>a+b[1],0),r=Math.random()*sum,id='pts',w0=0;for(let [k,w] of CASH_GACHA.pool){if((r-=w)<0){id=k;w0=w;break}}
 let p=id==='pts'?null:cashItem(id),msg,dup=false
 if(!p){cash.pts+=CASH_GACHA.refund;msg='🐾 貓掌點 '+CASH_GACHA.refund}
 else if(p.slot){if(cash.owned.includes(id)){dup=true;cash.pts+=CASH_GACHA.refund;msg=p.name+'（已經有了，換回 🐾 '+CASH_GACHA.refund+'）'}else{cash.owned.push(id);cashSelected=id;msg=p.name+'！到「我的物品」穿上它'}}
 else{cash.items[id]=(cash.items[id]||0)+1;msg=p.name}
 save();return {id,p,msg,dup,big:w0&&w0*100/sum<=5,pct:Math.round((w0||35)*100/sum)}}
let gcBusy=false
function gcPlay(){if(gcBusy)return;let R=gcRoll();if(!R){cashMessage='貓掌點不夠。';display();return}gcBusy=true
 const col=GC_COLS[(Math.random()*GC_COLS.length)|0],ov=document.createElement('div');ov.className='gcov'
 const thumb=R.p?cashThumb(R.p):'',pic=R.p?(thumb&&thumb!=='x'?'<img src="'+thumb+'">':'<i class=emo>'+R.p.icon+'</i>'):'<i class=emo>🐾</i>'
 ov.innerHTML='<div class="gcbox">'+gcMachine()+'<div class="gcb gcdrop" style="--c:'+col+'"><i></i></div><div class="gch t" style="--c:'+col+'"></div><div class="gch b"></div>'+[0,1,2,3,4,5,6,7].map(i=>'<div class="gcr" style="--a:'+(i*45)+'deg"></div>').join('')
  +'<div class="gcprize'+(R.big?' big':'')+'"><div class="gcpic">'+pic+'</div><b>'+esc(R.p?R.p.name:'貓掌點 '+CASH_GACHA.refund)+'</b><em>'+(R.big?'大獎 ':'')+R.pct+'%</em>'+(R.dup?'<small>已經有了，換回 🐾 '+CASH_GACHA.refund+'</small>':'')+'</div>'+(R.big?'<div class="gcconf">'+Array.from({length:26},(_,i)=>'<i style="--x:'+(Math.random()*100)+'%;--d:'+(Math.random()*.6)+'s;--c:'+GC_COLS[i%12]+'"></i>').join('')+'</div>':'')+'<button class="cta gcok">好</button></div>'
 document.body.append(ov)
 const $=s=>ov.querySelector(s),balls=[...ov.querySelectorAll('.gcd .gcb')],T=(ms,f)=>setTimeout(f,ms)
 try{sfx('coin')}catch(e){}
 // ① 轉把手、扭蛋翻滾
 T(80,()=>{$('.gck').style.transform='rotate(360deg)';let n=0,iv=setInterval(()=>{balls.forEach((b,i)=>b.style.transform='translate('+(Math.sin(i*2.1+n)*9)+'px,'+(Math.cos(i*1.7+n*1.3)*10-6)+'px) rotate('+(i*37+n*80)+'deg)');if(++n>9)clearInterval(iv)},90);try{sfx('swing')}catch(e){}})
 // ② 從出口滾出
 T(1050,()=>{balls.forEach(b=>b.style.transform='');let d=$('.gcdrop');d.classList.add('out');try{sfx('pop')}catch(e){}})
 // ③ 放大到中間、搖一搖
 T(1750,()=>{ov.classList.add('focus');let d=$('.gcdrop');d.classList.add('mid')})
 T(2250,()=>{$('.gcdrop').classList.add('shake')})
 // ④ 裂開、光芒、獎品
 T(2900,()=>{$('.gcdrop').style.opacity=0;ov.classList.add('open');try{sfx(R.big?'win':'pop')}catch(e){}})
 const done=()=>{if(!ov.isConnected)return;ov.remove();gcBusy=false;cashMessage='扭蛋結果：'+R.msg;display()}
 $('.gcok').onclick=e=>{e.stopPropagation();done()};ov.onclick=e=>{if(ov.classList.contains('open'))done()}}
document.addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-gc-go]');if(!b||b.disabled)return;e.stopPropagation();gcPlay()},true)
{const st=document.createElement('style');st.textContent=`
.gcw{display:flex;gap:calc(1.2*var(--u));align-items:flex-start;justify-content:center;flex-wrap:wrap;padding:calc(.6*var(--u))}
.gcside{display:flex;flex-direction:column;gap:calc(.5*var(--u));align-items:center;min-width:calc(16*var(--u))}.gct{font-size:calc(1.2*var(--u));color:#8a4a2a}.gcside p{margin:0;color:#8a6a4e;font-size:calc(.82*var(--u))}
.gcstage{width:240px;height:380px;position:relative;flex:none}
.gcm{position:absolute;left:50%;top:22px;width:220px;margin-left:-110px}
.gce{position:absolute;top:-16px;width:0;height:0;border-left:26px solid transparent;border-right:26px solid transparent;border-bottom:44px solid #ff8aa8}
.gce::after{content:'';position:absolute;left:-12px;top:16px;border-left:12px solid transparent;border-right:12px solid transparent;border-bottom:22px solid #ffd0dc}.gce.l{left:22px;transform:rotate(-22deg)}.gce.r{right:22px;transform:rotate(22deg)}
.gcd{position:relative;z-index:1;width:220px;height:200px;border-radius:110px 110px 30px 30px;background:radial-gradient(circle at 35% 25%,#ffffffee,#e6f6ffaa 40%,#bfe6f8aa);border:6px solid #ff8aa8;box-sizing:border-box;overflow:hidden}
.gcs{position:absolute;left:24px;top:18px;width:38px;height:86px;border-radius:40px;background:#ffffffaa;transform:rotate(18deg);z-index:3}
.gcb{position:absolute;width:44px;height:44px;border-radius:50%;border:3px solid #5a3a2a;box-sizing:border-box;overflow:hidden;transition:transform .09s linear;background:linear-gradient(var(--c) 50%,#fff 50%)}
.gcb i{position:absolute;left:7px;top:5px;width:10px;height:7px;border-radius:50%;background:#fff9}
.gcbase{position:relative;width:220px;height:150px;margin-top:-6px;border-radius:14px 14px 30px 30px;background:linear-gradient(#ff9ab4,#ff7a98);border:6px solid #c8506e;box-sizing:border-box}
.gck{position:absolute;left:50%;top:22px;margin-left:-34px;width:68px;height:68px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff7d0,#ffd24a);border:5px solid #b07a1a;box-sizing:border-box;transition:transform .9s cubic-bezier(.4,1.4,.5,1)}
.gck b{position:absolute;left:50%;top:50%;width:46px;height:12px;margin:-6px 0 0 -23px;border-radius:8px;background:#b07a1a}
.gcc{position:absolute;left:50%;bottom:12px;margin-left:-34px;width:68px;height:40px;border-radius:14px 14px 20px 20px;background:#6a2a3a;box-shadow:inset 0 6px 0 #4a1a2a}
.gcp{position:absolute;right:12px;top:12px;color:#fff;font-weight:900;font-size:12px;background:#c8506e;border-radius:99px;padding:2px 8px}
.gcov{position:fixed;inset:0;z-index:99990;background:#2a183088;display:flex;align-items:center;justify-content:center}
.gcbox{position:relative;width:300px;height:430px;border-radius:28px;background:radial-gradient(circle at 50% 30%,#fff8ec,#ffe6c8);border:4px solid #e8cfae;overflow:hidden;box-shadow:0 20px 60px #0006}
.gcbox .gcm{top:40px;transition:opacity .4s,filter .4s}
.gcov.focus .gcbox .gcm{opacity:.18;filter:blur(2px)}
.gcdrop{left:50%;top:362px;margin-left:-22px;opacity:0;z-index:5;transition:transform .55s cubic-bezier(.3,1.5,.5,1),top .55s,opacity .2s}
.gcdrop.out{opacity:1;top:384px;transform:translateX(46px) rotate(240deg)}
.gcdrop.mid{top:170px;transform:translateX(0) scale(2.4) rotate(360deg);transition:transform .5s cubic-bezier(.3,1.3,.5,1),top .5s}
.gcdrop.shake{animation:gcsh .12s linear 4}
@keyframes gcsh{0%,100%{transform:scale(2.4) rotate(355deg)}50%{transform:scale(2.4) rotate(365deg)}}
.gch{position:absolute;left:50%;top:138px;width:106px;height:53px;margin-left:-53px;border:4px solid #5a3a2a;box-sizing:border-box;opacity:0;z-index:4}
.gch.t{border-radius:53px 53px 0 0;background:var(--c);border-bottom:0}.gch.b{top:191px;border-radius:0 0 53px 53px;background:#fff;border-top:0}
.gcov.open .gch{animation:gcsplit .7s ease-out forwards}.gcov.open .gch.b{animation-name:gcsplit2}
@keyframes gcsplit{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(-80px,-110px) rotate(-80deg)}}
@keyframes gcsplit2{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(80px,110px) rotate(60deg)}}
.gcr{position:absolute;left:50%;top:190px;width:8px;height:0;margin-left:-4px;transform-origin:50% 0;transform:rotate(var(--a));background:linear-gradient(#ffe27a,#ffe27a00);z-index:2;transition:height .5s ease-out}
.gcov.open .gcr{height:220px;animation:gcspin 6s linear infinite}
@keyframes gcspin{to{transform:rotate(calc(var(--a) + 360deg))}}
.gcprize{position:absolute;left:0;right:0;top:92px;text-align:center;opacity:0;transform:scale(.4);transition:opacity .35s .15s,transform .45s .15s cubic-bezier(.3,1.6,.5,1);z-index:6}
.gcov.open .gcprize{opacity:1;transform:none}
.gcpic{width:130px;height:130px;margin:0 auto;border-radius:50%;background:radial-gradient(circle,#fff,#ffe8b0);box-shadow:0 0 0 6px #fff,0 0 40px #ffd24a;display:flex;align-items:center;justify-content:center;overflow:hidden}
.gcpic img{width:110px;height:110px;object-fit:contain}.gcpic .emo{font-style:normal;font-size:64px}
.gcprize b{display:block;margin-top:14px;font-size:20px;color:#5a3a2a}
.gcprize em{display:inline-block;margin-top:6px;font-style:normal;color:#fff;background:#a8a098;border-radius:99px;padding:2px 12px;font-weight:900;font-size:13px}
.gcprize.big em{background:linear-gradient(90deg,#ff7a5a,#ffb03a)}.gcprize small{display:block;margin-top:6px;color:#8a6a4e;font-size:12px}
.gcok{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);opacity:0;pointer-events:none;z-index:7;transition:opacity .3s .6s}.gcov.open .gcok{opacity:1;pointer-events:auto}
.gcconf{position:absolute;inset:0;pointer-events:none;z-index:8}.gcconf i{position:absolute;top:-12px;left:var(--x);width:8px;height:12px;background:var(--c);border-radius:2px;opacity:0}
.gcov.open .gcconf i{animation:gcf 1.8s var(--d) ease-in forwards}@keyframes gcf{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translateY(460px) rotate(540deg)}}
body.vport .gcstage{transform:scale(.8);transform-origin:top center;height:310px}`;document.head.append(st)}

// 武器外觀：標出適用的武器，職業用不到時提醒
const WSK_NAME={melee:'近戰武器（劍、刀、爪、長槍）',magic:'法杖類（法杖、聖杖、法球、沙漏）',bow:'弓',gun:'槍',glove:'拳套'}
function wskinFitTxt(p){let g=Cat.WSK_GRP&&Cat.WSK_GRP[p.id],wk=typeof fashionWK==='function'?fashionWK():typeof heroWK==='function'?heroWK():'',ok=Cat.wskinFits&&Cat.wskinFits(p.id,wk);return '　・適用：'+(WSK_NAME[g]||'—')+(ok?'':'<br><b style="color:#d0502a">你現在的職業用不到這個外觀，穿上也會顯示原本的武器。</b>')}
{const _card=cashCard;cashCard=function(p,sel){let r=_card(p,sel);if(p.slot==='wskin'&&Cat.WSK_GRP){let g=Cat.WSK_GRP[p.id],sh={melee:'近戰',magic:'法杖',bow:'弓',gun:'槍',glove:'拳套'}[g]||'',ok=Cat.wskinFits(p.id,typeof fashionWK==='function'?fashionWK():typeof heroWK==='function'?heroWK():'');r=r.replace('<small>'+CASH_SLOTS.wskin+'</small>','<small>武器外觀・'+sh+(ok?'':'（職業不符）')+'</small>')}return r}}

document.head.insertAdjacentHTML('beforeend',`<style>
.petpanel{--petgrade:#98866c;border:2px solid var(--petgrade);border-radius:calc(1.15*var(--u));background:#fffaf1;padding:calc(.75*var(--u));margin-bottom:calc(.7*var(--u));display:flex;flex-direction:column;gap:calc(.6*var(--u));color:var(--ink)}
.petpanelhead{display:flex;align-items:center;justify-content:space-between;gap:.5em;flex-wrap:wrap}.petpanelhead b{font-size:calc(1.15*var(--u));margin-right:.5em}.petpanelhead small{display:block;color:#8a6656;font-size:calc(.85*var(--u));margin-top:.2em}.petgrade{background:var(--petgrade);color:white;font-weight:900;border-radius:8px;padding:.25em .7em;font-size:calc(.84*var(--u))}.petmat{background:#f6e9cf;border-radius:10px;padding:.4em .6em;font-size:calc(.92*var(--u))}.petmat strong{color:#a36727}.petlines{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(.35*var(--u))}.petline{display:flex;align-items:center;gap:.45em;flex-wrap:wrap;padding:.4em .55em;background:#fff;border:1px solid #e8d4b5;border-radius:8px;font-size:calc(.9*var(--u))}.petline span{flex:1 1 auto;min-width:0}.petline b{color:var(--petgrade);white-space:nowrap}.petline small{color:#927866;font-size:.78em;white-space:nowrap}.petlock{font:inherit;font-size:.83em;color:#896346;border:1px solid #cba984;background:#fff3df;border-radius:6px;padding:.25em .5em;white-space:nowrap}.petlock.locked{color:#fff;background:#966b35;border-color:#966b35}.petlock:disabled{opacity:.45}.petbuttons{display:flex;flex-wrap:wrap;gap:.5em}.petbuttons button,.petskin button{min-width:0;font-size:calc(.85*var(--u));white-space:nowrap}.petbuttons button:disabled{opacity:.45}.petpanelnote,.petexplain{color:#856b55;font-size:calc(.84*var(--u));line-height:1.4}.petexplain summary{cursor:pointer;font-weight:900}.petexplain p{margin:.35em 0}.petskin{display:flex;align-items:center;gap:.5em;flex-wrap:wrap;font-size:calc(.86*var(--u))}.petskin select{min-width:0;flex:1;font:inherit;padding:.35em .5em;border:1px solid #d0ad89;border-radius:8px;background:#fff;color:#633f2b}
@media (max-width:650px){.petlines{grid-template-columns:1fr}.petpanelhead{align-items:flex-start}.petbuttons button{flex:1 1 40%}}
</style>`)
