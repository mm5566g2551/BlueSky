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
function exSel(){let A=exAll(),s=(exSave.sk[job]||[]).filter(i=>A.includes(i));if(!s.length){s=JOBS[job]?.tier===4?JOBS[job].skills.filter(i=>A.includes(i)).slice(0,3):A.slice(-3).reverse();if(s.length)exSave.sk[job]=s.slice(0,3)}return s.slice(0,3)}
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
 return {atk:1+l+c(g*.25,.6),hp:1+l+c(h*.4,.5),crit:c(stat('crit')*.003,.15),spd:1+c(stat('spd')*.003,.12),...combatTempoPower(),dr:Math.min(.6,(tstat('dr')+psvStat('dr'))/100),leech:stat('leech')/100,...talPower()}}
// pt：組隊出發（隊長選的章節、難度、詞綴；章節只看等級，難度由隊長決定）
function exGo(d,isl,boss,pt){let c=pt?pt.ch:exCur();if(exFrame)return
 if(pt){if(!EX_CH[c]||level<EX_CH[c].lv||!(d>=0&&d<=2))return}else if(!exChOk(c)||!(d>=0&&d<=Math.min(2,exSave.st[c])))return
 if(isl!=null&&!(isl in EX_CH[c].isl))return
 if(boss&&!exSave.st[c])return
 let mode=boss?'boss':isl?'quick':'main',mods=pt?String(pt.mods||'').split(',').filter(k=>EX_MODS[k]):mode==='main'?exMods(c):[]
 save();let D0=EX_DIFF[d],J=typeof gfxJob==='function'?gfxJob():null
 // 把手機瀏海的安全距離一起帶進去（iframe 裡讀不到）
 let p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(p);let S=getComputedStyle(p),safe=[S.paddingTop,S.paddingRight,S.paddingBottom,S.paddingLeft];p.remove()
 let sk=typeof isleSk==='function'?isleSk():exSel().map(i=>({i,n:skills[i][0],col:skills[i][2],p:skills[i][3],cd:skills[i][4],d:i>=14?SK2[i-14][5]:EX_OLD[i],lv:Math.max(1,gemLv[i]|0),lvm:skLvMul(i,gemLv[i]|0),k:(EX_K[i]||1)*CombatBalance.damage(i)}))
 window.EXL={name:BS.charName||'貓咪',job:JOBS[job].n,sk,shoot:isShooter()?heroWK():'',opt:JSON.parse(JSON.stringify(heroOpt())),col:J?J.c:'',borrow:!asnLine(),level,pow:exPower(),diff:{n:D0.n,hp:D0.hp,dmg:D0.dmg},safe,vol:muted?0:gameVolume/100,d,ch:c,mode,isl:isl||'',mods:mods.join(),party:pt?{me:pt.me,host:pt.host,n:pt.n}:null}
 openPanel('');hold={};let f=document.createElement('iframe');f.src='isle.html?run&v=20270102-05';f.title='貓咪大遠征';f.allow='autoplay';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#1f9cb4';f.onload=()=>{f.contentWindow?.focus();if(typeof MP!=='undefined'&&EXL.party)BlueNet.flush(f,MP.inbox)};document.body.append(f);exFrame=f}
function exClose(){let f=exFrame;if(!f)return;try{f.contentWindow.exBye&&f.contentWindow.exBye()}catch{}f.remove();exFrame=null;hold={};window.focus();if(typeof exPartyDone==='function')exPartyDone()}
// 大地圖的連線訊息交給主城的組隊連線
window.exNet={send:o=>!!(window.EXL&&EXL.party&&typeof mpSend==='function'&&mpSend(o)),stats:()=>BlueNet.stats(typeof MP!=='undefined'?MP.ws:null)}
// 大地圖結束時呼叫。數字全部重新夾過範圍，才換算成獎勵
window.exDone=r=>{let v=JSON.stringify(r||{});setTimeout(()=>exFinish(JSON.parse(v)),0)}
function exFinish(r){if(!exFrame)return;let EX=window.EXL,d=EX.d,D0=EX_DIFF[d];exClose()
 const I=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v)||0));r={win:!!(r&&r.win),lv:I(r&&r.lv,40),kills:I(r&&r.kills,900),elites:I(r&&r.elites,40),events:I(r&&r.events,40),seal:I(r&&r.seal,4),chests:I(r&&r.chests,20),time:I(r&&r.time,3600),boss:I(r&&r.boss,3600)}
 let c=EX.ch,C=EX_CH[c],quick=EX.mode==='quick',bossM=EX.mode==='boss',mods=String(EX.mods||'').split(',').filter(k=>EX_MODS[k]),mb=1+exModB(mods),L=Math.max(C.lv,Math.min(level,C.max))+D().lv,s=mobStat('shroom',Math.max(1,level),false,false),pts=bossM?(r.win?600:120):r.kills+r.elites*8+r.events*10+r.seal*30+(r.win?150:0)
 // 經驗＝這一級所需經驗的一部分：主線大約 3 場升一級（新手島很快），快速探險約 0.4 場
 let need=level>=120?pNeed():needXp(),ref=quick?320:c===0?420:1000,base=c===0?2.2:.34,over=level>C.max+3?.3:1,first=r.win&&exDaily(),bonus=first?2:1
 let frac=base*(quick?.4:bossM?.35:1)*mb*Math.max(.12,Math.min(1.3,pts/ref))*[1,1.25,1.5][d]*over
 let R={d,c,quick,isl:EX.isl,...r,xp:Math.round(need*frac*bonus*(1+petStat('xp')/100)),coin:Math.round(s.coin*D().coin*pts*D0.rw*(1+stat('gold')/100)*bonus*mb),badge:Math.round((bossM?(r.win?20:4):r.win?12+r.lv+r.seal*4:Math.floor((r.lv+r.seal*4)/2))*D0.rw*(quick?.4:1)*bonus*mb),items:[],lv0:level,left:0,first,over:over<1,mode:EX.mode,mods}
 // 裝備：主線每個星印一件、成功再加兩件；快速探險成功一件；背包滿了就掉在腳邊
 let n=bossM?(r.win?1:0):quick?(r.win?1:0):r.seal+(r.win?2:0);if(n&&Math.random()<Math.min(1,(tstat('loot')+petStat('loot'))/100))n++;let rm=1+tstat('rarity')/100;for(let i=0;i<n;i++){let top=r.win&&(quick||bossM||i>=r.seal),it=bossM?(Math.random()<Math.min(1,(.35+.1*d)*rm)?makeUnique(C.max):makeItem(C.max,2,.2*D0.rw)):top&&Math.random()<Math.min(1,(.25+.12*d)*rm)?makeUnique(L+2):makeItem(L+(top?2:1),top?2:1,(top?.15:.06)*D0.rw);R.items.push(it);if(bag.length<BAG_MAX)bag.push(it);else{R.left++;drops.push({x:x+70+R.left*46,y:688,t:clock,it})}}
 coins+=R.coin;rdSave.badges+=R.badge;exGain(R.xp);petAwardExp(d,r.win)
 if(first){exSave.day=today();exSave.dw++}
 exSave.runs++;exSave.bestLv=Math.max(exSave.bestLv,r.lv);if(bossM&&r.win){exSave.bt=exSave.bt||[0,0,0,0,0];if(!exSave.bt[c]||r.boss<exSave.bt[c]){exSave.bt[c]=r.boss;R.rec=1}}
 exDQAdd(R)
 if(r.win&&!quick&&!bossM){exSave.wins++;if(!exSave.bestT||r.boss<exSave.bestT)exSave.bestT=r.boss;if(d===exSave.st[c]&&d<3){exSave.st[c]=d+1;R.unlock=d<2?EX_DIFF[d+1].n:'';if(d===0&&EX_CH[c+1])R.next=EX_CH[c+1]}exSave.open=Math.max(exSave.open,Math.min(2,exSave.st[c]));if(typeof cashEarn==='function')cashEarn(Math.round(30*D0.rw),'遠征成功')}
 exRes=R;save();display();openPanel('exEnd');sfx(r.win?'level':'ok')}
