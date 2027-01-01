// 背景音樂：WebAudio 即時合成，不用音檔。楓之谷、RO 風格的可愛貓咪曲子，每種地區一首，遇到王換成戰鬥曲。
// 曲譜寫法：旋律用音階級數（1–7，8 是高八度的 1，0 是低八度的 7），「級數/拍數」，r 是休止，# 升 b 降，小節用 | 分開。
// 在 rpg.js 之後載入（用到 ac、muted）；執行時才用到 game.js 的變數。
const BGM={on:true,level:70,theme:null,want:null,wantAt:0,bar:0,next:0,bus:null,vol:.22,switching:0,noise:null}
try{BGM.on=localStorage.getItem('blue-bgm')!=='off';let v=+localStorage.getItem('blue-bgm-vol');if(localStorage.getItem('blue-bgm-vol')!=null&&Number.isFinite(v))BGM.level=Math.max(0,Math.min(100,v))}catch{}
BGM.vol=.5*BGM.level/100
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],HMIN=[0,2,3,5,7,8,11],DOR=[0,2,3,5,7,9,10],LYD=[0,2,4,6,7,9,11]
const MUSIC={
 // 村莊與小鎮：輕快的三拍子圓舞曲
 town:{name:'嫩芽村的午後',bpm:138,meter:3,root:65,scale:MAJ,chords:[1,1,4,1,6,2,5,5,1,1,4,4,2,5,1,1],lead:'flute',lead2:'bell',acc:'waltz',drums:'shaker',meow:1,
  mel:'5/1 3/.5 4/.5 5/1|8/1.5 7/.5 6/1|6/1 4/.5 5/.5 6/1|5/2 r/1|3/1 6/.5 5/.5 4/.5 3/.5|2/1 4/1 6/1|5/1 7/.5 6/.5 5/.5 4/.5|5/2 r/1|5/1 3/.5 4/.5 5/1|8/1.5 9/.5 10/1|11/1 10/.5 9/.5 8/1|6/1 7/1 8/1|9/1 8/.5 7/.5 6/1|5/1 9/1 7/1|8/2 5/1|8/2 r/1'},
 // 草原、丘陵、海灘、花園：蹦蹦跳跳的四拍子
 field:{name:'毛線球大冒險',bpm:120,meter:4,root:60,scale:MAJ,chords:[1,5,6,4,1,5,4,5],lead:'pluck',lead2:'bell',acc:'bounce',drums:'pop',meow:1,
  mel:'3/.5 5/.5 8/1 7/.5 8/.5 5/1|7/.5 5/.5 2/1 5/1 r/1|6/.5 8/.5 10/1 9/.5 8/.5 6/1|4/1 6/.5 8/.5 6/2|3/.5 5/.5 8/1 7/.5 8/.5 10/1|9/1.5 7/.5 5/2|6/.5 8/.5 6/.5 4/.5 5/.5 6/.5 7/1|2/1 5/.5 7/.5 9/2'},
 // 魔法森林、雲城、星空、水晶洞：音樂盒與夢幻和聲
 magic:{name:'星語之森的音樂盒',bpm:92,meter:3,root:62,scale:LYD,chords:[1,2,1,2,6,5,2,1],lead:'flute',lead2:'bell',acc:'arp',drums:'none',
  mel:'5/1.5 6/.5 5/1|6/1 4/1 2/1|3/1 5/1 8/1|9/2 r/1|8/1 6/1 3/1|5/1.5 2/.5 5/1|6/1 4/1 6/1|5/2 r/1'},
 // 霓虹巷弄：搖擺爵士
 jazz:{name:'屋頂上的黑貓',bpm:112,meter:4,root:62,scale:DOR,chords:[1,4,1,4,7,4,5,1],lead:'vibe',acc:'jazz',drums:'brush',swing:1,
  mel:'5/.5 4/.5 3/.5 1/1 r/1.5|6/.5 7/.5 6/.5 4/1 r/1.5|8/1 7/.5 5/.5 4/.5 3/1 r/.5|4/.5 6/.5 8/1 r/2|7/1 9/.5 7/.5 5/1 r/1|6/.5 4/.5 2/.5 4/.5 6/1 r/1|5/1.5 3/.5 1/1 r/1|r/1 1/.5 3/.5 5/.5 7/.5 8/1'},
 // 要塞、工廠、礦坑：神氣的進行曲
 fort:{name:'鋼岩要塞進行曲',bpm:108,meter:4,root:58,scale:MAJ,chords:[1,4,5,1,1,4,5,1],lead:'brass',lead2:'flute',acc:'march',drums:'march',
  mel:'1/.75 1/.25 3/.5 5/.5 8/2|6/1 4/1 6/.5 8/.5 6/1|5/.75 5/.25 7/.5 9/.5 7/1 5/1|8/1.5 5/.5 8/2|1/.75 1/.25 3/.5 5/.5 8/2|4/1 6/1 8/1 11/1|10/1 9/1 7/1 9/1|8/3 r/1'},
 // 沼澤、墓園、雪地：有點毛毛的可愛小調
 night:{name:'月光下的貓頭鷹',bpm:100,meter:3,root:57,scale:MIN,chords:[1,6,4,5,1,6,4,5],lead:'bell',lead2:'flute',acc:'celesta',drums:'tick',meow:1,
  mel:'8/1 7/.5 5/.5 3/1|6/1.5 5/.5 3/1|4/1 6/1 8/1|7#/2 r/1|8/1 10/.5 9/.5 8/1|6/1 5/.5 4/.5 3/1|2/1 4/1 6/1|5/2 r/1'},
 // 沙漠、火山：異國風情
 desert:{name:'法老貓的金字塔',bpm:112,meter:4,root:64,scale:HMIN,chords:[1,1,6,5,1,1,4,5],lead:'pluck',lead2:'flute',acc:'oud',drums:'darbuka',
  mel:'1/.5 2/.5 3/1 2/.5 3/.5 5/1|6/.5 5/.5 3/.5 2/.5 3/2|6/1 8/1 7/.5 6/.5 5/1|7/2 5/1 r/1|1/.5 2/.5 3/1 2/.5 3/.5 5/1|8/.5 7/.5 6/.5 5/.5 6/2|4/1 6/1 5/.5 4/.5 3/1|2/1 0/1 1/2'},
 // 珊瑚宮：慢慢搖的海底華爾滋
 ocean:{name:'珊瑚宮的泡泡',bpm:84,meter:3,root:55,scale:MAJ,chords:[1,3,4,1,6,4,5,5],lead:'flute',lead2:'bell',acc:'harp',drums:'bubble',
  mel:'3/2 5/1|7/1.5 6/.5 5/1|4/1 6/1 8/1|5/3|6/1.5 5/.5 3/1|4/1 3/.5 2/.5 1/1|2/1 5/1 7/1|6/2 5/1'},
 // ---- 野外島專屬（越陽光的地方越明亮輕快） ----
 // 嫩芽草原：陽光草地、長笛和撥弦
 sunny:{name:'陽光草原的午後散步',bpm:128,meter:4,root:62,scale:MAJ,chords:[1,4,5,1,6,4,2,5],lead:'flute',lead2:'pluck',acc:'bounce',drums:'shaker',meow:1,
  mel:'5/.5 6/.5 8/1 8/.5 9/.5 10/1|9/.5 8/.5 6/1 5/2|4/.5 5/.5 6/1 8/.5 6/.5 5/1|3/1 5/1 8/2|10/.5 9/.5 8/1 6/.5 8/.5 9/1|8/1.5 6/.5 4/2|5/.5 6/.5 8/.5 9/.5 10/1 9/1|8/3 r/1'},
 // 魚骨海灘：熱帶海風、切分音
 beach:{name:'椰子樹下的海風',bpm:116,meter:4,root:67,scale:MAJ,chords:[1,1,4,5,1,1,4,5],lead:'vibe',lead2:'pluck',acc:'bounce',drums:'pop',meow:1,
  mel:'1/.75 3/.75 5/.5 6/1 5/1|4/.75 3/.75 2/.5 3/2|5/.75 6/.75 8/.5 9/1 8/1|6/.75 5/.75 4/.5 5/2|8/.75 10/.75 9/.5 8/1 6/1|5/.75 6/.75 5/.5 3/2|4/.5 5/.5 6/.5 7/.5 8/1 7/1|8/3 r/1'},
 // 蜜梨谷：豐收祭的鄉村舞曲
 orchard:{name:'蜜梨收穫祭',bpm:144,meter:3,root:65,scale:MAJ,chords:[1,4,5,1,1,4,5,1],lead:'pluck',lead2:'flute',acc:'waltz',drums:'shaker',meow:1,
  mel:'5/1 6/.5 5/.5 3/1|4/1 6/1 8/1|7/1 6/.5 5/.5 4/1|5/2 r/1|8/1 9/.5 8/.5 6/1|5/1 6/1 4/1|3/1 5/.5 4/.5 2/1|1/2 r/1'},
 // 貓薄荷花園：蝴蝶飛舞的圓舞曲
 garden:{name:'貓薄荷花園的蝴蝶',bpm:120,meter:3,root:64,scale:LYD,chords:[1,2,1,2,4,5,1,1],lead:'flute',lead2:'bell',acc:'harp',drums:'shaker',
  mel:'5/1 7/.5 8/.5 9/1|8/1.5 7/.5 5/1|4/1 6/1 8/1|7/2 r/1|9/1 10/.5 9/.5 8/1|7/1 5/1 3/1|4/1 5/1 6/1|5/2 r/1'},
 // 雪掌峰：暖呼呼的鈴鐺
 snow:{name:'雪掌峰的熱可可',bpm:96,meter:4,root:65,scale:MAJ,chords:[1,6,4,5,1,6,2,5],lead:'bell',lead2:'flute',acc:'celesta',drums:'tick',
  mel:'5/1 4/.5 3/.5 2/1 3/1|5/1.5 6/.5 5/2|4/1 3/.5 2/.5 1/1 2/1|3/3 r/1|6/1 5/.5 4/.5 3/1 4/1|5/1 8/1 7/2|6/1 5/1 4/1 2/1|1/3 r/1'},
 // 熔岩火山：熱血的搖滾
 lava:{name:'熔岩跳跳貓',bpm:140,meter:4,root:57,scale:HMIN,chords:[1,1,4,5,1,6,4,5],lead:'lead',lead2:'brass',acc:'drive',drums:'rock',
  mel:'1/.5 1/.5 3/.5 5/.5 8/1 7/1|6/.5 5/.5 3/1 5/2|4/.5 4/.5 6/.5 8/.5 9/1 8/1|7/2 5/2|8/.5 8/.5 10/.5 8/.5 7/1 5/1|6/1 5/.5 3/.5 4/2|2/.5 3/.5 4/.5 5/.5 6/1 7/1|8/3 r/1'},
 // 天空雲城：輕飄飄的散步
 sky:{name:'雲端散步',bpm:104,meter:4,root:67,scale:LYD,chords:[1,2,1,2,4,5,1,1],lead:'flute',lead2:'bell',acc:'arp',drums:'none',
  mel:'5/1.5 6/.5 8/2|9/1 8/1 6/2|5/1 6/.5 8/.5 9/2|8/3 r/1|10/1.5 9/.5 8/1 6/1|5/1 6/1 4/2|5/.5 6/.5 8/.5 9/.5 10/1 9/1|8/3 r/1'},
 // 王戰：快速有力
 boss:{name:'大貓王來了！',bpm:152,meter:4,root:60,scale:HMIN,chords:[1,1,6,5,1,1,4,5],lead:'lead',acc:'drive',drums:'rock',
  mel:'1/1.5 3/.5 5/1 8/1|7/1.5 5/.5 3/2|6/1.5 5/.5 3/1 6/1|5/2 7/2|8/1 10/.5 8/.5 7/1 5/1|6/1 5/1 3/1 1/1|4/1.5 6/.5 8/1 6/1|7/2 5/2'},
 // 時光貓洞：神秘的琶音
 rift:{name:'時光貓洞',bpm:132,meter:4,root:57,scale:MIN,chords:[1,6,3,7,1,6,3,7],lead:'bell',acc:'arp16',drums:'pop',
  mel:'5/2 8/2|6/2 4/2|5/1 3/1 5/2|7/2 5/2|8/1 10/1 9/2|8/2 6/2|5/1 6/1 7/2|5/4'}}
