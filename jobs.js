// 職業轉職：初心者 → 一轉（Lv.10，4 職）→ 二轉（Lv.25，8 支線）
// 主動技能與輔助毛球依職業路線解鎖；輔助毛球欄位 1 → 2 → 3。
// skills / gems 是 game.js 技能表與 game.js 毛球表的編號。
// 職業轉職：初心者 → 一轉 Lv.10（4 職）→ 二轉 Lv.30（8 支線）→ 三轉 Lv.70 → 四轉 Lv.120
// 主動技能與輔助毛球依職業路線解鎖；輔助毛球欄位 1 → 2 → 3 → 4 → 5。
// skills / gems 是 game.js 技能表（14 以後在 skills2.js）與毛球表的編號。
const J_=(n,tier,lv,from,skills,gems,slots,bonus,d,top,trim,weapon)=>({n,tier,lv,from,skills,gems,slots,bonus,d,style:{top,trim,pants:'#3a2a34',cape:top,weapon}})
const JOBS={
 novice:J_('初心者',0,1,null,[0,14],[6],1,{},'冒險的起點，什麼都能學一點','#7fb2e0','#f3e9cf','dagger'),
 warrior:J_('劍士',1,10,'novice',[5,15,16],[4],2,{hp:60,atk:15},'生命 +60、近戰傷害 +15%','#b8483a','#e8c060','sword'),
 mage:J_('法師',1,10,'novice',[1,2,17,18],[5],2,{spell:15,cast:8},'技能傷害 +15%、施法速度 +8%','#4a5ab8','#d8c8ff','staff'),
 archer:J_('弓箭手',1,10,'novice',[4,19,20],[1],2,{crit:5,spd:5},'暴擊率 +5%、移動速度 +5%','#4a8a4a','#f0e0a0','bow'),
 thief:J_('盜賊',1,10,'novice',[6,21,22],[9],2,{crit:4,leech:1,spd:4},'暴擊率 +4%、吸血 +1%、移速 +4%','#3a3a4a','#c0a0ff','claw'),
 berserker:J_('狂戰士',2,30,'warrior',[7,23],[8,6],3,{atk:20,leech:1},'近戰傷害 +20%、吸血 +1%','#8a2a2a','#ffb050','sword'),
 paladin:J_('聖騎士',2,30,'warrior',[10,24],[9],3,{hp:120,aoe:10},'生命 +120、技能範圍 +10%','#d8d8e8','#e8c060','sword'),
 pyro:J_('火毒法師',2,30,'mage',[9,25],[8,4],3,{spell:20,aoe:10},'技能傷害 +20%、範圍 +10%','#b84a2a','#ffd070','staff'),
 cryo:J_('冰雷法師',2,30,'mage',[8,26],[7,3],3,{spell:15,cast:10},'技能傷害 +15%、施法速度 +10%','#3a7ab8','#bff0ff','staff'),
 hunter:J_('獵人',2,30,'archer',[3,27],[0,2],3,{crit:6,spell:10},'暴擊率 +6%、技能傷害 +10%','#5a7a3a','#ffe0a0','bow'),
 ranger:J_('遊俠',2,30,'archer',[11,28],[2,0],3,{aoe:15,spd:6},'技能範圍 +15%、移速 +6%','#3a6a6a','#c0ffe0','bow'),
 assassin:J_('刺客',2,30,'thief',[12,29],[0,6],3,{crit:8,atk:10},'暴擊率 +8%、近戰傷害 +10%','#2a2a3a','#ff6a8a','claw'),
 shadow:J_('暗影舞者',2,30,'thief',[13,30],[2,8],3,{spd:10,crit:5},'移動速度 +10%、暴擊率 +5%','#3a2a5a','#c8a4ff','claw'),
 lionheart:J_('獅心貓將',3,70,'berserker',[31,32],[11,12],4,{atk:30,hp:250,leech:1},'近戰傷害 +30%、生命 +250、吸血 +1%','#a8401a','#ffd060','sword'),
 guardian:J_('守護聖貓',3,70,'paladin',[33,34],[12,10],4,{hp:400,aoe:15,spell:15},'生命 +400、範圍 +15%、技能傷害 +15%','#f0f0f8','#ffd060','sword'),
 lava:J_('熔岩貓術士',3,70,'pyro',[35,36],[11,10],4,{spell:30,aoe:15},'技能傷害 +30%、範圍 +15%','#c8301a','#ffb030','staff'),
 aurora:J_('極光貓賢者',3,70,'cryo',[37,38],[13,10],4,{spell:25,cast:15},'技能傷害 +25%、施法速度 +15%','#4a8ad8','#c8f0ff','staff'),
 forest:J_('森羅貓獵手',3,70,'hunter',[39,40],[11,13],4,{crit:8,spell:20},'暴擊率 +8%、技能傷害 +20%','#3a6a2a','#e8d070','bow'),
 gale:J_('疾風貓遊俠',3,70,'ranger',[41,42],[13,10],4,{aoe:20,spd:8,spell:15},'範圍 +20%、移速 +8%、技能傷害 +15%','#2a8a7a','#d0fff0','bow'),
 moonfang:J_('月影貓刺客',3,70,'assassin',[43,44],[12,11],4,{crit:10,atk:20},'暴擊率 +10%、近戰傷害 +20%','#2a2440','#ff5a7a','claw'),
 phantom:J_('幻影貓舞者',3,70,'shadow',[45,46],[13,12],4,{spd:12,crit:8,spell:15},'移速 +12%、暴擊率 +8%、技能傷害 +15%','#4a2a7a','#d8b8ff','claw'),
 beastking:J_('萬獸貓王',4,120,'lionheart',[47],[10,13],5,{atk:40,hp:500,leech:2},'近戰傷害 +40%、生命 +500、吸血 +2%','#c8501a','#ffe070','sword'),
 skyknight:J_('天堂貓騎士',4,120,'guardian',[48],[11,13],5,{hp:800,spell:25,aoe:20},'生命 +800、技能傷害 +25%、範圍 +20%','#ffffff','#ffd84a','sword'),
 inferno:J_('炎獄魔導貓',4,120,'lava',[49],[12,13],5,{spell:45,aoe:20},'技能傷害 +45%、範圍 +20%','#8a1a1a','#ff8a2a','staff'),
 astral:J_('星界大魔導貓',4,120,'aurora',[50],[11,12],5,{spell:40,cast:20},'技能傷害 +40%、施法速度 +20%','#2a3a8a','#a8e8ff','staff'),
 starshot:J_('神射貓王',4,120,'forest',[51],[10,12],5,{crit:12,spell:35},'暴擊率 +12%、技能傷害 +35%','#5a7a2a','#ffe8a0','bow'),
 skyrider:J_('天穹風行貓',4,120,'gale',[52],[11,12],5,{aoe:30,spd:10,spell:25},'範圍 +30%、移速 +10%、技能傷害 +25%','#3aa8c8','#f0ffff','bow'),
 nightking:J_('冥夜貓皇',4,120,'moonfang',[53],[10,13],5,{crit:14,atk:35},'暴擊率 +14%、近戰傷害 +35%','#1a1428','#ff3a5a','claw'),
 voidcat:J_('虛空魅影貓',4,120,'phantom',[54],[10,11],5,{spd:15,crit:10,spell:30},'移速 +15%、暴擊率 +10%、技能傷害 +30%','#2a1050','#b88aff','claw')}
