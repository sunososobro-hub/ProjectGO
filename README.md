# 測試工具和 PR 草稿（不是遊戲程式，不要合併進 main）

- `rig/check.py`：在 repo 根目錄跑 `python3 -I check.py`，照 `.github/workflows/check.yml` 全跑一遍。要先有 `pyyaml`，並且先 commit。
- `rig/standin.py`：用 `roads.json`、`buildings-aabb.json` 做替身城市（`terrain-only.glb`、`atlas.glb`）。真實地圖檔在 r2.dev，雲端工作區連不到。
- `rig/run.mjs <repo> <網址> <輸出.png|-> [等待毫秒] [腳本]`：每次開全新瀏覽器，攔下 three 的 CDN 改用 npm 版，TST 地圖改用替身。
- `rig/v.sh`、`rig/ab.sh`：TST 固定鏡位、開關對照圖。`rig/view.js` 是鏡位腳本。
- `rig/hide.js`：Townplace 截圖時藏介面。`rig/zoom.py`：放大加標籤的對照圖。`rig/hitch.js`：量卡頓。
- `pr-drafts.md`：TST 材質代號和長椅的 PR 文字。

準備：把 `rig/` 放到 `/home/claude/w/rig`，repo 放到 `/home/claude/w/ProjectGO`（路徑寫死在腳本裡），再跑：

```sh
mkdir -p /home/claude/w/npm && cd /home/claude/w/npm && npm init -y
npm i three160@npm:three@0.160.0 three187@npm:three@0.187.0 playwright-core pngjs
cd /home/claude/w/rig && python3 standin.py
```
