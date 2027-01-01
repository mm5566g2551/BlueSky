// 3D 角色與怪物：動作、裝備外觀、每幀同步。模型在 catkit.js。
// 角度慣例：手腳 0 = 朝下，負值 = 往前；武器 gw 是「刃尖的方向」，-π/2 = 正前方，-π = 正上方。
let R3=null
const FACE=.82,HS=1.06
function init3D(){
 try{
  const T=THREE,cv=document.querySelector('#actors'),ren=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})
  Cat.init()
  const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1600,900,0,1,4000);cam.position.z=1500;Cat.light(scene)
  R3={T,ren,scene,cam,hero:null,key:'',duo:null,npcs:[],mobT:{},shadowMat:new T.MeshBasicMaterial({color:0x3a2430,transparent:true,opacity:.22,depthWrite:false})}
  size3D()
 }catch(e){R3=null;console.warn('WebGL 無法使用，改用 2D 角色',e)}
}
function size3D(){if(!R3)return;R3.ren.setPixelRatio(1);let k=Math.min(2,Math.max(1,stageScale*(window.devicePixelRatio||1)));R3.ren.setSize(Math.round(VW*k),Math.round(900*k),false);R3.cam.right=VW;R3.cam.updateProjectionMatrix()}
function rig3D(o){let r=Cat.build(o),s=new R3.T.Mesh(new R3.T.CircleGeometry(27,24),R3.shadowMat);s.scale.y=.24;s.position.set(0,2,-160);r.root.add(s);r.sh=s;r.ph=Math.random()*9;R3.scene.add(r.root);return r}
function drop3D(r){if(r){R3.scene.remove(r.root);Cat.dispose(r.root)}}
const kindOf=j=>{let p=jobPath(j);return p[1]||'human'}
function gearSets(){let e={};for(let [s] of SLOTS)if(gear[s])e[s]=setOf(gear[s]);return e}
function heroOpt(previewBack=false){let look=typeof cashLook==='function'?cashLook():{};if(!previewBack){delete look.cosCape;let id=typeof cash!=='undefined'&&cash.on.cape;if(id&&cash.owned.includes(id))look.cosCape=id}return {kind:kindOf(job),job,tier:JOBS[job].tier,girl:pick===1,eq:gearSets(),rar:gear.weapon?gear.weapon.r:0,...look}}

// ---------- 動作 ----------
const A0={aR:-.4,zR:.3,aL:-.12,zL:.42,lR:0,lL:0,lean:0,y:0,hx:0,hz:0,tw:0,gw:-2.35,gl:-2.2,tail:0,cape:0,draw:0,back:0}
const pz=o=>Object.assign({},A0,o)
function lp(a,b,f){let o={};for(let k in a)o[k]=a[k]+(b[k]-a[k])*f;return o}
function kf(K,u){for(let i=1;i<K.length;i++)if(u<=K[i][0])return lp(K[i-1][1],K[i][1],ease((u-K[i-1][0])/(K[i][0]-K[i-1][0])));return K[K.length-1][1]}
// 劍與木劍：下劈、上挑、突刺、跳步重砸、空中斬
const SW=[
 [[0,pz({})],[.18,pz({aR:-2.9,zR:.15,gw:-3.9,aL:-.9,lean:-.16,lR:.35,lL:-.25,tw:-.4,hx:-.08})],[.42,pz({aR:-.75,zR:.05,gw:-.95,aL:.7,lean:.36,lR:.7,lL:-.85,tw:.45,tail:.5,cape:.7})],[1,pz({})]],
 [[0,pz({})],[.16,pz({aR:.55,gw:.5,aL:-1.1,lean:.3,lR:.6,lL:-.6,tw:-.55})],[.42,pz({aR:-2.7,gw:-3.1,aL:.8,lean:-.2,y:5,lR:.35,lL:-.45,tw:.4,tail:-.4,cape:.4})],[1,pz({})]],
 [[0,pz({})],[.18,pz({aR:.7,gw:-1.5,aL:-1.3,lean:-.08,lR:.5,lL:-.2,tw:-.7})],[.4,pz({aR:-1.5,zR:0,gw:-1.57,aL:.9,lean:.34,lR:.95,lL:-1,tw:.55,tail:.7,cape:.9})],[1,pz({})]],
 [[0,pz({})],[.26,pz({aR:-3.1,zR:.1,gw:-4.2,aL:-2.8,zL:.2,lean:-.32,y:13,lR:.6,lL:-.7,hx:-.15,tw:-.25})],[.46,pz({aR:-.55,zR:0,gw:-.8,aL:-.5,lean:.58,lR:.95,lL:-1.05,tw:.35,hx:-.3,tail:.9,cape:1.1})],[1,pz({})]],
 [[0,pz({lR:.6,lL:-.8})],[.2,pz({aR:-2.9,gw:-4,lR:.7,lL:-.9,tw:-.5})],[.46,pz({aR:-.3,gw:-.5,aL:.9,lean:.45,lR:.8,lL:-1.1,tw:.6,tail:.8})],[1,pz({lR:.6,lL:-.8})]]]
// 雙爪：左右交替
const CL=[
 [[0,pz({})],[.2,pz({aR:-2.6,zR:.6,gw:-2.9,aL:.6,gl:-.4,lean:-.1,tw:-.5})],[.42,pz({aR:-.7,zR:-.2,gw:-1,aL:.9,gl:.1,lean:.42,lR:.8,lL:-.9,tw:.6,tail:.6})],[1,pz({})]],
 [[0,pz({})],[.2,pz({aL:-2.6,zL:.6,gl:-2.9,aR:.6,gw:-.4,lean:-.1,tw:.5})],[.42,pz({aL:-.7,zL:-.2,gl:-1,aR:.9,gw:.1,lean:.42,lL:.8,lR:-.9,tw:-.5,tail:.6})],[1,pz({})]],
 [[0,pz({})],[.2,pz({aR:.7,aL:.7,gw:-1.4,gl:-1.4,lean:-.05,tw:0})],[.4,pz({aR:-1.5,aL:-1.5,zR:0,zL:0,gw:-1.57,gl:-1.57,lean:.5,lR:1,lL:-1,tail:.8})],[1,pz({})]],
 [[0,pz({})],[.26,pz({aR:-2.9,aL:-2.9,zR:.6,zL:.6,gw:-3.2,gl:-3.2,y:16,lean:-.25,lR:.7,lL:.5,hx:-.1})],[.46,pz({aR:-.6,aL:-.6,zR:-.3,zL:-.3,gw:-.9,gl:-.9,lean:.62,lR:1,lL:-1,hx:-.3,tail:1})],[1,pz({})]],SW[4]]
// 弓：舉弓、拉弦、放箭後仰
const BW=[0,1,2,3,4].map(i=>[[0,pz({})],[.28,pz({aL:-1.6,zL:-.02,aR:-1.45,zR:.35,draw:1,lean:i===3?-.16:-.04,lR:.45,lL:-.45,y:i===3?7:0,tw:.2,hx:0})],[.33,pz({aL:-1.6,zL:-.02,aR:-.9,zR:.75,draw:0,lean:-.1,lR:.45,lL:-.45,y:i===3?7:0,tw:.25,tail:.6})],[1,pz({})]])
const ST=[SW[1],SW[0],SW[2],SW[3],SW[4]]
const CS=[[0,pz({})],[.28,pz({aR:-2.7,zR:.45,gw:-3.4,aL:-2.2,zL:.7,gl:-2.8,lean:-.14,y:5,lR:.25,lL:-.2,hx:-.12,tail:.4})],[.5,pz({aR:-1.5,zR:.1,gw:-2.1,aL:-1.6,zL:.1,gl:-1.7,lean:.24,lR:.6,lL:-.7,tw:.2,tail:.8,cape:.8})],[1,pz({})]]
// ---------- 新武器各自的動作（0–2 三連擊、3 跳步重擊、4 空中攻擊） ----------
const AN_TAU=Math.PI*2,AN_R0=pz({})
// 手槍：拔槍速射、轉槍射擊、蹲射、後跳連射、空中朝下射
const AN_GUN=[
 [[0,AN_R0],[.2,pz({aR:-1.57,zR:.05,gw:-1.57,aL:-.5,lean:.04,lR:.3,lL:-.25,tw:.15})],[.32,pz({aR:-1.95,zR:.05,gw:-2.15,aL:-.6,lean:-.1,lR:.3,lL:-.25,tw:.1,hx:-.05})],[1,AN_R0]],
 [[0,AN_R0],[.22,pz({aR:-1.2,zR:.4,gw:-2.35-AN_TAU,aL:-.4,lean:-.05,tw:-.3})],[.3,pz({aR:-1.57,zR:.05,gw:-1.57-AN_TAU,aL:-.5,lean:.08,tw:.25,lR:.4,lL:-.3})],[.4,pz({aR:-1.9,gw:-2.1-AN_TAU,lean:-.08,tw:.2,lR:.4,lL:-.3})],[1,AN_R0]],
 [[0,AN_R0],[.22,pz({aR:-1.57,zR:0,gw:-1.57,aL:-1.3,zL:-.1,gl:-1.5,y:-9,lR:1.15,lL:-.25,lean:.12,tw:.45})],[.34,pz({aR:-1.85,gw:-2,aL:-1.4,y:-9,lR:1.15,lL:-.25,lean:-.02,tw:.4})],[1,AN_R0]],
 [[0,AN_R0],[.24,pz({aR:-1.35,zR:.1,gw:-1.3,aL:-1.9,zL:.6,y:16,lean:-.32,lR:.9,lL:.5,hx:.1,tail:-.6,cape:-.5})],[.36,pz({aR:-1.9,gw:-2.2,aL:-1.9,zL:.6,y:16,lean:-.4,lR:.9,lL:.5,tail:-.6})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.2,pz({aR:-.85,zR:.05,gw:-.75,aL:-1.8,zL:.5,lR:.6,lL:-.8,lean:.2})],[.34,pz({aR:-1.2,gw:-1.3,aL:-1.8,zL:.5,lR:.6,lL:-.8,lean:.05})],[1,pz({lR:.6,lL:-.8})]]]
