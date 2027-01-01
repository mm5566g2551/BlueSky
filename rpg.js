// BlueSky RPG 系統：裝備掉寶、商店、音效打擊感、主線對話
// 這個檔案在 game.js 之前載入，只放資料與函式；執行時才會用到 game.js 的變數。

// ---------- 裝備 ----------
const RARITY=[{n:'普通',c:'#eae4d6'},{n:'魔法',c:'#6fb2ff'},{n:'稀有',c:'#ffd84a'},{n:'傳說',c:'#ff9a3c'},{n:'珍藏',c:'#e0a35a'}]
const SLOTS=[['weapon','武器'],['hat','頭飾'],['armor','衣服'],['boots','肉球靴'],['ring','尾環'],['amulet','項圈']]
// 五套貓咪裝備：依裝備等級決定屬於哪一套；同套湊齊 2 / 4 / 6 件有加成
const SETS=[
 {n:'毛線',c:'#f0708a',b:[['生命 +40','hp',40],['移動速度 +6%','spd',6],['技能與近戰傷害 +10%','both',10]]},
 {n:'魚骨',c:'#3a9ac8',b:[['暴擊率 +4%','crit',4],['近戰傷害 +15%','atk',15],['吸血 +2%、生命 +100','leechhp',2]]},
 {n:'鈴鐺',c:'#d89a10',b:[['金幣掉落 +20%','gold',20],['施法速度 +12%','cast',12],['技能傷害 +25%','spell',25]]},
 {n:'月光',c:'#8a68d8',b:[['技能範圍 +12%','aoe',12],['技能傷害 +20%','spell',20],['暴擊率 +10%','crit',10]]},
 {n:'貓王',c:'#d8502a',b:[['生命 +150','hp',150],['技能與近戰傷害 +25%','both',25],['暴擊率 +10%、吸血 +2%','critleech',10]]},
 {n:'星辰',c:'#4a6ad8',b:[['生命 +300','hp',300],['技能傷害 +35%','spell',35],['技能與近戰傷害 +30%','both',30]]},
 {n:'極光',c:'#2aa8a0',b:[['範圍 +20%','aoe',20],['施法速度 +25%','cast',25],['技能與近戰傷害 +45%','both',45]]},
 {n:'神貓',c:'#c89a10',b:[['生命 +600','hp',600],['暴擊率 +12%、吸血 +2%','critleech',12],['技能與近戰傷害 +70%','both',70]]}]
const SET_BAND=[[1,6],[7,12],[13,18],[19,24],[25,40],[41,70],[71,100],[101,999]]
const setAt=L=>Math.max(0,SET_BAND.findIndex(([a,b])=>L<=b))
const setOf=it=>setAt(it.ilvl)
function setCount(){let c=SETS.map(()=>0);for(let [s] of SLOTS)if(gear[s]&&gear[s].cs==null)c[setOf(gear[s])]++;return c}
function setStat(k){let v=0;setCount().forEach((c,i)=>SETS[i].b.forEach(([,kk,n],j)=>{if(c<(j+1)*2)return
 if(kk===k)v+=n;else if(kk==='both'&&(k==='atk'||k==='spell'))v+=n;else if(kk==='leechhp')v+=k==='leech'?2:k==='hp'?100:0;else if(kk==='critleech')v+=k==='crit'?10:k==='leech'?2:0}));return v}
const WNOUN={wood:'木劍',sword:'長劍',staff:'法杖',bow:'長弓',claw:'貓爪'}
const PARTN=[{hat:'毛線帽',armor:'毛線背心',boots:'毛線襪靴',ring:'毛線尾環',amulet:'毛線項圈'},{hat:'小魚頭飾',armor:'魚鱗甲',boots:'魚鱗靴',ring:'魚骨尾環',amulet:'小魚項圈'},{hat:'鈴鐺蝴蝶結',armor:'鈴鐺禮服',boots:'鈴鐺軟靴',ring:'鈴鐺尾環',amulet:'鈴鐺項圈'},{hat:'月光髮飾',armor:'月光披衣',boots:'月光貓步靴',ring:'月光尾環',amulet:'月光項圈'},{hat:'貓王皇冠',armor:'貓王戰袍',boots:'貓王肉球靴',ring:'貓王尾環',amulet:'貓王項圈'},{hat:'星辰魔帽',armor:'星辰長袍',boots:'星辰肉球靴',ring:'星辰尾環',amulet:'星辰項圈'},{hat:'極光冠冕',armor:'極光鎧甲',boots:'極光貓步靴',ring:'極光尾環',amulet:'極光項圈'},{hat:'神貓光環',armor:'神貓聖衣',boots:'神貓肉球靴',ring:'神貓尾環',amulet:'神貓項圈'}]
const wkNow=()=>Cat.WK[JOBS[job].style.weapon]
function nameOf(it){let A=it.anc?'遠古 ':'';if(it.cs!=null)return A+CSETS[it.cs][0]+'的'+CS_SLOT[it.slot];if(it.r===4)return A+UNIQUES.find(u=>u.k===it.u).name;let s=setOf(it);return A+(it.r===3?'傳說 ':'')+(it.slot==='weapon'?SETS[s].n+WNOUN[wkNow()]:PARTN[s][it.slot])}
function renameAll(){for(let it of [...Object.values(gear),...bag])if(it)it.name=nameOf(it)}
// 每個欄位的基礎屬性：[代碼, 名稱, 單位]
const BASESTAT={weapon:['flat','攻擊',''],hat:['hp','生命',''],armor:['hp','生命',''],boots:['spd','移動速度','%'],ring:['spell','技能傷害','%'],amulet:['atk','近戰傷害','%']}
// [代碼, 名稱, 最小值, 最大值, 單位]
const AFFIX=[['atk','近戰傷害',4,12,'%'],['spell','技能傷害',5,14,'%'],['hp','最大生命',15,45,''],['spd','移動速度',3,8,'%'],['crit','暴擊率',2,6,'%'],['gold','金幣掉落',8,25,'%'],['leech','吸血',1,3,'%'],['aoe','技能範圍',5,12,'%'],['cast','施法速度',4,10,'%'],['atkSpeed','普通攻速',4,9,'%'],['cdr','冷卻縮減',2,5,'%'],['windup','詠唱縮減',5,12,'%']]
const ORB={chaos:{n:'混沌毛線球',c:'#ff8a5a',d:'重洗魔法以上裝備的所有詞綴'},exalt:{n:'金色鈴鐺',c:'#ffc52e',d:'加 1 條詞綴（魔法會升為稀有，最多 5 條）'}}
// 珍藏裝：會改變技能玩法的 build 核心
const UNIQUES=[
 {k:'crescent',slot:'weapon',name:'雙月貓爪',mods:{atk:18,crit:5},d:'四連擊的最後一擊放出穿透一切的月牙爪風'},
 {k:'meteorArc',slot:'hat',name:'罐頭大王冠',mods:{spell:20,hp:40},d:'罐頭落地時放出 3 道靜電'},
 {k:'pearHeart',slot:'armor',name:'暖暖貓肚兜',mods:{hp:90,leech:2},d:'擊殺時 20% 機率回復 10% 生命'},
 {k:'plague',slot:'armor',name:'貓草毒毛衣',mods:{spell:15,hp:50},d:'中毒的敵人死亡時爆出毒霧，傳染給附近敵人'},
 {k:'frostTrail',slot:'boots',name:'冰涼肉球',mods:{spd:6,aoe:10},d:'翻滾時留下冰霜路徑，凍結並傷害敵人'},
 {k:'fireTrail',slot:'boots',name:'燙燙貓步靴',mods:{spd:8,spell:10},d:'移動時身後留下火焰，點燃踩到的敵人'},
 {k:'arcPlus',slot:'ring',name:'靜電尾環',mods:{spell:14,cast:8},d:'靜電連鎖多彈跳 4 次，每次彈跳傷害 +10%'},
 {k:'streakDmg',slot:'ring',name:'停不下來尾環',mods:{atk:10,crit:4},d:'連殺每 10 次傷害 +5%，最多 +50%'},
 {k:'bladeBoom',slot:'amulet',name:'旋風鈴鐺',mods:{aoe:15,spell:12},d:'旋風貓爪上限 18 把，擊殺時爆炸'},
 {k:'riftTime',slot:'amulet',name:'時光懷錶',mods:{gold:30,cast:10},d:'時光貓洞時間 +30 秒'}]
function makeUnique(ilvl){
 let P=UNIQUES.filter(u=>!u.boss&&!u.test),U=P[Math.floor(Math.random()*P.length)],it=makeItem(ilvl)
 Object.assign(it,{slot:U.slot,r:4,name:U.name,u:U.k,mods:{}})
 let bk=BASESTAT[U.slot][0];it.base=Math.round(bk==='flat'?6+ilvl*2.2:bk==='hp'?20+ilvl*7:bk==='spd'?4+ilvl*.4:6+ilvl)
 for(let k in U.mods)it.mods[k]=Math.round(U.mods[k]*(1+ilvl*.05))
 return it
}
const uHas=k=>SLOTS.some(([s])=>gear[s]?.u===k)
// 精煉（RO 式）：+1～+4 必定成功；+10 以下失敗只扣金幣；+11 起失敗會碎掉（有精煉保護券就不會）
let upArm=null
const UP_MAX=15,UP_SAFE=10,UPCHANCE=[100,100,100,100,70,60,50,40,30,25,20,15,12,10,8]
let BAG_MAX=24
let gear={weapon:null,hat:null,armor:null,boots:null,ring:null,amulet:null},orbs={chaos:0,exalt:0},tree={v:2,n:[],guardUntil:0},gemLv=Array(200).fill(1),gemXp=Array(200).fill(0),dashBuff=0,bag=[],potions=3,story=0,muted=false,potCd=0
let panel='',note='',talk=null,shake=0,stop=0,drops=[],chests=[]

const TEMPO_AFFIX_MAX={atkSpeed:26,cdr:10,windup:24}
function rollAffix(it,k,lo,hi){return Math.min(TEMPO_AFFIX_MAX[k]||Infinity,Math.round((lo+Math.random()*(hi-lo))*(1+it.ilvl*(k==='hp'?.07:.022))*(it.r===3?1.5:1)*(it.anc?ANC:1)))}
function rollMods(it){
 let n=[0,1+(Math.random()<.5?1:0),3+(Math.random()<.4?1:0),4,0,3][it.r];it.mods={}
 for(let [k,,lo,hi] of AFFIX.slice().sort(()=>Math.random()-.5).slice(0,n))
  it.mods[k]=rollAffix(it,k,lo,hi)
}
function makeItem(ilvl,minR=0,legend=.01){
 let roll=Math.random(),r=roll<legend?3:roll<legend+.09?2:roll<legend+.39?1:0
 r=Math.max(r,minR)
 let slot=SLOTS[Math.floor(Math.random()*SLOTS.length)][0],bk=BASESTAT[slot][0]
 let base=bk==='flat'?6+ilvl*2.2:bk==='hp'?20+ilvl*7:bk==='spd'?4+ilvl*.4:6+ilvl
 let it={slot,r,ilvl,up:0,name:'',base:Math.round(base),mods:{}}
 it.id=Math.random().toString(36).slice(2,10);it.name=nameOf(it);rollMods(it);return it
}
function starter(){return {slot:'weapon',r:0,ilvl:1,up:0,name:'毛線木劍',base:8,mods:{}}}
function validItem(it){
 return !!it&&typeof it==='object'&&SLOTS.some(s=>s[0]===it.slot)&&[0,1,2,3,4,5].includes(it.r)&&Number.isFinite(it.base)&&Number.isInteger(it.ilvl)&&(it.r!==4||UNIQUES.some(u=>u.k===it.u))
  &&Number.isInteger(it.up)&&it.up>=0&&it.up<=15&&typeof it.name==='string'&&!!it.mods&&typeof it.mods==='object'
  &&Object.entries(it.mods).every(([k,v])=>AFFIX.some(a=>a[0]===k)&&Number.isFinite(v))
}
// 頭盔、衣服精煉到 +11 以上：每級減傷 4%（兩件最多 40%）
const upDRof=it=>it&&(it.slot==='hat'||it.slot==='armor')?Math.max(0,(it.up|0)-10)*.04:0,upDR=()=>Math.min(.6,Math.min(.4,upDRof(gear.hat)+upDRof(gear.armor))+(typeof psvStat==='function'?psvStat('dr')/100:0)+tstat('dr')/100)
const upMul=u=>u<=10?1+u*.1:2+(u-10)*.25,baseOf=it=>Math.round(it.base*upMul(it.up))
function gearStat(k){
 let s=0
 for(let [slot] of SLOTS){let it=gear[slot];if(!it)continue;if(it.mods[k])s+=it.mods[k];if(BASESTAT[slot][0]===k&&BASESTAT[slot][2]==='%')s+=baseOf(it)}
 return s}
