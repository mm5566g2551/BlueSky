// 刺客戰鬥原型：只影響刺客系列（刺客 → 月影貓刺客 → 冥夜貓皇），其他職業照舊。
// 1. 三個主動技能欄：欄位 1 = 原本的「裝備技能」（V），欄位 2、3 用 Q、E；各欄位皆有技能冷卻。
//    三個欄位各自有輔助毛球，技能等級共用。
// 2. 新爆發技能「影牙斷首」；偷襲貓拳、月蝕連斬、冥夜千斬放在欄位 2／3 時有冷卻。
// 3. 手感：翻滾時的按鍵預輸入保留、翻滾後 0.12 秒仍無敵、欄位技能可取消普攻後搖。
// 4. 三件測試裝備（只能用 GM 取得，不會掉落）：影月飛鏢爪、突刺夜行衣、影分身頭巾。
// 5. 測試場：貓薄荷花園（地圖 13）改成成群的怪、兩隻固定精英、試煉首領「影貓試煉官」。
// 在 skills2.js 之後、game.js 之前載入；用到 game.js 的變數都在執行時才讀。

// ---------- 技能 ----------
SK2.push(['影牙斷首','閃到前方敵人身邊連斬四刀，適合打精英與首領','#ff3a6a',120,.6,{t:'dash',dist:190,hits:4,el:'dark',g:'moon',tier:2,cd:7}])
const ASN_BURST=14+SK2.length-1
// 固定保留 140 影牙斷首，再附加四轉技能。
SK2.push(...FOURTH_SKILLS.map(r=>{let d={...r[9]}
 // Compatibility for the legacy 2D combat/icon path: all geometry has finite defaults.
 if(d.t==='beam'){d.len=d.len||d.reach||550;d.h=d.h||d.w||75}
 if(d.t==='dash'){d.dist=d.dist||Math.min(420,d.reach||300);d.hits=d.hits||2}
 if(d.t==='rain'){d.n=d.n||d.hits||4;d.spread=d.spread||250;d.r=d.r||140}
 if(d.t==='field'){d.r=d.r||200;d.dur=d.dur||3}
 if(d.t==='proj'){d.n=d.n||d.hits||1;d.v=d.v||1050;d.life=d.life||1}
 return [r[2],r[5],r[6],r[7],r[8],d]}))
// 放在欄位 2、3 時的冷卻（秒）；沒寫的技能用「施放間隔 × 3，最少 1.2 秒」
SK2[22-14][5].cd=2.5;SK2[43-14][5].cd=3;SK2[53-14][5].cd=6
const asnLine=()=>typeof jobPath==='function'&&jobPath().includes('assassin')
let aslots=[null,null],aslotLinks=[[],[]],asnEdit=0,aslotCd=[0,0],asnIfr=0,asnCritT=0,asnShT=0,shadowQ=[],shadowFx=[],asnLayout=null,asnInited=false
const asnCdOf=id=>{let d=skDef(id);return (d&&d.cd?d.cd:Math.max(1.2,skills[id][4]*3))*(typeof rdHas==='function'&&rdHas('cd')?.7:1)}
const asnReady=i=>asnLine()&&aslots[i]!=null&&skills[aslots[i]]&&skillOK(aslots[i])&&clock>=aslotCd[i]
function asnSave(){return aslots}
function asnLinksSave(){return aslotLinks}
function asnLoad(v,L){aslots=[null,null];aslotLinks=[[],[]];if(Array.isArray(v))v.slice(0,2).forEach((id,i)=>{if(Number.isInteger(id)&&id>=0&&id<200)aslots[i]=id})
 if(Array.isArray(L))L.slice(0,2).forEach((l,i)=>{if(Array.isArray(l)&&l.length<=5&&l.every(g=>Number.isInteger(g)&&gems[g]))aslotLinks[i]=l.slice()})}
