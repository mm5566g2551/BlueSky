// 職業流派：12 套職業套裝（每職業 3 套）、傳說特效、掉寶偏向自己職業、配裝方案
// 在 endgame.js 之後載入；執行時才用到 game.js、skills2.js 的變數。
RARITY[5]={n:'套裝',c:'#3ad07a'}
// [名稱, 職業系, 顏色, 套裝技能, 2 件, 4 件, 6 件]
const CSETS=[
 ['旋風劍豪','warrior','#ff8a3a',[7,32,24],'旋風類技能傷害 +60%','環繞的爪子碰到敵人時爆炸','場上每多一把環繞物，旋風類技能傷害再 +15%（最多 ×3.5）'],
 ['震地霸王','warrior','#e0583a',[15,47,23,14,34],'衝擊類技能傷害 +60%','每次衝擊後，腳下燒出一圈火焰','2 秒內連續施放衝擊，每次傷害再 +40%（最多 5 層）'],
 ['聖光鐵壁','warrior','#ffd24a',[33,48,10,34],'聖光類技能傷害 +60%','每 1000 生命，聖光類技能傷害 +25%','受到傷害時放出聖光爆炸；聖光類技能傷害 ×2'],
 ['罐頭天降','mage','#ff6a3a',[9,49,35],'罐頭類技能傷害 +60%','掉下來的罐頭會瞄準敵人','罐頭落地後再炸一次；罐頭類技能傷害 ×2'],
 ['冰封女王','mage','#7ad8ff',[2,50,26,37,18],'冰霜類技能傷害 +60%','打被凍住的敵人，所有傷害 ×2','凍住的敵人死掉會碎裂，凍住旁邊的敵人；冰霜類技能傷害 ×2'],
 ['雷貓之怒','mage','#ffe04a',[8,38,3],'雷電類技能傷害 +60%','雷電每彈跳一次，傷害 +15%','彈跳次數 ×2；雷電類技能傷害 ×2'],
 ['招財砲兵','archer','#ffc83a',[27,39],'砲台傷害 +60%','砲台數量 +2','砲台的子彈帶有你的輔助毛球效果；砲台傷害 ×2'],
 ['暴雨射手','archer','#8ae0ff',[11,52,41],'箭雨類技能傷害 +60%','箭雨改成落在你身邊，跟著你移動','每支箭 30% 機率分裂打到旁邊的敵人；箭雨類技能傷害 ×2'],
 ['破天神射','archer','#ffe8a0',[28,51,4],'貫穿類技能傷害 +60%','光束寬度 ×2','同一隻敵人被打越多次越痛，每次 +20%（最多 ×3）'],
 ['劇毒貓影','thief','#9ae04a',[6,44,21],'毒類技能傷害 +60%','中毒可以疊加，最多 5 層','毒死的敵人炸出毒霧，傳染給旁邊的敵人；毒類技能傷害 ×2'],
 ['疾影連斬','thief','#ff5a7a',[13,53,43,16,22],'突進類技能傷害 +60%','突進後馬上可以再放一次技能','突進路上每多打到一隻敵人，傷害再 +25%（最多 ×4）'],
 ['幻影軍團','thief','#b88aff',[30,45],'幻影類技能傷害 +60%','你放技能時，影子貓也一起丟三支貓爪','場上每隻影子貓讓你的傷害 +15%（最多 ×3）'],
 // 新職業與第 3 支線的流派（4 件效果用通用標籤：boom 命中爆炸、leech 吸血、heal 施放回血、crit 暴擊、pet 召喚物 +2、cd 再放一次）
 ['七海砲擊','pirate','#ff7a2a',[55,58,59,62,63,66],'槍砲類技能傷害 +60%','槍砲命中時爆炸','槍砲類技能傷害 ×2','boom'],
 ['鐵拳無雙','pirate','#ffb03a',[57,60,61,64,65,67],'拳擊類技能傷害 +60%','吸血 +4%','拳擊類技能傷害 ×2','leech'],
 ['聖光恩典','priest','#ffe9a0',[68,70,71,72,75,76,79],'治癒類技能傷害 +60%','施放這些技能時回復 4% 生命','治癒類技能傷害 ×2','heal'],
 ['神聖審判','priest','#ffd84a',[69,73,74,77,78,80],'審判類技能傷害 +60%','暴擊率 +12%','審判類技能傷害 ×2','crit'],
 ['萬影忍法','ninja','#9a8ac8',[81,83,84,85,88,89,92],'忍術類技能傷害 +60%','分身數量 +2','忍術類技能傷害 ×2','pet'],
 ['修羅刃舞','ninja','#ff5a7a',[82,86,87,90,91,93],'刃術類技能傷害 +60%','35% 機率馬上可以再放一次','刃術類技能傷害 ×2','cd'],
 ['萬靈契約','summoner','#8affd8',[94,97,98,101,102,105],'靈獸類技能傷害 +60%','靈獸數量 +2','靈獸類技能傷害 ×2','pet'],
 ['元素共鳴','summoner','#ffb0ff',[95,96,99,100,103,104,106],'元素類技能傷害 +60%','元素命中時爆炸','元素類技能傷害 ×2','boom'],
 ['亡靈大軍','necro','#d8e8e0',[107,110,111,114,115,118],'骸骨類技能傷害 +60%','骷髏數量 +2','骸骨類技能傷害 ×2','pet'],
 ['咒怨之觸','necro','#9a3aff',[108,109,112,113,116,117,119],'詛咒類技能傷害 +60%','吸血 +4%','詛咒類技能傷害 ×2','leech'],
 ['天龍槍騎','warrior','#7a9ad8',[120,121,122,123,124],'龍槍類技能傷害 +60%','暴擊率 +12%','龍槍類技能傷害 ×2','crit'],
 ['時空支配','mage','#a8e8ff',[125,126,127,128,129],'時空類技能傷害 +60%','35% 機率馬上可以再放一次','時空類技能傷害 ×2','cd'],
 ['機關工坊','archer','#ffb03a',[130,131,132,133,134],'機關類技能傷害 +60%','砲台數量 +2','機關類技能傷害 ×2','pet'],
 ['雙刃劍聖','thief','#ff5a3a',[135,136,137,138,139],'雙刀類技能傷害 +60%','暴擊率 +12%','雙刀類技能傷害 ×2','crit'],
 ['天使光環','priest','#fff0b0',[70,71,75,76,78],'光環類技能傷害 +60%','天使與光環數量 +2','光環類技能傷害 ×2','pet'],
 ['靈珠秘術','summoner','#9ad8ff',[95,96,98,102,104],'靈珠類技能傷害 +60%','暴擊率 +12%','靈珠類技能傷害 ×2','crit']]
