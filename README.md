# AEGIS Vault 2.3.0 — Preferences & UI

以原倉庫 `main` 已成功部署的 V2.2.3（`bdb5a94bbd264d836cc0c8fe09cd47e160a42695`）為基礎。本版只實作使用偏好及介面動畫，不變更加密核心、封包、檔案限制、離線策略或 GitHub Actions 部署流程。

## 新功能
- 設定 → 使用偏好 → 記住加密強度：預設開啟，保存上次選擇的 profile（64/128/256/512 MiB 或隨機金鑰模式）。關閉後不再保存，下一次開啟恢復預設 128 MiB / 4 次；不影響本次所選配置。若儲存不可用或偏好不合法，採用預設，不會自動降低正在執行的加密配置。
- 主題：跟隨系統（預設）、淺色、深色；立即生效並保存非敏感偏好。系統色彩變化時自動更新跟隨系統模式。iOS 系統狀態列的實際呈現仍取決於系統及 PWA。
- 語言：繁體中文（原預設）、简体中文、English。介面標籤、加解密狀態、內建錯誤、系統分享及安裝指引均已本地化；瀏覽器或作業系統自行顯示的提示、檔案名稱、原始文字及密文不會被翻譯。切換語言不重新載入頁面。
- 動畫：實際切換加密、解密、設定或文字／檔案時，以 180 ms 輕量淡入及位移過渡。重複點擊當前模組不觸發動畫或重置。尊重系統減少動態效果設定，保留固定頂部及隱藏捲動條。
- 不持久化密碼、金鑰、原始文字、密文或檔案。新增本機儲存鍵僅 `aegis.ui.language`、`aegis.ui.theme`、`aegis.ui.rememberProfile`、`aegis.ui.profile`；既有 `aegis.autoClear` 偏好不變。記住密碼仍為單次頁面記憶體模式，預設關閉。
- AEGIS-256、Argon2id、全部 profile、舊 AEGIS1:/AEGIS2: 與無前綴密文相容、純 Base64 文字輸出及直接解密保留。512 MiB 不加實驗標記或事前記憶體確認，不會自動降級。密鑰備份及未儲存資料更新確認仍保留。

## V2.2.3 → V2.3.0 增量更新（本次請以此節為準）
1. 備份原始資料、密碼、金鑰與現有程式碼。
2. 解壓 `AEGIS-Vault-V2.3.0-Incremental.zip`，依原路徑覆蓋 `src/index.html`、`build.mjs`、`package.json`、`test-ui.mjs`、`verify-build.mjs`、`README.md`。不要多包一層資料夾；不需要刪除任何檔案。
3. **不要更新 `.github/workflows/pages.yml`。** 目前 Actions 工作流程名稱仍可顯示 V2.2.1，實際版本由原始碼及構建腳本決定。`src/core.js`、`src/worker.js`、`src/sw.js`、`src/manifest.webmanifest`、三個圖示及 `test.mjs` 均不需更新。
4. 保持原 GitHub Pages Source = GitHub Actions，確認最新提交的 `npm test`、`npm run build`、`node verify-build.mjs` 及 deploy 成功。原網址 https://lucky-joney.github.io/AEGIS-Vault/ 不變。
5. 備份工作區後開啟設定 → 檢查更新；載入新版，確認版本為 2.3.0。測試三種語言、三種主題、重開後安全配置偏好、文字加解密及舊密文相容。

## 驗證狀態
- 本機 Node 模擬 UI 測試 20 項全部通過（原 15 項及新增 5 項偏好、隱私、翻譯及動畫測試）。
- Chromium 離線 DOM 模擬測試在 320、390、412、1280 像素寬度通過，包含主題、語言、偏好恢復、固定標題、無水平溢出、模擬加解密操作。使用模擬 Worker 與本機儲存，不是真實密碼學運算、PWA 重新載入或部署測試。
- npm registry DNS 不可用，本次完整 Libsodium/WASM 加密測試、正式 build 與 verify-build 需由 GitHub Actions 完成；iOS、Android 實機、獨立安全審計尚未進行。請勿使用唯一副本測試。

