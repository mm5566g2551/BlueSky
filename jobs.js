// 職業轉職：初心者 → 一轉（Lv.10，4 職）→ 二轉（Lv.25，8 支線）
// 主動技能與輔助毛球依職業路線解鎖；輔助毛球欄位 1 → 2 → 3。
// skills / gems 是 game.js 技能表與 game.js 毛球表的編號。
const JOBS={
 novice:{n:'初心者',tier:0,lv:1,from:null,skills:[0],gems:[6],slots:1,bonus:{},d:'冒險的起點，什麼都能學一點',
  style:{top:'#7fb2e0',trim:'#f3e9cf',pants:'#5a4a6a',cape:'#c04a5a',weapon:'dagger'}},
 warrior:{n:'劍士',tier:1,lv:10,from:'novice',skills:[5],gems:[4],slots:2,bonus:{hp:60,atk:15},d:'生命 +60、近戰傷害 +15%',
  style:{top:'#b8483a',trim:'#e8c060',pants:'#4a3a34',cape:'#7a2a2a',weapon:'sword'}},
 mage:{n:'法師',tier:1,lv:10,from:'novice',skills:[1,2],gems:[5],slots:2,bonus:{spell:15,cast:8},d:'技能傷害 +15%、施法速度 +8%',
  style:{top:'#4a5ab8',trim:'#d8c8ff',pants:'#2e2a4a',cape:'#2a2a6a',weapon:'staff'}},
 archer:{n:'弓箭手',tier:1,lv:10,from:'novice',skills:[4],gems:[1],slots:2,bonus:{crit:5,spd:5},d:'暴擊率 +5%、移動速度 +5%',
  style:{top:'#4a8a4a',trim:'#f0e0a0',pants:'#3a4a2a',cape:'#2a5a3a',weapon:'bow'}},
 thief:{n:'盜賊',tier:1,lv:10,from:'novice',skills:[6],gems:[9],slots:2,bonus:{crit:4,leech:1,spd:4},d:'暴擊率 +4%、吸血 +1%、移速 +4%',
  style:{top:'#3a3a4a',trim:'#c0a0ff',pants:'#2a2a34',cape:'#5a2a6a',weapon:'claw'}},
 berserker:{n:'狂戰士',tier:2,lv:25,from:'warrior',skills:[7],gems:[8,6],slots:3,bonus:{atk:20,leech:1},d:'近戰傷害 +20%、吸血 +1%',
  style:{top:'#8a2a2a',trim:'#ffb050',pants:'#3a2a2a',cape:'#4a1a1a',weapon:'sword'}},
 paladin:{n:'聖騎士',tier:2,lv:25,from:'warrior',skills:[10],gems:[9],slots:3,bonus:{hp:120,aoe:10},d:'生命 +120、技能範圍 +10%',
  style:{top:'#d8d8e8',trim:'#e8c060',pants:'#5a5a7a',cape:'#3a5ab8',weapon:'sword'}},
 pyro:{n:'火毒法師',tier:2,lv:25,from:'mage',skills:[9],gems:[8,4],slots:3,bonus:{spell:20,aoe:10},d:'技能傷害 +20%、範圍 +10%',
  style:{top:'#b84a2a',trim:'#ffd070',pants:'#3a2a2a',cape:'#6a2a1a',weapon:'staff'}},
 cryo:{n:'冰雷法師',tier:2,lv:25,from:'mage',skills:[8],gems:[7,3],slots:3,bonus:{spell:15,cast:10},d:'技能傷害 +15%、施法速度 +10%',
  style:{top:'#3a7ab8',trim:'#bff0ff',pants:'#2a3a5a',cape:'#1a3a6a',weapon:'staff'}},
 hunter:{n:'獵人',tier:2,lv:25,from:'archer',skills:[3],gems:[0,2],slots:3,bonus:{crit:6,spell:10},d:'暴擊率 +6%、技能傷害 +10%',
  style:{top:'#5a7a3a',trim:'#ffe0a0',pants:'#3a3a2a',cape:'#4a5a2a',weapon:'bow'}},
 ranger:{n:'遊俠',tier:2,lv:25,from:'archer',skills:[11],gems:[2,0],slots:3,bonus:{aoe:15,spd:6},d:'技能範圍 +15%、移速 +6%',
  style:{top:'#3a6a6a',trim:'#c0ffe0',pants:'#2a3a3a',cape:'#1a4a4a',weapon:'bow'}},
 assassin:{n:'刺客',tier:2,lv:25,from:'thief',skills:[12],gems:[0,6],slots:3,bonus:{crit:8,atk:10},d:'暴擊率 +8%、近戰傷害 +10%',
  style:{top:'#2a2a3a',trim:'#ff6a8a',pants:'#1a1a2a',cape:'#8a1a3a',weapon:'claw'}},
 shadow:{n:'暗影舞者',tier:2,lv:25,from:'thief',skills:[13],gems:[2,8],slots:3,bonus:{spd:10,crit:5},d:'移動速度 +10%、暴擊率 +5%',
  style:{top:'#3a2a5a',trim:'#c8a4ff',pants:'#1a1430',cape:'#4a2a8a',weapon:'claw'}}}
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
 let J=JOBS[k];if(!J||J.from!==job||level<J.lv||mapId!==TOWN_OF[J.tier===1?k:J.from])return
 job=k;active=J.skills[0];fixLoadout();renameAll();hp=maxHP()
 sfx('level');flash('#fff3b0',.5);shake=10;burst(x,y-60,60,'#ffe27a',480,1,7,100);rings.push({x,y:y-60,t:clock,r:220,c:'#ffe27a'})
 damage.push({x,y:y-170,n:(J.tier===1?'變成'+{warrior:'橘貓',mage:'布偶貓',archer:'三花貓',thief:'乳牛貓'}[k]+J.n+'了！':'轉職成功：'+J.n),t:clock,c:'#ffe27a'})
 try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{}
 save();openPanel('')
}
function jobCard(k){
 let J=JOBS[k],path=jobPath(),on=path.includes(k),cur=k===job,avail=J.from===job,base=J.tier===1?k:J.from,town=TOWN_OF[base],here=mapId===town,ready=avail&&level>=J.lv&&here,need=avail&&level>=J.lv&&!here
 let unl=J.skills.map(i=>'<span class=sk style="--c:'+skills[i][2]+'"><img src="'+artURL('s',i)+'" alt="">'+skills[i][0]+'</span>').join('')+J.gems.map(i=>'<span class=gm style="--c:'+gems[i][2]+'"><img src="'+artURL('g',i)+'" alt="">'+gems[i][0]+'</span>').join('')
 let btn=cur?'<b class=cur>目前職業</b>':ready?'<button class="cta" data-job="'+k+'">'+(jobSure===k?'確定轉職？再按一次':'轉職')+'</button>':need?'<small class=lock>前往 '+maps[town].name+' 找貓師父</small>':avail?'<small class=lock>Lv.'+J.lv+' 可轉職</small>':on?'<b class=done>已完成</b>':''
 return '<div class="jcard t'+J.tier+(on?' on':'')+(cur?' cur':'')+(ready?' ready':'')+'" style="--jc:'+J.style.top+'"><div class=jh><b>'+J.n+'</b><small>'+(J.tier?J.tier+' 轉・Lv.'+J.lv:'起點')+'</small></div><small class=jd>'+J.d+'</small><div class=unl>'+unl+'</div><small class=slots>輔助欄位 '+J.slots+'</small>'+btn+'</div>'
}
function jobHTML(){
 let t1=nextJobsOf('novice')
 let body='<div class="jtree"><div class="jrow r0">'+jobCard('novice')+'</div><div class="jrow r1">'+t1.map(jobCard).join('')+'</div><div class="jrow r2">'+t1.map(p=>'<div class=pair>'+nextJobsOf(p).map(jobCard).join('')+'</div>').join('')+'</div></div>'
 return win('角色','職業　目前 <b>'+JOBS[job].n+'</b>'+(canAdvance()?'　<em>可以轉職了！</em>':''),body,'<span class="keys">轉職後會變成貓！到該職業的主城找貓師父：劍士 鋼岩要塞・法師 星語之森・弓箭手 風語原・盜賊 霓影巷（用世界地圖直達）</span>',CHAR_TABS)
}
const nextJobsOf=p=>Object.keys(JOBS).filter(k=>JOBS[k].from===p)
function jobClick(b){
 let k=b.dataset.job;if(!k)return false
 if(jobSure===k){jobSure='';advance(k)}else{jobSure=k;display()}
 return true
}
