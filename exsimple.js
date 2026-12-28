// 大遠征簡化版：只有簡單、普通、困難三個難度；章節照等級自動挑；大家組隊進去打完王拿專屬獎勵
// 專屬獎勵：普通以上可以自選一個自己職業的流派，拿一件流派套裝部件；困難品質更好、首通拿限定名牌；
// 每個難度每週第一次通關獎勵 ×2（套裝部件也多一件）；徽章可以換指定流派、指定部位的套裝部件
// 在 expedition.js、mp.js、builds.js 之後載入，用包裝的方式改，不動原本的檔案
EX_DIFF[0].n='簡單';EX_DIFF[0].d='怪物正常強度';EX_DIFF[1].n='普通';EX_DIFF[1].d='怪物生命 ×1.7、傷害 ×1.35';EX_DIFF[2].n='困難';EX_DIFF[2].d='怪物生命 ×2.7、傷害 ×1.75'
const EXS_BUY=300 // 徽章換一件套裝部件
const EXS_TAG=['tag_ex0','tag_ex1','tag_ex2','tag_ex3','tag_ex4']
// ISO 週：2026-W53 這種字串
function exsWeek(){let d=new Date(),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);let y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+'-W'+Math.ceil(((t-y)/864e5+1)/7)}
function exsWk(){if(!exSave.wk||exSave.wk.w!==exsWeek())exSave.wk={w:exsWeek(),done:[0,0,0]};return exSave.wk}
// 存檔：原本的 exLoad 只認得固定欄位，新欄位在這裡另外讀
{const _l=exLoad;exLoad=function(v){_l(v);if(!v||typeof v!=='object')return
 if(v.wk&&typeof v.wk.w==='string'&&Array.isArray(v.wk.done))exSave.wk={w:v.wk.w.slice(0,12),done:[0,1,2].map(i=>v.wk.done[i]?1:0)}
 if(Array.isArray(v.hc))exSave.hc=EX_CH.map((_,i)=>v.hc[i]?1:0)
 if(v.pend&&Number.isInteger(v.pend.n)&&v.pend.n>0)exSave.pend={n:Math.min(4,v.pend.n),lv:Math.max(1,Math.min(130,v.pend.lv|0)),hard:v.pend.hard?1:0}}}
// 自己職業的流派
const exsSets=()=>{let b=typeof myBase==='function'?myBase():null;return CSETS.map((s,i)=>[s,i]).filter(([s])=>s[1]===b)}
const exsL=c=>{let C=EX_CH[c];return Math.max(C.lv,Math.min(level,C.max))}
// 做一件指定流派（和指定部位）的套裝部件
function exsMake(id,lv,hard,slot){let it=null;for(let k=0;k<60;k++){it=makeSetItem(lv+(hard?5:0),id);if(!slot||it.slot===slot)break}
 if(hard&&typeof makeAnc==='function'&&Math.random()<.35)makeAnc(it);return it}
function exsBagFull(){return bag.length>=BAG_MAX}
// 選流派拿部件
function exsPick(id){let P=exSave.pend;if(!P||!exsSets().some(([,i])=>i===id))return
 if(exsBagFull()){exsMsg='背包滿了，先整理背包再領取（獎勵會留著）';display();return}
 let it=exsMake(id,P.lv,P.hard);bag.push(it);P.n--;if(P.n<=0)exSave.pend=null;exsMsg='拿到「'+it.name+'」！';sfx('drop',4);save();display()}
// 徽章兌換
let exsShopSet=null,exsShopSlot='weapon',exsMsg=''
function exsBuy(){let L=exsSets();if(!L.length)return
 let id=exsShopSet!=null&&L.some(([,i])=>i===exsShopSet)?exsShopSet:L[0][1]
 if(rdSave.badges<EXS_BUY){exsMsg='徽章不夠，還差 '+(EXS_BUY-rdSave.badges)+' 個';display();return}
 if(exsBagFull()){exsMsg='背包滿了，先整理背包';display();return}
 rdSave.badges-=EXS_BUY;let it=exsMake(id,exsL(exCur()),false,exsShopSlot);bag.push(it);exsMsg='換到「'+it.name+'」！';sfx('drop',4);save();display()}
// 結算：原本的獎勵照算，再加上每週首通 ×2、流派部件、困難首通名牌；不再用每日首勝
{const _f=exFinish;exFinish=function(r){let EX=window.EXL,d=EX?EX.d:0,c=EX?EX.ch:0,main=EX&&EX.mode==='main',win=!!(r&&r.win)
 if(main)exSave.day=today()
 _f(r);let R=exRes;if(!R||!main||!win)return
 let W=exsWk(),first=!W.done[d];R.wk=first
 if(first){W.done[d]=1;coins+=R.coin;rdSave.badges+=R.badge;exGain(R.xp);R.coin*=2;R.badge*=2;R.xp*=2}
 if(d>=1&&exsSets().length){let n=first?2:1,P=exSave.pend;exSave.pend={n:Math.min(4,(P?P.n:0)+n),lv:exsL(c),hard:d===2?1:(P?P.hard:0)};R.pick=n}
 if(d===2){exSave.hc=exSave.hc||EX_CH.map(()=>0);if(!exSave.hc[c]){exSave.hc[c]=1;let t=EXS_TAG[c];if(typeof cash!=='undefined'&&cashItem(t)&&!cash.owned.includes(t)){cash.owned.push(t);R.tag=cashItem(t).name}}}
 save();display()}}