window.exQuit=()=>{setTimeout(()=>{exClose();openPanel('')},0)}
function exGain(n){if(level>=120){paraGain(n);xp=0;return}xp+=n;while(level<120&&xp>=needXp()){xp-=needXp();level++;hp=maxHP()}if(level>=120)xp=0}
// ---------- 面板 ----------
// 章節插圖（自己畫的小 SVG，不用額外載圖）
const EX_ART=[
 // 新手島：草原小島、香菇
 '<rect width="160" height="90" fill="#8fd8f0"/><circle cx="130" cy="18" r="10" fill="#fff6a8"/><ellipse cx="40" cy="22" rx="16" ry="5" fill="#fff" opacity=".9"/><rect y="66" width="160" height="24" fill="#3aa8d0"/><ellipse cx="80" cy="66" rx="58" ry="14" fill="#e8d09a"/><ellipse cx="80" cy="60" rx="52" ry="14" fill="#6cc860"/><ellipse cx="66" cy="54" rx="22" ry="9" fill="#82d870"/><rect x="92" y="44" width="6" height="12" rx="2" fill="#fff4e0"/><ellipse cx="95" cy="44" rx="12" ry="8" fill="#e8504a"/><circle cx="91" cy="42" r="2" fill="#fff"/><circle cx="99" cy="44" r="1.6" fill="#fff"/><circle cx="58" cy="52" r="2" fill="#ffe14a"/><circle cx="72" cy="56" r="2" fill="#ff9ac0"/>',
 // 貓咪群島：海上幾座貓耳山小島
 '<rect width="160" height="90" fill="#7ad0ec"/><rect y="58" width="160" height="32" fill="#2e9cc8"/><path d="M0 66q10-3 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke="#bfeefa" stroke-width="2" fill="none"/><path d="M28 60l10-30 8 10 8-10 10 30z" fill="#5cbc5a"/><circle cx="42" cy="44" r="2" fill="#2a4a2a"/><circle cx="50" cy="44" r="2" fill="#2a4a2a"/><path d="M90 60l8-22 6 7 6-7 8 22z" fill="#78cc68"/><path d="M126 62l6-14 4 5 4-5 6 14z" fill="#8ad878"/><path d="M20 62h50" stroke="#e8d09a" stroke-width="4"/><path d="M86 62h36" stroke="#e8d09a" stroke-width="3"/><circle cx="20" cy="18" r="9" fill="#fff6a8"/>',
 // 沙海與礦坑：沙丘、金字塔、礦車
 '<rect width="160" height="90" fill="#ffd08a"/><circle cx="128" cy="20" r="12" fill="#fff0b0"/><path d="M60 62l26-36 26 36z" fill="#e8a850"/><path d="M86 26l26 36h-14z" fill="#c8843a"/><path d="M0 70q40-18 80-4t80-6v30H0z" fill="#f0b860"/><path d="M0 80q50-12 100 0t60-4v14H0z" fill="#d8984a"/><rect x="14" y="56" width="24" height="12" rx="2" fill="#6a4a3a"/><circle cx="20" cy="70" r="3" fill="#3a2a22"/><circle cx="32" cy="70" r="3" fill="#3a2a22"/><circle cx="22" cy="54" r="3" fill="#ffd84a"/><circle cx="29" cy="53" r="3" fill="#ffd84a"/>',
 // 冰與火：左邊冰山、右邊火山
 '<rect width="80" height="90" fill="#bfe6ff"/><rect x="80" width="80" height="90" fill="#4a2030"/><path d="M0 76l22-42 14 20 12-30 32 52z" fill="#eaf8ff"/><path d="M22 34l6 12-8 4zM48 24l8 14-10 2z" fill="#9ed2f4"/><path d="M80 80l30-44h16l34 44z" fill="#6a3030"/><path d="M110 36q8 8 16 0l-4 12q-4-4-8 0z" fill="#ff7a2a"/><path d="M114 36q4-16 0-26M122 36q6-12 2-22" stroke="#ffb04a" stroke-width="3" fill="none" opacity=".8"/><path d="M118 46l-6 34M122 48l8 32" stroke="#ff5a1a" stroke-width="3"/><rect y="80" width="160" height="10" fill="#2a1a28"/><circle cx="14" cy="16" r="1.6" fill="#fff"/><circle cx="60" cy="12" r="1.6" fill="#fff"/>',
 // 星空盡頭：夜空、月亮、星星、浮島
 '<rect width="160" height="90" fill="#1e1a4a"/><rect width="160" height="90" fill="url(#exg)" opacity=".6"/><defs><radialGradient id="exg" cx=".7" cy=".9" r=".8"><stop offset="0" stop-color="#9a5ad8"/><stop offset="1" stop-color="#1e1a4a" stop-opacity="0"/></radialGradient></defs><circle cx="40" cy="26" r="13" fill="#fff4c0"/><circle cx="46" cy="22" r="12" fill="#1e1a4a"/><g fill="#fff"><circle cx="90" cy="14" r="1.5"/><circle cx="120" cy="30" r="1.2"/><circle cx="140" cy="12" r="1.8"/><circle cx="20" cy="56" r="1.2"/><circle cx="70" cy="40" r="1"/><circle cx="104" cy="50" r="1.3"/></g><path d="M132 20l2 5 5 1-5 2-2 5-2-5-5-2 5-1z" fill="#ffe06a"/><path d="M70 74q20-10 40 0l-8 10h-24z" fill="#6a4aa8"/><path d="M76 72l8-14 4 5 4-5 8 14z" fill="#8a6ad8"/>'
]
// 面板：精簡版。上面選章節，中間一顆大的「出發」區，下面是快速探險／首領／每日／技能，說明文字盡量拿掉
const EX_CSS='<style>.exs{display:grid;gap:calc(.7*var(--u))}.exs button{font-family:var(--f);cursor:pointer}.exs button:disabled{cursor:default}'
 +'.exs .ch{display:flex;gap:calc(.5*var(--u));overflow-x:auto;padding:2px 2px 4px}.exs .ch button{flex:none;width:calc(8.6*var(--u));padding:0;overflow:hidden;display:flex;flex-direction:column;border-radius:calc(1*var(--u));border:calc(.18*var(--u)) solid #ecc898;background:#fff8ec;color:#6a4a32;font-weight:900;font-size:calc(.85*var(--u));position:relative}'
 +'.exs .ch svg{display:block;width:100%;height:auto}.exs .ch span{display:flex;flex-direction:column;align-items:center;padding:calc(.2*var(--u)) 0 calc(.25*var(--u));line-height:1.2}'
 +'.exs .ch button.on{border-color:var(--or);box-shadow:0 0 0 calc(.18*var(--u)) var(--or),0 calc(.25*var(--u)) 0 #b85a22;background:var(--or);color:#fff}.exs .ch i{font-style:normal;font-size:calc(.68*var(--u));letter-spacing:1px;color:#e0a020}.exs .ch .on i{color:#fff3c0}'
 +'.exs .ch button:disabled svg{filter:grayscale(1) brightness(.75)}.exs .ch button:disabled{color:#a89478}.exs .ch u{position:absolute;left:0;right:0;top:0;aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:calc(1.6*var(--u));text-shadow:0 1px 3px #0006}'
 +'.exs .hero{background:linear-gradient(135deg,#fff3dc,#ffe6c0);border:calc(.18*var(--u)) solid #ecc898;border-radius:calc(1.2*var(--u));padding:calc(.8*var(--u)) calc(1*var(--u));display:grid;gap:calc(.6*var(--u))}'
 +'.exs .hd{display:flex;align-items:baseline;gap:calc(.7*var(--u));flex-wrap:wrap}.exs .hd h3{margin:0;font-size:calc(1.6*var(--u));color:#5a3a22}.exs .hd span{color:#a07a58;font-weight:800;font-size:calc(.9*var(--u))}'
 +'.exs .go{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(.5*var(--u))}.exs .go button{padding:calc(.7*var(--u)) 0;border-radius:calc(1*var(--u));font-weight:900;font-size:calc(1.3*var(--u));border:calc(.2*var(--u)) solid var(--edge);color:#fff;box-shadow:0 calc(.25*var(--u)) 0 rgba(0,0,0,.25)}'
 +'.exs .go small{display:block;font-size:calc(.72*var(--u));opacity:.9}.exs .d0{background:var(--or)}.exs .d1{background:#d8603a}.exs .d2{background:#7a3a9a}.exs .go button:disabled{background:#e8dccb;color:#a89478;box-shadow:none;border-color:#d8c4a4}'
 +'.exs .tags{display:flex;gap:calc(.4*var(--u));flex-wrap:wrap}.exs .tags b{font-size:calc(.78*var(--u));padding:calc(.15*var(--u)) calc(.6*var(--u));border-radius:9em;background:#fff;border:1px solid #ecc898;color:#8a5a32}.exs .tags b.gift{background:#ffe066;border-color:#e0b020;color:#6a4a00}'
 +'.exs .row{display:grid;grid-template-columns:1fr 1fr;gap:calc(.7*var(--u))}.exs .box{background:#fff8ec;border:calc(.15*var(--u)) solid #ecc898;border-radius:calc(1*var(--u));padding:calc(.55*var(--u)) calc(.8*var(--u));display:grid;gap:calc(.4*var(--u));align-content:start}'
 +'.exs .box>p{margin:0;font-weight:900;color:#6a4a32;font-size:calc(1*var(--u))}.exs .box>p small{font-weight:700;color:#b08a68;margin-left:.4em;font-size:calc(.78*var(--u))}'
 +'.exs .pills{display:flex;gap:calc(.35*var(--u));flex-wrap:wrap}.exs .pills button{padding:calc(.3*var(--u)) calc(.8*var(--u));border-radius:9em;border:calc(.14*var(--u)) solid #d8b48a;background:#fff;color:#6a4a32;font-weight:800;font-size:calc(.88*var(--u))}'
 +'.exs .pills button.on{background:var(--or);border-color:var(--edge);color:#fff}.exs .pills button:disabled{opacity:.45}.exs .pills em{font-style:normal;display:inline-block;min-width:1.3em;margin-right:.35em;border-radius:.4em;background:#fff;color:var(--or);font-weight:900}'
 +'.exs .dq{display:grid;gap:calc(.3*var(--u))}.exs .dq button{display:grid;grid-template-columns:1fr auto;align-items:center;gap:calc(.5*var(--u));text-align:left;padding:calc(.3*var(--u)) calc(.6*var(--u));border-radius:calc(.7*var(--u));border:calc(.13*var(--u)) solid #ecc898;background:#fff;color:#6a4a32;font-weight:800;font-size:calc(.82*var(--u))}'
 +'.exs .dq button.ok{background:var(--or);border-color:var(--edge);color:#fff}.exs .dq button.got{opacity:.5}.exs .dq u{text-decoration:none;font-size:calc(.75*var(--u))}.exs .dq s{grid-column:1/-1;height:4px;border-radius:4px;background:#f0e0c8;overflow:hidden;text-decoration:none}.exs .dq s i{display:block;height:100%;background:#7dc8ff}'
 +'.exs .pw{display:flex;gap:calc(.9*var(--u));justify-content:center;color:#8a6a4a;font-weight:800;font-size:calc(.82*var(--u))}.exs .pw b{color:#5a3a22}'
 +'@media (max-width:640px){.exs .row{grid-template-columns:1fr}}</style>'
