# Pixel Quiz Game 🎮

這是一個基於 React + Vite 開發的像素風闖關問答遊戲。
遊戲特色包含：
- 👾 8-bit 像素藝術風格
- 🤖 DiceBear API 自動生成像素關主
- 📊 結合 Google Sheets 作為後端資料庫
- 📝 使用 Google Apps Script 進行題目讀取與成績計算

---

## 🚀 安裝與執行 (前端)

### 1. 下載專案與安裝依賴
```bash
# 進入專案資料夾
cd pixel_game

# 安裝 Node.js 套件
npm install
```

### 2. 設定環境變數
請複製 `.env` 檔案並填入您的 Google Apps Script 連結：
```ini
# .env 檔案內容
VITE_GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/您的部署ID/exec
VITE_PASS_THRESHOLD=3       # 通過門檻 (答對幾題算過關)
VITE_QUESTION_COUNT=5       # 每次遊玩隨機抽取的題目數
```

### 3. 啟動開發伺服器
```bash
npm run dev
```
啟動後打開瀏覽器訪問 `http://localhost:5173`。

---

## 🚀 部署到 GitHub Pages (自動化)

本專案已設定 GitHub Actions，每次推送到 `main` 分支時會自動部署。

### 設定步驟
1. 將專案推送到 GitHub Repository。
2. 進入 Repo 的 **Settings** > **Secrets and variables** > **Actions**。
3. 新增 Repository Secret：
    - Name: `VITE_GOOGLE_APPS_SCRIPT_URL`
    - Value: `您的 Google Apps Script 網頁應用程式網址`
4. (選填) 新增 Repository Variable (Variables 分頁)：
    - `VITE_PASS_THRESHOLD`: 例如 `3`
    - `VITE_QUESTION_COUNT`: 例如 `5`
5. 進入 **Settings** > **Pages**：
    - **Build and deployment source**: 選擇 "Deploy from a branch"
    - **Branch**: 選擇 `gh-pages` / `/ (root)` (注意：這個分支會在第一次 Action 執行成功後自動建立)

設定完成後，修改程式碼並 push，GitHub Actions 就會自動打包並部署到您的 Pages 網址！

---

## ☁️ Google Sheets 與 Apps Script 設定 (後端)

### 1. 建立 Google Sheets
建立一個新的 Google Sheet，並新增下方兩個**工作表 (Tab)**：

#### 工作表一：`題目`
請依照下方欄位順序建立標題列 (Row 1)：
> **注意**：欄位順序必須完全一致

| A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|
| **題號** | **題目** | **A** | **B** | **C** | **D** | **解答** |

#### 工作表二：`回答`
用於紀錄玩家成績，請建立下方標題列：

| A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|
| **ID** | **闖關次數** | **總分** | **最高分** | **第一次通關分數** | **花了幾次通關** | **最近遊玩時間** |

---

### 2. 設定 Google Apps Script
1. 在 Google Sheet 中，點選上方選單的 **擴充功能 (Extensions)** > **Apps Script**。
2. 將專案中的 `google_apps_script.js` 內容完整複製並貼上到編輯器中 (`Code.gs`)。
3. 點選右上角的 **部署 (Deploy)** > **新增部署 (New deployment)**。
4. 設定如下：
    - **選取類型**：網頁應用程式 (Web app)
    - **說明**：Pixel Game API
    - **執行身分 (Execute as)**：**我 (Me)**
    - **誰可以存取 (Who has access)**：**所有人 (Anyone)** (重要！否則前端無法存取)
5. 點選 **部署**，並複製產生的 **網頁應用程式網址 (Web App URL)**。
6. 將此網址貼回專案的 `.env` 檔案中。

---

## 📚 題庫範例：生成式 AI 基礎知識

您可以直接複製下方表格內容到 Google Sheet 的 **「題目」** 工作表 (從 A2 開始貼上)：

| 題號 | 題目 | A | B | C | D | 解答 |
|:---:|---|---|---|---|---|:---:|
| 1 | 下列何者是 OpenAI 開發的知名語言模型？ | BERT | GPT-4 | AlphaGo | Stable Diffusion | B |
| 2 | 生成式 AI (Generative AI) 的主要功能是什麼？ | 僅能分析數據 | 生成新的內容 (文字、圖片等) | 僅能進行搜尋 | 僅能儲存資料 | B |
| 3 | ChatGPT 中的 "GPT" 代表什麼縮寫？ | Generative Pre-trained Transformer | Google Pre-trained Tool | General Processing Technology | Graphic Processing Transformer | A |
| 4 | 下列哪一個工具主要用於「文字生成圖片」？ | ChatGPT | Midjourney | GitHub Copilot | Excel | B |
| 5 | 大型語言模型 (LLM) 通常是使用什麼資料進行訓練的？ | 少量的手動標記資料 | 網際網路上的海量文本資料 | 僅由字典組成的資料 | 單一書籍的內容 | B |
| 6 | 在使用生成式 AI 時，所謂的 "Prompt" 是指什麼？ |AI 的輸出結果 | 使用者輸入的指令或提示 | AI 的內部程式碼 | 電腦的硬體規格 | B |
| 7 | 下列何者**不屬於**生成式 AI 的應用範疇？ | 撰寫電子郵件草稿 | 產生逼真的風景照片 | 實體更換電腦硬碟 | 編寫程式碼 | C |
| 8 | 關於 AI 幻覺 (Hallucination) 的描述，何者正確？ | AI 能夠看見鬼魂 | AI 產生自信但錯誤的資訊 | AI 拒絕回答問題 | AI 變得比人類聰明 | B |
| 9 | 使用 GitHub Copilot 主要是為了協助什麼工作？ | 繪圖設計 | 程式碼編寫與補全 | 影片剪輯 | 音樂創作 | B |
| 10 | 下列哪家公司開發了 LLaMA 系列模型？ | Google | Microsoft | Meta (Facebook) | Apple | C |
