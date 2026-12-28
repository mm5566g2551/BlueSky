// 貓咪商城 v2：左邊試衣間（360 度轉、可以同時試穿好幾件），右邊精緻商品卡
// 金流之後接在 cashPay()，現在只顯示「即將開放」
let cashFit={}            // 試穿中的外觀：部位 → 商品 id
const CASH_ICON={'推薦':'⭐','頭飾':'🎩','披風':'🧣','染色':'🎨','武器外觀':'🗡️','特效':'✨','寵物':'🐱','坐騎':'🦄','名牌':'🏷️','便利道具':'🎒','扭蛋':'🎰','我的物品':'📦','儲值':'💎'}
const CASH_TINT={'頭飾':['#fff1d6','#ffd89a'],'披風':['#e8f0ff','#b8ccff'],'染色':['#ffe8f2','#ffb8d4'],'武器外觀':['#eef2f6','#c8d2de'],'特效':['#f3e8ff','#d4b8ff'],'寵物':['#fff0e0','#ffcfa0'],'坐騎':['#e6fbf4','#a8ead4'],'名牌':['#fffbe0','#ffe680'],'便利道具':['#eaf7ff','#b0dcff'],'扭蛋':['#ffe8f6','#ffb0e0']}
// 儲值方案（之後接金流；價格可以再改）
const CASH_PACKS=[{id:'p100',pts:100,price:30,tag:''},{id:'p350',pts:350,price:90,tag:'多送 10%'},{id:'p800',pts:800,price:190,tag:'人氣'},{id:'p2000',pts:2000,price:450,tag:'最划算'}]
function cashPay(id){/* 之後在這裡接金流：成功後 cash.pts+=pack.pts;save() */return '儲值即將開放，敬請期待！'}
const CASH_FIT_SLOTS=['hat','cape','dye','wskin','pet','mount','aura','tag']
cashLook=function(){let on={...cash.on};if(modal&&panel==='cash')for(const s in cashFit)on[s]=cashFit[s]
 let o={};if(on.hat)o.cosHat=on.hat;if(on.cape)o.cosCape=on.cape;if(on.wskin)o.wskin=on.wskin;if(on.dye){let d=cashItem(on.dye);if(d&&d.dye){o.cloth=d.dye[0];o.scarf=d.dye[1]}}if(on.pet||on.mount||on.aura||on.tag)o.cos={pet:on.pet,mount:on.mount,aura:on.aura,tag:on.tag};return o}
const cashCart=()=>Object.values(cashFit).map(cashItem).filter(p=>p&&!cash.owned.includes(p.id)&&!p.gacha)
function cashCard(p,sel){let own=p.slot?cash.owned.includes(p.id):false,wear=p.slot&&cash.on[p.slot]===p.id,fit=p.slot&&cashFit[p.slot]===p.id,T=CASH_TINT[p.cat]||['#fff8ec','#ffe0b8']
 let badge=wear?'<em class="b-wear">穿戴中</em>':fit?'<em class="b-fit">試穿中</em>':own?'<em class="b-own">已擁有</em>':p.gacha?'<em class="b-gacha">扭蛋限定</em>':p.price>=600?'<em class="b-hot">精選</em>':''
 let price=own||wear?'<span class="cp own">✓ 已擁有</span>':p.use&&cash.items[p.id]?'<span class="cp">持有 '+cash.items[p.id]+'</span>':p.gacha?'<span class="cp">🎰 扭蛋</span>':'<span class="cp">🐾 '+p.price+'</span>'
 return '<button class="c2card'+(sel?' on':'')+(fit?' fit':'')+'" data-cash-select="'+p.id+'" style="--t1:'+T[0]+';--t2:'+T[1]+'">'+badge+'<span class="c2art"><i>'+p.icon+'</i></span><b>'+esc(p.name)+'</b><small>'+(p.slot?CASH_SLOTS[p.slot]:p.cat)+'</small>'+price+'</button>'}