// 裝備 + 天賦 + 天賦核心
const CAP={spd:60,crit:75,leech:12,aoe:90,cast:100,atkSpeed:100,cdr:50,windup:100}
function stat(k){let v=statRaw(k)+unionStat(k)+paraStat(k)+aspStat(k)+(typeof psvStat==='function'?psvStat(k):0)+(typeof petStat==='function'?petStat(k):0);return CAP[k]?Math.min(CAP[k],v):v}
function combatTempoPower(){return {basicRate:CombatTempo.rate(job),atkSpeed:stat('atkSpeed')/100,castSpeed:stat('cast')/100,cdr:stat('cdr')/100,windup:stat('windup')/100}}
function statRaw(k){return gearStat(k)+setStat(k)+tstat(k)+jstat(k)}
function flatAtk(){return gear.weapon?baseOf(gear.weapon):0}
function maxHP(){return Math.round((300+level*20+unionStat('hp')+paraStat('hp')+gearStat('hp')+tstat('hp')+jstat('hp')+setStat('hp')+(gear.hat?baseOf(gear.hat):0)+(gear.armor?baseOf(gear.armor):0))*(1+((typeof psvStat==='function'?psvStat('hpPct'):0)+tstat('hpPct')+(typeof petStat==='function'?petStat('hpPct'):0))/100))}
const needXp=()=>needAt(level)
const sellPrice=it=>Math.round([5,20,60,200,400,300][it.r]*(1+it.ilvl*.15)*(1+it.up*.3))
const upCost=it=>Math.round(80*(it.up+1)**1.5*(1+it.ilvl*.12)*(it.up>=10?1+(it.up-9)*.6:1))
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function itemHTML(it){
 let B=BASESTAT[it.slot],lines=[B[1]+' +'+baseOf(it)+B[2]].concat(upDRof(it)?['精煉減傷 '+Math.round(upDRof(it)*100)+'%']:[]).concat(Object.entries(it.mods).map(([k,v])=>{let a=AFFIX.find(a=>a[0]===k);return a[1]+' +'+v+a[4]}))
 let U=it.r===4&&UNIQUES.find(u=>u.k===it.u)
 return '<div class=ih><img class=ic src="'+Cat.icon(it.slot,setOf(it),wkNow())+'" alt=""><div><b class=nm>'+esc(it.name)+(it.up?' +'+it.up:'')+'</b><small class=meta>'+RARITY[it.r].n+'・'+SLOTS.find(s=>s[0]===it.slot)[1]+'・Lv.'+it.ilvl+'</small></div></div><small>'+lines.join('<br>')+'</small>'+(U?'<i class=ueff>'+U.d+'</i>':'')
}
function dropLoot(m){
 let ilvl=(m.lv||1)+(m.boss?2:0)
 let ch=m.boss?.6:m.elite?.1:m.mini?.004:.01,ex=m.boss?.2:m.elite?.025:m.mini?.001:.003
 if(Math.random()<ch)drops.push({x:m.x-30,y:m.y,t:clock,cur:'chaos'})
 if(Math.random()<ex)drops.push({x:m.x+30,y:m.y,t:clock,cur:'exalt'})
 let tm=(1+tstat('loot')/100)*(1+(typeof petStat==='function'?petStat('loot'):0)/100),rm=1+tstat('rarity')/100,n=m.boss?(Math.random()<Math.min(1,.15*D().drop*tm)?2:1):m.elite?(Math.random()<Math.min(1,.1*tm)?1:0):Math.random()<(m.mini?.002:.006)*tm?1:0
 for(let i=0;i<n;i++){
  let it=Math.random()<Math.min(1,(m.boss?.1:m.elite?.01:.0008)*rm)?makeUnique(ilvl+1):makeItem(ilvl+(m.elite?1:0),m.boss?2:m.elite?1:0,m.boss?.15:m.elite?.04:.01)
  drops.push({x:m.x+(n>1?(i?45:-45):0),y:m.y,t:clock,it});sfx('drop',it.r)
 }
 dropExtra(m);dropBuild(m)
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
 potions--;hp=Math.min(maxHP(),hp+maxHP()*(uHas('octoAmulet')?1:.45));potCd=clock+1;if(uHas('octoAmulet'))potBuff=clock+6
 sfx('potion');damage.push({x,y:y-130,n:'+HP',t:clock,c:'#7dff9a'});save()
}

// ---------- 音效（WebAudio 即時合成，不用音檔） ----------
let ac=null,noiseBuf=null,lastSfx={},gameGain=null
const storedVolume=LS.get('blue-volume')
let gameVolume=storedVolume!=null&&Number.isFinite(+storedVolume)?Math.max(0,Math.min(100,+storedVolume)):100
// 主遊戲與所有島嶼共用音效設定；背景音樂走獨立音量。
window.gameSoundState=()=>({volume:gameVolume/100,muted})
function syncGameVolume(){
 if(ac&&gameGain){let g=gameGain.gain,t=ac.currentTime;g.cancelScheduledValues(t);if(muted||gameVolume===0)g.setValueAtTime(0,t);else g.setTargetAtTime(gameVolume/100,t,.035)}
 // 包含仍留在背景的主城，回城時也不會恢復舊音量。
 for(const f of document.querySelectorAll('iframe[src^="isle.html"]'))try{f.contentWindow.gameSoundSet?.(window.gameSoundState())}catch{}
}
function setGameMuted(v){muted=!!v;syncGameVolume();save()}
window.gameSoundToggle=()=>{setGameMuted(!muted);if(typeof modal!=='undefined'&&modal&&panel==='settings')display();return window.gameSoundState()}
function setGameVolume(v){gameVolume=Math.max(0,Math.min(100,Number(v)||0));LS.set('blue-volume',gameVolume);syncGameVolume()}
// 技能視覺設定獨立於畫質及音效；本機保存，主城/野外/副本共用。
const FX_PREF_KEY='blue-skill-fx'
function skillFxPrefs(){let v={};try{v=JSON.parse(LS.get(FX_PREF_KEY)||'{}')||{}}catch{}let mode=['simple','comfort','full'].includes(v.mode)?v.mode:'comfort',pct=(n,d)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(100,n)):d;return {mode,own:pct(v.own,100),other:pct(v.other,40),shake:typeof v.shake==='boolean'?v.shake:mode!=='simple',flash:typeof v.flash==='boolean'?v.flash:mode==='full'}}
function skillFxSave(changes){let v={...skillFxPrefs(),...changes};LS.set(FX_PREF_KEY,JSON.stringify(v));for(const f of document.querySelectorAll('iframe[src^="isle.html"]'))try{f.contentWindow.skillFxRefresh?.()}catch{}return v}
function skillFxHTML(){let v=skillFxPrefs(),m=[['simple','簡約'],['comfort','舒適'],['full','華麗']],label=v.mode==='simple'?'保留技能輪廓，減少光效及粒子。':v.mode==='full'?'完整特效，適合欣賞技能演出。':'柔和光暈、較少粒子，適合長時間刷怪。';return '<div class="settings-card"><div class="settings-line"><b>技能特效</b></div><div class="dgfx">'+m.map(([k,n])=>'<button class="'+(v.mode===k?'cta':'ghost')+'" data-sfx-mode="'+k+'">'+n+'</button>').join('')+'</div><small>'+label+' 100% 完整顯示，0% 隱藏；首領紅圈及攻擊預警不受影響。</small><div class="settings-line"><b>自身技能特效透明度</b><output id="sfx-own-value">'+v.own+'%</output></div><input id="sfx-own" aria-label="自身技能特效透明度" type="range" min="0" max="100" step="5" value="'+v.own+'"><div class="settings-line"><b>其他玩家技能特效透明度</b><output id="sfx-other-value">'+v.other+'%</output></div><input id="sfx-other" aria-label="其他玩家技能特效透明度" type="range" min="0" max="100" step="5" value="'+v.other+'"><div class="settings-line"><span>畫面震動</span><button class="'+(v.shake?'cta':'ghost')+'" data-sfx-shake>'+(v.shake?'開啟':'關閉')+'</button></div><div class="settings-line"><span>強光與閃屏</span><button class="'+(v.flash?'cta':'ghost')+'" data-sfx-flash>'+(v.flash?'開啟':'關閉')+'</button></div></div>'}
function blueNetworkStats(){try{let f=(typeof fieldFrame!=='undefined'&&fieldFrame)||(typeof exFrame!=='undefined'&&exFrame)||(typeof hubOn==='function'&&hubOn()?hubFrame:null);if(f?.contentWindow?.blueNetStats)return f.contentWindow.blueNetStats();let N=typeof MP!=='undefined'?MP.ws:null;return BlueNet.stats(N)}catch{return {connected:false,rtt:null,jitter:null}}}
window.blueNetworkStats=blueNetworkStats
function netStatusText(){let a=blueNetworkStats();if(BS.offline)return '離線模式';if(!a.connected)return '尚未連上多人伺服器';return a.rtt==null?'已連線・測量延遲中':'延遲 '+a.rtt+' ms・抖動 '+(a.jitter??0)+' ms'}
function netStatusHTML(){return '<div class="settings-card"><div class="settings-line"><b>連線品質</b><output id="net-status">'+netStatusText()+'</output></div><small>即時測量與目前多人伺服器的往返時間；角色移動採自動平滑同步。</small></div>'}
setInterval(()=>{const e=document.getElementById('net-status');if(e){const t=netStatusText();if(e.textContent!==t)e.textContent=t}},2000)
function settingsHTML(){
 return win('遊戲設定','', netStatusHTML()+'<div class="settings-card"><div class="settings-line"><b>遊戲音量</b><output id="volume-value">'+gameVolume+'%</output></div><input id="game-volume" aria-label="遊戲音量" type="range" min="0" max="100" step="5" value="'+gameVolume+'"><div class="settings-line"><small>控制所有地圖的打擊、技能、升級等音效</small><button class="ghost" data-volume-mute>'+ (muted?'開啟音效':'關閉音效')+'</button></div></div>'+bgmHTML()+skillFxHTML()+Ink.guide()+(typeof gfxQHTML==='function'?gfxQHTML()+(typeof stuckHTML==='function'?stuckHTML():''):'')+dgFxHTML()+'<div class="settings-card"><b>切換角色</b><small>'+(BS.offline?'離線模式需登入帳號才能切換角色。':'儲存目前進度，返回角色選擇畫面。')+'</small><button class="cta" data-switch '+(BS.offline?'disabled':'')+'>切換角色</button><p id="switch-status" role="status"></p></div>'+'<div class="settings-card"><div class="settings-line"><b>野外也能組隊</b><button class="'+(localStorage.getItem('blue-fparty')!=='0'?'cta':'ghost')+'" data-fparty>'+(localStorage.getItem('blue-fparty')!=='0'?'開啟中':'已關閉')+'</button></div><small>開啟後，在野外島點其他玩家也能邀請組隊、加入隊伍。</small></div>'+(typeof keysHTML==='function'?keysHTML():'')+'<div class="settings-card"><b>帳號</b><small>'+(BS.offline?'離線模式':'目前登入：'+esc(BS.user))+'</small><div class="settings-line">'+(BS.offline?'':'<button class="ghost" data-logout>登出</button>')+''+(BS.gm?'<button class="ghost danger" id="reset">清除存檔</button>':'')+'</div></div>')
}
function audio(){
 let shared=window.blueAudioContext?.()
 if(ac&&ac.state!=='closed'&&(!shared||shared===ac))return ac
 try{ac=shared&&shared.state!=='closed'?shared:window.blueAudioWake?.()||new (window.AudioContext||window.webkitAudioContext)();noiseBuf=null;gameGain=ac.createGain();gameGain.gain.value=muted?0:gameVolume/100;gameGain.connect(ac.destination);syncGameVolume();return ac}catch{return null}
}
window.gameAudioUnlock=function(gesture=false){try{window.blueAudioWake?.(gesture);return audio()}catch{return null}}
function tone(f,f2,len,type='sine',vol=.12,delay=0){
 let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len)
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len)
 o.connect(g).connect(gameGain||ac.destination);o.start(t);o.stop(t+len+.02)
}
function noise(len,f1,f2,vol=.15,delay=0){
 if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);let d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 let t=ac.currentTime+delay,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain()
 s.buffer=noiseBuf;b.type='bandpass';b.Q.value=1.2;b.frequency.setValueAtTime(f1,t);b.frequency.exponentialRampToValueAtTime(f2,t+len)
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len)
 s.connect(b).connect(g).connect(gameGain||ac.destination);s.start(t);s.stop(t+len+.02)
}
const SFX={
 swing:()=>noise(.13,2600,500,.12),
 gun:()=>{noise(.08,4200,900,.2);tone(320,90,.09,'square',.07)},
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
 if(!ac||ac.state!=='running'||muted||gameVolume===0||!SFX[k])return
 let now=performance.now();if(now-(lastSfx[k]||0)<45)return;lastSfx[k]=now
 try{SFX[k](a)}catch{}
}

// 天賦樹由 talents.js 提供。
let skResetArm=false
const skResetCost=()=>level*80
// 技能點：每升一級 1 點，轉職累計獎勵 0／0／1／6／21 點。GM、舊版補償獨立保留。
const JOB_SKILL_REWARDS=Object.freeze([0,0,1,6,21])
let skillLegacyCredit=0,skillGMPoints=0,jobSkillReward=0,jobSkillRefundVersion=0,skillInspect=null
const skillSpent=()=>gemLv.reduce((sum,n)=>sum+Math.max(0,(Number.isInteger(n)?n:1)-1),0)+(typeof psv!=='undefined'?Object.values(psv).reduce((a,b)=>a+(b|0),0):0)
const skillPoints=()=>Math.max(0,level-1+skillLegacyCredit+skillGMPoints+jobSkillReward-skillSpent())
function grantJobSkillRewards(){let total=JOB_SKILL_REWARDS[JOBS[job]?.tier||0]||0,add=Math.max(0,total-jobSkillReward);jobSkillReward+=add;return add}
// 僅退還非初心者主動技能；不動被動、毛球、裝備或其他存檔資料。點數由已消耗量自動退回。
function refundJobActiveSkills(){let back=0;for(let i=0;i<gemLv.length;i++)if(skills[i]&&!JOBS.novice.skills.includes(i)&&gemLv[i]>1){back+=gemLv[i]-1;gemLv[i]=1}skPend={};skResetArm=false;return back}
function initSkillCredit(v){
 jobSkillReward=[0,1,6,20,21].includes(v.jobSkillReward)?v.jobSkillReward:v.fourthSkillReward===true?20:0
 skillGMPoints=Number.isInteger(v.skillGMPoints)&&v.skillGMPoints>=0&&v.skillGMPoints<=1000000?v.skillGMPoints:0
 skillLegacyCredit=Number.isInteger(v.skillLegacyCredit)&&v.skillLegacyCredit>=0?v.skillLegacyCredit:Math.max(0,skillSpent()-(level-1)-jobSkillReward-skillGMPoints)
 let reward=grantJobSkillRewards(),back=0
 // 已領過舊四轉 20 的角色（包含 GM 曾轉四轉）也補到 21，不能重複領取。
 if(jobSkillReward===20){jobSkillReward=21;reward++}
 jobSkillRefundVersion=v.jobSkillRefundVersion===1?1:0
 if(!jobSkillRefundVersion){if(JOBS[job]?.tier>0)back=refundJobActiveSkills();jobSkillRefundVersion=1}
 return {reward,back}
}
const gemMul=i=>skLvMul(i,gemLv[i])