const CS_SLOT={weapon:'爪刃',hat:'頭飾',armor:'戰衣',boots:'肉球靴',ring:'尾環',amulet:'項圈'}
const ASP=[
 ['烈焰旋風','warrior','環繞類技能打到的敵人會燒傷'],['巨力震擊','warrior','衝擊類技能範圍 +40%'],['鋼鐵貓毛','warrior','受到的傷害 -15%'],['吸血貓牙','warrior','吸血 +3%'],
 ['冰罐頭','mage','落下類技能附帶冰凍'],['追蹤毛球','mage','投射物會追蹤敵人'],['靜電過載','mage','連鎖類技能多彈跳 3 次'],['魔力湧泉','mage','施法速度 +20%'],
 ['分裂箭','archer','投射物命中時分裂'],['鷹眼','archer','光束類技能長度 +50%、暴擊率 +5%'],['砲台強化','archer','召喚物持續時間 ×2'],['暴雨','archer','落下類技能數量 +30%'],
 ['劇毒爪','thief','所有技能附帶中毒'],['影步','thief','突進距離 +50%'],['暗影貓眼','thief','暴擊率 +8%'],['分身大師','thief','召喚物 +1'],
 ['海盜彈藥','pirate','投射物命中時分裂'],['船長威名','pirate','暴擊率 +8%'],['聖潔光環','priest','受到的傷害 -15%'],['虔誠','priest','施法速度 +20%'],
 ['忍者步法','ninja','突進距離 +50%'],['暗器大師','ninja','暴擊率 +8%'],['靈獸羈絆','summoner','召喚物持續時間 ×2'],['元素親和','summoner','召喚物 +1'],
 ['亡者之觸','necro','吸血 +3%'],['骸骨之王','necro','召喚物 +1']]