// 拳套：右直拳、左直拳、上勾拳、衝刺重拳、空中雙拳砸
const AN_GLV=[
 [[0,pz({aR:-1.4,zR:.5,aL:-1.9,zL:.35})],[.18,pz({aR:-1.62,zR:-.05,aL:-2.05,zL:.4,lean:.28,tw:.35,lR:.55,lL:-.5})],[.36,pz({aR:-1.62,zR:-.05,aL:-2.05,zL:.4,lean:.24,tw:.3,lR:.55,lL:-.5})],[1,AN_R0]],
 [[0,pz({aR:-1.9,zR:.35,aL:-1.4,zL:.5})],[.18,pz({aL:-1.62,zL:-.05,aR:-2.05,zR:.4,lean:.28,tw:-.35,lR:-.5,lL:.55})],[.36,pz({aL:-1.62,zL:-.05,aR:-2.05,zR:.4,lean:.24,tw:-.3,lR:-.5,lL:.55})],[1,AN_R0]],
 [[0,AN_R0],[.18,pz({aR:.45,zR:.2,aL:-1.9,zL:.4,y:-6,lean:.15,lR:.7,lL:-.5,tw:-.4})],[.38,pz({aR:-2.95,zR:.05,aL:-1.7,zL:.4,y:9,lean:-.22,lR:.3,lL:-.6,tw:.45,hx:-.15,tail:.6})],[1,AN_R0]],
 [[0,AN_R0],[.24,pz({aR:.9,aL:.9,zR:.3,zL:.3,y:-5,lean:-.15,lR:.4,lL:-.3,tw:-.6})],[.42,pz({aR:-1.6,zR:-.1,aL:.6,zL:.3,lean:.68,lR:1.1,lL:-1.15,tw:.75,hx:-.25,tail:1,cape:1.1})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.22,pz({aR:-3,aL:-3,zR:.15,zL:.15,lean:-.2,lR:.6,lL:-.8,hx:-.1})],[.42,pz({aR:-.55,aL:-.55,zR:-.1,zL:-.1,lean:.5,lR:.7,lL:-.9,tail:.8})],[1,pz({lR:.6,lL:-.8})]]]
// 長槍：弓步突刺、迴旋橫掃、上挑、躍起龍擊、空中下刺
const AN_SPR=[
 [[0,AN_R0],[.2,pz({aR:.35,zR:.2,gw:-1.57,aL:-1.2,zL:.1,gl:-1.5,lean:-.12,lR:.2,lL:-.2,tw:-.55})],[.4,pz({aR:-1.45,zR:0,gw:-1.57,aL:-1.5,lean:.42,lR:.95,lL:-1.05,tw:.35,tail:.6,cape:.8})],[1,AN_R0]],
 [[0,AN_R0],[.18,pz({aR:-2.4,zR:.6,gw:-3.6,aL:-.4,lean:-.1,tw:-.85,lR:.3,lL:-.3})],[.44,pz({aR:-1.3,zR:.9,gw:-.15,aL:-.6,lean:.3,tw:.95,lR:.6,lL:-.7,tail:.7,cape:.6})],[1,AN_R0]],
 [[0,AN_R0],[.18,pz({aR:.4,zR:.1,gw:-.9,aL:-.9,lean:.25,y:-5,lR:.7,lL:-.6,tw:-.3})],[.4,pz({aR:-2.3,zR:.1,gw:-2.65,aL:-.5,lean:-.2,y:8,lR:.3,lL:-.5,tw:.4,hx:-.12})],[1,AN_R0]],
 [[0,AN_R0],[.28,pz({aR:-3,zR:.2,gw:-4.1,aL:-2.6,zL:.4,y:20,lean:-.35,lR:.8,lL:.6,hx:-.2,tail:-.5,cape:-.6})],[.48,pz({aR:-.55,zR:0,gw:-.3,aL:-.6,lean:.65,lR:1,lL:-1.05,hx:-.3,tail:1,cape:1.2})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.2,pz({aR:-2.8,gw:-3.2,lR:.6,lL:-.8,lean:-.15})],[.44,pz({aR:-.45,zR:0,gw:-.2,aL:-1,lean:.5,lR:.8,lL:-1,tail:.7})],[1,pz({lR:.6,lL:-.8})]]]
// 鐮刀：大橫掃、反手上撩、扭身迴斬、躍起下劈、空中旋劈
const AN_SCY=[
 [[0,AN_R0],[.2,pz({aR:-2.4,zR:.5,gw:-3.7,aL:-1.1,lean:-.12,tw:-.75,lR:.3,lL:-.3,hx:-.05})],[.44,pz({aR:-.9,zR:.3,gw:-.55,aL:.5,lean:.32,tw:.85,lR:.7,lL:-.8,tail:.6,cape:.7})],[1,AN_R0]],
 [[0,AN_R0],[.18,pz({aR:.5,zR:.2,gw:.35,aL:-1,lean:.3,y:-4,tw:.5,lR:.6,lL:-.5})],[.42,pz({aR:-2.8,zR:.15,gw:-3.45,aL:.4,lean:-.22,y:6,tw:-.55,lR:.3,lL:-.5,tail:-.4})],[1,AN_R0]],
 [[0,AN_R0],[.16,pz({aR:-1.6,zR:1.1,gw:-1.2,aL:-1.6,zL:1.1,lean:.05,tw:-1.15,lR:.4,lL:-.4})],[.46,pz({aR:-1.5,zR:1.1,gw:-1.9,aL:-1.5,zL:1.1,lean:.18,tw:1.3,lR:-.4,lL:.5,tail:.9,cape:1})],[1,AN_R0]],
 [[0,AN_R0],[.26,pz({aR:-3.1,zR:.1,gw:-4.35,aL:-2.7,zL:.3,y:15,lean:-.3,lR:.6,lL:-.7,hx:-.15})],[.47,pz({aR:-.45,zR:0,gw:-.35,aL:-.4,lean:.62,lR:.95,lL:-1.05,hx:-.3,tail:.9,cape:1.1})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.2,pz({aR:-2.6,gw:-3.5,lR:.6,lL:-.8,tw:-.6})],[.46,pz({aR:-.5,gw:.25,aL:.8,lean:.45,lR:.8,lL:-1.1,tw:.7,tail:.8})],[1,pz({lR:.6,lL:-.8})]]]
// 十字弓：舉弓瞄準、腰射、蹲姿狙擊、跳射、空中朝下射
const AN_XBW=[
 [[0,AN_R0],[.22,pz({aR:-1.57,zR:.05,gw:-1.57,aL:-1.45,zL:-.15,lean:.02,lR:.35,lL:-.3,tw:.2,hx:.05})],[.34,pz({aR:-1.75,gw:-1.85,aL:-1.55,zL:-.15,lean:-.12,lR:.35,lL:-.3,tw:.15})],[1,AN_R0]],
 [[0,AN_R0],[.2,pz({aR:-1.15,zR:.25,gw:-1.45,aL:-.3,zL:.6,lean:.1,tw:.55,lR:.5,lL:-.4})],[.32,pz({aR:-1.3,gw:-1.75,aL:-.3,zL:.6,lean:-.04,tw:.5,lR:.5,lL:-.4})],[1,AN_R0]],
 [[0,AN_R0],[.24,pz({aR:-1.57,zR:0,gw:-1.57,aL:-1.5,zL:-.15,y:-10,lR:1.2,lL:-.2,lean:.18,hx:.08})],[.36,pz({aR:-1.72,gw:-1.82,aL:-1.55,y:-10,lR:1.2,lL:-.2,lean:.05})],[1,AN_R0]],
 [[0,AN_R0],[.26,pz({aR:-1.7,zR:.05,gw:-1.75,aL:-1.6,zL:-.1,y:17,lean:-.22,lR:.8,lL:.55,tail:-.5})],[.38,pz({aR:-1.95,gw:-2.1,aL:-1.7,y:17,lean:-.32,lR:.8,lL:.55,tail:-.5})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.22,pz({aR:-.95,gw:-.9,aL:-.9,zL:-.1,lR:.6,lL:-.8,lean:.25})],[.34,pz({aR:-1.15,gw:-1.2,aL:-1,lR:.6,lL:-.8,lean:.12})],[1,pz({lR:.6,lL:-.8})]]]