const STYLE_BGM={village:'town',valley:'orchard',meadow:'sunny',yarn:'field',beach:'beach',garden:'garden',arcane:'magic',cloud:'sky',starsky:'magic',crystal:'magic',street:'jazz',rock:'fort',factory:'fort',mine:'fort',swamp:'night',grave:'night',snow:'snow',desert:'desert',volcano:'lava',reef:'ocean',rift:'rift'}
// 把曲譜拆成每小節的音符
for(const k in MUSIC){let T=MUSIC[k];T.bars=T.mel.split('|').map(b=>{let at=0;return b.trim().split(/\s+/).map(tok=>{let [n,d]=tok.split('/'),e={at,d:+d};at+=+d;if(n!=='r'){e.acc=n.endsWith('#')?1:n.endsWith('b')?-1:0;e.deg=parseInt(n)}return e}).filter(e=>e.deg!=null)})}
const mHz=m=>440*Math.pow(2,(m-69)/12)
const mNote=(T,deg,oct=0,acc=0)=>{let i=deg-1;return T.root+T.scale[((i%7)+7)%7]+12*Math.floor(i/7)+12*oct+acc}
const mChord=(T,c)=>[c,c+2,c+4].map(d=>mNote(T,d))

// ---------- 樂器 ----------
function mOut(){if(BGM.bus&&BGM.bus.context===ac)return BGM.bus
 let g=ac.createGain();g.gain.value=0
 let d=ac.createDelay(1),fb=ac.createGain(),wet=ac.createGain(),lp=ac.createBiquadFilter();d.delayTime.value=.29;fb.gain.value=.3;wet.gain.value=.24;lp.type='lowpass';lp.frequency.value=2600
 const out=ac.destination;g.connect(out);g.connect(d);d.connect(lp).connect(fb).connect(d);lp.connect(wet).connect(out)
 return BGM.bus=g}
