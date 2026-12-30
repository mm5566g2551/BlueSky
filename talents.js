// BlueSky 天賦樹 v2：八系、192 個普通節點、8 個核心。ID 與存檔版本固定。
const TAL_BRANCHES=[
 ['str','利爪','#d95b4b','claw',[['猛擊','atk',3],['厚毛','hp',22],['血爪','leech',.25]],'野性大貓',{atk:15,lowHpDmg:18},'生命低於 30% 時傷害 +18%；近戰傷害 +15%。'],
 ['dex','貓步','#429a59','boot',[['疾行','spd',1.5],['靈巧','roll',2],['精準','crit',.7,'atkSpeed',3]],'幻影貓步',{roll:8,postRollDmg:20},'翻滾冷卻 −8%；翻滾後 2 秒內傷害 +20%。'],
 ['int','靈性','#408bd7','wand',[['法術','spell',3],['專注','cast',2,'windup',4],['擴散','aoe',2]],'法術共鳴',{echoChance:15},'非治療、位移、召喚的通用攻擊技能，15% 機率額外施放一次（60% 威力，不連鎖）。'],
 ['guard','守護','#c78d32','shield',[['堅韌','hp',30],['體魄','hpPct',1.2],['護甲','dr',.65]],'不死之貓',{guardSave:1},'受到致命傷害時，回復 25% 最大生命並短暫無敵；90 秒冷卻。'],
 ['shadow','暗影','#8d65b9','moon',[['貓眼','crit',.9],['致命','critDmg',3],['獵王','bossDmg',2]],'暗夜獵手',{critDmg:20,bossDmg:10},'暴擊傷害倍率額外 +0.20；對首領傷害 +10%。'],
 ['element','元素','#e77c35','flame',[['元素','elemDmg',2.5],['魔力','spell',2,'cdr',1.5],['擴張','aoe',1.5]],'元素風暴',{afflictedDmg:15,elemDmg:8},'元素攻擊傷害 +8%；對燃燒、中毒或冰凍的敵人傷害 +15%。'],
 ['soul','靈魂','#d65a8f','heart',[['靈獸','summonDmg',3],['生命','hpPct',1],['回流','leech',.3]],'靈魂回流',{recoverKill:1.5,leech:2},'親自擊倒敵人回復 1.5% 最大生命；吸血 +2%。'],
 ['loot','尋寶','#a4714a','chest',[['金幣','gold',4],['尋寶','loot',2],['幸運','rarity',2]],'尋寶貓王',{loot:10,rarity:10,gold:15},'金幣 +15%；額外裝備掉落機率相對 +10%；珍藏裝備機率相對 +10%。']
]
const TAL_LABEL={atk:'近戰傷害',hp:'最大生命',leech:'吸血',spd:'移動速度',roll:'翻滾冷卻',crit:'暴擊率',spell:'技能傷害',cast:'施法速度',atkSpeed:'普通攻速',cdr:'冷卻縮減',windup:'詠唱縮減',aoe:'技能範圍',hpPct:'最大生命倍率',dr:'減傷',critDmg:'暴擊傷害倍率',bossDmg:'首領傷害',elemDmg:'元素攻擊傷害',summonDmg:'召喚技能傷害',gold:'金幣掉落',loot:'額外裝備掉落機率（相對）',rarity:'珍藏裝備機率（相對）'}
const TAL_IC={
 claw:'<path d="M-6 7 0-9M0 9 6-7M-10 2-5-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
 boot:'<path d="M-5-9H4V1L10 4V9H-8V4L-5 1Z" fill="currentColor"/><path d="M-5-3H3" stroke="#fff" stroke-width="1.5"/>',
 wand:'<path d="m-6 9 12-13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M5-11 7-6 12-4 7-2 5 3 3-2-2-4 3-6Z" fill="currentColor"/>',
 shield:'<path d="M0-10 9-6V0C9 6 3 9 0 11-3 9-9 6-9 0V-6Z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M0-5V6M-4 0H4" stroke="currentColor" stroke-width="2"/>',
 moon:'<path d="M5-10A11 11 0 1 0 10 6 9 9 0 0 1 5-10Z" fill="currentColor"/>',
 flame:'<path d="M1-11C6-4 5-2 4 0 8-2 12 3 9 8 5 14-8 12-10 5-11 1-7-4-4-5-4-1-2 0-1-1 1-4-1-7 1-11Z" fill="currentColor"/>',
 heart:'<path d="M0 10-9 1C-16-10-3-14 0-5 3-14 16-10 9 1Z" fill="currentColor"/>',
 chest:'<rect x="-10" y="-6" width="20" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M-10-1H10M-2-1H2V4H-2Z" fill="currentColor" stroke="currentColor" stroke-width="1.5"/>',
 paw:'<ellipse cy="3" rx="6.5" ry="5" fill="currentColor"/><circle cx="-8" cy="-3" r="3" fill="currentColor"/><circle cx="-3" cy="-8" r="3" fill="currentColor"/><circle cx="3" cy="-8" r="3" fill="currentColor"/><circle cx="8" cy="-3" r="3" fill="currentColor"/>'
}
const TAL={};const TAL_ORDER=[];const TAL_CORE_MAX=1
const talPolar=(a,r)=>[560+Math.cos(a)*r,560+Math.sin(a)*r]
for(let b=0;b<TAL_BRANCHES.length;b++){
 const [id,n,c,ic,paths,cn,eff,desc]=TAL_BRANCHES[b],a=(-135+b*45)*Math.PI/180
 for(let l=0;l<3;l++)for(let j=0;j<8;j++){
  let key=id+'-'+l+'-'+j,[title,k,v,k2,v2]=paths[l],r=l===0&&j===0?91:146+j*40,ang=a+(l===1?-1:l===2?1:0)*Math.PI/180*14
  if(l===0&&j===0)ang=a
  let [x,y]=talPolar(ang,r),req=j?[id+'-'+l+'-'+(j-1)]:l?[id+'-0-0']:[]
  let value=+(v*(j===7?1.5:1)).toFixed(2),extra=k2?+(v2*(j===7?1.5:1)).toFixed(2):0,text=TAL_LABEL[k]+' '+(k==='roll'?'−':'+')+value+(k==='hp'?'':'%')+(k2?'、'+TAL_LABEL[k2]+' +'+extra+'%':'')
  let nodeIcon={atk:'claw',hp:'heart',leech:'heart',spd:'boot',roll:'boot',crit:'wand',spell:'wand',cast:'wand',aoe:'flame',hpPct:'heart',dr:'shield',critDmg:'moon',bossDmg:'claw',elemDmg:'flame',summonDmg:'paw',gold:'chest',loot:'chest',rarity:'wand'}[k]||ic
  TAL[key]={id:key,b,n:title+' '+['I','II','III','IV','V','VI','VII','VIII'][j],d:text,e:{[k]:value,...(k2?{[k2]:extra}:{})},req,x,y,ic:nodeIcon,core:false};TAL_ORDER.push(key)
 }
 let [x,y]=talPolar(a,478),key=id+'-core';TAL[key]={id:key,b,n:cn,d:desc,e:eff,req:[],x,y,ic,core:true};TAL_ORDER.push(key)
}
let talDraft=null,talSelected='int-0-0',talCam={z:1,x:560,y:560},talNotice='',talResetArm=false,talCacheRef=null,talCache={}
const talBudget=()=>Math.max(0,Math.min(120,level)-1)
const talList=()=>tree&&tree.v===2&&Array.isArray(tree.n)?tree.n:[]
const freePts=()=>Math.max(0,talBudget()-talList().length)
const talCount=(L,b)=>L.reduce((n,id)=>n+(TAL[id]?.b===b&&!TAL[id].core?1:0),0)
function talReq(n,S){if(!n.core)return n.req.every(id=>S.has(id));let L=[...S],id=TAL_BRANCHES[n.b][0];return talCount(L,n.b)>=12&&[0,1,2].some(l=>S.has(id+'-'+l+'-7'))}
function talCanAdd(n,S){return !!n&&!S.has(n.id)&&S.size<talBudget()&&talReq(n,S)&&(!n.core||[...S].filter(k=>TAL[k]?.core).length<TAL_CORE_MAX)}
// 核心單選：先在副本中移除舊核心，再檢查並配置新核心，失敗不改變草稿。
const talCurrentCore=S=>[...S].find(id=>TAL[id]?.core)
function talCorePlan(n,S){if(!n?.core||S.has(n.id))return null;let next=new Set([...S].filter(id=>!TAL[id]?.core));if(!talCanAdd(n,next))return null;next.add(n.id);return talValid([...next])?next:null}
const talCanSelect=(n,S)=>n?.core?!!talCorePlan(n,S):talCanAdd(n,S)
function talValid(L){if(!Array.isArray(L)||L.length>talBudget()||new Set(L).size!==L.length||L.some(id=>!TAL[id]))return false;let S=new Set(L);return L.filter(id=>TAL[id].core).length<=TAL_CORE_MAX&&L.every(id=>talReq(TAL[id],S))}
function talSanitize(raw){let S=new Set(),wanted=new Set(Array.isArray(raw)?raw.filter(id=>typeof id==='string'):[]);for(let j=0;j<30;j++){let k=S.size;for(let id of TAL_ORDER)if(wanted.has(id)&&talCanAdd(TAL[id],S))S.add(id);if(k===S.size)break}return [...S]}
function treeFix(){let old=tree;if(!old||old.v!==2){let spent=['str','dex','int'].reduce((n,k)=>n+Math.min(6,Math.max(0,old?.[k]|0)),0);tree={v:2,n:[],guardUntil:0};if(spent)talNotice='舊天賦已退還 '+spent+' 點，可重新配置。'}
 else tree={v:2,n:talSanitize(old.n),guardUntil:Number.isFinite(old.guardUntil)?Math.max(0,Math.min(Date.now()+90000,old.guardUntil)):0};talDraft=null}
