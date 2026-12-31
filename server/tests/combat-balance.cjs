// Run from any directory: node server/tests/combat-balance.cjs
// Uses real skill data, C2 cast/target/resource/pet/tick and damage-budget functions.
// Rendering, physical collisions, server messages, damage randomness and equipment are mocked.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..'),read=f=>fs.readFileSync(path.join(root,f),'utf8')
const a=read('assassin.js'),g=read('game.js'),r=read('rpg.js'),sk=read('skills2.js'),ex=read('expedition.js'),is=read('isle.js')
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
const ctx=vm.createContext({console,assert})
const run=s=>vm.runInContext(s,ctx)
run(read('jobs.js')+read('combat-spec.js')+cut(sk,'const SK2=','// ---------- 圖形 ----------')+cut(a,'SK2.push(','// 放在欄位 2')+cut(g,'const skills=[','const clamp=')+ex.match(/const EX_K=.*\n/)[0]+ex.match(/const EX_OLD=.*\n/)[0]+cut(r,'let SK_JT=','// 技能欄 V／Q／E')+cut(r,'const PASSIVES=','function skTierOf('))
run(`
assert.equal(Object.keys(JOBS).length,76)
assert.equal(skills.length,185)
assert.equal(Object.keys(C2_SPEC).length,185)
assert.equal(new Set(Object.values(JOBS).flatMap(j=>j.skills)).size,185)
const caps={spd:60,crit:75,leech:12,aoe:90,cast:100,atkSpeed:100,cdr:50,windup:100,dr:60}
function pathStats(j){let v={};for(const p of jobPath(j)){for(const [k,x] of Object.entries(JOBS[p].bonus))v[k]=(v[k]||0)+x;for(const q of PASSIVES[p]||[])for(const [k,x] of Object.entries(q.e))v[k]=(v[k]||0)+x*(q.max||PSV_MAX)}return v}
for(const [tier,n,lv] of [[1,9,10],[2,22,40],[3,22,70],[4,22,100]]){
 const routes=Object.keys(JOBS).filter(j=>JOBS[j].tier===tier);assert.equal(routes.length,n)
 for(const j of routes){assert.equal(JOBS[j].lv,lv);const v=pathStats(j);for(const [k,cap] of Object.entries(caps))assert.ok((v[k]||0)<cap,j+' intrinsic '+k+' reaches cap: '+v[k])
  for(const q of PASSIVES[j])for(const k of Object.keys(q.e))assert.ok(PSV_K[k],j+' undefined passive label '+k)
  if(tier===4){const p=jobPath(j).flatMap(j=>PASSIVES[j]||[]).reduce((n,p)=>n+(p.max||PSV_MAX),0);assert.equal(p+2*(5-1)+JOBS[j].skills.reduce((n,i)=>n+skillMax(i)-1,0),140,j+' skill-point budget')}
 }
}
for(let i=0;i<skills.length;i++){assert.ok(CombatBalance.damage(i)>=.65&&CombatBalance.damage(i)<=2.2);let d=i>=14?SK2[i-14][5]:EX_OLD[i];assert.ok(d&&C2_SPEC[i]);let s={i,d,cd:skills[i][4]};let t=CombatTempo.skill(s,C2_SPEC[i][1],{cdr:1,castSpeed:1,windup:1});assert.ok(t.cd>=t.floor&&t.cd>0&&t.free>0);assert.equal(skLvMul(i,skillMax(i)),skillMax(i)===5?1.32:2.52)}
let t={},m={},z={},cast=new Map();assert.deepEqual([1,2,3,4].map(()=>CombatBalance.repeat(cast,m,true)),[1,1,.22,.22])
cast=new Map();cast.c2Plan=new Map([[m,4]]);assert.deepEqual([1,2,3,4,5].map(()=>CombatBalance.repeat(cast,m,true)),[1,1,1,1,.22]);assert.deepEqual([1,2,3].map(()=>CombatBalance.repeat(cast,z,false)),[1,1,.45])
let ps={mul:10,d:{tier:4}};for(let n=1;n<=8;n++){let d=CombatBalance.pet(ps,n,.5,true,0)*n/.55;assert.ok(Math.abs(d-10*1.24*.52*(1+.12*(n-1)))<1e-8)}
assert.equal(CombatBalance.healBudget(t,0,1000,1000),50);assert.equal(CombatBalance.healBudget(t,0,1000,1000),0);assert.equal(CombatBalance.healBudget(t,.5,1000,1000),25);assert.equal(CombatBalance.healBudget(t,1,1000,1000),25)
console.log('75 job paths, 185 skills, passive cap headroom, 22 x 140 points, cooldowns, repeat hits, summons and leech: PASS')
`)
run(`
const {sin,cos,hypot,atan2,min,max,abs,round}=Math,PI=Math.PI,TAU=PI*2,rnd=()=>.5,clamp=(v,a=0,b=1)=>max(a,min(b,v)),angd=(a,b)=>atan2(sin(a-b),cos(a-b))
let clock=10,P,DEF={atk:1,hp:1000},PW={},CF={mode:'field'},mobs=[],gPet=[],gOrb=[],SL={},timers=[],fx=[],nums=[],detailLastHit=new WeakMap()
const noop=()=>{},burstPaint=noop,gy=()=>0,reach=(a,b,x,z)=>[x,z],losOk=()=>true,inRange=(m,y)=>m.hp>0&&abs(m.y-y)<75,BL0=()=>0
const artPlan=new Proxy({},{get:()=>['blade','slash','star']}),document={getElementById:()=>null}
const artCast=noop,artImpact=noop,artMotion=noop,detailTrail=noop,schoolTrace=noop,slash=noop,dirA=atan2,bolt=noop,detailHit=noop,kill=noop,puff=noop,skillFXPart=noop,reduceSkillCD=noop
const artOffset=(o,f=0,l=0)=>({x:o.x+sin(o.h)*f+cos(o.h)*l,z:o.z+cos(o.h)*f-sin(o.h)*l,h:o.h})
const artZone=()=>[],skillFXScope=(s,f)=>f(),glyph=()=>({scale:{setScalar:noop,multiplyScalar:noop},position:{set:noop},rotation:{set:noop,y:0}}),gTint=glyph
function setT(t,f){timers.push({t:clock+t,f})}
function hurtMe(){return true}
function hurtMob(m,n,o={}){if(!Number.isFinite(n)||n<0)throw Error('bad hit '+n);m.hp-=n;m.dmgDone+=n;if(o.el)elHit(m,o.el,n);return true}
function combatLifeSteal(n){if(P.ghost||P.dead)return;P.hp=min(DEF.hp,P.hp+CombatBalance.healBudget(P,clock,DEF.hp,min(n,max(0,DEF.hp-P.hp))))}
function gShot(o){if(o.s.fake)return;const ux=sin(o.a),uz=cos(o.a),L=o.life*o.v,w=22*o.sz
 let list=mobs.filter(m=>{let dx=m.x-o.x,dz=m.z-o.z,u=dx*ux+dz*uz;return u>=0&&u<L+m.r&&abs(dx*uz-dz*ux)<w+m.r}).sort((a,b)=>hypot(a.x-o.x,a.z-o.z)-hypot(b.x-o.x,b.z-o.z))
 if(o.home&&!list.length)list=mobs.slice(0,1)
 for(const m of list.slice(0,1+(o.pierce||0))){gHit(m,o.mul,o.s,{cast:o.cast});if(o.ret)gHit(m,o.mul,o.s,{cast:o.cast});if(o.boom)for(const q of mobs)if(hypot(q.x-m.x,q.z-m.z)<o.boom+q.r)gHit(q,o.mul*.8,o.s,{cast:o.cast})}}
function gDrop(x,z,r,c,mul,s,dur,big,cast){setT(dur,()=>{for(const m of mobs)if(hypot(m.x-x,m.z-z)<r+m.r&&(!cast.c2DropMax||(cast.get(m)||0)<cast.c2DropMax))gHit(m,mul,s,{cast})})}
function gClear(){};function gTick(){}
`)
run(cut(is,'function gHit(m,mul,s,o={})','const inRange=')+cut(is,'function elHit(m,el,n)','// 擋住視線')+cut(is,'const C2_SHARED=','// Distinct wind-up'))
run(`
function trial(i,pack,fake){
 clock=10;P={x:0,z:0,y:0,h:0,hp:500,dead:false,inv:0,ghost:!!fake};DEF.atk=1;timers=[];gPet=[];gOrb=[];c2Entities=[];c2Corpses=[];detailLastHit=new WeakMap()
 mobs=(pack?[[0,110],[-75,180],[75,180],[0,260],[-140,270],[140,270]]:[[0,110]]).map(([x,z])=>({x,z,y:0,r:pack?35:65,hp:1e8,max:1e8,boss:!pack,dmgDone:0,kx:0,kz:0}))
 let d={...(i>=14?SK2[i-14][5]:EX_OLD[i])},s={i,d,n:skills[i][0],col:skills[i][2],cd:skills[i][4],fake,mul:skills[i][3]/34*([1,1,1,1.1,1.25][d.tier||0])*(EX_K[i]||1)*CombatBalance.damage(i)*skLvMul(i,skillMax(i))};SL={V:s}
 let result=c2Cast(s)
 if(!result){assert.equal(C2_SPEC[i][1],'summon');let n=d.n||1;for(let j=0;j<n;j++)gPet.push({s,i:j,n,x:0,z:0,g:glyph(),h:glyph(),end:clock+(d.dur||8)*1.1,next:clock+.3+j*.15,rate:(d.rate||.5)*1.1,boom:d.boom||0,mul:s.mul*.7})}
 for(let step=0;step<300;step++){clock=10+step*.04;let due=timers.filter(q=>q.t<=clock);timers=timers.filter(q=>q.t>clock);due.forEach(q=>q.f());for(const q of gPet)if(q.end>clock)c2PetTick(q,.04);for(const q of gOrb)if(q.end>clock)bloodTick(q,.04,P);c2Tick(.04);dots()}
 let dmg=mobs.reduce((n,m)=>n+m.dmgDone,0);assert.ok(Number.isFinite(dmg)&&dmg>=0);if(fake)assert.equal(dmg,0,'remote effect must not deal local damage')
 return dmg
}
let results=[]
for(let i=0;i<skills.length;i++){try{let boss=trial(i,false,false),pack=trial(i,true,false);trial(i,true,true);results.push({i,boss,pack})}catch(e){throw Error('skill '+i+' '+skills[i][0]+': '+e.stack)}}
console.log('185 x boss / pack / remote-FX battle execution paths: PASS')
console.log('Stationary encounter with no direct hit:',results.filter(r=>!r.boss&&!r.pack).map(r=>r.i))
`)
run(`
// Compare identical 30-second controlled stationary encounters. Each job uses its newest
// three skills or other unlocked attacks if the tier only adds two; no gear or support gems.
function routeTrial(j,pack){
 clock=10;P={x:0,z:0,y:0,h:0,hp:500,dead:false,inv:0,ghost:false};DEF={atk:1,hp:1000};timers=[];gPet=[];gOrb=[];c2Entities=[];c2Corpses=[];detailLastHit=new WeakMap()
 mobs=(pack?[[0,110],[-75,180],[75,180],[0,260],[-140,270],[140,270]]:[[0,110]]).map(([x,z])=>({x,z,y:0,r:pack?35:65,hp:1e9,max:1e9,boss:!pack,dmgDone:0,kx:0,kz:0}))
 let v=pathStats(j),ids=[...JOBS[j].skills,...jobPath(j).reverse().flatMap(p=>JOBS[p].skills)].filter((id,k,a)=>a.indexOf(id)===k).slice(0,3)
 DEF.atk=(1+(v.atk||0)/100)*(1+Math.min(3,(v.spell||0)/100))*(1+.8*(.15+Math.min(.75,(v.crit||0)/100)))
 let ss=ids.map(i=>{let d={...(i>=14?SK2[i-14][5]:EX_OLD[i])},s={i,d,n:skills[i][0],col:skills[i][2],cd:skills[i][4],fake:false,mul:skills[i][3]/34*([1,1,1,1.1,1.25][d.tier||0])*(EX_K[i]||1)*CombatBalance.damage(i)*skLvMul(i,skillMax(i))};return {s,ready:10,t:CombatTempo.skill(s,C2_SPEC[i][1],{castSpeed:(v.cast||0)/100,windup:(v.windup||0)/100})}})
 SL=Object.fromEntries(ss.map((q,i)=>['VQE'[i],q.s]))
 let free=10
 for(let step=0;step<750;step++){clock=10+step*.04;let due=timers.filter(q=>q.t<=clock);timers=timers.filter(q=>q.t>clock);due.forEach(q=>q.f());for(const q of gPet)if(q.end>clock)c2PetTick(q,.04);for(const q of gOrb)if(q.end>clock)bloodTick(q,.04,P);c2Tick(.04);dots()
  if(clock<free)continue;let q=ss.find(q=>q.ready<=clock);if(!q)continue;let s=q.s,d=s.d;P.x=0;P.z=0;P.y=0;P.h=0;P.vy=0;q.ready=clock+q.t.cd;free=clock+q.t.free
  if(!c2Cast(s)){gPet=gPet.filter(p=>p.s.i!==s.i&&p.end>clock);let n=d.n||1;for(let i=0;i<n;i++)gPet.push({s,i,n,x:0,z:0,g:glyph(),h:glyph(),end:clock+(d.dur||8)*1.1,next:clock+.3+i*.15,rate:(d.rate||.5)*1.1,boom:d.boom||0,mul:s.mul*.7});gPet=gPet.slice(-8)}
 }
 return mobs.reduce((n,m)=>n+m.dmgDone,0)/30
}
let routeResults=[]
for(const [j,J] of Object.entries(JOBS))if(J.tier){let boss=routeTrial(j,false),pack=routeTrial(j,true);assert.ok(Number.isFinite(boss)&&boss>0&&Number.isFinite(pack)&&pack>0,j);routeResults.push({j,t:J.tier,boss,pack})}
console.log('75 x 30-second boss/pack controlled rotations: PASS')
for(let t=1;t<=4;t++){let L=routeResults.filter(r=>r.t===t);for(const k of ['boss','pack']){let Q=[...L].sort((a,b)=>a[k]-b[k]);console.log('Tier '+t+' '+k+' estimated spread '+(Q.at(-1)[k]/Q[0][k]).toFixed(2)+'x ('+Q[0].j+' / '+Q.at(-1).j+')')}}
console.log('Tier 4 estimates',JSON.stringify(routeResults.filter(r=>r.t===4).map(r=>({j:r.j,boss:Math.round(r.boss),pack:Math.round(r.pack)}))))
`)
run(`
const clearIds=skills.map((_,i)=>i).filter(i=>BurstArts.get(i))
assert.equal(clearIds.length,75)
for(const J of Object.values(JOBS))if(J.tier){
 const list=J.skills.filter(i=>BurstArts.get(i));assert.equal(list.length,1,J.n)
 if(J.tier===4)assert.deepEqual(J.skills.map(i=>BurstArts.role(i)||FOURTH_SKILLS[i-141][3]).sort(),['清怪','王戰','特色'].sort(),J.n)
 const i=list[0],a=BurstArts.get(i),lane=BurstArts.paths(a.style,a.tier,1)[0],pt=lane.pts.at(-1)
 clock=1;P={x:0,z:0,h:0,y:0,hp:500};timers=[]
 const make=()=>({x:pt[1],z:pt[0],y:0,r:25,hp:1e7,dmgDone:0})
 const boss={...make(),boss:true},prior=make(),fresh=make(),far={...make(),x:3000},high={...make(),y:200}
 mobs=[boss,prior,fresh,far,high];let cast=new Map([[prior,1]])
 const s={i,n:skills[i][0],d:{},mul:1}
 burstRelease(s,c2Point(),cast,1);assert.equal(timers.length,1);timers.shift().f()
 assert.ok(fresh.dmgDone>0,J.n);for(const m of [boss,prior,far,high])assert.equal(m.dmgDone,0)
 assert.equal(cast.size,1)
 mobs=Array.from({length:15},make);burstRelease(s,c2Point(),new Map(),1);timers.shift().f()
 assert.equal(mobs.filter(m=>m.dmgDone>0).length,[0,3,5,8,12][a.tier])
 burstRelease(s,c2Point(),new Map(),1);P={...P};let before=mobs.map(m=>m.dmgDone);timers.shift().f();assert.deepEqual(mobs.map(m=>m.dmgDone),before)
 burstRelease({...s,echo:1},c2Point(),cast,1);burstRelease({...s,fake:1},c2Point(),cast,1);assert.equal(timers.length,0)
}
console.log('75 burst casts: outer hits, elevations, boss exclusion, echo suppression and 22 complete role sets PASS')
`)
// Exercise real Three.js model construction and animation without requiring a GPU.
const render=vm.createContext({assert,console,T:require('../../vendor/three.min.js')})
vm.runInContext(read('jobs.js')+`
const {sin,cos,hypot,atan2,min,max,abs}=Math,PI=Math.PI,TAU=PI*2,clamp=v=>min(1,max(0,v)),ease=x=>x*(2-x)
const scene=new T.Scene(),clock=1,gy=()=>0,fx=[],c2Dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
let TOUCH=false,cfg={own:100,other:40,mode:'full'}
const skillFXPrefs=()=>cfg,skillFXSide=s=>s.fake?'other':'own',HDR=(c,k)=>new T.Color(c).multiplyScalar(k)
`+is.match(/const GLOW=.*\n/)[0]+is.match(/const priestGold=.*\n/)[0]+cut(is,'const GM={},GT={}','const SPIN=')+cut(is,'GB.priestCross=','function priestSwapGlyph')+is.match(/^GB\.(school|ult).*$/gm).join('\n')+'\n'+cut(is,'GB.boneWyrm=','// BlueSky 2.0: per-skill')+cut(is,'function artMotion(','function artCast(')+is.match(/function artOffset\(.*\n/)[0]+`
const origin={x:50,z:-30,y:0,h:1.1}
for(let i=0;i<185;i++){
 let a=BurstArts.get(i);if(!a)continue
 const lanes=BurstArts.paths(a.style,a.tier,3.04).map(l=>({...l,pts:l.pts.map(([f,d,y])=>({...artOffset(origin,f,d),y}))}))
 for(const mode of ['simple','comfort','full']){
  cfg.mode=mode;TOUCH=mode!=='full'
  burstPaint({i,col:a.color},origin,a,lanes)
  assert.ok(fx.length>0&&fx.length<=10);if(mode==='simple')assert.equal(fx.length,1)
  for(let f of fx){for(const u of [0,.25,.5,.75,1]){f.upd(u);f.m.updateMatrixWorld();assert.ok(f.m.matrixWorld.elements.every(Number.isFinite))}
   if(f.m.geometry)assert.ok(f.m.geometry.attributes.position.array.every(Number.isFinite))
  }
  scene.clear();fx.length=0
 }
 cfg.other=0;burstPaint({i,fake:1,col:a.color},origin,a,lanes);assert.equal(fx.length,0)
}
console.log('Three.js burst geometry, model transforms, simple/comfort/full and hidden teammate effects PASS')
`,render)