// ---------- 主線 ----------
function say(lines){talk={lines,i:0};openPanel('talk')}

// ---------- 面板 ----------
function openPanel(name){
 if(portrait)return
 let was=panel
 if(typeof jobPanelOpening==='function')jobPanelOpening(name)
 if(was==='bag'&&name!=='bag'){resetBatchSell();bagPetConfirm=false;bagPetMessage=''}
 if(was==='tree'&&name!=='tree')talClose()
 if(name)Ink.cancel()
 modal=!!name;panel=name;
 if(was==='riftEnd'&&name!=='riftEnd'&&rift&&rift.state==='end'){panel=name;leaveRift()}
note='';hold={};queued='';display()
}
function setsHTML(){let c=setCount(),h=c.map((n,i)=>n?'<div class=set style="--sc:'+SETS[i].c+'"><b>'+SETS[i].n+'套裝 '+n+' / 6</b>'+SETS[i].b.map(([t],j)=>'<i class="'+(n>=(j+1)*2?'on':'')+'">'+(j+1)*2+' 件：'+t+'</i>').join('')+'</div>':'').join('');return h?'<h4>套裝效果</h4><div class=sets>'+h+'</div>':''}
// ---------- 角色欄：中間立繪、兩側裝備格、下方戰力與屬性，右邊背包 ----------
let invSel=null,invTab='all',sellMode=false,sellConfirm=false,sellReturnTab='all'
const sellChecked=new Set()
function resetBatchSell(){sellMode=false;sellConfirm=false;sellChecked.clear()}
const sellList=()=>bag.filter(it=>sellChecked.has(it)&&!Object.values(gear).includes(it))
function batchSellBar(){
 if(!sellMode)return '<button class="ghost sell-entry" data-sell-mode>販售裝備</button>'
 let list=sellList(),total=list.reduce((n,it)=>n+sellPrice(it),0),eligible=bag.filter(it=>!Object.values(gear).includes(it)),all=eligible.length>0&&eligible.every(it=>sellChecked.has(it))
 let quality=RARITY.map((rar,i)=>{let matches=eligible.filter(it=>it.r===i),selected=matches.filter(it=>sellChecked.has(it)).length,checked=matches.length>0&&selected===matches.length
  return '<button class="sell-quality'+(checked?' on':'')+'" data-sell-quality="'+i+'" role="checkbox" aria-checked="'+checked+'" '+(!matches.length?'disabled':'')+'><span class="sell-quality-dot" style="--quality:'+rar.c+'"></span>'+rar.n+' <small>'+selected+'/'+matches.length+'</small></button>'}).join('')
 return '<div class="sellbox"><div class="sellrow"><button class="ghost sell-all" data-sell-checkall role="checkbox" aria-checked="'+all+'"><span class="sellcheck">'+(all?'✓':'')+'</span>全部勾選</button><span>已選 '+list.length+' 件 · <b>'+total.toLocaleString()+' 金幣</b></span></div><div class="sell-quality-row"><b>依品質勾選</b><div class="sell-quality-options">'+quality+'</div></div><div class="sellrow"><button class="ghost" data-sell-mode>取消販售</button><button class="cta sell-submit" '+(!list.length?'disabled':'')+' data-sell-batch>'+(sellConfirm?'確認出售 '+list.length+' 件':'出售已勾選')+'</button></div>'+(sellConfirm?'<p class="sellwarn">再次點擊確認，包含稀有及強化裝備，出售後無法復原。</p>':'<p class="sellhint">依品質快速勾選或點裝備；遠古與強化裝備也可能包含在內。身上裝備、倉庫及道具不會出售。</p>')+'</div>'
}
const SLOT_L=['weapon','hat','armor'],SLOT_R=['boots','ring','amulet']
function itemStats(it){let o={},B=BASESTAT[it.slot];if(it)o[B[0]]=baseOf(it);for(let [k,v] of Object.entries(it.mods))o[k]=(o[k]||0)+v;return o}
const STATN={flat:['攻擊',''],hp:['生命',''],atk:['近戰傷害','%'],spell:['技能傷害','%'],crit:['暴擊率','%'],spd:['移動速度','%'],aoe:['技能範圍','%'],cast:['施法速度','%'],atkSpeed:['普通攻速','%'],cdr:['冷卻縮減','%'],windup:['詠唱縮減','%'],leech:['吸血','%'],gold:['金幣掉落','%']}
function power(){let a=(flatAtk()+level*3+40)*(1+(stat('atk')+stat('spell'))/200)*(1+stat('crit')/100)
 return Math.round(a*22+maxHP()*1.6+(stat('spd')+stat('aoe')+stat('cast')+stat('atkSpeed')+stat('cdr')*1.5+stat('windup')*.5+stat('leech')*4+stat('gold')*.3)*18+level*40)}
function orbArt(k){let id='orb'+k;if(artC[id])return artC[id];let c=document.createElement('canvas');c.width=c.height=96
 paintOn(c,()=>{ctx.translate(48,50);if(k==='chaos')yarnBall(0,0,32,'#ff8a5a');else{oval(0,0,30,30,'#ffc52e',0,'#8a5a14',4);box(-32,-4,64,8,4,'#fff0b0','#8a5a14',3);oval(0,13,5,5,'#6b4426');oval(-10,-14,7,5,'#fff6d0')}})
 return artC[id]=c.toDataURL()}
function tile(it,sel,extra=''){
 return '<button class="tile r'+it.r+(it.anc?' anc':'')+(invSel===sel?' on':'')+'" data-sel="'+sel+'" aria-label="'+esc(it.name)+'"><img src="'+Cat.icon(it.slot,setOf(it),wkNow())+'" alt="">'+(it.up?'<i class=up>+'+it.up+'</i>':'')+'<i class=lv>'+Math.round(it.ilvl)+'</i><i class=sd style="background:'+SETS[setOf(it)].c+'"></i>'+extra+'</button>'}
function slotTile(s){let it=gear[s],n=SLOTS.find(q=>q[0]===s)[1]
 return it?tile(it,'e'+s):'<button class="tile none'+(invSel==='e'+s?' on':'')+'" data-sel="e'+s+'"><img src="'+Cat.icon(s,0,wkNow())+'" alt=""><b>'+n+'</b></button>'}
function itemDetail(it,ref){
 let B=BASESTAT[it.slot],U=it.r===4&&UNIQUES.find(u=>u.k===it.u),S=SETS[setOf(it)],cur=ref[0]==='b'?gear[it.slot]:null
 let lines='<li class=base><span>'+B[1]+'</span><b>+'+baseOf(it)+B[2]+'</b></li>'+(upDRof(it)?'<li class=base><span>精煉減傷</span><b>'+Math.round(upDRof(it)*100)+'%</b></li>':'')+Object.entries(it.mods).map(([k,v])=>{let a=AFFIX.find(a=>a[0]===k);return '<li><span>'+a[1]+'</span><b>+'+v+a[4]+'</b></li>'}).join('')
 let cmp=''
 if(ref[0]==='b'){let A=itemStats(it),C=cur?itemStats(cur):{},keys=[...new Set([...Object.keys(A),...Object.keys(C)])].filter(k=>STATN[k])
  let d=keys.map(k=>[k,(A[k]||0)-(C[k]||0)]).filter(q=>q[1]).sort((a,b)=>b[1]-a[1])
  cmp='<div class=cmp><small>'+(cur?'和身上的 '+esc(cur.name)+' 比':'這個欄位目前是空的')+'</small>'+(d.length?d.map(([k,v])=>'<span class="'+(v>0?'gd':'bd')+'">'+STATN[k][0]+' '+(v>0?'▲ +':'▼ ')+v+STATN[k][1]+'</span>').join(''):'<span>屬性一樣</span>')+'</div>'}
 let acts=ref.startsWith('s_')?'<button class="cta" data-take="'+ref.slice(2)+'" '+(inTown()?'':'disabled')+'>拿到背包</button>':ref[0]==='b'?'<button class="cta" data-equip="'+ref.slice(1)+'">裝備</button><button class="ghost" data-sell="'+ref.slice(1)+'">賣 '+sellPrice(it)+' 金</button>'+(inTown()&&!BS.offline||inTown()?'<button class="ghost" data-put="'+ref.slice(1)+'">存入倉庫</button>':''):'<button class="ghost" data-unequip="'+ref.slice(1)+'">卸下</button>'
 return '<div class="idet r'+it.r+'"><button class="x sm" data-sel="'+ref+'" aria-label="關閉">✕</button><div class=ih><img class=ic src="'+Cat.icon(it.slot,setOf(it),wkNow())+'" alt=""><div><b class=nm>'+esc(it.name)+(it.up?' +'+it.up:'')+'</b><small class=meta>'+RARITY[it.r].n+'・'+SLOTS.find(s=>s[0]===it.slot)[1]+'・Lv.'+it.ilvl+'</small>'+(it.anc?'<small class=ancb>遠古：所有數值 +30%</small>':'')+''+(it.cs==null?'<small class=setn style="color:'+S.c+'">'+S.n+'套裝 '+setCount()[setOf(it)]+' / 6</small>':'')+'</div></div><ul>'+lines+'</ul>'+(U?'<i class=ueff>'+U.d+'</i>':'')+csDetail(it)+cmp+'<div class=dacts>'+acts+orbBtns(it,ref)+'</div></div>'}
function consDetail(k){
 let D={pot:['貓罐頭',artURL('can',0),'回復 45% 生命。'+(touchUI?'點右下角的罐頭按鈕使用。':'按 H 使用。'),potions,'<button class="cta" data-usepot>吃一罐</button>'],
  chaos:['混沌毛線球',orbArt('chaos'),'重洗魔法以上裝備的所有詞綴。先點一件裝備，再按「重洗詞綴」。',orbs.chaos,''],
  exalt:['金色鈴鐺',orbArt('exalt'),'替裝備加 1 條詞綴，最多 5 條。先點一件裝備，再按「加詞綴」。',orbs.exalt,'']}[k]
 return '<div class="idet"><button class="x sm" data-sel="o'+k+'" aria-label="關閉">✕</button><div class=ih><img class=ic src="'+D[1]+'" alt=""><div><b class=nm>'+D[0]+'</b><small class=meta>持有 '+D[3]+'</small></div></div><p class=note>'+D[2]+'</p><div class=dacts>'+D[4]+'</div></div>'}
function setDetail(i){let S=SETS[i],n=setCount()[i]
 return '<div class="idet"><button class="x sm" data-sel="s'+i+'" aria-label="關閉">✕</button><b class=nm style="color:'+S.c+'">'+S.n+'套裝　'+n+' / 6</b><ul>'+S.b.map(([t],j)=>'<li class="'+(n>=(j+1)*2?'gd':'')+'"><span>'+(j+1)*2+' 件</span><b>'+t+'</b></li>').join('')+'</ul><p class=note>裝備等級 '+SET_BAND[i][0]+(i<7?'–'+SET_BAND[i][1]:' 以上')+' 屬於這一套。</p></div>'}
// 裝備欄裡的商城時裝：直接點就能脫下
function cosRow(){if(typeof cash==='undefined'||!cash.on||typeof cashItem!=='function')return ''
 let on=Object.entries(cash.on).filter(([s,id])=>s!=='pet'&&id&&cashItem(id))
 let pet=cashItem(cash.on.pet),shortcut='<button class="cosoff bag-pet-shortcut" data-itab="pet">'+(pet?fashionIcon(pet)+'<b>寵物</b><em>'+esc(pet.name)+'</em>':'<b>寵物</b><em>未出戰</em>')+'<u>管理</u></button>'
 return '<div class="cosrow"><span class=cl>時裝</span>'+(on.length?on.map(([s,id])=>{let p=cashItem(id);return '<button class="cosoff" data-cosoff="'+s+'" title="脫下'+esc(p.name)+'">'+fashionIcon(p)+'<b>'+(typeof CASH_SLOTS!=='undefined'?CASH_SLOTS[s]:'')+'</b><em>'+esc(p.name)+'</em><u>脫下</u></button>'}).join('')+(on.length>1?'<button class="cosoff all" data-cosoff="*">全部脫下</button>':''):'<small>目前沒有穿商城時裝</small>')+shortcut+'</div>'}
// 裝備欄 ID 用獨立 UI，不跟模型旋轉，也不與等級或套裝徽章疊在一起。
let bagNameCache={key:'',src:''}
function bagNameHTML(){let name=BS.charName||'',tag=typeof cash!=='undefined'&&cash.on.tag;if(!name)return '';
 if(tag&&typeof Cos3D!=='undefined'){let key=tag+'|'+name;if(bagNameCache.key!==key){let c=Cos3D.tagCanvas(tag,name);bagNameCache={key,src:c?c.toDataURL():''}}if(bagNameCache.src)return '<div class="bag-id" title="'+esc(name)+'"><img src="'+bagNameCache.src+'" alt="'+esc(name)+'"></div>'}
 return '<div class="bag-id"><b>'+esc(name)+'</b></div>'}