// 聖杖：高舉敲擊、掌推聖光、頭頂轉杖、躍起聖槌、空中下敲
const AN_HLY=[
 [[0,AN_R0],[.22,pz({aR:-3,zR:.1,gw:-3.14,aL:-1.6,zL:.5,lean:-.15,y:4,hx:-.15,lR:.2,lL:-.2})],[.44,pz({aR:-1,zR:.05,gw:-1.15,aL:-.6,lean:.35,lR:.65,lL:-.7,tail:.5,cape:.6})],[1,AN_R0]],
 [[0,AN_R0],[.2,pz({aR:-.6,zR:.4,gw:-2.6,aL:.3,zL:.2,lean:-.08,tw:-.4})],[.4,pz({aR:-.8,zR:.4,gw:-2.8,aL:-1.6,zL:-.05,lean:.32,tw:.45,lR:.6,lL:-.65,hx:-.05})],[1,AN_R0]],
 [[0,AN_R0],[.16,pz({aR:-2.8,zR:.3,gw:-3.14,aL:-2.2,zL:.6,y:6,hx:-.2})],[.6,pz({aR:-2.8,zR:.3,gw:-3.14-AN_TAU*1.5,aL:-2.2,zL:.6,y:6,hx:-.2,tail:.5})],[.75,pz({aR:-1.5,gw:-1.57-AN_TAU*2,aL:-1.2,lean:.25,lR:.5,lL:-.5})],[1,AN_R0]],
 [[0,AN_R0],[.28,pz({aR:-3.1,aL:-3.1,zR:.1,zL:.1,gw:-3.3,y:18,lean:-.3,lR:.7,lL:.5,hx:-.25})],[.48,pz({aR:-.7,aL:-.7,zR:0,zL:0,gw:-.75,lean:.6,lR:1,lL:-1.05,hx:-.3,tail:1,cape:1.1})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.22,pz({aR:-2.9,gw:-3.3,aL:-2,zL:.6,lR:.6,lL:-.8})],[.44,pz({aR:-.5,gw:-.4,aL:-1,lean:.45,lR:.8,lL:-1,tail:.7})],[1,pz({lR:.6,lL:-.8})]]]
// 靈珠杖：前推靈珠、繞圈畫符、雙手召喚、躍起砸地、空中下指
const AN_ORB=[
 [[0,AN_R0],[.22,pz({aR:-1.65,zR:.15,gw:-1.95,aL:-1.45,zL:.15,lean:.18,lR:.45,lL:-.4,tw:.2,hx:-.05})],[.36,pz({aR:-1.75,gw:-2.05,aL:-1.5,lean:.1,lR:.45,lL:-.4,tw:.15})],[1,AN_R0]],
 [[0,AN_R0],[.14,pz({aR:-1.1,zR:.6,gw:-2.35,aL:-.6,tw:-.3})],[.3,pz({aR:-2.6,zR:.3,gw:-2.35-AN_TAU*.5,aL:-1,zL:.5,tw:.3,y:3})],[.42,pz({aR:-1.6,zR:.1,gw:-2.35-AN_TAU,aL:-1.4,zL:.2,lean:.15,tw:.2})],[1,AN_R0]],
 [[0,AN_R0],[.26,pz({aR:-2.95,zR:.25,gw:-3.14,aL:-2.9,zL:.55,y:9,hx:-.25,lean:-.12,lR:.25,lL:-.25,tail:.6})],[.4,pz({aR:-2.4,zR:.4,gw:-2.6,aL:-2.3,zL:.8,y:7,hx:-.2,tail:.6})],[1,AN_R0]],
 [[0,AN_R0],[.28,pz({aR:-3,zR:.15,gw:-3.4,aL:-2.5,zL:.5,y:15,lean:-.28,lR:.6,lL:-.6,hx:-.2})],[.48,pz({aR:-.8,zR:0,gw:-.6,aL:-.4,zL:.6,y:-6,lean:.55,lR:1.05,lL:-.9,hx:-.25,tail:.9})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.22,pz({aR:-1.4,gw:-1.6,aL:-1.3,zL:.3,lR:.6,lL:-.8})],[.36,pz({aR:-1,gw:-.75,aL:-1.1,zL:.3,lean:.3,lR:.6,lL:-.8})],[1,pz({lR:.6,lL:-.8})]]]
// 沙漏杖：時鐘擺錘（左→右、右→左）、定格停時、跳起連轉、空中下指
const AN_HRG=[
 [[0,AN_R0],[.2,pz({aR:-2.3,zR:.2,gw:-3.7,aL:-.8,hz:.12,tw:-.3,lR:.2,lL:-.2})],[.42,pz({aR:-.85,zR:.15,gw:-1,aL:-.5,hz:-.12,lean:.25,tw:.35,lR:.55,lL:-.6,tail:.5})],[1,AN_R0]],
 [[0,AN_R0],[.2,pz({aR:-.6,zR:.2,gw:-.5,aL:-.9,hz:-.12,lean:.15,tw:.3,lR:.4,lL:-.4})],[.42,pz({aR:-2.5,zR:.2,gw:-3.8,aL:-.5,hz:.12,lean:-.12,tw:-.3,y:4,tail:-.4})],[1,AN_R0]],
 [[0,AN_R0],[.18,pz({aR:-2.9,zR:.15,gw:-3.14,aL:-1.55,zL:-.05,lean:-.05,y:3,hx:-.1})],[.3,pz({aR:-2.9,zR:.15,gw:-3.14,aL:-1.6,zL:-.05,lean:-.05,y:3,hx:-.1})],[.42,pz({aR:-1.4,gw:-1.57,aL:-.6,lean:.35,lR:.7,lL:-.75,tail:.6})],[1,AN_R0]],
 [[0,AN_R0],[.2,pz({aR:-2.6,zR:.4,gw:-2.35,aL:-2.2,zL:.6,y:14,lean:-.2,lR:.7,lL:.5})],[.5,pz({aR:-2.6,zR:.4,gw:-2.35-AN_TAU*2,aL:-2.2,zL:.6,y:16,lean:-.1,lR:.7,lL:.5,tail:.7})],[.62,pz({aR:-1.2,gw:-1.3-AN_TAU*2,aL:-1,lean:.45,lR:.9,lL:-1,tail:.8})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.22,pz({aR:-2.4,gw:-2.6,aL:-1.5,zL:.6,lR:.6,lL:-.8})],[.4,pz({aR:-.9,gw:-.7,aL:-1.2,zL:.5,lean:.35,lR:.6,lL:-.8})],[1,pz({lR:.6,lL:-.8})]]]
// 苦無：右反手斬、左反手斬、雙手連刺、後空翻踢斬、空中十字斬
const AN_KUN=[
 [[0,pz({aR:-.8,aL:-.8,gw:-.6,gl:-.6})],[.16,pz({aR:-2.1,zR:.8,gw:-.4,aL:-.7,gl:-.5,lean:-.05,tw:-.45})],[.36,pz({aR:-.7,zR:-.35,gw:.7,aL:-.9,gl:-.5,lean:.35,lR:.7,lL:-.75,tw:.55,tail:.5})],[1,AN_R0]],
 [[0,pz({aR:-.8,aL:-.8,gw:-.6,gl:-.6})],[.16,pz({aL:-2.1,zL:.8,gl:-.4,aR:-.7,gw:-.5,lean:-.05,tw:.45})],[.36,pz({aL:-.7,zL:-.35,gl:.7,aR:-.9,gw:-.5,lean:.35,lL:.7,lR:-.75,tw:-.55,tail:.5})],[1,AN_R0]],
 [[0,AN_R0],[.14,pz({aR:-1.57,zR:0,gw:-1.57-AN_TAU*.5,aL:-.7,gl:-.5,lean:.3,lR:.6,lL:-.6})],[.26,pz({aR:-.6,gw:-.5,aL:-1.57,zL:0,gl:-1.57-AN_TAU*.5,lean:.3,lR:-.6,lL:.6})],[.38,pz({aR:-1.57,zR:0,gw:-1.57-AN_TAU,aL:-1.57,zL:0,gl:-1.57-AN_TAU,lean:.45,lR:.8,lL:-.85,tail:.7})],[1,AN_R0]],
 [[0,AN_R0],[.22,pz({aR:-1.7,aL:-1.7,zR:1.25,zL:1.25,gw:-1.8,gl:-1.8,y:18,lean:-.55,lR:-1.25,lL:.55,hx:.2,tail:-.8})],[.44,pz({aR:-.5,aL:-.5,zR:-.25,zL:-.25,gw:.4,gl:.4,y:4,lean:.55,lR:.9,lL:-.95,hx:-.25,tail:.9})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.2,pz({aR:-2.7,aL:-2.7,zR:.95,zL:.95,gw:-3.2,gl:-3.2,lR:.6,lL:-.8,lean:-.15})],[.42,pz({aR:-.45,aL:-.45,zR:-.45,zL:-.45,gw:-.2,gl:-.2,lean:.5,lR:.7,lL:-.9,tail:.8})],[1,pz({lR:.6,lL:-.8})]]]
