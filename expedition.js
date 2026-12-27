// 貓咪大遠征：主城（橫向）和俯視大地圖（isle.html）的連接。
// 在主城找「遠征隊長」→ 帶著自己的外觀、等級、裝備加成進入大地圖 → 打完把獎勵存回角色。
// 大地圖用同網站的 iframe 開在最上層；開著的時候主遊戲暫停。
// 在 rooms.js 之後、game.js 之前載入。
const EX_LV=10
const EX_DIFF=[{n:'普通',hp:1,dmg:1,rw:1,d:'第一次建議選這個'},{n:'困難',hp:1.7,dmg:1.35,rw:1.6,d:'獎勵 ×1.6'},{n:'惡夢',hp:2.7,dmg:1.75,rw:2.4,d:'獎勵 ×2.4'}]
let exSave={runs:0,wins:0,bestLv:0,bestT:0,open:0,sk:{}},exFrame=null,exRes=null
// 舊的 0–13 號技能沒有型態資料，這裡補上對應的俯視版型態
const EX_OLD=[{t:'proj',n:2,seq:1,sp:.05,g:'claw',tier:1},{t:'proj',n:1,boom:120,v:760,el:'fire',g:'yarn',tier:1},{t:'proj',n:1,v:880,el:'ice',g:'fish',tier:1},{t:'proj',n:1,v:900,el:'shock',g:'yarn',tier:1},{t:'proj',n:2,sp:.3,home:1,g:'yarn',tier:1},{t:'beam',len:620,h:60,g:'claw',tier:1},{t:'proj',n:1,pierce:2,el:'poison',g:'bone',tier:1},{t:'orbit',n:4,dur:6,rad:120,g:'claw',tier:1},{t:'chain',n:5,el:'shock',g:'bell',tier:2},{t:'rain',n:5,spread:260,r:130,el:'fire',g:'can',big:1,tier:2},{t:'rain',n:4,spread:300,r:110,el:'holy',g:'paw',target:1,tier:2},{t:'rain',n:16,spread:300,r:55,g:'fish',fast:1,tier:2},{t:'proj',n:10,ring:1,g:'claw',tier:2},{t:'dash',dist:360,el:'dark',g:'moon',tier:2}]
// 俯視版平衡係數：讓同一轉的技能在遠征裡強度相近（用實測傷害算出來的）
const EX_K={"0":1.6,"1":0.97,"2":1.6,"3":1.6,"4":1.19,"5":1.02,"6":1,"7":1.6,"9":0.76,"10":0.93,"12":1.6,"13":1.11,"14":1.6,"15":1.6,"16":1.59,"17":1.6,"18":1.43,"19":1.38,"20":1.8,"21":1.15,"22":1,"23":1,"24":1.15,"25":0.95,"27":1.15,"30":1.15,"31":0.6,"32":1.15,"33":0.98,"34":1.15,"35":0.79,"36":1.29,"39":1.8,"40":0.68,"44":1.6,"45":1.15,"46":0.6,"47":0.34,"48":0.32,"49":0.3,"51":0.55,"54":0.4,"55":1.6,"56":1.8,"57":1,"58":1.31,"59":1.15,"60":1,"61":0.82,"62":0.85,"63":0.67,"64":1.4,"65":1.01,"66":0.42,"67":0.3,"68":1.6,"69":1,"70":1.15,"71":1.15,"72":1,"73":1.8,"74":1.24,"75":0.61,"76":1.59,"77":1.27,"78":1.15,"79":0.52,"80":0.33,"81":1.48,"82":1,"83":1,"84":1.15,"85":1.8,"86":0.7,"87":1.15,"88":1.6,"89":0.61,"90":0.72,"91":1.18,"92":1.15,"93":0.34,"94":1.15,"95":1.6,"96":1.15,"97":1.15,"98":1,"99":0.95,"100":1.8,"101":1.8,"102":1.23,"103":1.23,"104":1.15,"105":0.89,"106":0.36,"107":1.15,"108":1.6,"109":1.6,"110":1.8,"111":1.15,"112":1.07,"113":1.09,"114":1.8,"115":0.82,"116":1.15,"117":0.51,"118":0.34,"119":0.34,"120":1.19,"121":1,"122":0.41,"123":0.67,"124":0.3,"125":1.39,"126":1.8,"127":0.52,"128":1.15,"129":0.53,"130":1,"131":1.15,"132":1.8,"133":0.5,"134":0.41,"135":1.15,"136":1.21,"137":1.5,"138":0.37,"139":0.44}
const exAll=()=>{let L=[];for(const j of jobPath())for(const i of JOBS[j].skills||[])if(skills[i]&&!L.includes(i))L.push(i);return L}
function exSel(){let A=exAll(),s=(exSave.sk[job]||[]).filter(i=>A.includes(i));if(!s.length)s=A.slice(-3).reverse();return s.slice(0,3)}
function exSaveData(){return exSave}
function exLoad(v){exSave={runs:0,wins:0,bestLv:0,bestT:0,open:0,sk:{}};if(v&&typeof v==='object'){for(const k in exSave)if(k!=='sk'&&Number.isInteger(v[k])&&v[k]>=0)exSave[k]=Math.min(v[k],k==='open'?2:1e7);if(v.sk&&typeof v.sk==='object')for(const j in v.sk)if(JOBS[j]&&Array.isArray(v.sk[j]))exSave.sk[j]=v.sk[j].filter(i=>Number.isInteger(i)&&skills[i]).slice(0,3)}}
// 等級和裝備換算成遠征加成：有感，但不會強到讓遠征沒得打（攻擊最多 +90%、生命最多 +80%）
function exPower(){let base=68+level*4,g=(base+flatAtk())/base*(1+stat('atk')/100)-1,h=maxHP()/(300+level*20)-1,l=Math.min(1,level/120)*.3,c=(v,m)=>Math.max(0,Math.min(m,v))
 return {atk:1+l+c(g*.25,.6),hp:1+l+c(h*.4,.5),crit:c(stat('crit')*.003,.15),spd:1+c(stat('spd')*.003,.12)}}