function mEnv(g,t,a,v,len,rel=.08,hold=false){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);if(hold){g.gain.setValueAtTime(v,t+Math.max(a,len-rel));g.gain.linearRampToValueAtTime(0,t+len)}else g.gain.exponentialRampToValueAtTime(.0008,t+len)}
function mOsc(type,f,t,len,v,a=.005,hold=false,filt=0,det=0){let o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;o.detune.value=det
 let n=o;if(filt){let b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=filt;o.connect(b);n=b}
 n.connect(g).connect(mOut());mEnv(g,t,a,v,len,.08,hold);o.start(t);o.stop(t+len+.05);return o}
function mNoiseBuf(){if(!BGM.noise){BGM.noise=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);let d=BGM.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return BGM.noise}
function mHit(t,len,ftype,f,v,q=1){let s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=mNoiseBuf();b.type=ftype;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(g).connect(mOut());mEnv(g,t,.002,v,len);s.start(t);s.stop(t+len+.02)}
const INST={
 bell:(m,t,d,v=1)=>{let f=mHz(m);mOsc('sine',f,t,Math.max(1.2,d*1.4),.16*v);mOsc('sine',f*2,t,.7,.06*v);mOsc('sine',f*3.01,t,.35,.025*v)},
 pluck:(m,t,d,v=1)=>{let f=mHz(m);mOsc('triangle',f,t,Math.min(.9,d+.25),.17*v);mOsc('sine',f*2,t,.18,.05*v)},
 flute:(m,t,d,v=1)=>{let f=mHz(m),o=mOsc('sine',f,t,d*.96,.13*v,.06,true),o2=mOsc('triangle',f*2,t,d*.96,.02*v,.06,true)
  if(d>.45){let l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.007,t+.25);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d)}},
 vibe:(m,t,d,v=1)=>{let f=mHz(m);mOsc('sine',f,t,Math.max(.9,d*1.5),.15*v);mOsc('sine',f*4,t,.25,.03*v)},
 brass:(m,t,d,v=1)=>{let f=mHz(m);mOsc('sawtooth',f,t,d*.92,.07*v,.03,true,1500);mOsc('square',f/2,t,d*.92,.025*v,.03,true,900)},
 lead:(m,t,d,v=1)=>{let f=mHz(m);mOsc('square',f,t,d*.9,.055*v,.01,true,2400);mOsc('sawtooth',f,t,d*.9,.03*v,.01,true,1800,8)},
 pad:(ms,t,d,v=1)=>{for(let m of ms){let f=mHz(m);mOsc('triangle',f,t,d,.03*v,.35,true,1800,-6);mOsc('triangle',f,t,d,.03*v,.35,true,1800,6)}},
 bass:(m,t,d,v=1)=>{mOsc('triangle',mHz(m),t,Math.min(d,.9),.2*v,.008);mOsc('sine',mHz(m),t,Math.min(d,.5),.12*v)},
 kick:(t,v=1)=>{let o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.13);o.connect(g).connect(mOut());mEnv(g,t,.002,.32*v,.18);o.start(t);o.stop(t+.2)},
 snare:(t,v=1)=>{mHit(t,.14,'bandpass',1900,.16*v,.8);mOsc('triangle',210,t,.08,.06*v)},
 brush:(t,v=1)=>mHit(t,.18,'bandpass',3200,.06*v,.6),
 hat:(t,v=1)=>mHit(t,.04,'highpass',7500,.06*v),
 shaker:(t,v=1)=>mHit(t,.06,'highpass',5200,.035*v),
 tom:(t,f=200,v=1)=>{let o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f*1.4,t);o.frequency.exponentialRampToValueAtTime(f,t+.12);o.connect(g).connect(mOut());mEnv(g,t,.003,.2*v,.22);o.start(t);o.stop(t+.25)},
 snap:(t,v=1)=>mHit(t,.03,'bandpass',2800,.1*v,2),
 bubble:(t)=>{let o=ac.createOscillator(),g=ac.createGain(),f=500+Math.random()*700;o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.2,t+.09);o.connect(g).connect(mOut());mEnv(g,t,.005,.05,.12);o.start(t);o.stop(t+.14)},
 // 小貓叫一聲「喵～」
 meow:(t,v=1)=>{let o=ac.createOscillator(),b=ac.createBiquadFilter(),g=ac.createGain(),f=720+Math.random()*120;o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.32,t+.12);o.frequency.linearRampToValueAtTime(f*.82,t+.4)
  b.type='bandpass';b.Q.value=3;b.frequency.setValueAtTime(1100,t);b.frequency.linearRampToValueAtTime(1900,t+.14);b.frequency.linearRampToValueAtTime(900,t+.4)
  o.connect(b).connect(g).connect(mOut());mEnv(g,t,.04,.09*v,.42,.12,true);o.start(t);o.stop(t+.45)}}