// 自己已持有的商城外觀獨立查詢，沿用既有穿戴與存檔資料。
function fashionIcon(p){let u=typeof cashThumb==='function'?cashThumb(p):'',fallback=typeof ctSlotArt==='function'?ctSlotArt(p):'';return '<span class="fashion-icon"><img data-th="'+esc(p.id)+'" src="'+(u&&u!=='x'?u:fallback)+'" alt=""></span>'}
const fashionWK=()=>{let p=jobPath();return {brawler:'glove',dragoon:'spear',chrono:'hourglass',engineer:'xbow',blademaster:'blades'}[p[2]]||{warrior:'sword',mage:'staff',archer:'bow',thief:'claw',pirate:'gun',priest:'holy',ninja:'kunai',summoner:'orb',necro:'scythe'}[p[1]]||'wood'}
const fashionFits=p=>p.slot!=='wskin'||!!(Cat.wskinFits&&Cat.wskinFits(p.id,fashionWK()))
function fashionWeapon(p){if(p.slot!=='wskin')return '';let g=Cat.WSK_GRP?.[p.id],n={melee:'近戰武器（劍、刀、爪、長槍）',magic:'法杖類（法杖、聖杖、法球、沙漏）',bow:'弓',gun:'槍',glove:'拳套'}[g]||'未知武器類型';return '<small class="fashion-wtype '+(fashionFits(p)?'yes':'no')+'">'+esc(n)+' · '+(fashionFits(p)?'可穿戴':'不適用目前武器')+'</small>'}
function fashionOwned(){if(typeof cash==='undefined'||!Array.isArray(cash.owned))return [];return [...new Set(cash.owned)].map(cashItem).filter(p=>p&&p.slot&&p.slot!=='pet'&&CASH_SLOTS[p.slot])}
function fashionHTML(){let all=fashionOwned();if(!all.length)return '<div class="fashion-empty">目前還沒有時裝，可前往商城取得。</div>';
 return Object.entries(CASH_SLOTS).map(([slot,name])=>{let L=all.filter(p=>p.slot===slot);if(!L.length)return '';return '<section class="fashion-group"><h4>'+esc(name)+'</h4><div class="fashion-grid">'+L.map(p=>{let on=cash.on[slot]===p.id;return '<div class="fashion-card'+(on?' on':'')+'">'+fashionIcon(p)+'<div class="fashion-info"><b>'+esc(p.name)+'</b><small>'+(on?(fashionFits(p)?'穿戴中':'已穿戴・未顯示'):'已擁有')+'</small>'+fashionWeapon(p)+'</div><button class="'+(on?'ghost':'cta')+'" data-fashion="'+esc(p.id)+'" aria-pressed="'+on+'" '+(!on&&!fashionFits(p)?'disabled title="不適用目前武器"':'')+'>'+(on?'脫下':fashionFits(p)?'穿戴':'不適用')+'</button></div>'}).join('')+'</div></section>'}).join('')}
function fashionToggle(id){let p=fashionOwned().find(p=>p.id===id);if(!p)return false;if(cash.on[p.slot]===p.id)delete cash.on[p.slot];else{if(!fashionFits(p))return false;cash.on[p.slot]=p.id}save();return true}
// 寵物是獨立的戰力裝備，不混在純時裝或裝備販售中。
let bagPetSelected='',bagPetConfirm=false,bagPetMessage=''
function bagPets(){return [...new Set(cash.owned)].map(cashItem).filter(p=>p&&p.slot==='pet'&&PET_PROFILES[p.id])}
function bagPetHTML(){
 let owned=bagPets(),active=cash.on.pet
 if(!owned.length)return '<div class="fashion-empty"><p>目前沒有寵物，前往商城免費領取第一隻寵物。</p><button class="cta" data-bag-pet-shop>前往商城</button></div>'
 if(!owned.some(p=>p.id===bagPetSelected))bagPetSelected=owned.find(p=>p.id===active)?.id||owned[0].id
 let item=cashItem(bagPetSelected),isActive=active===item.id
 let list=owned.slice().sort((a,b)=>(b.id===active)-(a.id===active)).map(p=>{let q=petGet(p.id),t=PET_TIERS[q.tier],selected=p.id===item.id;return '<button class="bag-pet-card'+(selected?' selected':'')+'" style="--pet-c:'+t.c+'" data-bag-pet="'+esc(p.id)+'" aria-pressed="'+selected+'">'+fashionIcon(p)+'<span class="bag-pet-info"><b>'+esc(p.name)+'</b><small style="color:'+t.c+'">'+t.n+' · '+q.lines.length+' 項能力</small></span>'+(active===p.id?'<span class="bag-pet-live">出戰中</span>':'')+'</button>'}).join('')
 return '<div class="bag-pets"><div class="bag-pet-list">'+list+'</div><div class="bag-pet-controls"><button class="'+(isActive?'ghost':'cta')+'" data-bag-pet-toggle="'+esc(item.id)+'">'+(isActive?'收回寵物':'出戰此寵物')+'</button><button class="ghost" data-bag-pet-shop>寵物商城</button></div>'+petPanel(item,bagPetConfirm)+(bagPetMessage?'<p class="inote" role="status">'+esc(bagPetMessage)+'</p>':'')+'</div>'
}
function bagPetClick(b){
 let d=b.dataset;if(panel!=='bag'||invTab!=='pet'||sellMode)return false
 if(d.bagPetShop!=null){cashCat='寵物';cashSelected=bagPetSelected&&PET_PROFILES[bagPetSelected]?bagPetSelected:'kitten';cashConfirm=false;cashMessage='';bagPetConfirm=false;openPanel('cash');return true}
 if(d.bagPet!=null){if(petGet(d.bagPet)){bagPetSelected=d.bagPet;bagPetConfirm=false;bagPetMessage=''}display();return true}
 if(d.bagPetToggle!=null){let id=d.bagPetToggle;if(petGet(id)){if(cash.on.pet===id){delete cash.on.pet;bagPetMessage='寵物已收回，能力不再生效。'}else{cash.on.pet=id;bagPetMessage='寵物已出戰，能力生效中。'}hp=Math.min(hp,maxHP());bagPetConfirm=false;save();sfx('ok')}display();return true}
 let id=bagPetSelected,p=petGet(id);if(!p)return false
 if(d.petLock!=null){bagPetConfirm=false;bagPetMessage=petAction(id,'lock',d.petLock);display();return true}
 if(d.petAct){let k=d.petAct;if(k==='skin'){bagPetConfirm=false;bagPetMessage=petAction(id,k,document.querySelector('#petskin-sel')?.value);display();return true}
  if(!['reroll','upgrade','material'].includes(k))return true
  let token='pet:'+k+':'+id;if(bagPetConfirm!==token){bagPetConfirm=token;bagPetMessage='請再確認一次操作與消耗。';display();return true}
  bagPetConfirm=false;bagPetMessage=petAction(id,k);let h=Math.min(hp,maxHP());if(h!==hp){hp=h;save()}display();return true}
 return false
}
function bagHTML(){
 let sel=sellMode?null:invSel,det=''
 if(sel){let k=sel[0],v=sel.slice(1)
  if(sel.startsWith('s_')&&BS.stash[+sel.slice(2)])det=itemDetail(BS.stash[+sel.slice(2)],sel);else if(k==='e'&&gear[v])det=itemDetail(gear[v],sel);else if(k==='b'&&bag[+v])det=itemDetail(bag[+v],sel);else if(k==='o')det=consDetail(v);else if(k==='s')det=setDetail(+v);else if(k==='k'&&CSETS[+v])det='<div class=idet><button class="x sm" data-sel="'+sel+'" aria-label="關閉">✕</button>'+csDetail({cs:+v})+'</div>';else invSel=null}
 let cc=csCount(),chips2=Object.entries(cc).map(([id,n])=>'<button class="chip'+(invSel==='k'+id?' on':'')+'" data-sel="k'+id+'" style="--c:'+CSETS[id][2]+'">'+CSETS[id][0]+' '+n+'/6</button>').join('')
 let sc=setCount(),chips=chips2+sc.map((n,i)=>n?'<button class="chip'+(invSel==='s'+i?' on':'')+'" data-sel="s'+i+'" style="--c:'+SETS[i].c+'">'+SETS[i].n+' '+n+'/6</button>':'').join('')
 let st=[['⚔️','攻擊',flatAtk()+level*3,'','普攻和技能的基礎傷害'],['❤️','生命',maxHP(),'','最大血量'],['🗡️','近戰',stat('atk'),'%','近身攻擊的傷害加成'],['✨','技能',stat('spell'),'%','技能的傷害加成'],['💥','暴擊',stat('crit'),'%','打出暴擊的機率'],['👟','移速',stat('spd'),'%','走路速度'],['🌀','範圍',stat('aoe'),'%','技能範圍變大'],['⏱️','施法',stat('cast'),'%','只縮短技能動作時間（上限100%）'],['⚔️','攻速',stat('atkSpeed'),'%','普攻速度加成（上限100%）'],['⚔️','普攻',(CombatTempo.rate(job)*(1+stat('atkSpeed')/100)).toFixed(2),'次/秒','職業基礎攻速 '+CombatTempo.rate(job)+' 次/秒'],['⏳','冷卻',stat('cdr'),'%','縮短技能冷卻（上限50%，特殊技能另有最低冷卻）'],['✨','詠唱',stat('windup'),'%','一般技能可無詠唱，特殊技能保留前搖'],['🩸','吸血',stat('leech'),'%','打到敵人時回血'],['🪙','金幣',stat('gold'),'%','打怪多拿金幣']]
 let doll='<div class="doll"><div class="scol">'+SLOT_L.map(slotTile).join('')+'</div><div class="stage bag-stage"><div class="bag-stage-head"><div class=lvtag>Lv.'+level+'　'+JOBS[job].n+'</div><small class=rothint>⟲ 左右拖曳 360° 旋轉</small></div><div class="bag-portrait"><img class=pt src="'+portraitURL()+'" alt="角色"></div>'+bagNameHTML()+'<div class=chips>'+chips+'</div></div><div class="scol">'+SLOT_R.map(slotTile).join('')+'</div>'
  +cosRow()+'<div class="pow"><span>戰力</span><b>'+power().toLocaleString()+'</b></div><dl class="stats st2">'+st.map(([ic,n,v,u,tip])=>'<div title="'+tip+'"><dt><i>'+ic+'</i>'+n+'</dt><dd>'+(u==='%'?'+':'')+v+u+'</dd></div>').join('')+'</dl>'+(det?'<div class=detw>'+det+'</div>':'')+'</div>'
 let gearT=invTab==='stash'?BS.stash.map((it,i)=>tile(it,'s_'+i)):bag.map((it,i)=>({it,i})).filter(()=>invTab!=='item').map(({it,i})=>{
  let h=tile(it,'b'+i,ilvlNew(it)+(sellMode?'<span class="sellcheck">'+(sellChecked.has(it)?'✓':'')+'</span>':''))
  return sellMode?h.replace('data-sel="b'+i+'"','data-sell-pick="'+i+'" role="checkbox" aria-checked="'+sellChecked.has(it)+'"'):h
 })
 let cons=invTab==='gear'||invTab==='stash'?[]:[['pot',artURL('can',0),potions],['chaos',orbArt('chaos'),orbs.chaos],['exalt',orbArt('exalt'),orbs.exalt]].map(([k,src,n])=>'<button class="tile cons'+(invSel==='o'+k?' on':'')+'" data-sel="o'+k+'"><img src="'+src+'" alt=""><i class=cnt>'+n+'</i></button>')
 let cells=[...cons,...gearT],cap=Math.ceil(Math.max(invTab==='stash'?STASH_MAX:invTab==='all'?BAG_MAX+cons.length:invTab==='item'?8:BAG_MAX,cells.length)/8)*8
 while(cells.length<cap)cells.push('<span class="tile empty"></span>')
 let inv='<div class="inv">'+loHTML()+'<div class="ihd"><nav class="itabs">'+[['all','全部'],['gear','裝備'],['item','道具'],['stash','倉庫'],['fashion','時裝'],['pet','寵物']].map(([k,n])=>'<button data-itab="'+k+'" class="'+(invTab===k?'on':'')+'">'+n+'</button>').join('')+'</nav><small>'+(invTab==='pet'?'已擁有 '+bagPets().length+' 隻':invTab==='fashion'?'已擁有 '+fashionOwned().length+' 件':invTab==='stash'?'倉庫 '+BS.stash.length+' / '+STASH_MAX+(inTown()?'':'　回城才能存取'):bag.length+' / '+BAG_MAX)+'</small></div>'+(note?'<p class=inote>'+note+'</p>':'')+(invTab==='pet'?bagPetHTML():invTab==='fashion'?'<div class="fashion-list">'+fashionHTML()+'</div>':'<div class="igrid'+(sellMode?' selling':'')+'">'+cells.join('')+'</div>'+batchSellBar()+'<div class=rlegend>'+RARITY.map(r=>'<span><i style="background:'+r.c+'"></i>'+r.n+'</span>').join('')+'</div>')+'</div>'
 return win('角色','金幣 <b>'+coins.toLocaleString()+'</b>',' <div class="eqv">'+doll+inv+'</div>','<span class="keys">點裝備看詳細資料　I 背包　K 技能　P 天賦　J 職業　M 世界地圖</span>',CHAR_TABS)
}
const ilvlNew=it=>{let c=gear[it.slot];return !c||baseOf(it)+Object.values(it.mods).reduce((a,b)=>a+b,0)>baseOf(c)+Object.values(c.mods).reduce((a,b)=>a+b,0)?'<i class=better>▲</i>':''}
// 初心者的兩招最高 5 級（轉職後的技能還是 20 級）
// 主動技能上限依轉職階段：初心者 5、一轉 10、二轉 15、三轉以後 20（滿級威力一樣，練滿用的點數不同）
let SK_JT=null
function skJobTier(i){if(!SK_JT){SK_JT={};for(const j in JOBS){let t=j==='novice'?0:(JOBS[j].tier|0);for(const s of JOBS[j].skills||[])if(SK_JT[s]==null||t<SK_JT[s])SK_JT[s]=t}}return SK_JT[i]??3}
function skillMax(i){return [5,10,15,20,20][skJobTier(i)]||20}
function skLvMul(i,lv){let mx=skillMax(i),k=mx===5?.08:1.52/(mx-1);return 1+k*(Math.max(1,lv)-1)}
// 技能欄 V／Q／E：每格放哪一招（存在 exSave.sk，3D 島、野外、遠征都用這三格）
const skKey=k=>typeof KEYS!=='undefined'&&KEYS['sk'+(k+1)]?keyName(KEYS['sk'+(k+1)]):'VQE'[k]
// 技能欄（固定三格，按鍵順序）：先點一格，再點下面的技能放進去；或先點技能，再按要放的那一格
let skPickSlot=null
function skBarHTML(){if(typeof exSel!=='function')return '';let s=exSel()
 return '<div class="skbar"><b class="skbar-t">技能欄'+(skPickSlot!=null?'<em>選一個技能放進 '+skKey(skPickSlot)+'</em>':'<small>點一格，再點下面的技能放進去</small>')+'</b><div class="skbar-s">'+[0,1,2].map(k=>{let i=s[k],v=i!=null&&skills[i]
  return '<button class="skbar-c'+(skPickSlot===k?' pick':'')+(v?'':' empty')+'" data-skbar="'+k+'"><kbd>'+skKey(k)+'</kbd>'+(v?'<img src="'+artURL('s',i)+'" alt=""><span>'+esc(v[0])+'</span>':'<span>空的</span>')+'</button>'}).join('')+'</div></div>'}
