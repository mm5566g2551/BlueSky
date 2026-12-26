// BlueSky RPG 系統：裝備掉寶、商店、音效打擊感、主線對話
// 這個檔案在 game.js 之前載入，只放資料與函式；執行時才會用到 game.js 的變數。

// ---------- 裝備 ----------
const RARITY=[{n:'普通',c:'#eae4d6'},{n:'魔法',c:'#6fb2ff'},{n:'稀有',c:'#ffd84a'},{n:'傳說',c:'#ff9a3c'},{n:'暗金',c:'#e0a35a'}]
const SLOTS=[['weapon','武器'],['hat','帽子'],['armor','衣服'],['boots','鞋子'],['ring','戒指'],['amulet','項鍊']]
const BASES={weapon:['短刀','匕首','月刃','影牙'],hat:['皮帽','兜帽','羽冠','面罩'],armor:['旅行皮甲','夜行衣','鎖甲','影紗'],boots:['布鞋','皮靴','疾風靴','影步靴'],ring:['銅戒','銀戒','月光戒','星辰戒'],amulet:['木墜','骨墜','琥珀墜','月石墜']}
// 每個欄位的基礎屬性：[代碼, 名稱, 單位]
const BASESTAT={weapon:['flat','攻擊',''],hat:['hp','生命',''],armor:['hp','生命',''],boots:['spd','移動速度','%'],ring:['spell','技能傷害','%'],amulet:['atk','近戰傷害','%']}
const LEGEND={weapon:'月影獠牙',hat:'霧行者兜帽',armor:'石像王苔甲',boots:'風行者之靴',ring:'霧之心碎片',amulet:'蜜梨谷守護符'}
// [代碼, 名稱, 最小值, 最大值, 單位]
const AFFIX=[['atk','近戰傷害',4,12,'%'],['spell','技能傷害',5,14,'%'],['hp','最大生命',15,45,''],['spd','移動速度',3,8,'%'],['crit','暴擊率',2,6,'%'],['gold','金幣掉落',8,25,'%'],['leech','吸血',1,3,'%'],['aoe','技能範圍',5,12,'%'],['cast','施法速度',4,10,'%']]
const ORB={chaos:{n:'混沌石',c:'#ffcf5a',d:'重洗魔法以上裝備的所有詞綴'},exalt:{n:'崇高石',c:'#e8f0ff',d:'加 1 條詞綴（魔法會升為稀有，最多 5 條）'}}
// 暗金裝：會改變技能玩法的 build 核心
const UNIQUES=[
 {k:'crescent',slot:'weapon',name:'影襲雙月',mods:{atk:18,crit:5},d:'四連斬的第四刀放出穿透一切的月牙劍氣'},
 {k:'meteorArc',slot:'hat',name:'星墜冠冕',mods:{spell:20,hp:40},d:'隕石落地時放出 3 道連鎖閃電'},
 {k:'pearHeart',slot:'armor',name:'蜜梨守衛之心',mods:{hp:90,leech:2},d:'擊殺時 20% 機率回復 10% 生命'},
 {k:'plague',slot:'armor',name:'毒沼之息',mods:{spell:15,hp:50},d:'中毒的敵人死亡時爆出毒霧，傳染給附近敵人'},
 {k:'frostTrail',slot:'boots',name:'冰痕足跡',mods:{spd:6,aoe:10},d:'翻滾時留下冰霜路徑，凍結並傷害敵人'},
 {k:'fireTrail',slot:'boots',name:'灼日之靴',mods:{spd:8,spell:10},d:'移動時身後留下火焰，點燃踩到的敵人'},
 {k:'arcPlus',slot:'ring',name:'雷鳴指環',mods:{spell:14,cast:8},d:'連鎖閃電多彈跳 4 次，每次彈跳傷害 +10%'},
 {k:'streakDmg',slot:'ring',name:'無盡連殺',mods:{atk:10,crit:4},d:'連殺每 10 次傷害 +5%，最多 +50%'},
 {k:'bladeBoom',slot:'amulet',name:'霧刃之舞',mods:{aoe:15,spell:12},d:'刀刃風暴上限 18 把，飛刃擊殺時爆炸'},
 {k:'riftTime',slot:'amulet',name:'時之沙漏',mods:{gold:30,cast:10},d:'時光裂隙時間 +30 秒'}]