// ---------- 一小節的伴奏、鼓、旋律 ----------
function mBar(T,b,t0){
 const beat=60/T.bpm,n=T.chords.length,c=T.chords[b%n],ch=mChord(T,c),rep=Math.floor(b/n),M=T.meter
 const at=x=>{let sw=T.swing&&Math.abs(x%1-.5)<.01?beat/6:0;return t0+x*beat+sw}
 const root=mNote(T,c,-2),fifth=mNote(T,c+4,-2)
 // 伴奏
 if(T.acc==='waltz'){INST.bass(root,at(0),beat*.9);for(let k of [1,2])for(let m of ch)INST.pluck(m,at(k),beat*.5,.45)}
 else if(T.acc==='bounce'){[root,fifth,root,fifth].forEach((m,k)=>INST.bass(m,at(k),beat*.45));for(let k=0;k<4;k++)for(let m of ch)INST.pluck(m+12,at(k+.5),.2,.32)}
 else if(T.acc==='arp'){INST.pad(ch,at(0),beat*M);INST.bass(root,at(0),beat*M);let a=[ch[0],ch[1],ch[2],ch[0]+12,ch[2],ch[1]];a.forEach((m,k)=>INST.bell(m+12,at(k*.5),.4,.35))}
 else if(T.acc==='jazz'){let w=[root,mNote(T,c+2,-2),fifth,mNote(T,c+5,-2)];w.forEach((m,k)=>INST.bass(m,at(k),beat*.9,.9));for(let k of [0,1.5])for(let m of ch)INST.pluck(m,at(k),.25,.35)}
 else if(T.acc==='march'){[root,fifth,root,fifth].forEach((m,k)=>INST.bass(m,at(k),beat*.5));for(let k of [1,3])for(let m of ch)INST.pluck(m,at(k),.2,.35);INST.pad(ch,at(0),beat*M,.6)}
 else if(T.acc==='celesta'){INST.bass(root,at(0),beat*.9,.8);let a=[ch[0]+12,ch[1]+12,ch[2]+12];for(let k=0;k<3;k++)INST.bell(a[k],at(k+.5),.3,.3)}
 else if(T.acc==='oud'){INST.bass(root,at(0),beat*.5);INST.bass(root,at(1.5),beat*.5);INST.bass(fifth,at(2.5),beat*.5);for(let k of [.5,1,2,3,3.5])INST.pluck(ch[k%2?1:0],at(k),.2,.35);INST.pad(ch,at(0),beat*M,.5)}
 else if(T.acc==='harp'){INST.pad(ch,at(0),beat*M,.8);let a=[ch[0]-12,ch[1]-12,ch[2]-12,ch[0],ch[1],ch[2]];a.forEach((m,k)=>INST.pluck(m,at(k*.5),.6,.4))}
 else if(T.acc==='drive'){for(let k=0;k<8;k++)INST.bass(root+(k===7?7:0),at(k*.5),beat*.4,1.1);for(let k of [0,2])INST.pad(ch,at(k),beat*1.8,.9)}
 else if(T.acc==='arp16'){INST.pad(ch,at(0),beat*M,.7);INST.bass(root,at(0),beat*2);INST.bass(root,at(2),beat*2);let a=[ch[0],ch[1],ch[2],ch[1]];for(let k=0;k<16;k++)INST.pluck(a[k%4]+12,at(k*.25),.14,.28)}
 // 鼓
 const D=T.drums
 if(D==='shaker')for(let k=0;k<M;k++)INST.shaker(at(k),k?.7:1)
 else if(D==='pop'){for(let k=0;k<M;k++){if(k%2===0)INST.kick(at(k),.8);else INST.snare(at(k),.6);INST.hat(at(k+.5),.7)}}
 else if(D==='brush'){INST.kick(at(0),.5);for(let k of [1,3])INST.brush(at(k));for(let k=0;k<4;k++){INST.hat(at(k),.5);INST.hat(at(k+.5),.35)}}
 else if(D==='march'){INST.kick(at(0));INST.kick(at(2),.8);INST.snare(at(1),.7);INST.snare(at(3),.7);if(b%2)for(let k=0;k<4;k++)INST.snare(at(3+k*.25),.35)}
 else if(D==='tick')for(let k=1;k<M;k++)INST.hat(at(k),.6)
 else if(D==='darbuka'){INST.tom(at(0),110);INST.tom(at(1.5),110,.8);INST.tom(at(2.5),170,.7);INST.snap(at(1));INST.snap(at(3))}
 else if(D==='rock'){INST.kick(at(0));INST.kick(at(1.5),.8);INST.kick(at(2));for(let k of [1,3])INST.snare(at(k),.9);for(let k=0;k<8;k++)INST.hat(at(k*.5),.6)}
 else if(D==='bubble'&&Math.random()<.6)INST.bubble(at(Math.random()*M))
 // 旋律：第二遍換樂器、偶爾高八度
 let lead=rep%2&&T.lead2?T.lead2:T.lead,oct=rep%4===3&&T.lead2?1:0
 for(let e of T.bars[b%n])INST[lead](mNote(T,e.deg,oct,e.acc),at(e.at),e.d*beat)
 if(T.meow&&b%n===0&&Math.random()<.7)INST.meow(at(M-.6))
}

