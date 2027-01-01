// 野外島：2D 的每張狩獵地圖變成一座 3D 大島（isle.html 的野外模式）。
// 怪物由伺服器（/mp/field/ID）計算；打倒怪物的經驗、金幣、掉寶照 2D 的規則在這裡發。
// 在 hub.js 之後載入。
const FIELD_ORDER=[8,0,9,1,10,11,12,13,14,15,16,17,18,19,20,21,31,32,33,34,35,36,37,38]
let fieldFrame=null,fieldId=null,fieldSaveT=0
const FN={ws:null,want:false,tries:0,timer:null,inbox:BlueNet.inbox()}
window.fieldNet={send:o=>BlueNet.send(FN.ws,o),stats:()=>BlueNet.stats(FN.ws)}
const fieldIn=()=>!!fieldFrame
// 玩家在野外的戰鬥數值：照 2D 的攻擊、血量、暴擊、防禦
// 低等級時傷害打折：Lv.1 打同等怪大約 4 下，Lv.25 以後照原本公式（不然新手一刀秒殺）
function fieldPowNow(){return hubPowNow()}
// 等級差用的等級：120 以後角色等級不再升，改用「120＋巔峰等級」（最多算到 200）
// 等級懲罰只在練等階段（120 以前）有效；120 畢業後，能打哪張圖由裝備決定（暗黑破壞神式）
function fieldGapLv(){return level<120?level:200}
function fieldUiNow(){let o={lv:level,gl:fieldGapLv(),xp:level>=120?0:xp/needXp(),job:JOBS[job].n,name:BS.charName||'貓咪'};for(const f of [fieldFrame,typeof hubFrame!=='undefined'?hubFrame:null])try{f&&f.contentWindow.fieldUi&&f.contentWindow.fieldUi(o)}catch{}}
setInterval(fieldUiNow,2000)
function fieldGo(id){if(!maps[id]||!FIELD_ORDER.includes(id)||exFrame)return
 if(fieldFrame)fieldClose(true)
 save();hubHide();openPanel('')
 let p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(p);let S=getComputedStyle(p),safe=[S.paddingTop,S.paddingRight,S.paddingBottom,S.paddingLeft];p.remove()
 let sk=isleSk()
 window.EXL={pfx:(typeof dgSave!=='undefined'&&dgSave.fx)||'full',name:BS.charName||'貓咪',job:JOBS[job].n,sk,shoot:isShooter()?heroWK():'',opt:JSON.parse(JSON.stringify(heroOpt())),col:'',borrow:false,level,gl:fieldGapLv(),health:Math.max(1,Math.min(hp,maxHP())),pow:fieldPowNow(),diff:{n:'',hp:1,dmg:1},safe,vol:muted?0:gameVolume/100,d:0,ch:1,mode:'field',field:id,isl:'',mods:'',party:null,me:String(BS.char),dr:Math.max(.3,1-Math.min(70,stat('def')||0)/100)}
 fieldId=id;mapId=id
 let f=document.createElement('iframe');f.src='isle.html?run&v=20270102-05';f.title=maps[id].name;f.allow='autoplay';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9000;background:#000';f.onload=()=>{f.contentWindow?.focus();BlueNet.flush(f,FN.inbox);setTimeout(fieldUiNow,1500)};document.body.append(f);fieldFrame=f
 fieldConnect()}