// 結算畫面多一塊：每週首通、限定名牌、選流派
{const _e=exEndHTML;exEndHTML=function(){let h=_e(),R=exRes;if(!R||R.mode!=='main'||!R.win)return h
 let add=(R.wk?'<p class=note>📅 這個難度本週第一次通關，獎勵 ×2！</p>':'')+(R.tag?'<p class=note>👑 困難首通！拿到限定名牌「'+R.tag+'」，到商城「我的物品」穿上。</p>':'')+exsPickHTML()
 return h.replace('</ul>','</ul>'+add)}}
function exsPickHTML(){let P=exSave.pend;if(!P)return ''
 return EXS_CSS+'<div class="exspick"><b>🎁 選一個流派，拿一件套裝部件（還有 '+P.n+' 件）'+(P.hard?'・困難品質':'')+'</b><div>'+exsSets().map(([S,i])=>'<button data-exspick="'+i+'" style="--c:'+S[2]+'"><b>'+S[0]+'</b><small>'+esc(S[4])+'</small></button>').join('')+'</div>'+(exsMsg?'<p class=note>'+esc(exsMsg)+'</p>':'')+'</div>'}
// 主畫面
function exHTML(){let c=exCur(),C=EX_CH[c],st=exSave.st[c],W=exsWk(),nm=C.n.split('・').pop(),hc=(exSave.hc||[])[c],tag=cashItem(EXS_TAG[c])
 let rw=['徽章、經驗、金幣、一般裝備','以上全部＋自選流派套裝部件 1 件','以上全部＋更好的套裝部件（較高等級，有機會是遠古）']
 let cards=EX_DIFF.map((D0,d)=>{let can=d<=Math.min(2,st)
  return '<div class="exc d'+d+(can?'':' lock')+'"><div class="h"><b>'+D0.n+'</b>'+(W.done[d]?'<i>本週已通關</i>':'<i class="g">本週首通 ×2</i>')+'</div><small>'+D0.d+'</small><ul><li>'+rw[d]+'</li>'+(d===2?'<li>首通：限定名牌「'+(tag?tag.name:'')+'」'+(hc?' ✓ 已取得':'')+'</li>':'')+'</ul>'
   +(can?'<div class="b"><button class="cta" data-exgo="'+d+'">單人出發</button><button class="ghost" data-exparty="'+d+'">組隊出發</button></div>':'<div class="b"><button disabled>🔒 先通關'+EX_DIFF[d-1].n+'</button></div>')+'</div>'}).join('')
 let L=exsSets(),sid=exsShopSet!=null&&L.some(([,i])=>i===exsShopSet)?exsShopSet:L.length?L[0][1]:null
 let shop='<div class="exshop"><div class="h"><b>🏅 徽章兌換</b><span>持有 '+rdSave.badges+' 個・每件 '+EXS_BUY+' 個</span></div>'
  +(L.length?'<div class="row">'+L.map(([S,i])=>'<button class="'+(i===sid?'on':'')+'" data-exsset="'+i+'" style="--c:'+S[2]+'">'+S[0]+'</button>').join('')+'</div><div class="row">'+SLOTS.map(([s,n])=>'<button class="'+(s===exsShopSlot?'on':'')+'" data-exsslot="'+s+'">'+n+'</button>').join('')+'</div><div class="row"><button class="cta" data-exsbuy '+(rdSave.badges>=EXS_BUY?'':'disabled')+'>兌換 Lv.'+exsL(c)+' 部件</button>'+(sid!=null?'<small>'+esc(CSETS[sid][4])+'</small>':'')+'</div>':'<p class=note>一轉之後就能兌換自己職業的流派套裝。</p>')+'</div>'
 let body=EXS_CSS+'<div class="exs"><div class="top"><div><b>'+nm+'</b><span>Lv.'+C.lv+'–'+C.max+'・首領 '+C.boss+'</span></div><small>依你的等級自動選擇章節；進去打完首領就算通關</small></div>'
  +'<div class="cards">'+cards+'</div>'+exsPickHTML()+(exsMsg&&!exSave.pend?'<p class=note>'+esc(exsMsg)+'</p>':'')+shop+'</div>'
 return win('貓咪大遠征','',body,'<span class="keys">技能在「角色 → 技能」放到 V／Q／E</span>')}
