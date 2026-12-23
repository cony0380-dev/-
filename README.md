# 生存華語 Plus — Cloudflare Workers + D1 部署指南

《生存華語 Plus》是專為 INTACT Base 曼谷基地來台新型專班泰國大學生打造的行動優先（Mobile-First RWD）離線華語學習 App，目標協助學生於第二年通過 TOCFL A2。

本專案已整合：
- **前端**：React + TypeScript + Tailwind CSS + 離線 PWA（`manifest.json` + Service Worker）
- **後端 API**：Cloudflare Workers（`src/worker/index.ts`）代理 `/api/*`
- **資料庫**：Cloudflare D1（SQLite，含 `scenarios`、`progress`、`mistakes` 3 張資料表）
- **AI 對話與糾音教練（Step 04）**：後端代理 `POST /api/coach`，透過 Worker Secret 讀取 `GEMINI_API_KEY`，前端**絕不包含**任何金鑰

---

## 一、建立 D1 資料庫

1. 確認已安裝並登入 Wrangler：
   ```bash
   npx wrangler login
   ```
2. 建立 D1 資料庫：
   ```bash
   npx wrangler d1 create survival-mandarin-db
   ```
3. 複製終端機輸出的 `database_id`，貼到 `wrangler.jsonc` 中的：
   ```jsonc
   "d1_databases": [
     {
       "binding": "DB",
       "database_name": "survival-mandarin-db",
       "database_id": "貼上你的_DATABASE_ID"
     }
   ]
   ```

---

## 二、匯入資料表 Schema 與初始教材（Seed）

> 如需重新從 `src/data/mockSentences.ts` 產生 `seed.sql`：
> ```bash
> npx tsx scripts/generate-seed.ts
> ```
> （目前 `seed.sql` 已包含全部 8 個完整生存情境，涵蓋行前與抵台核心場景。）

### 1. 本機測試環境（`--local`）
```bash
npx wrangler d1 execute survival-mandarin-db --local --file=./schema.sql
npx wrangler d1 execute survival-mandarin-db --local --file=./seed.sql
```

### 2. Cloudflare 正式環境（`--remote`）
```bash
npx wrangler d1 execute survival-mandarin-db --remote --file=./schema.sql
npx wrangler d1 execute survival-mandarin-db --remote --file=./seed.sql
```

---

## 三、設定 Gemini API Secret（Step 04 AI 對話教練）

金鑰**只能**存在 Cloudflare Worker Secret，請勿寫入 `src/` 前端程式碼或 commit 到 GitHub：

```bash
npx wrangler secret put GEMINI_API_KEY
```

依提示貼上你的 Gemini API Key 即可。  
本機以 `wrangler dev` 測試時，可在根目錄建立 `.dev.vars`（已建議加入 `.gitignore`）：
```env
GEMINI_API_KEY=你的_KEY
```

> 若尚未設定 `GEMINI_API_KEY`，`/api/scenarios`、`/api/progress`、`/api/mistakes` 與離線「繁泰雙語生存卡」皆可正常使用；Step 04 `/api/coach` 會誠實提示需要設定 Secret。

---

## 四、本機建置與手動部署

```bash
# 1. 建置前端靜態資源至 ./dist
npm run build

# 2. （選用）啟動 Wrangler 本機預覽 Worker + D1
npx wrangler dev

# 3. 部署至 Cloudflare Workers 免費額度
npx wrangler deploy
```

---

## 五、連結 GitHub 啟用 Cloudflare Workers Builds 自動部署

1. 將本專案推送到你的 GitHub 儲存庫。
2. 登入 **Cloudflare Dashboard → Workers & Pages → Create → Workers → Import a repository**。
3. 選擇該 GitHub repo，並設定：
   - **Build command**：`npm run build`
   - **Deploy command**：`npx wrangler deploy`
   - **Root directory**：`/`
4. 在 Worker 的 **Settings → Variables and Secrets** 新增 Secret：
   - 名稱：`GEMINI_API_KEY`（類型選擇 **Secret**）
5. 在 **Settings → Bindings** 確認已綁定 D1 資料庫變數名稱為 `DB`（對應 `survival-mandarin-db`）。
6. 之後每次 `git push` 至預設分支，Cloudflare 就會自動建置並部署最新前端與 Worker API。

---

## 六、主要 API 端點

| 方法與路徑 | 說明 | 認證 Header |
| --- | --- | --- |
| `GET /api/scenarios` | 讀取 D1 教材情境清單（失敗時前端自動 fallback 本機 mock） | 選填 |
| `GET /api/progress` | 讀取使用者的 5 步驟進度與通關印章 | `X-User-Id: <UUID>` |
| `PUT /api/progress` | 更新單一情境的 5 步驟完成狀態、作答次數與活頁槽選擇 | `X-User-Id: <UUID>` |
| `GET /api/mistakes` | 讀取使用者的錯題紀錄清單（依錯誤次數排序） | `X-User-Id: <UUID>` |
| `POST /api/mistakes` | 新增或累加一筆錯題（重複時 `mistake_count + 1`） | `X-User-Id: <UUID>` |
| `DELETE /api/mistakes/:id` | 移除單筆已掌握的錯題 | `X-User-Id: <UUID>` |
| `POST /api/coach` | 代理 Gemini 20 秒情境對話與糾音分析，回傳嚴格 JSON | 選填 `X-User-Id: <UUID>` |