function makeUnique(ilvl){
 let U=UNIQUES[Math.floor(Math.random()*UNIQUES.length)],it=makeItem(ilvl)
 Object.assign(it,{slot:U.slot,r:4,name:U.name,u:U.k,mods:{}})
 let bk=BASESTAT[U.slot][0];it.base=Math.round(bk==='flat'?6+ilvl*2.2:bk==='hp'?20+ilvl*7:bk==='spd'?4+ilvl*.4:6+ilvl)
 for(let k in U.mods)it.mods[k]=Math.round(U.mods[k]*(1+ilvl*.05))
 return it
}
const uHas=k=>SLOTS.some(([s])=>gear[s]?.u===k)
const UPCHANCE=[100,95,90,80,70,60,50,40,30,25]
const BAG_MAX=24
let gear={weapon:null,hat:null,armor:null,boots:null,ring:null,amulet:null},orbs={chaos:0,exalt:0},tree={str:0,dex:0,int:0},gemLv=Array(14).fill(1),gemXp=Array(14).fill(0),dashBuff=0,bag=[],potions=3,story=0,muted=false,potCd=0
let panel='',note='',talk=null,shake=0,stop=0,drops=[],chests=[]

function rollMods(it){
 let n=[0,1+(Math.random()<.5?1:0),3+(Math.random()<.4?1:0),4][it.r];it.mods={}
 for(let [k,,lo,hi] of AFFIX.slice().sort(()=>Math.random()-.5).slice(0,n))
  it.mods[k]=Math.round((lo+Math.random()*(hi-lo))*(1+it.ilvl*.06)*(it.r===3?1.5:1))
}
function makeItem(ilvl,minR=0,legend=.01){
 let roll=Math.random(),r=roll<legend?3:roll<legend+.09?2:roll<legend+.39?1:0
 r=Math.max(r,minR)
 let slot=SLOTS[Math.floor(Math.random()*SLOTS.length)][0],tier=Math.min(3,Math.floor(ilvl/3)),bk=BASESTAT[slot][0]
 let base=bk==='flat'?6+ilvl*2.2:bk==='hp'?20+ilvl*7:bk==='spd'?4+ilvl*.4:6+ilvl
 let it={slot,r,ilvl,up:0,name:r===3?LEGEND[slot]:BASES[slot][tier],base:Math.round(base),mods:{}}
 rollMods(it);return it
}
function starter(){return {slot:'weapon',r:0,ilvl:1,up:0,name:'短刀',base:8,mods:{}}}
function validItem(it){
 return !!it&&typeof it==='object'&&SLOTS.some(s=>s[0]===it.slot)&&[0,1,2,3,4].includes(it.r)&&Number.isFinite(it.base)&&Number.isInteger(it.ilvl)&&(it.r!==4||UNIQUES.some(u=>u.k===it.u))
  &&Number.isInteger(it.up)&&it.up>=0&&it.up<=10&&typeof it.name==='string'&&!!it.mods&&typeof it.mods==='object'
  &&Object.entries(it.mods).every(([k,v])=>AFFIX.some(a=>a[0]===k)&&Number.isFinite(v))
}
const baseOf=it=>Math.round(it.base*(1+it.up*.1))
function gearStat(k){
 let s=0
 for(let [slot] of SLOTS){let it=gear[slot];if(!it)continue;if(it.mods[k])s+=it.mods[k];if(BASESTAT[slot][0]===k&&BASESTAT[slot][2]==='%')s+=baseOf(it)}
 return s}
