// 職業轉職：初心者 → 一轉 Lv.10（9 職）→ 二轉 Lv.40（22 支線）→ 三轉 Lv.70 → 四轉 Lv.100
// 主動技能與輔助毛球依職業路線解鎖；輔助毛球欄位 1 → 2 → 3 → 4 → 5。
// skills / gems 是 game.js 技能表（14 以後在 skills2.js）與毛球表的編號。
const J_=(n,tier,lv,from,skills,gems,slots,bonus,d,top,trim,weapon)=>({n,tier,lv,from,skills,gems,slots,bonus,d,style:{top,trim,pants:'#3a2a34',cape:top,weapon}})
const JOBS={
 novice:J_('初心者',0,1,null,[0,14],[6],1,{},'冒險的起點，什麼都能學一點','#7fb2e0','#f3e9cf','dagger'),
 warrior:J_('劍士',1,10,'novice',[5,15,16],[4],2,{hp:60,atk:15},'生命 +60、近戰傷害 +15%','#b8483a','#e8c060','sword'),
 mage:J_('法師',1,10,'novice',[1,2,17,18],[5],2,{spell:15,cast:8},'技能傷害 +15%、施法速度 +8%','#4a5ab8','#d8c8ff','staff'),
 archer:J_('弓箭手',1,10,'novice',[4,19,20],[1],2,{crit:5,spd:5},'暴擊率 +5%、移動速度 +5%','#4a8a4a','#f0e0a0','bow'),
 thief:J_('盜賊',1,10,'novice',[6,21,22],[9],2,{crit:4,leech:1,spd:4},'暴擊率 +4%、吸血 +1%、移速 +4%','#3a3a4a','#c0a0ff','claw'),
 berserker:J_('狂戰士',2,40,'warrior',[7,23],[8,6],3,{atk:20,leech:1},'近戰傷害 +20%、吸血 +1%','#8a2a2a','#ffb050','sword'),
 paladin:J_('聖騎士',2,40,'warrior',[10,24],[9],3,{hp:120,aoe:10},'生命 +120、技能範圍 +10%','#d8d8e8','#e8c060','sword'),
 pyro:J_('火毒法師',2,40,'mage',[9,25],[8,4],3,{spell:20,aoe:10},'技能傷害 +20%、範圍 +10%','#b84a2a','#ffd070','staff'),
 cryo:J_('冰雷法師',2,40,'mage',[8,26],[7,3],3,{spell:15,cast:10},'技能傷害 +15%、施法速度 +10%','#3a7ab8','#bff0ff','staff'),
 hunter:J_('獵人',2,40,'archer',[3,27],[0,2],3,{crit:6,spell:10},'暴擊率 +6%、技能傷害 +10%','#5a7a3a','#ffe0a0','bow'),
 ranger:J_('遊俠',2,40,'archer',[11,28],[2,0],3,{aoe:15,spd:6},'技能範圍 +15%、移速 +6%','#3a6a6a','#c0ffe0','bow'),
 assassin:J_('刺客',2,40,'thief',[12,29,140],[0,6],3,{crit:8,atk:10},'暴擊率 +8%、近戰傷害 +10%','#2a2a3a','#ff6a8a','claw'),
 shadow:J_('暗影舞者',2,40,'thief',[13,30],[2,8],3,{spd:10,crit:5},'移動速度 +10%、暴擊率 +5%','#3a2a5a','#c8a4ff','claw'),
 lionheart:J_('獅心貓將',3,70,'berserker',[31,32],[11,12],4,{atk:30,hp:250,leech:1},'近戰傷害 +30%、生命 +250、吸血 +1%','#a8401a','#ffd060','sword'),
 guardian:J_('守護聖貓',3,70,'paladin',[33,34],[12,10],4,{hp:400,aoe:15,spell:15},'生命 +400、範圍 +15%、技能傷害 +15%','#f0f0f8','#ffd060','sword'),
 lava:J_('熔岩貓術士',3,70,'pyro',[35,36],[11,10],4,{spell:30,aoe:15},'技能傷害 +30%、範圍 +15%','#c8301a','#ffb030','staff'),
 aurora:J_('極光貓賢者',3,70,'cryo',[37,38],[13,10],4,{spell:25,cast:15},'技能傷害 +25%、施法速度 +15%','#4a8ad8','#c8f0ff','staff'),
 forest:J_('森羅貓獵手',3,70,'hunter',[39,40],[11,13],4,{crit:8,spell:20},'暴擊率 +8%、技能傷害 +20%','#3a6a2a','#e8d070','bow'),
 gale:J_('疾風貓遊俠',3,70,'ranger',[41,42],[13,10],4,{aoe:20,spd:8,spell:15},'範圍 +20%、移速 +8%、技能傷害 +15%','#2a8a7a','#d0fff0','bow'),
 moonfang:J_('月影貓刺客',3,70,'assassin',[43,44],[12,11],4,{crit:10,atk:20},'暴擊率 +10%、近戰傷害 +20%','#2a2440','#ff5a7a','claw'),
 phantom:J_('幻影貓舞者',3,70,'shadow',[45,46],[13,12],4,{spd:12,crit:8,spell:15},'移速 +12%、暴擊率 +8%、技能傷害 +15%','#4a2a7a','#d8b8ff','claw'),
 beastking:J_('萬獸貓王',4,100,'lionheart',[47,141,142],[10,13],5,{atk:40,hp:500,leech:2},'近戰傷害 +40%、生命 +500、吸血 +2%','#c8501a','#ffe070','sword'),
 skyknight:J_('天堂貓騎士',4,100,'guardian',[48,143,144],[11,13],5,{hp:800,spell:25,aoe:20},'生命 +800、技能傷害 +25%、範圍 +20%','#ffffff','#ffd84a','sword'),
 inferno:J_('炎獄魔導貓',4,100,'lava',[49,145,146],[12,13],5,{spell:45,aoe:20},'技能傷害 +45%、範圍 +20%','#8a1a1a','#ff8a2a','staff'),
 astral:J_('星界大魔導貓',4,100,'aurora',[50,147,148],[11,12],5,{spell:40,cast:20},'技能傷害 +40%、施法速度 +20%','#2a3a8a','#a8e8ff','staff'),
 starshot:J_('神射貓王',4,100,'forest',[51,149,150],[10,12],5,{crit:12,spell:35},'暴擊率 +12%、技能傷害 +35%','#5a7a2a','#ffe8a0','bow'),
 skyrider:J_('天穹風行貓',4,100,'gale',[52,151,152],[11,12],5,{aoe:30,spd:10,spell:25},'範圍 +30%、移速 +10%、技能傷害 +25%','#3aa8c8','#f0ffff','bow'),
 nightking:J_('冥夜貓皇',4,100,'moonfang',[53,153,154],[10,13],5,{crit:14,atk:35},'暴擊率 +14%、近戰傷害 +35%','#1a1428','#ff3a5a','claw'),
 voidcat:J_('虛空魅影貓',4,100,'phantom',[54,155,156],[10,11],5,{spd:15,crit:10,spell:30},'移速 +15%、暴擊率 +10%、技能傷害 +30%','#2a1050','#b88aff','claw'),
 // ---- 新一轉：海盜、牧師、忍者、召喚師、死靈法師 ----
 pirate:J_('海盜',1,10,'novice',[55,56,57],[1],2,{crit:4,atk:10},'暴擊率 +4%、近戰傷害 +10%','#2a3a6a','#d83a3a','bow'),
 priest:J_('牧師',1,10,'novice',[68,69,70],[5],2,{hp:50,spell:10},'生命 +50、技能傷害 +10%','#ffffff','#e8b040','staff'),
 ninja:J_('忍者',1,10,'novice',[81,82,83],[9],2,{crit:5,spd:6},'暴擊率 +5%、移動速度 +6%','#2a2a3a','#d83a4a','claw'),
 summoner:J_('召喚師',1,10,'novice',[94,95,96],[5],2,{spell:12,aoe:5},'技能傷害 +12%、範圍 +5%','#3a7a5a','#a8fff0','staff'),
 necro:J_('死靈法師',1,10,'novice',[107,108,109],[4],2,{spell:12,leech:1},'技能傷害 +12%、吸血 +1%','#3a2a4a','#2ac85a','staff'),
 gunner:J_('槍手',2,40,'pirate',[58,59],[0,2],3,{crit:6,spell:12},'暴擊率 +6%、技能傷害 +12%','#2a3a6a','#ffd27a','bow'),
 brawler:J_('拳霸',2,40,'pirate',[60,61],[8,6],3,{atk:20,hp:100},'近戰傷害 +20%、生命 +100','#8a3a2a','#ffb03a','sword'),
 cleric:J_('祭司',2,40,'priest',[71,72],[9,4],3,{hp:150,spell:12},'生命 +150、技能傷害 +12%','#ffffff','#ffe27a','staff'),
 inquisitor:J_('審判官',2,40,'priest',[73,74],[7,3],3,{spell:18,crit:4},'技能傷害 +18%、暴擊率 +4%','#f0e8d8','#ffd84a','staff'),
 shinobi:J_('影忍',2,40,'ninja',[84,85],[2,8],3,{spd:8,spell:12},'移速 +8%、技能傷害 +12%','#2a2440','#9a8ac8','claw'),
 bladenin:J_('刃忍',2,40,'ninja',[86,87],[0,6],3,{crit:7,atk:12},'暴擊率 +7%、近戰傷害 +12%','#2a2a3a','#ff6a8a','claw'),
 tamer:J_('靈獸使',2,40,'summoner',[97,98],[2,0],3,{spell:15,hp:80},'技能傷害 +15%、生命 +80','#3a7a5a','#8affd8','staff'),
 elementer:J_('元素使',2,40,'summoner',[99,100],[8,4],3,{spell:18,aoe:10},'技能傷害 +18%、範圍 +10%','#5a4a8a','#ffb0ff','staff'),
 bonemage:J_('骸骨術士',2,40,'necro',[110,111],[7,3],3,{spell:15,hp:80},'技能傷害 +15%、生命 +80','#3a3a3a','#e8f0e0','staff'),
 hexer:J_('詛咒師',2,40,'necro',[112,113],[8,4],3,{spell:18,leech:1},'技能傷害 +18%、吸血 +1%','#3a1a4a','#9a3aff','staff'),
 captain:J_('船長',3,70,'gunner',[62,63],[11,13],4,{crit:8,spell:22},'暴擊率 +8%、技能傷害 +22%','#1a2a5a','#ffd27a','bow'),
 ironfist:J_('鐵拳貓',3,70,'brawler',[64,65],[11,12],4,{atk:30,hp:250},'近戰傷害 +30%、生命 +250','#a8401a','#ffe04a','sword'),
 bishop:J_('大主教貓',3,70,'cleric',[75,76],[12,13],4,{hp:350,spell:22},'生命 +350、技能傷害 +22%','#ffffff','#ffd84a','staff'),
 justicar:J_('光明審判貓',3,70,'inquisitor',[77,78],[11,12],4,{spell:28,crit:6},'技能傷害 +28%、暴擊率 +6%','#fff4dc','#ffb83a','staff'),
 jonin:J_('月影上忍',3,70,'shinobi',[88,89],[13,12],4,{spd:10,spell:22},'移速 +10%、技能傷害 +22%','#24203a','#c8a4ff','claw'),
 fuma:J_('風魔貓忍',3,70,'bladenin',[90,91],[11,13],4,{crit:10,atk:20},'暴擊率 +10%、近戰傷害 +20%','#1a2a3a','#c8e8ff','claw'),
 beastlord:J_('萬獸召喚貓',3,70,'tamer',[101,102],[13,10],4,{spell:25,hp:200},'技能傷害 +25%、生命 +200','#2a6a4a','#8affd8','staff'),
 elemlord:J_('元素領主貓',3,70,'elementer',[103,104],[11,10],4,{spell:28,aoe:15},'技能傷害 +28%、範圍 +15%','#4a3a8a','#ffb0ff','staff'),
 legion:J_('亡靈軍團長',3,70,'bonemage',[114,115],[13,10],4,{spell:25,hp:200},'技能傷害 +25%、生命 +200','#2a2a2a','#2ac85a','staff'),
 cursewitch:J_('咒怨貓巫',3,70,'hexer',[116,117],[12,10],4,{spell:28,leech:1},'技能傷害 +28%、吸血 +1%','#2a1040','#7aff9a','staff'),
 seaking:J_('七海貓王',4,100,'captain',[66,157,158],[10,12],5,{crit:12,spell:35},'暴擊率 +12%、技能傷害 +35%','#1a2a6a','#ffd84a','bow'),
 fistking:J_('拳皇貓',4,100,'ironfist',[67,159,160],[10,13],5,{atk:40,hp:500,leech:2},'近戰傷害 +40%、生命 +500、吸血 +2%','#c8501a','#ffe04a','sword'),
 holygod:J_('聖光貓神',4,100,'bishop',[79,161,162],[11,13],5,{hp:700,spell:35},'生命 +700、技能傷害 +35%','#ffffff','#ffe27a','staff'),
 smite:J_('天罰貓聖',4,100,'justicar',[80,163,164],[10,12],5,{spell:42,crit:8},'技能傷害 +42%、暴擊率 +8%','#fff8e8','#ffb02a','staff'),
 shadowlord:J_('影貓之主',4,100,'jonin',[92,165,166],[10,13],5,{spd:14,spell:35},'移速 +14%、技能傷害 +35%','#1a1428','#9a7aff','claw'),
 asura:J_('修羅貓忍',4,100,'fuma',[93,167,168],[10,11],5,{crit:14,atk:35},'暴擊率 +14%、近戰傷害 +35%','#1a0c14','#ff3a5a','claw'),
 spiritking:J_('靈獸貓王',4,100,'beastlord',[105,169,170],[13,10],5,{spell:38,hp:400},'技能傷害 +38%、生命 +400','#1a5a3a','#8affd8','staff'),
 elemgod:J_('元素貓神',4,100,'elemlord',[106,171,172],[11,12],5,{spell:45,aoe:20},'技能傷害 +45%、範圍 +20%','#3a2a8a','#ffb0ff','staff'),
 hades:J_('冥王貓',4,100,'legion',[118,173,174],[13,10],5,{spell:40,hp:400},'技能傷害 +40%、生命 +400','#141414','#2ac85a','staff'),
 calamity:J_('災厄貓后',4,100,'cursewitch',[119,175,176],[12,13],5,{spell:45,leech:2},'技能傷害 +45%、吸血 +2%','#1a0830','#9a3aff','staff'),
 // ---- 原本四職業的第 3 條支線 ----
 dragoon:J_('龍騎士',2,40,'warrior',[120,121],[8,4],3,{atk:18,crit:4},'近戰傷害 +18%、暴擊率 +4%','#3a4a8a','#ff8a3a','sword'),
 dragonknight:J_('天龍貓騎',3,70,'dragoon',[122,123],[11,12],4,{atk:28,crit:6,hp:200},'近戰傷害 +28%、暴擊率 +6%、生命 +200','#2a3a7a','#ffb03a','sword'),
 dragonemp:J_('龍神貓皇',4,100,'dragonknight',[124,177,178],[10,12],5,{atk:40,crit:10,hp:400},'近戰傷害 +40%、暴擊率 +10%、生命 +400','#1a2a6a','#ffd84a','sword'),
 chrono:J_('時空術士',2,40,'mage',[125,126],[7,3],3,{spell:15,cast:10},'技能傷害 +15%、施法速度 +10%','#4a3a8a','#a8e8ff','staff'),
 timesage:J_('時之貓賢',3,70,'chrono',[127,128],[13,10],4,{spell:25,cast:15},'技能傷害 +25%、施法速度 +15%','#3a2a7a','#ffe27a','staff'),
 eternal:J_('永恆貓神',4,100,'timesage',[129,179,180],[11,12],5,{spell:40,cast:20},'技能傷害 +40%、施法速度 +20%','#2a1a6a','#a8e8ff','staff'),
 engineer:J_('機關射手',2,40,'archer',[130,131],[0,2],3,{crit:5,spell:12,aoe:5},'暴擊率 +5%、技能傷害 +12%、範圍 +5%','#6a4a2a','#ffb03a','bow'),
 gearsmith:J_('齒輪貓匠',3,70,'engineer',[132,133],[13,11],4,{crit:8,spell:20},'暴擊率 +8%、技能傷害 +20%','#5a3a1a','#ffc83a','bow'),
 mechking:J_('機神貓王',4,100,'gearsmith',[134,181,182],[10,13],5,{crit:12,spell:35},'暴擊率 +12%、技能傷害 +35%','#4a2a1a','#ffd84a','bow'),
 blademaster:J_('雙刀俠客',2,40,'thief',[135,136],[0,6],3,{atk:15,crit:6},'近戰傷害 +15%、暴擊率 +6%','#3a2424','#ff5a3a','claw'),
 bladedancer:J_('刀舞貓客',3,70,'blademaster',[137,138],[12,11],4,{atk:22,crit:9},'近戰傷害 +22%、暴擊率 +9%','#3a1a1a','#ff6a4a','claw'),
 swordsaint:J_('劍聖貓',4,100,'bladedancer',[139,183,184],[10,12],5,{atk:35,crit:14},'近戰傷害 +35%、暴擊率 +14%','#2a1010','#ff8a6a','claw')}
