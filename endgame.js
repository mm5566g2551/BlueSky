// 第三部分：巔峰等級、每日懸賞、世界王、時光貓洞每週排行榜
// 在 diff.js 之後載入；執行時才用到 game.js 的變數。
// ---------- 巔峰等級：Lv.120 之後的經驗累積成巔峰點，沒有上限 ----------
let plv=0,pxp=0,ppts={hp:0,dmg:0,crit:0,spd:0,gold:0}
const PARA={hp:['生命',30,'',0],dmg:['傷害',.6,'%',0],crit:['暴擊率',.2,'%',30],spd:['移動速度',.3,'%',30],gold:['金幣掉落',1,'%',100]}
const pNeed=()=>Math.round(needAt(120)*.25*(1+plv*.01))
const pFree=()=>plv-Object.values(ppts).reduce((a,b)=>a+b,0)
function paraStat(k){if(k==='atk'||k==='spell')return ppts.dmg*PARA.dmg[1];if(k==='hp')return ppts.hp*PARA.hp[1];return PARA[k]?ppts[k]*PARA[k][1]:0}
function paraGain(v){if(level<120)return;pxp+=v;let up=0;while(pxp>=pNeed()){pxp-=pNeed();plv++;up++}
 if(up){sfx('level');flash('#ffe9a0',.08);damage.push({x,y:y-170,n:'巔峰等級 '+plv+'！（天賦分頁可以加點）',t:clock,c:'#ffd23a'})}}
function paraHTML(){if(level<120)return ''
 return '<div class=para><div class=parah><b>巔峰等級 '+plv+'</b><span>可用 '+pFree()+' 點</span><div class=ubar><i style="width:'+Math.floor(pxp/pNeed()*100)+'%"></i></div><small>Lv.120 之後的經驗都會累積到這裡，每升 1 級得 1 點，沒有上限。</small></div><div class=parag>'
  +Object.entries(PARA).map(([k,[n,v,u,cap]])=>{let full=cap&&ppts[k]>=cap;return '<div class=pp><b>'+n+'</b><span>+'+Math.round(ppts[k]*v*10)/10+u+(cap?'<small> / '+cap*v+u+'</small>':'')+'</span><button class=cta data-para="'+k+'" '+(pFree()>0&&!full?'':'disabled')+'>+'+v+u+'</button></div>'}).join('')+'</div></div>'}
