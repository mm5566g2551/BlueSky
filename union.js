// 職業聯盟：帳號裡所有角色（含目前角色）練到 Lv.30／70／120，給全帳號角色加成。
// 共用倉庫：帳號內所有角色共用，只有在城鎮裡才能存取。
const UNI={warrior:{n:'劍士系',c:'#e8584a',e:[['生命','hp',60,''],['近戰傷害','atk',3,'%']]},
 mage:{n:'法師系',c:'#4a6ad8',e:[['技能傷害','spell',4,'%']]},
 archer:{n:'弓箭手系',c:'#3fa85a',e:[['暴擊率','crit',1.5,'%']]},
 thief:{n:'盜賊系',c:'#8a5ae0',e:[['移動速度','spd',2,'%'],['吸血','leech',.3,'%']]},
 pirate:{n:'海盜系',c:'#d8503a',e:[['近戰傷害','atk',2,'%'],['暴擊率','crit',.8,'%']]},
 priest:{n:'牧師系',c:'#e8b040',e:[['生命','hp',40,''],['技能傷害','spell',2,'%']]},
 ninja:{n:'忍者系',c:'#5a5a7a',e:[['暴擊率','crit',1,'%'],['移動速度','spd',1.5,'%']]},
 summoner:{n:'召喚師系',c:'#3aa87a',e:[['技能範圍','aoe',3,'%']]},
 necro:{n:'死靈法師系',c:'#6a3aa8',e:[['技能傷害','spell',2,'%'],['吸血','leech',.2,'%']]}}
const T4=Object.keys(JOBS).filter(k=>JOBS[k].tier===4)
function charsNow(){let L=Array.isArray(BS.chars)?BS.chars:[],id=BS.char==null?null:String(BS.char),seen=new Set,out=[];if(BS.offline)return [];
 for(let c of L){if(c.id==null||seen.has(String(c.id)))continue;let key=String(c.id);seen.add(key);out.push(key===id?{...c,level,job}:c)}
 if(id!==null&&!seen.has(id))out.push({id:BS.char,display_name:BS.charName,level,job});return out}
const unionBase=c=>JOBS[c.job]?jobPath(c.job)[1]:null
let uniSyncAt=0,uniSyncing=false
async function unionSync(){if(BS.offline||!BS.token||uniSyncing||Date.now()-uniSyncAt<15000)return;uniSyncing=true;uniSyncAt=Date.now();let token=BS.token,id=BS.char;
 try{let r=await rpc('bs_chars_list',{p_token:token});if(BS.token!==token||BS.char!==id||r.error||!Array.isArray(r.chars))return;
  if(JSON.stringify(BS.chars)!==JSON.stringify(r.chars)){BS.chars=r.chars;uniCache=null;if(modal&&panel==='union')display()}}
 catch{}finally{uniSyncing=false}}
function unionPts(){let p=Object.fromEntries(Object.keys(UNI).map(k=>[k,0]))
 for(let c of charsNow()){let b=unionBase(c);if(!b||!UNI[b])continue;p[b]=Math.min(6,p[b]+(c.level>=30)+(c.level>=70)+(c.level>=120))}
 return p}
const t4Done=()=>T4.filter(j=>charsNow().some(c=>c.job===j&&c.level>=120)).length
const allT4=()=>t4Done()>=8
let uniCache=null,uniAt=-1
function unionStat(k){if(clock!==uniAt){uniAt=clock;uniCache=null}
 if(!uniCache){uniCache={};let p=unionPts();for(let b in UNI)for(let [,kk,v] of UNI[b].e)uniCache[kk]=(uniCache[kk]||0)+v*p[b];if(allT4()){uniCache.atk=(uniCache.atk||0)+20;uniCache.spell=(uniCache.spell||0)+20}}
 return uniCache[k]||0}
function unionHTML(){
 unionSync();let roster=charsNow(),p=unionPts(),rows=Object.entries(UNI).map(([b,U])=>{let n=p[b],cs=roster.filter(c=>unionBase(c)===b)
  return '<div class=ub style="--uc:'+U.c+'"><div class=ubh><b>'+U.n+'</b><span>'+n+' / 6 點</span></div><div class=ubar><i style="width:'+n/6*100+'%"></i></div><div class=ubeff>'+U.e.map(([t,,v,u])=>t+' <b>+'+Math.round(v*n*10)/10+u+'</b>').join('　')+'</div><small>'+(cs.length?cs.map(c=>JOBS[c.job].n+' Lv.'+c.level+(String(c.id)===String(BS.char)?'（目前角色）':'')).join('、'):'還沒有這一系的角色')+'</small></div>'}).join('')
 let done=Math.min(8,t4Done())
 let body=(BS.offline?'<p class=note>離線時看不到其他角色，聯盟加成要登入才有。</p>':'')+'<p class=note>帳號裡的所有角色（含目前角色）每練到 Lv.30、70、120 各給 1 點，同一系最多 6 點。聯盟加成由全帳號角色共享。</p><div class=ugrid>'+rows+'</div>'
  +'<div class="ub big"><div class=ubh><b>大師獎勵：8 個不同的四轉職業練到 Lv.120</b><span>'+done+' / 8</span></div><div class=ubar><i style="width:'+done/8*100+'%"></i></div><div class=ubeff>全部角色 近戰傷害與技能傷害 <b>+20%</b></div></div>'
 return win('角色','聯盟　帳號角色 <b>'+roster.length+'</b> / 8',body,'<span class="keys">換角色：在「裝備」分頁底下按「換角色」</span>',CHAR_TABS)}
// ---------- 倉庫 ----------
const STASH_MAX=48
const inTown=()=>!!maps[mapId].town
function stashPut(i){if(!inTown()){note='回到城鎮才能用倉庫';return}if(BS.stash.length>=STASH_MAX){note='倉庫滿了';return}let it=bag.splice(i,1)[0];if(!it)return;BS.stash.push(it);invSel='s_'+(BS.stash.length-1);note='已存入倉庫';sfx('ok');save();stashSave()}
function stashTake(i){if(!inTown()){note='回到城鎮才能用倉庫';return}if(bag.length>=BAG_MAX){note='背包滿了';return}let it=BS.stash.splice(i,1)[0];if(!it)return;it.name=nameOf(it);bag.push(it);invSel='b'+(bag.length-1);note='已拿到背包';sfx('ok');save();stashSave()}