// 裝備 + 天賦 + 天賦核心
function stat(k){return gearStat(k)+tstat(k)+jstat(k)+(k==='atk'&&tstat('keyStr')?40:0)+(k==='spell'&&tstat('keyInt')?40:0)+(k==='aoe'&&tstat('keyInt')?30:0)}
function flatAtk(){return gear.weapon?baseOf(gear.weapon):0}
function maxHP(){return 300+level*20+gearStat('hp')+tstat('hp')+jstat('hp')+(gear.hat?baseOf(gear.hat):0)+(gear.armor?baseOf(gear.armor):0)}
const needXp=()=>100+(level-1)*40
const sellPrice=it=>Math.round([5,20,60,200,400][it.r]*(1+it.ilvl*.15)*(1+it.up*.3))
const upCost=it=>Math.round(80*(it.up+1)**1.5*(1+it.ilvl*.12))
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function itemHTML(it){
 let B=BASESTAT[it.slot],lines=[B[1]+' +'+baseOf(it)+B[2]].concat(Object.entries(it.mods).map(([k,v])=>{let a=AFFIX.find(a=>a[0]===k);return a[1]+' +'+v+a[4]}))
 let U=it.r===4&&UNIQUES.find(u=>u.k===it.u)
 return '<b style="color:'+RARITY[it.r].c+'">'+esc(it.name)+(it.up?' +'+it.up:'')+'</b><small class=meta>'+RARITY[it.r].n+'・'+SLOTS.find(s=>s[0]===it.slot)[1]+'・Lv.'+it.ilvl+'</small><small>'+lines.join('<br>')+'</small>'+(U?'<i class=ueff>'+U.d+'</i>':'')
}
function dropLoot(m){
 let ilvl=(mapId?7:2)+(!mapId&&m.x>1600?2:0)+(m.boss?3:0)
 let ch=m.boss?.6:m.elite?.1:m.mini?.004:.01,ex=m.boss?.2:m.elite?.025:m.mini?.001:.003
 if(Math.random()<ch)drops.push({x:m.x-30,y:m.y,t:clock,cur:'chaos'})
 if(Math.random()<ex)drops.push({x:m.x+30,y:m.y,t:clock,cur:'exalt'})
 let n=m.boss?(Math.random()<.4?2:1):m.elite?(Math.random()<.35?1:0):Math.random()<(m.mini?.012:.03)?1:0
 for(let i=0;i<n;i++){
  let it=Math.random()<(m.boss?.1:m.elite?.01:.0008)?makeUnique(ilvl+1):makeItem(ilvl+(m.elite?1:0),m.boss?2:m.elite?1:0,m.boss?.15:m.elite?.04:.01)
  drops.push({x:m.x+(n>1?(i?45:-45):0),y:m.y,t:clock,it});sfx('drop',it.r)
 }
}
function pickDrops(){
 drops=drops.filter(o=>{
  if(Math.hypot(o.x-x,o.y-y)<70){
   if(o.cur){orbs[o.cur]++;damage.push({x,y:y-150,n:'獲得 '+ORB[o.cur].n,t:clock,c:ORB[o.cur].c});sfx('coin');save();return false}
   if(bag.length<BAG_MAX){bag.push(o.it);damage.push({x,y:y-150,n:'獲得 '+o.it.name,t:clock,c:RARITY[o.it.r].c});sfx('coin');save();return false}
   if(!o.full){o.full=1;damage.push({x,y:y-150,n:'背包已滿',t:clock,c:'#ff9a9a'})}
  }
  return clock-o.t<90})
}
function drink(){
 if(potions<=0||potCd>clock||hp>=maxHP())return
 potions--;hp=Math.min(maxHP(),hp+maxHP()*.45);potCd=clock+1
 sfx('potion');damage.push({x,y:y-130,n:'+HP',t:clock,c:'#7dff9a'});save()
}

// ---------- 音效（WebAudio 即時合成，不用音檔） ----------
let ac=null,noiseBuf=null,lastSfx={}
function audio(){if(ac||muted)return;try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch{}}
function tone(f,f2,len,type='sine',vol=.12,delay=0){
 let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len)
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02)
}
function noise(len,f1,f2,vol=.15,delay=0){
 if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);let d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 let t=ac.currentTime+delay,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain()
 s.buffer=noiseBuf;b.type='bandpass';b.Q.value=1.2;b.frequency.setValueAtTime(f1,t);b.frequency.exponentialRampToValueAtTime(f2,t+len)
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len)
 s.connect(b).connect(g).connect(ac.destination);s.start(t);s.stop(t+len+.02)
}
const SFX={
 swing:()=>noise(.13,2600,500,.12),
 hit:()=>{tone(190,55,.09,'square',.08);noise(.06,1200,300,.14)},
 crit:()=>{tone(220,50,.14,'square',.11);noise(.1,3000,400,.18);tone(1320,1760,.12,'triangle',.07,.02)},
 spell:()=>tone(560,980,.12,'triangle',.05),
 hurt:()=>tone(260,90,.2,'sawtooth',.09),
 coin:()=>{tone(1320,0,.07,'sine',.07);tone(1760,0,.1,'sine',.07,.06)},
 drop:r=>{let f=[660,780,990,1180,1320][r];for(let i=0;i<=r;i++)tone(f*(1+i*.25),0,.18+r*.06,'triangle',.08,i*.07)},
 level:()=>[523,659,784,1047].forEach((f,i)=>tone(f,0,.25,'triangle',.09,i*.09)),
 portal:()=>tone(300,1200,.5,'sine',.08),
 ok:()=>{tone(880,0,.08,'triangle',.08);tone(1320,0,.15,'triangle',.08,.08)},
 fail:()=>tone(300,150,.25,'square',.06),
 potion:()=>{tone(500,900,.18,'sine',.08);tone(700,1200,.18,'sine',.06,.08)},
 zap:()=>{noise(.18,6000,1500,.12);tone(1800,600,.15,'sawtooth',.04)},
 boom:()=>{tone(120,35,.45,'sine',.22);noise(.4,900,120,.22)},
 vortex:()=>{noise(.3,800,3200,.08);tone(400,900,.25,'triangle',.05)}
}
function sfx(k,a){
 if(!ac||muted||!SFX[k])return
 let now=performance.now();if(now-(lastSfx[k]||0)<45)return;lastSfx[k]=now
 try{if(ac.state==='suspended')ac.resume();SFX[k](a)}catch{}
}