function exGo(d){if(level<EX_LV||exFrame||!(d>=0&&d<=exSave.open))return
 save();let D0=EX_DIFF[d],J=typeof gfxJob==='function'?gfxJob():null
 // 把手機瀏海的安全距離一起帶進去（iframe 裡讀不到）
 let p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(p);let S=getComputedStyle(p),safe=[S.paddingTop,S.paddingRight,S.paddingBottom,S.paddingLeft];p.remove()
 let sk=exSel().map(i=>({i,n:skills[i][0],col:skills[i][2],p:skills[i][3],cd:skills[i][4],d:i>=14?SK2[i-14][5]:EX_OLD[i],lv:Math.max(1,gemLv[i]|0),k:EX_K[i]||1}))
 window.EXL={name:BS.charName||'貓咪',job:JOBS[job].n,sk,shoot:isShooter()?heroWK():'',opt:JSON.parse(JSON.stringify(heroOpt())),col:J?J.c:'',borrow:!asnLine(),level,pow:exPower(),diff:{n:D0.n,hp:D0.hp,dmg:D0.dmg},safe,vol:muted?0:gameVolume/100,d}
 openPanel('');hold={};let f=document.createElement('iframe');f.src='isle.html?run';f.title='貓咪大遠征';f.allow='autoplay';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#1f9cb4';f.onload=()=>f.contentWindow&&f.contentWindow.focus();document.body.append(f);exFrame=f}
function exClose(){let f=exFrame;if(!f)return;try{f.contentWindow.exBye&&f.contentWindow.exBye()}catch{}f.remove();exFrame=null;hold={};window.focus()}
// 大地圖結束時呼叫。數字全部重新夾過範圍，才換算成獎勵
window.exDone=r=>{let v=JSON.stringify(r||{});setTimeout(()=>exFinish(JSON.parse(v)),0)}
function exFinish(r){if(!exFrame)return;let d=window.EXL.d,D0=EX_DIFF[d];exClose()
 const I=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v)||0));r={win:!!(r&&r.win),lv:I(r&&r.lv,40),kills:I(r&&r.kills,900),elites:I(r&&r.elites,40),events:I(r&&r.events,40),seal:I(r&&r.seal,4),chests:I(r&&r.chests,20),time:I(r&&r.time,3600),boss:I(r&&r.boss,3600)}
 let L=level+D().lv,s=mobStat('shroom',Math.max(1,level),false,false),pts=r.kills+r.elites*8+r.events*10+r.seal*30+(r.win?150:0)
 let R={d,...r,xp:Math.round(s.xp*D().xp*pts*D0.rw*1.6),coin:Math.round(s.coin*D().coin*pts*D0.rw*(1+stat('gold')/100)),badge:Math.round((r.win?12+r.lv+r.seal*4:Math.floor((r.lv+r.seal*4)/2))*D0.rw),items:[],lv0:level,left:0}
 // 裝備：每個星印一件，成功再加兩件；背包滿了就掉在腳邊
 let n=r.seal+(r.win?2:0);for(let i=0;i<n;i++){let top=r.win&&i>=r.seal,it=top&&Math.random()<.25+.12*d?makeUnique(L+2):makeItem(L+(top?2:1),top?2:1,(top?.15:.06)*D0.rw);R.items.push(it);if(bag.length<BAG_MAX)bag.push(it);else{R.left++;drops.push({x:x+70+R.left*46,y:688,t:clock,it})}}
 coins+=R.coin;rdSave.badges+=R.badge;exGain(R.xp)
 exSave.runs++;exSave.bestLv=Math.max(exSave.bestLv,r.lv);if(r.win){exSave.wins++;if(!exSave.bestT||r.boss<exSave.bestT)exSave.bestT=r.boss;if(d===exSave.open&&d<2){exSave.open=d+1;R.unlock=EX_DIFF[d+1].n}if(typeof cashEarn==='function')cashEarn(Math.round(30*D0.rw),'遠征成功')}
 exRes=R;save();display();openPanel('exEnd');sfx(r.win?'level':'ok')}