const myBase=()=>jobPath()[1]||null
const csCount=()=>{let c={};for(let [s] of SLOTS){let it=gear[s];if(it&&it.cs!=null)c[it.cs]=(c[it.cs]||0)+1}return c}
const cs=(id,n)=>(csCount()[id]||0)>=n
// 新傳說特效沿用舊特效的效果：16→8 分裂、17/21→14 暴擊、18→2 減傷、19→7 施法、20→13 突進、22→10 召喚時間、23/25→15 召喚數、24→3 吸血
const ASPAL={2:[18],3:[24],7:[19],8:[16],10:[22],13:[20],14:[17,21],15:[23,25]}
const asp=k=>SLOTS.some(([s])=>gear[s]&&(gear[s].asp===k||(ASPAL[k]||[]).includes(gear[s].asp)))
// 新流派的 4 件效果：同一件流派穿到 4 件、而且技能在清單裡
const cs4=(tag,i)=>CSETS.some((S,id)=>S[7]===tag&&cs(id,4)&&(i==null||S[3].includes(i)))
const csStat=k=>CSETS.reduce((s,S,id)=>s+(cs(id,4)?(k==='crit'&&S[7]==='crit'?12:k==='leech'&&S[7]==='leech'?4:0):0),0)
function aspStat(k){return csStat(k)+(k==='leech'&&asp(3)?3:0)+(k==='cast'&&asp(7)?20:0)+(k==='crit'?(asp(9)?5:0)+(asp(14)?8:0):0)}
// 掉落：Lv.70 以上的裝備有機會變成職業套裝；傳說裝帶職業特效。70% 偏向自己的職業
function pickBase(){let b=myBase(),L=nextJobsOf('novice');return b&&Math.random()<.7?b:L[Math.floor(Math.random()*L.length)]}
function makeSetItem(ilvl,id){if(id==null){let b=pickBase(),L=CSETS.map((s,i)=>[s,i]).filter(([s])=>s[1]===b);id=L[Math.floor(Math.random()*L.length)][1]}
 let it=makeItem(ilvl,2,0);it.r=5;it.cs=id;it.name=nameOf(it);return it}
function giveAspect(it){if(it.r!==3||it.asp!=null)return it;let b=pickBase(),L=ASP.map((a,i)=>[a,i]).filter(([a])=>a[1]===b);it.asp=L[Math.floor(Math.random()*L.length)][1];return it}
function dropBuild(m){if(m.rift&&m.lv<70)return
 for(let o of drops){if(o.t!==clock||!o.it||o.it.r===4||o.it.cs!=null)continue
  if(o.it.r===3)giveAspect(o.it)
  else if((m.lv||1)>=70&&o.it.r>=1&&Math.random()<(m.boss?.25:.06)*(diff===2?2:diff===1?1.4:1)){let a=o.it.anc;o.it=makeSetItem(o.it.ilvl);if(a)makeAnc(o.it);sfx('drop',4)}}}
// ---------- 套裝效果 ----------
let novaStack=0,novaT=0,beamHits=new WeakMap
function csSkillMul(i){let m=1
 CSETS.forEach((S,id)=>{if(!S[3].includes(i))return;let n=csCount()[id]||0;if(n>=2)m*=1.6
  if(n>=6){if([2,3,4,5,6,7,9].includes(id)||id>=12)m*=2
   if(id===0)m*=Math.min(3.5,1+.15*(blades.length+skOrb.length))
   if(id===1)m*=1+.4*novaStack
   if(id===11)m*=Math.min(3,1+.15*pets.length)}
  if(n>=4&&id===2)m*=1+.25*maxHP()/1000})
 return m}