function skSlotOf(i){return typeof exSel==='function'?exSel().indexOf(i):(i===active?0:-1)}
function skSlotBtns(i){if(typeof exSel!=='function')return '<button class="ghost" data-skill-equip="'+i+'" '+(i===active?'disabled':'')+'>'+(i===active?'使用中':'裝備技能')+'</button>';let n=skSlotOf(i);return '<span class="skslots">'+[0,1,2].map(k=>'<button class="'+(n===k?'cta':'ghost')+'" data-skslot="'+k+'" data-sk="'+i+'"'+(n===k?' disabled':'')+'>'+skKey(k)+(n===k?' 已放':'')+'</button>').join('')+'</span>'}
function skSlotSet(i,k){if(typeof exSel!=='function'||!skillOK(i)||!exAll().includes(i))return;let s=exSel().slice(),o=s.indexOf(i);if(o===k)return;if(o>=0){s[o]=s[k]}else if(k>=s.length){s.push(i);k=s.length-1}s[k]=i;s=s.filter(v=>v!=null);exSave.sk[job]=s.slice(0,3);if(skillOK(s[0]))active=s[0];if(typeof asnLine==='function'&&asnLine())aslots=[s[1]??null,s[2]??null];skillInspect=i;try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{};save()}
// 技能分轉職階段：初心者技能要先點滿，才能升級一轉以後的技能（一轉以後可以自由搭配）
const SK_TIER=['初心者','一轉','二轉','三轉','四轉']
// 被動技能：學了就一直有效，不佔技能欄（先做牧師線）。每級效果 e：atk／spell 傷害%、crit 暴擊%、cast 施法速度%、hpPct 生命%、dr 減傷%
const PASSIVES={"warrior":[{"id":"warrior_2","n":"鋼鐵體魄","ic":"💪","e":{"hpPct":3},"max":5}],"mage":[{"id":"mage_2","n":"冥想","ic":"🧘","e":{"cast":3},"max":5}],"archer":[{"id":"archer_2","n":"鷹眼","ic":"🦅","e":{"crit":2},"max":5}],"thief":[{"id":"thief_2","n":"輕身術","ic":"💨","e":{"spd":2},"max":5}],"pirate":[{"id":"pirate_1","n":"火藥精通","ic":"💣","e":{"atk":6,"spell":6},"max":5}],"priest":[{"id":"priest_2","n":"虔誠之心","ic":"💗","e":{"hpPct":3},"max":5}],"ninja":[{"id":"ninja_2","n":"瞬身","ic":"💨","e":{"spd":2},"max":5}],"summoner":[{"id":"summoner_2","n":"靈力湧泉","ic":"💧","e":{"cast":3},"max":5}],"necro":[{"id":"necro_2","n":"枯骨之軀","ic":"🦴","e":{"hpPct":3},"max":5}],"berserker":[{"id":"berserker_1","n":"狂暴之血","ic":"🩸","e":{"crit":1}},{"id":"berserker_2","n":"戰鬥狂熱","ic":"🔥","e":{"atk":3,"spell":3}}],"paladin":[{"id":"paladin_1","n":"聖盾守護","ic":"🛡️","e":{"dr":1}},{"id":"paladin_2","n":"信念之鎧","ic":"💛","e":{"hpPct":1}}],"dragoon":[{"id":"dragoon_1","n":"龍之鱗甲","ic":"🐉","e":{"dr":1}},{"id":"dragoon_2","n":"長槍精通","ic":"🔱","e":{"atk":3,"spell":3}}],"pyro":[{"id":"pyro_1","n":"烈焰之心","ic":"🔥","e":{"atk":3,"spell":3}},{"id":"pyro_2","n":"灼熱詠唱","ic":"📿","e":{"cast":1}}],"cryo":[{"id":"cryo_1","n":"冰晶護盾","ic":"🧊","e":{"dr":1}},{"id":"cryo_2","n":"雷霆之速","ic":"⚡","e":{"windup":1}}],"chrono":[{"id":"chrono_1","n":"時間加速","ic":"⏱️","e":{"windup":1}},{"id":"chrono_2","n":"時光護佑","ic":"⌛","e":{"dr":1}}],"hunter":[{"id":"hunter_1","n":"獵人直覺","ic":"🎯","e":{"crit":1}},{"id":"hunter_2","n":"野性體魄","ic":"🐾","e":{"hpPct":2}}],"ranger":[{"id":"ranger_1","n":"風之步伐","ic":"🍃","e":{"windup":1}},{"id":"ranger_2","n":"連射精通","ic":"🏹","e":{"atk":3,"spell":3}}],"engineer":[{"id":"engineer_1","n":"機械精通","ic":"⚙️","e":{"atk":3,"spell":3}},{"id":"engineer_2","n":"裝甲強化","ic":"🔩","e":{"dr":1}}],"assassin":[{"id":"assassin_1","n":"致命一擊","ic":"💥","e":{"crit":1}},{"id":"assassin_2","n":"毒刃精通","ic":"🧪","e":{"atk":3,"spell":3}}],"shadow":[{"id":"shadow_1","n":"暗影步","ic":"🌑","e":{"windup":1}},{"id":"shadow_2","n":"影之刃","ic":"🗡️","e":{"atk":3,"spell":3}}],"blademaster":[{"id":"blademaster_1","n":"雙刀精通","ic":"⚔️","e":{"atk":3,"spell":3}},{"id":"blademaster_2","n":"刀鋒之舞","ic":"💃","e":{"cast":1}}],"gunner":[{"id":"gunner_1","n":"槍械精通","ic":"🔫","e":{"atk":3,"spell":3}},{"id":"gunner_2","n":"精準射擊","ic":"🎯","e":{"crit":1}}],"brawler":[{"id":"brawler_1","n":"拳法精通","ic":"👊","e":{"atk":3,"spell":3}},{"id":"brawler_2","n":"鐵骨","ic":"💪","e":{"hpPct":2}}],"cleric":[{"id":"cleric_1","n":"祝福之光","ic":"🔔","e":{"cast":1}},{"id":"cleric_2","n":"神聖護壁","ic":"🛡️","e":{"dr":1}}],"inquisitor":[{"id":"inquisitor_1","n":"審判之心","ic":"⚖️","e":{"crit":1}},{"id":"inquisitor_2","n":"聖火","ic":"🔥","e":{"atk":3,"spell":3}}],"shinobi":[{"id":"shinobi_1","n":"影分身之術","ic":"👥","e":{"atk":3,"spell":3}},{"id":"shinobi_2","n":"隱遁","ic":"🌫️","e":{"dr":1}}],"bladenin":[{"id":"bladenin_1","n":"疾刃","ic":"🗡️","e":{"cast":1}},{"id":"bladenin_2","n":"刃之極意","ic":"⚔️","e":{"crit":1}}],"tamer":[{"id":"tamer_1","n":"靈獸羈絆","ic":"🐾","e":{"hpPct":2}},{"id":"tamer_2","n":"馴獸之力","ic":"🦁","e":{"atk":3,"spell":3}}],"elementer":[{"id":"elementer_1","n":"元素共鳴","ic":"🌈","e":{"atk":3,"spell":3}},{"id":"elementer_2","n":"元素親和","ic":"💠","e":{"cast":1}}],"bonemage":[{"id":"bonemage_1","n":"骸骨護甲","ic":"🦴","e":{"dr":1}},{"id":"bonemage_2","n":"亡者之力","ic":"💀","e":{"atk":3,"spell":3}}],"hexer":[{"id":"hexer_1","n":"詛咒加深","ic":"🕯️","e":{"atk":3,"spell":3}},{"id":"hexer_2","n":"邪咒詠唱","ic":"📿","e":{"cast":1}}],"lionheart":[{"id":"lionheart_1","n":"獅心怒吼","ic":"🦁","e":{"atk":4,"spell":4}},{"id":"lionheart_2","n":"百戰之軀","ic":"💪","e":{"hpPct":2}}],"guardian":[{"id":"guardian_1","n":"守護誓言","ic":"🛡️","e":{"dr":1}},{"id":"guardian_2","n":"聖光庇護","ic":"✨","e":{"hpPct":2}}],"dragonknight":[{"id":"dragonknight_1","n":"天龍之力","ic":"🐉","e":{"atk":4,"spell":4}},{"id":"dragonknight_2","n":"龍血","ic":"🩸","e":{"hpPct":2}}],"lava":[{"id":"lava_1","n":"熔岩之心","ic":"🌋","e":{"atk":4,"spell":4}},{"id":"lava_2","n":"炎之詠唱","ic":"🔥","e":{"cast":1}}],"aurora":[{"id":"aurora_1","n":"極光之力","ic":"🌌","e":{"atk":4,"spell":4}},{"id":"aurora_2","n":"冰之護佑","ic":"🧊","e":{"dr":1}}],"timesage":[{"id":"timesage_1","n":"時之加護","ic":"⌛","e":{"dr":1}},{"id":"timesage_2","n":"時間掌控","ic":"⏱️","e":{"atk":4,"spell":4}}],"forest":[{"id":"forest_1","n":"森羅之眼","ic":"👁️","e":{"crit":1}},{"id":"forest_2","n":"自然之力","ic":"🌿","e":{"atk":4,"spell":4}}],"gale":[{"id":"gale_1","n":"疾風之力","ic":"🌪️","e":{"atk":4,"spell":4}},{"id":"gale_2","n":"風之加護","ic":"🍃","e":{"windup":1}}],"gearsmith":[{"id":"gearsmith_1","n":"齒輪連動","ic":"⚙️","e":{"cast":1}},{"id":"gearsmith_2","n":"超載","ic":"⚡","e":{"atk":4,"spell":4}}],"moonfang":[{"id":"moonfang_1","n":"月影殺意","ic":"🌙","e":{"crit":1}},{"id":"moonfang_2","n":"月之刃","ic":"🗡️","e":{"atk":4,"spell":4}}],"phantom":[{"id":"phantom_1","n":"幻影之舞","ic":"👻","e":{"atk":4,"spell":4}},{"id":"phantom_2","n":"虛實","ic":"🌫️","e":{"dr":1}}],"bladedancer":[{"id":"bladedancer_1","n":"刀舞","ic":"💃","e":{"atk":4,"spell":4}},{"id":"bladedancer_2","n":"迴旋","ic":"🌀","e":{"crit":1}}],"captain":[{"id":"captain_1","n":"船長威嚴","ic":"🏴‍☠️","e":{"atk":4,"spell":4}},{"id":"captain_2","n":"海之加護","ic":"🌊","e":{"hpPct":2}}],"ironfist":[{"id":"ironfist_1","n":"鐵拳","ic":"👊","e":{"atk":4,"spell":4}},{"id":"ironfist_2","n":"金剛不壞","ic":"🪨","e":{"dr":1}}],"bishop":[{"id":"bishop_1","n":"天堂之怒","ic":"⚡","e":{"crit":1}},{"id":"bishop_2","n":"審判之光","ic":"☀️","e":{"atk":4,"spell":4}}],"justicar":[{"id":"justicar_1","n":"光明審判","ic":"⚖️","e":{"atk":4,"spell":4}},{"id":"justicar_2","n":"正義之盾","ic":"🛡️","e":{"dr":1}}],"jonin":[{"id":"jonin_1","n":"上忍之術","ic":"🌀","e":{"atk":4,"spell":4}},{"id":"jonin_2","n":"月影遁","ic":"🌙","e":{"windup":1}}],"fuma":[{"id":"fuma_1","n":"風魔手裡劍","ic":"✴️","e":{"crit":1}},{"id":"fuma_2","n":"風魔之力","ic":"🌪️","e":{"atk":4,"spell":4}}],"beastlord":[{"id":"beastlord_1","n":"萬獸之王","ic":"🦁","e":{"atk":4,"spell":4}},{"id":"beastlord_2","n":"獸群守護","ic":"🐾","e":{"hpPct":2}}],"elemlord":[{"id":"elemlord_1","n":"元素主宰","ic":"🌈","e":{"atk":4,"spell":4}},{"id":"elemlord_2","n":"元素屏障","ic":"💠","e":{"dr":1}}],"legion":[{"id":"legion_1","n":"軍團之力","ic":"💀","e":{"atk":4,"spell":4}},{"id":"legion_2","n":"亡靈之軀","ic":"🦴","e":{"hpPct":2}}],"cursewitch":[{"id":"cursewitch_1","n":"咒怨之力","ic":"🕯️","e":{"atk":4,"spell":4}},{"id":"cursewitch_2","n":"怨念加速","ic":"📿","e":{"cast":1}}],"beastking":[{"id":"beastking_1","n":"萬獸霸氣","ic":"🦁","e":{"crit":1,"atk":3,"spell":3},"max":15},{"id":"beastking_2","n":"不屈之魂","ic":"🔥","e":{"hpPct":2,"dr":1},"max":15}],"skyknight":[{"id":"skyknight_1","n":"天堂之盾","ic":"🛡️","e":{"dr":1,"hpPct":1},"max":15},{"id":"skyknight_2","n":"聖騎之怒","ic":"⚔️","e":{"crit":1,"atk":3,"spell":3},"max":15}],"dragonemp":[{"id":"dragonemp_1","n":"龍神之力","ic":"🐉","e":{"crit":1,"atk":3,"spell":3},"max":15},{"id":"dragonemp_2","n":"龍皇之鱗","ic":"🛡️","e":{"hpPct":2,"dr":1},"max":15}],"inferno":[{"id":"inferno_1","n":"炎獄之力","ic":"🔥","e":{"cast":1,"atk":3,"spell":3},"max":15},{"id":"inferno_2","n":"炎之守護","ic":"🌋","e":{"hpPct":2,"dr":1},"max":15}],"astral":[{"id":"astral_1","n":"星界之力","ic":"🌌","e":{"atk":3,"spell":3,"windup":1},"max":15},{"id":"astral_2","n":"星光屏障","ic":"✨","e":{"dr":1,"hpPct":1},"max":15}],"eternal":[{"id":"eternal_1","n":"永恆時光","ic":"⌛","e":{"atk":3,"spell":3,"windup":1},"max":15},{"id":"eternal_2","n":"時之不朽","ic":"♾️","e":{"hpPct":2,"dr":1},"max":15}],"starshot":[{"id":"starshot_1","n":"神射","ic":"🎯","e":{"atk":3,"spell":3,"atkSpeed":1},"max":15},{"id":"starshot_2","n":"星之步伐","ic":"⭐","e":{"spd":1,"atkSpeed":1},"max":15}],"skyrider":[{"id":"skyrider_1","n":"天穹之風","ic":"🌪️","e":{"atkSpeed":1,"windup":1},"max":15},{"id":"skyrider_2","n":"風行之力","ic":"🍃","e":{"atk":3,"spell":3,"atkSpeed":1},"max":15}],"mechking":[{"id":"mechking_1","n":"機神之力","ic":"⚙️","e":{"cast":1,"atk":3,"spell":3},"max":15},{"id":"mechking_2","n":"鋼鐵裝甲","ic":"🔩","e":{"dr":1,"hpPct":1},"max":15}],"nightking":[{"id":"nightking_1","n":"冥夜殺意","ic":"🌙","e":{"atk":3,"spell":3,"atkSpeed":1},"max":15},{"id":"nightking_2","n":"夜之帝王","ic":"👑","e":{"spd":1,"atkSpeed":1},"max":15}],"voidcat":[{"id":"voidcat_1","n":"虛空之力","ic":"🕳️","e":{"crit":1,"atk":3,"spell":3},"max":15},{"id":"voidcat_2","n":"虛空護佑","ic":"🌫️","e":{"dr":1,"hpPct":1},"max":15}],"swordsaint":[{"id":"swordsaint_1","n":"劍聖之道","ic":"⚔️","e":{"atk":3,"spell":3,"atkSpeed":1},"max":15},{"id":"swordsaint_2","n":"明鏡止水","ic":"🌊","e":{"spd":1,"atkSpeed":1},"max":15}],"seaking":[{"id":"seaking_1","n":"七海之力","ic":"🌊","e":{"crit":1,"atk":3,"spell":3},"max":15},{"id":"seaking_2","n":"海王之軀","ic":"⚓","e":{"hpPct":2,"dr":1},"max":15}],"fistking":[{"id":"fistking_1","n":"拳皇","ic":"👊","e":{"crit":1,"atk":3,"spell":3},"max":15},{"id":"fistking_2","n":"不動如山","ic":"🪨","e":{"dr":1,"hpPct":1},"max":15}],"holygod":[{"id":"holygod_1","n":"神聖化身","ic":"👼","e":{"hpPct":2,"dr":1},"max":15},{"id":"holygod_2","n":"光之裁決","ic":"🌟","e":{"crit":1,"atk":3,"spell":3},"max":15}],"smite":[{"id":"smite_1","n":"天罰","ic":"⚡","e":{"crit":1,"atk":3,"spell":3},"max":15},{"id":"smite_2","n":"聖光加護","ic":"✨","e":{"dr":1,"hpPct":1},"max":15}],"shadowlord":[{"id":"shadowlord_1","n":"影之主宰","ic":"🌑","e":{"crit":1,"atk":3,"spell":3},"max":15},{"id":"shadowlord_2","n":"影之步","ic":"💨","e":{"crit":1,"windup":1},"max":15}],"asura":[{"id":"asura_1","n":"修羅之力","ic":"👹","e":{"atk":3,"spell":3,"atkSpeed":1},"max":15},{"id":"asura_2","n":"修羅之軀","ic":"🔥","e":{"hpPct":2,"dr":1},"max":15}],"spiritking":[{"id":"spiritking_1","n":"靈獸之王","ic":"🐾","e":{"cast":1,"atk":3,"spell":3},"max":15},{"id":"spiritking_2","n":"靈獸守護","ic":"🛡️","e":{"hpPct":2,"dr":1},"max":15}],"elemgod":[{"id":"elemgod_1","n":"元素之神","ic":"🌈","e":{"cast":1,"atk":3,"spell":3},"max":15},{"id":"elemgod_2","n":"元素護體","ic":"💠","e":{"dr":1,"hpPct":1},"max":15}],"hades":[{"id":"hades_1","n":"冥王之力","ic":"💀","e":{"cast":1,"atk":3,"spell":3},"max":15},{"id":"hades_2","n":"冥界之軀","ic":"🦴","e":{"hpPct":2,"dr":1},"max":15}],"calamity":[{"id":"calamity_1","n":"災厄降臨","ic":"🕯️","e":{"cast":1,"atk":3,"spell":3},"max":15},{"id":"calamity_2","n":"災厄之后","ic":"👑","e":{"dr":1,"hpPct":1},"max":15}]}
const PSV_K={atk:'普攻傷害',spell:'技能傷害',crit:'暴擊率',cast:'施法速度',spd:'移動速度',hpPct:'最大生命',dr:'受到的傷害',atkSpeed:'普攻速度',windup:'詠唱縮減'}
const psvDesc=e=>{let o=[];if(e.atk&&e.spell&&e.atk===e.spell)o.push('技能與普攻傷害 +'+e.atk+'%');for(const k in e){if((k==='atk'||k==='spell')&&e.atk===e.spell)continue;o.push(PSV_K[k]+(k==='dr'?' −':' +')+e[k]+'%')}return o.join('、')}
const PSV_MAX=10
const psvMaxOf=id=>{for(const j in PASSIVES)for(const p of PASSIVES[j])if(p.id===id)return p.max||PSV_MAX;return PSV_MAX}
let psv={}
function psvList(){let L=[];jobPath().forEach((j,k)=>(PASSIVES[j]||[]).forEach(p=>L.push({...p,k})));return L}
function psvStat(key){let v=0;for(const p of psvList()){let lv=psv[p.id]|0;if(lv&&p.e[key])v+=p.e[key]*lv}return v}
const psvSpent=()=>Object.values(psv).reduce((a,b)=>a+(b|0),0)
function skTierOf(i){let p=jobPath();for(let k=0;k<p.length;k++)if((JOBS[p[k]].skills||[]).includes(i))return k;return 0}
function skNoviceDone(){return ((JOBS.novice&&JOBS.novice.skills)||[]).filter(i=>skills[i]&&skillOK(i)).every(i=>gemLv[i]>=skillMax(i))}
// 先在畫面上 +／− 試著分配，按「確認分配」才真的扣點（避免誤點）
let skPend={}
const skPendN=()=>Object.values(skPend).reduce((a,b)=>a+(b|0),0),skLvP=i=>gemLv[i]+(skPend[i]|0),skFree=()=>skillPoints()-skPendN()
const skNovDoneP=()=>((JOBS.novice&&JOBS.novice.skills)||[]).filter(i=>skills[i]&&skillOK(i)).every(i=>skLvP(i)>=skillMax(i))
const skLocked=i=>skTierOf(i)>0&&!skNovDoneP()
function psvRow(k,lock){let L=psvList().filter(p=>p.k===k);if(!L.length)return ''
 return '<div class="psv-h">被動技能 <small>學了就一直有效，不用放技能欄</small></div><div class="grid g4 psv-grid">'+L.map(p=>{let lv=psv[p.id]|0,pn=skPend['ps_'+p.id]|0,t=lv+pn,pm=p.max||PSV_MAX,max=t>=pm,eff=Object.entries(p.e).map(([kk,v])=>({atk:'普攻',spell:'技能',crit:'暴擊',cast:'施法',spd:'移速',hpPct:'生命',dr:'減傷'}[kk]+' +'+v*t+'%')).join('、')
  return '<div class="skill-card psv'+(pn?' pend':'')+'"><div class="skill-pick"><span class="psv-ic">'+p.ic+'</span><span><b>'+esc(p.n)+'<u>被動</u></b><small>每級：'+esc(psvDesc(p.e))+'</small><em>Lv.'+t+(pn?'<ins>（+'+pn+'）</ins>':'')+' / '+pm+(t?' · 目前 '+eff:'')+'</em></span></div>'+(pn?'<button class="skill-plus minus" data-psv-down="'+p.id+'">－</button>':'')+'<button class="skill-plus" data-psv-up="'+p.id+'" '+(max||skFree()<=0||lock?'disabled':'')+'>'+(lock&&!max?'<span class="sk-lock">🔒</span>':'＋')+'</button></div>'}).join('')+'</div>'}