// 雙刀：X 字交叉斬、雙刀橫掃、雙刀上撩、拔刀衝斬、空中迴旋斬
const AN_BLD=[
 [[0,AN_R0],[.2,pz({aR:-2.8,aL:-2.8,zR:-.35,zL:-.35,gw:-3.7,gl:-3.5,lean:-.15,y:3,lR:.2,lL:-.2})],[.42,pz({aR:-.6,aL:-.6,zR:.95,zL:.95,gw:-.4,gl:-.4,lean:.38,lR:.7,lL:-.8,tail:.6,cape:.7})],[1,AN_R0]],
 [[0,AN_R0],[.18,pz({aR:-1.6,zR:1.2,gw:-1.3,aL:-1.6,zL:-.25,gl:-1.6,tw:-.85,lean:.05,lR:.35,lL:-.3})],[.42,pz({aR:-1.6,zR:-.25,gw:-1.8,aL:-1.6,zL:1.2,gl:-1.3,tw:.95,lean:.25,lR:.6,lL:-.7,tail:.7,cape:.6})],[1,AN_R0]],
 [[0,AN_R0],[.18,pz({aR:.55,aL:.45,zR:.3,zL:.3,gw:.5,gl:.4,y:-6,lean:.3,lR:.75,lL:-.6})],[.42,pz({aR:-2.9,aL:-2.7,zR:.35,zL:.35,gw:-3.3,gl:-3.1,y:9,lean:-.25,lR:.3,lL:-.55,hx:-.15,tail:-.4})],[1,AN_R0]],
 [[0,AN_R0],[.26,pz({aR:.9,aL:.95,zR:.2,zL:.2,gw:.85,gl:.9,y:-7,lean:-.08,lR:.55,lL:-.35,tw:-.25})],[.36,pz({aR:-1.55,zR:0,gw:-1.57,aL:-1.05,zL:.15,gl:-1.25,lean:.7,lR:1.15,lL:-1.2,tw:.35,hx:-.25,tail:1,cape:1.2})],[1,AN_R0]],
 [[0,pz({lR:.6,lL:-.8})],[.2,pz({aR:-2.9,gw:-3.8,aL:-1,gl:-.8,lR:.6,lL:-.8,tw:-.5})],[.44,pz({aR:-.4,gw:-.2,aL:-2.3,gl:-2.8,lean:.45,lR:.8,lL:-1.1,tw:.6,tail:.8})],[1,pz({lR:.6,lL:-.8})]]]
const SETS_A={wood:SW,sword:SW,staff:ST,bow:BW,claw:CL,gun:AN_GUN,glove:AN_GLV,spear:AN_SPR,scythe:AN_SCY,xbow:AN_XBW,holy:AN_HLY,orb:AN_ORB,hourglass:AN_HRG,kunai:AN_KUN,blades:AN_BLD}
// 待機姿勢
const AN_REST={staff:{gw:-3.05,zR:.42,aR:-.55},holy:{gw:-3.05,zR:.42,aR:-.55},orb:{gw:-2.9,zR:.4,aR:-.7},hourglass:{gw:-3,zR:.42,aR:-.6},bow:{aL:-.45,zL:.35,aR:-.1},
 claw:{aR:-1.1,zR:.5,gw:-1.9,aL:-.2,zL:.9,gl:-1,lean:.18},kunai:{aR:-.6,zR:.7,gw:.9,aL:-.6,zL:.7,gl:.9,lean:.22},blades:{aR:-.6,aL:-.55,gw:-2.6,gl:-2.5,zR:.45,zL:.45,lean:.05},
 glove:{aR:-1.35,zR:.5,aL:-1.55,zL:.4,lean:.08},gun:{aR:-.5,zR:.35,gw:-2.7},xbow:{aR:-.85,zR:.15,gw:-1.75,aL:-.7,zL:.1},spear:{aR:-.45,zR:.3,gw:-2.9},scythe:{aR:-.5,zR:.35,gw:-3.1}}
// 轉圈的武器：和待機角度差超過半圈時取最短路徑，收招時才不會倒轉回去
const wrapA=(a,b)=>b+((a-b+Math.PI)%AN_TAU+AN_TAU)%AN_TAU-Math.PI
const AK=w=>SETS_A[w]?w:'sword'
const DUAL=w=>['claw','kunai','blades','glove'].includes(w)
function catPose(t,wk){
 wk=AK(wk)
 let m=motion,u=m?(clock-m.start)/m.len:1,P,k=Math.min(1,Math.abs(vx)/maxRun())
 const rest=AN_REST[wk]||{}
 if(climb){let p=y*.07;P=pz({aR:-2.9+.45*Math.sin(p),aL:-2.9-.45*Math.sin(p),zR:.12,zL:.12,lR:-.35+.5*Math.sin(p),lL:-.35-.5*Math.sin(p),back:1,tail:.3*Math.sin(p),gw:0,gl:0})}
 else if(dash>0)P=pz({aR:-1.4,aL:-1.4,lR:-1.35,lL:-1.35,lean:.7,hx:.3,gw:-1.2,gl:-1.2,tail:1})
 else if(plunge)P=pz({aR:-.5,zR:0,aL:-2.5,gw:-.1,gl:-.1,lean:.22,lR:-.9,lL:-.5,tail:-1,cape:-.6})
 else if(jumps)P=vel<0?pz({...rest,aR:-1.9,zR:.6,aL:-2.3,zL:.6,lR:.45,lL:-.95,lean:.06,tail:-.6,hx:-.1,cape:-.3}):pz({...rest,aR:-2.3,zR:.95,aL:-2.4,zL:.95,lR:-.35,lL:.3,lean:.1,tail:.8,hx:.1,cape:1.1})
 else{
  let s=Math.sin(stride),b=Math.sin(t*2.6)
  P=lp(pz({...rest,y:b*.5,hz:b*.02,aL:(rest.aL??A0.aL)+b*.05,tail:Math.sin(t*1.7)*.3}),pz({...rest,lR:-1.0*s,lL:1.0*s,aR:.75*s-.35,aL:-.75*s-.35,zR:.22,zL:.22,lean:.26,y:Math.abs(Math.cos(stride))*5,hx:-.12,hz:s*.05,tw:s*.12,gw:['staff','holy','orb','hourglass'].includes(wk)?-2.7:-2.2+.5*s,gl:-2.2-.5*s,tail:.6+Math.sin(stride*2)*.25,cape:.9}),k)
  let L=clock-landT;if(L<.17){let d=Math.min(1,landV/1200)*(1-L/.17);P.lean+=.3*d;P.sq=.2*d;P.aR-=.5*d;P.aL-=.5*d}
 }
 if(m&&u<1&&!plunge){
  let A=m.kind>=5?kf(CS,u):kf(SETS_A[wk][Math.min(4,m.kind)],u);A.gw=wrapA(A.gw,P.gw);A.gl=wrapA(A.gl,P.gl);let w=u<.12?ease(u/.12):u>.75?1-ease((u-.75)/.25):1
  let legs=[P.lR,P.lL];P=Object.assign({sq:P.sq},lp(P,Object.assign({},A),w));if(jumps||(k>.5&&m.kind>=5))[P.lR,P.lL]=legs
 }
 if(inv>.45&&inv<.65)P=lp(P,pz({lean:-.36,aR:-1.6,aL:-1.8,zR:.9,zL:.9,hx:-.25}),.8)
 return P}