// ---------- 選曲、換曲、排程 ----------
function bgmWant(){
 if(typeof maps==='undefined'||!maps[mapId])return null
 if(mapId===2)return 'rift'
 if(typeof mobs!=='undefined'&&mobs.some(m=>m.boss&&!m.dead&&m.h>0&&Math.abs(m.x-x)<1100))return 'boss'
 let M=maps[mapId];return STYLE_BGM[M.style]||(M.town?'town':'field')}
function bgmTick(){
 if(ac?.state==='closed'||(window.blueAudioContext?.()&&ac!==window.blueAudioContext()))audio()
 if(!ac||ac.state!=='running'||typeof clock==='undefined')return
 let off=!BGM.on||document.hidden||window.blueAudioVisible?.()===false,now=ac.currentTime
 if(off){if(BGM.bus&&(BGM.theme||BGM.switching)){BGM.bus.gain.cancelScheduledValues(now);BGM.bus.gain.setTargetAtTime(0,now,.15);BGM.theme=null;BGM.switching=0}return}
 let w=bgmWant();if(!w)return
 // 想換的曲子要穩定 1 秒才換，避免王忽遠忽近一直切
 if(w!==BGM.want){BGM.want=w;BGM.wantAt=BGM.map!==mapId?now-9:now}
 BGM.map=mapId
 if(w!==BGM.theme&&!BGM.switching&&(now-BGM.wantAt>1||!BGM.theme)){
  let g=mOut().gain;g.cancelScheduledValues(now);g.setTargetAtTime(0,now,.18);BGM.switching=now+(BGM.theme?.7:.05)}
 if(BGM.switching&&now>=BGM.switching){BGM.switching=0;BGM.theme=BGM.want;BGM.bar=0;BGM.next=now+.08;let g=mOut().gain;g.cancelScheduledValues(now);g.setValueAtTime(0,now);g.linearRampToValueAtTime(BGM.vol,now+1.2)}
 let T=MUSIC[BGM.theme];if(!T||BGM.switching)return
 if(BGM.next<now-1)BGM.next=now+.08
 while(BGM.next<now+.5){try{mBar(T,BGM.bar,BGM.next)}catch(e){}BGM.next+=T.meter*60/T.bpm;BGM.bar++}}