function skillsHTML(){
 let q=stats(),EL=asnEditLinks(),on=i=>EL.includes(i),points=skillPoints()
 if(skillInspect==null||!skillOK(skillInspect))skillInspect=active
 let skCard=({v,i})=>{
  let sel=i===skillInspect,using=skSlotOf(i)>=0||i===active,max=skLvP(i)>=skillMax(i),pn=skPend[i]|0
  return '<div class="skill-card'+(sel?' inspect':'')+(using?' equipped':'')+(pn?' pend':'')+'"><button class="skill-pick" data-skill-inspect="'+i+'" aria-pressed="'+sel+'"><img src="'+artURL('s',i)+'" alt=""><span><b>'+esc(v[0])+'</b><small>'+esc((typeof FOURTH_SKILLS!=='undefined'&&FOURTH_SKILLS[i-141]?'【'+FOURTH_SKILLS[i-141][3]+'】':BurstArts.role(i)?'【'+BurstArts.role(i)+'】':'')+((typeof C2_SPEC!=='undefined'?C2_SPEC[i]?.[2]:null)||v[1]))+'</small><em>Lv.'+skLvP(i)+(pn?'<ins>（+'+pn+'）</ins>':'')+' / '+skillMax(i)+(skSlotOf(i)>=0?' · 技能欄 '+skKey(skSlotOf(i)):using?' · 使用中':'')+'</em></span></button>'+(pn?'<button class="skill-plus minus" data-skill-down="'+i+'" aria-label="減少 '+esc(v[0])+'">－</button>':'')+'<button class="skill-plus" data-skill-up="'+i+'" aria-label="升級 '+esc(v[0])+'" '+(max||skFree()<=0||skLocked(i)?'disabled':'')+'>'+(skLocked(i)&&!max?'<span class="sk-lock">🔒</span>':'＋')+'</button></div>'}
 let nDone=skNovDoneP(),tiers=[]
 skills.forEach((v,i)=>{if(!skillOK(i))return;let k=skTierOf(i);(tiers[k]=tiers[k]||[]).push({v,i})})
 let sk=tiers.map((L,k)=>{if(!L||!L.length)return '';let p=jobPath(),used=L.reduce((a,o)=>a+Math.max(0,skLvP(o.i)-1),0)+psvList().filter(o=>o.k===k).reduce((a,o)=>a+(psv[o.id]|0)+(skPend['ps_'+o.id]|0),0),cap=L.reduce((a,o)=>a+skillMax(o.i)-1,0),lock=k>0&&!nDone
  return '<section class="sk-tier t'+k+(lock?' locked':'')+'"><div class="sk-th"><b>'+SK_TIER[k]+'</b><span>'+esc(JOBS[p[k]].n)+'</span><em>'+(k===0?'已點 '+used+' / '+cap:'已投入 '+used+' 點')+'</em>'+(k===0&&!nDone?'<i class="need">先把初心者技能點滿，才能升級後面的技能</i>':'')+(lock?'<i>🔒 初心者點滿後解鎖</i>':'')+'</div><div class="grid g4">'+L.map(skCard).join('')+'</div>'+psvRow(k,lock)+'</section>'}).join('')
 let cur=skills[skillInspect],max=gemLv[skillInspect]>=skillMax(skillInspect)
 let lv=gemLv[skillInspect],now=stats(skillInspect,lv),next=max?null:stats(skillInspect,lv+1)
 let mult=n=>Math.round(skLvMul(skillInspect,n)*100)
 let compare='<div class="skill-compare"><b>升級效果</b><span>技能等級 <strong>Lv.'+lv+(max?'（已滿級）':' → Lv.'+(lv+1))+'</strong></span><span>技能威力倍率 <strong>'+mult(lv)+'%'+(max?'':' → '+mult(lv+1)+'% <i>（＋'+(mult(lv+1)-mult(lv))+' 百分點）</i>')+'</strong></span>'+(max?'':'<span>技能威力估算 <strong>'+now.power.toLocaleString()+' → '+next.power.toLocaleString()+' <i>（＋'+(next.power-now.power).toLocaleString()+'）</i></strong></span>')+'<small>依目前裝備、輔助毛球與角色屬性估算；實際傷害依技能段數、暴擊及戰鬥效果而異。範圍與技能機制不因這次升級改變。</small></div>'
 let tempo=typeof isleSkOne==='function'?CombatTempo.skill(isleSkOne(skillInspect),typeof C2_SPEC!=='undefined'?C2_SPEC[skillInspect]?.[1]:null,combatTempoPower()):null
 let timing=tempo?'<div class="skill-compare"><b>戰鬥節奏</b><span>冷卻 <strong>'+tempo.cd.toFixed(2)+' 秒</strong></span><span>詠唱 <strong>'+(tempo.at<.001?'無詠唱':tempo.at.toFixed(2)+' 秒')+'</strong></span><small>最低冷卻 '+tempo.floor.toFixed(2)+' 秒；'+(tempo.protectedCast?'此技能保留施放前搖':'可透過詠唱縮減達到瞬發')+'，出招後搖仍保留。</small></div>':''
 if(BurstArts.get(skillInspect))timing+='<div class="skill-compare"><b>範圍爆發</b><small>沿招式軌跡追擊原先未命中的野怪，最多 '+[0,3,5,8,12][BurstArts.get(skillInspect).tier]+' 隻。首領維持原本傷害。</small></div>'
 let detail='<div class="skill-detail"><img src="'+artURL('s',skillInspect)+'" alt=""><div><b>'+esc(cur[0])+' · Lv.'+gemLv[skillInspect]+'</b><small>'+esc((typeof C2_SPEC!=='undefined'?C2_SPEC[skillInspect]?.[2]:null)||cur[1])+'</small><small>3D 戰鬥機制：'+esc((typeof C2_LABEL!=='undefined'&&typeof C2_SPEC!=='undefined'?C2_LABEL[C2_SPEC[skillInspect]?.[0]]:null)||'基礎技能')+'</small></div><div class="skill-actions">'+skSlotBtns(skillInspect)+((skPend[skillInspect]|0)?'<button class="ghost" data-skill-down="'+skillInspect+'">－1</button>':'')+'<button class="cta" data-skill-up="'+skillInspect+'" '+(skLvP(skillInspect)>=skillMax(skillInspect)||skFree()<=0||skLocked(skillInspect)?'disabled':'')+'>'+(skLvP(skillInspect)>=skillMax(skillInspect)?'已滿級':skLocked(skillInspect)?'🔒 先點滿初心者':'＋1')+'</button></div></div>'+compare+timing
 let gm=gems.map((v,i)=>({v,i})).filter(o=>gemOK(o.i)).map(({v,i})=>'<button class="gemc'+(on(i)?' on':'')+'" data-gem="'+i+'" aria-pressed="'+on(i)+'"><img src="'+artURL('g',i)+'" alt=""><div><span class="gh"><b>'+esc(v[0])+'</b>'+(on(i)?'<em>已裝備</em>':'')+'</span><small>'+esc(v[1])+'</small></div></button>').join('')
 let body='<div class="statline"><span>職業 <b>'+JOBS[job].n+'</b></span><span>單次傷害 <b>'+q.power+'</b></span><span>普攻 <b>'+(CombatTempo.rate(job)*(1+stat('atkSpeed')/100)).toFixed(2)+'</b> 次/秒</span><span>範圍 <b>×'+q.aoe.toFixed(2)+'</b></span></div>'+Ink.guide()+asnSlotsHTML()+skBarHTML()+'<div class="skill-heading"><h4>主動技能 <small>選擇技能查看，再放到'+skKey(0)+'／'+skKey(1)+'／'+skKey(2)+' 技能欄或升級</small></h4><span class="skill-pts-row"><b class="skill-points">技能點數 '+skFree()+(skPendN()?'<small>（待確認 '+skPendN()+'）</small>':'')+'</b>'+(skillSpent()>0?'<button class="ghost sm sk-reset'+(skResetArm?' arm':'')+'" data-skill-reset>'+(skResetArm?'確定重置？再按一次':'重置技能點 '+skResetCost().toLocaleString()+' 金')+'</button>':'')+'</span></div><div class="sk-tiers">'+sk+'</div>'+(skPendN()?'<div class="sk-confirm"><span>這次要分配 <b>'+skPendN()+'</b> 點，按確認才會生效</span><button class="ghost" data-skill-cancel>取消</button><button class="cta" data-skill-ok>確認分配</button></div>':'')+detail+''+asnEditTabs()+'<h4>輔助毛球'+asnEditName()+' <small>'+EL.length+' / '+gemSlots()+'　'+(note?'<em>'+esc(note)+'</em>':'再點一次可卸下，轉職會增加欄位')+'</small></h4><div class="grid g4">'+gm+'</div>'
 return win('角色','技能連結',body,'<span class="keys">'+(typeof KEYS!=='undefined'?keyName(KEYS.atk)+' 普攻　'+keyName(KEYS.roll)+' 翻滾　'+keyName(KEYS.sk1)+'／'+keyName(KEYS.sk2)+'／'+keyName(KEYS.sk3)+' 施放技能欄　'+keyName(KEYS.map)+' 世界地圖':'Z 普攻　X 翻滾　V／Q／E 施放技能欄　M 世界地圖')+'</span>',CHAR_TABS)
}
function orbBtns(it,ref){
 let h=''
 if(it.r>=1&&it.r!==4&&orbs.chaos>0)h+='<button class=orb data-chaos="'+ref+'">重洗詞綴</button>'
 if(it.r>=1&&it.r!==4&&Object.keys(it.mods).length<5&&orbs.exalt>0)h+='<button class=orb data-exalt="'+ref+'">加詞綴</button>'
 return h
}
function byRef(r){return r[0]==='e'?gear[r.slice(1)]:bag[+r.slice(1)]}
function shopHTML(){
 let n=shopNpc&&shopNpc.role==='shop'?shopNpc:(maps[mapId].npcs||[]).find(v=>v.role==='shop')||{name:'商人',line:'歡迎光臨。'}
 let sup='<div class="grid g3"><div class="card"><div class=ih><img class=ic src="'+artURL('can',0)+'" alt=""><b>貓罐頭</b></div><small>回復 45% 生命，持有 '+potions+' 罐'+(touchUI?'':'，按 H 使用')+'</small><div class=acts><button class="pri" data-buy="1">1 罐　50</button><button class="pri" data-buy="10">10 罐　450</button></div></div>'
  +Object.entries(ORB).map(([k,o])=>'<div class="card"><b>'+o.n+'</b><small>'+o.d+'。持有 '+orbs[k]+' 顆，在背包的裝備上使用</small><div class=acts><button class="pri" data-orb="'+k+'">買 1 顆　'+(k==='chaos'?300:1200)+'</button></div></div>').join('')+'</div>'
 let up='<div class="grid g3">'+SLOTS.map(([s,nm])=>{let it=gear[s]
  if(!it)return '<div class="card empty"><small class=slot>'+nm+'</small><b>沒有裝備</b></div>'
  if(it.up>=UP_MAX)return '<div class="card r'+it.r+'">'+itemHTML(it)+'<small class=meta>已達 +'+UP_MAX+'</small></div>'
  return '<div class="card r'+it.r+'">'+itemHTML(it)+'<div class=acts><button class="pri" data-up="'+s+'">強化 +'+(it.up+1)+'　'+upCost(it)+' 金　'+UPCHANCE[it.up]+'%'+(it.up>=UP_SAFE?' ⚠會碎':'')+'</button></div></div>'}).join('')+'</div>'
 let body='<p class="quote">「'+n.line+'」'+(note?'　<em>'+note+'</em>':'')+'</p><h4>補給</h4>'+sup+'<h4>裝備強化 <small>等級越高成功率越低，+10 以下失敗只扣金幣；+11 起失敗會碎掉，精煉保護券可以保住</small></h4>'+up
 return win(n.name+'的小舖','金幣 <b>'+coins.toLocaleString()+'</b>',body,'<button class="ghost" data-sellall>賣掉背包裡的普通裝備</button>')
}
function talkHTML(){
 let [who,line]=talk.lines[talk.i]
 if(touchUI)for(let [a,b] of [['按 M 可以打開世界地圖','點上方的地圖按鈕可以打開世界地圖'],['按 M 打開世界地圖','點上方的地圖按鈕打開世界地圖'],['Z 是連續揮砍，空中按住 ↓ 再按 Z 可以往下砸。X 翻滾時不會受傷。','大貓掌是連續揮砍，空中按住 ▼ 再按大貓掌可以往下砸。旋轉箭頭是翻滾，翻滾時不會受傷。']])line=line.replace(a,b)
 return '<div class="talkbox"><div class="who">'+pawIc('#fff7ea')+who+'</div><p>'+line+'</p><div class="tf"><small>'+(talk.i+1)+' / '+talk.lines.length+'</small><button id="next" class="cta">'+(talk.i<talk.lines.length-1?'繼續 ▸':'出發 ▸')+'</button></div></div>'
}
function panelHTML(){return ({party:()=>mpHTML(),dg:dgHTML,dgEnd:dgEndHTML,rd:()=>rdHTML(),rdBless:()=>rdBlessHTML(),rdEnd:()=>rdEndHTML(),ex:()=>exHTML(),exEnd:()=>exEndHTML(),cash:cashHTML,settings:settingsHTML,union:unionHTML,gm:gmHTML,travel:travelHTML,job:jobHTML,tree:treeHTML,bag:bagHTML,skills:skillsHTML,shop:shopHTML,talk:talkHTML,rift:riftHTML,riftEnd:riftEndHTML})[panel]?.()||''}
function rpgClick(b){
 let d=b.dataset
 if(d.skbar!=null){let k=+d.skbar;skPickSlot=skPickSlot===k?null:k;display();return true}
 if(d.skillInspect!=null){let i=+d.skillInspect;if(Number.isInteger(i)&&skills[i]&&skillOK(i)){skillInspect=i;note='';if(skPickSlot!=null){skSlotSet(i,skPickSlot);note=skills[i][0]+' 放進 '+skKey(skPickSlot)+' 了';skPickSlot=null}}display();return true}
 if(d.skillReset!=null){skPend={};let c=skResetCost();if(!skillSpent()){display();return true}if(!skResetArm){skResetArm=true;note='重置後所有技能回到 Lv.1，點數全部退回，要花 '+c.toLocaleString()+' 金。';display();return true}skResetArm=false;if(coins<c){note='金幣不夠';sfx('fail')}else{coins-=c;let back=skillSpent();for(let i=0;i<gemLv.length;i++)gemLv[i]=1;psv={};note='技能已重置，退回 '+back+' 點';sfx('ok');save()}display();return true}
 if(d.skillUp!=null){let i=+d.skillUp;if(Number.isInteger(i)&&skills[i]&&skillOK(i)&&skLocked(i)){note='先把初心者技能點滿，才能升級'+SK_TIER[skTierOf(i)]+'技能';sfx('fail');display();return true}if(Number.isInteger(i)&&skills[i]&&skillOK(i)&&skFree()>0&&skLvP(i)<skillMax(i)){skPend[i]=(skPend[i]|0)+1;skillInspect=i;note='';sfx('pop')}display();return true}
 if(d.skillDown!=null){let i=+d.skillDown;if(skPend[i]>0){let k=skTierOf(i),later=Object.keys(skPend).some(j=>skPend[j]>0&&(j.startsWith('ps_')||skTierOf(+j)>0))
   if(k===0&&later&&skLvP(i)-1<skillMax(i)){note='後面的技能還有待確認的點數，要先把它們減回去';sfx('fail')}else{skPend[i]--;if(!skPend[i])delete skPend[i];skillInspect=i;note=''}}display();return true}
 if(d.psvUp!=null){let p=psvList().find(o=>o.id===d.psvUp);if(!p){display();return true}if(!skNovDoneP()){note='先把初心者技能點滿，才能點被動技能';sfx('fail');display();return true}let key='ps_'+p.id;if(skFree()>0&&(psv[p.id]|0)+(skPend[key]|0)<(p.max||PSV_MAX)){skPend[key]=(skPend[key]|0)+1;note='';sfx('pop')}display();return true}
 if(d.psvDown!=null){let key='ps_'+d.psvDown;if(skPend[key]>0){skPend[key]--;if(!skPend[key])delete skPend[key]}display();return true}
 if(d.skillCancel!=null){skPend={};note='已取消這次的分配';display();return true}
 if(d.skillOk!=null){let n=0;for(const j in skPend){if(j.startsWith('ps_')){let id=j.slice(3),add=Math.min(skPend[j]|0,psvMaxOf(id)-(psv[id]|0),skillPoints());if(add>0){psv[id]=(psv[id]|0)+add;n+=add}continue}let i=+j,add=Math.min(skPend[j]|0,skillMax(i)-gemLv[i],skillPoints());if(add>0){gemLv[i]+=add;n+=add}}skPend={};note=n?'已確認，分配了 '+n+' 點':'';if(n){sfx('ok');save()}display();return true}
 if(d.skslot!=null){skSlotSet(+d.sk,+d.skslot);display();return true}
 if(d.skillEquip!=null){let i=+d.skillEquip;if(Number.isInteger(i)&&skills[i]&&skillOK(i)){active=i;skillInspect=i;note='';try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{};save()}display();return true}
 if(d.bgmToggle!=null){bgmToggle();display();return true}
 if(d.volumeMute!=null){window.gameSoundToggle();return true}
 if(d.sfxMode&&['simple','comfort','full'].includes(d.sfxMode)){skillFxSave({mode:d.sfxMode,shake:d.sfxMode!=='simple',flash:d.sfxMode==='full'});display();return true}
 if(d.sfxShake!=null){skillFxSave({shake:!skillFxPrefs().shake});display();return true}
 if(d.sfxFlash!=null){skillFxSave({flash:!skillFxPrefs().flash});display();return true}
 if(d.sellMode!=null){
  if(sellMode){resetBatchSell();invTab=sellReturnTab}
  else{sellReturnTab=invTab;resetBatchSell();sellMode=true;invTab='gear'}
  invSel=null;note='';display();return true
 }
 if(d.sellPick!=null&&sellMode){let it=bag[+d.sellPick];if(it&&!Object.values(gear).includes(it)){if(sellChecked.has(it))sellChecked.delete(it);else sellChecked.add(it)}sellConfirm=false;display();return true}
 if(d.sellQuality!=null&&sellMode){
  const quality=Number(d.sellQuality)
  if(Number.isInteger(quality)&&RARITY[quality]){
   const items=bag.filter(it=>it.r===quality&&!Object.values(gear).includes(it))
   const all=items.length>0&&items.every(it=>sellChecked.has(it))
   for(const it of items)if(all)sellChecked.delete(it);else sellChecked.add(it)
   sellConfirm=false
  }
  display();return true
 }
 if(d.sellCheckall!=null&&sellMode){
  const eligible=bag.filter(it=>!Object.values(gear).includes(it));if(eligible.length&&eligible.every(it=>sellChecked.has(it)))sellChecked.clear();else{sellChecked.clear();for(let it of eligible)sellChecked.add(it)}
  sellConfirm=false;display();return true
 }
 if(d.sellBatch!=null&&sellMode){
  const list=sellList();if(!list.length){sellConfirm=false;display();return true}
  if(!sellConfirm){sellConfirm=true;display();return true}
  const selected=new Set(list),g=list.reduce((sum,it)=>sum+sellPrice(it),0)
  bag=bag.filter(it=>!selected.has(it));coins+=g;resetBatchSell();invTab=sellReturnTab;invSel=null
  note='已販售 '+list.length+' 件裝備，獲得 '+g.toLocaleString()+' 金幣';sfx('coin');save();display();return true
 }
 if(sellMode&&d.sel!=null)return true
 if(d.sel!=null){invSel=invSel===d.sel?null:d.sel;note='';sfx('ok');display();return true}
 if(d.itab){resetBatchSell();invTab=d.itab;invSel=null;bagPetConfirm=false;bagPetMessage='';if(invTab==='pet')bagPetSelected=cash.on.pet||bagPetSelected;display();return true}
 if(bagPetClick(b))return true
 if(d.fashion!=null){if(invTab==='fashion'&&!sellMode&&fashionToggle(d.fashion))sfx('ok');display();return true}
 if(d.lo!=null){resetBatchSell();loUse(+d.lo);invSel=null;display();return true}
 if(d.los!=null){loSave(+d.los);display();return true}
 if(d.para){let k=d.para,cap=PARA[k][3];if(pFree()>0&&(!cap||ppts[k]<cap)){ppts[k]++;hp=Math.min(hp,maxHP());sfx('ok');save()}display();return true}
 if(d.put!=null){stashPut(+d.put);display();return true}
 if(d.take!=null){stashTake(+d.take);display();return true}
 if(d.usepot!=null){openPanel('');press('H');return true}
 if(b.id==='next'){talk.i++;if(talk.i>=talk.lines.length){talk=null;openPanel('')}else display();return true}
 if(talClick(b))return true
 if(d.chaos){let it=byRef(d.chaos);if(it&&orbs.chaos>0&&it.r>=1&&it.r!==4){orbs.chaos--;rollMods(it);hp=Math.min(hp,maxHP());note='混沌毛線球：'+esc(it.name)+' 詞綴已重洗';sfx('drop',it.r);save()}display();return true}
 if(d.exalt){let it=byRef(d.exalt);if(it&&orbs.exalt>0&&it.r>=1&&it.r!==4){let have=Object.keys(it.mods),pool=AFFIX.filter(a=>!have.includes(a[0]))
   if(have.length<5&&pool.length){orbs.exalt--;if(it.r===1)it.r=2;let [k,,lo,hi]=pool[Math.floor(Math.random()*pool.length)];it.mods[k]=rollAffix(it,k,lo,hi);note='金色鈴鐺：'+esc(it.name)+' 多了一條詞綴';sfx('drop',3);save()}}
  display();return true}
 if(d.orb){let k=d.orb,c=k==='chaos'?300:1200;if(coins<c){note='金幣不夠';sfx('fail')}else{coins-=c;orbs[k]++;note='買了 1 顆'+ORB[k].n;sfx('coin')}save();display();return true}
 if(d.equip!=null){let i=+d.equip,it=bag[i];if(it){invSel=null;let old=gear[it.slot];gear[it.slot]=it;bag.splice(i,1);if(old)bag.push(old);hp=Math.min(hp,maxHP());sfx('ok');save()}display();return true}
 if(d.cosoff!=null){if(typeof cash!=='undefined'&&cash.on){if(d.cosoff==='*'){for(const k in cash.on)if(k!=='pet')delete cash.on[k]}else if(d.cosoff!=='pet')delete cash.on[d.cosoff];sfx('ok');save()}display();return true}
 if(d.unequip){if(bag.length>=BAG_MAX)note='背包已滿';else{bag.push(gear[d.unequip]);gear[d.unequip]=null;invSel=null;hp=Math.min(hp,maxHP());save()}display();return true}
 if(d.sell!=null){let i=+d.sell,it=bag[i];if(it){invSel=null;coins+=sellPrice(it);bag.splice(i,1);sfx('coin');save()}display();return true}
 if(d.sellall!=null){invSel=null;let g=0;bag=bag.filter(it=>{if(it.r===0){g+=sellPrice(it);return false}return true});coins+=g;note=g?'賣出得到 '+g+' 金幣':'沒有普通裝備可以賣';if(g)sfx('coin');save();display();return true}
 if(d.buy){let n=+d.buy,c=n===10?450:50;if(coins<c){note='金幣不夠';sfx('fail')}else{coins-=c;potions+=n;note='買了 '+n+' 罐貓罐頭';sfx('coin')}save();display();return true}
 if(d.up){let it=gear[d.up];if(!it||it.up>=UP_MAX)return true;let c=upCost(it),risky=it.up>=UP_SAFE,prot=risky&&typeof cash!=='undefined'&&cash.items&&cash.items.protect>0
  if(coins<c){note='金幣不夠';sfx('fail')}
  else if(risky&&!prot&&upArm!==d.up){upArm=d.up;note='⚠ +'+(it.up+1)+' 失敗會讓「'+esc(it.name)+'」碎掉消失！沒有精煉保護券。確定要精煉就再按一次。';sfx('fail')}
  else{upArm=null;coins-=c;if(Math.random()*100<UPCHANCE[it.up]){it.up++;note='精煉成功！'+esc(it.name)+' +'+it.up;sfx('ok')}
   else if(!risky){note='精煉失敗……金幣已經用掉了';sfx('fail')}
   else if(prot){cash.items.protect--;note='精煉失敗，但精煉保護券保住了裝備（剩 '+cash.items.protect+' 張）';sfx('fail')}
   else{gear[d.up]=null;note='精煉失敗……「'+esc(it.name)+'」碎掉了';sfx('fail');try{flash&&flash('#ff4a4a',.3)}catch{}}}
  hp=Math.min(hp,maxHP());save();display();return true}
 return false
}

