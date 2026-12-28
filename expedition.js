// 貓咪大遠征：主城（橫向）和俯視大地圖（isle.html）的連接。
// 在主城找「遠征隊長」→ 帶著自己的外觀、等級、裝備加成進入大地圖 → 打完把獎勵存回角色。
// 大地圖用同網站的 iframe 開在最上層；開著的時候主遊戲暫停。
// 在 rooms.js 之後、game.js 之前載入。
// 章節（要跟 isle 的 CHAP 一致）：lv 開放等級、max 建議上限、isl 四個島位的島名
const EX_CH=[{n:'新手島',lv:1,max:10,boss:'菇菇女王',isl:{g:'新手草原'}},{n:'第一章・貓咪群島',lv:10,max:40,boss:'星落貓王',isl:{g:'貓薄荷花園',d:'魚骨海灘',f:'毛線丘陵',v:'蘑菇森林'}},{n:'第二章・沙海與礦坑',lv:40,max:70,boss:'沙漠法老貓',isl:{g:'鼠鼠礦坑',d:'金字塔沙漠',f:'罐頭工廠',v:'深海珊瑚礁'}},{n:'第三章・冰與火',lv:70,max:100,boss:'熔岩巨獸',isl:{g:'鬼火墓園',d:'雪掌冰原',f:'天空雲島',v:'熔岩火山'}},{n:'第四章・星空盡頭',lv:100,max:120,boss:'夢魘大貓',isl:{g:'水晶冰窟',d:'雷雲高原',f:'虛空裂縫',v:'星空神殿'}}]
const EX_LV=1
// 島嶼詞綴（要跟 isle 的 MODS 一致）：b 是獎勵加成；每天每章一個壞詞綴＋一個好詞綴
const EX_MODS={swift:{n:'迅捷怪群',b:.15},tough:{n:'鋼鐵皮毛',b:.2},fury:{n:'狂怒',b:.2},meteor:{n:'流星雨',b:.15},horde:{n:'大軍來襲',b:.1},gold:{n:'寶藏島',b:0},bless:{n:'好運開局',b:0},elite:{n:'精英出沒',b:0}}
const exHash=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function exMods(c){if(c===0)return [];let h=exHash(today()+'#'+c),B=['swift','tough','fury','meteor','horde'],G=['gold','bless','elite'];return [B[h%B.length],G[(h>>>8)%G.length]]}
const exModB=L=>L.reduce((a,k)=>a+EX_MODS[k].b,0)
// 每日挑戰
const EX_DQ={kill:{n:'在遠征打倒 {n} 隻怪',need:500},win:{n:'打贏 1 場主線遠征',need:1},quick:{n:'完成 {n} 次快速探險',need:2},elite:{n:'打倒 {n} 隻精英怪',need:8},boss:{n:'首領挑戰勝利 1 次',need:1},seal:{n:'拿到 {n} 個星印',need:6}}
function exDQ(){let d=today();if(!exSave.dq||exSave.dq.day!==d){let h=exHash(d+'dq'),K=Object.keys(EX_DQ).filter(k=>k!=='boss'||exSave.st.some(v=>v>0)),L=[];while(L.length<3){let k=K[h%K.length];h=Math.floor(h/7)+L.length*31;if(!L.includes(k))L.push(k);else h+=13}exSave.dq={day:d,list:L.map(t=>({t,n:0,got:0}))}}return exSave.dq}
const exDQName=q=>EX_DQ[q.t].n.replace('{n}',EX_DQ[q.t].need)
function exDQAdd(R){let D=exDQ();for(const q of D.list){if(q.got)continue;let v=q.t==='kill'?R.kills:q.t==='elite'?R.elites:q.t==='seal'?(R.mode==='main'?R.seal:0):q.t==='win'?(R.mode==='main'&&R.win?1:0):q.t==='quick'?(R.mode==='quick'&&R.win?1:0):(R.mode==='boss'&&R.win?1:0);q.n=Math.min(EX_DQ[q.t].need,q.n+v)}}
function exDQClaim(i){let q=exDQ().list[i];if(!q||q.got||q.n<EX_DQ[q.t].need)return;q.got=1;let c=Math.round(mobStat('shroom',Math.max(1,level),false,false).coin*D().coin*260);coins+=c;rdSave.badges+=15;if(typeof cashEarn==='function')cashEarn(10,'每日挑戰');sfx('level');damage.push({x,y:y-170,n:'每日挑戰完成！金幣 +'+c.toLocaleString()+'、徽章 +15',t:clock,c:'#7dd8ff'});save()}
function exDQGoal(){let q=exDQ().list.find(q=>!q.got);if(!q)return null;let need=EX_DQ[q.t].need;return [q.n>=need?'每日挑戰完成，找遠征隊長領獎':exDQName(q)+'（'+q.n+'/'+need+'）',q.n/need,'#7dd8ff']}
const EX_DIFF=[{n:'普通',hp:1,dmg:1,rw:1,d:'第一次建議選這個'},{n:'困難',hp:1.7,dmg:1.35,rw:1.6,d:'獎勵 ×1.6'},{n:'惡夢',hp:2.7,dmg:1.75,rw:2.4,d:'獎勵 ×2.4'}]
let exSave={runs:0,wins:0,bestLv:0,bestT:0,open:0,sk:{},st:[0,0,0,0,0],c:-1,day:'',dw:0,bt:[0,0,0,0,0],dq:null},exFrame=null,exRes=null
// 舊的 0–13 號技能沒有型態資料，這裡補上對應的俯視版型態
const EX_OLD=[{t:'proj',n:2,seq:1,sp:.05,g:'claw',tier:1},{t:'proj',n:1,boom:120,v:760,el:'fire',g:'yarn',tier:1},{t:'proj',n:1,v:880,el:'ice',g:'fish',tier:1},{t:'proj',n:1,v:900,el:'shock',g:'yarn',tier:1},{t:'proj',n:2,sp:.3,home:1,g:'yarn',tier:1},{t:'beam',len:620,h:60,g:'claw',tier:1},{t:'proj',n:1,pierce:2,el:'poison',g:'bone',tier:1},{t:'orbit',n:4,dur:6,rad:120,g:'claw',tier:1},{t:'chain',n:5,el:'shock',g:'bell',tier:2},{t:'rain',n:5,spread:260,r:130,el:'fire',g:'can',big:1,tier:2},{t:'rain',n:4,spread:300,r:110,el:'holy',g:'paw',target:1,tier:2},{t:'rain',n:16,spread:300,r:55,g:'fish',fast:1,tier:2},{t:'proj',n:10,ring:1,g:'claw',tier:2},{t:'dash',dist:360,el:'dark',g:'moon',tier:2}]
// 俯視版平衡係數：讓同一轉的技能在遠征裡強度相近（用實測傷害算出來的）
const EX_K={"0":1.6,"1":0.97,"2":1.6,"3":1.6,"4":1.19,"5":1.02,"6":1,"7":1.6,"9":0.76,"10":0.93,"12":1.6,"13":1.11,"14":1.6,"15":1.6,"16":1.59,"17":1.6,"18":1.43,"19":1.38,"20":1.8,"21":1.15,"22":1,"23":1,"24":1.15,"25":0.95,"27":1.15,"30":1.15,"31":0.6,"32":1.15,"33":0.98,"34":1.15,"35":0.79,"36":1.29,"39":1.8,"40":0.68,"44":1.6,"45":1.15,"46":0.6,"47":0.34,"48":0.32,"49":0.3,"51":0.55,"54":0.4,"55":1.6,"56":1.8,"57":1,"58":1.31,"59":1.15,"60":1,"61":0.82,"62":0.85,"63":0.67,"64":1.4,"65":1.01,"66":0.42,"67":0.3,"68":1.6,"69":1,"70":1.15,"71":1.15,"72":1,"73":1.8,"74":1.24,"75":0.61,"76":1.59,"77":1.27,"78":1.15,"79":0.52,"80":0.33,"81":1.48,"82":1,"83":1,"84":1.15,"85":1.8,"86":0.7,"87":1.15,"88":1.6,"89":0.61,"90":0.72,"91":1.18,"92":1.15,"93":0.34,"94":1.15,"95":1.6,"96":1.15,"97":1.15,"98":1,"99":0.95,"100":1.8,"101":1.8,"102":1.23,"103":1.23,"104":1.15,"105":0.89,"106":0.36,"107":1.15,"108":1.6,"109":1.6,"110":1.8,"111":1.15,"112":1.07,"113":1.09,"114":1.8,"115":0.82,"116":1.15,"117":0.51,"118":0.34,"119":0.34,"120":1.19,"121":1,"122":0.41,"123":0.67,"124":0.3,"125":1.39,"126":1.8,"127":0.52,"128":1.15,"129":0.53,"130":1,"131":1.15,"132":1.8,"133":0.5,"134":0.41,"135":1.15,"136":1.21,"137":1.5,"138":0.37,"139":0.44}
const exAll=()=>{let L=[];for(const j of jobPath())for(const i of JOBS[j].skills||[])if(skills[i]&&!L.includes(i))L.push(i);return L}
function exSel(){let A=exAll(),s=(exSave.sk[job]||[]).filter(i=>A.includes(i));if(!s.length)s=A.slice(-3).reverse();return s.slice(0,3)}
function exSaveData(){return exSave}
function exLoad(v){exSave={runs:0,wins:0,bestLv:0,bestT:0,open:0,sk:{},st:[0,0,0,0,0],c:-1,day:'',dw:0,bt:[0,0,0,0,0],dq:null};if(v&&typeof v==='object'){for(const k of ['runs','wins','bestLv','bestT','open','c','dw'])if(Number.isInteger(v[k])&&v[k]>=0)exSave[k]=Math.min(v[k],k==='open'?2:k==='c'?4:1e7);if(v.sk&&typeof v.sk==='object')for(const j in v.sk)if(JOBS[j]&&Array.isArray(v.sk[j]))exSave.sk[j]=v.sk[j].filter(i=>Number.isInteger(i)&&skills[i]).slice(0,3)
 if(Array.isArray(v.st))exSave.st=EX_CH.map((_,i)=>Number.isInteger(v.st[i])?Math.max(0,Math.min(3,v.st[i])):0);else if(exSave.wins>0)exSave.st[1]=Math.max(1,Math.min(3,exSave.open))
 if(typeof v.day==='string'&&v.day.length<12)exSave.day=v.day
 if(Array.isArray(v.bt))exSave.bt=EX_CH.map((_,i)=>Number.isInteger(v.bt[i])&&v.bt[i]>0?Math.min(v.bt[i],3600):0)
 if(v.dq&&typeof v.dq.day==='string'&&Array.isArray(v.dq.list)&&v.dq.list.length===3&&v.dq.list.every(q=>q&&EX_DQ[q.t]&&Number.isInteger(q.n)&&q.n>=0))exSave.dq={day:v.dq.day.slice(0,12),list:v.dq.list.map(q=>({t:q.t,n:Math.min(q.n,EX_DQ[q.t].need),got:q.got?1:0}))}}}