function fieldClose(keep){let f=fieldFrame;if(!f)return;try{let h=f.contentWindow.fieldHealth?.();if(h&&!h.dead&&h.hp>0)hp=Math.min(maxHP(),h.hp)}catch{};try{f.contentWindow.exBye&&f.contentWindow.exBye()}catch{}f.remove();fieldFrame=null;fieldDisconnect();save();if(!keep){window.focus();loadMap(TOWNS.includes(lastTown)?lastTown:7)}}
function fieldConnect(){FN.want=true;if(FN.ws||BS.offline||!BS.token||FN.timer||!fieldFrame)return
 const id=fieldId,url=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/mp/field/'+id
 FN.inbox=BlueNet.inbox()
 const retry=()=>{if(FN.want&&fieldFrame&&fieldId===id)FN.timer=setTimeout(()=>{FN.timer=null;if(FN.want)fieldConnect()},BlueNet.retry(FN.tries++))}
 try{FN.ws=BlueNet.connect(url,()=>({t:'hello',tok:BS.token,cid:String(BS.char),name:BS.charName||BS.user||'貓咪',lv:level}),(d,ws)=>{
  if(FN.ws!==ws||!FN.want||fieldId!==id)return
  if(d.t==='welcome')FN.tries=0
  if(d.t==='say'&&window.chatIn)chatIn({c:'area',from:d.from,nm:d.nm,x:d.x,ts:d.ts})
  if(d.t==='pm'){typeof peerPm==='function'&&peerPm(d,'field');return}
  if(d.t==='err'){try{fieldFrame.contentWindow.townSay(d.msg,3,'#ffb0b0')}catch{};return}
  BlueNet.deliver(fieldFrame,d,FN.inbox)
 },ws=>{if(FN.ws!==ws)return;FN.ws=null;retry()})}catch{retry()}
}
function fieldDisconnect(){FN.want=false;clearTimeout(FN.timer);FN.timer=null;let w=FN.ws;FN.ws=null;FN.inbox=BlueNet.inbox();if(w)try{w.close()}catch{}}
// 打倒怪物（伺服器說你有出手）：經驗、金幣、掉寶照 2D
window.fieldKill=d=>{if(!fieldFrame||!kinds[d.t])return;let lv=Math.max(1,Math.min(130,d.lv|0)),S=mobStat(d.t,lv,!!d.boss),lv0=level;petAwardKill(lv,!!d.boss,!!d.elite)
 // 野外經驗：同等級的怪大約 40～250 隻升一級（等級越高越多）；怪比你低很多經驗會變少，王給 25 倍
 if(!cashInited)cashInit();let boost=cashXpMul(),k=d.lv>=level?Math.min(1.3,1+(d.lv-level)*.06):Math.max(.08,1-(level-d.lv)*.09),per=level<120?needXp()/(40+level*1.8):0,n=Math.max(1,Math.round(Math.max(S.xp*xpK()/boost,per*k)*boost*(d.boss?25:d.elite?3:1)*D().xp*(1+petStat('xp')/100)));if(level>=120)paraGain(Math.round(S.xp*xpK()*D().xp*10*(d.boss?25:d.elite?3:1)*(1+petStat('xp')/100)));else exGain(n)
 if(!d.share&&tstat('recoverKill'))try{fieldFrame.contentWindow.healPct&&fieldFrame.contentWindow.healPct(tstat('recoverKill')/100)}catch{}
 if(d.share){if(level>lv0){hp=maxHP();try{fieldFrame.contentWindow.townSay('升級！Lv.'+level+'　天賦點 +1',3,'#ffe27a');fieldFrame.contentWindow.fieldPow(fieldPowNow())}catch{}}fieldUiNow();return}
 let cg=Math.round(S.coin*D().coin*(1+stat('gold')/100));coins+=cg
 let b0=bag.length,o0=JSON.stringify(orbs),m={x,y,lv,boss:!!d.boss,elite:!!d.elite,mini:0,type:d.t};drops=[];dropLoot(m);for(const o of drops){o.x=x;o.y=y}pickDrops()
 if(bag.length>b0)try{fieldFrame.contentWindow.townSay('獲得 '+bag[bag.length-1].name,2.4,RARITY[bag[bag.length-1].r]?.c||'#fff')}catch{}
 if(JSON.stringify(orbs)!==o0)try{fieldFrame.contentWindow.townSay('獲得 寶珠',2,'#ffd84a')}catch{}
 // 掉落的小縮圖：金幣和撿到的裝備從怪物身上彈出來、飛向自己（只是畫面效果，不會多傳資料）
 try{let L=[{k:'coin',n:Math.min(5,1+Math.floor(cg/40))}];for(const it of bag.slice(b0))L.push({k:'item',img:Cat.icon(it.slot,setOf(it),wkNow()),c:RARITY[it.r]?.c||'#fff'});if(JSON.stringify(orbs)!==o0)L.push({k:'orb'});fieldFrame.contentWindow.dropFx&&fieldFrame.contentWindow.dropFx(L,d.x,d.z)}catch{}
 if(level>lv0){hp=maxHP();try{fieldFrame.contentWindow.townSay('升級！Lv.'+level+'　天賦點 +1',3,'#ffe27a');fieldFrame.contentWindow.fieldPow(fieldPowNow())}catch{}}
 let D0=exDQ();for(const q of D0.list)if(q.t==='kill'&&!q.got)q.n=Math.min(EX_DQ.kill.need,q.n+1)
 fieldUiNow();if(Date.now()-fieldSaveT>15000){fieldSaveT=Date.now();save()}}