function tstat(k){if(talCacheRef!==tree){talCacheRef=tree;talCache={};for(let id of talList())for(const [a,v] of Object.entries(TAL[id]?.e||{}))talCache[a]=(talCache[a]||0)+v}return talCache[k]||0}
const respecCost=()=>level*60
function talPower(){return {critDmg:tstat('critDmg')/100,bossDmg:(tstat('bossDmg')+(typeof petStat==='function'?petStat('bossDmg'):0))/100,elemDmg:tstat('elemDmg')/100,summonDmg:tstat('summonDmg')/100,afflictedDmg:tstat('afflictedDmg')/100,lowHpDmg:tstat('lowHpDmg')/100,postRollDmg:tstat('postRollDmg')/100,echoChance:tstat('echoChance')/100,roll:Math.min(.45,tstat('roll')/100),recoverKill:tstat('recoverKill')/100,guardSave:!!tstat('guardSave')}}
function talTrySurvive(){if(!tstat('guardSave')||Date.now()<(tree.guardUntil||0))return false;tree={...tree,guardUntil:Date.now()+90000};save();return true}
window.talTrySurvive=talTrySurvive
function talClose(){talDraft=null;talResetArm=false}
function talCommit(){if(!talDraft||!talValid(talDraft))return false;tree={...tree,v:2,n:talDraft.slice()};talDraft=null;talResetArm=false;hp=Math.min(hp,maxHP());talNotice='天賦配置已儲存';save();sfx('ok');return true}
function talState(){if(!talDraft)talDraft=talList().slice();return new Set(talDraft)}
function talWhy(n,S){if(n.core){let old=talCurrentCore(S);if(S.has(n.id))return '目前已配置此核心';if(old&&talCorePlan(n,S))return '將取代「'+TAL[old].n+'」，不額外消耗點數';return '此分支投入 12 點，且任一路線點至 VIII'}return n.req.length?'先配置 '+TAL[n.req[0]].n:'起點可直接配置'}
function talGraph(S){
 let edges=[],nodes=[],names=[],center={x:560,y:560}
 for(let id of TAL_ORDER){let n=TAL[id],[bid,bn,c,ic]=TAL_BRANCHES[n.b],on=S.has(id),can=talCanSelect(n,S),sel=talSelected===id,comm=talList().includes(id),r=n.core?23:13.5,parents=n.core?[0,1,2].map(l=>TAL[bid+'-'+l+'-7']):n.req.length?n.req.map(k=>TAL[k]):[center]
 for(let p of parents){let hot=on&&(p===center||S.has(p.id));edges.push('<line x1="'+p.x+'" y1="'+p.y+'" x2="'+n.x+'" y2="'+n.y+'" stroke="'+(hot?c:'#d9c9b6')+'" stroke-width="'+(hot?4:2)+'" stroke-linecap="round"/>')}
 nodes.push('<g data-tal-node="'+id+'" class="tal-node'+(on?' on':'')+(can?' ready':'')+(sel?' sel':'')+(!comm&&on?' pending':'')+'" role="button" tabindex="0" aria-label="'+esc(n.n+' '+n.d)+'" style="--tc:'+c+'" transform="translate('+n.x+','+n.y+')"><title>'+esc(n.n+'：'+n.d)+'</title>'+(n.core?'<circle r="27" fill="#ffdd89" stroke="#c18e3d" stroke-width="2"/>':'')+'<circle class="tn-outline" r="'+r+'"/><g class="tn-ic" transform="scale('+(n.core?1.5:.8)+')">'+TAL_IC[ic]+'</g></g>')
 }
 TAL_BRANCHES.forEach(([id,n,c],b)=>{let [x,y]=talPolar((-135+b*45)*Math.PI/180,529);names.push('<g transform="translate('+x+','+y+')"><rect x="-48" y="-15" width="96" height="30" rx="14" fill="'+c+'"/><text fill="#fff" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="900">'+n+' '+talCount([...S],b)+'/24</text></g>')})
 return '<svg id="tal-graph" viewBox="-20 -20 1160 1160" aria-label="八系天賦樹">'+edges.join('')+'<g transform="translate(560,560)"><circle r="34" fill="#ffdf98" stroke="#e09945" stroke-width="4"/><g color="#df8030" transform="scale(2)">'+TAL_IC.paw+'</g></g>'+nodes.join('')+names.join('')+'</svg>'
}
// 簡化總覽：每條路線的 8 個節點折疊成一列，仍沿用原節點 ID、前置條件與存檔。
let talViewMode='list',talFeedbackBranch=-1
const talRank=(S,b,l)=>{let id=TAL_BRANCHES[b][0],r=0;while(r<8&&S.has(id+'-'+l+'-'+r))r++;return r}
const talNum=v=>String(Math.round(v*100)/100)
function talValue(k,v){return (k==='roll'?'−':'+')+talNum(v)+(k==='hp'?'':'%')}
function talRankSet(S,b,l,r){
 if(!Number.isInteger(b)||!TAL_BRANCHES[b]||!Number.isInteger(l)||l<0||l>2||!Number.isInteger(r)||r<0||r>8)return {error:'無效的天賦路線'}
 let id=TAL_BRANCHES[b][0],old=talRank(S,b,l),next=new Set(S)
 if(r>old){
  if(l&&!next.has(id+'-0-0'))return {error:'先配置「'+TAL_BRANCHES[b][4][0][0]+'」1 級。'}
  if(r-old>talBudget()-next.size)return {error:'天賦點數不足，需要 '+(r-old)+' 點。'}
  for(let j=old;j<r;j++){let n=TAL[id+'-'+l+'-'+j];if(!talCanAdd(n,next))return {error:'尚未符合天賦前置條件。'};next.add(n.id)}
 }else if(r<old){
  for(let j=r;j<old;j++)next.delete(id+'-'+l+'-'+j)
  if(!talValid([...next]))return {error:'此路線仍是其他天賦的前置條件，請先移除相關核心或後續路線。'}
 }
 return {next:[...next],change:r-old}
}
function talRankRow(S,b,l){
 let [id,,c,,paths]=TAL_BRANCHES[b],[n,k,,k2]=paths[l],r=talRank(S,b,l),total=0,extra=0,free=talBudget()-S.size,locked=l&&!S.has(id+'-0-0')
 for(let j=0;j<r;j++){let e=TAL[id+'-'+l+'-'+j].e;total+=e[k];extra+=e[k2]||0}
 let next=r<8?TAL[id+'-'+l+'-'+r].e[k]:0
 let buttons=Array.from({length:9},(_,j)=>{let on=j>0&&j<=r,at=j===r,disabled=j>r&&(locked||j-r>free);return '<button type="button" class="tal-rank'+(on?' filled':'')+(at?' current':'')+'" data-tal-rank="'+b+':'+l+':'+j+'" aria-label="'+esc(n+' 設為 '+j+' 級')+'" aria-pressed="'+at+'" title="'+(j===r?'目前等級':j>r?'投入 '+(j-r)+' 點':'退回 '+(r-j)+' 點')+'" '+(disabled?'disabled':'')+'>'+j+'</button>'}).join('')
 return '<div class="tal-row"><div class="tal-rowhead"><b>'+esc(n)+' <span>'+esc(TAL_LABEL[k]+(k2?'／'+TAL_LABEL[k2]:''))+'</span></b><strong>Lv.'+r+' / 8</strong></div><div class="tal-roweffect"><span>目前 '+talValue(k,total)+(k2?' ／ '+talValue(k2,extra):'')+'</span><small>'+(locked?'先配置 '+esc(paths[0][0])+' 1 級':r===8?'已滿級':'下一級 '+talValue(k,next)+(k2?' ／ '+talValue(k2,TAL[id+'-'+l+'-'+r].e[k2]):''))+'</small></div><div class="tal-ranks">'+buttons+'</div></div>'
}
function talBranchCard(S,b){
 let [id,n,c,ic,paths,cn,,desc]=TAL_BRANCHES[b],count=talCount([...S],b),core=TAL[id+'-core'],on=S.has(core.id),can=talCanSelect(core,S),old=talCurrentCore(S),other=old&&old!==core.id
 return '<section class="tal-branch" style="--tc:'+c+'"><div class="tal-branchhead"><svg viewBox="-14 -14 28 28" aria-hidden="true">'+TAL_IC[ic]+'</svg><b>'+esc(n)+'</b><small>已投入 '+count+' / 24 點</small></div>'+[0,1,2].map(l=>talRankRow(S,b,l)).join('')+'<div class="tal-core'+(on?' on':'')+'"><div><b>'+esc(cn)+'</b><span class="tal-core-label">核心天賦 · 1 點</span></div><p>'+esc(desc)+'</p><div class="tal-corefoot"><small>'+(on?'已配置':can&&other?'取代 '+esc(TAL[old].n):can?'可配置':talReq(core,S)&&S.size>=talBudget()?'需要 1 點天賦點':'本系 12 點、任一路線 Lv.8')+'</small><button class="'+(on?'ghost':'cta')+'" data-tal-core="'+b+'" '+(on||can?'':'disabled')+'>'+(on?'取消核心':other?'切換核心':'配置核心')+'</button></div></div>'+(talFeedbackBranch===b&&talNotice?'<div class="tal-feedback" role="status">'+esc(talNotice)+'</div>':'')+'</section>'
}
function talOverview(S){
 let sums={};for(const id of S)for(const [k,v] of Object.entries(TAL[id].e))sums[k]=(sums[k]||0)+v
 return '<div class="tal-overview"><div class="tal-overview-title"><b>配置總覽</b><span>核心 '+[...S].filter(k=>TAL[k].core).length+' / 1</span></div><div class="tal-summary">'+(Object.entries(sums).filter(([k,v])=>TAL_LABEL[k]&&v).map(([k,v])=>'<span>'+esc(TAL_LABEL[k])+' <b>'+talValue(k,v)+'</b></span>').join('')||'<small>尚未配置普通天賦</small>')+'</div></div>'
}
function talModeHTML(){return '<div class="tal-mode"><button class="'+(talViewMode==='list'?'cta':'ghost')+'" data-tal-mode="list">簡明總覽</button><button class="'+(talViewMode==='graph'?'cta':'ghost')+'" data-tal-mode="graph">完整星圖</button><small>'+(talViewMode==='list'?'直接選擇等級，0 級退回整條路線。':'選取節點後配置；支援拖曳與縮放。')+'</small></div>'}
function treeHTML(){
 if(talViewMode==='graph')return talTreeGraphHTML()
 let S=talState(),dirty=JSON.stringify([...S].sort())!==JSON.stringify(talList().slice().sort()),free=talBudget()-S.size
 let body=talModeHTML()+talOverview(S)+'<div class="tal-branches">'+TAL_BRANCHES.map((_,b)=>talBranchCard(S,b)).join('')+'</div>'+(talNotice&&talFeedbackBranch<0?'<p class="note" role="status">'+esc(talNotice)+'</p>':'')+paraHTML()
 return win('角色','天賦樹　Lv.'+level+'　可用點數 <b class="pts">'+free+' / '+talBudget()+'</b>'+(dirty?'　待確認':'')+(level>=120?'　巔峰點 <b class="pts">'+pFree()+'</b>':''),body,'<span class="keys">可直接選擇 0–8 級；確認後生效。</span><button class="ghost" data-tal-cancel '+(dirty?'':'disabled')+'>取消變更</button><button class="ghost" data-tal-reset>'+(talResetArm?'確認重置 '+respecCost()+' 金':'重置天賦 '+respecCost()+' 金')+'</button><button class="cta" data-tal-commit '+(dirty?'':'disabled')+'>確認配置</button>',CHAR_TABS)
}
function talTreeGraphHTML(){let S=talState(),n=TAL[talSelected]||TAL['int-0-0'],[,bn,c,ic]=TAL_BRANCHES[n.b],on=S.has(n.id),can=talCanSelect(n,S),rem=on&&talValid([...S].filter(id=>id!==n.id)),dirty=JSON.stringify([...S].sort())!==JSON.stringify(talList().slice().sort()),free=talBudget()-S.size
 let detail='<aside class="tal-detail" style="--tc:'+c+'"><div class="tal-type"><svg viewBox="-14 -14 28 28">'+TAL_IC[ic]+'</svg><b>'+bn+'</b><small>'+talCount([...S],n.b)+' / 24</small></div><div class="tal-inspect"><svg viewBox="-16 -16 32 32" class="tal-bigicon">'+TAL_IC[ic]+'</svg><div><h3>'+esc(n.n)+'</h3><span>'+(n.core?'核心天賦':'普通天賦')+'</span></div></div><p class="tal-effect">'+esc(n.d)+'</p><div class="tal-meta"><span>配置需求</span><b>'+esc(talWhy(n,S))+'</b></div><div class="tal-meta"><span>可用點數</span><b>'+free+' / '+talBudget()+'</b></div><div class="tal-actions"><button class="ghost" data-tal-remove '+(rem?'':'disabled')+'>− 取消節點</button><button class="cta" data-tal-add '+(can?'':'disabled')+'>'+(on?'已配置':n.core&&talCurrentCore(S)?'切換核心':'+ 配置天賦')+'</button></div>'+(on&&!rem?'<small>先移除依賴此節點的後續天賦。</small>':'')+'<p class="tal-hint">八系自由搭配；核心天賦最多 1 個，選擇其他已解鎖核心會自動替換。確認前不影響戰鬥屬性。</p></aside>'
 let body=talModeHTML()+'<div class="tal-layout"><div class="tal-map"><div class="tal-viewport">'+talGraph(S)+'</div><div class="tal-zoom"><button class="ghost" data-tal-zoom="-1">−</button><b id="tal-z">'+Math.round(talCam.z*100)+'%</b><button class="ghost" data-tal-zoom="1">＋</button><button class="ghost" data-tal-home>回到中心</button></div></div>'+detail+'</div>'+(talNotice?'<p class="note">'+esc(talNotice)+'</p>':'')+paraHTML()
 setTimeout(talView,0)
 return win('角色','天賦樹　Lv.'+level+'　可用點數 <b class="pts">'+free+' / '+talBudget()+'</b>'+(dirty?'　待確認':'')+(level>=120?'　巔峰點 <b class="pts">'+pFree()+'</b>':''),body,'<span class="keys">拖曳／滾輪縮放；選取節點後配置，按確認儲存。</span><button class="ghost" data-tal-cancel '+(dirty?'':'disabled')+'>取消變更</button><button class="ghost" data-tal-reset>'+(talResetArm?'確認重置 '+respecCost()+' 金':'重置天賦 '+respecCost()+' 金')+'</button><button class="cta" data-tal-commit '+(dirty?'':'disabled')+'>確認配置</button>',CHAR_TABS)
}
function talView(){let svg=document.getElementById('tal-graph');if(!svg)return;let w=1160/talCam.z;svg.setAttribute('viewBox',[talCam.x-w/2,talCam.y-w/2,w,w].join(' '));let z=document.getElementById('tal-z');if(z)z.textContent=Math.round(talCam.z*100)+'%'}
function talZoom(d){talCam.z=Math.min(4,Math.max(1,talCam.z*(d>0?1.25:.8)));if(talCam.z===1)talCam.x=talCam.y=560;talView()}
function talClick(b){let d=b.dataset;
 if(d.talMode!=null){if(d.talMode==='list'||d.talMode==='graph')talViewMode=d.talMode;talFeedbackBranch=-1;display();return true}
 if(d.talRank!=null){let [br,l,r]=d.talRank.split(':').map(Number),res=talRankSet(talState(),br,l,r);talFeedbackBranch=br;talResetArm=false;if(res.error)talNotice=res.error;else{talDraft=res.next;talNotice='';talFeedbackBranch=-1}display();return true}
 if(d.talCore!=null){let br=+d.talCore,B=TAL_BRANCHES[br];if(!B)return true;let S=talState(),n=TAL[B[0]+'-core'];if(S.has(n.id)){S.delete(n.id);talNotice=''}else{let old=talCurrentCore(S),plan=talCorePlan(n,S);if(!plan)return true;S=plan;talNotice=old?'已切換核心：'+TAL[old].n+' → '+n.n:''}talDraft=[...S];talFeedbackBranch=br;talResetArm=false;display();return true}
 talFeedbackBranch=-1;if(d.talZoom!=null){talZoom(+d.talZoom);return true}if(d.talHome!=null){talCam={z:1,x:560,y:560};talView();return true}
 if(d.talAdd!=null||d.talRemove!=null){let S=talState(),n=TAL[talSelected];if(d.talAdd!=null&&n.core){let old=talCurrentCore(S),plan=talCorePlan(n,S);if(!plan)return true;S=plan;talNotice=old?'已切換核心：'+TAL[old].n+' → '+n.n:''}else if(d.talAdd!=null&&talCanAdd(n,S))S.add(n.id);else if(d.talRemove!=null&&S.has(n.id)&&talValid([...S].filter(k=>k!==n.id)))S.delete(n.id);talDraft=[...S];talResetArm=false;display();return true}
 if(d.talCommit!=null){talCommit();display();return true}
 if(d.talCancel!=null){talClose();talNotice='已取消未確認的變更';display();return true}
 if(d.talReset!=null){if(!talList().length){talClose();talNotice='目前沒有已配置的天賦';display();return true}if(!talResetArm){talResetArm=true;display();return true}if(coins<respecCost()){talNotice='金幣不足';talResetArm=false;display();return true}coins-=respecCost();tree={...tree,n:[]};talClose();hp=Math.min(hp,maxHP());talNotice='天賦已重置，點數全數退還';save();display();return true}return false}