// 輔助毛球：每一格分開設定（欄位 1 = 原本的 links）
const asnEditing=()=>asnLine()&&asnEdit>0
const asnEditLinks=()=>asnEditing()?aslotLinks[asnEdit-1]:links
const asnEditName=()=>asnLine()?'（欄位 '+(asnEdit+1)+'：'+esc(skills[[active,aslots[0],aslots[1]][asnEdit]]?.[0]||'空')+'）':''
function asnEditTabs(){if(!asnLine())return '';return '<div class="asedit"><span>設定哪一格的輔助毛球：</span>'+[0,1,2].map(i=>'<button class="'+(asnEdit===i?'cta':'ghost')+'" data-asedit="'+i+'">欄位 '+(i+1)+'（'+['V','Q','E'][i]+'）</button>').join('')+'</div>'}
function asnGemToggle(i){let L=aslotLinks[asnEdit-1];if(L.includes(i)){aslotLinks[asnEdit-1]=L.filter(n=>n!==i);return ''}if(L.length<gemSlots()){L.push(i);return ''}return JOBS[job].n+'每格最多裝 '+gemSlots()+' 顆，先卸下一顆'}
// 欄位技能真正施放（在動作的出手點呼叫）
function asnCast(i){let id=aslots[i];if(id==null||!skills[id])return;let a0=active,l0=links;active=id;links=aslotLinks[i].filter(g=>gemOK(g)).slice(0,gemSlots());try{fire()}finally{active=a0;links=l0};aslotCd[i]=clock+asnCdOf(id)}
function asnPress(k){let i=k==='Q2'?0:1
 if(!asnLine())return false
 if(aslots[i]==null||!skillOK(aslots[i])){damage.push({x,y:y-150,n:'技能欄 '+(i+2)+' 是空的，到技能面板（K）設定',t:clock,c:'#e2ccff'});return false}
 if(clock<aslotCd[i])return false
 queued=k;expires=clock+Math.max(.21,dash+.05);return true}
// ---------- 測試裝備 ----------
UNIQUES.push(
 {k:'asnBounce',slot:'weapon',test:1,name:'影月飛鏢爪',mods:{atk:16,crit:4},d:'【刺客測試】刺客系的投射技能多彈射 2 個目標（每彈一次傷害 −25%）'},
 {k:'asnCrit',slot:'armor',test:1,name:'突刺夜行衣',mods:{hp:60,crit:3},d:'【刺客測試】施放突進類技能後 3 秒內暴擊率 +40%'},
 {k:'asnShadow',slot:'hat',test:1,name:'影分身頭巾',mods:{spell:12,hp:30},d:'【刺客測試】施放技能時，影分身隔 0.25 秒再放一次（傷害 40%，突進技能除外，每 1.2 秒最多一次）'})
function asnGive(){let n=0;for(const k of ['asnBounce','asnCrit','asnShadow']){if(bag.length>=BAG_MAX)break;let U=UNIQUES.find(u=>u.k===k),L=level+D().lv,it=makeItem(L)
  Object.assign(it,{slot:U.slot,r:4,name:U.name,u:U.k,mods:{}});let bk=BASESTAT[U.slot][0];it.base=Math.round(bk==='flat'?6+L*2.2:bk==='hp'?20+L*7:bk==='spd'?4+L*.4:6+L)
  for(let q in U.mods)it.mods[q]=Math.round(U.mods[q]*(1+L*.05));bag.push(it);n++}
 save();return n}
const asnBounce=()=>asnLine()&&uHas('asnBounce')?2:0
function asnOnCast(id){let d=skDef(id)
 if(!asnLine())return
 if(d&&d.t==='dash'&&uHas('asnCrit')){asnCritT=clock+3;damage.push({x,y:y-170,n:'暴擊率 +40%（3 秒）',t:clock,c:'#ff8aa8'})}
 if(uHas('asnShadow')&&clock>=asnShT&&!(d&&d.t==='dash')&&echoMul===1){asnShT=clock+1.2;shadowQ.push({t:clock+.25,sk:id,l:links.slice(),x:x-dir*70,y,d:dir})}}