// 3D 島用：流派 2 件 ×1.6、6 件 ×2（特殊 6 件效果在 3D 先用 ×1.5 代替）
function csIsleMul(i){let m=1;CSETS.forEach((S,id)=>{if(!S[3].includes(i))return;let n=csCount()[id]||0;if(n>=2)m*=1.6;if(n>=6)m*=[0,1,11].includes(id)?1.5:2;if(n>=4&&id===2)m*=1+.25*maxHP()/1000});return m}
function csHitMul(m,s){let k=1
 if(cs(4,4)&&m.ice>clock)k*=2
 if(cs(8,6)&&CSETS[8][3].includes(s.k)){let n=beamHits.get(m)||[0,0];n=clock-n[1]<5?[Math.min(10,n[0]+1),clock]:[1,clock];beamHits.set(m,n);k*=Math.min(3,1+.2*(n[0]-1))}
 if(cs(11,6))k*=Math.min(3,1+.15*pets.length)
 return k}
function csAfterHit(m,s,n){
 if(asp(0)&&(s.k===7||skDef(s.k)?.t==='orbit'))m.dot={dps:n*.3,until:clock+3,next:clock+.5,c:'#ff8a3d'}
 if(asp(4)&&(s.k===9||s.k===11||skDef(s.k)?.t==='rain'))m.ice=clock+(m.boss?.5:1)
 if(asp(12)&&s.k>=0&&s.k!==6&&!s.el)m.dot={dps:n*.3,until:clock+3,next:clock+.5,c:'#b7ff6a'}
 if(cs(9,4)&&m.dot&&m.dot.c==='#b7ff6a'&&(s.k===6||s.el==='poison'||asp(12))){m.dstack=Math.min(5,(m.dstack||0)+1);m.dot.dps=n*.5*m.dstack}
 if(cs(7,6)&&CSETS[7][3].includes(s.k)&&Math.random()<.3&&!s.sp){let o=nearest(m.x,m.y-m.mid*m.r,new Set([m]),180);if(o)hit(o,{...s,sp:1},.8)}
 if(cs4('boom',s.k)&&!s.nb&&!s.sp&&Math.random()<.35)explode(m.x,m.y-m.mid*m.r,Math.round(n*.4),s.color||'#ff8a3a',90)
 if(cs(0,4)&&s.orb&&!s.nb&&(s.orb.boom||0)<clock){s.orb.boom=clock+.5;explode(m.x,m.y-m.mid*m.r,Math.round(n*.4),s.color||'#ff8a3a',80)}}
function csKill(m){
 if(cs(4,6)&&m.ice>clock){rings.push({x:m.x,y:m.y-40,t:clock,r:200,c:'#9fe8ff'});burst(m.x,m.y-40,22,'#d8faff',320,.5,5,0);for(let o of mobs)if(o!==m&&o.h>0&&!o.dead&&o.wait<=clock&&Math.hypot(o.x-m.x,o.y-m.y)<200){o.ice=clock+1.2;hit(o,{p:Math.round(stats().power*.5),k:2,g:[],color:'#9fe8ff',nb:1},1)}}
 if(cs(9,6)&&m.dot&&m.dot.c==='#b7ff6a'){rings.push({x:m.x,y:m.y-40,t:clock,r:220,c:'#b7ff6a'});for(let o of mobs)if(o!==m&&o.h>0&&!o.dead&&o.wait<=clock&&Math.hypot(o.x-m.x,o.y-m.y)<220){o.dot={dps:m.dot.dps,until:clock+4,next:clock+.5,c:'#b7ff6a'};o.dstack=m.dstack||1}}}
function csHurt(n){if(asp(2))n=Math.round(n*.85)
 if(cs(2,6)){let p=Math.round(stats().power*.8);explode(x,y-52,p,'#ffe9a0',220)}
 return n}
