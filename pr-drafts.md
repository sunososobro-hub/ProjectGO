# A4-1 等 #378 有結果再送：feat(tst): OSM 道路用共用材質代號（?materials=1，預設關）

![左：現在；右：?materials=1](https://raw.githubusercontent.com/sunososobro-hub/ProjectGO/619fe15ef8c85896e72787bcd065de7158b78d4d/docs/evidence/tst-material-codes/before-after.jpg)

- 馬路、鋪面、公園、橋墩標上 `asphalt`、`paving_stones`、`grass`、`concrete`，畫法集中在 `tst/js/shared-materials.js`。沒有貼圖、沒有下載。
- 既有檔案只改 `osm-road.js`（加 10 行、減 8 行）和版本號。
- **圖是替身城市**：我們的測試環境抓不到你們的地圖檔，地形和白盒子是用 `roads.json`、`buildings-aabb.json` 搭的。真實地圖上的樣子還沒看過。

| 原本 → 開啟（各 3 次取中間值） | calls | 幀時間 |
|---|---|---|
| 馬路近看 | 46 → 46 | 228 → 237 ms |
| 人行道與公園 | 162 → 162 | 190 → 192 ms |
| 俯瞰 | 52 → 52 | 172 → 177 ms |

900×560、Chrome 軟體渲染，不是真機。手機沒量。

---

# A4-2 等 #378 有結果再送：feat(tst): 長椅換成共用模型（?sharedprops=1，預設關）

![左：現在；右：?sharedprops=1](https://raw.githubusercontent.com/sunososobro-hub/ProjectGO/6b721d5e0835aa665ad05c0e5c1f35c9aa8c11e6/docs/evidence/tst-shared-props/before-after.jpg)

- 39 張長椅的位置和角度不變，只把方塊換成 meshmoor 的長椅（CC0、9 KB、244 面），已登記在 `docs/ASSETS.md`。
- 模型載不到就留著原本的方塊，已測過。
- 開關叫 `sharedprops`，因為 `?props=0` 已經是你們關街具用的。
- 既有程式只在 `engine.js` 加 2 行，另外更新版本號。
- 一樣是替身城市的圖。draw calls 少 1，三角面約多 8,600。幀時間每個鏡位只量一次，差距在 5 ms 內。手機沒量。
- 長椅有椅背，角度沿用原本的，有些會背對馬路。