let job='novice',jobSure=''
function jobPath(j=job){let p=[];while(j){p.unshift(j);j=JOBS[j].from}return p}
const skillOK=i=>jobPath().some(j=>JOBS[j].skills.includes(i))
const gemOK=i=>jobPath().some(j=>JOBS[j].gems.includes(i))
const gemSlots=()=>JOBS[job].slots
const jstat=k=>jobPath().reduce((s,j)=>s+(JOBS[j].bonus[k]||0),0)
const nextJobs=()=>Object.keys(JOBS).filter(k=>JOBS[k].from===job)
const canAdvance=()=>nextJobs().some(k=>level>=JOBS[k].lv)
const unlockBy=(list,i)=>Object.values(JOBS).find(J=>J[list].includes(i))
// 確保技能與毛球都屬於目前職業路線
function fixLoadout(){
 if(!skillOK(active))active=JOBS[job].skills[0]
 links=links.filter(gemOK).slice(0,gemSlots())
}
function advance(k){
 let J=JOBS[k];if(!J||J.from!==job||level<J.lv||mapId!==TOWN_OF[jobPath(k)[1]])return
 job=k;active=J.skills[0];fixLoadout();renameAll();hp=maxHP()
 sfx('level');flash('#fff3b0',.5);shake=10;burst(x,y-60,60,'#ffe27a',480,1,7,100);rings.push({x,y:y-60,t:clock,r:220,c:'#ffe27a'})
 damage.push({x,y:y-170,n:(J.tier===1?'變成'+{warrior:'橘貓',mage:'布偶貓',archer:'三花貓',thief:'乳牛貓'}[k]+J.n+'了！':['','','二轉','三轉','四轉'][J.tier]+'成功：'+J.n),t:clock,c:'#ffe27a'})
 try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{}
 save();openPanel('')
}
function jobCard(k){
 let J=JOBS[k],path=jobPath(),on=path.includes(k),cur=k===job,avail=J.from===job,base=jobPath(k)[1],town=TOWN_OF[base],here=mapId===town,ready=avail&&level>=J.lv&&here,need=avail&&level>=J.lv&&!here
 let unl=J.skills.map(i=>'<span class=sk style="--c:'+skills[i][2]+'"><img src="'+artURL('s',i)+'" alt="">'+skills[i][0]+'</span>').join('')+J.gems.map(i=>'<span class=gm style="--c:'+gems[i][2]+'"><img src="'+artURL('g',i)+'" alt="">'+gems[i][0]+'</span>').join('')
 let btn=cur?'<b class=cur>目前職業</b>':ready?'<button class="cta" data-job="'+k+'">'+(jobSure===k?'確定轉職？再按一次':'轉職')+'</button>':need?'<small class=lock>前往 '+maps[town].name+' 找貓師父</small>':avail?'<small class=lock>Lv.'+J.lv+' 可轉職</small>':on?'<b class=done>已完成</b>':''
 return '<div class="jcard t'+J.tier+(on?' on':'')+(cur?' cur':'')+(ready?' ready':'')+'" style="--jc:'+J.style.top+'"><div class=jh><b>'+J.n+'</b><small>'+(J.tier?J.tier+' 轉・Lv.'+J.lv:'起點')+'</small></div><small class=jd>'+J.d+'</small><div class=unl>'+unl+'</div><small class=slots>輔助欄位 '+J.slots+'</small>'+btn+'</div>'
}
let jobView=null
function jobHTML(){
 let b=jobView||jobPath()[1]||'warrior',T1=nextJobsOf('novice')
 let tabs='<div class="jtabs">'+T1.map(k=>'<button data-jview="'+k+'" class="'+(k===b?'on':'')+'">'+JOBS[k].n+'<small>'+{warrior:'橘貓',mage:'布偶貓',archer:'三花貓',thief:'乳牛貓'}[k]+'</small></button>').join('')+'</div>'
 const col=k=>{let c=[],j=k;while(j){c.push(jobCard(j));j=nextJobsOf(j)[0]}return '<div class="jcol">'+c.join('<i class=jarr>▼</i>')+'</div>'}
 let body='<div class="jtree2">'+jobCard('novice')+tabs+'<div class="jtop">'+jobCard(b)+'</div><div class="jcols">'+nextJobsOf(b).map(col).join('')+'</div></div>'
 return win('角色','職業　目前 <b>'+JOBS[job].n+'</b>'+(canAdvance()?'　<em>可以轉職了！</em>':''),body,'<span class="keys">一轉 Lv.10・二轉 Lv.30・三轉 Lv.70・四轉 Lv.120。到職業主城找貓師父：劍士 鋼岩要塞・法師 星語之森・弓箭手 風語原・盜賊 霓影巷</span>',CHAR_TABS)
}
const nextJobsOf=p=>Object.keys(JOBS).filter(k=>JOBS[k].from===p)
function jobClick(b){
 if(b.dataset.jview){jobView=b.dataset.jview;display();return true}
 let k=b.dataset.job;if(!k)return false
 if(jobSure===k){jobSure='';advance(k)}else{jobSure=k;display()}
 return true
}