// 章節開放：等級夠，而且上一章打贏過（第一章只看等級）
const exChOk=c=>!!EX_CH[c]&&level>=EX_CH[c].lv&&(c<=1||exSave.st[c-1]>=1)
const exChWhy=c=>level<EX_CH[c].lv?'Lv.'+EX_CH[c].lv+' 開放':'先通關'+EX_CH[c-1].n.split('・')[0]
const exCur=()=>{let c=exSave.c;if(c<0||!exChOk(c)){c=0;for(let i=0;i<EX_CH.length;i++)if(exChOk(i)&&level<=EX_CH[i].max+5)c=i;if(!exChOk(c))c=0}return c}
const exDaily=()=>exSave.day!==today()
// 等級和裝備換算成遠征加成：有感，但不會強到讓遠征沒得打（攻擊最多 +90%、生命最多 +80%）
function exPower(){let base=68+level*4,g=(base+flatAtk())/base*(1+stat('atk')/100)-1,h=maxHP()/(300+level*20)-1,l=Math.min(1,level/120)*.3,c=(v,m)=>Math.max(0,Math.min(m,v))
 return {atk:1+l+c(g*.25,.6),hp:1+l+c(h*.4,.5),crit:c(stat('crit')*.003,.15),spd:1+c(stat('spd')*.003,.12),as:1+c(stat('cast')*.004,.3)}}