## 歷史版本紀錄（僅供參考）
以下歷史說明包含當時的發布步驟及測試狀態，**不適用於 V2.3.0 增量更新**；本次只按上方更新清單操作，無需改動 pages.yml。

# AEGIS Vault 2.2.1 — Mobile UI 介面迭代

本版以 V2.2.0 為基礎，只調整介面與設定，不加入新的加密功能。不改動 core.js、worker.js、密文格式或安全等級。512 MiB / 8 次保留，不加實驗標籤或記憶體確認彈窗。原網址、原 PWA manifest ID 及原儲存庫均不變。

## 本次介面變更
- 固定頂部標題及三個模組按鈕：加密、解密、設定；頂部包含 iOS safe-area 留白。
- 隱藏頁面和文字框的捲動條，保留正常捲動和檔案處理狀態；系統或瀏覽器自有指示器不受網頁完全控制。
- 移除加密、解密頁的宣傳標題與說明句；文字、檔案、安全配置和主要操作保留。設定集中管理安全與隱私、安裝、版本更新及版本資訊。
- 記住密碼/金鑰預設關閉，開啟後只保留在此次頁面執行期間，切換加解密或文字/檔案時可沿用，確認欄不自動填入；關閉選項、清除工作區、頁面離開或重新載入即清除。關閉選項時進入設定也會清除密碼，請先備份。絕不把密碼或金鑰寫入 localStorage 或 sessionStorage；僅保存自動清除開關的布林偏好。瀏覽器及系統仍可能管理記憶體、鍵盤、密碼管理器及剪貼簿，無法承諾安全抹除。
- 離開畫面自動清除優先於記住密碼。未儲存工作區的更新確認及隨機金鑰備份確認仍保留，並非 512 MiB 運算提示。
- 保留跟隨系統深淺色模式、批量檔案處理與既有檔案限制。

## 原儲存庫直接更新
1. 先備份原始碼、加密資料及金鑰。解壓 ZIP，把 src/、build.mjs、package.json、test.mjs、test-ui.mjs、verify-build.mjs、README.md 上傳到原 main 根目錄並覆蓋同名檔案；不要多包一層資料夾。
2. 最後覆蓋 .github/workflows/pages.yml（亦可直接編輯 GitHub 上的舊檔）。Pages Source 保持 GitHub Actions。不需新建儲存庫。
3. Actions 內確認 V2.2.1 工作流程的測試、建置、完整性檢查與部署全部成功。原網址 https://lucky-joney.github.io/AEGIS-Vault/ 不變。
4. 開啟設定 → 檢查更新；若舊 PWA 尚未更新，先備份工作區，關閉全部舊分頁後重開。確認設定中顯示 2.2.1。

## 測試狀態
- 本地 9 項 Node 模擬 UI 測試通過。
- Chromium 模擬視窗 320×568、390×844、412×915、1280×800 的固定頂部、無橫向溢出、模組切換、記住密碼開關均通過；使用模擬 Worker，並非真實加密運算。
- 原加密核心及 Worker 逐字節未改。此次尚未建置 npm/WASM，也未進行 iPhone Safari、Android Chrome 實機、PWA 更新及獨立安全審計。請等待 GitHub Actions 變綠再測試，保留原始資料。

## V2.2.0 歷史說明（以下為前版記錄）

# AEGIS Vault 2.2.0 Hardened — Mobile 測試原始碼

以 V2.1.1 原始碼為基礎。保留 V1.1 AES-GCM 及 V2.0 AEGIS-256 密文解密；新資料一律 AEGIS-256。未經獨立安全審計，勿以唯一副本或敏感資料測試。

## 安全配置
- Profile 1: Argon2id 64 MiB / 3 次（行動相容）。
- Profile 2: Argon2id 128 MiB / 4 次（預設）。
- Profile 3: Argon2id 256 MiB / 6 次（高記憶體需求）。
- Profile 4: Argon2id 512 MiB / 8 次（極限強度，依裝置實際可用記憶體運行）。
- Profile 128: 256-bit 直接隨機金鑰；格式 AEGISKEY1: + 43 字元無 padding 的 canonical Base64URL，須單獨安全備份。此模式不使用 Argon2id，安全性依賴金鑰確實是 32 bytes 安全亂數。不可使用自製的低熵金鑰。無密碼復原機制。

