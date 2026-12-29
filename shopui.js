// 新版商店介面：分成「補給／強化／賣出」三頁，每頁只做一件事
let shopTab='sup',shopSlot=null
const SHOP_COIN='<svg class="sp-c" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.5" fill="#ffc83a" stroke="#b07a10" stroke-width="1.6"/><circle cx="10" cy="10" r="5" fill="none" stroke="#e8a010" stroke-width="1.4"/></svg>'
const SHOP_ART={
 chaos:'<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="20" fill="#ff8a5a" stroke="#8a3a20" stroke-width="3"/><path d="M16 28c10 4 22 4 32-2M14 38c12 5 24 5 36-1M24 15c-4 10-4 26 2 38M40 15c4 12 3 26-3 38" fill="none" stroke="#ffd0b0" stroke-width="2.4" stroke-linecap="round"/><path d="M50 22c6-4 8 2 4 6" fill="none" stroke="#8a3a20" stroke-width="2.6" stroke-linecap="round"/></svg>',
 exalt:'<svg viewBox="0 0 64 64"><path d="M32 10c-11 0-17 9-17 20v10l-5 7h44l-5-7V30c0-11-6-20-17-20z" fill="#ffc52e" stroke="#9a6a08" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="52" r="5" fill="#ffc52e" stroke="#9a6a08" stroke-width="3"/><path d="M23 26c1-5 4-8 8-9" fill="none" stroke="#fff3c0" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="8" r="3" fill="#9a6a08"/></svg>'
}
function shopUpFor(s){let it=gear[s];return it}
function shopHTML(){
 let n=shopNpc&&shopNpc.role==='shop'?shopNpc:(maps[mapId].npcs||[]).find(v=>v.role==='shop')||{name:'商人',line:'歡迎光臨。'}
 let commons=bag.map((it,i)=>({it,i})).filter(o=>o.it.r===0)
 let tabs=[['sup','補給'],['up','強化裝備'],['sell','賣出'+(commons.length?'<em>'+commons.length+'</em>':'')]]
 let top='<div class="sp-top"><div class="sp-npc"><p>「'+esc(n.line)+'」</p></div><div class="sp-wallet">'+SHOP_COIN+'<b>'+coins.toLocaleString()+'</b></div></div>'
 let nav='<nav class="sp-tabs">'+tabs.map(([k,t])=>'<button data-stab="'+k+'" class="'+(shopTab===k?'on':'')+'">'+t+'</button>').join('')+'</nav>'
 let msg=note?'<div class="sp-note">'+note+'</div>':''
 let body=shopTab==='up'?shopUpPane():shopTab==='sell'?shopSellPane(commons):shopSupPane()
 return win(n.name,'',top+nav+msg+'<div class="sp-pane">'+body+'</div>','')
}
function shopBuy(attr,val,price,label){return '<button class="sp-buy" data-'+attr+'="'+val+'"'+(coins<price?' disabled':'')+'><span>'+label+'</span><span class="sp-p">'+SHOP_COIN+price.toLocaleString()+'</span></button>'}
function shopSupPane(){
 let card=(art,name,desc,own,btns)=>'<div class="sp-item"><div class="sp-art">'+art+'</div><b>'+name+'</b><small>'+desc+'</small><span class="sp-own">持有 <b>'+own+'</b></span><div class="sp-btns">'+btns+'</div></div>'
 return '<div class="sp-grid">'
  +card('<img src="'+artURL('can',0)+'" alt="">','貓罐頭','回復 45% 生命'+(touchUI?'':'（按 H 使用）'),potions+' 罐',shopBuy('buy',1,50,'買 1 罐')+shopBuy('buy',10,450,'買 10 罐'))
  +Object.entries(ORB).map(([k,o])=>card(SHOP_ART[k],o.n,o.d,orbs[k]+' 顆',shopBuy('orb',k,k==='chaos'?300:1200,'買 1 顆'))).join('')
  +'</div><p class="sp-hint">毛線球和鈴鐺買了之後，到「背包」點選裝備使用。</p>'
}
function shopUpPane(){
 let has=SLOTS.filter(([s])=>gear[s])
 if(!has.length)return '<div class="sp-empty">身上還沒有裝備，先去打怪撿裝備吧！</div>'
 if(!gear[shopSlot])shopSlot=has[0][0]
 let list='<div class="sp-slots">'+SLOTS.map(([s,nm])=>{let it=gear[s]
  if(!it)return '<div class="sp-slot none"><span class="sp-ic"></span><div><b>'+nm+'</b><small>沒有裝備</small></div></div>'
  return '<button class="sp-slot r'+it.r+(s===shopSlot?' on':'')+'" data-sslot="'+s+'"><img class="sp-ic" src="'+Cat.icon(it.slot,setOf(it),wkNow())+'" alt=""><div><b>'+esc(it.name)+'</b><small>'+nm+'</small></div><em>+'+(it.up||0)+'</em></button>'}).join('')+'</div>'
 let it=gear[shopSlot],B=BASESTAT[it.slot],up=it.up||0,max=up>=UP_MAX
 let now=baseOf(it),nxt=Math.round(it.base*upMul(up+1)),risky=!max&&up>=UP_SAFE,prot=risky&&cash.items&&cash.items.protect>0,safeT=risky?'<small class="sp-safe" style="color:#e0485a">'+(prot?'失敗時自動用掉 1 張精煉保護券（持有 '+cash.items.protect+'）':'⚠ 失敗裝備會碎掉！（商城有精煉保護券）')+'</small>':'<small class="sp-safe">失敗只扣金幣，不會降級</small>',rate=max?100:UPCHANCE[up],cost=max?0:upCost(it)
 let pips='<div class="sp-pips">'+Array.from({length:UP_MAX},(_,i)=>'<i class="'+(i<up?'on':i===up&&!max?'nx':'')+'"></i>').join('')+'</div>'
 let rc=rate>=80?'#4ab05a':rate>=50?'#f09a2a':'#e0485a'
 let det='<div class="sp-detail r'+it.r+'"><div class="sp-dh"><img class="sp-big" src="'+Cat.icon(it.slot,setOf(it),wkNow())+'" alt=""><div><b>'+esc(it.name)+' <span>+'+up+'</span></b><small>'+RARITY[it.r].n+'・'+SLOTS.find(s=>s[0]===it.slot)[1]+'・Lv.'+it.ilvl+'</small>'+pips+'</div></div>'
 if(max)det+='<div class="sp-max">已經精煉到 +'+UP_MAX+'，最強了！</div>'
 else det+='<div class="sp-cmp"><div><small>'+B[1]+'</small><b>'+now+B[2]+'</b></div><span>▶</span><div class="up"><small>強化後</small><b>'+nxt+B[2]+'</b></div></div>'+(upDRof({slot:it.slot,up:up+1})>0?'<p class="sp-dr">🛡 精煉減傷 '+Math.round(upDRof(it)*100)+'% ▶ '+Math.round(upDRof({slot:it.slot,up:up+1})*100)+'%</p>':'')
  +'<div class="sp-odds"><div class="sp-ring" style="--p:'+rate+';--rc:'+rc+'"><b>'+rate+'%</b><small>成功率</small></div><div class="sp-cost"><small>需要金幣</small><b>'+SHOP_COIN+cost.toLocaleString()+'</b>'+safeT+'</div></div>'
  +'<button class="sp-go" data-up="'+shopSlot+'"'+(coins<cost?' disabled':'')+'>'+(coins<cost?'金幣不夠':(risky&&!prot&&upArm===shopSlot?'確定冒險精煉到 +':'精煉到 +')+(up+1))+'</button>'
 return '<div class="sp-upg">'+list+det+'</div></div>'
}
function shopSellPane(commons){
 if(!commons.length)return '<div class="sp-empty">背包裡沒有普通裝備可以賣。<br><small>魔法以上的裝備請到「背包」個別賣出，避免賣錯。</small></div>'
 let total=commons.reduce((n,o)=>n+sellPrice(o.it),0)
 return '<div class="sp-sellhead"><span>普通裝備 <b>'+commons.length+'</b> 件</span><button class="sp-go sm" data-sellall>全部賣出　'+SHOP_COIN+total.toLocaleString()+'</button></div><div class="sp-sell">'
  +commons.map(({it,i})=>'<div class="sp-row"><img class="sp-ic" src="'+Cat.icon(it.slot,setOf(it),wkNow())+'" alt=""><div><b>'+esc(it.name)+(it.up?' +'+it.up:'')+'</b><small>'+SLOTS.find(s=>s[0]===it.slot)[1]+'・Lv.'+it.ilvl+'</small></div><button class="sp-buy sm" data-sell="'+i+'"><span>賣</span><span class="sp-p">'+SHOP_COIN+sellPrice(it).toLocaleString()+'</span></button></div>').join('')+'</div>'
}
{const _rc=rpgClick;rpgClick=function(b){let d=b.dataset
 if(d.stab){shopTab=d.stab;note='';display();return true}
 if(d.sslot){shopSlot=d.sslot;note='';display();return true}
 return _rc(b)}}
{const _op=openPanel;openPanel=function(name){if(name==='shop'&&panel!=='shop'){shopTab='sup';note=''}return _op(name)}}
document.head.insertAdjacentHTML('beforeend',`<style>
.sp-top{display:flex;align-items:center;gap:calc(1*var(--u));margin-bottom:calc(.8*var(--u))}
.sp-npc{flex:1;min-width:0;background:var(--card);border:calc(.16*var(--u)) solid var(--line);border-radius:calc(1.2*var(--u));padding:calc(.6*var(--u)) calc(1*var(--u));position:relative}
.sp-npc b{font-size:calc(1*var(--u));color:var(--or)}.sp-npc p{margin:.1em 0 0;font:800 calc(1.15*var(--u))/1.45 var(--f);color:var(--ink)}
.sp-wallet{display:flex;align-items:center;gap:.4em;padding:calc(.5*var(--u)) calc(1.1*var(--u));background:linear-gradient(#fff6d8,#ffe7a8);border:calc(.16*var(--u)) solid #d8a030;border-radius:9em;font-size:calc(1.3*var(--u));color:#7a4a10;white-space:nowrap}
.sp-c{width:1.1em;height:1.1em;flex:none;vertical-align:-.15em}
.sp-tabs{display:flex;gap:calc(.4*var(--u));padding:calc(.3*var(--u));background:#f3e3cf;border-radius:9em;margin-bottom:calc(.9*var(--u))}
.sp-tabs button{flex:1;padding:calc(.55*var(--u)) 0;font:900 calc(1.12*var(--u)) var(--f);color:var(--mute);background:transparent;border:0;border-radius:9em;cursor:pointer}
.sp-tabs button.on{background:#fff;color:var(--ink);box-shadow:0 calc(.15*var(--u)) calc(.4*var(--u)) #8a564033}
.sp-tabs em{font-style:normal;margin-left:.4em;padding:0 .5em;font-size:.8em;color:#fff;background:var(--pink);border-radius:9em}
.sp-note{margin:0 0 calc(.8*var(--u));padding:calc(.45*var(--u)) calc(1*var(--u));font-weight:800;font-size:calc(1*var(--u));color:#2a6a3a;background:#e4f6e4;border-radius:calc(.8*var(--u));text-align:center}
.sp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(calc(15*var(--u)),1fr));gap:calc(.9*var(--u))}
.sp-item{display:flex;flex-direction:column;align-items:center;text-align:center;gap:calc(.3*var(--u));padding:calc(1*var(--u)) calc(.9*var(--u));background:var(--card);border:calc(.16*var(--u)) solid var(--line);border-radius:calc(1.4*var(--u))}
.sp-art{width:calc(5.4*var(--u));height:calc(5.4*var(--u));display:grid;place-items:center;background:radial-gradient(circle,#fff 30%,#fbe9d4);border-radius:50%;margin-bottom:calc(.2*var(--u))}
.sp-art img,.sp-art svg{width:72%;height:72%}
.sp-item>b{font-size:calc(1.25*var(--u))}.sp-item>small{color:var(--mute);font-size:calc(.95*var(--u));line-height:1.4;min-height:2.8em}
.sp-own{font-size:calc(.95*var(--u));color:var(--mute)}.sp-own b{color:var(--ink)}
.sp-btns{display:flex;gap:calc(.4*var(--u));width:100%;margin-top:auto;padding-top:calc(.3*var(--u))}
.sp-buy{flex:1;display:flex;flex-direction:column;align-items:center;gap:.1em;padding:calc(.45*var(--u)) calc(.4*var(--u));font:900 calc(1*var(--u)) var(--f);color:#fff;background:var(--or);border:calc(.16*var(--u)) solid var(--edge);border-radius:calc(1*var(--u));box-shadow:0 calc(.2*var(--u)) 0 #b85a22;cursor:pointer}
.sp-buy .sp-p{display:flex;align-items:center;gap:.25em;padding:.05em .6em;background:#fff;color:#7a4a10;border-radius:9em;font-size:.92em}
.sp-buy:active{transform:translateY(calc(.15*var(--u)));box-shadow:0 calc(.05*var(--u)) 0 #b85a22}
.sp-buy:disabled,.sp-go:disabled{filter:grayscale(1);opacity:.55;cursor:default}
.sp-buy.sm{flex:none;flex-direction:row;gap:.5em;padding:calc(.3*var(--u)) calc(.7*var(--u))}
.sp-hint{margin:calc(.8*var(--u)) 0 0;text-align:center;color:var(--mute);font-size:calc(.95*var(--u))}
.sp-upg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:calc(1*var(--u))}
.sp-slots{display:flex;flex-direction:column;gap:calc(.4*var(--u))}
.sp-slot{display:flex;align-items:center;gap:calc(.6*var(--u));padding:calc(.4*var(--u)) calc(.7*var(--u));text-align:left;font-family:var(--f);color:var(--ink);background:var(--card);border:calc(.16*var(--u)) solid var(--line);border-left:calc(.5*var(--u)) solid var(--rc,var(--line));border-radius:calc(1*var(--u));cursor:pointer}
.sp-slot.on{background:#fff3e2;border-color:var(--or);border-left-color:var(--rc,var(--or));box-shadow:0 0 0 calc(.15*var(--u)) #f08a3a55}
.sp-slot.none{opacity:.5;cursor:default}
.sp-slot div{flex:1;min-width:0}.sp-slot b{display:block;font-size:calc(1*var(--u));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sp-slot small{color:var(--mute);font-size:calc(.85*var(--u))}
.sp-slot em{font-style:normal;font-weight:900;font-size:calc(1.05*var(--u));color:var(--or)}
.sp-ic{width:calc(2.8*var(--u));height:calc(2.8*var(--u));flex:none;border-radius:calc(.7*var(--u));background:#fbe9d4}
.sp-detail{display:flex;flex-direction:column;gap:calc(.9*var(--u));padding:calc(1.1*var(--u));background:var(--card);border:calc(.18*var(--u)) solid var(--rc,var(--line));border-radius:calc(1.4*var(--u))}
.sp-dh{display:flex;gap:calc(.9*var(--u));align-items:center}
.sp-big{width:calc(5*var(--u));height:calc(5*var(--u));border-radius:calc(1*var(--u));background:radial-gradient(circle,#fff 30%,#fbe9d4)}
.sp-dh b{font-size:calc(1.35*var(--u))}.sp-dh b span{color:var(--or)}.sp-dh small{display:block;color:var(--mute);font-size:calc(.92*var(--u))}
.sp-pips{display:flex;gap:calc(.25*var(--u));margin-top:calc(.4*var(--u))}
.sp-note.bad{background:#ffe6e6!important;color:#b02a3a!important;border-color:#f3b0b8!important}.sp-dr{margin:calc(.3*var(--u)) 0 0;font-size:calc(.95*var(--u));color:#5a7ad0;text-align:center}.sp-pips i:nth-child(n+11){outline:1px solid #e0485a55}.sp-pips{flex-wrap:wrap}.sp-pips i{width:calc(.85*var(--u));height:calc(.55*var(--u));border-radius:9em;background:#ecdcc8}
.sp-pips i.on{background:linear-gradient(90deg,#ffb04a,#f07a2a)}.sp-pips i.nx{background:#ffd8a8;animation:sppulse 1s ease-in-out infinite}
@keyframes sppulse{50%{background:#ffb060}}
.sp-cmp{display:flex;align-items:center;justify-content:center;gap:calc(1.2*var(--u));padding:calc(.7*var(--u));background:#fbf1e4;border-radius:calc(1*var(--u))}
.sp-cmp div{text-align:center}.sp-cmp small{display:block;color:var(--mute);font-size:calc(.85*var(--u))}.sp-cmp b{font-size:calc(1.6*var(--u))}.sp-cmp .up b{color:#2a9a4a}.sp-cmp span{color:var(--or);font-size:calc(1.1*var(--u))}
.sp-odds{display:flex;align-items:center;gap:calc(1.2*var(--u))}
.sp-ring{width:calc(6*var(--u));height:calc(6*var(--u));flex:none;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle,var(--card) 60%,transparent 61%),conic-gradient(var(--rc) calc(var(--p)*1%),#ecdcc8 0)}
.sp-ring b{font-size:calc(1.4*var(--u));color:var(--rc)}.sp-ring small{font-size:calc(.75*var(--u));color:var(--mute)}
.sp-cost small{display:block;color:var(--mute);font-size:calc(.88*var(--u))}.sp-cost b{display:flex;align-items:center;gap:.3em;font-size:calc(1.5*var(--u));color:#7a4a10}.sp-cost .sp-safe{margin-top:.2em;color:#2a8a4a}
.sp-go{width:100%;padding:calc(.7*var(--u));font:900 calc(1.3*var(--u)) var(--f);color:#fff;background:linear-gradient(#ffa24a,#f07a2a);border:calc(.2*var(--u)) solid var(--edge);border-radius:9em;box-shadow:0 calc(.25*var(--u)) 0 #b85a22;cursor:pointer}
.sp-go.sm{width:auto;display:flex;align-items:center;gap:.4em;padding:calc(.45*var(--u)) calc(1.2*var(--u));font-size:calc(1.05*var(--u))}
.sp-max{padding:calc(1.2*var(--u));text-align:center;font-weight:900;font-size:calc(1.2*var(--u));color:var(--or);background:#fff3e2;border-radius:calc(1*var(--u))}
.sp-empty{padding:calc(3*var(--u)) calc(1*var(--u));text-align:center;font-weight:800;font-size:calc(1.15*var(--u));color:var(--mute)}.sp-empty small{font-weight:600;font-size:.85em}
.sp-sellhead{display:flex;align-items:center;justify-content:space-between;margin-bottom:calc(.7*var(--u));font-weight:800;font-size:calc(1.05*var(--u))}
.sp-sell{display:flex;flex-direction:column;gap:calc(.4*var(--u))}
.sp-row{display:flex;align-items:center;gap:calc(.7*var(--u));padding:calc(.4*var(--u)) calc(.7*var(--u));background:var(--card);border:calc(.16*var(--u)) solid var(--line);border-radius:calc(1*var(--u))}
.sp-row div{flex:1;min-width:0}.sp-row b{display:block;font-size:calc(1*var(--u))}.sp-row small{color:var(--mute);font-size:calc(.85*var(--u))}
@media (max-aspect-ratio:1/1){.sp-upg{grid-template-columns:1fr}.sp-slots{flex-direction:row;flex-wrap:wrap}.sp-slot{flex:1 1 45%}}
</style>`)