// ---------- 測試場：貓薄荷花園 ----------
const ASN_MAP=13
function asnSpawn(M){let T=M.mobs,W=M.width,i=0
 // 一群一群的怪，群和群之間要走一段路
 let n0=mobs.length
 for(let a=700;a<W-1700;a+=520){let n=3+(i%3);for(let j=0;j<n;j++)mob(T[(i+j)%T.length],a+j*46,688,.82+.08*(j%2));i++}
 for(let [l,r,b] of M.stages.slice(1))mob(T[i++%T.length],(l+r)/2,b,.85)
 for(const o of mobs.slice(n0)){o.asnMap=1;roll(o)}
 // 兩隻固定精英
 for(let ex of [1650,2750]){mob(T[i++%T.length],ex,688,.95);mobs.at(-1).fixElite=1;roll(mobs.at(-1))}
 // 試煉首領（不算地圖王，不會影響主線紀錄）
 mob('knight',W-1250,688,1.35);let b=mobs.at(-1);b.tb=1;b.name='影貓試煉官';b.lo=W-1700;b.hi=W-800;roll(b)
 mob(M.boss[0],W-330,688,M.boss[2],true)
 gardenSpawn(M)}
function asnRoll(o){
 if(o.asnMap&&!o.fixElite&&!o.tb&&o.elite){let b=o.base;o.elite=false;o.r=o.r0;o.max=b.max;o.xp=b.xp;o.coin=b.coin;o.dmg=b.dmg;o.h=o.max}
 if(o.fixElite){let b=o.base;o.elite=true;o.r=o.r0*1.3;o.max=b.max*3;o.xp=b.xp*3;o.coin=b.coin*3;o.dmg=Math.round(b.dmg*1.4)}
 if(o.tb){let b=o.base;o.elite=false;o.r=o.r0;o.max=b.max*22;o.xp=b.xp*12;o.coin=b.coin*10;o.dmg=Math.round(b.dmg*1.5);o.h=o.max;o.tbs={next:clock+2,act:null,warns:[]}}}
// 試煉首領：三種有預警的招式，預警期間可以翻滾（翻滾無敵）或走開
function tbAI(m,dt){let S=m.tbs||(m.tbs={next:clock+2,act:null,warns:[]}),ph2=m.h<m.max*.5,K=ph2?.8:1
 m.wind=0
 if(m.ice>clock)return
 if(!S.act){if(Math.abs(x-m.x)<1100&&Math.abs(y-m.y)<300){let g=Math.max(m.lo,Math.min(m.hi,x-Math.sign(x-m.x||1)*180));m.x+=Math.sign(g-m.x)*Math.min(Math.abs(g-m.x),m.speed*.9*dt)}
  if(clock>=S.next&&Math.abs(x-m.x)<1000){let r=Math.random(),dirp=Math.sign(x-m.x)||1
   if(r<.38)S.act={k:'dash',t0:clock,hit:clock+.95*K,dir:dirp,x0:m.x,x1:Math.max(m.lo-200,Math.min(m.hi+200,m.x+dirp*560))}
   else if(r<.7)S.act={k:'spikes',t0:clock,hit:clock+1*K,xs:(ph2?[-240,-120,0,120,240]:[-160,0,160]).map(o=>x+o)}
   else S.act={k:'leap',t0:clock,hit:clock+1.1*K,tx:Math.max(m.lo,Math.min(m.hi,x))}}
  return}
 let A=S.act
 if(A.k==='dash'){if(clock>=A.hit&&!A.done){A.done=1;let lo=Math.min(A.x0,A.x1),hi=Math.max(A.x0,A.x1);if(x>lo-30&&x<hi+30&&Math.abs(y-688)<110)hurt(Math.round(m.dmg*1.6));m.x=A.x1;burst(m.x,640,24,'#ff6a8a',420,.5,5,200);shake=Math.max(shake,8)}
  if(!A.done)m.x=A.x0-A.dir*Math.min(18,(clock-A.t0)*30)}
 else if(A.k==='spikes'){if(clock>=A.hit&&!A.done){A.done=1;for(let sx of A.xs){if(Math.abs(x-sx)<85&&Math.abs(y-688)<130)hurt(Math.round(m.dmg*1.2));burst(sx,680,16,'#c8a4ff',360,.5,5,300)}shake=Math.max(shake,6)}}
 else if(A.k==='leap'){let u=Math.min(1,(clock-A.t0)/(A.hit-A.t0));if(!A.x0)A.x0=m.x;m.x=A.x0+(A.tx-A.x0)*u;m.y=688-Math.sin(u*Math.PI)*260
  if(clock>=A.hit&&!A.done){A.done=1;m.y=688;if(Math.abs(x-A.tx)<150&&Math.abs(y-688)<140)hurt(Math.round(m.dmg*1.8));rings.push({x:A.tx,y:676,t:clock,r:150,c:'#ff6a8a'});burst(A.tx,676,30,'#ffd0d8',460,.55,6,500);shake=Math.max(shake,12)}}
 if(A.done&&clock>A.hit+.35){S.act=null;S.next=clock+(ph2?1.1:1.6)}}