AEGIS02! header 維持 57 bytes (magic 8, profile 1, random salt 16, random nonce 32)，完整 header 作為 AAD，32-byte tag。Profile 128 的 salt 不參與金鑰衍生。V2.0 無法解密新增的 profile 3/4/128；profile 1/2 保持格式相容。所有配置固定列舉，禁止自動降級；256/512 MiB 加密及解密不再顯示高記憶體確認彈窗；實際錯誤仍會顯示。Argon2id 使用 Libsodium API 的並行度設定，而非完全照搬 RFC 9106。單檔仍為 50 MiB；每批最多 10 個檔案、合計 100 MiB，各檔獨立加密，不是串流加密。

## 直接更新原儲存庫（V2.1.1 → V2.2.0）
1. 備份目前程式碼、加密檔案、密碼及金鑰。不要刪除舊 App 或儲存庫。
2. 解壓縮本 ZIP，將其中的 `src/`、`build.mjs`、`package.json`、`test.mjs`、`test-ui.mjs`、`verify-build.mjs`、`README.md` 上傳至現有儲存庫 main 根目錄，覆蓋同名檔案。保留目錄結構，不要多包一層資料夾。
3. 必須同步覆蓋 `.github/workflows/pages.yml`，可直接在 GitHub 網頁編輯舊檔並貼上本包內容。建議將 workflow 最後提交，避免部分更新的中間狀態被建置。若前一批提交的建置失敗，最終完整提交會再執行。
4. Settings → Pages → Source 保持 GitHub Actions，不需要新儲存庫或新網址。Actions → Build and deploy AEGIS Vault V2.2.0，確認測試、建置、完整性檢查與部署全部成功。
5. 使用原本網址。從舊版更新時，舊 Service Worker 可能還在控制頁面：先備份工作區，關閉全部舊分頁及主畫面 App，再重新開啟。如仍不更新，清除該站網站資料前務必備份；之後新版有「檢查更新」。
6. Android 使用 Chrome 一般分頁，按頁面底部「安裝／加入主畫面」。若瀏覽器發出安裝事件則顯示原生安裝提示，否則顯示手動操作指引。也可直接使用 Chrome ⋮ 選單的安裝應用程式／安裝與建立捷徑。iPhone 使用 Safari 分享 → 加入主畫面。無法保證所有 Android 裝置均可安裝為獨立 App。
7. 測試新舊格式、錯誤金鑰、竄改、兩種手機瀏覽器、離線冷啟動與更新；尚未通過實機測試前保留原始資料。

本機建置：Node.js 22，`npm install --ignore-scripts`、`npm test`、`npm run build`、`node verify-build.mjs`。目前 npm registry 無法在開發容器連線，未產出 lockfile。正式發布前應審核首次 CI 產生的 package-lock.json、提交並改用 npm ci，將所有 Actions 固定到經審查的 commit SHA，獨立審計依賴及發布流程。

## V2.1 強化
- 啟動時使用本機原生 Libsodium 產生的固定 AEGIS-256 和 Argon2id 向量，驗證 encrypt/decrypt 及拒絕竄改；失敗則不啟用新格式加解密。
- Build 自動重算 HTML CSP inline hash，worker 以 SHA-256 指紋命名。SW 安裝時核對資源 SHA-256 後才啟用，版本快取按 scope 隔離，清理本應用舊快取。這只能檢查發布資源一致性，不能防止攻擊者同時修改網站與 SW，並非獨立簽章或供應鏈審計。
- 手動檢查更新、更新提示，不強制重新載入而丟失資料；關閉或清除時可取消進行中的 worker 運算。記憶體清理僅盡力，無法保證 JS 字串、瀏覽器、系統鍵盤、剪貼簿和 Blob 的安全抹除。
- 安全配置和金鑰模式選項、密碼長度提示（不估計真實熵）。保持原手機介面。