cashHTML=function(){
 const item=cashItem(cashSelected)||CASH_ITEMS[0],shop=CASH_ITEMS.filter(p=>!p.gacha)
 const cats=[...CASH_CATS.filter(c=>c!=='我的物品'),'我的物品','儲值']
 let list=cashCat==='推薦'?['halo','cloudcape','kitten','cloudmount','stardust','dye_pink','xp2','catpack','crown','starcape'].map(cashItem).filter(Boolean):cashCat==='我的物品'?CASH_ITEMS.filter(cashOwns):cashCat==='扭蛋'?CASH_ITEMS.filter(p=>p.gacha):shop.filter(p=>p.cat===cashCat)
 let grid=cashCat==='扭蛋'?cashGachaHTML():cashCat==='儲值'?'<div class="c2packs">'+CASH_PACKS.map(k=>'<div class="c2pack">'+(k.tag?'<em>'+k.tag+'</em>':'')+'<span class="c2art"><i>💎</i></span><b>🐾 '+k.pts.toLocaleString()+'</b><small>貓掌點</small><button class="cta" data-cash-pay="'+k.id+'">NT$ '+k.price+'</button></div>').join('')+'</div><p class="c2hint">儲值功能準備中，開放後就能在這裡購買貓掌點。貓掌點也可以每天在遊戲裡賺。</p>':list.length?'<div class="c2grid">'+list.map(p=>cashCard(p,p.id===item.id)).join('')+'</div>':'<p class="cash-empty">'+(cashCat==='我的物品'?'還沒有買任何東西，先逛逛吧！':'這一區還沒有商品。')+'</p>'
 // 商品說明與按鈕
 let act='',own=item.slot&&cash.owned.includes(item.id),wear=item.slot&&cash.on[item.slot]===item.id,canFit=item.slot&&CASH_FIT_SLOTS.includes(item.slot)
 if(item.slot)act=(canFit?'<button class="ghost" data-cash-fit>'+(cashFit[item.slot]===item.id?'脫下試穿':'👗 試穿')+'</button>':'')+(own?(wear?'<button class="ghost" data-cash-off>卸下</button>':'<button class="cta" data-cash-on>穿上</button>'):item.gacha?'<button class="ghost" disabled>只能從扭蛋獲得</button>':'<button class="cta" data-cash-buy '+(cash.pts<item.price?'disabled':'')+'>'+(cashConfirm?'確認購買':'購買 🐾 '+item.price)+'</button>')
 else{let lim=item.id==='catpack'&&cash.bagLv>=4;act=(item.use&&cash.items[item.id]&&item.id!=='charm'?'<button class="ghost" data-cash-use>使用（持有 '+cash.items[item.id]+'）</button>':'')+(item.gacha?'':'<button class="cta" data-cash-buy '+(cash.pts<item.price||lim?'disabled':'')+'>'+(lim?'已經買滿了':cashConfirm?'確認購買':'購買 🐾 '+item.price)+'</button>')}
 let extra=item.id==='catpack'?'目前背包 '+BAG_MAX+' 格（已買 '+cash.bagLv+' / 4 次）':item.id==='charm'?'身上有 '+(cash.items.charm||0)+' 個':item.use&&cash.buffs[item.id]>0?'效果剩 '+Math.ceil(cash.buffs[item.id]/60)+' 分鐘':item.slot?'部位：'+CASH_SLOTS[item.slot]+'　・可以試穿':''
 let detail=cashCat==='扭蛋'||cashCat==='儲值'?'':'<div class="c2detail"><span class="c2art big"><i>'+item.icon+'</i></span><div class="c2dt"><b>'+esc(item.name)+'</b><small>'+extra+'</small><p>'+esc(item.desc)+'</p></div><div class="c2act">'+act+'</div></div>'
 // 試衣間
 let cart=cashCart(),total=cart.reduce((n,p)=>n+p.price,0)
 let slots=CASH_FIT_SLOTS.map(s=>{let id=cashFit[s]||cash.on[s],p=id&&cashItem(id),f=!!cashFit[s];return '<div class="c2slot'+(f?' fit':'')+'"><small>'+CASH_SLOTS[s]+'</small><b>'+(p?p.icon+' '+esc(p.name):'—')+'</b>'+(f?'<button data-cash-unfit="'+s+'" aria-label="脫下">✕</button>':'')+'</div>'}).join('')
 let room='<section class="c2room"><div class="c2rh"><b>👗 試衣間</b><small>點商品就能直接試穿，可以同時試好幾件</small></div><div class="stage c2stage"><img class=pt src="'+(R3?portraitURL():'')+'" alt="角色預覽"><small class=rothint>⟲ 拖曳 360° 旋轉</small></div><div class="c2slots">'+slots+'</div>'
  +(Object.keys(cashFit).length?'<div class="c2cart">'+(cart.length?'<span>試穿中有 <b>'+cart.length+'</b> 件還沒買　合計 🐾 <b>'+total+'</b></span><button class="cta" data-cash-buyall '+(cash.pts<total?'disabled':'')+'>'+(cashConfirm==='all'?'確認全部購買':'全部買下')+'</button>':'<span>試穿的都已經擁有了</span>')+'<button class="ghost" data-cash-clearfit>全部脫下</button></div>':'')+'</section>'
 let left=CASH_EARN.dayCap-(cash.day===cashToday()?cash.dayEarn:0)
 let head='<div class="c2head"><div class="c2bal"><span>🐾</span><b>'+cash.pts.toLocaleString()+'</b><small>貓掌點</small></div><button class="c2top" data-cash-cat="儲值">💎 儲值</button><small class="c2earn">每天在遊戲裡也能賺（今天還能賺 '+left+'）</small></div>'
 let tabs='<nav class="c2tabs">'+cats.map(c=>'<button class="'+(cashCat===c?'on':'')+'" data-cash-cat="'+c+'"><i>'+(CASH_ICON[c]||'•')+'</i>'+c+'</button>').join('')+'</nav>'
 let body='<div class="c2">'+room+'<section class="c2main">'+head+tabs+'<div class="c2scroll">'+grid+'</div>'+detail+(cashMessage?'<p class="c2msg" role="status">'+esc(cashMessage)+'</p>':'')+'</section></div>'
 return win('貓咪商城','',body,'')}
{const _ck=cashClick;cashClick=function(b){const d=b.dataset
 if(d.cashCat){cashCat=d.cashCat;cashConfirm=false;cashMessage='';if(cashCat!=='儲值'&&cashCat!=='扭蛋'){let L=cashCat==='推薦'?null:CASH_ITEMS.filter(p=>cashCat==='我的物品'?cashOwns(p):p.cat===cashCat&&!p.gacha);if(L&&L.length&&!L.some(p=>p.id===cashSelected))cashSelected=L[0].id}display();return true}
 if(d.cashSelect){let p=cashItem(d.cashSelect);if(p){cashSelected=p.id;if(p.slot&&CASH_FIT_SLOTS.includes(p.slot)&&cash.on[p.slot]!==p.id)cashFit[p.slot]=p.id}cashConfirm=false;cashMessage='';display();return true}
 if(d.cashFit!=null){let p=cashItem(cashSelected);if(p&&p.slot){if(cashFit[p.slot]===p.id)delete cashFit[p.slot];else cashFit[p.slot]=p.id}display();return true}
 if(d.cashUnfit){delete cashFit[d.cashUnfit];display();return true}
 if(d.cashClearfit!=null){cashFit={};cashConfirm=false;display();return true}
 if(d.cashBuyall!=null){let L=cashCart(),t=L.reduce((n,p)=>n+p.price,0);if(!L.length)return true
  if(cashConfirm!=='all'){cashConfirm='all';cashMessage='再按一次「確認全部購買」會用掉 🐾 '+t+'，買 '+L.length+' 件。';display();return true}
  cashConfirm=false;if(cash.pts<t){cashMessage='貓掌點不夠。';display();return true}
  for(const p of L){cash.pts-=p.price;cash.owned.push(p.id);cash.on[p.slot]=p.id}cashFit={};save();cashMessage='買好了，已經幫你穿上 '+L.length+' 件！';display();return true}
 if(d.cashPay){cashMessage=cashPay(d.cashPay);display();return true}
 if(d.cashBuy!=null&&cashConfirm==='all')cashConfirm=false
 if(d.cashBuy!=null){let p=cashItem(cashSelected);if(p&&p.slot&&cashConfirm===true){let r=_ck(b);if(cash.owned.includes(p.id))delete cashFit[p.slot];return r}}
 if(d.cashOn!=null){let p=cashItem(cashSelected);if(p&&p.slot)delete cashFit[p.slot]}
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
