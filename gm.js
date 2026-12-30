// GM 工具列：直接改等級、職業，以及測試用的小功能。按 F2（或 ` 鍵）或點「GM」按鈕打開
let gmGod=false,gmLv=1,gmCs=-1
const KIND_N={human:'人類',...BREED}
function gmSetLevel(L){
 L=Math.max(1,Math.min(120,Math.round(L)))
 level=L;xp=0;grantJobSkillRewards()
 treeFix()
 hp=maxHP();note='等級改成 Lv.'+L;save()
}
function gmSetJob(k){
 if(!JOBS[k])return;if(job!==k)refundJobActiveSkills();job=k;grantJobSkillRewards();active=JOBS[k].skills[0];fixLoadout();renameAll();hp=maxHP()
 try{localStorage.setItem('blue-links',JSON.stringify({a:active,l:links}))}catch{}
 note='職業改成 '+JOBS[k].n;save()
}
function gmGear(){
 for(let [s] of SLOTS){let it;do{it=makeItem(level,2,.3)}while(it.slot!==s);gear[s]=it}
 renameAll();hp=maxHP();note='換上一整套 Lv.'+level+' 的'+SETS[setAt(level)].n+'套裝';save()
}
function gmHTML(){
 if(!BS.gm)return ''
 gmLv=level
 const tiers=[['初心者',['novice']],['一轉',nextJobsOf('novice')],['二轉',Object.keys(JOBS).filter(k=>JOBS[k].tier===2)],['三轉',Object.keys(JOBS).filter(k=>JOBS[k].tier===3)],['四轉',Object.keys(JOBS).filter(k=>JOBS[k].tier===4)]]
 let jobs=tiers.map(([n,ks])=>'<div class=gmrow><span class=gml>'+n+'</span><div class=gmjobs>'+ks.map(k=>'<button class="gmj'+(k===job?' on':'')+'" data-gmjob="'+k+'"><b>'+JOBS[k].n+'</b><small>'+KIND_N[kindOf(k)]+'</small></button>').join('')+'</div></div>').join('')
 let lv='<div class=gmrow><span class=gml>等級</span><div class=gmlv>'+[-10,-1].map(d=>'<button class=ghost data-gmlv="'+d+'">'+d+'</button>').join('')+'<b class=gmnow>Lv.'+level+'</b>'+[1,10].map(d=>'<button class=ghost data-gmlv="+'+d+'">+'+d+'</button>').join('')+'</div></div>'
  +'<div class=gmrow><span class=gml>快速</span><div class=gmlv>'+[1,10,40,50,70,100,120].map(L=>'<button class="gmq'+(L===level?' on':'')+'" data-gmset="'+L+'">'+L+'</button>').join('')+'</div></div>'
 let sp='<div class=gmrow><span class=gml>技能點</span><div class=gmlv><b>可用 '+skillPoints()+' 點</b>'+[1,10,100].map(n=>'<button class=ghost data-gmskill="'+n+'">技能點 +'+n+'</button>').join('')+'</div></div>'
 let misc='<div class=gmrow><span class=gml>其他</span><div class=gmlv><button class=ghost data-gm="gear">換一整套目前等級的裝備</button><button class=ghost data-gm="coin">金幣 +10000</button><button class=ghost data-gm="cashpt">貓掌點 +1000</button><button class=ghost data-gm="asn">拿刺客測試裝備</button><button class=ghost data-gm="asnset">切到刺客＋測試技能組合</button><button class=ghost data-gm="orb">毛線球、鈴鐺 +10</button><button class=ghost data-gm="heal">補滿血、罐頭 +10</button><button class="ghost'+(gmGod?' gmon':'')+'" data-gm="god">無敵 '+(gmGod?'開':'關')+'</button><button class=ghost data-gm="boss">所有王標為已打倒</button><button class=ghost data-gm="diff">解鎖惡夢、地獄</button><button class=ghost data-gm="anc">拿一件遠古裝</button><button class=ghost data-gm="bu">拿這張地圖的王專屬裝</button><button class=ghost data-gm="cset">拿一整套流派套裝（輪流換）</button><button class=ghost data-gm="aspect">拿一件傳說特效裝</button></div></div>'
 return win('GM 工具','只在這台裝置有效，會寫進存檔','<div class=gm>'+(note?'<p class=inote>'+note+'</p>':'')+lv+sp+jobs+misc+'</div>','<span class="keys">F2 或 ` 開關這個視窗</span>')
}
function gmClick(b){
 let d=b.dataset
 if(!BS.gm)return false
 if(d.gmskill!=null){let n=Number(d.gmskill);if(![1,10,100].includes(n))return true;skillGMPoints=Math.min(1000000,skillGMPoints+n);note='技能點數 +'+n+'，目前可用 '+skillPoints()+' 點';save()}
 else if(d.gmlv){gmSetLevel(level+(+d.gmlv))}
 else if(d.gmset){gmSetLevel(+d.gmset)}
 else if(d.gmjob){gmSetJob(d.gmjob)}
 else if(d.gm){let k=d.gm
  if(k==='gear')gmGear()
  else if(k==='coin'){coins+=10000;note='金幣 +10000'}
  else if(k==='cashpt'){cash.pts+=1000;note='貓掌點 +1000'}
  else if(k==='asn'){let n=asnGive();note=n?'背包多了 '+n+' 件刺客測試裝備（不會自動穿上）':'背包滿了'}
  else if(k==='asnset')note=asnGMSet()
  else if(k==='orb'){orbs.chaos+=10;orbs.exalt+=10;note='混沌毛線球、金色鈴鐺各 +10'}
  else if(k==='heal'){hp=maxHP();potions+=10;note='血補滿，貓罐頭 +10'}
  else if(k==='god'){gmGod=!gmGod;note='無敵'+(gmGod?'開啟':'關閉')}
  else if(k==='boss'){for(let S of STORY)bosses[S.map]=1;note='所有王都標為已打倒'}
  else if(k==='diff'){bosses[21]=1;dwin[1]=1;note='惡夢、地獄都解鎖了，到世界地圖選難度'}
  else if(k==='cset'){let b=myBase();if(!b)note='先轉職才能拿流派套裝';else{let L=CSETS.map((s,i)=>[s,i]).filter(([s])=>s[1]===b).map(([,i])=>i),id=L[(gmCs=(gmCs+1)%L.length)];for(let [s] of SLOTS){let it;do{it=makeSetItem(level+D().lv,id)}while(it.slot!==s);if(gear[s]&&bag.length<BAG_MAX)bag.push(gear[s]);gear[s]=it}renameAll();hp=maxHP();note='穿上整套「'+CSETS[id][0]+'」，強化：'+CSETS[id][3].map(i=>skills[i][0]).join('、')}}
  else if(k==='aspect'){if(bag.length<BAG_MAX){let it=giveAspect(makeItem(level+D().lv,3,1));bag.push(it);note='背包多了一件傳說特效裝：'+ASP[it.asp][0]}else note='背包滿了'}
  else if(k==='anc'){if(bag.length<BAG_MAX){bag.push(makeAnc(makeItem(level+D().lv,2,.3)));note='背包多了一件遠古裝'}else note='背包滿了'}
  else if(k==='bu'){let it=makeBossUnique(mapId,level+3);if(!it)note='這張地圖沒有王';else if(bag.length>=BAG_MAX)note='背包滿了';else{bag.push(it);note='拿到 '+it.name}}
  save()}
 else return false
 sfx('ok');display();return true
}
