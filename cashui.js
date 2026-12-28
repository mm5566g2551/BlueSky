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
// ---------- 商品縮圖：不用 emoji，改成真的 3D 圖（穿在自己角色身上）或手繪插圖 ----------
const CTH={},CTQ=[];let ctR=null,ctBusy=false
function ctDraw2D(id){let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d');g.translate(128,128);g.lineJoin='round';g.lineCap='round'
 const sh=(f)=>{g.save();g.shadowColor='#0003';g.shadowBlur=14;g.shadowOffsetY=8;f();g.restore()}
 const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
 const grad=(y0,y1,a,b)=>{let q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q}
 const paw=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y+r*.35,r*.55,r*.45,0,0,7);g.fill();for(const [a,b] of [[-.55,-.25],[-.2,-.6],[.2,-.6],[.55,-.25]]){g.beginPath();g.arc(x+a*r,y+b*r,r*.21,0,7);g.fill()}}
 if(id==='xp2'){sh(()=>{rr(-70,-80,140,160,18);g.fillStyle=grad(-80,80,'#fff4d6','#f0d6a0');g.fill()});g.lineWidth=6;g.strokeStyle='#a8743a';rr(-70,-80,140,160,18);g.stroke();for(const y of [-80,80]){g.fillStyle=grad(y-14,y+14,'#c8904a','#8a5a2a');rr(-84,y-14,168,28,14);g.fill()}g.fillStyle='#8a3ad0';g.font='900 50px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('EXP',0,-18);g.fillStyle='#f07a2a';g.font='900 56px sans-serif';g.fillText('×2',0,36)}
 else if(id==='drop2'){sh(()=>{rr(-76,-30,152,110,14);g.fillStyle=grad(-30,80,'#ff8ab0','#e0487a');g.fill()});rr(-86,-58,172,40,12);g.fillStyle=grad(-58,-18,'#ffa8c4','#ff6a98');g.fill();g.fillStyle='#ffe27a';g.fillRect(-14,-58,28,138);for(const q of [-1,1]){g.beginPath();g.ellipse(q*30,-74,34,20,q*.5,0,7);g.fill()}g.beginPath();g.arc(0,-66,14,0,7);g.fill();g.fillStyle='#fff';g.font='900 40px sans-serif';g.textAlign='center';g.fillText('×2',44,52)}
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
 else{let o={...base};if(p.slot==='hat')o.cosHat=p.id;else if(p.slot==='cape')o.cosCape=p.id;else if(p.slot==='wskin')o.wskin=p.id
  rig=Cat.build(o);rig.ph=0;sc.add(rig.root);poseCat(rig,pz({}),1,0,0,1,0,true);rig.root.updateMatrixWorld(true)
  obj=p.slot==='hat'?rig.cosHat:p.slot==='cape'?rig.cape:(rig.w[0]||rig.w[1])
  if(p.slot==='hat'){ry=.45;rx=.22}else if(p.slot==="cape"){ry=Math.PI+.3;rx=.08;obj.traverse(m=>{if(m.isMesh&&m.material&&(m.material.isMeshBasicMaterial||m.material.side===T.BackSide))m.visible=false})}else{rz=-.75;ry=.25}}
 if(!obj){if(rig)Cat.dispose(rig.root);if(cos)Cos3D.dispose(cos);return ctDraw2D(p.id)}
 if(rig){obj.updateMatrixWorld(true)}
 const piv=new T.Group;sc.add(piv);piv.attach(obj);if(rig){rig.root.visible=false;obj.quaternion.identity();obj.updateMatrixWorld(true)}
 let b0=new T.Box3().setFromObject(obj),c0=b0.getCenter(new T.Vector3());obj.position.sub(c0)
 piv.rotation.set(rx,ry,rz);piv.updateMatrixWorld(true)
 let bx=new T.Box3().setFromObject(obj),c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3()),h=Math.max(sz.x,sz.y)*.62+2
 let cam=new T.OrthographicCamera(c.x-h,c.x+h,c.y+h,c.y-h,1,4000);cam.position.set(c.x,c.y,1500);cam.lookAt(c.x,c.y,0)
 ctR.setClearColor(0,0);ctR.render(sc,cam);let url=ctR.domElement.toDataURL()
 if(rig){Cat.dispose(rig.root);Cat.dispose(piv)}if(cos)Cos3D.dispose(cos);return url}
// 特效：發光圓盤＋該特效的小圖樣
function ctAura(p){let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d');g.translate(128,128)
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
function cashThumb(p){if(CTH[p.id])return CTH[p.id];if(!CTQ.includes(p.id))CTQ.push(p.id);ctPump();return ''}
function ctPump(){if(ctBusy||!CTQ.length||typeof R3==='undefined'||!R3)return;ctBusy=true;setTimeout(()=>{let id=CTQ.shift(),p=cashItem(id);try{if(p)CTH[id]=p.slot&&!/^tag/.test(p.slot)?ctRender3D(p):ctDraw2D(id)}catch(e){CTH[id]='x'}ctBusy=false
 for(const im of document.querySelectorAll('img[data-th="'+id+'"]'))if(CTH[id]&&CTH[id]!=='x'){im.src=CTH[id];im.parentNode.classList.add('th')}
 ctPump()},16)}
const ctArt=(p,big)=>{let u=cashThumb(p);return '<span class="c2art'+(big?' big':'')+(u&&u!=='x'?' th':'')+'"><img data-th="'+p.id+'" src="'+(u&&u!=='x'?u:'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==')+'" alt=""><i>'+p.icon+'</i></span>'}
{const _card=cashCard;cashCard=function(p,sel){return _card(p,sel).replace('<span class="c2art"><i>'+p.icon+'</i></span>',ctArt(p))}}
{const _h=cashHTML;cashHTML=function(){let it=cashItem(cashSelected)||CASH_ITEMS[0],h=_h();return h.replace('<span class="c2art big"><i>'+it.icon+'</i></span>',ctArt(it,true))}}
document.head.insertAdjacentHTML('beforeend',`<style>
.c2art{position:relative;overflow:hidden}
.c2art img{position:absolute;inset:4%;width:92%;height:92%;object-fit:contain;opacity:0;transition:opacity .25s;filter:drop-shadow(0 3px 3px #0002)}
.c2art.th img{opacity:1}.c2art.th i{opacity:0}
.c2art i{transition:opacity .2s}
</style>`)

// ---------- GM 贈送的貓掌點：伺服器上有待領的就加進來並馬上存檔 ----------
async function cashClaim(){if(BS.offline||!BS.token||!BS.char||typeof cash==='undefined'||typeof rpc!=='function')return
 try{let r=await rpc('bs_grant_claim',{p_token:BS.token,p_id:BS.char});if(r&&r.pts>0){cash.pts+=r.pts;try{damage.push({x,y:y-150,n:'收到贈送 🐾 '+r.pts,t:clock,c:'#ffe27a'})}catch(e){}try{let f=(typeof fieldFrame!=='undefined'&&fieldFrame)||(typeof hubFrame!=='undefined'&&hubFrame);f&&f.contentWindow.townSay&&f.contentWindow.townSay('收到贈送的貓掌點 '+r.pts+' 點！',4,'#ffe27a')}catch(e){}save();if(modal)display()}}catch(e){}}
setTimeout(cashClaim,4000);setInterval(cashClaim,45000)