// 直立握持的武器：抵銷手臂外張造成的內倒，杖頭不會往臉靠
const UPW={staff:1.25,holy:1.25,orb:1.2,hourglass:1.2,gun:.6}
// 防穿模：武器當成一條線段、頭當成球，撞到就把那隻手往外張開直到不碰頭
const _cv=[],CV=()=>_cv.length?_cv.pop():new THREE.Vector3(),CVr=(...v)=>_cv.push(...v)
function wSeg(r,i){let w=r.w[i],L=w.userData.len||40;if(w.userData.seg)return {a:new THREE.Vector3(...w.userData.seg[0]),b:new THREE.Vector3(...w.userData.seg[1]),th:w.userData.th||4};return {a:new THREE.Vector3(0,L*.3,0),b:new THREE.Vector3(0,L,0),th:w.userData.th||{orb:11,hourglass:9,glove:9,bow:7,xbow:7,holy:5,staff:4}[r.wk]||3}}
function segD(p,a,b){let ab=CV().subVectors(b,a),ap=CV().subVectors(p,a),t=Math.max(0,Math.min(1,ap.dot(ab)/(ab.lengthSq()||1))),q=CV().copy(a).addScaledVector(ab,t),d=q.distanceTo(p);CVr(ab,ap,q);return d}
function unclip(r,P){let hc=r.hd.children[0];if(!hc)return
 let c=CV(),sc=CV(),A=CV(),B=CV(),done=false;r._fz=r._fz||[0,0];r._fx=r._fx||[0,0]
 for(let i of [0,1]){let w=r.w[i];if(!w)continue
  if(!done){r.root.updateMatrixWorld(true);done=true}
  let sg=wSeg(r,i),arm=r.arm[i],z0=arm.rotation.z,x0=w.rotation.x,wz0=w.rotation.z,sgn=i?1:-1,tz=0,tx=0
  c.setFromMatrixPosition(hc.matrixWorld);sc.setFromMatrixScale(hc.matrixWorld);let R=(24+sg.th)*sc.x
  const hit=()=>{arm.updateMatrixWorld(true);A.copy(sg.a).applyMatrix4(w.matrixWorld);B.copy(sg.b).applyMatrix4(w.matrixWorld);return segD(c,A,B)<R}
  if(hit()){let ok=false,best=-1
   for(let k=1;k<=14&&!ok;k++)for(const m of [0,1,2]){
    let dz=m===0?sgn*.12*k:sgn*.05*k,dx=m===1?.22*k:m===2?-.22*k:0
    arm.rotation.z=z0+dz;w.rotation.x=x0+dx
    if(!hit()){ok=true;tz=dz;tx=dx;break}let d=segD(c,A,B);if(d>best){best=d;tz=dz;tx=dx}}}
  // 平滑過渡，避免一幀一幀跳動
  let k=r.noSmooth?1:.4;r._fz[i]+=(tz-r._fz[i])*k;r._fx[i]+=(tx-r._fx[i])*k
  arm.rotation.z=z0+r._fz[i];w.rotation.x=x0+r._fx[i];w.rotation.z=wz0}
 CVr(c,sc,A,B)}
function poseCat(r,P,face,px,py,s,z,grounded=true){
 const t=performance.now()/1000+r.ph,q=P.sq||0
 r.root.position.set(px,py,z);r.root.scale.setScalar(s)
 let want=P.back?Math.PI:face*(FACE+P.tw);if(r.fy==null)r.fy=want;r.fy+=(want-r.fy)*.38;r.yaw.rotation.y=r.fy
 r.leg[0].rotation.x=P.lR;r.leg[1].rotation.x=P.lL
 let lift=grounded?24-24*Math.max(Math.cos(P.lR),Math.cos(P.lL)):0
 r.body.position.y=-40-lift*.9+P.y;r.body.scale.set(1+q*.5,1-q,1+q*.5)
 r.to.rotation.x=P.lean;r.hd.rotation.set(P.hx-P.lean*.6,0,P.hz)
 r.arm[0].rotation.set(P.aR,0,-P.zR);r.arm[1].rotation.set(P.aL,0,P.zL)
 for(let i of [0,1]){let w=r.w[i];if(!w)continue;let a=i?P.aL:P.aR
  if(r.wk==='bow')w.rotation.set(-a-P.lean,P.draw>.05||P.lR>.3?0:.7,0);else w.rotation.set(Math.PI+(i?P.gl:P.gw)-a,0,UPW[r.wk]?(i?-1:1)*(i?P.zL:P.zR)*UPW[r.wk]:0)}
 if(r.w&&r.hd&&!r.noClip&&r.wk!=='glove')unclip(r,P)
 if(r.arrow)r.arrow.visible=P.draw>.3
 if(r.shield)r.shield.rotation.set(-P.aL*.9,.25,0)
 if(r.tail)r.tail.visible=!P.noTail
 if(r.cape)r.cape.visible=!P.noCape
 if(r.capeTailRing)r.capeTailRing.visible=!P.noCape&&!P.noTail
 if(r.shield)r.shield.visible=!P.noShield
 if(r.tail)r.tail.rotation.set(-.12-P.tail*.32+Math.sin(t*2.1)*.05,Math.sin(t*2.3)*.16,Math.sin(t*1.8)*.1+P.tail*.12)
 if(r.cape&&!r.newBack)r.cape.rotation.x=P.cape*.75+Math.sin(t*5)*.05*(1+P.cape)
 if(r.scarf){if(r.back)r.scarf.rotation.set(0,Math.sin(t*4)*.18,-P.cape*.25+Math.sin(t*5.5)*.14);else r.scarf.rotation.set(-P.cape*.35,0,Math.sin(t*4)*.08)}
 if(r.newBack&&r.cape.visible){if(r.tail){r.tail.rotation.x=Math.min(-.1,r.tail.rotation.x);r.tail.rotation.z=r.tail.rotation.z*.4-.24*(r.d.ts||1)}if(r.scarf&&r.back){r.scarf.rotation.y+=.75;r.scarf.scale.setScalar(.83)}Cat.fitBack(r)}
}