// pt：組隊出發（隊長選的章節、難度、詞綴；章節只看等級，難度由隊長決定）
function exGo(d,isl,boss,pt){let c=pt?pt.ch:exCur();if(exFrame)return
 if(pt){if(!EX_CH[c]||level<EX_CH[c].lv||!(d>=0&&d<=2))return}else if(!exChOk(c)||!(d>=0&&d<=Math.min(2,exSave.st[c])))return
 if(isl!=null&&!(isl in EX_CH[c].isl))return
 if(boss&&!exSave.st[c])return
 let mode=boss?'boss':isl?'quick':'main',mods=pt?String(pt.mods||'').split(',').filter(k=>EX_MODS[k]):mode==='main'?exMods(c):[]
 save();let D0=EX_DIFF[d],J=typeof gfxJob==='function'?gfxJob():null
 // 把手機瀏海的安全距離一起帶進去（iframe 裡讀不到）
 let p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(p);let S=getComputedStyle(p),safe=[S.paddingTop,S.paddingRight,S.paddingBottom,S.paddingLeft];p.remove()
 let sk=typeof isleSk==='function'?isleSk():exSel().map(i=>({i,n:skills[i][0],col:skills[i][2],p:skills[i][3],cd:skills[i][4],d:i>=14?SK2[i-14][5]:EX_OLD[i],lv:Math.max(1,gemLv[i]|0),k:EX_K[i]||1}))
 window.EXL={name:BS.charName||'貓咪',job:JOBS[job].n,sk,shoot:isShooter()?heroWK():'',opt:JSON.parse(JSON.stringify(heroOpt())),col:J?J.c:'',borrow:!asnLine(),level,pow:exPower(),diff:{n:D0.n,hp:D0.hp,dmg:D0.dmg},safe,vol:muted?0:gameVolume/100,d,ch:c,mode,isl:isl||'',mods:mods.join(),party:pt?{me:pt.me,host:pt.host,n:pt.n}:null}
 openPanel('');hold={};let f=document.createElement('iframe');f.src='isle.html?run';f.title='貓咪大遠征';f.allow='autoplay';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#1f9cb4';f.onload=()=>f.contentWindow&&f.contentWindow.focus();document.body.append(f);exFrame=f}
function exClose(){let f=exFrame;if(!f)return;try{f.contentWindow.exBye&&f.contentWindow.exBye()}catch{}f.remove();exFrame=null;hold={};window.focus();if(typeof exPartyDone==='function')exPartyDone()}
// 大地圖的連線訊息交給主城的組隊連線
window.exNet={send:o=>{if(window.EXL&&EXL.party&&typeof mpSend==='function')mpSend(o)}}
// 大地圖結束時呼叫。數字全部重新夾過範圍，才換算成獎勵
window.exDone=r=>{let v=JSON.stringify(r||{});setTimeout(()=>exFinish(JSON.parse(v)),0)}
function exFinish(r){if(!exFrame)return;let EX=window.EXL,d=EX.d,D0=EX_DIFF[d];exClose()
 const I=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v)||0));r={win:!!(r&&r.win),lv:I(r&&r.lv,40),kills:I(r&&r.kills,900),elites:I(r&&r.elites,40),events:I(r&&r.events,40),seal:I(r&&r.seal,4),chests:I(r&&r.chests,20),time:I(r&&r.time,3600),boss:I(r&&r.boss,3600)}
 let c=EX.ch,C=EX_CH[c],quick=EX.mode==='quick',bossM=EX.mode==='boss',mods=String(EX.mods||'').split(',').filter(k=>EX_MODS[k]),mb=1+exModB(mods),L=Math.max(C.lv,Math.min(level,C.max))+D().lv,s=mobStat('shroom',Math.max(1,level),false,false),pts=bossM?(r.win?600:120):r.kills+r.elites*8+r.events*10+r.seal*30+(r.win?150:0)
 // 經驗＝這一級所需經驗的一部分：主線大約 3 場升一級（新手島很快），快速探險約 0.4 場
 let need=level>=120?pNeed():needXp(),ref=quick?320:c===0?420:1000,base=c===0?2.2:.34,over=level>C.max+3?.3:1,first=r.win&&exDaily(),bonus=first?2:1
 let frac=base*(quick?.4:bossM?.35:1)*mb*Math.max(.12,Math.min(1.3,pts/ref))*[1,1.25,1.5][d]*over
 let R={d,c,quick,isl:EX.isl,...r,xp:Math.round(need*frac*bonus),coin:Math.round(s.coin*D().coin*pts*D0.rw*(1+stat('gold')/100)*bonus*mb),badge:Math.round((bossM?(r.win?20:4):r.win?12+r.lv+r.seal*4:Math.floor((r.lv+r.seal*4)/2))*D0.rw*(quick?.4:1)*bonus*mb),items:[],lv0:level,left:0,first,over:over<1,mode:EX.mode,mods}
 // 裝備：主線每個星印一件、成功再加兩件；快速探險成功一件；背包滿了就掉在腳邊
 let n=bossM?(r.win?1:0):quick?(r.win?1:0):r.seal+(r.win?2:0);for(let i=0;i<n;i++){let top=r.win&&(quick||bossM||i>=r.seal),it=bossM?(Math.random()<.35+.1*d?makeUnique(C.max):makeItem(C.max,2,.2*D0.rw)):top&&Math.random()<.25+.12*d?makeUnique(L+2):makeItem(L+(top?2:1),top?2:1,(top?.15:.06)*D0.rw);R.items.push(it);if(bag.length<BAG_MAX)bag.push(it);else{R.left++;drops.push({x:x+70+R.left*46,y:688,t:clock,it})}}
 coins+=R.coin;rdSave.badges+=R.badge;exGain(R.xp)
 if(first){exSave.day=today();exSave.dw++}
 exSave.runs++;exSave.bestLv=Math.max(exSave.bestLv,r.lv);if(bossM&&r.win){exSave.bt=exSave.bt||[0,0,0,0,0];if(!exSave.bt[c]||r.boss<exSave.bt[c]){exSave.bt[c]=r.boss;R.rec=1}}
 exDQAdd(R)
 if(r.win&&!quick&&!bossM){exSave.wins++;if(!exSave.bestT||r.boss<exSave.bestT)exSave.bestT=r.boss;if(d===exSave.st[c]&&d<3){exSave.st[c]=d+1;R.unlock=d<2?EX_DIFF[d+1].n:'';if(d===0&&EX_CH[c+1])R.next=EX_CH[c+1]}exSave.open=Math.max(exSave.open,Math.min(2,exSave.st[c]));if(typeof cashEarn==='function')cashEarn(Math.round(30*D0.rw),'遠征成功')}
 exRes=R;save();display();openPanel('exEnd');sfx(r.win?'level':'ok')}
