# BlueSky

2.5D 橫向動作遊戲的單人原型。使用 Three.js 即時繪製兩位刺客，搭配蜜梨谷背景、平台、怪物與掉寶。

![BlueSky 刺客選擇](assets/assassins.png)

## 試玩

解壓縮後保留目錄結構，用支援 WebGL 的瀏覽器開啟 index.html。也可以在專案目錄執行 `python3 -m http.server 8000`，開啟 http://localhost:8000。

手機請橫向操作，點左上角狀態欄可切換刺客。靠近掉落物會自動拾取。

| 動作 | 電腦按鍵 |
| --- | --- |
| 方向 | A / D 或左右鍵 |
| 二段跳 | 空白鍵或上鍵 |
| 攻擊 | Z |
| 衝刺 | X |
| 角色選單 | C |
| 男、女刺客 | 1、2 |

## 開發狀態

兩種造型共用戰鬥機制。此版本沒有連線伺服器、帳號、永久存檔、裝備詞綴或技能串聯。重新載入會重置進度。

遊戲邏輯與模型在 game.js，場景圖在 assets/valley.png。內附 Three.js r160，授權見 vendor/THREE-LICENSE.txt。