window.fieldDied=()=>{try{hp=maxHP()}catch{}}
window.fieldPortal=p=>setTimeout(()=>{if(p.k==='town')fieldClose();else fieldGo(p.to)},0)
// 主城的「野外傳送門」面板：照等級列出 16 座島
function fieldHTML(){let body='<div class="rdlist"><div class="rdcard"><b>選一座島出發</b><small>跟以前一樣，一座島一個等級帶。島上的怪物大家共用，看得到其他玩家一起打。</small><div class="rdd">'+FIELD_ORDER.map(id=>{let M=maps[id],[a,b]=M.lv,good=level>=a-2&&level<=b+3;return '<button class="'+(good?'cta':'ghost')+'" data-fgo="'+id+'">'+M.name+'<small>Lv.'+a+'–'+b+(good?'　推薦':level>b+3?'　經驗變少':'　怪物很強')+'</small></button>'}).join('')+'</div></div></div>'
 return win('野外傳送門','前往野外島　目前 Lv.<b>'+level+'</b>',body,'')}
function fieldClick(b){let d=b.dataset;if(d.fgo!=null){fieldGo(+d.fgo);return true}return false}
{const _ph=panelHTML;panelHTML=function(){return panel==='field'?fieldHTML():_ph()}}
// 手機：打開面板那一下的觸控會變成點擊，落在剛出現的地圖按鈕上 → 面板剛開的 0.5 秒內不接受選圖
{const _op=openPanel;openPanel=function(...a){window.panelT=Date.now();return _op.apply(this,a)}}
document.addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-fgo]');if(b&&!b.disabled){e.stopPropagation();if(Date.now()-(window.panelT||0)<500){e.preventDefault();return}fieldClick(b)}},true)
// 主城、遠征時不要顯示野外；野外開著時不跑 2D
{const _fr=frame;frame=function(now){if(fieldFrame&&!modal){last=now;requestAnimationFrame(frame);return}return _fr(now)}}
{const _lm=loadMap;loadMap=function(id,ax){if(fieldFrame&&id!==fieldId)fieldClose(true);return _lm(id,ax)}}
{const _sh=hubShow;hubShow=function(){if(fieldFrame)return;return _sh()}}
// 面板蓋在野外上面（和主城一樣）
{const _d=display;display=function(){let r=_d();let m=document.querySelector('main'),on=fieldFrame&&modal;if(fieldFrame){m.classList.toggle('hubm',!!on);m.style.zIndex=on?9500:''}return r}}
// 野外裡面的等級、能力有變（轉職、換裝備）就更新
setInterval(()=>{let f=fieldFrame||(hubOn()?hubFrame:null);if(!f)return;try{let h=f.contentWindow.fieldHealth?.();if(h&&!h.dead&&h.hp>0)hp=Math.min(maxHP(),h.hp);f.contentWindow.fieldPow?.(fieldPowNow())}catch{}},1500)