// 一轉的貓品種
const BREED={warrior:'橘貓',mage:'布偶貓',archer:'三花貓',thief:'乳牛貓',pirate:'虎斑貓',priest:'波斯貓',ninja:'暹羅貓',summoner:'緬因貓',necro:'黑貓'}
const BASEN={warrior:'劍士',mage:'法師',archer:'弓箭手',thief:'盜賊',pirate:'海盜',priest:'牧師',ninja:'忍者',summoner:'召喚師',necro:'死靈法師'}
let job='novice',jobSure=''
function jobPath(j=job){let p=[];while(j){p.unshift(j);j=JOBS[j].from}return p}
const skillOK=i=>jobPath().some(j=>JOBS[j].skills.includes(i))
const gemOK=i=>jobPath().some(j=>JOBS[j].gems.includes(i))
// 輔助毛球欄位：一轉 1 格、二轉 2 格、三轉 3 格、四轉 4 格（能選的毛球永遠比欄位多）
const gemSlotsOf=j=>Math.max(1,Math.min(4,JOBS[j].tier|0))
const gemSlots=()=>gemSlotsOf(job)
const jstat=k=>jobPath().reduce((s,j)=>s+(JOBS[j].bonus[k]||0),0)
const nextJobs=()=>Object.keys(JOBS).filter(k=>JOBS[k].from===job)
const canAdvance=()=>nextJobs().some(k=>level>=JOBS[k].lv)
const unlockBy=(list,i)=>Object.values(JOBS).find(J=>J[list].includes(i))
// 確保技能與毛球都屬於目前職業路線
function fixLoadout(){
 if(!skillOK(active))active=JOBS[job].skills[0]
 links=links.filter(gemOK).slice(0,gemSlots())
}
// 轉職面板綁定實際對話的教官；角色頁只供瀏覽，不會沿用上次的教官。
let jobTeacher=null,jobTeacherPending=null
function openJobTeacher(n){
 if(!n||n.role!=='job'||JOBS[n.job]?.tier!==1)return
 jobTeacherPending={base:n.job,name:n.name}
 try{openPanel('job')}finally{jobTeacherPending=null}
}
function jobPanelOpening(name){
 jobTeacher=name==='job'?jobTeacherPending:null;jobSure=''
 if(jobTeacher)jobView=jobTeacher.base
}
function jobCanAdvance(k){
 let J=JOBS[k],base=J&&jobPath(k)[1]
 return !!(J&&jobTeacher&&base===jobTeacher.base&&J.from===job&&level>=J.lv&&mapId===TOWN_OF[base])
}
function advance(k){
 let J=JOBS[k];if(!jobCanAdvance(k))return
 let back=refundJobActiveSkills()
 job=k;let reward=grantJobSkillRewards();active=J.skills[0];fixLoadout();renameAll();hp=maxHP()
 if(reward||back){note=SK_TIER[J.tier]+'：技能點獎勵 +'+reward+'，退回 '+back+' 點主動技能點';damage.push({x,y:y-205,n:note,t:clock,c:"#ffe27a"})}
 sfx('level');flash('#fff3b0',.5);shake=10;burst(x,y-60,60,'#ffe27a',480,1,7,100);rings.push({x,y:y-60,t:clock,r:220,c:'#ffe27a'})
 damage.push({x,y:y-170,n:(J.tier===1?'變成'+BREED[k]+J.n+'了！':['','','二轉','三轉','四轉'][J.tier]+'成功：'+J.n),t:clock,c:'#ffe27a'})
 try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{}
 save();openPanel('')
}
function jobCard(k){
 let J=JOBS[k],path=jobPath(),on=path.includes(k),cur=k===job,avail=J.from===job,base=jobPath(k)[1],town=TOWN_OF[base],ready=jobCanAdvance(k),need=avail&&level>=J.lv&&!ready
 let unl=J.skills.map(i=>'<span class="job-unlock-skill" style="--c:'+skills[i][2]+'"><img src="'+artURL('s',i)+'" alt="">'+skills[i][0]+'</span>').join('')+J.gems.map(i=>'<span class="job-unlock-gem" style="--c:'+gems[i][2]+'"><img src="'+artURL('g',i)+'" alt="">'+gems[i][0]+'</span>').join('')
 let btn=cur?'<b class=cur>目前職業</b>':ready?'<button class="cta" data-job="'+k+'">'+(jobSure===k?'確定轉職？再按一次':'轉職')+'</button>':need?'<small class=lock>請找'+JOBS[base].n+'轉職教官</small>':avail?'<small class=lock>Lv.'+J.lv+' 可轉職</small>':on?'<b class=done>已完成</b>':''
 return '<div class="jcard t'+J.tier+(on?' on':'')+(cur?' cur':'')+(ready?' ready':'')+'" style="--jc:'+J.style.top+'"><div class=jh><b>'+J.n+'</b><small>'+(J.tier?J.tier+' 轉・Lv.'+J.lv:'起點')+'</small></div><small class=jd>'+J.d+'</small><div class=unl>'+unl+'</div><small class=slots>輔助欄位 '+gemSlotsOf(k)+'</small>'+btn+'</div>'
}
let jobView=null
function jobHTML(){
 let b=jobTeacher?.base||jobView||jobPath()[1]||'warrior',T1=nextJobsOf('novice')
 let tabs=jobTeacher?'':'<div class="jtabs">'+T1.map(k=>'<button data-jview="'+k+'" class="'+(k===b?'on':'')+'">'+JOBS[k].n+'<small>'+BREED[k]+'</small></button>').join('')+'</div>'
 const col=k=>{let c=[],j=k;while(j){c.push(jobCard(j));j=nextJobsOf(j)[0]}return '<div class="jcol">'+c.join('<i class=jarr>▼</i>')+'</div>'}
 let hint=jobTeacher?'<div class="statline"><b>'+esc(jobTeacher.name)+' · '+JOBS[b].n+'系轉職</b><span>'+(job!=='novice'&&jobPath()[1]!==b?'你目前屬於'+JOBS[jobPath()[1]].n+'系，請找該系教官。':'僅能轉職為此教官所屬職業，選擇符合等級的下一階分支。')+'</span></div>':''
 let body=hint+'<div class="jtree2">'+jobCard('novice')+tabs+'<div class="jtop">'+jobCard(b)+'</div><div class="jcols'+(nextJobsOf(b).length>2?' c3':'')+'">'+nextJobsOf(b).map(col).join('')+'</div></div>'
 return win('角色','職業　目前 <b>'+JOBS[job].n+'</b>'+(canAdvance()?'　<em>可以轉職了！</em>':''),body,'<span class="keys">一轉 Lv.10・二轉 Lv.40・三轉 Lv.70・四轉 Lv.100。每次轉職免費退還非初心者主動技能點；二轉 +1、三轉 +5、四轉 +15 點。'+(typeof HUB_ON!=='undefined'&&HUB_ON?'九位貓師父都在霓虹貓街，請與對應的教官對話轉職。</span>':'貓師父在：鋼岩要塞（劍士）・星語之森（法師、牧師、召喚師、死靈法師）・風語原（弓箭手、海盜）・霓影巷（盜賊、忍者）</span>'),CHAR_TABS)
}
const nextJobsOf=p=>Object.keys(JOBS).filter(k=>JOBS[k].from===p)
function jobClick(b){
 if(b.dataset.jview){if(!jobTeacher&&JOBS[b.dataset.jview]?.tier===1){jobView=b.dataset.jview;jobSure='';display()}return true}
 let k=b.dataset.job;if(!k)return false;if(!jobCanAdvance(k)){jobSure='';return true}
 if(jobSure===k){jobSure='';advance(k)}else{jobSure=k;display()}
 return true
}