// ---------- 天賦樹（每升 1 級得 1 點，依分支順序點亮） ----------
const TREE={
 str:{n:'力量',c:'#ff6b5a',nodes:[['生命 +30','hp',30],['近戰傷害 +10%','atk',10],['生命 +40','hp',40],['吸血 +1%','leech',1],['近戰傷害 +15%','atk',15],['【狂戰之血】近戰傷害 +40%，每次擊殺回復 3% 生命','keyStr',1]]},
 dex:{n:'敏捷',c:'#6fe08a',nodes:[['移動速度 +5%','spd',5],['暴擊率 +3%','crit',3],['翻滾冷卻 −15%','roll',15],['暴擊率 +4%','crit',4],['移動速度 +6%','spd',6],['【影舞者】暴擊傷害 ×2.4，翻滾後 2 秒傷害 +30%','keyDex',1]]},
 int:{n:'智慧',c:'#7ab8ff',nodes:[['技能傷害 +10%','spell',10],['施法速度 +10%','cast',10],['技能傷害 +12%','spell',12],['技能範圍 +15%','aoe',15],['技能傷害 +15%','spell',15],['【元素過載】技能傷害 +40%，範圍 +30%','keyInt',1]]}}
const freePts=()=>Math.max(0,level-1-tree.str-tree.dex-tree.int)
function tstat(k){let s=0;for(let b in TREE)TREE[b].nodes.slice(0,tree[b]).forEach(([,kk,v])=>{if(kk===k)s+=v});return s}
const respecCost=()=>level*60
function treeHTML(){
 let body='<div class="tgrid">'+Object.entries(TREE).map(([b,T])=>'<div class="branch" style="--c:'+T.c+'"><div class="bn"><i class="dia"></i>'+T.n+'<small>'+tree[b]+' / 6</small></div>'
  +T.nodes.map(([t],i)=>{let on=i<tree[b],nx=i===tree[b]&&freePts()>0,key=i===5
   return (i?'<i class="link'+(on?' on':'')+'"></i>':'')+'<button class="node'+(on?' on':'')+(nx?' next':'')+(key?' key':'')+'" data-node="'+b+'" '+(nx?'':'disabled')+'>'+t+'</button>'}).join('')+'</div>').join('')+'</div>'
 return win('角色','天賦樹　可用點數 <b class="pts">'+freePts()+'</b>'+(note?'　<em>'+note+'</em>':''),body,'<span class="keys">每升 1 級得 1 點，依分支順序點亮，立刻生效</span><button class="ghost" data-respec>重置天賦　'+respecCost()+' 金</button>',CHAR_TABS)
}
// 技能寶石等級：用哪個技能擊殺，哪個技能就升級（最高 20）
function gemGain(xpv){
 let i=active;if(gemLv[i]>=20)return
 gemXp[i]+=xpv
 while(gemLv[i]<20&&gemXp[i]>=gemLv[i]*60){gemXp[i]-=gemLv[i]*60;gemLv[i]++;damage.push({x,y:y-175,n:skills[i][0]+' Lv.'+gemLv[i],t:clock,c:'#b9a4ff'});sfx('ok')}
}
const gemMul=i=>1+.08*(gemLv[i]-1)

// ---------- 主線 ----------
const STORY=[
 {quest:'打倒蜜梨谷守衛（地圖最右側）',lines:[
  ['梅拉','刺客，你終於來了。月影沼澤的瘴氣一路蔓延到蜜梨谷，果樹一棵接一棵枯掉。'],
  ['梅拉','通往沼澤的傳送門被瘴氣封住了。谷底的守衛吸飽了瘴氣，打倒牠，封印應該就會解開。'],
  ['梅拉','要買藥水或強化裝備就來找我，站在我旁邊按 ↑。按 I 開背包，K 調整技能符石。']]},
 {quest:'穿過傳送門，打倒沼澤石像王',lines:[
  ['梅拉','守衛倒下了！你看，傳送門的光變乾淨了。'],
  ['梅拉','沼澤深處有一尊石像王，瘴氣就是從那附近冒出來的。小心牠丟的石頭，翻滾可以閃過。']]},
 {quest:'第一章完成！繼續刷寶變強，挑戰更高稀有度的裝備',lines:[
  ['沼澤石像王','……瘴氣……不是……從我這裡來的……'],
  ['沼澤石像王','更深處……「霧之心」……醒了……'],
  ['旁白','第一章完。更深的區域即將開放。']]}
]
function say(lines){talk={lines,i:0};openPanel('talk')}
function advanceStory(to){if(story>=to)return;story=to;save();setTimeout(()=>say(STORY[to].lines),900)}

