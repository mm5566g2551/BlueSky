// 主城房子擺攤：租屋、取店名、上架、逛店購買、領收入；還有主城分流（1～5）
// 金幣和物品都由伺服器（bs_shop_*）搬，前端只顯示；每次成功後用伺服器回傳的背包和金幣蓋掉本機的。
// 在 trade.js 之後載入。
const SHOP_RENT=[0,600,1500,4000],SHOP_TN=['NPC 商店','一般地段','近傳送點','熱門地段'],SHOP_TC=['#9a8a7a','#5a8ab0','#2a9a6a','#d08a00']
// 分流以 1 為優先：每次進遊戲都從分流 1 開始，滿了才自動往下一個；換分流只在這次遊玩有效
window.SHOPS={ch:1,list:{},t:0,picked:false}
{const _c=hubConnect;hubConnect=function(){if(SHOPS.picked||HN.ws||HN.timer)return _c();SHOPS.picked=true;HN.want=true
 fetch('/mp/towns').then(r=>r.json()).then(j=>{let L=j.ch||[],mx=j.max||60,c=1;for(let i=0;i<5;i++)if((L[i]|0)<mx){c=i+1;break}SHOPS.ch=c;shopRefresh()}).catch(()=>{}).finally(()=>{if(HN.want)_c()})}}
let SHOPV=null,CHV=null
function shopPush(){try{if(hubFrame&&hubFrame.contentWindow)hubFrame.contentWindow.SHOPS_=SHOPS.list}catch{}}
async function shopRefresh(){if(BS.offline)return;try{let r=await rpc('bs_shop_list',{p_ch:SHOPS.ch});if(Array.isArray(r)){let m={};for(const s of r)m[s.h]=s;SHOPS.list=m;shopPush()}}catch{}}
setInterval(()=>{if(typeof hubOn==='function'&&hubOn()&&Date.now()-SHOPS.t>20000){SHOPS.t=Date.now();shopRefresh()}else shopPush()},2000)
// 有人開店、買東西時（同分流）更新招牌
window.shopPing=d=>{SHOPS.t=0;if(SHOPV&&SHOPV.h===d.h&&panel==='house')shopLoad()}
window.houseOpen=h=>setTimeout(()=>{window.focus();SHOPV={h:+h,data:null,msg:'',busy:0,name:'',days:1,pick:null,price:'',confirm:null};openPanel('house');shopLoad()},0)

async function shopLoad(){let V=SHOPV;if(!V)return
 if(BS.offline||!BS.token){V.data={error:'離線模式不能逛玩家商店'};if(panel==='house')display();return}
 let r;try{r=await rpc('bs_shop_get',{p_token:BS.token,p_char:BS.char,p_ch:SHOPS.ch,p_house:V.h})}catch(e){r={error:'連線失敗'}}
 if(SHOPV!==V)return;V.data=r||{error:'讀取失敗'};if(r&&r.n&&!V.name)V.name=r.n;if(panel==='house')display()}
async function shopDo(fn,args,okMsg){let V=SHOPV;if(!V||V.busy)return;V.busy=1;V.msg='處理中…';display()
 try{if(BS.offline||!BS.token)throw new Error('離線模式不能使用')
  save();cloudDirty=true;await cloudFlush(true)
  let r=await rpc(fn,{p_token:BS.token,p_char:BS.char,...args})
  if(!r||r.error){V.msg=r&&r.error||'失敗了，請再試一次';sfx('fail')}
  else{if(Array.isArray(r.bag))bag=r.bag;if(r.coins!=null)coins=+r.coins;if(r.trev)window.TRV=+r.trev
   if(typeof invSel!=='undefined')invSel=null;save();cloudDirty=true;cloudFlush(true)
   V.msg=typeof okMsg==='function'?okMsg(r):okMsg;V.confirm=null;sfx('coin');try{hubNet.send({t:'shop',h:V.h})}catch{}}
 }catch(e){V.msg=String(e.message||e)}
 V.busy=0;await shopLoad();SHOPS.t=0;shopRefresh();if(panel==='house')display()}