// 點擊
{const _c=exClick;exClick=function(b){let d=b.dataset
 if(d.exparty!=null){let k=+d.exparty;if(typeof mpHas==='function'&&mpHas()){MP.pick={kind:'ex',ch:exsPartyCh(),d:k};try{mpSend({t:'pick',...MP.pick})}catch{}}else if(typeof mpCreate==='function'){window.__exsWantD=k;mpCreate()}openPanel('party');return true}
 if(d.exspick!=null){exsPick(+d.exspick);return true}
 if(d.exsset!=null){exsShopSet=+d.exsset;exsMsg='';display();return true}
 if(d.exsslot!=null){exsShopSlot=d.exsslot;exsMsg='';display();return true}
 if(d.exsbuy!=null){exsBuy();return true}
 if(d.exgo!=null){exsMsg='';exGo(+d.exgo);return true}
 return _c(b)}}
// 組隊：章節自動（全隊都能進的最高章），只選難度
function exsPartyCh(){let on=(MP.members||[]).filter(m=>m.on),minLv=on.length?Math.min(...on.map(m=>m.lv)):level,c=0
 for(let i=0;i<EX_CH.length;i++)if(minLv>=EX_CH[i].lv&&level>=EX_CH[i].lv&&(i<=1||exSave.st[i-1]>=1)&&i<=exCur())c=i;return c}
function mpPickHTML(lead){let p=MP.pick||{kind:'ex',ch:exsPartyCh(),d:0};if(p.kind!=='ex'||p.ch!==exsPartyCh()){p={...p,kind:'ex',ch:exsPartyCh()};if(p.d>Math.min(2,exSave.st[p.ch]))p.d=0;if(lead&&MP.phase==='lobby'){MP.pick=p;try{mpSend({t:'pick',...p})}catch{}}}
 if(window.__exsWantD!=null&&lead&&MP.phase==='lobby'){let k=window.__exsWantD;if(MP.pick&&MP.pick.kind==='ex'&&MP.pick.d===k&&MP.pick.ch===p.ch)window.__exsWantD=null;else if(k<=Math.min(2,exSave.st[p.ch])){p={...p,d:k};MP.pick=p;try{mpSend({t:'pick',...p})}catch{}}else window.__exsWantD=null}
 let C=EX_CH[p.ch]
 if(!lead)return '<p class=note>目的地：<b>貓咪大遠征・'+C.n.split('・').pop()+'・'+EX_DIFF[p.d].n+'</b>（隊長決定）</p>'
 return '<div class=rdcard><b>貓咪大遠征・'+C.n.split('・').pop()+'</b><small class=note>章節依全隊最低等級自動選擇</small><div class=rdd>'+EX_DIFF.map((D0,d)=>{let ok=d<=Math.min(2,exSave.st[p.ch]);return '<button class="'+(d===p.d?'cta':'ghost')+'" data-mpd="'+d+'" '+(ok?'':'disabled')+'>'+D0.n+'<small>'+(ok?D0.d:'先通關'+EX_DIFF[d-1].n)+'</small></button>'}).join('')+'</div></div>'}
const EXS_CSS='<style>.exs{display:flex;flex-direction:column;gap:calc(.8*var(--u))}.exs .top{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap;padding:calc(.8*var(--u)) calc(1*var(--u));border-radius:calc(1.2*var(--u));background:linear-gradient(90deg,#2a5a8a,#5a8ad8);color:#fff}.exs .top b{font-size:calc(1.6*var(--u));font-weight:900;margin-right:10px}.exs .top small{opacity:.85}'
 +'.exs .cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(.7*var(--u))}.exc{display:flex;flex-direction:column;gap:6px;padding:calc(.8*var(--u));border-radius:calc(1.2*var(--u));border:3px solid var(--k);background:#fffaf2}.exc.d0{--k:#5ab86a}.exc.d1{--k:#e8a020}.exc.d2{--k:#d84a5a}.exc.lock{opacity:.6}.exc .h{display:flex;justify-content:space-between;align-items:center}.exc .h b{font-size:calc(1.5*var(--u));font-weight:900;color:var(--k)}.exc .h i{font-style:normal;font-size:.8em;font-weight:800;padding:2px 8px;border-radius:99px;background:#eee;color:#7a6a58}.exc .h i.g{background:#ffe9b0;color:#a86a00}.exc ul{margin:0;padding-left:1.2em;font-size:.9em;line-height:1.5}.exc .b{display:flex;gap:6px;margin-top:auto}.exc .b button{flex:1}'
 +'.exshop,.exspick{padding:calc(.8*var(--u));border-radius:calc(1.2*var(--u));background:#fff6e6;border:2px solid #e8cfae;display:flex;flex-direction:column;gap:6px}.exshop .h{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}.exshop .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.exshop .row button{padding:5px 12px}.exshop .row button.on,.exspick button:hover{background:var(--c,#e8762a);color:#fff;border-color:var(--c,#e8762a)}.exshop .row small{opacity:.8}'
 +'.exspick>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px}.exspick button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:8px 10px;border:2px solid var(--c);border-radius:10px;background:#fff;font:inherit;cursor:pointer}.exspick button b{color:var(--c);filter:brightness(.75)}.exspick button small{font-size:.8em;opacity:.8}'
 +'body.vport .exs .cards{grid-template-columns:1fr}body.vport .exs .top b{font-size:18px}</style>'
