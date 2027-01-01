// Simulated transport and real client timeline + worker methods; no production players touched.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto').webcrypto
const root=path.resolve(__dirname,'../..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),N=require('../../net-sync.js')
// 1. Constant movement, burst jitter, out-of-order, disconnect and portal.
const q=N.track();let packets=[],last=-Infinity,steps=[],delays=[]
for(let t=0;t<5000;t+=50){let delay=[22,30,70,26,100,25,42,18][(t/50)%8];packets.push({at:t+delay+100000,d:{ts:100000+t-360000,x:t*.4,z:0,y:0,h:Math.PI-.02,vx:400,vz:0,seq:t/50+1,sid:'a'}})}
packets.sort((a,b)=>a.at-b.at);let ix=0,accepted=0
for(let t=100000;t<105100;t+=1000/60){while(ix<packets.length&&packets[ix].at<=t){let a=packets[ix++];if(N.push(q,a.d,a.at,50).ok)accepted++}
 const r=N.sample(q,t);if(!r)continue;if(last!==-Infinity){steps.push(r.x-last);assert(r.x>=last-.2,'no backwards rubber band in steady run')}last=r.x;delays.push(q.delay)}
assert(accepted>80);assert(Math.max(...steps)<40,'bounded frame movement');assert(delays.every(x=>x>=60&&x<=180))
let old=q.seq;assert.equal(N.push(q,{ts:1,seq:old-1,sid:'a',x:-123,z:0},105200).ok,false)
let teleport=N.push(q,{ts:105200-360000,seq:old+1,sid:'a',x:6000,z:6000},105230);assert(teleport.warp);assert.equal(N.sample(q,105230).x,6000)
let r=N.push(q,{ts:10,seq:1,sid:'b',x:10,z:20,vx:400,vz:0},105300);assert(r.warp)
assert(N.sample(q,106000).x<=50,'extrapolation is capped after connection stalls')
console.log('PASS jitter/sequence/portal tests; max render step:',Math.max(...steps).toFixed(1),'delay range:',Math.min(...delays).toFixed(1),Math.max(...delays).toFixed(1))
// 2. Real worker source evaluated with in-memory websocket and clock.
let time=1000000,tid=0,timers=new Map
class Sock{constructor(){this.readyState=1;this.bufferedAmount=0;this.inbox=[];this.handlers={}}accept(){}addEventListener(k,f){(this.handlers[k]??=[]).push(f)}send(s){this.other.inbox.push(JSON.parse(s))}close(){this.readyState=3;for(const f of this.handlers.close||[])f({});if(this.other)this.other.readyState=3}}
class Pair{constructor(){this[0]=new Sock;this[1]=new Sock;this[0].other=this[1];this[1].other=this[0]}}
const state={storage:{get:async()=>null,put:async()=>{},delete:async()=>{}}},env={DEV:'1',LOBBY:{idFromName:x=>x,get:()=>({fetch:async()=>({})})}}
const clock=class extends Date{static now(){return time}}
const c=vm.createContext({console,crypto,Date:clock,URL,Response:class {constructor(b,o){Object.assign(this,o)}},WebSocketPair:Pair,setInterval:(f,n)=>{timers.set(++tid,{f,n});return tid},clearInterval:i=>timers.delete(i),FD:JSON.parse(read('server/fields.json'))})
let src=read('server/worker.js').replace("import FD from './fields.json'","").replace('export default {','const Worker={').replace(/export class /g,'class ')
vm.runInContext(src+'\nglobalThis.api={Town,Field,Party,moveFlush,moveRelay,moveState,movePeer,compactMove};',c)
const {Town,Field,Party,moveFlush}=c.api
async function emit(s,d){for(const f of s.other.handlers.message||[])await f({data:JSON.stringify(d)})}
const join=async(room,id,v=2,path='/mp/town')=>{let r=await room.fetch({url:'https://local'+path});let s=r.webSocket;await emit(s,{t:'hello',cid:id,name:id,net:v,lv:120,code:'AAAAA'});assert(s.inbox.some(d=>d.t==='welcome'),id+' welcome');return s}
const st=(i,k)=>({t:'st',ts:time,x:i*5+k,z:0,y:0,h:0,vx:400,vz:0,aid:k,lv:120,hp:100,mh:100,pc:'p',o:{kind:'persian',job:'bishop'}})
;(async()=>{
 const town=new Town(state,env),socks=[];for(let i=0;i<60;i++)socks.push(await join(town,'p'+i,i===0?1:2))
 for(const s of socks)s.inbox=[]
 for(let i=0;i<socks.length;i++)await emit(socks[i],st(i,0))
 moveFlush(town)
 assert(socks[0].inbox.filter(d=>d.t==='st').length===59,'legacy direct relay')
 assert(socks[1].inbox.filter(d=>d.t==='moves').length===1,'single modern batch')
 const batch=socks[1].inbox.find(d=>d.t==='moves'),expanded=N.expand(batch);assert.equal(expanded.length,59);assert(expanded.every(d=>d.o&&d.sid&&d.seq===1))
 let naive=expanded.reduce((n,d)=>n+JSON.stringify(d).length,0);assert(JSON.stringify(batch).length<naive*.75,'compact packet saves bandwidth')
 for(const s of socks)s.inbox=[]
 time+=50;for(let i=0;i<socks.length;i++)await emit(socks[i],st(i,1));moveFlush(town)
 assert(N.expand(socks[2].inbox.find(d=>d.t==='moves')).every(d=>!d.o),'stable appearance omitted')
 // Backpressure discards state only, but chat stays on the reliable lane.
 socks[2].other.bufferedAmount=100000;time+=50;for(const s of socks)s.inbox=[]
 await emit(socks[1],st(1,2));moveFlush(town);assert(!socks[2].inbox.some(d=>d.t==='moves'))
 await emit(socks[1],{t:'say',x:'hi'});assert(socks[2].inbox.some(d=>d.t==='say'))
 await emit(socks[1],{t:'ping',c:123});assert(socks[1].inbox.some(d=>d.t==='pong'&&d.c===123))
 // Far players update at lower frequency unless grouped.
 socks[2].other.bufferedAmount=0
 town.m.get('p1').x=9000;town.m.get('p1').pc='';town.m.get('p2').pc=''
 time+=50;for(const s of socks)s.inbox=[]
 await emit(socks[1],{...st(1,3),x:9000,pc:''});moveFlush(town)
 assert(!socks[2].inbox.flatMap(N.expand).some(d=>d.from==='p1'),'far send throttled')
 time+=400;moveFlush(town);assert(socks[2].inbox.flatMap(N.expand).some(d=>d.from==='p1'),'far player still updated')
 const replacement=await join(town,'p1');assert.equal(town.m.size,60);assert.equal(town.m.get('p1').ws,replacement.other)
 console.log('PASS 60-player mixed-protocol crowd, compact payload',JSON.stringify(batch).length,'vs',naive,'bytes; near/far, hello/ping, state backpressure and reconnect')
 const field=new Field(state,env),a=await join(field,'fieldA',2,'/mp/field/8'),b=await join(field,'fieldB',2,'/mp/field/8'),fieldSocks=[a,b];for(let i=2;i<40;i++)fieldSocks.push(await join(field,'field'+i,2,'/mp/field/8'));assert.equal(field.m.size,40)
 time+=100;await emit(a,{...st(1,0),x:field.F.start[0],z:field.F.start[1]})
 await emit(b,{...st(2,0),x:field.F.start[0]+20,z:field.F.start[1]});field.tick()
 assert(a.inbox.some(d=>d.t==='snap'&&d.m.length>0&&d.ts===time));await emit(a,{t:'ping',c:321});assert(a.inbox.some(d=>d.t==='pong'))
 let before=a.inbox.filter(d=>d.t==='snap').length;time+=50;field.tick();assert.equal(a.inbox.filter(d=>d.t==='snap').length,before)
 time+=50;field.tick();assert(a.inbox.filter(d=>d.t==='snap').length>before)
 for(let tick=0;tick<10;tick++){time+=50;for(let i=0;i<fieldSocks.length;i++){fieldSocks[i].inbox=[];await emit(fieldSocks[i],{...st(i,tick),x:field.F.start[0]+i*10+tick*20,z:field.F.start[1]})}field.tick();moveFlush(field);assert(fieldSocks.every(s=>s.inbox.filter(d=>d.t==='moves').length<=1))}
 const party=new Party(state,env);let pa=await join(party,'partyA',2,'/mp/party/AAAAA?create=1'),pb=await join(party,'partyB',2,'/mp/party/AAAAA'),pc=await join(party,'partyC',2,'/mp/party/AAAAA'),pd=await join(party,'partyD',2,'/mp/party/AAAAA');assert.equal(party.m.size,4)
 const rk=party.m.get('partyA').rk,rp=await party.fetch({url:'https://local/mp/party/AAAAA'}),fresh=rp.webSocket
 await emit(fresh,{t:'hello',cid:'partyA',name:'partyA',net:2,lv:120,code:'AAAAA',rk})
 assert.equal(party.m.get('partyA').ws,fresh.other,'stale close must not evict reconnected host')
 time+=50;await emit(fresh,st(1,1));assert(pb.inbox.some(d=>d.t==='st'&&d.sid&&d.seq===1));await emit(fresh,{t:'fx',s:{i:12}});assert(pb.inbox.some(d=>d.t==='fx'))
 await emit(fresh,{t:'ping',c:9});assert(fresh.inbox.some(d=>d.t==='pong'))
 console.log('PASS 40-player field snapshots and four-player party reconnect, movement, skill relay and heartbeat')
 // Delayed iframe retains newest state + appearance.
 const inbox=N.inbox(),frame={contentWindow:{}};N.deliver(frame,{t:'st',from:'a',sid:'a',x:1,o:{hat:'x'}},inbox);N.deliver(frame,{t:'st',from:'a',sid:'a',x:2},inbox);let seen=[];frame.contentWindow.netOn=d=>seen.push(d);N.flush(frame,inbox);assert.equal(seen[0].x,2);assert.equal(seen[0].o.hat,'x')
 console.log('PASS delayed iframe latest-state and appearance retention')
})().catch(e=>{console.error(e);process.exitCode=1})
