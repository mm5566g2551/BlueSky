// 測試商城：資料只存在此瀏覽器，不與正式帳號、遊戲存檔或實際金流相連。
const CASH_CATALOG=[
 {id:'starhood',cat:'服裝',name:'星夜貓兜帽',icon:'🌟',price:400,desc:'綴有星星的貓耳兜帽。',type:'造型提案'},
 {id:'cloudcape',cat:'服裝',name:'雲朵披風',icon:'☁️',price:500,desc:'輕盈的雲朵造型披風。',type:'造型提案'},
 {id:'fishwand',cat:'武器外觀',name:'鮮魚魔法杖',icon:'🐟',price:450,desc:'冒險時隨身攜帶的鮮魚法杖。',type:'造型提案'},
 {id:'pawglow',cat:'特效',name:'貓掌閃耀特效',icon:'🐾',price:300,desc:'腳邊閃耀的貓掌光芒。',type:'特效提案'},
 {id:'kitten',cat:'寵物',name:'漂浮小貓',icon:'🐈',price:600,desc:'在身邊陪伴的小貓。',type:'寵物提案'},
 {id:'cloudmount',cat:'坐騎',name:'雲朵坐騎',icon:'🌤️',price:800,desc:'乘著雲朵展開冒險。',type:'坐騎提案'},
 {id:'catpack',cat:'便利道具',name:'貓掌背包',icon:'🎒',price:350,desc:'貓掌圖案的冒險背包。',type:'道具提案'}
]
const CASH_CATS=['推薦','服裝','武器外觀','寵物','坐騎','特效','便利道具','已購買']
let cashCat='推薦',cashSelected='starhood',cashConfirm=false,cashMessage=''
const cashKey=()=> 'blue-demo-shop-v1:'+(BS.ukey||'offline')
function cashRead(){
 try{let a=JSON.parse(localStorage.getItem(cashKey())||'null');if(a&&Number.isInteger(a.balance)&&a.balance>=0&&Array.isArray(a.owned))return {balance:a.balance,owned:a.owned.filter(x=>CASH_CATALOG.some(p=>p.id===x))}}catch{}
 return {balance:2000,owned:[]}
}
function cashWrite(v){try{localStorage.setItem(cashKey(),JSON.stringify(v));return true}catch{return false}}
function cashArt(it){return '<span class="cash-art" aria-hidden="true">'+it.icon+'</span>'}
function cashHTML(){
 const wallet=cashRead(),item=CASH_CATALOG.find(p=>p.id===cashSelected)||CASH_CATALOG[0],owned=wallet.owned.includes(item.id)
 const list=CASH_CATALOG.filter(p=>cashCat==='推薦'&&p.id!=='catpack'||(cashCat==='已購買'?wallet.owned.includes(p.id):p.cat===cashCat))
 const charImg=R3?portraitURL():iconArt(cardKind({job,pick}))
 let cards=list.map(p=>'<button class="cash-product'+(p.id===item.id?' on':'')+'" data-cash-select="'+p.id+'" aria-pressed="'+(p.id===item.id)+'">'+cashArt(p)+'<b>'+p.name+'</b><span>'+(wallet.owned.includes(p.id)?'已擁有':'🐾 '+p.price+' 測試點')+'</span></button>').join('')
 if(!cards)cards='<p class="cash-empty">目前沒有已購買的商品。</p>'
 let tabs=CASH_CATS.map(c=>'<button class="'+(cashCat===c?'on':'')+'" data-cash-cat="'+c+'">'+c+'</button>').join('')
 let purchase=owned?'<button class="cta" disabled>已擁有</button>':'<button class="cta" data-cash-buy '+(wallet.balance<item.price?'disabled':'')+'>'+(cashConfirm?'確認試購':'試購 '+item.price+' 測試點')+'</button>'
 let detail='<div class="cash-detail">'+cashArt(item)+'<div><b>'+item.name+'</b><small>'+item.type+'</small><p>'+item.desc+'</p></div><div class="cash-detail-act">'+purchase+'</div></div>'
 let stage='<section class="cash-stage"><div class="cash-land"><img src="'+charImg+'" alt="目前角色"></div><b>'+esc(BS.charName||JOBS[job].n)+'</b><small>角色預覽</small><p>商品目前為概念展示，尚無法試穿或穿戴</p></section>'
 let body='<div class="cash-notice">商城測試版 · 測試點數與購買紀錄僅存在此裝置，不支援真實付款或正式商品</div><div class="cash-shell">'+stage+'<section class="cash-main"><div class="cash-head"><div><b>貓咪商城</b><small>尋找你的冒險風格</small></div><div class="cash-balance">🐾 '+wallet.balance+' 測試點</div><button class="ghost" disabled>儲值未開放</button></div><nav class="cash-tabs" aria-label="商城分類">'+tabs+'</nav><div class="cash-grid">'+cards+'</div>'+detail+'<p class="cash-msg" role="status">'+esc(cashMessage)+'</p></section></div>'
 return win('貓咪商城','測試版',body,'<button class="ghost" data-cash-reset>重置測試資料</button>')
}
function cashClick(b){
 const d=b.dataset
 if(d.cashCat){cashCat=d.cashCat;cashConfirm=false;cashMessage='';display();return true}
 if(d.cashSelect){if(CASH_CATALOG.some(p=>p.id===d.cashSelect))cashSelected=d.cashSelect;cashConfirm=false;cashMessage='';display();return true}
 if(d.cashBuy!=null){
  let w=cashRead(),p=CASH_CATALOG.find(x=>x.id===cashSelected)
  if(!p||w.owned.includes(p.id)||w.balance<p.price){cashConfirm=false;display();return true}
  if(!cashConfirm){cashConfirm=true;cashMessage='再次按下「確認試購」使用測試點數。';display();return true}
  w.balance-=p.price;w.owned.push(p.id);cashConfirm=false
  cashMessage=cashWrite(w)?'試購成功！可在「已購買」查看，此商品尚無法穿戴。':'無法儲存測試紀錄，請檢查瀏覽器儲存空間。';display();return true
 }
 if(d.cashReset!=null){
  if(!b.dataset.sure){b.dataset.sure='1';b.textContent='再次點擊確認重置';return true}
  try{localStorage.removeItem(cashKey());cashMessage='已重置此裝置的商城測試資料。'}catch{cashMessage='無法重置測試資料。'}
  cashConfirm=false;display();return true
 }
 return false
}