// ---------- 怪物 ----------
const MOBEAR={pear:[30,84,'#f58830'],wisp:[20,96,'#5b6cff'],slime:[27,58,'#3f9f5e'],shroom:[24,70,'#f0605a'],bee:[13,68,'#ffc93a'],crab:[28,54,'#f0654a'],fish:[13,72,'#58a8e0'],button:[17,76,'#6fc0d8']}
function mobModel(type,boss){
 const g=new R3.T.Group,B=(c,...a)=>Cat.ball(g,c,...a),add=(...a)=>Cat.add(g,...a),T=R3.T,PI=Math.PI
 const E=(ex,ey,ez,s=1)=>{for(let k of [-1,1]){B('#2a1a28',k*ex,ey,ez,4.6*s,6.6*s,2.4*s,0);B('#ffffff',k*ex-1.5*s,ey+2.5*s,ez+1.9*s,1.8*s,2.2*s,.9*s,0)}},blush=(bx,by,bz)=>{for(let k of [-1,1])B('#ff8a90',k*bx,by,bz,4.4,2.4,1.4,0)}
 if(typeof MOBM!=='undefined'&&MOBM[type])MOBM[type]({g,B,add,E,blush,T,boss})
 else if(type==='pear'){let c=boss?'#9a4ad6':'#f58830';B(c,0,45,0,51,45,45,1.6);B('#ffdd93',0,36,16,42,30,30,0);E(17,46,42);blush(29,34,37);for(let s of [-1,1]){B('#81402a',24*s,8,14,14,9,14,1.4);B(c,46*s,31,6,10,14,9,1.4);B(s<0?'#70ae13':'#a3d921',15*s,99,0,12,26,8,1.4,[0,0,-s])}B('#7e4e2a',0,88,0,4.5,13,4.5,1.2)}
 else if(type==='wisp'){B('#a9b4ff',8,4,0,6);B('#8d9bff',4,15,0,11,10,10);B('#6f7dff',0,31,0,20,18,18,1.3);B('#5b6cff',0,62,0,36,38,34,1.6);B('#bfe9ff',0,58,14,26,26,22,0);E(11,62,34);for(let s of [-1,1])B('#9fdcff',37*s,52,4,9,6,7);add(new T.ConeGeometry(8,24,10),'#8affff',0,106,0,1.2)}
 else if(type==='slime'){B('#3f9f5e',0,30,0,50,32,42,1.6);B('#86dc92',0,34,9,43,25,35,0);B('#ffffff',-20,50,26,8,5,4,0);E(14,36,41);blush(27,26,36);B('#6a4a2a',0,66,0,3,10,3);B('#a6ea74',10,78,0,11,4,5,1,[0,0,.5]);B('#a6ea74',-9,76,0,9,4,5,1,[0,0,-.5])}
 else if(type==='golem'){for(let s of [-1,1]){B('#585f53',26*s,14,0,22,18,22,1.6);B('#666f60',66*s,72,6,24,38,22,1.6,[0,0,s*.3]);B('#7b8574',76*s,36,10,22,18,20,1.6)}B('#5e6658',0,70,0,58,56,46,1.8);B('#7b8574',0,128,4,34,30,30,1.6);for(let s of [-1,1])add(new T.ConeGeometry(10,18,4),'#7b8574',22*s,156,2,1.4,{r:[0,0,-s*.35]});B('#4f8a3a',-20,112,18,30,10,26,0);B('#67a84a',22,100,22,22,9,20,0);for(let s of [-1,1])B('#7dfff0',12*s,132,31,6,4,3,0);B('#7dfff0',0,80,44,12,12,5,0)}
 else if(type==='shroom'){B('#fff1d6',0,28,0,27,28,25,1.6);add(Cat.sm([[42,-3],[43,4],[33,24],[15,34],[.01,36]]),boss?'#c94a8a':'#f0605a',0,46,0,1.6);B('#ffe2b8',0,45,0,40,5,38,0);for(let [a,h,r] of [[0,16,8],[1.3,10,7],[-1.3,10,7],[2.6,12,7],[-2.6,12,7]])B('#fff',Math.sin(a)*(41-h*.62),46+h,Math.cos(a)*(41-h*.62),r,r*.8,r*.7,0);E(10,30,23,.85);blush(18,21,20);for(let s of [-1,1])B('#d9a878',13*s,4,6,10,6,12)}
 else if(type==='bee'){B('#ffc93a',0,46,0,27,25,30,1.6);for(let z of [-12,-22])B('#4a3228',0,46,z,24-(z<-15?7:0),23-(z<-15?6:0),4.5,0);add(new T.ConeGeometry(5,14,8),'#4a3228',0,44,-34,1,{r:[-PI/2,0,0]});E(10,48,27,.9);blush(18,40,23);for(let s of [-1,1]){B('#e8f8ff',26*s,72,-4,20,11,3.4,1,[0,0,s*.7]);add(Cat.caps(1.4,14),'#4a3228',9*s,76,14,.7,{r:[.3,0,-s*.3]});B('#4a3228',12*s,85,16,3.4)}}
 else if(type==='yarn'){let c=boss?'#ff6a8a':'#f58aa8',c2=boss?'#ffc0d0':'#ffc4d4';B(c,0,40,0,40,40,40,1.8);for(let i=0;i<4;i++)for(let k of [-1,0,1])add(Cat.tor(Math.sqrt(1600-(k*13)**2)+.4,1.3,32),i%2?c2:shade(c,-.14),0,40,0,0,{r:[i*.78,i*.6+k*.32,0]});B('#fff6ee',0,38,30,25,19,13,0);E(11,41,41);blush(19,32,38);add(Cat.tube([[30,10,10],[48,3,14],[62,7,4],[78,2,8]],2.6),c,0,0,0,1);for(let s of [-1,1]){add(new T.ConeGeometry(10,17,4),c,22*s,78,0,1.4,{r:[0,0,-s*.4]})}}
 else if(type==='button'){add(new T.CylinderGeometry(34,34,13,28),'#6fc0d8',0,42,0,1.8,{r:[PI/2,0,0]});add(Cat.tor(32,4,32),'#a8e4f0',0,42,6,.8);E(12,46,8);blush(22,35,9);for(let s of [-1,1]){B('#fff4c8',9*s,24,8,3,3,1.5,.5);B('#ffb84a',46*s,46,-2,16,8,4,1.3,[0,0,s*.6]);add(Cat.caps(2,7),'#ffb84a',10*s,6,0,.9)}add(new T.ConeGeometry(6,10,8),'#ffb84a',0,38,14,1,{r:[PI/2,0,0]})}
 else if(type==='crab'){let c=boss?'#d83a4a':'#f0654a';B(c,0,32,0,46,26,34,1.8);B('#ffc8a0',0,24,14,36,16,24,0);for(let s of [-1,1]){add(Cat.caps(3,14),c,13*s,62,14,1);B('#fff',13*s,74,15,9,9,9,1.2);B('#2a1a28',13*s,74,22,4.6,5.6,2.6,0);B(c,60*s,48,16,17,14,11,1.6,[0,0,s*.5]);add(new T.ConeGeometry(7,20,8),c,58*s,68,16,1.3,{r:[0,0,s*.35]});add(new T.ConeGeometry(6,17,8),c,72*s,63,16,1.3,{r:[0,0,-s*.4]});for(let k of [0,1,2])add(Cat.caps(3,14),shade(c,-.15),(30+k*8)*s,10,6-k*12,1,{r:[0,0,s*.6]})}B('#8a3a30',0,26,37,7,3,2,0);blush(24,28,30)}
 else if(type==='fish'){B('#58a8e0',0,48,0,28,26,42,1.7);B('#e8f8ff',0,40,6,22,17,34,0);add(new T.ConeGeometry(20,26,4),'#3a86c8',0,52,-50,1.4,{r:[PI/2,PI/4,0],s:[.35,1,1]});add(new T.ConeGeometry(12,20,4),'#3a86c8',0,76,-6,1.3,{r:[-.5,0,0],s:[.3,1,1.2]});for(let s of [-1,1]){B('#9fe0ff',34*s,52,-4,24,6,13,1.2,[0,-s*.4,s*.35]);B('#fff',16*s,54,30,8,9,7,1);B('#2a1a28',18*s,54,35,4,5.4,3,0)}B('#e88a90',0,38,40,6,3.6,3,.6)}
 else if(type==='rat'){let c=boss?'#8a7aa0':'#a89a90';B(c,0,30,0,28,30,25,1.6);B('#fff0dc',0,26,9,20,22,18,0);B(c,0,72,4,29,25,27,1.6);B('#fff0dc',0,64,24,13,10,10,0);B('#ff8a90',0,69,35,4,3,3,.5);E(12,76,27,.85);for(let s of [-1,1]){B(c,25*s,96,-2,15,15,5,1.4);B('#ffb8c0',25*s,96,3,10,10,3,0);B('#ffc8b0',12*s,3,8,9,5,12);B(c,27*s,40,6,7,13,7,1.2,[0,0,s*.5])}add(Cat.taper(Cat.tube([[0,10,-20],[14,6,-38],[34,16,-42],[46,34,-36]],3.4),t=>1-.6*t),'#ffb8b0',0,0,0,1)
  if(!boss){add(Cat.sm([[27,-1],[26,8],[14,18],[.01,20]]),'#ffc83a',0,88,2,1.4);B('#fff8c0',0,98,25,6,6,4,1)}add(Cat.caps(2.4,40),'#8a5a32',38,46,14,1,{r:[0,0,-.3]});add(new T.TorusGeometry(18,3.4,6,14,PI*.8),'#c8d0dc',44,56,14,1.2,{r:[0,0,.35]})}
 else if(type==='bat'){B('#7a5ac0',0,52,0,29,27,25,1.7);B('#c8b0ff',0,46,11,20,18,16,0);E(11,56,23);for(let s of [-1,1]){add(new T.ConeGeometry(10,22,4),'#7a5ac0',17*s,82,0,1.4,{r:[0,0,-s*.25]});let w=new T.Shape;w.moveTo(0,0);w.quadraticCurveTo(20,26,48,20);w.quadraticCurveTo(44,6,46,-8);w.quadraticCurveTo(34,0,30,-14);w.quadraticCurveTo(18,-4,10,-18);w.closePath();add(new T.ExtrudeGeometry(w,{depth:2,bevelEnabled:false}),'#5a3aa0',s>0?22:-22,54,-4,1.4,{s:[s,1,1]});add(new T.ConeGeometry(2.4,7,5),'#fff',5*s,38,23,.6,{r:[PI,0,0]})}add(new T.ConeGeometry(6,16,5),'#7af0ff',0,86,6,1.2)}
 else if(type==='snow'){B('#fff',0,30,0,38,32,36,1.7);B('#e8f4ff',0,24,12,28,20,24,0);B('#fff',0,78,2,29,27,27,1.6);E(10,82,25,.85);add(new T.ConeGeometry(4,16,8),'#ff9a3a',0,73,34,1,{r:[PI/2,0,0]});blush(19,73,22);add(Cat.tor(24,5.4,28),boss?'#8a4ad8':'#4aa0e8',0,55,2,1.2,{r:[PI/2,0,0]});for(let s of [-1,1]){add(new T.ConeGeometry(10,18,4),'#fff',19*s,105,0,1.4,{r:[0,0,-s*.35]});add(Cat.caps(2.2,26),'#7a5236',46*s,46,0,1,{r:[0,0,-s*1.05]})}for(let k of [0,1])B('#4a3a4a',0,38-k*13,35,3,3,2,0)}
 else{B('#f4fbff',0,30,0,28,28,30,1.6);B('#fff',0,64,10,26,23,24,1.6);E(10,66,31,.9);blush(18,57,28);B('#ff9aa8',0,59,34,3.4,2.4,2,.4);for(let s of [-1,1]){B('#f4fbff',11*s,104,2,8,26,6,1.4,[0,0,-s*.16]);B('#a8d8ff',11*s,102,7,4.6,18,3,0,[0,0,-s*.16]);B('#e0f0ff',16*s,6,14,9,7,14,1.2)}B('#a8d8ff',0,28,-30,12,12,12,1.3);for(let s of [-1,0,1])add(new T.ConeGeometry(4,13,5),'#8adfff',s*9,58-Math.abs(s)*4,-14,1,{r:[-.7,0,-s*.3]})}
 // 貓耳與貓鬚：每種怪都是貓咪世界的居民
 let me=MOBEAR[type];if(me)for(let s of [-1,1]){let c=boss?{pear:'#9a4ad6',shroom:'#c94a8a',crab:'#d83a4a'}[type]||me[2]:me[2],k=me[0]>20?1:.72;add(new T.ConeGeometry(12*k,24*k,4),c,s*me[0],me[1],0,1.4,{r:[0,0,-s*.36]});add(new T.ConeGeometry(6.5*k,14*k,4),'#ffb8b8',s*me[0],me[1]-2*k,6*k,0,{r:[0,0,-s*.36]})}
 if(boss&&type!=='golem'){let h={pear:88,shroom:80,yarn:80,crab:56,rat:96,snow:104,bloom:100,robot:122,mummy:128,magma:62,owl:118,octo:96,skull:110,yeti:128,knight:136}[type]||80,c=Cat.grp(g,0,h,0);Cat.add(c,Cat.lathe([[15,0],[16.4,9]]),'#ffd24a',0,0,0,1.4);for(let i=0;i<6;i++){let q=i*PI/3;Cat.add(c,new T.ConeGeometry(4.6,13,8),'#ffd24a',Math.sin(q)*15.4,14,Math.cos(q)*15.4,1.2);Cat.ball(c,i%2?'#ff5a6a':'#5ac8ff',Math.sin(q)*16.6,4,Math.cos(q)*16.6,2.4,2.4,2.4,.6)}}
 return Cat.bake(g)}
