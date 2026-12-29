// 主城六位商人分工：每位只做一件事（在 shopui.js 之後載入）
//   雜貨店 咪咪：補給（貓罐頭）
//   暹羅藥師 茉莉：限時增益藥水（經驗、金幣，用金幣買）
//   灰貓鐵匠 布蘭：強化裝備＋改造材料（混沌毛線球、金色鈴鐺）
//   黑貓商人 萊：回收（照稀有度一次賣多件、單件賣）
//   虎斑商店 波莉：裝備商（每天換一批，跟著你的等級）
//   徽章兌換 斑斑：用遠征徽章換流派套裝部件（新加的第六位）
const MER_KIND={'雜貨店 咪咪':'sup','暹羅藥師 茉莉':'buff','灰貓鐵匠 布蘭':'smith','黑貓商人 萊':'sell','虎斑商店 波莉':'gear','徽章兌換 斑斑':'exch'}
const MER_TABS={sup:[['sup','補給']],buff:[['buff','增益藥水']],smith:[['up','強化裝備'],['mat','改造材料']],sell:[['sell','回收']],gear:[['gear','今日裝備']],exch:[['exch','徽章兌換']]}
const MER_BUFF=[['gxp','📗','經驗藥水','打怪經驗 +30%',20],['ggold','🪙','招財藥水','打怪金幣 +50%',20]]
const merKind=()=>shopNpc&&(shopNpc.kind||MER_KIND[shopNpc.name])||null
const merBuffCost=k=>Math.round((k==='gxp'?800:600)+level*(k==='gxp'?45:30))
// 限時增益：經驗、金幣（遊戲進行中計時，跟商城的雙倍卷一樣存在 cash.buffs）
{const f=exGain;exGain=function(n){return f(typeof cash!=='undefined'&&cash.buffs&&cash.buffs.gxp>0?Math.round(n*1.3):n)}}
{const f=paraGain;paraGain=function(v){return f(typeof cash!=='undefined'&&cash.buffs&&cash.buffs.gxp>0?Math.round(v*1.3):v)}}
{const f=stat;stat=function(k,...a){let v=f(k,...a);if(k==='gold'&&typeof cash!=='undefined'&&cash.buffs&&cash.buffs.ggold>0)v+=50;return v}}
setInterval(()=>{if(typeof cash==='undefined'||!cash.buffs||modal)return;for(const [k,,n] of MER_BUFF)if(cash.buffs[k]>0){cash.buffs[k]=Math.max(0,cash.buffs[k]-1);if(!cash.buffs[k])try{say3d(n+'效果結束了')}catch{}}},1000)
const merLeft=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')

// 今日裝備：用日期當種子，同一天同等級看到的一樣；買過的記在存檔
function merDay(){let d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
// 每天只換一次貨：等級用「今天第一次看到時」的等級；傳說裝只有約 20% 的日子會出現
function merStock(){let day=merDay(),key=String(day)
 if(window.__merStock&&window.__merStock.key===key)return window.__merStock
 let lk='blue-stocklv-'+BS.char,lv=Math.max(1,level);try{let o=JSON.parse(localStorage.getItem(lk)||'null');if(o&&o.day===day)lv=o.lv;else localStorage.setItem(lk,JSON.stringify({day,lv}))}catch{}
 let seed=day*131+String(BS.char||'').length*7919+1,r=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648},R=Math.random
 for(let k=0;k<3;k++)r();let leg=r()<.2
 let items=[];Math.random=r;try{for(let i=0;i<6;i++){let it=makeItem(Math.max(1,lv+[-2,0,0,1,2,3][i]),i<2?1:i<5||!leg?2:3,.0);it.id='st'+day+'_'+i;items.push(it)}}finally{Math.random=R}
 return window.__merStock={key,day,items}}