window.exQuit=()=>{setTimeout(()=>{exClose();openPanel('')},0)}
function exGain(n){if(level>=120){paraGain(n);xp=0;return}xp+=n;while(level<120&&xp>=needXp()){xp-=needXp();level++;hp=maxHP()}if(level>=120)xp=0}
// ---------- 面板 ----------
function exHTML(){let p=exPower(),pc=v=>'+'+Math.round(v*100)+'%',c=exCur(),C=EX_CH[c],st=exSave.st[c],star=n=>'★'.repeat(n)+'☆'.repeat(3-n)
 let chs='<div class="rdd">'+EX_CH.map((q,i)=>{let ok=exChOk(i);return '<button class="'+(i===c?'cta':'ghost')+'" data-exch="'+i+'" '+(ok?'':'disabled')+'>'+q.n+'<small>'+(ok?'Lv.'+q.lv+'–'+q.max+'　'+star(exSave.st[i]):exChWhy(i))+'</small></button>'}).join('')+'</div>'
 let isl=Object.entries(C.isl)
 let DQ=exDQ(),dq='<div class="rdcard"><b>每日挑戰</b><small>每天換三個，完成拿金幣、副本徽章、貓掌點。</small><div class="rdd">'+DQ.list.map((q,i)=>{let need=EX_DQ[q.t].need,ok=q.n>=need;return '<button class="'+(ok&&!q.got?'cta':'ghost')+'" data-exdq="'+i+'" '+(ok&&!q.got?'':'disabled')+'>'+exDQName(q)+'<small>'+(q.got?'已領取':ok?'領獎':q.n+' / '+need)+'</small></button>'}).join('')+'</div></div>'
 let body='<div class="rdlist">'+dq+'<div class="rdcard"><b>選章節</b><small>打贏章節首領會拿到星星（普通／困難／惡夢各一顆），第一顆星會開放下一章。</small>'+chs+'</div>'
  +'<div class="rdcard"><b>'+C.n+'</b><small>島嶼：'+isl.map(e=>e[1]).join('、')+'　首領：'+C.boss+(level>C.max+3?'　（等級太高，經驗會變少）':'')+'</small>'
  +'<p class=note style="margin:.5em 0 .2em"><b>主線遠征</b>　'+(c===0?'7':'12')+' 分鐘練到最強，時間到打首領</p><div class="rdd">'+EX_DIFF.map((D0,d)=>{let can=d<=Math.min(2,st);return '<button class="'+(can?'cta':'ghost')+'" data-exgo="'+d+'" '+(can?'':'disabled')+'>'+D0.n+'<small>'+(can?D0.d:'先通關'+EX_DIFF[d-1].n)+'</small></button>'}).join('')+'</div>'
  +(exMods(c).length?'<p class=note style="margin:.2em 0">今日詞綴：'+exMods(c).map(k=>'<b>'+EX_MODS[k].n+'</b>').join('、')+(exModB(exMods(c))?'（獎勵 +'+Math.round(exModB(exMods(c))*100)+'%）':'')+'</p>':'')
  +'<p class=note style="margin:.6em 0 .2em"><b>快速探險</b>　5 分鐘只去一座島，打倒島主就完成（獎勵約四成）</p><div class="rdd">'+isl.map(([k,n])=>'<button class="ghost" data-exq="'+k+'">'+n+'<small>普通難度</small></button>').join('')+'</div>'
  +'<p class=note style="margin:.6em 0 .2em"><b>首領挑戰</b>　直接帶著一組祝福打'+C.boss+'，必掉這一章最高等級的裝備'+(exSave.bt[c]?'（最快 '+Math.floor(exSave.bt[c]/60)+':'+String(exSave.bt[c]%60).padStart(2,'0')+'）':'')+'</p><div class="rdd">'+(st?EX_DIFF.map((D0,d)=>{let can=d<=Math.min(2,st);return '<button class="'+(can?'cta':'ghost')+'" data-exb="'+d+'" '+(can?'':'disabled')+'>'+D0.n+'<small>'+(can?'挑戰首領':'先通關'+EX_DIFF[d-1].n)+'</small></button>'}).join(''):'<button class="ghost" disabled>先打贏一次主線<small>才能挑戰首領</small></button>')+'</div></div>'
  +'<div class="rdcard"><b>你的遠征加成</b><small>等級和裝備越好，加成越高。每場的遠征等級、祝福、遺物都重新開始。</small><p class=note style="margin:.4em 0 0">攻擊 <b>'+pc(p.atk-1)+'</b>　生命 <b>'+pc(p.hp-1)+'</b>　暴擊 <b>'+pc(p.crit)+'</b>　移動 <b>'+pc(p.spd-1)+'</b></p></div>'
  +'<div class="rdcard"><b>帶進遠征的技能（選三招，依序放在 V／Q／E）</b><small>普攻'+(isShooter()?'是遠程射擊':'是近身攻擊')+'，翻滾可以躲招、翻上懸崖</small><div class="rdd">'+exAll().map(i=>{let n=exSel().indexOf(i);return '<button class="'+(n>=0?'cta':'ghost')+'" data-exsk="'+i+'" style="'+(n>=0?'':'border-color:'+skills[i][2])+'">'+skills[i][0]+'<small>'+(n>=0?'VQE'[n]:'點一下加入')+'</small></button>'}).join('')+'</div></div></div>'
  +'<p class=note>'+(exDaily()?'🎁 今天第一次勝利：經驗、金幣、徽章 ×2！':'今天的雙倍獎勵已經領過了，明天再來。')+'</p><p class=note>紀錄：出發 '+exSave.runs+' 次・成功 '+exSave.wins+' 次・最高遠征等級 '+exSave.bestLv+(exSave.bestT?'・最快打倒首領 '+Math.floor(exSave.bestT/60)+':'+String(exSave.bestT%60).padStart(2,'0'):'')+'</p>'
 return win('遠征隊長','貓咪大遠征',body,'')}