// ---------- 面板 ----------
function openPanel(name){
 if(portrait)return
 let was=panel
 modal=!!name;panel=name;
 if(was==='riftEnd'&&name!=='riftEnd'&&rift&&rift.state==='end'){panel=name;leaveRift()}
note='';hold={};queued='';display()
}
function bagHTML(){
 let st=[['近戰','atk'],['技能','spell'],['暴擊','crit'],['移速','spd'],['範圍','aoe'],['施法','cast'],['吸血','leech'],['金幣','gold']].map(([n,k])=>'<span>'+n+' <b>+'+stat(k)+'%</b></span>').join('')
 let eq='<div class="grid g6">'+SLOTS.map(([s,n])=>gear[s]?'<div class="card r'+gear[s].r+'"><small class=slot>'+n+'</small>'+itemHTML(gear[s])+'<div class=acts>'+orbBtns(gear[s],'e'+s)+'<button data-unequip="'+s+'">卸下</button></div></div>':'<div class="card empty"><small class=slot>'+n+'</small><b>空</b></div>').join('')+'</div>'
 let items=bag.length?'<div class="grid g4">'+bag.map((it,i)=>'<div class="card r'+it.r+'">'+itemHTML(it)+'<div class=acts>'+orbBtns(it,'b'+i)+'<button class="pri" data-equip="'+i+'">裝備</button><button data-sell="'+i+'">賣 '+sellPrice(it)+'</button></div></div>').join('')+'</div>':'<p class="note">打怪、精英、寶箱和時光裂隙都會掉裝備，靠近就會自動撿起。</p>'
 let body='<div class="statline"><span>攻擊 <b>+'+flatAtk()+'</b></span><span>生命 <b>'+maxHP()+'</b></span>'+st+'</div><h4>裝備中</h4>'+eq+'<h4>背包 <small>'+bag.length+' / '+BAG_MAX+(note?'　<em>'+note+'</em>':'')+'</small></h4>'+items
 let foot='<span class="keys">I 背包　K 技能　P 天賦　H 藥水　M 靜音</span><button class="ghost" data-sellall>賣掉普通裝備</button><button class="ghost danger" id="reset">清除存檔</button>'
 return win('角色','金幣 <b>'+coins.toLocaleString()+'</b>　<b class=chaos>混沌石 '+orbs.chaos+'</b>　<b class=exalt>崇高石 '+orbs.exalt+'</b>',body,foot,CHAR_TABS)
}
function skillsHTML(){
 let q=stats(),on=i=>links.includes(i)
 const lockTag=(list,i)=>{let J=unlockBy(list,i);return '<small class=lock>🔒 '+(J?J.n+'解鎖':'')+'</small>'}
 let order=a=>a.map((v,i)=>i).sort((p,r)=>(a===skills?skillOK(r)-skillOK(p):gemOK(r)-gemOK(p)))
 let sk='<div class="grid g5">'+order(skills).map(i=>{let [n,d,c]=skills[i],ok=skillOK(i)
  return '<button class="gemc'+(i===active?' on':'')+(ok?'':' locked')+'" data-skill="'+i+'" style="--c:'+c+'" '+(ok?'':'disabled')+'><span class=gh><i class="gem"></i><b>'+n+'</b>'+(ok?'<em>Lv.'+gemLv[i]+'</em>':'')+'</span><small>'+d+'</small>'+(ok?'<span class="xpb"><i style="width:'+Math.floor(100*gemXp[i]/(gemLv[i]*60))+'%"></i></span>':lockTag('skills',i))+'</button>'}).join('')+'</div>'
 let gm='<div class="grid g5">'+order(gems).map(i=>{let [n,d,c]=gems[i],ok=gemOK(i)
  return '<button class="gemc sup'+(on(i)?' on':'')+(ok?'':' locked')+'" data-gem="'+i+'" style="--c:'+c+'" '+(ok?'':'disabled')+'><span class=gh><i class="gem"></i><b>'+n+'</b></span><small>'+d+'</small>'+(ok?'':lockTag('gems',i))+'</button>'}).join('')+'</div>'
 let body='<div class="statline"><span>職業 <b>'+JOBS[job].n+'</b></span><span>單次傷害 <b>'+q.power+'</b></span><span>每秒 <b>'+(1/q.delay).toFixed(1)+'</b> 次</span><span>範圍 <b>×'+q.aoe.toFixed(2)+'</b></span></div><h4>主動技能 <small>選 1 顆，用它擊殺就會升級；轉職解鎖更多</small></h4>'+sk+'<h4>輔助符石 <small>'+links.length+' / '+gemSlots()+'　'+(note?'<em>'+note+'</em>':'再點一次可卸下，轉職會增加欄位')+'</small></h4>'+gm
 return win('角色','技能連結',body,'<span class="keys">Z 四連斬　X 翻滾　Q 影步背刺　E 霜環破冰　V 寶石技能　空中再按跳 閃跳</span>',CHAR_TABS)
}
function orbBtns(it,ref){
 let h=''
 if(it.r>=1&&it.r<4&&orbs.chaos>0)h+='<button class=orb data-chaos="'+ref+'">混沌重洗</button>'
 if(it.r>=1&&it.r<4&&Object.keys(it.mods).length<5&&orbs.exalt>0)h+='<button class=orb data-exalt="'+ref+'">崇高 +1 詞綴</button>'
 return h
}
function byRef(r){return r[0]==='e'?gear[r.slice(1)]:bag[+r.slice(1)]}
function shopHTML(){
 let n=shopNpc&&shopNpc.role==='shop'?shopNpc:(maps[mapId].npcs||[]).find(v=>v.role==='shop')||{name:'商人',line:'歡迎光臨。'}
 let sup='<div class="grid g3"><div class="card"><b>生命藥水</b><small>回復 45% 生命，持有 '+potions+' 瓶，按 H 使用</small><div class=acts><button class="pri" data-buy="1">1 瓶　50</button><button class="pri" data-buy="10">10 瓶　450</button></div></div>'
  +Object.entries(ORB).map(([k,o])=>'<div class="card"><b style="color:'+o.c+'">'+o.n+'</b><small>'+o.d+'。持有 '+orbs[k]+' 顆，在背包的裝備上使用</small><div class=acts><button class="pri" data-orb="'+k+'">買 1 顆　'+(k==='chaos'?300:1200)+'</button></div></div>').join('')+'</div>'
 let up='<div class="grid g3">'+SLOTS.map(([s,nm])=>{let it=gear[s]
  if(!it)return '<div class="card empty"><small class=slot>'+nm+'</small><b>沒有裝備</b></div>'
  if(it.up>=10)return '<div class="card r'+it.r+'">'+itemHTML(it)+'<small class=meta>已達 +10</small></div>'
  return '<div class="card r'+it.r+'">'+itemHTML(it)+'<div class=acts><button class="pri" data-up="'+s+'">強化 +'+(it.up+1)+'　'+upCost(it)+' 金　'+UPCHANCE[it.up]+'%</button></div></div>'}).join('')+'</div>'
 let body='<p class="quote">「'+n.line+'」'+(note?'　<em>'+note+'</em>':'')+'</p><h4>補給</h4>'+sup+'<h4>裝備強化 <small>等級越高成功率越低，失敗只會扣金幣</small></h4>'+up
 return win(n.name+'的小舖','金幣 <b>'+coins.toLocaleString()+'</b>',body,'<button class="ghost" data-sellall>賣掉背包裡的普通裝備</button>')
}
function talkHTML(){
 let [who,line]=talk.lines[talk.i]
 return '<div class="talkbox"><div class="who"><i class="dia"></i>'+who+'</div><p>'+line+'</p><div class="tf"><small>'+(talk.i+1)+' / '+talk.lines.length+'</small><button id="next" class="cta">'+(talk.i<talk.lines.length-1?'繼續 ▸':'出發 ▸')+'</button></div></div>'
}
function panelHTML(){return ({travel:travelHTML,job:jobHTML,tree:treeHTML,bag:bagHTML,skills:skillsHTML,shop:shopHTML,talk:talkHTML,rift:riftHTML,riftEnd:riftEndHTML})[panel]?.()||''}
function rpgClick(b){
 let d=b.dataset
 if(b.id==='next'){talk.i++;if(talk.i>=talk.lines.length){talk=null;openPanel('')}else display();return true}
 if(d.node){let b=d.node;if(freePts()>0&&tree[b]<6){tree[b]++;hp=Math.min(hp,maxHP());sfx('ok');save()}display();return true}
 if(d.respec!=null){let c=respecCost();if(coins<c){note='金幣不夠';sfx('fail')}else{coins-=c;tree={str:0,dex:0,int:0};hp=Math.min(hp,maxHP());note='天賦已重置';sfx('ok');save()}display();return true}
 if(d.chaos){let it=byRef(d.chaos);if(it&&orbs.chaos>0&&it.r>=1&&it.r<4){orbs.chaos--;rollMods(it);hp=Math.min(hp,maxHP());note='混沌石：'+esc(it.name)+' 詞綴已重洗';sfx('drop',it.r);save()}display();return true}
 if(d.exalt){let it=byRef(d.exalt);if(it&&orbs.exalt>0&&it.r>=1&&it.r<4){let have=Object.keys(it.mods),pool=AFFIX.filter(a=>!have.includes(a[0]))
   if(have.length<5&&pool.length){orbs.exalt--;if(it.r===1)it.r=2;let [k,,lo,hi]=pool[Math.floor(Math.random()*pool.length)];it.mods[k]=Math.round((lo+Math.random()*(hi-lo))*(1+it.ilvl*.06)*(it.r===3?1.5:1));note='崇高石：'+esc(it.name)+' 多了一條詞綴';sfx('drop',3);save()}}
  display();return true}
 if(d.orb){let k=d.orb,c=k==='chaos'?300:1200;if(coins<c){note='金幣不夠';sfx('fail')}else{coins-=c;orbs[k]++;note='買了 1 顆'+ORB[k].n;sfx('coin')}save();display();return true}
 if(d.equip!=null){let i=+d.equip,it=bag[i];if(it){let old=gear[it.slot];gear[it.slot]=it;bag.splice(i,1);if(old)bag.push(old);hp=Math.min(hp,maxHP());sfx('ok');save()}display();return true}
 if(d.unequip){if(bag.length>=BAG_MAX)note='背包已滿';else{bag.push(gear[d.unequip]);gear[d.unequip]=null;hp=Math.min(hp,maxHP());save()}display();return true}
 if(d.sell!=null){let i=+d.sell,it=bag[i];if(it){coins+=sellPrice(it);bag.splice(i,1);sfx('coin');save()}display();return true}
 if(d.sellall!=null){let g=0;bag=bag.filter(it=>{if(it.r===0){g+=sellPrice(it);return false}return true});coins+=g;note=g?'賣出得到 '+g+' 金幣':'沒有普通裝備可以賣';if(g)sfx('coin');save();display();return true}
 if(d.buy){let n=+d.buy,c=n===10?450:50;if(coins<c){note='金幣不夠';sfx('fail')}else{coins-=c;potions+=n;note='買了 '+n+' 瓶藥水';sfx('coin')}save();display();return true}
 if(d.up){let it=gear[d.up];if(!it||it.up>=10)return true;let c=upCost(it)
  if(coins<c){note='金幣不夠';sfx('fail')}
  else{coins-=c;if(Math.random()*100<UPCHANCE[it.up]){it.up++;note='強化成功！'+esc(it.name)+' +'+it.up;sfx('ok')}else{note='強化失敗……金幣已經用掉了';sfx('fail')}}
  hp=Math.min(hp,maxHP());save();display();return true}
 return false
}

