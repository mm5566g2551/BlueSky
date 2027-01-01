// BlueSky multiplayer transport and remote render timeline. No gameplay/loot authority here.
const BlueNet=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), n=(v,d=0)=>Number.isFinite(+v)?+v:d
 const now=()=>Number.isFinite(performance.timeOrigin)?Math.floor(performance.timeOrigin+performance.now()):Date.now()
 const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
 function track(){return {b:[],offset:null,jitter:0,period:50,delay:75,cursor:null,sid:null,seq:null,arrival:0,source:0}}
 function push(q,p,at=now(),expected=50){
  const source=n(p.ts,at)||at,prev=q.b.at(-1),same=p.sid==null||q.sid==null||p.sid===q.sid
  if(same&&p.seq!=null&&q.seq!=null&&p.seq<=q.seq)return {ok:false}
  if(same&&p.seq==null&&prev&&source<q.source)return {ok:false}
  const gap=source-q.source,rx=at-q.arrival,moving=Math.hypot(n(p.vx),n(p.vz))>12||!!p.da||!!p.a||(!Number.isFinite(p.vx)&&prev&&Math.hypot(n(p.x)-prev.x,n(p.z)-prev.z)>2)
  const warp=!!prev&&(!same||gap>750||rx>1200||Math.hypot(n(p.x)-prev.x,n(p.z)-prev.z)>Math.max(420,Math.max(0,gap)*1.8+90))
  if(!prev||warp){q.b.length=0;q.offset=at-source;q.jitter=0;q.period=expected;q.delay=clamp(expected+20,65,150);q.cursor=null}
  else {
   const interval=clamp(moving&&q.moving&&gap<250?gap:expected,30,115);q.period=q.period*.83+interval*.17
   q.jitter=q.jitter*.83+Math.min(150,Math.abs(rx-gap))*.17
   // Fast increase for bursts, very slow decrease to avoid changing playback speed on every packet.
   const target=clamp(q.period+12+q.jitter*2,60,180)
   q.delay+=(target-q.delay)*(target>q.delay?.25:!moving?.25:.08)
   const delta=at-source-q.offset;
   // Only follow a better clock/transit estimate, then drift slowly, never jump the display timeline.
   q.offset+=clamp(delta,-7,1)*(delta<0?.55:.015)
  }
  let t=Math.min(at,source+q.offset);if(q.b.length)t=Math.max(q.b.at(-1).t+.1,t)
  if(p.sid!=null)q.sid=p.sid;if(p.seq!=null)q.seq=p.seq;q.source=source;q.arrival=at;q.moving=moving
  let vx=0,vz=0,vy=0
  if(prev&&!warp&&gap>10){vx=(n(p.x)-prev.x)*1000/gap;vz=(n(p.z)-prev.z)*1000/gap;vy=(n(p.y)-prev.y)*1000/gap}
  if(Number.isFinite(p.vx)&&Number.isFinite(p.vz)){vx=p.vx;vz=p.vz}
  const sp=Math.hypot(vx,vz);if(sp>1800){vx*=1800/sp;vz*=1800/sp}
  const sample={t,x:n(p.x),z:n(p.z),y:n(p.y),h:n(p.h),vx,vz,vy:clamp(vy,-800,800),p}
  q.b.push(sample);while(q.b.length>24)q.b.shift()
  return {ok:true,warp:!prev||warp,sample}
 }
 function sample(q,at=now(),maxEx=95){
  const b=q.b;if(!b.length)return null
  const target=at-q.delay
  // A growing jitter buffer may pause briefly, but must never play motion backwards.
  const rt=q.cursor==null?target:Math.max(q.cursor,target)
  q.cursor=rt
  while(b.length>2&&b[1].t<rt-150)b.shift()
  let i=0;while(i+1<b.length&&b[i+1].t<=rt)i++
  const A=b[i],B=b[i+1];let x=A.x,z=A.z,y=A.y,h=A.h,vx=A.vx,vz=A.vz
  if(B&&rt>=A.t){
   let u=clamp((rt-A.t)/Math.max(1,B.t-A.t),0,1);x+=(B.x-x)*u;z+=(B.z-z)*u;y+=(B.y-y)*u;h+=angle(B.h,h)*u
   vx+=(B.vx-vx)*u;vz+=(B.vz-vz)*u
  }else if(!B&&rt>A.t){
   const age=rt-A.t,ex=Math.min(age,maxEx),f=ex*(1-ex/(2*maxEx))/1000
   x+=vx*f;z+=vz*f;y+=A.vy*f
   const decay=Math.max(0,1-age/maxEx);vx*=decay;vz*=decay
  }
  return {x,y,z,h,vx,vz,speed:Math.hypot(vx,vz),p:A.p,age:Math.max(0,rt-A.t),at:rt}
 }
 // Drop stale movement, never silently discard combat/loot/party control messages on a live socket.
 function send(ws,o){if(!ws||ws.readyState!==1)return false
  if(o.t==='st'&&(ws.bufferedAmount>32768||ws._blueReady===false))return false
  try{ws.send(JSON.stringify(o));return true}catch{return false}
 }
 function connect(url,hello,onData,onClose){
  const ws=new WebSocket(url);ws._blueReady=false;const info=ws._blue={last:now(),ping:0,rtt:null,jitter:null,open:now(),hello:0,closed:false}
  let timer=null
  const ping=()=>{if(ws.readyState!==1||!ws._blueReady)return;info.ping=now();send(ws,{t:'ping',c:info.ping})}
  const finish=()=>{if(info.closed)return;info.closed=true;clearInterval(timer);document.removeEventListener('visibilitychange',wake);window.removeEventListener('online',wake);window.removeEventListener('pageshow',wake);onClose(ws)}
  function wake(){if(document.hidden)return;if(ws.readyState===1){if(now()-info.last>10000&&ws._blueReady)info.wake={at:now(),until:now()+4000};ping()}}
  ws.onopen=()=>{info.hello=info.last=now();send(ws,{...hello(),net:2})}
  ws.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}info.last=now();info.wake=null
   if(d.t==='welcome'){ws._blueReady=true;ping()}
   if(d.t==='pong'){let r=now()-Number(d.c);if(Number.isFinite(r)&&r>=0&&r<60000){info.jitter=info.rtt==null?0:(info.jitter||0)*.8+Math.abs(r-info.rtt)*.2;info.rtt=info.rtt==null?r:info.rtt*.7+r*.3}return}
   onData(d,ws)
  }
  ws.onclose=finish;ws.onerror=()=>{try{ws.close()}catch{}}
  timer=setInterval(()=>{
   if(info.closed||document.hidden)return
   const t=now()
   if(info.wake&&t<info.wake.until)return
   if(info.wake&&t>=info.wake.until){try{ws.close(4000,'resume timeout')}catch{};return}
   if((ws.readyState===0&&t-info.open>12000)||(ws.readyState===1&&((!ws._blueReady&&t-info.hello>15000)||(ws._blueReady&&t-info.last>15000)))){try{ws.close(4000,'timeout')}catch{};return}
   if(t-info.ping>4500)ping()
  },2000)
  document.addEventListener('visibilitychange',wake);window.addEventListener('online',wake);window.addEventListener('pageshow',wake)
  return ws
 }
 const retry=attempt=>Math.min(7000,350*2**Math.min(attempt,5))*(.85+Math.random()*.3)
 // Initial loading can outlast websocket authentication. Keep newest state only until the scene is ready.
 // Compact wire schema shared with server/worker.js; legacy object packets still decode.
 function expand(d){if(d.t==='states')return d.s||[];if(d.t!=='moves')return []
  return (d.s||[]).map(a=>({t:'st',from:a[0],sid:a[1],seq:a[2],ts:a[3],x:a[4],z:a[5],y:a[6],h:a[7],...(a[8]!=null?{vx:a[8],vz:a[9]}:{}),hp:a[10],mh:a[11],dead:a[12],da:a[13],...(a[14]!=null?{roll:a[14]}:{}),...(a[15]!=null?{aid:a[15]}:{}),a:a[16],rd:a[17],pc:a[18],w:a[19],lv:a[20],nm:a[21],...(a[22]?{o:a[22]}:{})}))
 }
 function put(q,d){const old=q.states.get(d.from);if(!d.o&&old?.o&&old.sid===d.sid)d={...d,o:old.o};q.states.set(d.from,d)}
 function inbox(){return {welcome:null,states:new Map,snap:null,host:null,events:[]}}
 function deliver(frame,d,queue){
  const w=frame?.contentWindow
  if(typeof w?.netOn==='function'){
   flush(frame,queue);try{w.netOn(d)}catch{};return
  }
  if(d.t==='welcome'){queue.welcome=d;queue.states.clear();queue.snap=null}
  else if(d.t==='st')put(queue,d)
  else if(d.t==='states'||d.t==='moves')for(const s of expand(d))put(queue,s)
  else if(d.t==='gone')queue.states.set(d.id,d)
  else if(d.t==='snap')queue.snap=d
  else if(d.t==='host')queue.host=d
  else if(['ev','dmg'].includes(d.t)&&queue.events.length<512)queue.events.push(d)
 }
 function flush(frame,q){
  const w=frame?.contentWindow;if(typeof w?.netOn!=='function')return
  const list=[q.welcome,...q.states.values(),q.host,q.snap,...q.events].filter(Boolean)
  q.welcome=q.snap=q.host=null;q.states.clear();q.events.length=0
  for(const d of list)try{w.netOn(d)}catch{}
 }
 function stats(ws){const m=ws?._blue;return {connected:!!ws?._blueReady&&ws.readyState===1,rtt:m?.rtt==null?null:Math.round(m.rtt),jitter:m?.jitter==null?null:Math.round(m.jitter),queued:ws?.bufferedAmount||0}}
 return {now,angle,track,push,sample,send,connect,retry,inbox,deliver,flush,stats,expand}
})()
if(typeof module!=='undefined')module.exports=BlueNet