// 戰鬥節奏：主程式、技能資訊與 3D 場景共用同一套公式。
const CombatTempo=(()=>{
 const rates=Object.freeze({novice:1.8,warrior:1.5,mage:1.2,archer:2.2,thief:2.8,pirate:1.8,priest:1.3,ninja:3,summoner:1.2,necro:1})
 const cap=(v,m)=>Math.max(0,Math.min(m,Number(v)||0))
 const rate=j=>rates[jobPath(JOBS[j]?j:'novice')[1]||'novice']
 const tierOf=i=>Object.values(JOBS).find(j=>j.skills.includes(i))?.tier||0
 const normal=(i,base,speed)=>{base=Number.isFinite(base)&&base>0?base:rates.novice;let gap=[.85,.85,.95,1.35][i%4]/(base*(1+cap(speed,1))),len=Math.min(.76,gap/.78);return {gap,len,at:len*.36,free:Math.min(gap,len*.78),mul:(1/(.4*.62))/base}}
 const modes={
  heavy:['aimed','draw','fury','dragon','cannonade','verdict','swordfall','slam','leap'],
  quick:['blink','backstab','execute','charge','gun','scatter','volley','double'],
  guard:['guard','counter','heal','sanctuary','blessing'],
  mobility:['blink','charge','leap','backstab','execute','recall','rewind','mirror'],
  pet:['summon','command','detonate'],
  area:['mark','bloodstorm','quake','roar','slam','meteor','frostzone','trap','fireline','judgment','icewall','barrage','shadowline','fury','inferno','shatter','cannonade','sanctuary','verdict','smoke','bind','elements','plague','dragon','timezone','singularity','swordfall','bomb']
 }
 const skill=(s,mode,pw={},bless=0)=>{
  let tier=Number.isInteger(s.i)?tierOf(s.i):s.tier||0
  let guard=modes.guard.includes(mode)||s.d?.heal,move=modes.mobility.includes(mode)||!mode&&s.d?.t==='dash',pet=modes.pet.includes(mode)||!mode&&s.d?.t==='summon',area=modes.area.includes(mode)||!mode&&['nova','rain','orbit','field'].includes(s.d?.t)
  let low=Math.max(.30,mode==='bloodstorm'?3:0,guard?2:0,move?1.1:0,pet?2.5:0,area?(tier>=2?1.1:.65):0,tier>=4?3.0:0)
  let base=Math.max(low*(low>.3?1.25:1),Math.max(.55,Math.min(6,(Number(s.cd)||.55)*1.8)))
  let cdr=cap(cap(pw.cdr,1)+cap(bless,1),.5),floor=Math.max(low,base*.5),cd=Math.max(floor,base*(1-cdr))
  let heavy=modes.heavy.includes(mode),quick=modes.quick.includes(mode),as=1+cap(cap(pw.castSpeed,1)+cap(s.haste,1),1),duration=(heavy?.66:quick?.29:guard?.40:.43)/as,ratio=heavy?.56:quick?.25:.38
  let protectedCast=!!(guard||move||pet||area||tier>=4||heavy),reduction=cap(pw.windup,protectedCast?.55:1)
  let at=Math.max(protectedCast?Math.min(.12,duration*ratio):0,duration*ratio*(1-reduction)),recovery=Math.max(.13,duration*(1-ratio)),len=at+recovery,free=at+Math.max(.10,recovery*(heavy?.88:.70))
  return {base,cd,floor,at,len,free,protectedCast,cdr}
 }
 return Object.freeze({rates,rate,normal,skill,tierOf,cap})
})()


