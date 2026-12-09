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