function asnDraw(t){
 gardenDraw(t);rdDraw(t)
 // 試煉首領的預警
 for(const m of mobs){if(!m.tb||m.h<=0||m.wait>clock)continue;let A=m.tbs&&m.tbs.act
  if(A&&!A.done){let u=Math.min(1,(clock-A.t0)/(A.hit-A.t0)),fl=.25+.25*Math.sin(clock*28)
   ctx.save();ctx.globalAlpha=.85
   if(A.k==='dash'){let lo=Math.min(A.x0,A.x1),hi=Math.max(A.x0,A.x1);box(lo,598,hi-lo,90,14,'rgba(255,60,90,'+(.18+fl*.3)+')','#ff3a5a',3);box(lo,598,(hi-lo)*u,90,14,'rgba(255,60,90,.25)')}
   else if(A.k==='spikes')for(let sx of A.xs){oval(sx,682,85,22,'rgba(200,120,255,'+(.2+fl*.3)+')',0,'#9a5aff',3);oval(sx,682,85*u,22*u,'rgba(200,120,255,.35)')}
   else{oval(A.tx,680,150,32,'rgba(255,60,90,'+(.18+fl*.3)+')',0,'#ff3a5a',3);oval(A.tx,680,150*u,32*u,'rgba(255,60,90,.3)')}
   ctx.restore();txt('!',m.x,m.y-m.top*m.r-70,44,'#fff59e','center','#ba2329',7)}
  // 名字和血條
  let w=170,Y=m.y-m.top*m.r-30;txt(m.name+(m.h<m.max*.5?'・狂暴':''),m.x,Y-22,22,'#ffe0ea','center','#5a1a2a',5);box(m.x-w/2,Y-8,w,14,7,'#3a1a24');box(m.x-w/2+2,Y-6,(w-4)*Math.max(0,m.h/m.max),10,5,'#ff5a7a')}
 // 影分身
 shadowFx=shadowFx.filter(f=>clock-f.t<.55)
 for(const f of shadowFx){let a=1-(clock-f.t)/.55;ctx.save();ctx.globalAlpha=.55*a;ctx.translate(f.x,f.y);ctx.scale(f.d,1);oval(0,-62,30,40,'#2a1440');oval(4,-108,26,23,'#2a1440');for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(4+s*20,-118);ctx.lineTo(4+s*12,-146);ctx.lineTo(4+s*2,-126);ctx.closePath();fill('#2a1440')}oval(12,-110,4,4,'#ff5a8a');ctx.restore()}
 if(clock<asnCritT&&asnLine())glow(x,y-60,70,'#ff5a8a55')}