// 2026-12-31 全職業平衡：依技能 ID、轉職階段與實際攻擊行為調整基礎威力。
// 不改技能等級倍率、技能點、段數、招式角色或存檔格式。
const CombatBalance=(()=>{
 const scales=Object.freeze([
  1,0.93,0.7,0.79,0.8,1.15,1.33,0.72,1.14,0.98,1.8,1.8,
  1.14,1.42,1,0.69,1.1,0.92,1.8,1.12,1.09,1.8,1.8,0.65,
  2.0,1.38,1.8,1.8,0.95,1.47,1.8,0.76,1.23,1.8,1.9,0.65,
  0.65,1.18,1.06,1.38,1.34,1.52,1.34,0.87,0.65,1.06,1.8,0.91,
  1.9,1.4,0.79,0.66,1.51,0.77,1.8,0.65,0.65,0.9,0.8,1.63,
  0.65,1.19,0.65,0.65,0.65,0.65,1.11,1.8,1.8,1.9,2.2,2.2,
  2.2,0.87,0.65,2.05,1.8,0.65,1.16,1.1,1.21,1.14,1.8,1.8,
  1.8,0.84,2.05,2.0,1.1,2.0,1.5,1.0,1.58,1.8,1.8,0.96,
  1.8,1.8,2.05,1.42,0.93,1.21,1.8,0.69,0.92,0.92,1.54,1.8,
  0.86,0.85,0.98,1.8,1.22,0.82,1.22,0.65,1.1,1.8,1.8,1.8,
  0.82,1.0,1.8,1.34,0.65,1.8,1.3,1.8,2.0,1.14,1.15,1.05,
  1.2,1.05,1.69,1.7,0.77,0.82,1.8,1.51,0.65,0.66,1.36,1.46,
  1.85,0.74,1.35,1.06,1.8,1.5,1.8,0.94,1.17,1.06,1.04,0.9,
  1.25,0.65,1.31,0.95,1.32,0.94,1.5,1.13,1.47,1.15,0.85,1.62,
  1.04,1.52,0.92,0.9,1.67,0.85,1.04,0.7,1.26,0.65,1.18,1.7,
  1.08,0.78,0.93,0.76,0.94
 ])
 const damage=i=>scales[i]||1
 // 有明確分配總威力的連段（例如四段斬擊）按原本比例結算；
 // 多投射物、落雨、持續區域等重疊仍套用原有的防霰彈限制。
 function repeat(cast,target,boss){if(!cast)return 1
  const n=(cast.get(target)||0)+1;cast.set(target,n)
  const planned=cast.c2Plan?.get(target)||cast.c2Melee||0
  return n<=Math.max(2,planned)?1:boss?.22:.45
 }
 // 召喚整組共享持續輸出的預算。數量多仍有收益，不能把同一份技能威力複製 N 次。
 // 砲台的爆炸另有傷害，故分配部分預算給爆炸；護盾和外觀不受影響。
 function pet(s,n,rate,melee,boom){n=Math.max(1,n|0)
  const tick=Math.max(melee?.55:.48,Number(rate)||.55)
  return s.mul*(s.d.tier>=4?1.24:1)*.52*(1+.12*(n-1))*tick/n/(boom?1.65:1)
 }
 // 傷害吸血共享每角色的短時預算；獨立的主動治療/補品依舊有效。
 function healBudget(state,now,hp,want){if(!state||!Number.isFinite(hp)||hp<=0||!Number.isFinite(want)||want<=0)return 0
  let b=state.__combatHeal;if(!b||now<b.t)b=state.__combatHeal={t:now,left:hp*.05}
  b.left=Math.min(hp*.05,b.left+Math.max(0,now-b.t)*hp*.05);b.t=now
  const n=Math.min(want,b.left);b.left-=n;return n
 }
 return Object.freeze({damage,repeat,pet,healBudget})
})()