function mob3D(type,boss){
 const T=R3.T,k=type+(boss?1:0),root=new T.Group,b=(R3.mobT[k]??=mobModel(type,boss)).clone();root.add(b)
 let sh=new T.Mesh(R3.mobS??=new T.CircleGeometry(42,20),R3.shadowMat);sh.scale.y=.2;sh.position.set(0,2,-160);root.add(sh);R3.scene.add(root)
 return {root,b,sh}}
function removeMob3D(o){if(R3&&o&&o.root)R3.scene.remove(o.root)}

// ---------- 每幀同步 ----------
function npcRigs(){for(let r of R3.npcs)drop3D(r);R3.npcs=(maps[mapId].npcs||[]).map(n=>{let r=rig3D({npc:1,kind:'cream',weapon:'none',...n.look});r.n=n;return r})}
// 角色欄的全身立繪：用另一個渲染器拍一張，換裝或轉職才重拍
// 可以拖曳旋轉：每 15 度拍一張（共 24 個角度），拍過就留著
let prR=null,ptYaw=0,ptDrag=null;const prC={}
function portraitURL(yaw=ptYaw,oo){
 if(!R3)return ''
 let o=oo||heroOpt(true),k=JSON.stringify(o)+'|'+yaw;if(prC[k])return prC[k]
 const T=R3.T
 if(!prR){prR=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});prR.setPixelRatio(1);prR.setSize(440,560,false)}
 const sc=new T.Scene;Cat.light(sc);const r=Cat.build(o),G=new T.Group;r.ph=0;r.noSmooth=1;G.add(r.root);sc.add(G)
 {let wk0=AK(r.wk),B=pz({aR:-.5,zR:.42,aL:-.22,zL:.5,gw:wk0==='staff'?-3.05:-2.5,gl:-2.3,...(AN_REST[wk0]||{}),tail:.35,tw:.12,hz:-.04});if(o.cos&&o.cos.mount&&typeof Cos3D!=='undefined'&&Cos3D.ride)B=Cos3D.ride(B,o.cos.mount,0,0,null);poseCat(r,B,1,0,0,1,0,true)}
 let mh=o.cos&&o.cos.mount&&typeof Cos3D!=='undefined'&&Cos3D.RIDE&&Cos3D.RIDE[o.cos.mount]?Cos3D.RIDE[o.cos.mount].h:0;let gs=Math.min(1,165/(150+mh));G.scale.setScalar(gs);G.position.y=-Math.min(40,mh*.6)*gs;G.rotation.y=yaw*Math.PI/12
 const cam=new T.OrthographicCamera(-66,66,152,-16,1,4000);cam.position.z=1500;prR.render(sc,cam)
 Cat.dispose(r.root);return prC[k]=prR.domElement.toDataURL()}
// 角色欄立繪：左右拖曳轉圈（手機直拿時畫面轉了 90 度，改看上下）
// 360 度自由旋轉：角色欄裡放一個即時畫面，拖多少轉多少，放開還會慢慢滑一下
let ptLive=null,ptA=0,ptV=0,ptRaf=0
// 預覽要不要顯示坐騎：角色面板預設不顯示、商城預設顯示，兩邊都有按鈕切換
const PTM={bag:true,cash:false}
const ptMK=()=>typeof panel!=='undefined'&&panel==='cash'?'cash':'bag'
function ptScene(){const T=R3.T;let o=heroOpt(true);if(PTM[ptMK()]&&o.cos&&o.cos.mount)o={...o,cos:{...o.cos,mount:undefined}};const k=JSON.stringify([o,ptMK(),BS.charName]);if(ptLive&&ptLive.k===k)return ptLive
 if(!prR){prR=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});prR.setPixelRatio(Math.min(2,devicePixelRatio||1));prR.setSize(440,560,false)}
 if(ptLive){Cat.dispose(ptLive.r.root);if(ptLive.cos)Cos3D.dispose(ptLive.cos)}
 const sc=new T.Scene;Cat.light(sc);const r=Cat.build(o),G=new T.Group;r.ph=0;G.add(r.root);sc.add(G)
 {let B=pz({aR:-.5,zR:.42,aL:-.22,zL:.5,gw:AK(r.wk)==='staff'?-3.05:-2.5,gl:-2.3,tail:.35,tw:.12,hz:-.04});if(o.cos&&o.cos.mount&&typeof Cos3D!=='undefined'&&Cos3D.ride)B=Cos3D.ride(B,o.cos.mount,0,0,null);poseCat(r,B,1,0,0,1,0,true)}
 let mh=o.cos&&o.cos.mount&&typeof Cos3D!=='undefined'&&Cos3D.RIDE&&Cos3D.RIDE[o.cos.mount]?Cos3D.RIDE[o.cos.mount].h:0;G.position.y=-Math.min(60,mh)*.5
 let cos=null;if(o.cos&&typeof Cos3D!=='undefined'){cos=Cos3D.build(T,{...o.cos,name:BS.charName||''});G.add(cos.root);cos.root.children.forEach(c=>{if(c.isSprite){if(ptMK()==='bag')c.visible=false;else c.position.y=(150+(o.cosHat?8:0)-G.position.y)/G.scale.y;}if(c.userData&&c.userData.cat){c.position.set(-46,0,-26);c.scale.setScalar(.44)}})}
 // 角色大小固定：不論有沒有寵物、名牌、特效，鏡頭都一樣，換裝試穿不會忽大忽小
 let halfW=98,top=208,bottom=-42
 // 商城試穿時容納加大的特效，不裁掉角色外側的光粒。
 if(ptMK()==='cash'&&o.cos?.aura){halfW=119;top=230;bottom=-73}
 if(ptMK()==='bag'&&!mh){ // 裝備欄拉近鏡頭；保留大型頭飾、武器和背飾所需的安全空間。
  G.updateMatrixWorld(true);let box=new T.Box3().setFromObject(r.root),aspect=440/560
  let radius=Math.hypot(Math.max(Math.abs(box.min.x),Math.abs(box.max.x)),Math.max(Math.abs(box.min.z),Math.abs(box.max.z)))
  let floor=Math.min(-12,box.min.y-8),height=Math.max(174,box.max.y+10-floor,2*(radius+6)/aspect)
  if(Number.isFinite(height)){halfW=height*aspect/2;bottom=floor;top=floor+height}
 }
 const cam=new T.OrthographicCamera(-halfW,halfW,top,bottom,1,4000);cam.position.z=1500;return ptLive={k,sc,G,r,cam,cos}}