const merPrice=it=>Math.max(200,Math.round(sellPrice(it)*([4,5,6,60,8][it.r]||5)))
function merBought(){try{return JSON.parse(localStorage.getItem('blue-stock-'+BS.char)||'{}')}catch{return {}}}

// 各分頁
function merBuffPane(){return '<div class="sp-grid">'+MER_BUFF.map(([k,ic,n,d,min])=>{let c=merBuffCost(k),left=cash.buffs&&cash.buffs[k]||0
 return '<div class="sp-item"><div class="sp-art mer-ic">'+ic+'</div><b>'+n+'</b><small>'+d+'，'+min+' 分鐘（只在遊戲進行中計時，可以累加）</small><span class="sp-own">'+(left>0?'效果剩 <b>'+merLeft(left)+'</b>':'目前沒有效果')+'</span><div class="sp-btns">'+shopBuy('merbuff',k,c,'喝一瓶')+'</div></div>'}).join('')+'</div><p class="sp-hint">藥水效果和商城的雙倍卷可以一起用。</p>'}
function merMatPane(){return '<div class="sp-grid">'+Object.entries(ORB).map(([k,o])=>'<div class="sp-item"><div class="sp-art">'+SHOP_ART[k]+'</div><b>'+o.n+'</b><small>'+o.d+'</small><span class="sp-own">持有 <b>'+orbs[k]+' 顆</b></span><div class="sp-btns">'+shopBuy('orb',k,k==='chaos'?300:1200,'買 1 顆')+'</div></div>').join('')+'</div><p class="sp-hint">買了之後，到「背包」點選裝備使用。</p>'}
function merSupPane(){return '<div class="sp-grid"><div class="sp-item"><div class="sp-art"><img src="'+artURL('can',0)+'" alt=""></div><b>貓罐頭</b><small>回復 45% 生命'+(touchUI?'':'（按 H 使用）')+'</small><span class="sp-own">持有 <b>'+potions+' 罐</b></span><div class="sp-btns">'+shopBuy('buy',1,50,'買 1 罐')+shopBuy('buy',10,450,'買 10 罐')+'</div></div></div><p class="sp-hint">強化裝備找灰貓鐵匠 布蘭，賣裝備找黑貓商人 萊。</p>'}
function merSellPane(){let L=bag.map((it,i)=>({it,i})).filter(o=>o.it&&o.it.slot)
 if(!L.length)return '<div class="sp-empty">背包裡沒有裝備可以賣。</div>'
 let byR=[0,1,2,3].map(r=>L.filter(o=>o.it.r===r&&o.it.cs==null))
 let head='<div class="mer-sellr">'+byR.map((g,r)=>{if(!g.length)return '';let t=g.reduce((n,o)=>n+sellPrice(o.it),0),c=window.__merSellR===r
  return '<button class="sp-go sm'+(r>=2?' warn':'')+'" data-mersellr="'+r+'" style="--rc:'+RARITY[r].c+'"><i></i>'+(c?'確認賣出 ':'')+RARITY[r].n+' '+g.length+' 件　'+SHOP_COIN+t.toLocaleString()+'</button>'}).join('')+'</div><small class="sp-hint">一次賣會跳過套裝部件；稀有以上要按兩次確認。</small>'
 return head+'<div class="sp-sell">'+L.map(({it,i})=>'<div class="sp-row"><img class="sp-ic" src="'+Cat.icon(it.slot,setOf(it),wkNow())+'" alt=""><div><b style="color:'+(it.r?RARITY[it.r].c:'inherit')+'">'+esc(it.name)+(it.up?' +'+it.up:'')+'</b><small>'+RARITY[it.r].n+'・'+SLOTS.find(s=>s[0]===it.slot)[1]+'・Lv.'+it.ilvl+'</small></div><button class="sp-buy sm" data-sell="'+i+'"><span>賣</span><span class="sp-p">'+SHOP_COIN+sellPrice(it).toLocaleString()+'</span></button></div>').join('')+'</div>'}