// ---------- 畫面上的 NPC、掉落物、任務欄 ----------
function drawNPC(t){
 for(let n of maps[mapId].npcs||[]){
  let X=n.x,Y=688,isJob=n.role==='job',want=isJob&&nextJobs().some(k=>k===n.job||JOBS[k].from===n.job&&job===n.job)&&canAdvance()
  if(!R3){oval(X,Y,30,5,'#2e1c2c44');drawNPCBody(n,X,t)}
  ttl(n.name,X,Y-140,17,isJob?'#ffe27a':UI.ink,'center')
  if(Math.abs(x-X)<80&&Math.abs(y-Y)<40)txt('↑  '+(isJob?'轉職':'商店'),X,Y-166,21,'#ffe376','center',dark,4)
  else if(want||!isJob&&!mapId&&story===0)txt('!',X,Y-170+sin(t*5)*5,40,'#ffe14d','center','#7a4a10',6)
 }
}
function drawDrops(t){
 for(let o of drops){
  if(o.cur){let O=ORB[o.cur],a=o.x,b=o.y-4,h=b-30+sin(t*4+a)*5
   glow(a,h,46,O.c+'aa');oval(a,h,13,13,o.cur==='chaos'?'#c98a1e':'#cfd8ea',0,O.c,3);oval(a-4,h-4,4,4,'#ffffffcc')
   ctx.font='900 15px "Noto Sans CJK TC",sans-serif';let w=ctx.measureText(O.n).width+22
   box(a-w/2,b+8,w,24,10,'#141b28dd',O.c,1.5);txt(O.n,a,b+20,15,O.c,'center',dark,0);continue}
  let c=RARITY[o.it.r].c,a=o.x,b=o.y-4
  if(o.it.r>=1)box(a-6,b-190,12,190,0,grad(b-190,190,c+'00',c+'aa'))
  glow(a,b-26,o.it.r>=2?78:42,c+'99')
  ctx.save();ctx.translate(a,b-32+sin(t*4+a)*5)
  if(o.it.slot==='weapon'){ctx.rotate(.8);box(-4,-24,8,34,3,'#e6ecf5',c,3);box(-11,9,22,5,2,c);box(-3,13,6,12,2,'#6b4426')}
  else if(o.it.slot==='hat'){oval(0,-2,18,13,'#7a5a8a',0,c,3);oval(0,7,25,5,'#5b3f6a',0,c,2)}
  else if(o.it.slot==='boots'){box(-16,-6,14,18,5,'#6b4a3a',c,2);box(2,-6,14,18,5,'#6b4a3a',c,2)}
  else if(o.it.slot==='ring'){oval(0,2,13,13,null,0,c,5);oval(0,-11,6,6,'#9ef0ff',0,'#fff',2)}
  else if(o.it.slot==='amulet'){ctx.beginPath();ctx.moveTo(-14,-16);ctx.quadraticCurveTo(0,6,14,-16);fill(null,c,3);oval(0,6,9,11,'#ffb04a',0,c,3)}
  else{box(-15,-17,30,32,9,'#6b4a3a',c,3);box(-3,-15,6,28,2,c)}
  ctx.restore()
  ctx.font='900 15px "Noto Sans CJK TC",sans-serif'
  let w=ctx.measureText(o.it.name).width+22
  box(a-w/2,b+8,w,24,10,'#141b28dd',c,1.5);txt(o.it.name,a,b+20,15,c,'center',dark,0)
 }
}
function drawQuest(){
 let q=STORY[story].quest,lines=q.match(/.{1,15}/g).slice(0,3),h=40+lines.length*22
 box(1292,176,278,h,18,'#182d40cc','#ffefc4',2)
 txt('主線任務',1312,198,17,'#ffd77a','left',dark,0)
 lines.forEach((l,i)=>txt(l,1312,222+i*22,16,cream,'left',dark,0))
}