// 物品小卡
function shopCard(it,attr,extra,on){let rc=['#7a6a58','#2a78d0','#a88400','#d8640a','#94602a','#2aa860'],S=null
 try{S=it.cs==null&&typeof setOf==='function'?setOf(it):null}catch{}
 let mods=Object.entries(it.mods||{}).slice(0,3).map(([k,v])=>{let a=typeof AFFIX!=='undefined'&&AFFIX.find(a=>a[0]===k);return a?a[1]+' +'+v+a[4]:''}).filter(Boolean).join('・')
 return '<div class="hsit'+(on?' on':'')+'" style="--rc:'+(rc[it.r]||'#7a6a58')+'" '+(attr||'')+'><img src="'+Cat.icon(it.slot,S,typeof wkNow==='function'?wkNow():'')+'" alt=""><span><b>'+esc(it.name||'裝備')+(it.up?' +'+it.up:'')+'</b><small>'+(RARITY[it.r]?RARITY[it.r].n:'')+'・Lv.'+(it.ilvl||1)+(it.anc?'・遠古':'')+'</small>'+(mods?'<small class=md>'+esc(mods)+'</small>':'')+'</span>'+(extra||'')+'</div>'}
const shopLeft=t=>{let s=Math.max(0,(new Date(t)-Date.now())/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+' 天 '+h+' 小時':h?h+' 小時 '+m+' 分':m+' 分鐘'}

function houseHTML(){let V=SHOPV;if(!V)return win('玩家商店','','<p class=note>沒有選房子。</p>','')
 let d=V.data,title='房子 #'+V.h,sub='分流 '+SHOPS.ch
 if(!d)return win(title,sub,'<p class=note>讀取中…</p>','')
 if(d.error)return win(title,sub,'<p class=note>'+esc(d.error)+'</p>','<button class="ghost" data-hs-reload>再試一次</button>')
 let t=d.tier|0,rent=+d.rent||SHOP_RENT[t],badge='<span class="hstier" style="--tc:'+SHOP_TC[t]+'">'+SHOP_TN[t]+(t?'・租金 '+rent.toLocaleString()+' 金／天':'')+'</span>'
 let msg=V.msg?'<p class="hsmsg">'+esc(V.msg)+'</p>':''
 let mail=(d.mail||[]).reduce((a,m)=>({n:a.n+(m.items||[]).length,c:a.c+(+m.coins||0)}),{n:0,c:0})
 let mailH=mail.n||mail.c?'<div class="hsbox hsmail">📮 信箱：'+(mail.n?mail.n+' 件物品 ':'')+(mail.c?mail.c.toLocaleString()+' 金':'')+'（之前的店到期被別人租走，東西寄回來了）<button class="cta sm" data-hs-claim '+(V.busy?'disabled':'')+'>領取</button></div>':''
 let body='',foot=''
 if(!t)body='<div class="hsbox"><b>這棟是 NPC 的店</b><p class=note>NPC 的房子不能出租，找附近其他房子吧。</p></div>'
 else if(d.empty){
  let my=d.my&&d.my.live&&!(d.my.ch===SHOPS.ch&&d.my.h===V.h)?d.my:null
  body='<div class="hsempty"><i>🏠</i><b>出租中</b><small>'+badge+'</small></div>'
  if(my)body+='<div class="hsbox"><p class=note>你已經在 '+my.ch+' 分流開了「'+esc(my.n)+'」，一個角色只能開一間店。</p></div>'
  else{let cost=rent*V.days
   body+='<div class="hsbox hsform"><label>店名<input data-hs-name maxlength="12" placeholder="1～12 個字" value="'+esc(V.name)+'"></label>'
    +'<div class="hsdays">'+[1,3,7].map(n=>'<button class="'+(V.days===n?'cta':'ghost')+' sm" data-hs-days="'+n+'">'+n+' 天・'+(rent*n).toLocaleString()+' 金</button>').join('')+'</div>'
    +'<p class=note>租下後可以擺最多 8 件裝備，別人買走的錢會先存在店裡（收 5% 稅），你不在線上也能賣。租期到了以後別人才能租這間，沒拿回的東西會寄到你的信箱。</p></div>'
   foot='<button class="cta" data-hs-rent '+(V.busy||coins<cost?'disabled':'')+'>'+(coins<cost?'金幣不夠（'+cost.toLocaleString()+'）':'租下這間（'+cost.toLocaleString()+' 金）')+'</button>'}}
 else if(d.mine){title='🏪 '+d.n;sub=d.live?'剩 '+shopLeft(d.until):'已到期'
  let L=d.listings||[]
  body='<div class="hstop">'+badge+'<span class="hsearn">店裡的收入 <b>'+(+d.earn||0).toLocaleString()+'</b> 金<button class="cta sm" data-hs-claim '+(V.busy||!(+d.earn)&&!mail.n&&!mail.c?'disabled':'')+'>領取</button></span></div>'
   +'<div class="hsbox hsform"><label>店名<input data-hs-name maxlength="12" value="'+esc(V.name)+'"></label><button class="ghost sm" data-hs-rename '+(V.busy?'disabled':'')+'>改名</button>'
   +'<div class="hsdays">續租：'+[1,3,7].map(n=>'<button class="ghost sm" data-hs-renew="'+n+'" '+(V.busy||coins<rent*n?'disabled':'')+'>'+n+' 天・'+(rent*n).toLocaleString()+'</button>').join('')+'</div></div>'
   +'<h4 class="hsh">店裡的東西 '+L.length+' / 8</h4><div class="hslist">'+(L.length?L.map(l=>shopCard(l.it,'','<em class=pr>'+(+l.p).toLocaleString()+' 金</em><button class="ghost sm" data-hs-take="'+esc(l.k)+'" '+(V.busy?'disabled':'')+'>下架</button>')).join(''):'<p class=note>還沒擺東西。</p>')+'</div>'
  if(d.live&&L.length<8){if(typeof ensureIds==='function')ensureIds()
   let bagEq=bag.filter(i=>i&&i.slot&&i.id)
   body+='<h4 class="hsh">上架 <small>點一件背包裡的裝備，輸入價格</small></h4><div class="hslist hsbag">'+(bagEq.length?bagEq.map(it=>shopCard(it,'data-hs-pick="'+esc(it.id)+'" role="button" tabindex="0"','',V.pick===it.id)).join(''):'<p class=note>背包裡沒有裝備。</p>')+'</div>'
   if(V.pick){let it=bag.find(i=>i.id===V.pick);if(it)body+='<div class="hsbox hsput">'+shopCard(it)+'<label>價格<input data-hs-price inputmode="numeric" placeholder="金幣" value="'+esc(V.price)+'"></label><small class=note>參考：賣給 NPC '+(typeof sellPrice==='function'?sellPrice(it).toLocaleString():'?')+' 金</small><button class="cta sm" data-hs-put '+(V.busy?'disabled':'')+'>上架</button></div>'}}
  if((d.log||[]).length)body+='<h4 class="hsh">最近賣出</h4><ul class="hslog">'+d.log.map(g=>'<li>'+esc(g.b||'有人')+' 買了 '+esc(g.n||'裝備')+'　<b>'+(+g.p).toLocaleString()+' 金</b></li>').join('')+'</ul>'}
 else{title='🏪 '+d.n;sub='店主 '+esc(d.o||'')
  let L=d.listings||[]
  body='<div class="hstop">'+badge+'<span>你的金幣 <b>'+coins.toLocaleString()+'</b></span></div><div class="hslist">'+(L.length?L.map(l=>{let p=+l.p,c=V.confirm===l.k
   return shopCard(l.it,'','<em class=pr>'+p.toLocaleString()+' 金</em><button class="'+(c?'cta':'ghost')+' sm" data-hs-buy="'+esc(l.k)+'" data-p="'+p+'" '+(V.busy||coins<p?'disabled':'')+'>'+(coins<p?'金幣不夠':c?'確認購買':'購買')+'</button>')}).join(''):'<p class=note>店主還沒擺東西。</p>')+'</div>'}
 return win(title,sub,'<div class="hsw">'+msg+mailH+body+'</div>'+SHOP_CSS,foot||'<button class="ghost" data-hs-reload>重新整理</button>')}

// 分流面板
function chHTML(){let L=CHV&&CHV.ch||[],mx=CHV&&CHV.max||60
 let rows=[1,2,3,4,5].map(c=>{let n=L[c-1]|0,full=n>=mx,on=c===SHOPS.ch
  return '<button class="hsch'+(on?' on':'')+'" data-ch="'+c+'" '+(on||full?'disabled':'')+'><b>分流 '+c+'</b><i class=bar><u style="width:'+Math.min(100,n/mx*100)+'%"></u></i><small>'+(CHV?n+' 人':'…')+(on?'・目前':'')+(full?'・已滿':'')+'</small></button>'}).join('')
 return win('主城分流','目前在分流 '+SHOPS.ch,'<div class="hsw"><p class=note>每個分流的玩家和玩家商店是分開的。換分流後會看到那個分流的人和店。</p><div class="hschs">'+rows+'</div></div>'+SHOP_CSS,'<button class="ghost" data-ch-reload>重新整理</button>')}
async function chLoad(){try{let r=await fetch('/mp/towns');CHV=await r.json()}catch{CHV={ch:[0,0,0,0,0],max:60}}if(panel==='ch')display()}
function chSwitch(c){c=Math.max(1,Math.min(5,c|0));if(c===SHOPS.ch)return;SHOPS.ch=c;SHOPS.picked=true
 SHOPS.list={};shopPush();SHOPS.t=0;shopRefresh()
 try{let f=hubFrame&&hubFrame.contentWindow;if(f&&f.NET_&&f.NET_.peers)for(const id of Object.keys(f.NET_.peers))f.netOn&&f.netOn({t:'gone',id})}catch{}
 if(HN.ws||HN.want){hubDisconnect();setTimeout(hubConnect,200)}
 try{hubFrame.contentWindow.townSay('換到分流 '+c,2.4,'#c8f0ff')}catch{}openPanel('')}

{const _h=panelHTML;panelHTML=function(){return panel==='house'?houseHTML():panel==='ch'?chHTML():_h()}}
{const _o=window.hubOpen;window.hubOpen=k=>{if(k==='ch'){setTimeout(()=>{window.focus();CHV=null;openPanel('ch');chLoad()},0);return}return _o(k)}}
addEventListener('input',e=>{let t=e.target;if(!SHOPV||!t||!t.dataset)return;if(t.dataset.hsName!=null)SHOPV.name=t.value;if(t.dataset.hsPrice!=null){t.value=t.value.replace(/\D/g,'').slice(0,8);SHOPV.price=t.value}},true)
addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-hs-reload],[data-hs-days],[data-hs-rent],[data-hs-rename],[data-hs-renew],[data-hs-take],[data-hs-pick],[data-hs-put],[data-hs-buy],[data-hs-claim],[data-ch],[data-ch-reload]');if(!b||b.disabled)return
 let d=b.dataset;if(d.ch!=null||d.chReload!=null){e.preventDefault();e.stopPropagation();if(d.chReload!=null){CHV=null;display();chLoad()}else chSwitch(+d.ch);return}
 let V=SHOPV;if(!V)return;e.preventDefault();e.stopPropagation();if(V.busy)return
 let nm=()=>(V.name||'').trim()
 if(d.hsReload!=null){V.msg='';shopLoad();return}
 if(d.hsDays){V.days=+d.hsDays;display();return}
 if(d.hsRent!=null){if(!nm()){V.msg='先幫店取個名字';display();return}shopDo('bs_shop_rent',{p_ch:SHOPS.ch,p_house:V.h,p_name:nm(),p_days:V.days},r=>'租下來了！花了 '+(+r.cost).toLocaleString()+' 金，開始擺東西吧');return}
 if(d.hsRename!=null){if(!nm()){V.msg='店名不能空白';display();return}shopDo('bs_shop_rename',{p_ch:SHOPS.ch,p_house:V.h,p_name:nm()},'店名改好了');return}
 if(d.hsRenew){shopDo('bs_shop_rent',{p_ch:SHOPS.ch,p_house:V.h,p_name:nm()||(V.data&&V.data.n)||'我的店',p_days:+d.hsRenew},r=>'續租了，花了 '+(+r.cost).toLocaleString()+' 金');return}
 if(d.hsTake){shopDo('bs_shop_take',{p_ch:SHOPS.ch,p_house:V.h,p_k:d.hsTake},'下架了，放回背包');return}
 if(d.hsPick){V.pick=V.pick===d.hsPick?null:d.hsPick;let it=bag.find(i=>i.id===V.pick);if(it&&!V.price&&typeof sellPrice==='function')V.price=String(sellPrice(it)*3);display();return}
 if(d.hsPut!=null){let p=+V.price;if(!V.pick||!(p>0)){V.msg='輸入價格';display();return}let id=V.pick;V.pick=null;V.price='';shopDo('bs_shop_put',{p_ch:SHOPS.ch,p_house:V.h,p_item:id,p_price:p},'上架了');return}
 if(d.hsBuy){if(V.confirm!==d.hsBuy){V.confirm=d.hsBuy;V.msg='再按一次「確認購買」會用掉 '+(+d.p).toLocaleString()+' 金';display();return}shopDo('bs_shop_buy',{p_ch:SHOPS.ch,p_house:V.h,p_k:d.hsBuy,p_price:+d.p},r=>'買到了：'+((r.got&&r.got.name)||'裝備')+'，已經放進背包');return}
 if(d.hsClaim!=null){shopDo('bs_shop_claim',{},r=>'領到 '+(+r.got||0).toLocaleString()+' 金'+(r.items?'、'+r.items+' 件物品':''));return}
},true)
// 關掉商店面板時清掉狀態
{const _o=openPanel;openPanel=function(n){if(n!=='house')SHOPV=null;return _o(n)}}
const SHOP_CSS='<style>.hsw{display:flex;flex-direction:column;gap:10px}.hsmsg{margin:0;padding:6px 10px;border-radius:10px;background:#fff1de;color:#8a4a1a;font-weight:800;text-align:center}.hsbox{padding:10px;border-radius:12px;background:#fff6e6;border:2px solid #e8cfae}.hsmail{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-weight:800;background:#eefaf0;border-color:#a8dcb0}.hstier{display:inline-block;padding:2px 9px;border-radius:99px;background:#fff;border:2px solid var(--tc);color:var(--tc);font-weight:900;font-size:.85em}.hsempty{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px}.hsempty i{font-style:normal;font-size:38px}.hsempty b{font-size:1.5em;color:#c8602a;letter-spacing:.1em}.hsform{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.hsform label,.hsput label{display:flex;gap:6px;align-items:center;font-weight:800}.hsform input,.hsput input{font:inherit;padding:5px 8px;border-radius:9px;border:2px solid #e8cfae;width:11em;max-width:60vw}.hsform .note{flex-basis:100%;margin:0}.hsdays{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-weight:800}.hstop{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}.hsearn{display:flex;gap:6px;align-items:center;font-weight:800}.hsh{margin:2px 0 0}.hsh small{font-weight:600;opacity:.7}.hslist{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:6px}.hsit span{min-width:7em}.hsbag{max-height:30vh;overflow:auto}.hsit{display:flex;gap:7px;align-items:center;padding:5px 8px;border:2px solid var(--rc);border-radius:11px;background:#fff;min-width:0;cursor:default}.hsit[data-hs-pick]{cursor:pointer}.hsit.on{background:#fff1de;box-shadow:0 0 0 2px #ff9a4a}.hsit img{width:36px;height:36px;flex:none}.hsit span{min-width:0;flex:1}.hsit b{display:block;color:var(--rc);font-size:.9em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hsit small{display:block;font-size:.75em;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hsit .pr{font-style:normal;font-weight:900;color:#c87a00;white-space:nowrap}.hsput{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.hsput .hsit{flex:1 1 220px}.hslog{margin:0;padding-left:1.2em;font-size:.9em}.hschs{display:flex;flex-direction:column;gap:6px}.hsch{display:grid;grid-template-columns:5em 1fr auto;gap:10px;align-items:center;padding:8px 12px;border-radius:12px;border:2px solid #e8cfae;background:#fff;font:inherit;cursor:pointer;text-align:left}.hsch.on{border-color:#ff9a4a;background:#fff1de}.hsch .bar{display:block;height:8px;border-radius:9px;background:#eee0d0;overflow:hidden}.hsch .bar u{display:block;height:100%;background:#5ad07a}.hsch small{font-weight:800;color:#8a6a4a}body.vport .hslist{grid-template-columns:1fr}body.vport .hsit .pr{font-size:.85em}</style>'