// ---------- 每幀 ----------
function asnInit(){asnInited=true
 {const f=roll;roll=function(o){f(o);asnRoll(o)}}
 {const f=ai;ai=function(m,dt){if(m.tb)return tbAI(m,dt);return f(m,dt)}}
 {const f=enemy;enemy=function(m){if(m.tb)return;return f(m)}}
 maps[ASN_MAP].spawn=function(){asnSpawn(this)}}
// GM：切到刺客並套用測試組合
function asnGMSet(){if(level<40)gmSetLevel(40);let k=level>=100?'nightking':level>=70?'moonfang':'assassin';if(job!==k)gmSetJob(k)
 active=29;aslots=[job==='assassin'?22:43,ASN_BURST];if(typeof exSave!=='undefined')exSave.sk[job]=[active,...aslots];aslotCd=[0,0];try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{};save()
 return '刺客測試組合：欄位 1 千刃月牙、欄位 2 '+skills[aslots[0]][0]+'、欄位 3 影牙斷首'}
function asnTick(dt){
 gardenTick(dt);rdTick(dt)
 let L=asnLine();if(L!==asnLayout){asnLayout=L;layoutButtons()}
 for(const s of shadowQ)if(clock>=s.t){shadowFx.push({x:s.x,y:s.y,d:s.d,t:clock});let a0=active,l0=links,x0=x,y0=y,d0=dir;active=s.sk;links=s.l||links;x=s.x;y=s.y;dir=s.d;echoMul=.4;try{fire0()}finally{echoMul=1;active=a0;links=l0;x=x0;y=y0;dir=d0}}
 shadowQ=shadowQ.filter(s=>clock<s.t).slice(-4)}
// ---------- 技能面板：欄位設定 ----------
function asnSlotsHTML(insp){if(!asnLine())return ''
 const cell=(lab,key,id,i)=>'<div class="aslot'+(id==null?' empty':'')+'"><small>'+lab+'・'+key+'</small>'+(id!=null&&skills[id]?'<img src="'+artURL('s',id)+'" alt=""><b>'+esc(skills[id][0])+'</b><em>'+(typeof isleSkOne==='function'?'冷卻 '+CombatTempo.skill(isleSkOne(id),C2_SPEC[id]?.[1],combatTempoPower()).cd.toFixed(2)+' 秒':i==null?'連續施放':'冷卻 '+asnCdOf(id)+' 秒')+'</em>'+(i!=null?'<button class="ghost" data-aslot-clear="'+i+'">清空</button>':''):'<b>空</b><em>選技能後按「放到欄位」</em>')+'</div>'
 return '<div class="aslots"><h4>刺客技能欄 <small>每格可以裝不同的輔助毛球（在下方切換）；各欄位皆有技能冷卻</small></h4><div class="aslot-row">'+cell('欄位 1','V',active,null)+cell('欄位 2','Q',aslots[0],0)+cell('欄位 3','E',aslots[1],1)+'</div></div>'}
function asnSlotBtns(i){if(!asnLine())return '';return '<button class="ghost" data-aslot="0" data-sk="'+i+'"'+(aslots[0]===i?' disabled':'')+'>'+(aslots[0]===i?'在欄位 2':'放到欄位 2（Q）')+'</button><button class="ghost" data-aslot="1" data-sk="'+i+'"'+(aslots[1]===i?' disabled':'')+'>'+(aslots[1]===i?'在欄位 3':'放到欄位 3（E）')+'</button>'}
function asnClick(b){let d=b.dataset
 if(d.aslot!=null&&d.sk!=null){let i=+d.aslot,id=+d.sk;if((i===0||i===1)&&skills[id]&&skillOK(id)&&asnLine()){if(aslots[1-i]===id)aslots[1-i]=null;aslots[i]=id;aslotCd[i]=0;save()}display();return true}
 if(d.asedit!=null){asnEdit=Math.max(0,Math.min(2,+d.asedit));display();return true}
 if(d.aslotClear!=null){let i=+d.aslotClear;if(i===0||i===1){aslots[i]=null;save()}display();return true}
 return false}