## V2.2.0 更新
- 移除 512 MiB 實驗性標籤；256/512 MiB 加密與解密都不再顯示記憶體確認彈窗。原有金鑰備份及有未儲存資料時的更新確認仍保留。密碼錯誤或記憶體不足仍顯示錯誤，不會自動降低安全配置。
- 批量檔案加解密：同一組密碼或金鑰逐個處理，個別檔案保持既有 AEGIS02! 封包；加密檔名使用 96-bit 隨機識別字，原始檔名在密文內。每個成功的檔案均可獨立儲存／分享，個別失敗不影響已成功的結果。最多 10 個、合計 100 MiB，單檔 50 MiB（解密容許封包額外開銷）。沒有把不同檔案打包為一個封包，也沒有加入大型檔案串流格式。
- 可轉移的 ArrayBuffer 傳遞至 Web Worker，減少跨執行緒複製。工作區清除後取消尚未完成的作業；避免舊工作回應覆蓋新工作。瀏覽器的記憶體消耗仍取決於 WASM、Blob 和系統；保留原始檔案。
- GitHub Actions 的直接引用固定到 V2.1.1 成功構建日誌中的 commit SHA，建置 job 只讀、部署 job 才有 Pages 和 OIDC 寫入權限，checkout 不保留 token。此措施不是完整供應鏈審計，依賴 lockfile 尚未建立，間接 Action 引用仍需審查。
- 加入 test-ui.mjs，使用模擬 Worker 驗證批次 UI、容量限制、取消與錯誤處理、512 MiB 無確認彈窗。它不驗證真正的密碼學或瀏覽器行為。

## 驗證狀態
V2.1.1 已在 GitHub Actions 完成建置及密碼學自動化測試；V2.2.0 保持 core.js 不變。V2.2.0 本機 JavaScript 語法檢查及 6 項模擬 UI 測試通過。npm registry DNS 連線失敗，V2.2.0 完整 WASM 測試、建置和手機實機測試須由 CI 與使用者驗證。尚未發布到原儲存庫。512 MiB 已由使用者確認可在其裝置運行，其他裝置及大檔案批量運行未驗證。大型檔案串流、依賴鎖定、獨立簽章及安全審計未完成。

## V2.2.2 文字加解密修復
- 解密文字先去除空白、換行及指定零寬格式字元，檢查標準 Base64、補齊可無歧義還原的尾端 padding、校驗版本前綴與封包 magic 及最小長度。接受完整前綴或無前綴的完整封包；其他非法字元、錯誤版本及不完整資料顯示中文錯誤，不猜測或修復遺失密文。原有 AEAD 驗證不變。
- 文字加密完成後新增「直接解密」，在同一頁面記憶體中傳遞完整密文，不依賴剪貼簿；密碼仍按設定決定是否保留。複製失敗時嘗試瀏覽器選取複製，仍失敗才提示手動複製。
- 原核心、加密格式、512 MiB 配置不變。此修復並不能從截圖確認當時剪貼簿中具體非法字元。新增模擬 UI 及固定封包格式測試；完整密碼學、實機剪貼簿與部署測試仍需驗證。
- 原儲存庫直接覆蓋，pages.yml 最後更新。

## V2.2.3 純 Base64 文字輸出
- 基於 V2.2.2 修復版，新文字輸出不再附加 `AEGIS2:`；內部 AEGIS02! header、profile、salt、nonce、AAD、驗證標籤以及加密核心均不變。舊 AEGIS1:/AEGIS2: 與無前綴密文仍可解密。
- 直接解密按鈕不再依賴文字前綴。保持原本 UI、密碼記憶設定、512 MiB 無事前確認、檔案功能。
- 本次只變更文字外層表示及其測試，並更新版本與部署設定。模擬 UI 測試不等同真實密碼學回歸；仍需 GitHub Actions 及手機實機驗證。原倉庫覆蓋更新，pages.yml 最後提交。