function exHTMLA(){let p=exPower(),pc=v=>'+'+Math.round(v*100)+'%',c=exCur(),C=EX_CH[c],st=exSave.st[c],star=n=>'★'.repeat(n)+'☆'.repeat(3-n),nm=q=>q.n.split('・').pop(),mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 // 章節：只顯示名字和星星；沒開的顯示鎖和開放等級
 let chs='<div class="ch">'+EX_CH.map((q,i)=>{let ok=exChOk(i);return '<button class="'+(i===c?'on':'')+'" data-exch="'+i+'" '+(ok?'':'disabled')+' title="'+(ok?'Lv.'+q.lv+'–'+q.max:exChWhy(i))+'"><svg viewBox="0 0 160 90" aria-hidden="true">'+EX_ART[i]+'</svg>'+(ok?'':'<u>🔒</u>')+'<span>'+nm(q)+'<i>'+(ok?star(exSave.st[i]):'Lv.'+q.lv)+'</i></span></button>'}).join('')+'</div>'
 // 主線：三顆難度大按鈕
 let mods=exMods(c),mb=exModB(mods)
 let tags=(exDaily()?'<b class="gift">🎁 今日首勝 ×2</b>':'')+mods.map(k=>'<b>'+EX_MODS[k].n+'</b>').join('')+(mb?'<b>獎勵 +'+Math.round(mb*100)+'%</b>':'')+(level>C.max+3?'<b>等級太高・經驗變少</b>':'')
 let hero='<div class="hero"><div class="hd"><h3>'+nm(C)+'</h3><span>首領 '+C.boss+'・'+(c===0?'7':'12')+' 分鐘</span></div>'
  +'<div class="go">'+EX_DIFF.map((D0,d)=>{let can=d<=Math.min(2,st);return '<button class="d'+d+'" data-exgo="'+d+'" '+(can?'':'disabled')+'>'+(can?'':'🔒 ')+D0.n+'<small>'+(d?'獎勵 ×'+D0.rw:'出發')+'</small></button>'}).join('')+'</div>'
  +(tags?'<div class="tags">'+tags+'</div>':'')+'</div>'
 // 快速探險＋首領挑戰
 let isl=Object.entries(C.isl)
 let quick='<div class="box"><p>⚡ 快速探險<small>5 分鐘・一座島</small></p><div class="pills">'+isl.map(([k,n])=>'<button data-exq="'+k+'">'+n+'</button>').join('')+'</div></div>'
 let boss='<div class="box"><p>👑 首領挑戰<small>'+(exSave.bt[c]?'最快 '+mm(exSave.bt[c]):'必掉高級裝備')+'</small></p><div class="pills">'+(st?EX_DIFF.map((D0,d)=>{let can=d<=Math.min(2,st);return '<button data-exb="'+d+'" '+(can?'':'disabled')+'>'+(can?'':'🔒 ')+D0.n+'</button>'}).join(''):'<button disabled>🔒 先打贏一次主線</button>')+'</div></div>'
 // 每日：一行一個，有進度條
 let DQ=exDQ(),dq='<div class="box"><p>📅 每日挑戰</p><div class="dq">'+DQ.list.map((q,i)=>{let need=EX_DQ[q.t].need,ok=q.n>=need;return '<button class="'+(q.got?'got':ok?'ok':'')+'" data-exdq="'+i+'" '+(ok&&!q.got?'':'disabled')+'>'+exDQName(q)+'<u>'+(q.got?'✓':ok?'領獎':q.n+'/'+need)+'</u><s><i style="width:'+Math.round(Math.min(1,q.n/need)*100)+'%"></i></s></button>'}).join('')+'</div></div>'
 // 技能：選中的標上 V／Q／E
 let sk='<div class="box"><p>🐾 帶三招<small>點一下換</small></p><div class="pills">'+exAll().map(i=>{let n=exSel().indexOf(i);return '<button class="'+(n>=0?'on':'')+'" data-exsk="'+i+'"'+(n>=0?'':' style="border-color:'+skills[i][2]+'"')+'>'+(n>=0?'<em>'+'VQE'[n]+'</em>':'')+skills[i][0]+'</button>'}).join('')+'</div></div>'
 let pw='<div class="pw"><span>⚔ 攻擊 <b>'+pc(p.atk-1)+'</b></span><span>❤ 生命 <b>'+pc(p.hp-1)+'</b></span><span>✦ 暴擊 <b>'+pc(p.crit)+'</b></span><span>👟 移動 <b>'+pc(p.spd-1)+'</b></span></div>'
 let body=EX_CSS+'<div class="exs">'+chs+hero+'<div class="row">'+quick+boss+'</div><div class="row">'+dq+sk+'</div>'+pw+'</div>'
 return win('大遠征','',body,'')}