// 島上的技能跟著角色面板走：V＝目前裝備的技能，刺客的 Q／E＝欄位 2、3，其餘用遠征選的補滿
{const _es=exSel;exSel=function(){let A=exAll(),r=[];const add=i=>{if(Number.isInteger(i)&&A.includes(i)&&!r.includes(i)&&r.length<3)r.push(i)};add(active);if(typeof asnLine==='function'&&asnLine())aslots.forEach(add);_es().forEach(add);return r}}
// 每個職業路線的技能長相都不一樣（不會跟別的職業撞款）
const ISLE_G={'磨爪地裂':'greatsword','飛撲突擊':'greatsword','貓掌震地':'greatsword','旋風貓爪':'greatsword','血爪旋風':'greatsword','狂暴咆哮':'lion','獅吼斬':'lion','萬獸之怒':'lion','守護肉球盾':'shield','天使貓鈴':'shield',
 '燃燒毛球':'orb','毛球連射':'orb','冰凍小魚':'icicle','寒冰魚陣':'icicle','罐頭雨':'meteor','熔岩罐頭砲':'meteor','末日罐頭':'meteor','靜電連鎖':'rune','雷鳴貓鈴':'rune',
 '追蹤逗貓球':'arrow','三連小魚箭':'arrow','靜電毛球':'arrow','小魚乾雨':'arrow','穿雲小魚箭':'arrow','爆裂魚骨箭':'arrow','風暴小魚雨':'arrow','神射貫星':'arrow','回旋貓爪鏢':'boomerang','十字弓連射':'bolt',
 '貓草毒魚骨':'dagger','千爪亂舞':'dagger','毒牙飛鏢雨':'dagger','毛線陷阱':'web','偷襲貓拳':'moon','虛影爪痕':'moon','虛空之門':'void',
 '治癒肉球':'halo','瞬身斬':'kunai','疾風連斬':'kunai','修羅一閃':'kunai','靈獸撲擊':'spirit','火元素':'element','冰元素':'element','元素風暴':'element','鐮刀橫掃':'scythe','龍息':'dragon'}
const ISLE_PET={'招財貓砲台':'cannon','雙子招財砲':'cannon','影分身之術':'ninja','萬影亂舞':'ninja','靈貓召喚':'spirit','靈獸夥伴':'spirit','靈獸大軍':'spirit','靈獸王降臨':'spirit','骷髏貓召喚':'skull','骷髏衛兵':'skull','亡靈軍團':'skull','機械貓砲台':'mech'}
function isleSk(){return exSel().map(isleSkOne)}
function isleSkOne(i){return isleGems((i=>{let n=skills[i][0],d={...(i>=14?SK2[i-14][5]:EX_OLD[i])};if(ISLE_G[n])d.g=ISLE_G[n];if(ISLE_PET[n])d.pet=ISLE_PET[n];if(d.t==='summon'&&typeof cs4==='function'&&cs4('pet',i))d.n=(d.n||1)+2;return {i,n,col:skills[i][2],p:skills[i][3],cd:skills[i][4],d,lv:Math.max(1,gemLv[i]|0),lvm:typeof skLvMul==='function'?skLvMul(i,gemLv[i]|0):0,k:(EX_K[i]||1)*CombatBalance.damage(i)*(typeof csIsleMul==='function'?csIsleMul(i):1)}})(i))}
// 在主城、野外換技能或升級，馬上套用到島上
setInterval(()=>{let f=fieldFrame||(typeof hubFrame!=='undefined'&&hubFrame&&hubFrame.style.display!=='none'?hubFrame:null);if(!f)return;let sk=isleSk(),k=JSON.stringify(sk.map(s=>[s.i,s.lv,+s.k.toFixed(3),s.d.n||0,s.cd,s.haste,s.gx,s.d.el,s.d.r,s.d.c2Area,s.d.c2Multi,s.d.c2Rain,s.d.c2Chain]))+job;try{let w=f.contentWindow;if(w.skSet&&w.__sk!==k){if(w.__sk!=null||JSON.stringify((w.LINK_sk||[]).map(s=>[s.i,s.lv,+(s.k||1).toFixed(3),(s.d&&s.d.n)||0]))+job!==k)w.skSet(sk);w.__sk=k}}catch{}},700)
// 寵物能力或裝備變更時，立即同步當前 3D 場景（只夾限現有血量，不能藉穿脫回血）。
setInterval(()=>{let f=fieldFrame||(typeof exFrame!=='undefined'&&exFrame)||(typeof hubFrame!=='undefined'&&hubFrame&&hubFrame.style.display!=='none'?hubFrame:null);if(!f)return;try{let w=f.contentWindow,p=typeof exFrame!=='undefined'&&f===exFrame?exPower():fieldPowNow(),k=JSON.stringify(p);if(w.fieldPow&&w.__petPow!==k){w.fieldPow(p);w.__petPow=k}}catch{}},700)
// 換職業、換外觀（GM 換職業、轉職、換裝）也馬上套到島上的角色
setInterval(()=>{let f=fieldFrame||(typeof hubFrame!=='undefined'&&hubFrame&&hubFrame.style.display!=='none'?hubFrame:null);if(!f)return;let opt=JSON.parse(JSON.stringify(heroOpt())),k=JSON.stringify(opt)+job;try{let w=f.contentWindow;if(w.heroSet&&w.HERO_&&w.HERO_()&&w.__hk!==k){if(w.__hk!=null||JSON.stringify(w.LINK_opt)+w.LINK_job!==k)w.heroSet({opt,job:JOBS[job].n,shoot:isShooter()?heroWK():''});w.__hk=k}}catch{}},400)

