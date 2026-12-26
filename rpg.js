// BlueSky RPG 系統：裝備掉寶、商店、音效打擊感、主線對話
// 這個檔案在 game.js 之前載入，只放資料與函式；執行時才會用到 game.js 的變數。

// ---------- 裝備 ----------
const RARITY=[{n:'普通',c:'#f4f1e8'},{n:'魔法',c:'#6fb2ff'},{n:'稀有',c:'#ffd84a'},{n:'傳說',c:'#ff9a3c'}]
const SLOTS=[['weapon','武器'],['hat','帽子'],['armor','衣服'],['boots','鞋子'],['ring','戒指'],['amulet','項鍊']]
const BASES={weapon:['短刀','匕首','月刃','影牙'],hat:['皮帽','兜帽','羽冠','面罩'],armor:['旅行皮甲','夜行衣','鎖甲','影紗'],boots:['布鞋','皮靴','疾風靴','影步靴'],ring:['銅戒','銀戒','月光戒','星辰戒'],amulet:['木墜','骨墜','琥珀墜','月石墜']}
// 每個欄位的基礎屬性：[代碼, 名稱, 單位]
const BASESTAT={weapon:['flat','攻擊',''],hat:['hp','生命',''],armor:['hp','生命',''],boots:['spd','移動速度','%'],ring:['spell','技能傷害','%'],amulet:['atk','近戰傷害','%']}
const LEGEND={weapon:'月影獠牙',hat:'霧行者兜帽',armor:'石像王苔甲',boots:'風行者之靴',ring:'霧之心碎片',amulet:'蜜梨谷守護符'}
// [代碼, 名稱, 最小值, 最大值, 單位]
const AFFIX=[['atk','近戰傷害',4,12,'%'],['spell','技能傷害',5,14,'%'],['hp','最大生命',15,45,''],['spd','移動速度',3,8,'%'],['crit','暴擊率',2,6,'%'],['gold','金幣掉落',8,25,'%'],['leech','吸血',1,3,'%'],['aoe','技能範圍',5,12,'%'],['cast','施法速度',4,10,'%']]
const ORB={chaos:{n:'混沌石',c:'#ffcf5a',d:'重洗魔法以上裝備的所有詞綴'},exalt:{n:'崇高石',c:'#e8f0ff',d:'加 1 條詞綴（魔法會升為稀有，最多 5 條）'}}
const UPCHANCE=[100,95,90,80,70,60,50,40,30,25]
const BAG_MAX=24
let gear={weapon:null,hat:null,armor:null,boots:null,ring:null,amulet:null},orbs={chaos:0,exalt:0},tree={str:0,dex:0,int:0},gemLv=Array(10).fill(1),gemXp=Array(10).fill(0),dashBuff=0,bag=[],potions=3,story=0,muted=false,potCd=0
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
 return !!it&&typeof it==='object'&&SLOTS.some(s=>s[0]===it.slot)&&[0,1,2,3].includes(it.r)&&Number.isFinite(it.base)&&Number.isInteger(it.ilvl)
  &&Number.isInteger(it.up)&&it.up>=0&&it.up<=10&&typeof it.name==='string'&&!!it.mods&&typeof it.mods==='object'
  &&Object.entries(it.mods).every(([k,v])=>AFFIX.some(a=>a[0]===k)&&Number.isFinite(v))
}
const baseOf=it=>Math.round(it.base*(1+it.up*.1))
function gearStat(k){
 let s=0
 for(let [slot] of SLOTS){let it=gear[slot];if(!it)continue;if(it.mods[k])s+=it.mods[k];if(BASESTAT[slot][0]===k&&BASESTAT[slot][2]==='%')s+=baseOf(it)}
 return s}