// ---------- 每日懸賞 ----------
let bounty={day:'',list:[],bonus:0}
const today=()=>{let d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function bountyMaps(){let L=HUNT.filter(i=>maps[i].lv&&lvOf(maps[i])[0]<=level+3);return (L.length?L:[8]).slice(-5)}
function rollBounty(){let M=bountyMaps(),list=[]
 for(let i=0;i<5;i++){let m=M[(i+Math.floor(Math.random()*M.length))%M.length],t=i===4?'boss':i===3?'elite':'kill'
  list.push({t,map:t==='elite'?-1:m,need:t==='boss'?1:t==='elite'?12:120+Math.floor(Math.random()*5)*30,n:0,done:0,got:0})}
 bounty={day:today(),list,bonus:0,lv:level}}
function bountyCheck(){if(bounty.day!==today()||bounty.list.every(b=>!b.n&&!b.got)&&Math.abs(level-(bounty.lv||0))>=10)rollBounty()}
function bountyKill(m){if(m.rift)return;bountyCheck();for(let b of bounty.list){if(b.done)continue
 if(b.t==='kill'&&b.map===mapId&&!m.boss||b.t==='boss'&&b.map===mapId&&m.boss||b.t==='elite'&&m.elite){b.n++;if(b.n>=b.need){b.done=1;sfx('level');damage.push({x,y:y-190,n:'懸賞完成！到世界地圖領獎',t:clock,c:'#7dd8ff'})}}}}
const bName=b=>b.t==='kill'?'在'+maps[b.map].name+'打倒 '+b.need+' 隻怪':b.t==='boss'?'打倒'+maps[b.map].name+'的王':'在任何地方打倒 '+b.need+' 隻精英怪'
function bountyReward(big){let L=Math.max(1,level+D().lv),c=Math.round((200+L*40)*(big?3:1)*D().coin);coins+=c;let got=['金幣 +'+c]
 if(Math.random()<.7||big){orbs.chaos++;got.push('混沌毛線球 +1')}if(Math.random()<.3||big){orbs.exalt++;got.push('金色鈴鐺 +1')}
 let it=big?makeItem(L+2,3,.5):makeItem(L+1,2,.06);if(diff===2&&Math.random()<(big?.5:.1))makeAnc(it);if(bag.length<BAG_MAX){bag.push(it);got.push(it.name)}else got.push('（背包滿了，裝備沒拿到）')
 return got.join('、')}
function bountyHTML(){bountyCheck();let all=bounty.list.every(b=>b.got)
 return '<div class=bty>'+bounty.list.map((b,i)=>'<div class="bt'+(b.got?' got':b.done?' done':'')+'"><div><b>'+bName(b)+'</b><div class=ubar><i style="width:'+Math.min(100,b.n/b.need*100)+'%"></i></div><small>'+Math.min(b.n,b.need)+' / '+b.need+'</small></div>'
  +(b.got?'<span class=bok>已領取</span>':b.done?'<button class=cta data-bclaim="'+i+'">領獎</button>':b.map>=0&&b.map!==mapId?'<button class=ghost data-travel="'+b.map+'">前往</button>':'<span class=bgo>進行中</span>')+'</div>').join('')
  +'<div class="bt big'+(bounty.bonus?' got':all?' done':'')+'"><div><b>全部完成的大獎：傳說裝備、混沌毛線球、金色鈴鐺</b><small>每天半夜 12 點換一批新的懸賞</small></div>'+(bounty.bonus?'<span class=bok>已領取</span>':all?'<button class=cta data-bclaim="all">領大獎</button>':'<span class=bgo>'+bounty.list.filter(b=>b.got).length+' / 5</span>')+'</div></div>'}
function bountyClick(d){if(d.bclaim==null)return false;bountyCheck()
 if(d.bclaim==='all'){if(!bounty.bonus&&bounty.list.every(b=>b.got)){bounty.bonus=1;note='大獎：'+bountyReward(true);sfx('drop',4)}}
 else{let b=bounty.list[+d.bclaim];if(b&&b.done&&!b.got){b.got=1;note='獎勵：'+bountyReward(false);sfx('drop',2)}}
 save();display();return true}
// ---------- 世界王：每 2 小時出現一次，持續 30 分鐘，輪流出現在雲海大陸 ----------
let wbDone={}
function wbNow(){let d=new Date(),h=d.getHours(),slot=Math.floor(h/2),day=Math.floor((d-new Date(d.getFullYear(),0,1))/864e5),id=day*12+slot,start=new Date(d);start.setHours(slot*2,0,0,0)
 let left=30*60-(d-start)/1000,map=HUNT2[id%HUNT2.length];return {id,map,active:left>0,left,next:new Date(start.getTime()+2*3600e3)}}
const WB_NAME=['巨大貓草花','罐頭巨神兵','金字塔守護神','熔岩貓龍','風暴貓頭鷹王','深海章魚神','骷髏貓魔王','冰晶雪怪皇','夢魘巨貓']
function spawnWorldBoss(){let w=wbNow();if(!w.active||w.map!==mapId||wbDone[w.id]||!maps[mapId].lv)return
 let M=maps[mapId];mob(M.boss[0],M.width*.5,688,M.boss[2]*1.45,true);let o=mobs[mobs.length-1]
 let L=Math.max(M.lv[1],120)+5+D().lv,q=mobStat(M.boss[0],L,true,false)
 o.world=w.id;o.name='世界王・'+WB_NAME[HUNT2.indexOf(mapId)];o.lv=L;o.max=o.h=q.max*6;o.dmg=q.dmg;o.xp=q.xp*8;o.coin=q.coin*8;o.base={max:o.max,xp:o.xp,coin:o.coin,dmg:o.dmg}}
function wbKill(m){if(!m.world)return;wbDone[m.world]=1;m.wait=clock+99999;let L=m.lv+2,n=0
 for(let i=0;i<3;i++){let it=Math.random()<.35?makeBossUnique(HUNT2[Math.floor(Math.random()*HUNT2.length)],L)||makeItem(L,3,.4):makeItem(L,2,.4);if(Math.random()<(diff===2?.5:diff===1?.3:.15))makeAnc(it);drops.push({x:m.x+(i-1)*60,y:m.y,t:clock,it});n++}
 orbs.chaos+=2;orbs.exalt+=1;sfx('drop',4);flash('#ffe9a0',.1);damage.push({x:m.x,y:m.y-260,n:'打倒世界王！',t:clock,c:'#ffd23a'});save()}
function wbGoal(){let w=wbNow();if(!w.active||wbDone[w.id])return null;return ['世界王在'+maps[w.map].name+'（還剩 '+Math.ceil(w.left/60)+' 分）',1,'#ff8a3a']}
function wbHTML(){let w=wbNow(),t=w.next,hm=t.getHours()+':00'
 return '<div class="wbx'+(w.active&&!wbDone[w.id]?' on':'')+'"><b>世界王</b><span>'+(w.active?(wbDone[w.id]?'這一場已經打倒了，下一場 '+hm:'現在出現在<em>'+maps[w.map].name+'</em>，還剩 '+Math.ceil(w.left/60)+' 分鐘'):'下一場 '+hm+'，出現在'+maps[HUNT2[(w.id+1)%HUNT2.length]].name)+'</span>'+(w.active&&!wbDone[w.id]&&w.map!==mapId?'<button class=cta data-travel="'+w.map+'">前往</button>':'')+'</div>'}
// ---------- 時光貓洞每週排行榜 ----------
let rkTop=null,rkErr=''
async function rkLoad(){if(BS.offline||!BS.token){rkErr='離線時看不到排行榜';display();return}try{let r=await rpc('bs_rift_top',{p_token:BS.token});if(r.error)rkErr=r.error;else{rkTop=r;rkErr=''}}catch{rkErr='連不上伺服器'}if(panel==='rift')display()}
function rkSubmit(tier,left){if(BS.offline||!BS.token||!BS.char)return;rpc('bs_rift_submit',{p_token:BS.token,p_char:BS.char,p_tier:tier,p_left:Math.floor(left),p_job:job,p_level:level}).then(()=>rkLoad()).catch(()=>{})}
function rkHTML(){if(!rkTop&&!rkErr){rkLoad();return '<p class=note>讀取排行榜中…</p>'}if(rkErr)return '<p class=note>'+rkErr+'</p>'
 let T=rkTop.top||[];return '<div class=rk><div class=rkh><b>本週排行榜</b><small>每週一 0 點重置・依層數、剩餘時間排名</small></div>'+(T.length?T.map((r,i)=>'<div class="rkr'+(r.mine?' me':'')+'"><i>'+(i+1)+'</i><b>'+esc(r.name)+'</b><span>'+(JOBS[r.job]?JOBS[r.job].n:'')+' Lv.'+r.level+'</span><em>第 '+r.tier+' 層</em><small>剩 '+r.left_sec+' 秒</small></div>').join(''):'<p class=note>這週還沒有人通關，搶第一吧！</p>')+'</div>'}