// Each branch has one signature clear cast. Coordinates are [forward, lateral, height]
// in local cast space. Ground ribbons, moving models and extra targets use the same paths.
const BurstArts=(()=>{
 const routes=[
  [[5,7,31,47],'rend','ultSword','#ffb553'],
  [[10,33,48],'bastion','shield','#ffdf82'],
  [[18,9,35,49],'meteor','ultMeteor','#ff8147'],
  [[26,37,50],'glacier','icicle','#72dcff'],
  [[19,3,40,149],'rain','schoolArrow','#b8ff81'],
  [[11,41,52],'gale','ultFeather','#65fbe4'],
  [[6,29,44,153],'venom','dagger','#c1fa76'],
  [[13,46,54],'rift','schoolShadow','#bb8aff'],
  [[56,58,62,66],'salvo','ultShell','#ffbf65'],
  [[60,64,159],'fault','fist','#ff9164'],
  [[70,72,75,162],'wings','priestAngel','#ffeeb2'],
  [[73,78,163],'cross','priestBlade','#fff38a'],
  [[81,85,88,165],'clones','schoolShadow','#a896ff'],
  [[87,91,167],'star','schoolShuriken','#89bbff'],
  [[96,98,102,169],'pack','schoolSpirit','#89ffcc'],
  [[99,104,106],'triad','element','#e29bff'],
  [[109,110,115,118],'wyrm','skull','#94f5ce'],
  [[112,117,119],'blight','scythe','#c4ff77'],
  [[121,122,124],'dragon','ultDragon','#ff994d'],
  [[125,127,179],'time','clock','#9ebaff'],
  [[130,133,134],'rail','ultGear','#ffcb73'],
  [[135,137,139],'blades','ultSword','#ffb2a1']
 ]
 const byId=new Map(),roles=new Map()
 for(const [ids,style,model,color] of routes)for(const i of ids)byId.set(i,{style,model,color,tier:CombatTempo.tierOf(i)})
 for(const j of Object.values(JOBS))if(j.tier===4){
  // First skill fills whichever role isn't already provided by the two newer skills.
  const i=j.skills[0];roles.set(i,byId.has(i)?'清怪':[51,53,67,80,93].includes(i)?'王戰':'特色')
 }
 function paths(style,tier,area){
  const result=[],scale=[0,.38,.56,.76,1][tier]*Math.min(1.7,Math.sqrt(area))
  const add=(w,...pts)=>result.push({w:w*scale,pts:pts.map(([f,l,h=8])=>[f*scale,l*scale,h*(.55+.45*scale)])})
  const pair=fn=>{fn(-1);fn(1)}
  switch(style){
   case 'rend':
    pair(k=>add(96,[15,-275*k,70],[135,-175*k,44],[245,0,24],[300,180*k,44],[275,365*k,85]))
    add(84,[10,0],[160,42],[295,-24],[420,16],[550,0]);break
   case 'bastion':
    for(let k=-2;k<=2;k++)add(94,[65,42*k],[236,145*k],[480-37*k*k,170*k]);break
   case 'meteor':
    for(let k=-2;k<=2;k++){let f=470-50*k*k;add(127,[f-75,k*162,285],[f,k*162,12],[f+115,k*180,6])}break
   case 'glacier':
    for(let k=-3;k<=3;k++){let a=k*.57;add(95,[30,0],[185*Math.cos(a),185*Math.sin(a),25],[395*Math.cos(a),395*Math.sin(a),78])}break
   case 'rain':
    for(let k=-2;k<=2;k++)add(93,[130,144*k,230],[247,k*155,20],[525,k*172,8],[670,k*170,4]);break
   case 'gale':
    pair(k=>{add(102,[20,0,50],[145,k*245,64],[345,k*335,42],[535,k*260,24],[710,k*60,14])})
    add(92,[0,0,35],[680,0,25]);break
   case 'venom':
    for(let k=-3;k<=3;k++)add(68,[12,0,44],[175,k*62,24],[538-28*k*k,k*140,18]);break
   case 'rift':
    pair(k=>add(107,[50,k*350,84],[210,k*180,34],[355,0,16],[490,-k*180,30],[590,-k*300,100]));break
   case 'salvo':
    for(let k=-2;k<=2;k++)add(124,[230+53*k,k*166,270],[415+53*k,k*166,10],[480+53*k,k*175,5]);break
   case 'fault':
    for(let k=-1;k<=1;k++)add(104,[0,0],[100,k*110],[210,k*165+45],[310,k*245-42],[455,k*315+20],[570,k*345]);break
   case 'wings':
    pair(k=>{for(let j=0;j<3;j++)add(84,[65,0,40],[200-j*68,k*160,92-j*19],[450-j*152,k*(450-j*36),180-j*65])});break
   case 'cross':
    for(let f of [180,435])add(91,[f,-375],[f,0,15],[f,375]);add(114,[-80,0],[675,0]);break
   case 'clones':
    for(let k=-1;k<=1;k++)add(84,[0,k*310,48],[300,-k*90,50],[615,-k*330,20]);break
   case 'star':
    pair(k=>add(93,[0,0,42],[125,285*k,48],[325,385*k,60],[545,235*k,40],[620,0,18],[345,-120*k,42],[0,0,52]));break
   case 'pack':
    for(let k=-2;k<=2;k++)add(92,[-85,72*k,24],[150,130*k,33],[340,172*k,52],[605-45*k*k,185*k,14]);break
   case 'triad':
    for(let k=0;k<3;k++){let a=k*Math.PI*2/3;add(126,[95,0,40],[120+218*Math.cos(a),218*Math.sin(a),85],[120+421*Math.cos(a),421*Math.sin(a),12])}break
   case 'wyrm':
    add(164,[-90,-130,18],[115,80,70],[240,180,126],[410,75,96],[535,-140,58],[625,-240,18])
    pair(k=>add(96,[125,k*115],[385,k*330],[550,k*330]));break
   case 'blight':
    for(let k=-1;k<=1;k++){add(98,[10,0],[160,157*k],[275,220*k],[520,285*k]);pair(q=>add(66,[275,220*k],[390,220*k+q*147]))}break
   case 'dragon':
    add(125,[0,0,40],[315,0,130],[620,0,22]);pair(k=>add(125,[215,0,90],[425,205*k,50],[655,355*k,10]));break
   case 'time':
    for(let k=-2;k<=2;k++)add(83,[70,0,23],[70+240*Math.cos(k*.69),240*Math.sin(k*.69),35],[70+470*Math.cos(k*.69),470*Math.sin(k*.69),8]);break
   case 'rail':
    for(let k=-1;k<=1;k++)add(99,[0,k*145,50],[345,k*190,32],[690,245*k,20])
    add(86,[345,-415],[345,415]);break
   case 'blades':
    for(let k=-2;k<=2;k++)add(100,[60,k*180,220],[290,k*155,25],[535,-k*135,8]);break
  }
  return result
 }
 return {get:i=>byId.get(i),role:i=>roles.get(i),paths}
})()