setInterval(bgmTick,60)
// iPhone／Safari：要「手指放開」的那一下才准出聲音，而且靜音開關會擋掉網頁聲音。
// 每次點擊、放開手指、按鍵都喚醒一次音訊；並告訴 Safari 這是音樂播放，靜音開關打開也照樣播。
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
function audioUnlock(){window.gameAudioUnlock?.()}
function bgmResetPlayback(){
 if(BGM.bus){try{let g=BGM.bus.gain,t=BGM.bus.context.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(0,t);BGM.bus.disconnect()}catch{}}
 BGM.bus=null;BGM.noise=null;BGM.theme=null;BGM.want=null;BGM.switching=0;BGM.next=0
}
window.addEventListener('blueaudiobackground',bgmResetPlayback)
window.addEventListener('blueaudioforeground',()=>{bgmResetPlayback();audioUnlock()})
window.addEventListener('blueaudiocontextchange',bgmResetPlayback)
// 設定面板：背景音樂開關與音量（遊戲總音量、靜音在 Jack 做的同一個面板裡）
function bgmSave(){try{localStorage.setItem('blue-bgm',BGM.on?'on':'off');localStorage.setItem('blue-bgm-vol',BGM.level)}catch{}}
function bgmToggle(){BGM.on=!BGM.on;if(BGM.on)audioUnlock();bgmSave()}
function bgmSetLevel(v){BGM.level=Math.max(0,Math.min(100,Number(v)||0));BGM.vol=.5*BGM.level/100;bgmSave();if(ac&&BGM.bus&&BGM.theme&&!BGM.switching)BGM.bus.gain.setTargetAtTime(BGM.vol,ac.currentTime,.05)}
function bgmHTML(){let T=MUSIC[BGM.theme];return '<div class="settings-card"><div class="settings-line"><b>背景音樂</b><output id="bgm-value">'+BGM.level+'%</output></div><input id="bgm-volume" aria-label="背景音樂音量" type="range" min="0" max="100" step="5" value="'+BGM.level+'"><div class="settings-line"><small>'+(BGM.on&&T?'正在播放：'+T.name:BGM.on?'到下一張地圖就會開始播放':'背景音樂已關閉')+'</small><button class="ghost" data-bgm-toggle>'+(BGM.on?'關閉音樂':'開啟音樂')+'</button></div></div>'}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='bgm-volume'){bgmSetLevel(e.target.value);let l=document.getElementById('bgm-value');if(l)l.textContent=BGM.level+'%'}})
