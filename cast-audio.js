// Short, non-musical cast gestures. Use the owning scene's volume bus, never the hit bus.
;(()=>{
 const buffers=new WeakMap(),last=new WeakMap()
 // Each school combines a distinct excitation with a motion/decay profile.
 const voices={
  novice:['paw',440],warrior:['steel',470],berserk:['grind',145],paladin:['shield',530],dragoon:['breath',185],
  mage:['spark',620],cryo:['glass',1220],pyro:['flame',170],chrono:['clock',800],
  archer:['string',410],ranger:['flight',710],hunter:['draw',315],engineer:['gear',550],
  thief:['hiss',740],assassin:['venom',530],shadow:['reverse',260],blade:['edge',1070],
  pirate:['flint',360],gunner:['chamber',230],brawler:['rush',160],
  priest:['bell',720],cleric:['halo',570],inquisitor:['seal',415],
  ninja:['wind',850],shinobi:['smoke',360],bladenin:['razor',1200],
  summoner:['call',490],tamer:['growl',190],elementer:['prism',910],
  necro:['soul',230],bonemage:['bone',650],hexer:['curse',325]
 }
 window.blueCastSound=(ctx,out,id,spec,tier=1)=>{
  const voice=voices[spec?.[0]]
  if(!voice||!ctx||!out||ctx.state!=='running'&&!ctx.startRendering)return false
  const now=ctx.currentTime,t=now+.012
  if(now-(last.get(out)??-1)<.065)return true
  last.set(out,now)
  const [kind,base]=voice,mode=spec[1],f=base*(.94+.012*((id*7)%11))
  const strong=tier>=4||id>=141
  // Keep casts perceptible over weapon strikes, including small phone speakers.
  const amp=strong?.36:.32
  // A single reusable noise buffer per AudioContext. No gameplay RNG consumption.
  function source(){
   let buf=buffers.get(ctx)
   if(!buf){
    buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.6),ctx.sampleRate)
    let data=buf.getChannelData(0),seed=947
    for(let i=0;i<data.length;i++){seed=seed*16807%2147483647;data[i]=seed/1073741824-1}
    buffers.set(ctx,buf)
   }
   const s=ctx.createBufferSource();s.buffer=buf;return s
  }
  function layer(delay,hz,end,len,level,wave='sine',attack=.007){
   const at=t+delay,g=ctx.createGain(),air=wave==='air'
   const s=air?source():ctx.createOscillator()
   let filter=s
   if(air){filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.25;s.connect(filter)}
   else s.type=wave
   filter.frequency.setValueAtTime(hz,at)
   filter.frequency.exponentialRampToValueAtTime(end,at+len)
   g.gain.setValueAtTime(0,at)
   g.gain.linearRampToValueAtTime(amp*level,at+attack)
   g.gain.exponentialRampToValueAtTime(.0001,at+len)
   filter.connect(g).connect(out);s.start(at);s.stop(at+len+.01)
  }
  const air=(a,b,d,v=2,delay=0,rise=.014)=>layer(delay,a,b,d,v,'air',rise)
  const ring=(x,d=.27,v=.6,delay=0)=>layer(delay,x,x*.994,d,v)
  const glide=(a,b,d,v=.75,delay=0,rise=.008)=>layer(delay,a,b,d,v,'triangle',rise)
  switch(kind){
   case 'paw':glide(f,f*1.8,.082);air(2100,650,.09);break
   case 'steel':air(920,3200,.155,2.4);ring(f,.19);ring(f*2.72,.12,.32);break
   case 'grind':air(1250,240,.25,3);glide(f*1.8,65,.24,1);air(2500,510,.12,1,.045);break
   case 'shield':ring(f,.34);ring(f*2.37,.24,.42);air(650,1950,.18,1.6);break
   case 'breath':air(320,1850,.32,3,0,.075);glide(f*.6,f*1.55,.27,1,0,.06);break
   case 'spark':glide(f*.6,f*2,.14);ring(f*1.74,.16,.42,.045);break
   case 'glass':ring(f,.29,.48);ring(f*1.53,.21,.32,.023);air(5200,2150,.17,1.2);break
   case 'flame':air(550,2850,.23,2.7,0,.037);air(1500,180,.29,2,.05);glide(f,74,.21);break
   case 'clock':for(const dt of [0,.09]){ring(f*(1-dt*3),.056,.75,dt);air(3400,900,.04,1.2,dt)}break
   case 'string':glide(f*1.65,f*.8,.15);air(4200,1100,.14,1.5,.02);break
   case 'flight':air(1800,4800,.155,1.7);glide(f*1.9,f,.116,.44,.024);break
   case 'draw':air(450,2300,.16,2,0,.065);glide(f*2,f,.15,.84,.065);break
   case 'gear':for(let j=0;j<3;j++)glide(f*(1+j*.18),f*.65,.052,.68,j*.038);break
   case 'hiss':air(5300,1600,.144,1.9);glide(f,325,.09,.38);break
   case 'venom':air(3000,540,.14);layer(.025,f*.55,f*1.8,.095,.69);layer(.08,f*.39,f,.073,.44);break
   case 'reverse':air(240,2650,.19,2.2,0,.12);glide(f*.45,f*2,.18,.73,0,.115);break
   case 'edge':air(1650,4700,.09,1.6);ring(f,.29,.52,.027);ring(f*1.034,.18,.32,.028);break
   case 'flint':air(2600,480,.11,2.4);glide(f,112,.105,.92,.016);break
   case 'chamber':air(3900,900,.055,2.1);glide(f*3,f,.067,.74,.042);air(730,220,.15,3,.065);break
   case 'rush':air(330,1530,.12,3);glide(f,78,.115,1.1);air(1100,390,.108,2.4,.073);break
   case 'bell':ring(f,.36);ring(f*2.09,.25,.28);ring(f*1.006,.34,.34);break
   case 'halo':layer(0,f*.985,f,.42,.68,'sine',.064);layer(.015,f*1.035,f,.39,.51,'sine',.075);air(3100,1350,.27,.74,0,.065);break
   case 'seal':ring(f,.32,.84);ring(f*2.68,.24,.37);glide(f*.95,f*.42,.2,.6,.04);break
   case 'wind':air(1400,4500,.085,1.8);air(3800,670,.105,1.65,.055);break
   case 'smoke':air(2500,220,.22,2.5);air(550,3200,.127,1.7,.052);break
   case 'razor':for(const dt of [0,.055]){glide(f*1.42,f*.51,.075,.48,dt);air(5100,2200,.074,1,dt)}break
   case 'call':layer(0,f*.63,f*1.3,.17,.73);layer(.062,f*1.3,f*.75,.17,.55);break
   case 'growl':glide(f*1.4,82,.26,.91);glide(f*1.31,76,.23,.6);air(480,960,.18,2);break
   case 'prism':layer(0,f*.53,f*1.5,.214,.52);layer(0,f*1.5,f*.53,.214,.43);air(4100,1300,.21,.98);break
   case 'soul':layer(0,f*2,f*.5,.36,.78,'sine',.055);air(1300,220,.33,2,0,.05);break
   case 'bone':for(const dt of [0,.046,.114]){ring(f*(1+dt*4),.065,.61,dt);air(1900,850,.047,1.65,dt)}break
   case 'curse':glide(f,f*.41,.3,.7);layer(.016,f*1.04,f*.65,.3,.64);air(610,1600,.215,1.46);break
  }
  // A quiet midrange body for low voices and very short airy gestures.
  if(base<400)layer(.018,base*3.2,base*1.8,.16,.34,'triangle',.018)
  else if(['wind','flight','hiss','string','clock','gear','razor'].includes(kind))layer(.018,base*1.35,base*.82,.13,.3,'triangle',.012)
  if(/^(double|combo|chain|volley|barrage|fan|chainpunch|scatter|burstshot)$/.test(mode)){
   for(const dt of [.064,.126])air(f*3.5,f,.068,1.48,dt)
  }else if(/^(guard|heal|blessing|sanctuary|summon|anchor|rewind|recall)$/.test(mode)){
   layer(.04,f*.494,f*.5,.35,.48,'sine',.088)
  }else if(/^(charge|blink|leap|pierce|shadowline|return|draw)$/.test(mode)){
   air(640,4100,.17,1.56,.012,.055)
  }else if(strong||/^(slam|quake|meteor|inferno|bloodstorm|dragon|detonate|roar)$/.test(mode)){
   air(1300,290,.24,1.85,.035,.036);glide(f*.55,95,.215,.58,.047,.035)
  }
  return true
 }
})()