function ptDraw(){if(!R3)return;let L=ptScene();L.G.rotation.y=ptA;if(L.cos){L.cos.update(performance.now()/1000);if(L.cos.mountDy&&L.r&&L.r.root){if(L.ry0==null)L.ry0=L.r.root.position.y;L.r.root.position.y=L.ry0+L.cos.mountDy()}}prR.render(L.sc,L.cam)}
// 有寵物、特效時，預覽會一直動（只有角色欄或商城開著的時候）
{let last=0;const loop=now=>{requestAnimationFrame(loop);if(now-last<33)return;last=now;if(ptLive&&ptLive.cos&&modal&&prR&&prR.domElement.isConnected&&!ptDrag)ptDraw()};requestAnimationFrame(loop)}
function ptMount(){let im=document.querySelector('.stage img.pt');if(!im||!R3)return;ptScene();let c=prR.domElement;c.className='pt pt3d';c.style.height='94%';c.style.width='100%';c.style.maxWidth='100%';c.style.objectFit='contain';c.style.aspectRatio='';im.replaceWith(c);ptDraw();ptMountBtn()}
function ptMountBtn(){let st=prR&&prR.domElement.closest('.stage');if(!st)return;let b=st.querySelector('.ptm');let o=heroOpt();if(!(o.cos&&o.cos.mount)){if(b)b.remove();return}if(!b){b=document.createElement('button');b.className='ptm';b.type='button';st.append(b)}b.textContent=PTM[ptMK()]?'🦄 顯示坐騎':'🦄 隱藏坐騎'}
if(!window.__ptmTog){window.__ptmTog=1;let tg=0;const tog=e=>{let b=e.target.closest&&e.target.closest(".ptm");if(!b)return;e.stopPropagation();e.preventDefault();PTM[ptMK()]=!PTM[ptMK()];if(ptLive)ptLive.k='';ptDraw();ptMountBtn()};document.addEventListener('pointerup',tog,true);document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.ptm')){e.stopPropagation();e.preventDefault()}},true)}
{const st=document.createElement('style');st.textContent='.ptm{position:absolute;right:10px;top:10px;z-index:5;font-family:inherit;font-weight:800;font-size:13px!important;line-height:1.2;white-space:nowrap;width:auto!important;height:auto!important;writing-mode:horizontal-tb;color:#8a4a2a;background:#fff8ecee;border:2px solid #e8cfae;border-radius:99px;padding:5px 12px;cursor:pointer}.ptm:hover{background:#fff}body.vport .ptm{top:auto;bottom:8px;right:8px;font-size:12px!important;padding:4px 10px}';document.head.append(st)}
// display 在後面的檔案才定義，等遊戲全部載入完再包
{let w=setInterval(()=>{if(typeof display!=='function'||typeof fieldGo!=='function')return;clearInterval(w);const _d=display;display=function(){let r=_d.apply(this,arguments);try{ptMount()}catch(e){}return r}},200)}
function ptSpin(){ptRaf=0;if(ptDrag)return;if(Math.abs(ptV)<.0005)return;ptA+=ptV;ptV*=.92;ptDraw();ptRaf=requestAnimationFrame(ptSpin)}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.ptm'))return;let s=e.target.closest&&e.target.closest('.stage');if(!s)return;let p=turned?e.clientY:e.clientX;ptDrag={p,a:ptA,last:p,t:performance.now()};ptV=0;try{s.setPointerCapture(e.pointerId)}catch{};e.preventDefault()})
document.addEventListener('pointermove',e=>{if(!ptDrag)return;let p=turned?e.clientY:e.clientX,now=performance.now();ptV=(p-ptDrag.last)*.012*Math.min(1,16/Math.max(1,now-ptDrag.t))*1;ptDrag.last=p;ptDrag.t=now;ptA=ptDrag.a+(p-ptDrag.p)*.012;ptDraw()})
for(let ev of ['pointerup','pointercancel'])document.addEventListener(ev,()=>{if(!ptDrag)return;ptDrag=null;if(!ptRaf)ptRaf=requestAnimationFrame(ptSpin)})
function heroRig(){let o=heroOpt(),k=JSON.stringify(o);if(R3.key!==k){drop3D(R3.hero);R3.hero=rig3D(o);R3.key=k}return R3.hero}
function sync3D(t){
 if(!R3)return
 if(portrait){
  for(let m of mobs)if(m.m.root)m.m.root.visible=false
  for(let r of R3.npcs)r.root.visible=false
  let e=gearSets(),nov=kindOf(job)==='human',key=JSON.stringify([e,nov])
  if(R3.duoK!==key){(R3.duo||[]).forEach(drop3D);R3.duo=nov?[0,1].map(g=>rig3D({...heroOpt(),girl:!!g})):[];R3.duoK=key}
  let h=heroRig();h.root.visible=!nov
  let b=Math.sin(t*2.6);R3.duo.forEach((r,i)=>{r.root.visible=true;poseCat(r,pz({y:b*.5,tail:b*.3,aR:-.7,zR:.7,gw:-2.7,tw:-.42}),i?-1:1,VW/2+(i?355:-355),160,3.6,0);r.blink(t%4>3.85)})
  if(!nov)poseCat(h,Object.assign(pz({y:b*.5,tail:b*.3,aR:-.7,zR:.7,gw:-2.7,gl:-2.7,aL:-.7,zL:.6,tw:-.42})),1,VW/2,160,3.8,0),h.blink(t%4>3.85),h.sh.visible=true
  R3.ren.render(R3.scene,R3.cam);return}
 (R3.duo||[]).forEach(r=>r.root.visible=false)
 let r=heroRig(),P=catPose(t,r.wk)
 r.root.visible=!(inv>0&&inv<.65&&Math.floor(t*20)%2)
 poseCat(r,P,dir,x-viewOffset,900-y,HS,160,!jumps&&!climb&&dash<=0)
 r.spin.rotation.x=dash>0?2*pi*ease(1-dash/.27):0;r.sh.visible=!jumps&&!climb;r.blink(t%4.2>4.05)
 let m=motion,u=m?(clock-m.start)/m.len:1
 if(m&&m.kind<5&&u>.15&&u<.6&&!['bow','gun','xbow','orb'].includes(r.wk))for(let i of DUAL(AK(r.wk))&&m.kind===1&&r.w[1]?[1]:[0]){if(!r.w[i])continue;let v=new R3.T.Vector3;r.root.updateMatrixWorld(true);r.w[i].userData.tip.getWorldPosition(v);let tx=v.x+viewOffset,ty=900-v.y;if(!trail.length||Math.hypot(tx-trail.at(-1).x,ty-trail.at(-1).y)>1)trail.push({x:tx,y:ty,t})}
 for(let n of R3.npcs){let N=n.n,vis=N.x>viewOffset-150&&N.x<viewOffset+VW+150;n.root.visible=vis;if(!vis)continue
  let s=Math.sin(t*2.2+N.x),near=Math.abs(N.x-x)<120;poseCat(n,pz({y:s*.5,hz:s*.03,aR:near?-2.5+Math.sin(t*9)*.25:-.35,zR:near?.75:.35,aL:-.3,gw:AK(n.wk)==='staff'?-3.05:-2.4,gl:-2.3,tail:s*.4,tw:-.15}),x<N.x?-1:1,N.x-viewOffset,212,N.sc||1,-160);n.blink((t+N.x)%4.6>4.45)}
 for(let m of mobs){let o=m.m;if(!o.root)continue;o.root.visible=o.visible;if(!o.visible)continue
  let face=x<m.x?-1:1,K=kinds[m.type],hop=K.hop?Math.max(0,Math.sin(m.hop||0)):0,bob=K.fly?10+Math.sin(t*3+m.home)*9:K.hop?hop*34:Math.abs(Math.sin(t*4+m.home))*5,sq=1+(K.hop?.12*(hop-.4):.035*Math.sin(t*6+m.home))+(m.wind?.1*Math.sin(t*30):0)
  let ku=m.kick?(clock-m.kick)/.16:1,kb=ku<1?Math.sin(ku*Math.PI)*(m.boss?6:14)*(m.kdir||1):0;if(ku<1)sq*=1-.12*Math.sin(ku*Math.PI)
  o.root.position.set(m.x-viewOffset+kb,900-m.y,0);o.b.position.y=bob;o.root.scale.setScalar(m.r);o.b.scale.set(1/sq,sq,1/sq)
  o.b.rotation.set(m.type==='yarn'&&!m.wind?Math.sin(t*3+m.home)*.12:0,face*(m.type==='fish'||m.type==='bee'?.95:.5),K.fly?Math.sin(t*4+m.home)*.08:Math.sin(t*4+m.home)*.04);o.sh.visible=!K.fly||Math.abs(m.y-m.hy)<20
  if(m.pose){let P=m.pose;o.b.rotation.z+=P.rz||0;o.b.rotation.y+=P.ry||0;o.b.position.y+=P.y||0;o.root.position.x+=P.x||0;if(P.s)o.b.scale.set(o.b.scale.x/P.s,o.b.scale.y*P.s,o.b.scale.z/P.s)}
 }
 cashSync3D(t)
 R3.ren.render(R3.scene,R3.cam)}