// ---------- 畫面上的 NPC、掉落物、任務欄 ----------
function drawNPC(t){
 for(let n of maps[mapId].npcs||[]){
  let X=n.x,Y=688,isJob=n.role==='job',want=isJob&&nextJobs().some(k=>k===n.job||JOBS[k].from===n.job&&job===n.job)&&canAdvance()
  if(!R3){oval(X,Y,30,5,'#2e1c2c44');drawNPCBody(n,X,t)}
  ttl(n.name,X,Y-140*(n.sc||1)-(isJob?14:0),17,isJob?'#ffe27a':'#fff7ea','center')
  if(Math.abs(x-X)<80&&Math.abs(y-Y)<40)txt((touchUI?'▲ ':'↑  ')+(isJob?'轉職':n.role==='talk'?'說話':'商店'),X,Y-(isJob?182:168),21,'#ffe376','center',dark,4)
  else if(want)txt('!',X,Y-188+sin(t*5)*5,40,'#ffe14d','center','#7a4a10',6)
 }
}
const dimg={};function dropImg(it){let k=it.slot+setOf(it)+wkNow();if(!dimg[k]){dimg[k]=new Image;dimg[k].src=Cat.icon(it.slot,setOf(it),wkNow())||'data:,'}return dimg[k]}
function drawDrops(t){
 for(let o of drops){
  if(o.cur){let O=ORB[o.cur],a=o.x,b=o.y-4,h=b-30+sin(t*4+a)*5
   glow(a,h,46,O.c+'aa');if(o.cur==='chaos')yarnBall(a,h,15,O.c);else{oval(a,h,14,14,O.c,0,'#8a5a14',2.6);box(a-15,h-2,30,4,2,'#fff0b0','#8a5a14',1.6);oval(a,h+7,2.4,2.4,'#6b4426')}
   ctx.font='900 15px "Noto Sans CJK TC",sans-serif';let w=ctx.measureText(O.n).width+22
   box(a-w/2,b+8,w,24,10,'#141b28dd',O.c,1.5);txt(O.n,a,b+20,15,O.c,'center',dark,0);continue}
  let c=o.it.anc?'#ffd23a':RARITY[o.it.r].c,a=o.x,b=o.y-4
  if(o.it.anc||o.it.r>=4){ctx.save();ctx.globalCompositeOperation='lighter';box(a-22,b-520,44,520,0,grad(b-520,520,c+'00',c+'99'));box(a-7,b-520,14,520,0,grad(b-520,520,'#ffffff00','#ffffffcc'));ctx.restore()}
  else if(o.it.r>=1)box(a-6,b-190,12,190,0,grad(b-190,190,c+'00',c+'aa'))
  glow(a,b-26,o.it.r>=2?78:42,c+'99')
  let im=dropImg(o.it);if(im.complete&&im.naturalWidth)ctx.drawImage(im,a-32,b-66+sin(t*4+a)*5,64,64)
  ctx.font='900 15px "Noto Sans CJK TC",sans-serif'
  let w=ctx.measureText(o.it.name).width+22
  box(a-w/2,b+8,w,24,10,'#141b28dd',c,1.5);txt(o.it.name,a,b+20,15,c,'center',dark,0)
 }
}