// 施放時：衝擊疊層、突進重置、影子貓一起丟爪
function csOnCast(i){let d=skDef(i)
 if(CSETS[1][3].includes(i)){novaStack=clock-novaT<2?Math.min(5,novaStack+1):0;novaT=clock}
 if(cs(10,4)&&CSETS[10][3].includes(i))cd=0
 if(cs4('cd',i)&&Math.random()<.35)cd=0
 if(cs4('heal',i))hp=Math.min(maxHP(),hp+maxHP()*.04)
 if(cs(11,4))for(let p of pets.filter(p=>p.dark)){let m=nearest(p.x,p.y,new Set,700);if(!m)continue;let a=Math.atan2(m.y-m.mid*m.r-p.y,m.x-p.x);for(let k=-1;k<=1;k++)spells.push({x:p.x,y:p.y,a:a+k*.15,p:p.p,color:p.col,k:p.i,g:p.g,r:13,life:1,seen:new Set,chain:0,pierce:0,split:false,v:950,el:'dark',gl:'claw',spin:1})}}
function csDashMul(cnt,i){return cs(10,6)&&CSETS[10][3].includes(i)?Math.min(4,1+.25*Math.max(0,cnt-1)):1}
// ---------- 介面 ----------
function csHTML(){let c=csCount(),h=Object.entries(c).map(([id,n])=>{let S=CSETS[id];return '<div class="set cset" style="--sc:'+S[2]+'"><b>'+S[0]+' '+n+' / 6</b><i class="'+(n>=2?'on':'')+'">2 件：'+S[4]+'</i><i class="'+(n>=4?'on':'')+'">4 件：'+S[5]+'</i><i class="'+(n>=6?'on':'')+'">6 件：'+S[6]+'</i></div>'}).join('');return h?'<h4>流派套裝</h4><div class=sets>'+h+'</div>':''}
function csDetail(it){let s='';if(it.cs!=null){let S=CSETS[it.cs],n=csCount()[it.cs]||0;s+='<div class=csd style="--sc:'+S[2]+'"><b>'+S[0]+'（'+BASEN[S[1]]+'流派）'+n+' / 6</b><small>2 件：'+S[4]+'</small><small>4 件：'+S[5]+'</small><small>6 件：'+S[6]+'</small><small class=css>強化技能：'+S[3].map(i=>skills[i][0]).join('、')+'</small></div>'}
 if(it.asp!=null){let A=ASP[it.asp];s+='<i class=ueff>傳說特效【'+A[0]+'】'+A[2]+'</i>'}return s}
// ---------- 配裝方案：記住裝備、主動技能、輔助毛球，一鍵切換 ----------
let loadouts=[null,null,null]
const uid=()=>Math.random().toString(36).slice(2,10)
function ensureIds(){for(let it of [...Object.values(gear),...bag,...(BS.stash||[])])if(it&&!it.id)it.id=uid()}
function loSave(i){ensureIds();loadouts[i]={gear:Object.fromEntries(SLOTS.map(([s])=>[s,gear[s]?.id||null])),active,links:links.slice()};note='已存成配裝 '+(i+1);save()}
function loUse(i){let L=loadouts[i];if(!L){note='配裝 '+(i+1)+' 還是空的';return}ensureIds();let miss=0
 for(let [s] of SLOTS){let want=L.gear[s];if((gear[s]?.id||null)===want)continue
  if(want){let k=bag.findIndex(it=>it.id===want);if(k<0){miss++;continue}let it=bag.splice(k,1)[0];if(gear[s])bag.push(gear[s]);gear[s]=it}
  else if(gear[s]){if(bag.length<BAG_MAX){bag.push(gear[s]);gear[s]=null}}}
 if(skillOK(L.active))active=L.active;links=L.links.filter(gemOK).slice(0,gemSlots());fixLoadout();hp=Math.min(hp,maxHP())
 note='換成配裝 '+(i+1)+(miss?'（有 '+miss+' 件不在背包裡）':'');try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{};sfx('ok');save()}
function loHTML(){return '<div class=lo><b>配裝</b>'+[0,1,2].map(i=>'<span class=lob><button class="'+(loadouts[i]?'set':'')+'" data-lo="'+i+'">'+(i+1)+'</button><button class=los data-los="'+i+'" title="把目前的裝備和技能存成配裝 '+(i+1)+'">存</button></span>').join('')+'</div>'}