// ---------- 高處寶箱：近戰打 3 下打開，必掉魔法以上裝備，60 秒後重生 ----------
function hitChests(){
 for(let c of chests){
  if(c.wait>clock||(c.x-x)*dir>220||(c.x-x)*dir<-30||Math.abs(c.y-y)>80)continue
  c.hp--;c.shook=clock+.2;sfx('hit');shake=Math.max(shake,4)
  if(c.hp>0)continue
  c.wait=clock+60;c.hp=3
  let it=makeItem((mapId?7:3)+1,1,.05)
  drops.push({x:c.x,y:c.y,t:clock,it});loot.push({x:c.x+50,y:c.y,t:clock,coin:mapId?120:50})
  sfx('drop',it.r);damage.push({x:c.x,y:c.y-100,n:'寶箱！',t:clock,c:'#ffd84a'})
 }
}
function drawChests(t){
 for(let c of chests){
  let open=c.wait>clock,j=c.shook>clock?sin(t*90)*4:0
  ctx.save();ctx.translate(c.x+j,c.y)
  oval(0,0,34,6,'#53331e66')
  if(!open)glow(0,-24,70,'#ffd84a77')
  box(-30,-36,60,36,6,open?'#6b4a32':'#9a5f2e','#4a2c16',3)
  box(-30,-26,60,6,2,'#e5ac48');box(-4,-30,8,14,2,'#ffe9a0','#6b4426',2)
  if(open)box(-32,-60,64,14,6,'#7a5636','#4a2c16',3)
  else{box(-32,-48,64,16,8,'#b06e36','#4a2c16',3);box(-32,-44,64,5,2,'#e5ac48')}
  ctx.restore()
  if(open){let s=Math.ceil(c.wait-clock);if(Math.abs(c.x-x)<300)txt(s+' 秒後重生',c.x,c.y-80,15,'#d8cbb0','center',dark,3)}
 }
}