// 繪製攻擊（2D 用手畫招式）在 3D 版用不到：拿掉設定和技能頁裡的說明，並關掉
if(typeof Ink!=='undefined'){Ink.guide=()=>'';try{Ink.cancel&&Ink.cancel()}catch{}{const _t=Ink.toggle;try{if(localStorage.getItem('blue-ink')!=='off')_t()}catch{}Ink.toggle=()=>{}}}

// ---------- 手機直拿：面板不要轉 90 度，直接用直式排版 ----------
const portraitUI=()=>typeof touchUI!=='undefined'&&touchUI&&innerHeight>innerWidth*1.05
{const _rs=resizeStage;resizeStage=function(){_rs();if(!portraitUI()){document.body.classList.remove('vport');return}
 turned=false;let w=innerWidth,h=innerHeight,m=document.querySelector('main'),st=m.style;st.rotate='';st.width=w+'px';st.height=h+'px';st.setProperty('--u',Math.max(10,Math.min(14,w/30))+'px');document.body.classList.add('vport')}}
try{resizeStage()}catch{}

// 升級時通知目前看得到的 3D 畫面放特效（主城、野外都會有）
{let lv0=null;setInterval(()=>{if(typeof level==='undefined')return;if(lv0===null){lv0=level;return}if(level>lv0){let f=(typeof fieldFrame!=='undefined'&&fieldFrame)||(typeof hubFrame!=='undefined'&&hubFrame&&hubFrame.style.display!=='none'?hubFrame:null);try{f&&f.contentWindow.levelUpFx&&f.contentWindow.levelUpFx(level)}catch{}}lv0=level},300)}