// ---------- 高處寶箱：近戰打 3 下打開，必掉魔法以上裝備，60 秒後重生 ----------
function hitChests(){
 for(let c of chests){
  if(c.wait>clock||(c.x-x)*dir>(isShooter()?520:220)||(c.x-x)*dir<-30||Math.abs(c.y-y)>80)continue
  c.hp--;c.shook=clock+.2;sfx('hit');shake=Math.max(shake,4)
  if(c.hp>0)continue
  c.wait=clock+120;c.hp=3
  let it=Math.random()<.3?makeItem((maps[mapId].lv||[1,3])[1],1,.05):null
  if(it)drops.push({x:c.x,y:c.y,t:clock,it});else drops.push({x:c.x,y:c.y,t:clock,cur:Math.random()<.2?'exalt':'chaos'})
  loot.push({x:c.x+50,y:c.y,t:clock,coin:40+12*(maps[mapId].lv||[1,3])[1]})
  sfx('drop',it?it.r:1);damage.push({x:c.x,y:c.y-100,n:'寶箱！',t:clock,c:'#ffd84a'})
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


// 手機直式：裝備詳細資料改成貼在視窗底部（在視窗裡面，不會被切掉），背包下面多留同樣高的空間，最下面一排也滑得到
function detwDock(){if(!document.body.classList.contains('vport'))return;let d=document.querySelector('.wb .detw'),w=d&&d.closest('.win'),wb=w&&w.querySelector('.wb')
 document.querySelectorAll('.win .wb').forEach(b=>{if(!b.querySelector('.detw')&&!(b.parentElement&&b.parentElement.querySelector(':scope>.detw')))b.style.paddingBottom=''})
 if(!d||!w||!wb)return;let top=wb.scrollTop;w.appendChild(d);let id=d.querySelector('.idet');if(id)id.style.maxHeight=Math.round(w.clientHeight*.46)+'px'
 wb.style.setProperty('padding-bottom',(d.offsetHeight+14)+'px','important');wb.scrollTop=top;detwCover()}
// iPhone Safari：可捲動區裡的 3D 預覽會畫在最上層，被詳細資料蓋住的時候先藏起來
function detwCover(){let d=document.querySelector('.win>.detw');for(const c of document.querySelectorAll('.wb .pt3d,.wb .ptm')){let hide=false;if(d){let a=c.getBoundingClientRect(),b=d.getBoundingClientRect();hide=a.bottom>b.top+4&&a.top<b.bottom}c.style.visibility=hide?'hidden':''}}
addEventListener('scroll',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('wb'))try{detwCover()}catch{}},true)
