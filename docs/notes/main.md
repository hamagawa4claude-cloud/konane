# 夏威夷棋 Kōnane 紀錄（2026-12-31）

## 目標與決定
- 手機、平板網頁；自己打發時間（電腦）＋朋友同機對戰；有文化內涵、動腦；畫面簡單、接近實際下棋。
- 使用者定的規則：棋盤 6×7 起，難度越高越大；連跳不能轉彎；開局拿走正中央的黑或白一顆，拿黑由黑方開始（拿白由白方開始）。
- 難度＝棋盤＋電腦思考深度一起升：6×7、8×11、12×15、14×17。
- 不做跨裝置連線。

## 為什麼規則成立（驗證過，tests/engine.test.js）
- 偶×奇棋盤正中央恰好一黑一白；拿走某色後只有該色能走；旋轉 180 度黑白互換，所以選黑選白公平。

## 查到的（搜尋摘要，原網頁被本環境網路擋住，未讀原文）
- 古棋盤皆偶×奇，例 6×7、8×11、12×15、14×17；6×7 為 2026 比賽 Ka Pae Mua、8×11 為 Ka Pae ʻElua：https://www.bishopmuseum.org/konane2026/
- 238 格、每排 14 格的棋盤（庫克航海紀錄）；Makahiki 消遣；曾被壓制、近年復興：imagesofoldhawaii.com/konane、kauainownews.com
- 連跳限同方向、可中途停：BGA、github.com/jambolo/konane、mindsports.nl
- 常見開局是黑拿一顆（中央或角落；NPS 版為任意）＋白拿相鄰一顆，與本作不同。
- 用棋推演戰事：來源只寫 possibly。

## 電腦強度（驗證過）
- 同棋盤、輪流先手：二勝一 36/40、三勝二 24/30（tests/engine.test.js）；四勝三 30/32（tests/strength.js，思考時間為實際的四分之一）。
- 思考時間壓到 60 毫秒時四勝三只剩 10～13/16，所以較慢的手機上，三與四的差距可能變小。

## 測試
- `node --test tests/engine.test.js`；`node tests/ui.js <截圖資料夾> [phone|small|phoneL|tablet|tabletL]`（需 Playwright）。
- 未驗證：真實手機與平板、Safari。

## 第二版（依使用者試玩意見）
- 兩邊各一個木碗；玩家自己收子：拖進碗、往碗的方向甩、或點一下。沒投中會退回棋盤，收完才換對方。
- 連跳一次只跳一格；跳完點同方向下一個洞再跳，投出第一顆子就算收手。悔棋退回整個回合。
- 棋盤預設不標示能動的棋和落點，也不顯示「能走幾步」；按「提示」才顯示，走一步後自動關閉。練習題仍會標示。
- 新增測試：`node tests/chain.js`；`tests/ui.js` 可加第三參數分段跑（0-3 = 電腦6×7、雙人6×7、電腦14×17、雙人14×17）。

## 第四版：寫實材質
- `img/` 五張貼圖由 `python3 tools/textures.py` 產生（程式算光影，沒有用外部圖片）；光源一律左上。改外觀就改參數重跑。
- 黑、白石子各 16 種外形；每顆石子有編號，跳走、進碗都維持同一外形。
- 凹槽直徑約為格子的 91%、石子 77%，凹槽比石子大一圈（使用者要求）。

## 第三版：中文、英文、夏威夷語
- 文字全在 `lang.js`；右下角按鈕切換並記住；預設一律英文，自己選過的語言才會記住。
- 夏威夷語是草稿，**未經母語者校對**，玩法頁上有註明；故事與策略段落比中英文精簡。
- 查到的詞：kōnane／papamū、kāu hele kēia（輪到你）、hele、ʻai（吃）、piko、ʻiliʻili、ʻeleʻele／keʻokeʻo（Wehewehe 字典、kaahelehawaii.com、konanebrothers.com 的搜尋摘要）；kamepiula（Māmaka Kaiao）；Pae Mua／Pae ʻElua（2026 比賽分級）。
- 推定、最需要校對：hoʻihoʻi（悔棋）、kōkua（提示）、lula（玩法）、ʻumeke（碗）、kaomi（點）、pōʻai gula（金圈）、pae ʻekolu／ʻehā、no ka mīkini nui（適合平板），以及所有整句文法。
- 測試：`node --test tests/lang.test.js`、`node tests/lang.js <截圖資料夾>`。