window.exQuit=()=>{setTimeout(()=>{exClose();openPanel('')},0)}
function exGain(n){if(level>=120){paraGain(n);xp=0;return}xp+=n;while(level<120&&xp>=needXp()){xp-=needXp();level++;hp=maxHP()}if(level>=120)xp=0}
// ---------- 面板 ----------
function exHTML(){let ok=level>=EX_LV,p=exPower(),pc=v=>'+'+Math.round(v*100)+'%'
 let body='<p class=note>傳送到俯視的大地圖，四座島自己選路線。12 分鐘內練到最強，時間到一起去打星落貓王！</p><div class="rdlist"><div class="rdcard"><b>你的遠征加成</b><small>等級和裝備越好，加成越高。每場的遠征等級、祝福、遺物都重新開始。</small><p class=note style="margin:.4em 0 0">攻擊 <b>'+pc(p.atk-1)+'</b>　生命 <b>'+pc(p.hp-1)+'</b>　暴擊 <b>'+pc(p.crit)+'</b>　移動 <b>'+pc(p.spd-1)+'</b></p></div>'
  +'<div class="rdcard"><b>帶進遠征的技能（選三招，依序放在 V／Q／E）</b><div class="rdd">'+exAll().map(i=>{let n=exSel().indexOf(i);return '<button class="'+(n>=0?'cta':'ghost')+'" data-exsk="'+i+'" style="'+(n>=0?'':'border-color:'+skills[i][2])+'">'+skills[i][0]+'<small>'+(n>=0?'VQE'[n]:'點一下加入')+'</small></button>'}).join('')+'</div></div>'+'<div class="rdcard"><b>選難度出發</b><small>普攻'+(isShooter()?'是遠程射擊':'是近身攻擊')+'，翻滾可以躲招、翻上懸崖</small><div class="rdd">'+EX_DIFF.map((D0,d)=>{let can=ok&&d<=exSave.open;return '<button class="'+(can?'cta':'ghost')+'" data-exgo="'+d+'" '+(can?'':'disabled')+'>'+D0.n+'<small>'+(can?D0.d:ok?'先通關'+EX_DIFF[d-1].n:'Lv.'+EX_LV+' 開放')+'</small></button>'}).join('')+'</div></div></div>'
  +'<p class=note>帶回來的獎勵：經驗、金幣、裝備、副本徽章、貓掌點。失敗也有一部分。</p><p class=note>紀錄：出發 '+exSave.runs+' 次・成功 '+exSave.wins+' 次・最高遠征等級 '+exSave.bestLv+(exSave.bestT?'・最快打倒首領 '+Math.floor(exSave.bestT/60)+':'+String(exSave.bestT%60).padStart(2,'0'):'')+'</p>'
 return win('遠征隊長','貓咪大遠征',body,'')}