function exEndHTML(){let R=exRes;if(!R)return '';let t=R.time,li=(a,b)=>'<li><span>'+a+'</span><b>'+b+'</b></li>'
 let body='<div class="dgend"><span class="dgok" style="color:'+(R.win?'#5a7ad8':'#c8507a')+'">'+(R.mode==='boss'?(R.win?'挑戰成功！':'挑戰失敗'):R.quick?(R.win?'探險完成！':'探險結束'):R.win?'遠征成功！':'遠征結束')+'</span><p>'+EX_CH[R.c].n.split('・').pop()+(R.quick?'・'+EX_CH[R.c].isl[R.isl]:'')+'　'+EX_DIFF[R.d].n+'　時間 '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'　遠征等級 '+R.lv+(R.quick?'':'　星印 '+R.seal+' / '+Object.keys(EX_CH[R.c].isl).length)+'</p><ul>'+li('經驗','+'+R.xp.toLocaleString()+(level>R.lv0?'（升到 Lv.'+level+'）':''))+li('金幣','+'+R.coin.toLocaleString())+li('副本徽章','+'+R.badge)+li('裝備',R.items.length?R.items.length+' 件':'無')+'</ul>'
  +(R.items.length?'<p class=note>'+R.items.map(i=>'<b style="color:'+['#7a6a58','#2a78d0','#a88400','#d8640a','#94602a'][i.r]+'">'+i.name+'</b>').join('、')+'</p>':'')+(R.left?'<p class=note>背包滿了，'+R.left+' 件掉在你旁邊，記得撿。</p>':'')+(R.mods.length?'<p class=note>今日詞綴：'+R.mods.map(k=>EX_MODS[k].n).join('、')+(exModB(R.mods)?'，獎勵 +'+Math.round(exModB(R.mods)*100)+'%':'')+'</p>':'')+(R.rec?'<p class=note>首領挑戰新紀錄：'+Math.floor(R.boss/60)+':'+String(R.boss%60).padStart(2,'0')+'！</p>':'')+(R.first?'<p class=note>🎁 今天第一次勝利，獎勵 ×2！</p>':'')+(R.over?'<p class=note>你的等級比這一章高很多，經驗變少了。去下一章吧！</p>':'')+(R.unlock?'<p class=note>開放「'+R.unlock+'」難度！</p>':'')+(R.next?'<p class=note>開放下一章「'+R.next.n+'」'+(level<R.next.lv?'（Lv.'+R.next.lv+' 可以進入）':'')+'！</p>':'')+'</div>'
 return win('貓咪大遠征','帶回主城的獎勵',body,'<button class="ghost" data-exclose>回主城</button><button class="cta" data-exagain>再出發一次</button>')}