function merGearPane(){let S=merStock(),B=merBought(),got=B[S.key]||[]
 return '<p class="sp-hint">每天換一批，跟著你的等級。明天再來看看新貨！</p><div class="sp-sell">'+S.items.map((it,i)=>{let p=merPrice(it),sold=got.includes(i)
  let mods=Object.entries(it.mods||{}).slice(0,3).map(([k,v])=>{let a=AFFIX.find(a=>a[0]===k);return a?a[1]+' +'+v+a[4]:''}).filter(Boolean).join('・')
  return '<div class="sp-row'+(sold?' mer-sold':'')+'"><img class="sp-ic" src="'+Cat.icon(it.slot,setOf(it),wkNow())+'" alt=""><div><b style="color:'+(it.r?RARITY[it.r].c:'inherit')+'">'+esc(it.name)+'</b><small>'+RARITY[it.r].n+'・'+SLOTS.find(s=>s[0]===it.slot)[1]+'・Lv.'+it.ilvl+(mods?'・'+esc(mods):'')+'</small></div>'+(sold?'<span class="mer-tag">已買</span>':'<button class="sp-buy sm" data-mergear="'+i+'"'+(coins<p?' disabled':'')+'><span>買</span><span class="sp-p">'+SHOP_COIN+p.toLocaleString()+'</span></button>')+'</div>'}).join('')+'</div>'}
function merExchPane(){let c=exCur(),L=exsSets(),sid=exsShopSet!=null&&L.some(([,i])=>i===exsShopSet)?exsShopSet:L.length?L[0][1]:null
 return '<div class="exshop"><div class="h"><b>🏅 徽章兌換</b><span>持有 '+rdSave.badges+' 個・每件 '+EXS_BUY+' 個</span></div>'
  +(L.length?'<div class="row">'+L.map(([S,i])=>'<button class="'+(i===sid?'on':'')+'" data-exsset="'+i+'" style="--c:'+S[2]+'">'+S[0]+'</button>').join('')+'</div><div class="row">'+SLOTS.map(([s,n])=>'<button class="'+(s===exsShopSlot?'on':'')+'" data-exsslot="'+s+'">'+n+'</button>').join('')+'</div><div class="row"><button class="cta" data-exsbuy '+(rdSave.badges>=EXS_BUY?'':'disabled')+'>兌換 Lv.'+exsL(c)+' 部件</button>'+(sid!=null?'<small>'+esc(CSETS[sid][4])+'</small>':'')+'</div>':'<p class=note>一轉之後就能兌換自己職業的流派套裝。</p>')
  +(exsMsg?'<p class=note>'+esc(exsMsg)+'</p>':'')+'</div><p class="sp-hint">徽章從大遠征拿，難度越高拿越多。</p>'}

