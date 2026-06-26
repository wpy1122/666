# 揪一波 — 部署到 Netlify 教學

這個資料夾是完整的網站＋後端，包含：

```
index.html                    ← 網站本體
netlify.toml                  ← Netlify 設定（告訴它 functions 放哪裡）
package.json                  ← 後端用到的套件（@netlify/blobs）
netlify/functions/events.js   ← 「局」的 API（建立 / 加入 / 退出 / 查詢）
netlify/functions/chat.js     ← 群聊訊息的 API
```

資料會存在 **Netlify Blobs**（Netlify 內建的資料庫，免費方案就有，不用額外註冊任何服務），所以部署後是真的能多人共用、會持續儲存的網站。

---

## 方法一：用 GitHub 網頁版（不需要裝任何軟體，推薦給不熟程式的人）

1. 到 [github.com](https://github.com) 註冊／登入帳號
2. 點右上角 `+` → `New repository`，取個名字（例如 `jiu-yi-bo`），按 `Create repository`
3. 進到新 repo 頁面，點 `uploading an existing file`，把這個資料夾**裡面所有檔案和資料夾**（包含 `netlify` 整個資料夾、`index.html`、`netlify.toml`、`package.json`、`.gitignore`）拖進去上傳，按 `Commit changes`
4. 到 [app.netlify.com](https://app.netlify.com) 註冊／登入（可以直接用 GitHub 帳號登入）
5. 點 `Add new site` → `Import an existing project` → 選 `GitHub` → 選你剛建立的 repo
6. Netlify 會自動偵測到 `netlify.toml`，建置設定通常不用改，直接按 `Deploy site`
7. 等 1–2 分鐘部署完成，會拿到一個 `xxxx.netlify.app` 的網址，打開測試

之後如果想改網站內容，直接在 GitHub 上編輯檔案存檔，Netlify 會自動重新部署。

## 方法二：用 Netlify CLI（如果你電腦裝了 Node.js，習慣用終端機）

```bash
npm install -g netlify-cli
cd 這個資料夾路徑
npm install
netlify login
netlify deploy --prod
```

部署時 `publish directory` 選 `.`（目前資料夾本身）即可。

---

## 部署完成後怎麼確認後端真的有連上？

打開網站，如果畫面**最上面沒有出現橘色警示條**，就代表後端正常運作，局跟群聊資料會真的被儲存。

如果出現「⚠️ 連不到後端 API…」的警示條，代表 Netlify Functions 沒有成功部署，網站會自動退回離線範例模式（可以照樣操作介面，但資料不會儲存）。常見原因：

- **用方法一但忘了把整個 `netlify` 資料夾也上傳**：一定要連同 `netlify/functions/events.js` 和 `netlify/functions/chat.js` 一起上傳，缺一個都不行
- **Deploy log 裡 `npm install` 失敗**：到 Netlify 後台的 `Deploys` 分頁點進最新的部署紀錄看錯誤訊息，通常是 `package.json` 沒被一起上傳
- **直接把資料夾拖到 Netlify 首頁的「拖放部署」框**：這種方式不會跑 `npm install`，因此 `@netlify/blobs` 套件裝不起來，functions 會壞掉 — 請用上面方法一或方法二，會自動安裝套件

---

## 想自己改網站內容？

- 文字、樣式、版面都在 `index.html` 裡面，可以直接打開用文字編輯器改
- 「局」的初始範例資料在 `netlify/functions/events.js` 裡的 `seedEvents()` 函式，想換城市、活動範例可以直接改那邊（只有 Blobs 資料庫是空的時候才會用到這個初始資料）
- 如果想清空所有人建立的局，重新從範例資料開始，到 Netlify 後台找到這個 site 的 `Blobs` 分頁，刪除 `jyb-data` store 即可