function exEndHTML(){let R=exRes;if(!R)return '';let t=R.time,li=(a,b)=>'<li><span>'+a+'</span><b>'+b+'</b></li>'
 let body='<div class="dgend"><span class="dgok" style="color:'+(R.win?'#5a7ad8':'#c8507a')+'">'+(R.win?'遠征成功！':'遠征結束')+'</span><p>'+EX_DIFF[R.d].n+'　時間 '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'　遠征等級 '+R.lv+'　星印 '+R.seal+' / 4</p><ul>'+li('經驗','+'+R.xp.toLocaleString()+(level>R.lv0?'（升到 Lv.'+level+'）':''))+li('金幣','+'+R.coin.toLocaleString())+li('副本徽章','+'+R.badge)+li('裝備',R.items.length?R.items.length+' 件':'無')+'</ul>'
  +(R.items.length?'<p class=note>'+R.items.map(i=>'<b style="color:'+['#7a6a58','#2a78d0','#a88400','#d8640a','#94602a'][i.r]+'">'+i.name+'</b>').join('、')+'</p>':'')+(R.left?'<p class=note>背包滿了，'+R.left+' 件掉在你旁邊，記得撿。</p>':'')+(R.unlock?'<p class=note>開放「'+R.unlock+'」難度！</p>':'')+'</div>'
 return win('貓咪大遠征','帶回主城的獎勵',body,'<button class="ghost" data-exclose>回主城</button><button class="cta" data-exagain>再出發一次</button>')}
function exClick(b){let d=b.dataset
 if(d.exgo!=null){exGo(+d.exgo);return true}
 if(d.exsk!=null){let i=+d.exsk,s=exSel();if(!exAll().includes(i))return true;if(s.includes(i)){if(s.length>1)s=s.filter(q=>q!==i)}else{s.push(i);if(s.length>3)s.shift()}exSave.sk[job]=s;save();display();return true}
 if(d.exagain!=null){openPanel('ex');return true}
 if(d.exclose!=null){openPanel('');return true}
 return false}
// 遠征隊長放進每座主城
function exInit(){for(const t of TOWNS){let M=maps[t];if(!M||!M.npcs)continue;let used=[...M.npcs.map(n=>n.x),...(M.portals||[]).map(p=>p.x),M.stone||-999,M.rift||-999],xx=null
 for(const gap of [150,120,95,75])if(xx==null)for(const from of [M.start+260,160])if(xx==null)for(let c=from;c<M.width-160;c+=20)if(used.every(u=>Math.abs(u-c)>gap)){xx=c;break}
 if(xx!=null)M.npcs.push({x:xx,name:'遠征隊長',role:'ex',look:{kind:'tabby',cloth:'#2a5a8a',scarf:'#ffb03a'},line:'四座島、十二分鐘。練到多強，就打多強！'})}}