// 裝備 + 天賦 + 天賦核心
function stat(k){return gearStat(k)+tstat(k)+(k==='atk'&&tstat('keyStr')?40:0)+(k==='spell'&&tstat('keyInt')?40:0)+(k==='aoe'&&tstat('keyInt')?30:0)}
function flatAtk(){return gear.weapon?baseOf(gear.weapon):0}
function maxHP(){return 300+level*20+gearStat('hp')+tstat('hp')+(gear.hat?baseOf(gear.hat):0)+(gear.armor?baseOf(gear.armor):0)}
const needXp=()=>100+(level-1)*40
const sellPrice=it=>Math.round([5,20,60,200][it.r]*(1+it.ilvl*.15)*(1+it.up*.3))
const upCost=it=>Math.round(80*(it.up+1)**1.5*(1+it.ilvl*.12))
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function itemHTML(it){
 let B=BASESTAT[it.slot],lines=[B[1]+' +'+baseOf(it)+B[2]].concat(Object.entries(it.mods).map(([k,v])=>{let a=AFFIX.find(a=>a[0]===k);return a[1]+' +'+v+a[4]}))
 return '<b style="color:'+RARITY[it.r].c+'">'+esc(it.name)+(it.up?' +'+it.up:'')+'</b><small>'+RARITY[it.r].n+'・'+SLOTS.find(s=>s[0]===it.slot)[1]+'・Lv.'+it.ilvl+'<br>'+lines.join('<br>')+'</small>'
}
function dropLoot(m){
 let ilvl=(mapId?7:2)+(!mapId&&m.x>1600?2:0)+(m.boss?3:0)
 let ch=m.boss?1:m.elite?.25:.04,ex=m.boss?.4:m.elite?.06:.012
 if(Math.random()<ch)drops.push({x:m.x-30,y:m.y,t:clock,cur:'chaos'})
 if(Math.random()<ex)drops.push({x:m.x+30,y:m.y,t:clock,cur:'exalt'})
 let n=m.boss?2:m.elite?1:Math.random()<.14?1:0
 for(let i=0;i<n;i++){
  let it=makeItem(ilvl+(m.elite?1:0),m.boss?2:m.elite?1:0,m.boss?.15:m.elite?.04:.01)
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
 drop:r=>{let f=[660,780,990,1180][r];for(let i=0;i<=r;i++)tone(f*(1+i*.25),0,.18+r*.06,'triangle',.08,i*.07)},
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
 return '<header>天賦樹 <span>可用點數 '+freePts()+'　每升 1 級得 1 點</span><button id="ok">返回戰鬥 ×</button></header>'+(note?'<p class=note><em>'+note+'</em></p>':'')
 +'<section class="tgrid">'+Object.entries(TREE).map(([b,T])=>'<div class="branch" style="--c:'+T.c+'"><b class="bn">'+T.n+'</b>'
  +T.nodes.map(([t],i)=>{let on=i<tree[b],nx=i===tree[b]&&freePts()>0,key=i===5
   return (i?'<i class="link'+(on?' on':'')+'"></i>':'')+'<button class="node'+(on?' on':'')+(nx?' next':'')+(key?' key':'')+'" data-node="'+b+'" '+(nx?'':'disabled')+'>'+t+'</button>'}).join('')+'</div>').join('')
 +'</section><footer>點亮的天賦立刻生效　<button data-respec>重置天賦　'+respecCost()+' 金</button></footer>'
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
 modal=!!name;panel=name;note='';hold={};queued='';display()
}
function bagHTML(){
 let st=[['近戰','atk','%'],['技能','spell','%'],['暴擊','crit','%'],['移速','spd','%'],['範圍','aoe','%'],['施法','cast','%'],['吸血','leech','%'],['金幣','gold','%']].map(([n,k,u])=>n+' +'+stat(k)+u).join('　')+'　（含天賦）'
 return '<header>背包 <span>攻擊 +'+flatAtk()+'　生命上限 '+maxHP()+'　<b style="color:#ffcf5a">混沌石 '+orbs.chaos+'</b>　<b style="color:#e8f0ff">崇高石 '+orbs.exalt+'</b></span><button id="ok">返回戰鬥 ×</button></header><p class=note>'+st+'</p>'
 +'<h4>裝備中</h4><section class="eq">'+SLOTS.map(([s,n])=>gear[s]?'<div class=card>'+itemHTML(gear[s])+orbBtns(gear[s],'e'+s)+'<button data-unequip="'+s+'">卸下</button></div>':'<div class="card empty"><b>'+n+'</b><small>空</small></div>').join('')+'</section>'
 +'<h4>物品　'+bag.length+' / '+BAG_MAX+(note?'　<em>'+note+'</em>':'')+'</h4><section class="items">'
 +(bag.length?bag.map((it,i)=>'<div class=card>'+itemHTML(it)+orbBtns(it,'b'+i)+'<button data-equip="'+i+'">裝備</button><button data-sell="'+i+'">賣出 '+sellPrice(it)+' 金</button></div>').join(''):'<p class=note>打怪有機會掉裝備，靠近就會自動撿起來。</p>')
 +'</section><footer>I 背包　K 技能連結　H 喝藥水　M 靜音　<button data-sellall>賣掉所有普通裝備</button><button id="reset">清除存檔</button></footer>'
}
function orbBtns(it,ref){
 let h=''
 if(it.r>=1&&orbs.chaos>0)h+='<button class=orb data-chaos="'+ref+'">混沌重洗</button>'
 if(it.r>=1&&Object.keys(it.mods).length<5&&orbs.exalt>0)h+='<button class=orb data-exalt="'+ref+'">崇高 +1 詞綴</button>'
 return h
}
function byRef(r){return r[0]==='e'?gear[r.slice(1)]:bag[+r.slice(1)]}
function shopHTML(){
 let n=maps[mapId].npc
 return '<header>'+n.name+'的小舖 <span>金幣 '+coins+'</span><button id="ok">離開 ×</button></header><p class=note>「'+n.line+'」'+(note?'　<em>'+note+'</em>':'')+'</p>'
 +'<h4>補給</h4><section class="eq"><div class=card><b>生命藥水</b><small>回復 45% 生命，持有 '+potions+' 瓶，按 H 使用</small><button data-buy="1">買 1 瓶　50 金</button><button data-buy="10">買 10 瓶　450 金</button></div>'+Object.entries(ORB).map(([k,o])=>'<div class=card><b style="color:'+o.c+'">'+o.n+'</b><small>'+o.d+'，持有 '+orbs[k]+' 顆<br>在背包的裝備上使用</small><button data-orb="'+k+'">買 1 顆　'+(k==='chaos'?300:1200)+' 金</button></div>').join('')+'</section>'
 +'<h4>裝備強化　等級越高成功率越低，失敗只會損失金幣</h4><section class="eq">'
 +SLOTS.map(([s,nm])=>{let it=gear[s]
  if(!it)return '<div class="card empty"><b>'+nm+'</b><small>沒有裝備</small></div>'
  if(it.up>=10)return '<div class=card>'+itemHTML(it)+'<small>已達 +10</small></div>'
  return '<div class=card>'+itemHTML(it)+'<button data-up="'+s+'">強化到 +'+(it.up+1)+'　'+upCost(it)+' 金　成功率 '+UPCHANCE[it.up]+'%</button></div>'}).join('')
 +'</section><footer>背包裡的裝備隨時可以賣掉　<button data-sellall>賣掉所有普通裝備</button></footer>'
}
function talkHTML(){
 let [who,line]=talk.lines[talk.i]
 return '<b class=who>'+who+'</b><p>'+line+'</p><button id="next">'+(talk.i<talk.lines.length-1?'繼續 ▸':'好 ▸')+'</button>'
}
function panelHTML(){return panel==='tree'?treeHTML():panel==='bag'?bagHTML():panel==='shop'?shopHTML():panel==='talk'?talkHTML():''}
function rpgClick(b){
 let d=b.dataset
 if(b.id==='next'){talk.i++;if(talk.i>=talk.lines.length){talk=null;openPanel('')}else display();return true}
 if(d.node){let b=d.node;if(freePts()>0&&tree[b]<6){tree[b]++;hp=Math.min(hp,maxHP());sfx('ok');save()}display();return true}
 if(d.respec!=null){let c=respecCost();if(coins<c){note='金幣不夠';sfx('fail')}else{coins-=c;tree={str:0,dex:0,int:0};hp=Math.min(hp,maxHP());note='天賦已重置';sfx('ok');save()}display();return true}
 if(d.chaos){let it=byRef(d.chaos);if(it&&orbs.chaos>0&&it.r>=1){orbs.chaos--;rollMods(it);hp=Math.min(hp,maxHP());note='混沌石：'+esc(it.name)+' 詞綴已重洗';sfx('drop',it.r);save()}display();return true}
 if(d.exalt){let it=byRef(d.exalt);if(it&&orbs.exalt>0&&it.r>=1){let have=Object.keys(it.mods),pool=AFFIX.filter(a=>!have.includes(a[0]))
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
 let n=maps[mapId].npc;if(!n)return
 let X=n.x,Y=688,b=sin(t*2.4)*2
 ctx.save();ctx.translate(X,Y)
 oval(0,0,28,5,'#53331e55')
 box(-17,-48+b,34,44,13,n.robe,'#2e2a22',2)
 box(-5,-44+b,10,38,4,'#f6e7c4')
 oval(0,-64+b,23,22,'#ffd9b8',0,'#6b4426',2)
 oval(0,-77+b,27,14,n.hair)
 ctx.beginPath();ctx.moveTo(-26,-74+b);ctx.lineTo(-18,-50+b);ctx.lineTo(-12,-72+b);fill(n.hair)
 ctx.beginPath();ctx.moveTo(26,-74+b);ctx.lineTo(18,-50+b);ctx.lineTo(12,-72+b);fill(n.hair)
 oval(-7,-62+b,2.6,3.6,'#3a2430');oval(7,-62+b,2.6,3.6,'#3a2430')
 oval(-12,-55+b,4,2,'#ff9a9a88');oval(12,-55+b,4,2,'#ff9a9a88')
 box(24,-70,5,70,2,'#8a5a32');oval(26,-74,8,8,'#9ef0ff',0,'#fff',2)
 ctx.restore()
 txt(n.name,X,Y-112,19,cream,'center',dark,4)
 if(Math.abs(x-X)<90&&Math.abs(y-Y)<40)txt('↑  商店',X,Y-142,21,'#ffe376','center',dark,4)
 else if(!mapId&&story===0)txt('!',X,Y-145+sin(t*5)*5,40,'#ffe14d','center','#7a4a10',6)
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
