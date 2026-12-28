// 副本制：主城留著當大家聚集的地方，練功都在「貓咪大遠征」。
// 野外地圖先隱藏（程式和存檔都保留，FIELDS_OFF 改成 false 就會回來）。
// 在 expedition.js 之後、game.js 之前載入。
const FIELDS_OFF=true
// 其他 2D 副本（星落聖殿、房間副本、時光貓洞）也先關掉：大遠征是大家主要的玩法。改成 false 就回來。
const D2_OFF=true
// 野外地圖：貓咪島（R1）和雲海大陸（HUNT2）的狩獵地圖；主城、時光貓洞、副本不算
const dmField=id=>FIELDS_OFF&&(R1.includes(id)||HUNT2.includes(id))||D2_OFF&&(id===2||id===DG_ID||id===RD_ID)
// 主城通往野外的傳送門收起來（放到 portalsOff，不刪）
function dmPrune(M){if(!FIELDS_OFF||!M||!M.portals||M.portalsOff)return;M.portalsOff=M.portals.filter(p=>dmField(p.to));M.portals=M.portals.filter(p=>!dmField(p.to))}
// 換地圖前呼叫：要去野外就改回主城
function dmMap(id){if(dmField(id))id=TOWNS.includes(lastTown)?lastTown:7;dmPrune(maps[id]);return id}
if(FIELDS_OFF){
 // 主線提示改成遠征章節
 quest=function(){let c=exCur(),C=EX_CH[c];return exSave.st[c]?C.n+'・挑戰更高難度':'找遠征隊長・'+C.n+'（打倒'+C.boss+'）'}
 WTABS.length=0;WTABS.push(['w1','主城']);if(!D2_OFF)WTABS.push(['w4','特殊副本'])
 INTRO.length=0
 INTRO.push(['村長 老鬍','喵，你醒啦！歡迎來到貓咪住的霓虹貓街。最近各地的動物和植物都變得好兇，聽說是天上那隻「大貓」睡不好，做了惡夢。'],['村長 老鬍','村子裡的「遠征隊長」會帶你去冒險的島嶼。先從新手島開始，打倒菇菇女王！'],['村長 老鬍','每次出發都會變強一點：帶回經驗、金幣和裝備。Lv.10 以後，霓虹貓街的貓師父會幫你轉職。'])
}