let talDrag=null,talSuppress=0
document.addEventListener('pointerdown',e=>{let svg=e.target.closest?.('#tal-graph');if(!svg||e.button!==0)return;let q=svg.getBoundingClientRect();talDrag={svg,id:e.pointerId,x:e.clientX,y:e.clientY,cx:talCam.x,cy:talCam.y,s:1160/talCam.z/Math.min(q.width,q.height),move:false}},true)
document.addEventListener('pointermove',e=>{let d=talDrag;if(!d||e.pointerId!==d.id)return;let dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.move&&Math.hypot(dx,dy)<5)return;d.move=true;try{d.svg.setPointerCapture(e.pointerId)}catch{};talCam.x=Math.max(0,Math.min(1160,d.cx-dx*d.s));talCam.y=Math.max(0,Math.min(1160,d.cy-dy*d.s));talView();e.preventDefault()},true)
for(let ev of ['pointerup','pointercancel'])document.addEventListener(ev,e=>{if(talDrag&&e.pointerId===talDrag.id){if(talDrag.move)talSuppress=Date.now()+180;talDrag=null}},true)
document.addEventListener('wheel',e=>{if(!e.target.closest?.('.tal-viewport'))return;e.preventDefault();talZoom(-e.deltaY)},{passive:false})
function talSelect(e){let g=e.target.closest?.('[data-tal-node]');if(!g)return;e.preventDefault();e.stopPropagation();if(Date.now()<talSuppress)return;talSelected=g.dataset.talNode;display()}
document.addEventListener('click',talSelect,true)
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('[data-tal-node]'))talSelect(e)},true)
