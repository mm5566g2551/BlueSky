// 背景音樂：四首輪播（隨機順序、不連續重複），淡入淡出；音量、開關沿用設定裡的「背景音樂」
// 原本合成的背景音樂停掉，改放這幾首
const BGM_LIST=[['assets/music/bgm1.mp3','貓咪冒險團'],['assets/music/bgm2.mp3','貓咪 RPG 打怪冒險'],['assets/music/bgm3.mp3','貓咪冒險團（二）'],['assets/music/bgm4.mp3','貓咪 RPG 打怪冒險（二）']]
// 主城音樂也走已被使用者解鎖的 WebAudio，不再額外要求 HTML Audio autoplay。
// 僅保留當前歌曲的解碼緩衝；離開主城／關音樂時保留播放位置。
const BGM2={i:-1,order:[],buf:null,src:null,gain:null,ctx:null,offset:0,at:0,loading:false,epoch:0,retryAt:0}
function bgm2Next(){if(!BGM2.order.length){let o=BGM_LIST.map((_,i)=>i);for(let i=o.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}if(o[0]===BGM2.i&&o.length>1)[o[0],o[1]]=[o[1],o[0]];BGM2.order=o}BGM2.i=BGM2.order.shift();return BGM_LIST[BGM2.i]}
const BGM_GAIN=[1,.6,1,.66]
const bgm2Vol=()=>!BGM.on||document.hidden||window.blueAudioVisible?.()===false||!bgmTown()?0:Math.min(1,BGM.level/100*.3*(BGM_GAIN[BGM2.i]??1))
function bgm2Pause(){let src=BGM2.src;if(!src)return;BGM2.src=null;let C=BGM2.ctx;BGM2.offset=Math.min(BGM2.buf?.duration||0,BGM2.offset+Math.max(0,C.currentTime-BGM2.at));src.onended=null;try{src.stop();src.disconnect()}catch{}}
async function bgm2Play(next=false){
 if(next){bgm2Pause();BGM2.epoch++;BGM2.buf=null;BGM2.loading=false;BGM2.offset=0;bgm2Next()}
 if(!bgm2Vol())return;let C=audio();if(!C||C.state!=='running'||BGM2.src||BGM2.loading||performance.now()<BGM2.retryAt)return
 if(BGM2.ctx!==C){BGM2.ctx=C;BGM2.gain=C.createGain();BGM2.gain.gain.value=0;BGM2.gain.connect(C.destination)}
 if(BGM2.i<0)bgm2Next()
 if(!BGM2.buf){let epoch=++BGM2.epoch;BGM2.loading=true;try{let r=await fetch(BGM_LIST[BGM2.i][0]);if(!r.ok)throw Error('music file');let buf=await C.decodeAudioData(await r.arrayBuffer());if(epoch!==BGM2.epoch)return;BGM2.buf=buf}catch(e){if(epoch===BGM2.epoch){BGM2.retryAt=performance.now()+3000;bgm2Next()}return}finally{if(epoch===BGM2.epoch)BGM2.loading=false}}
 if(BGM2.ctx!==C||!bgm2Vol()||C.state!=='running'||BGM2.src||!BGM2.buf)return
 if(BGM2.offset>=BGM2.buf.duration)BGM2.offset=0
 let src=C.createBufferSource();src.buffer=BGM2.buf;src.connect(BGM2.gain);BGM2.src=src;BGM2.at=C.currentTime
 src.onended=()=>{if(BGM2.src!==src)return;BGM2.src=null;try{src.disconnect()}catch{};bgm2Play(true)}
 let g=BGM2.gain.gain;g.cancelScheduledValues(C.currentTime);g.setValueAtTime(0,C.currentTime);g.setTargetAtTime(bgm2Vol(),C.currentTime,.18)
 try{src.start(0,BGM2.offset)}catch{BGM2.src=null;try{src.disconnect()}catch{};BGM2.retryAt=performance.now()+1000}
}
function bgm2Recover(){bgm2Pause();BGM2.epoch++;BGM2.loading=false;BGM2.retryAt=0;if(!document.hidden)bgm2Play()}
window.addEventListener('blueaudiobackground',()=>{bgm2Pause();BGM2.epoch++;BGM2.loading=false})
window.addEventListener('blueaudioforeground',bgm2Recover)
window.addEventListener('blueaudiocontextchange',()=>{bgm2Pause();BGM2.epoch++;BGM2.loading=false;BGM2.retryAt=0})
setInterval(()=>{if(BGM2.ctx?.state==='closed'||(BGM2.ctx&&window.blueAudioContext?.()!==BGM2.ctx))bgm2Pause();let v=bgm2Vol();if(!v){bgm2Pause();return}if(!BGM2.src){bgm2Play();return}let C=BGM2.ctx,g=BGM2.gain.gain;g.setTargetAtTime(v,C.currentTime,.12)},150)
// 主城放這幾首；野外島、大遠征照地圖風格放原本合成的音樂
const bgmTown=()=>typeof hubOn==='function'&&hubOn()&&!(typeof fieldFrame!=='undefined'&&fieldFrame)&&!(typeof exFrame!=='undefined'&&exFrame)
{const _w=bgmWant;bgmWant=function(){if(bgmTown())return null;if(typeof exFrame!=='undefined'&&exFrame)return 'magic';return _w()}}
setInterval(()=>{if(bgmTown()&&(BGM.theme||BGM.switching)&&typeof ac!=='undefined'&&ac&&BGM.bus){try{BGM.bus.gain.cancelScheduledValues(ac.currentTime);BGM.bus.gain.setTargetAtTime(0,ac.currentTime,.25)}catch{}BGM.theme=null;BGM.want=null;BGM.switching=0}
 if(!bgmTown()&&BGM.on&&typeof audio==='function'&&!(typeof ac!=='undefined'&&ac))try{audio()}catch{}},200)
{const _t=bgmToggle;bgmToggle=function(){_t();if(BGM.on)bgm2Play(false)}}
bgmHTML=function(){let T=MUSIC[BGM.theme],t=bgmTown()?(BGM2.i>=0?BGM_LIST[BGM2.i][1]:''):(T?T.name:'');return '<div class="settings-card"><div class="settings-line"><b>背景音樂</b><output id="bgm-value">'+BGM.level+'%</output></div><input id="bgm-volume" aria-label="背景音樂音量" type="range" min="0" max="100" step="5" value="'+BGM.level+'"><div class="settings-line"><small>'+(BGM.on?(t?'正在播放：'+t:'點一下畫面就會開始播放'):'背景音樂已關閉')+'</small><span><button class="ghost" data-bgm-toggle>'+(BGM.on?'關閉音樂':'打開音樂')+'</button></span></div></div>'}
document.addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-bgm-skip]');if(b){e.stopPropagation();bgm2Play(true);setTimeout(()=>{try{display()}catch{}},300)}},true)