// ---------- 世界地圖（M）：只能看，不能傳送；出門一律從主城城門 ----------
const WM_COL={jungle:['#7ad86a','#3a8a3a'],clock:['#e8c890','#a8784a'],candy:['#ffd0e8','#ff8ac0'],aurora:['#d8fff0','#5ad8b0'],dragon:['#ffb08a','#c8583a'],abyss:['#b88ad8','#5a2a8a'],rift:['#c8b8ff','#7a5ad8'],heaven:['#fff4c8','#e8b84a'],meadow:['#a8e07a','#6ab04a'],valley:['#ffd08a','#e8a04a'],orchard:['#ffd08a','#e8a04a'],yarn:['#ffb8d8','#e07aa8'],swamp:['#8ac0a0','#4a806a'],beach:['#ffe8a8','#e8c06a'],mine:['#c8a888','#8a6a4a'],snow:['#f0f8ff','#a8c8e8'],garden:['#c8f0a8','#7ac06a'],factory:['#c0c8d8','#7a8498'],desert:['#ffe0a0','#d8a85a'],volcano:['#ff9a6a','#c8482a'],cloud:['#ffffff','#b8d8f8'],reef:['#8ae0f0','#3aa0c8'],grave:['#b8a8d8','#6a5a98'],crystal:['#c8f0ff','#7ac8e8'],star:['#c8b8ff','#6a5ad8'],starsky:['#c8b8ff','#6a5ad8'],arcane:['#d8b8ff','#8a5ad8'],rock:['#d0c0a8','#8a7a5a']}
// 島的位置：蛇行排列，主城在左邊中間
// 三排蛇行：第一排往右、第二排往左、第三排（Lv.120 以上）再往右
const WM_POS=[[16,20],[26.5,11],[37,20],[47.5,11],[58,20],[68.5,11],[79,20],[90,11],[90,37],[79,46],[68.5,37],[58,46],[47.5,37],[37,46],[26.5,37],[16,46],[16,64],[26.5,74],[37,64],[47.5,74],[58,64],[68.5,74],[79,64],[90,74]]
function worldMapHTML(){
 const ids=FIELD_ORDER,here=fieldFrame&&fieldId!=null?fieldId:null
 const V=document.body.classList.contains('vport'),PO=V?WM_POS.map(([x,y])=>[10+(y-10)/80*78,18+(x-10)/84*70]):WM_POS,T0=V?[45,11]:[6,46]
 let path=ids.map((id,i)=>PO[i]),pts='M'+T0[0]+','+T0[1]+' L'+path.map(p=>p[0]+','+p[1]).join(' L')
 let nodes=ids.map((id,i)=>{let M=maps[id]||{},[a,b]=M.lv||[1,1],[x,y]=PO[i],C=WM_COL[M.style]||['#e8e0d0','#a89880'],st=level<a-2?'hard':level>b+3?'easy':'good',me=here===id
  return '<div class="wm-i '+st+(me?' me':'')+'" style="left:'+x+'%;top:'+y+'%;--c1:'+C[0]+';--c2:'+C[1]+'"><span class="wm-blob"></span>'+(me?'<em class="wm-me">你在這裡</em>':'')+'<b>'+(M.name||'')+'</b><small>Lv.'+a+'–'+b+'</small></div>'}).join('')
 let town='<div class="wm-i town'+(here===null?' me':'')+'" style="left:'+T0[0]+'%;top:'+T0[1]+'%;--c1:#c8a8ff;--c2:#7a5ad8"><span class="wm-blob"></span>'+(here===null?'<em class="wm-me">你在這裡</em>':'')+'<b>霓虹貓街</b><small>主城</small></div>'
 return win('世界地圖','只能瀏覽',''+'<div class="wm"><div class="wm-head"><span class="wm-leg"><i class="good"></i>適合你的等級　<i class="hard"></i>怪物很強　<i class="easy"></i>經驗變少</span></div>'
  +'<div class="wm-sea"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+pts+'" class="wm-path"/></svg>'+town+nodes+'</div>'
  +'<p class="wm-note">地圖只能瀏覽。要出門請從主城的城門走，或在野外走到島邊的傳送門前往下一座島。</p></div>')}
{const _ph=panelHTML;panelHTML=function(){return panel==='worldmap'?worldMapHTML():_ph()}}
window.worldMapOpen=()=>setTimeout(()=>{if(modal&&panel==='worldmap'){openPanel('');return}window.focus();openPanel('worldmap')},0)
addEventListener('keydown',e=>{if(e.code!=='KeyM'||e.repeat||e.isComposing||e.target?.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return;if((modal&&panel==='worldmap')||fieldFrame||(typeof exFrame!=='undefined'&&exFrame)||(typeof hubOn==='function'&&hubOn())){e.preventDefault();e.stopImmediatePropagation();worldMapOpen()}},true)
{const st=document.createElement('style');st.textContent=`
.win:has(.wm){width:min(96vw,calc(62*var(--u)))!important;max-width:none!important}.wm{display:flex;flex-direction:column;gap:calc(.6*var(--u));height:100%}.wm-sea{aspect-ratio:16/9}body.vport .wm-sea{aspect-ratio:auto;height:calc(100dvh - 15*var(--u));min-height:0;flex:none}body.vport .wm-blob{width:calc(2.6*var(--u));height:calc(1.9*var(--u))}body.vport .wm-i.town .wm-blob{width:calc(3.2*var(--u));height:calc(2.3*var(--u))}
.wm-head{display:flex;align-items:center;justify-content:center;gap:1em;flex-wrap:wrap}
.wm-head b{font-size:calc(1.3*var(--u));color:#8a4a2a}
.wm-leg{font-size:calc(.8*var(--u));color:#8a6a4e}.wm-leg i{display:inline-block;width:.9em;height:.9em;border-radius:50%;vertical-align:-.1em;margin-left:.6em}
.wm-leg i.good,.wm-i.good b{--k:#3ab070}.wm-leg i.good{background:#3ab070}.wm-leg i.hard{background:#e0604a}.wm-leg i.easy{background:#a8a098}
.wm-sea{position:relative;flex:1;min-height:calc(24*var(--u));border-radius:calc(1.2*var(--u));overflow:hidden;border:3px solid #e8cfae;
 background:radial-gradient(circle at 30% 20%,#bfeaf5 0,transparent 40%),radial-gradient(circle at 80% 80%,#a8dcef 0,transparent 45%),repeating-radial-gradient(circle at 50% 50%,#8fd0e6 0 2px,#9ad6ea 2px 26px)}
.wm-sea svg{position:absolute;inset:0;width:100%;height:100%}
.wm-path{fill:none;stroke:#fff8ec;stroke-width:.5;stroke-dasharray:1.2 1;stroke-linecap:round;opacity:.9;vector-effect:non-scaling-stroke;stroke-width:3px}
.wm-i{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;text-align:center;width:calc(7*var(--u))}
.wm-blob{width:calc(3.6*var(--u));height:calc(2.6*var(--u));border-radius:52% 48% 44% 56%/58% 52% 48% 42%;background:radial-gradient(circle at 35% 35%,var(--c1),var(--c2));box-shadow:0 0 0 3px #fff8ec,0 3px 0 4px #e8cfae,0 6px 10px #0003}
.wm-i.town .wm-blob{width:calc(4.4*var(--u));height:calc(3.2*var(--u))}
.wm-i b{margin-top:.35em;font-size:calc(.78*var(--u));color:#5a3a2a;background:#fff8ecee;border-radius:99px;padding:.1em .6em;white-space:nowrap;border:2px solid #e8cfae}
.wm-i small{font-size:calc(.68*var(--u));font-weight:800;color:#fff;border-radius:99px;padding:0 .5em;margin-top:.2em;background:#a8a098}
.wm-i.good small{background:#3ab070}.wm-i.hard small{background:#e0604a}.wm-i.town small{background:#8a6ad8}
.wm-i.hard .wm-blob{filter:saturate(.75) brightness(.92)}
.wm-me{position:absolute;top:calc(-1.6*var(--u));font-style:normal;font-size:calc(.72*var(--u));font-weight:900;color:#fff;background:#ff7a5a;border-radius:99px;padding:.1em .6em;white-space:nowrap;animation:wmb 1s ease-in-out infinite;box-shadow:0 2px 0 #c8502a}
.wm-me::after{content:'';position:absolute;left:50%;bottom:-.45em;margin-left:-.4em;border:.4em solid transparent;border-top-color:#ff7a5a;border-bottom:0}
@keyframes wmb{50%{transform:translateY(-4px)}}
.wm-i.me .wm-blob{box-shadow:0 0 0 3px #ff7a5a,0 3px 0 4px #e8cfae,0 0 18px #ff7a5a}
.wm-note{margin:0;font-size:calc(.8*var(--u));color:#8a6a4e;text-align:center}
body.vport .wm-i{width:calc(5.6*var(--u))}body.vport .wm-i b{font-size:calc(.68*var(--u))}`;document.head.append(st)}
// 給 3D 島讀寫補血罐頭數量（主城、野外用角色真的數量）
window.potGet=()=>potions
window.potSet=n=>{potions=Math.max(0,n|0);save();return potions}
window.mpCode=()=>typeof MP!=='undefined'&&MP.code?String(MP.code):''
// 所有職業技能的 3D 資料（進島時先預熱特效，避免別人第一次放某招時畫面卡住）
window.isleSkAll=()=>{let L=[];for(let i=0;i<skills.length;i++){try{let o=isleSkOne(i);if(o&&o.d&&o.d.t)L.push(o)}catch{}}return L}
// 輔助毛球、技能傷害、範圍、吸血帶進 3D（以前只有 2D 有效）
function isleGems(o){try{let G=new Set((typeof links!=='undefined'?links:[]).filter(g=>typeof gemOK!=='function'||gemOK(g))),d={...o.d},mode=typeof C2_SPEC!=='undefined'?C2_SPEC[o.i]?.[1]:null,proj=['shot','freeze','markshot','homing','poison','burstshot','volley','return','fan','gun','scatter','bomb'].includes(mode),rain=['meteor','barrage','cannonade','icewall','judgment','verdict','swordfall'].includes(mode),t=proj?'proj':rain?'rain':mode==='summon'?'summon':mode==='chain'?'chain':mode?'other':d.t,k=1,cd=1;d.c2BaseN=d.n||1;d.c2BaseBoom=d.boom||0;d.c2Multi=proj?(G.has(0)?4:0)+(G.has(13)?1:0):0;d.c2Rain=rain&&G.has(13)?1:0;d.c2Chain=G.has(3)?3:0
 const many=['proj','rain','orbit','summon'].includes(t)
 if(G.has(0)&&t==='proj'){d.n=(d.n||1)+4;k*=.55}
 if(G.has(1)&&t==='proj')d.pierce=(d.pierce||0)+3
 if(G.has(3)&&t==='chain')d.n=(d.n||5)+3
 if(G.has(4)){for(const q of ['r','rad','spread','boom'])if(d[q])d[q]*=1.6;k*=1.45;cd*=1.25}
 if(G.has(5)){k*=.8}
 if(G.has(7)&&!d.el)d.el='ice'
 if(G.has(8)&&!d.el)d.el='fire'
 if(G.has(12))k*=1.35
 if(G.has(13)&&many)d.n=(d.n||1)+1
 let aoe=Math.min(.9,Math.max(0,(stat('aoe')||0)/100));d.c2Area=(1+aoe)*(G.has(4)?1.6:1);if(aoe>0)for(const q of ['r','rad','spread','boom'])if(d[q])d[q]=Math.round(d[q]*(1+aoe))
 k*=1+Math.min(3,(stat('spell')||0)/100);if(t==='summon')k*=1+tstat('summonDmg')/100
 return {...o,d,k:+(o.k*k).toFixed(4),cd:+(o.cd*cd).toFixed(3),haste:G.has(5)?.8:0,hc:typeof cs4==='function'&&cs4('heal',o.i)?1:0,crs:typeof cs4==='function'&&cs4('cd',o.i)?1:0,bm:typeof cs4==='function'&&cs4('boom',o.i)?1:0,gx:[...G].filter(g=>[2,6,9,10,11].includes(g)),lch:Math.min(.3,(stat('leech')||0)/100)}}catch(e){return o}}