// 版本 B：霓影巷風（深紫底、霓虹粉／青）。左邊大章節插圖＋出發，右邊快速探險／首領／每日／技能
const EX_UI='B'
const EX_CSSB='<style>.win:has(.exn){background:#1c1236;border-color:#c07aff;box-shadow:0 0 calc(1.6*var(--u)) #b05aff88,inset 0 0 calc(2*var(--u)) #6a2aa855}.win:has(.exn)::before,.win:has(.exn)::after{background:radial-gradient(ellipse 46% 62% at 50% 78%,#ff6ad8 98%,transparent),#1c1236;border-color:#c07aff}'
 +'.win:has(.exn) .wh{border-bottom-color:#6a3aa8}.win:has(.exn) .wt h2{color:#fff;text-shadow:0 0 10px #ff5ad8,0 0 2px #ff5ad8}.win:has(.exn) .wt svg,.win:has(.exn) .wt path{fill:#ff8ae0}.win:has(.exn) .x{background:#ff4ab8;border-color:#ffd0f0;box-shadow:0 0 10px #ff4ab8}'
 +'.exn{--nc:#5ae8ff;--np:#ff5ad8;--nv:#c07aff;--card:#2a1c4e;--ln:#4a3480;color:#e8dcff;display:grid;grid-template-columns:1.25fr 1fr;gap:calc(.8*var(--u))}.exn button{font-family:var(--f);cursor:pointer;color:inherit}.exn button:disabled{cursor:default}'
 +'.exn .L{display:grid;gap:calc(.6*var(--u));align-content:start}.exn .R{display:grid;gap:calc(.6*var(--u));align-content:start}'
 +'.exn .ban{position:relative;border-radius:calc(1.2*var(--u));overflow:hidden;border:calc(.15*var(--u)) solid var(--nv);box-shadow:0 0 calc(.8*var(--u)) #c07aff66}.exn .ban svg{display:block;width:100%;height:calc(12*var(--u))}'
 +'.exn .ban .t{position:absolute;left:0;right:0;bottom:0;padding:calc(1.6*var(--u)) calc(1*var(--u)) calc(.6*var(--u));background:linear-gradient(transparent,#140a2ae6);display:flex;align-items:flex-end;justify-content:space-between;gap:calc(.6*var(--u))}'
 +'.exn .ban h3{margin:0;font-size:calc(1.7*var(--u));color:#fff;text-shadow:0 0 8px var(--np)}.exn .ban .t span{font-weight:800;font-size:calc(.82*var(--u));color:#d8c8ff}.exn .ban i{font-style:normal;color:#ffe06a;letter-spacing:2px;text-shadow:0 0 6px #ffb020}'
 +'.exn .ar{position:absolute;top:50%;translate:0 -70%;width:calc(2.4*var(--u));height:calc(2.4*var(--u));border-radius:50%;border:calc(.15*var(--u)) solid var(--nc);background:#140a2acc;color:var(--nc);font-weight:900;font-size:calc(1.1*var(--u));box-shadow:0 0 8px #5ae8ff88}.exn .ar.p{left:calc(.5*var(--u))}.exn .ar.n{right:calc(.5*var(--u))}.exn .ar:disabled{opacity:.35;box-shadow:none}'
 +'.exn .ar small{position:absolute;top:50%;right:120%;translate:0 -50%;background:#140a2acc;padding:1px 6px;border-radius:9em;white-space:nowrap;font-size:calc(.62*var(--u));color:#d8c8ff}'
 +'.exn .dots{display:flex;justify-content:center;gap:calc(.35*var(--u))}.exn .dots button{width:calc(.7*var(--u));height:calc(.7*var(--u));padding:0;border-radius:50%;border:0;background:#4a3480}.exn .dots button.on{background:var(--np);box-shadow:0 0 6px var(--np);width:calc(1.6*var(--u));border-radius:9em}.exn .dots button:disabled{background:#2e2250}'
 +'.exn .go{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(.45*var(--u))}.exn .go button{padding:calc(.6*var(--u)) 0;border-radius:calc(.9*var(--u));font-weight:900;font-size:calc(1.25*var(--u));color:#fff;border:calc(.16*var(--u)) solid}'
 +'.exn .go small{display:block;font-size:calc(.7*var(--u));opacity:.85;font-weight:700}.exn .d0{background:linear-gradient(#2fb8d8,#1a7aa8);border-color:var(--nc)!important;box-shadow:0 0 10px #5ae8ff88}.exn .d1{background:linear-gradient(#e84ab8,#a82a88);border-color:#ff9ae8!important;box-shadow:0 0 10px #ff5ad888}.exn .d2{background:linear-gradient(#8a4ae8,#5a2aa8);border-color:#d0a8ff!important;box-shadow:0 0 10px #c07aff88}'
 +'.exn .go button:disabled{background:#2a1c4e;border-color:#4a3480!important;box-shadow:none;color:#7a6aa8}'
 +'.exn .tags{display:flex;gap:calc(.35*var(--u));flex-wrap:wrap}.exn .tags b{font-size:calc(.74*var(--u));padding:calc(.12*var(--u)) calc(.6*var(--u));border-radius:9em;border:1px solid var(--ln);color:#d8c8ff;background:#241844}.exn .tags b.gift{border-color:#ffd04a;color:#ffe06a;box-shadow:0 0 6px #ffc02a66}'
 +'.exn .box{background:var(--card);border:1px solid var(--ln);border-radius:calc(1*var(--u));padding:calc(.5*var(--u)) calc(.7*var(--u));display:grid;gap:calc(.4*var(--u))}.exn .box>p{margin:0;font-weight:900;font-size:calc(.95*var(--u));color:#fff;display:flex;align-items:baseline;gap:.5em}.exn .box>p small{font-weight:700;color:#9a88c8;font-size:calc(.74*var(--u))}'
 +'.exn .isl{display:grid;grid-template-columns:repeat(2,1fr);gap:calc(.35*var(--u))}.exn .isl button,.exn .pills button{padding:calc(.35*var(--u)) calc(.5*var(--u));border-radius:calc(.7*var(--u));border:1px solid var(--nc);background:#5ae8ff14;font-weight:800;font-size:calc(.86*var(--u));color:#bff4ff}'
 +'.exn .pills{display:flex;gap:calc(.35*var(--u))}.exn .pills button{flex:1;border-color:var(--np);background:#ff5ad814;color:#ffc8f0}.exn .pills button:disabled{opacity:.4}'
 +'.exn .dq{display:grid;gap:calc(.3*var(--u))}.exn .dq button{display:grid;grid-template-columns:1fr auto;gap:calc(.2*var(--u)) calc(.5*var(--u));text-align:left;padding:calc(.25*var(--u)) calc(.55*var(--u));border-radius:calc(.6*var(--u));border:1px solid var(--ln);background:#1c1236;font-weight:800;font-size:calc(.78*var(--u))}'
 +'.exn .dq button.ok{border-color:#ffd04a;background:#ffc02a22;color:#ffe9a0;box-shadow:0 0 8px #ffc02a55}.exn .dq button.got{opacity:.45}.exn .dq u{text-decoration:none;color:var(--nc)}.exn .dq .ok u{color:#ffe06a}.exn .dq s{grid-column:1/-1;height:3px;border-radius:3px;background:#3a2a66;overflow:hidden}.exn .dq s i{display:block;height:100%;background:linear-gradient(90deg,var(--nc),var(--np))}'
 +'.exn .slots{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(.35*var(--u))}.exn .slots div{border:1px solid var(--nv);border-radius:calc(.7*var(--u));padding:calc(.3*var(--u));text-align:center;font-weight:800;font-size:calc(.8*var(--u));background:#c07aff18;min-height:calc(2.4*var(--u))}.exn .slots b{display:block;color:var(--nv);font-size:calc(.95*var(--u));text-shadow:0 0 6px var(--nv)}'
 +'.exn .sk{display:flex;gap:calc(.3*var(--u));flex-wrap:wrap}.exn .sk button{padding:calc(.2*var(--u)) calc(.6*var(--u));border-radius:9em;border:1px solid var(--ln);background:none;font-weight:700;font-size:calc(.76*var(--u));color:#b8a8e8}.exn .sk button.on{border-color:var(--nv);color:#fff;background:#c07aff33}'
 +'.exn .pw{grid-column:1/-1;display:flex;gap:calc(1*var(--u));justify-content:center;color:#9a88c8;font-weight:800;font-size:calc(.8*var(--u))}.exn .pw b{color:var(--nc)}'
 +'@media (max-width:640px){.exn{grid-template-columns:1fr}}</style>'