{const _h=shopHTML;shopHTML=function(){let K=merKind();if(!K)return _h()
 let tabs=MER_TABS[K];if(!tabs.some(t=>t[0]===shopTab))shopTab=tabs[0][0]
 let n=shopNpc
 let top='<div class="sp-top"><div class="sp-npc"><p>「'+esc(n.line||'歡迎光臨。')+'」</p></div><div class="sp-wallet">'+SHOP_COIN+'<b>'+coins.toLocaleString()+'</b></div></div>'
 let nav=tabs.length>1?'<nav class="sp-tabs">'+tabs.map(([k,t])=>'<button data-stab="'+k+'" class="'+(shopTab===k?'on':'')+'">'+t+'</button>').join('')+'</nav>':''
 let msg=note?'<div class="sp-note'+(/^⚠|碎掉|失敗/.test(note)?' bad':'')+'">'+note+'</div>':''
 let body=shopTab==='up'?shopUpPane():shopTab==='mat'?merMatPane():shopTab==='buff'?merBuffPane():shopTab==='sell'?merSellPane():shopTab==='gear'?merGearPane():shopTab==='exch'?merExchPane():merSupPane()
 return win(n.name,'',top+nav+msg+'<div class="sp-pane">'+body+'</div>'+MER_CSS,'')}}
{const _rc=rpgClick;rpgClick=function(b){let d=b.dataset
 if(d.merbuff){let k=d.merbuff,c=merBuffCost(k),B=MER_BUFF.find(x=>x[0]===k);if(coins<c){note='金幣不夠';sfx('fail')}else{coins-=c;cash.buffs[k]=(cash.buffs[k]||0)+B[4]*60;note='喝下'+B[2]+'，'+B[3]+'，剩 '+merLeft(cash.buffs[k]);sfx('coin')}save();display();return true}
 if(d.mersellr!=null){let r=+d.mersellr;if(r>=2&&window.__merSellR!==r){window.__merSellR=r;note='再按一次會把所有'+RARITY[r].n+'裝備賣掉（套裝部件不會賣）';display();return true}
  window.__merSellR=null;invSel=null;let g=0,n=0;bag=bag.filter(it=>{if(it&&it.slot&&it.r===r&&it.cs==null){g+=sellPrice(it);n++;return false}return true});coins+=g;note=n?'賣出 '+n+' 件，得到 '+g.toLocaleString()+' 金幣':'沒有可以賣的';if(g)sfx('coin');save();display();return true}
 if(d.mergear!=null){let i=+d.mergear,S=merStock(),it=S.items[i],B=merBought(),got=B[S.key]||[];if(!it||got.includes(i))return true;let p=merPrice(it)
  if(coins<p){note='金幣不夠';sfx('fail')}else if(bag.length>=BAG_MAX){note='背包滿了'}else{coins-=p;let c=JSON.parse(JSON.stringify(it));delete c.id;bag.push(c);if(typeof ensureIds==='function')ensureIds();got.push(i);B={[S.key]:got};try{localStorage.setItem('blue-stock-'+BS.char,JSON.stringify(B))}catch{}note='買了「'+it.name+'」';sfx('coin');save()}display();return true}
 if(d.stab)window.__merSellR=null
 return _rc(b)}}
// 第六位商人：徽章兌換 斑斑（主城第六間商店）
{const _a=window.hubAct;window.hubAct=id=>{if(id==='exch'){setTimeout(()=>{window.focus();shopNpc={name:'徽章兌換 斑斑',role:'shop',kind:'exch',line:'遠征帶回來的徽章，在我這裡換好東西喵！'};openPanel('shop')},0);return}return _a(id)}}
const MER_CSS='<style>.exshop{padding:calc(.8*var(--u));border-radius:calc(1.2*var(--u));background:#fff6e6;border:2px solid #e8cfae;display:flex;flex-direction:column;gap:6px}.exshop .h{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}.exshop .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.exshop .row button:not(.cta){padding:5px 12px;border:2px solid #e8cfae;border-radius:99px;background:#fff;font:inherit;font-weight:800;cursor:pointer;color:#5a3a2a}.exshop .row button.on{background:var(--c,#e8762a);color:#fff;border-color:var(--c,#e8762a)}.exshop .row small{opacity:.8}.mer-ic{font-size:40px;display:grid;place-items:center}.mer-sellr{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.mer-sellr .sp-go i{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--rc);margin-right:5px;vertical-align:0}.mer-sold{opacity:.55}.mer-tag{font-weight:900;color:#8a7a6a;padding:0 8px}</style>'

// 手機裝備詳細資料的位置（detwDock 在 rpg.js）
{let el=null;const ob=new MutationObserver(()=>{ob.disconnect();try{detwDock()}catch(e){}if(el)ob.observe(el,{childList:true,subtree:true})});const go=()=>{el=document.getElementById('menu');if(el)ob.observe(el,{childList:true,subtree:true});else setTimeout(go,500)};go()}
setInterval(()=>{try{if(document.querySelector('.wb .detw'))detwDock();else detwCover()}catch(e){}},250)
