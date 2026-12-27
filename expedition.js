// 貓咪大遠征：主城（橫向）和俯視大地圖（isle.html）的連接。
// 在主城找「遠征隊長」→ 帶著自己的外觀、等級、裝備加成進入大地圖 → 打完把獎勵存回角色。
// 大地圖用同網站的 iframe 開在最上層；開著的時候主遊戲暫停。
// 在 rooms.js 之後、game.js 之前載入。
const EX_LV=10
const EX_DIFF=[{n:'普通',hp:1,dmg:1,rw:1,d:'第一次建議選這個'},{n:'困難',hp:1.7,dmg:1.35,rw:1.6,d:'獎勵 ×1.6'},{n:'惡夢',hp:2.7,dmg:1.75,rw:2.4,d:'獎勵 ×2.4'}]
let exSave={runs:0,wins:0,bestLv:0,bestT:0,open:0},exFrame=null,exRes=null
function exSaveData(){return exSave}
function exLoad(v){exSave={runs:0,wins:0,bestLv:0,bestT:0,open:0};if(v&&typeof v==='object')for(const k in exSave)if(Number.isInteger(v[k])&&v[k]>=0)exSave[k]=Math.min(v[k],k==='open'?2:1e7)}
// 等級和裝備換算成遠征加成：有感，但不會強到讓遠征沒得打（攻擊最多 +90%、生命最多 +80%）
function exPower(){let base=68+level*4,g=(base+flatAtk())/base*(1+stat('atk')/100)-1,h=maxHP()/(300+level*20)-1,l=Math.min(1,level/120)*.3,c=(v,m)=>Math.max(0,Math.min(m,v))
 return {atk:1+l+c(g*.25,.6),hp:1+l+c(h*.4,.5),crit:c(stat('crit')*.003,.15),spd:1+c(stat('spd')*.003,.12)}}
function exGo(d){if(level<EX_LV||exFrame||!(d>=0&&d<=exSave.open))return
 save();let D0=EX_DIFF[d],J=typeof gfxJob==='function'?gfxJob():null
 // 把手機瀏海的安全距離一起帶進去（iframe 裡讀不到）
 let p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(p);let S=getComputedStyle(p),safe=[S.paddingTop,S.paddingRight,S.paddingBottom,S.paddingLeft];p.remove()
 window.EXL={name:BS.charName||'貓咪',job:JOBS[job].n,opt:JSON.parse(JSON.stringify(heroOpt())),col:J?J.c:'',borrow:!asnLine(),level,pow:exPower(),diff:{n:D0.n,hp:D0.hp,dmg:D0.dmg},safe,vol:muted?0:gameVolume/100,d}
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
  +'<div class="rdcard"><b>選難度出發</b><small>'+(asnLine()?'刺客技能：千刃月牙、月蝕連斬、影牙斷首':'你的職業還沒有俯視版技能，先借用刺客的三招；外觀和武器動作是你自己的')+'</small><div class="rdd">'+EX_DIFF.map((D0,d)=>{let can=ok&&d<=exSave.open;return '<button class="'+(can?'cta':'ghost')+'" data-exgo="'+d+'" '+(can?'':'disabled')+'>'+D0.n+'<small>'+(can?D0.d:ok?'先通關'+EX_DIFF[d-1].n:'Lv.'+EX_LV+' 開放')+'</small></button>'}).join('')+'</div></div></div>'
  +'<p class=note>帶回來的獎勵：經驗、金幣、裝備、副本徽章、貓掌點。失敗也有一部分。</p><p class=note>紀錄：出發 '+exSave.runs+' 次・成功 '+exSave.wins+' 次・最高遠征等級 '+exSave.bestLv+(exSave.bestT?'・最快打倒首領 '+Math.floor(exSave.bestT/60)+':'+String(exSave.bestT%60).padStart(2,'0'):'')+'</p>'
 return win('遠征隊長','貓咪大遠征',body,'')}
function exEndHTML(){let R=exRes;if(!R)return '';let t=R.time,li=(a,b)=>'<li><span>'+a+'</span><b>'+b+'</b></li>'
 let body='<div class="dgend"><span class="dgok" style="color:'+(R.win?'#5a7ad8':'#c8507a')+'">'+(R.win?'遠征成功！':'遠征結束')+'</span><p>'+EX_DIFF[R.d].n+'　時間 '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'　遠征等級 '+R.lv+'　星印 '+R.seal+' / 4</p><ul>'+li('經驗','+'+R.xp.toLocaleString()+(level>R.lv0?'（升到 Lv.'+level+'）':''))+li('金幣','+'+R.coin.toLocaleString())+li('副本徽章','+'+R.badge)+li('裝備',R.items.length?R.items.length+' 件':'無')+'</ul>'
  +(R.items.length?'<p class=note>'+R.items.map(i=>'<b style="color:'+['#7a6a58','#2a78d0','#a88400','#d8640a','#94602a'][i.r]+'">'+i.name+'</b>').join('、')+'</p>':'')+(R.left?'<p class=note>背包滿了，'+R.left+' 件掉在你旁邊，記得撿。</p>':'')+(R.unlock?'<p class=note>開放「'+R.unlock+'」難度！</p>':'')+'</div>'
 return win('貓咪大遠征','帶回主城的獎勵',body,'<button class="ghost" data-exclose>回主城</button><button class="cta" data-exagain>再出發一次</button>')}
function exClick(b){let d=b.dataset
 if(d.exgo!=null){exGo(+d.exgo);return true}
 if(d.exagain!=null){openPanel('ex');return true}
 if(d.exclose!=null){openPanel('');return true}
 return false}
// 遠征隊長放進每座主城
function exInit(){for(const t of TOWNS){let M=maps[t];if(!M||!M.npcs)continue;let used=[...M.npcs.map(n=>n.x),...(M.portals||[]).map(p=>p.x),M.stone||-999,M.rift||-999],xx=null
 for(const gap of [150,120,95,75])if(xx==null)for(const from of [M.start+260,160])if(xx==null)for(let c=from;c<M.width-160;c+=20)if(used.every(u=>Math.abs(u-c)>gap)){xx=c;break}
 if(xx!=null)M.npcs.push({x:xx,name:'遠征隊長',role:'ex',look:{kind:'tabby',cloth:'#2a5a8a',scarf:'#ffb03a'},line:'四座島、十二分鐘。練到多強，就打多強！'})}}