function exHTMLB(){let p=exPower(),pc=v=>'+'+Math.round(v*100)+'%',c=exCur(),C=EX_CH[c],st=exSave.st[c],star=n=>'★'.repeat(n)+'☆'.repeat(3-n),nm=q=>q.n.split('・').pop(),mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 let pv=c-1,nx=c+1,okP=pv>=0&&exChOk(pv),okN=nx<EX_CH.length&&exChOk(nx)
 let ban='<div class="ban"><svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+EX_ART[c]+'</svg>'
  +'<button class="ar p" data-exch="'+pv+'" '+(okP?'':'disabled')+' aria-label="上一章">‹</button>'
  +'<button class="ar n" data-exch="'+nx+'" '+(okN?'':'disabled')+' aria-label="下一章">'+(nx<EX_CH.length&&!okN?'🔒':'›')+(nx<EX_CH.length&&!okN?'<small>'+exChWhy(nx)+'</small>':'')+'</button>'
  +'<div class="t"><div><h3>'+nm(C)+'</h3><span>首領 '+C.boss+'・'+(c===0?'7':'12')+' 分鐘</span></div><i>'+star(st)+'</i></div></div>'
 let dots='<div class="dots">'+EX_CH.map((q,i)=>'<button class="'+(i===c?'on':'')+'" data-exch="'+i+'" '+(exChOk(i)?'':'disabled')+' title="'+nm(q)+'"></button>').join('')+'</div>'
 let mods=exMods(c),mb=exModB(mods)
 let tags=(exDaily()?'<b class="gift">🎁 今日首勝 ×2</b>':'')+mods.map(k=>'<b>'+EX_MODS[k].n+'</b>').join('')+(mb?'<b>獎勵 +'+Math.round(mb*100)+'%</b>':'')+(level>C.max+3?'<b>等級太高・經驗變少</b>':'')
 let go='<div class="go">'+EX_DIFF.map((D0,d)=>{let can=d<=Math.min(2,st);return '<button class="d'+d+'" data-exgo="'+d+'" '+(can?'':'disabled')+'>'+(can?'':'🔒 ')+D0.n+'<small>'+(d?'獎勵 ×'+D0.rw:'出發')+'</small></button>'}).join('')+'</div>'
 let isl=Object.entries(C.isl)
 let quick='<div class="box"><p>⚡ 快速探險<small>5 分鐘</small></p><div class="isl">'+isl.map(([k,n])=>'<button data-exq="'+k+'">'+n+'</button>').join('')+'</div></div>'
 let boss='<div class="box"><p>👑 首領挑戰<small>'+(exSave.bt[c]?'最快 '+mm(exSave.bt[c]):'必掉高級裝備')+'</small></p><div class="pills">'+(st?EX_DIFF.map((D0,d)=>{let can=d<=Math.min(2,st);return '<button data-exb="'+d+'" '+(can?'':'disabled')+'>'+(can?'':'🔒 ')+D0.n+'</button>'}).join(''):'<button disabled>🔒 先打贏一次主線</button>')+'</div></div>'
 let DQ=exDQ(),dq='<div class="box"><p>📅 每日挑戰</p><div class="dq">'+DQ.list.map((q,i)=>{let need=EX_DQ[q.t].need,ok=q.n>=need;return '<button class="'+(q.got?'got':ok?'ok':'')+'" data-exdq="'+i+'" '+(ok&&!q.got?'':'disabled')+'>'+exDQName(q)+'<u>'+(q.got?'✓':ok?'領獎':q.n+'/'+need)+'</u><s><i style="width:'+Math.round(Math.min(1,q.n/need)*100)+'%"></i></s></button>'}).join('')+'</div></div>'
 let sel=exSel(),sk='<div class="box"><p>🐾 技能<small>點下面換招</small></p><div class="slots">'+[0,1,2].map(n=>'<div><b>'+'VQE'[n]+'</b>'+(sel[n]!=null?skills[sel[n]][0]:'—')+'</div>').join('')+'</div><div class="sk">'+exAll().map(i=>'<button class="'+(sel.includes(i)?'on':'')+'" data-exsk="'+i+'">'+skills[i][0]+'</button>').join('')+'</div></div>'
 let pw='<div class="pw"><span>⚔ <b>'+pc(p.atk-1)+'</b></span><span>❤ <b>'+pc(p.hp-1)+'</b></span><span>✦ <b>'+pc(p.crit)+'</b></span><span>👟 <b>'+pc(p.spd-1)+'</b></span></div>'
 return win('大遠征','',EX_CSSB+'<div class="exn"><div class="L">'+ban+dots+go+(tags?'<div class="tags">'+tags+'</div>':'')+quick+'</div><div class="R">'+boss+dq+sk+'</div>'+pw+'</div>','')}
function exHTML(){return EX_UI==='B'?exHTMLB():exHTMLA()}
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