function exClick(b){let d=b.dataset
 if(d.exgo!=null){exGo(+d.exgo);return true}
 if(d.exq!=null){exGo(0,d.exq);return true}
 if(d.exb!=null){exGo(+d.exb,null,1);return true}
 if(d.exdq!=null){exDQClaim(+d.exdq);display();return true}
 if(d.exch!=null){let c=+d.exch;if(exChOk(c)){exSave.c=c;save();sfx('ok');display()}return true}
 if(d.exsk!=null){let i=+d.exsk,s=exSel();if(!exAll().includes(i))return true;if(s.includes(i)){if(s.length>1)s=s.filter(q=>q!==i)}else{s.push(i);if(s.length>3)s.shift()}exSave.sk[job]=s;if(s[0]!=null&&skillOK(s[0]))active=s[0];if(typeof asnLine==='function'&&asnLine())aslots=[s[1]??null,s[2]??null];save();display();return true}
 if(d.exagain!=null){openPanel('ex');return true}
 if(d.exclose!=null){openPanel('');return true}
 return false}
// 遠征隊長放進每座主城
function exInit(){for(const t of TOWNS){let M=maps[t];if(!M||!M.npcs)continue;let used=[...M.npcs.map(n=>n.x),...(M.portals||[]).map(p=>p.x),M.stone||-999,M.rift||-999],xx=null
 for(const gap of [150,120,95,75])if(xx==null)for(const from of [M.start+260,160])if(xx==null)for(let c=from;c<M.width-160;c+=20)if(used.every(u=>Math.abs(u-c)>gap)){xx=c;break}
 if(xx!=null)M.npcs.push({x:xx,name:'遠征隊長',role:'ex',look:{kind:'tabby',cloth:'#2a5a8a',scarf:'#ffb03a'},line:'想變強就跟我出發！從新手島開始，一章一章打上去。'})}}
