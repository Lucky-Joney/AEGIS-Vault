# AEGIS Vault 2.1.1 Hardened — Mobile 測試原始碼

以 V2.0 原始碼為基礎。保留 V1.1 AES-GCM 及 V2.0 AEGIS-256 密文解密；新資料一律 AEGIS-256。未經獨立安全審計，勿以唯一副本或敏感資料測試。

## 安全配置
- Profile 1: Argon2id 64 MiB / 3 次（行動相容）。
- Profile 2: Argon2id 128 MiB / 4 次（預設）。
- Profile 3: Argon2id 256 MiB / 6 次（高記憶體需求）。
- Profile 4: Argon2id 512 MiB / 8 次（實驗性，可能使手機頁面崩潰）。
- Profile 128: 256-bit 直接隨機金鑰；格式 AEGISKEY1: + 43 字元無 padding 的 canonical Base64URL，須單獨安全備份。此模式不使用 Argon2id，安全性依賴金鑰確實是 32 bytes 安全亂數。不可使用自製的低熵金鑰。無密碼復原機制。

AEGIS02! header 維持 57 bytes (magic 8, profile 1, random salt 16, random nonce 32)，完整 header 作為 AAD，32-byte tag。Profile 128 的 salt 不參與金鑰衍生。V2.0 無法解密新增的 profile 3/4/128；profile 1/2 保持格式相容。所有配置固定列舉，禁止自動降級；高記憶體解密需確認。Argon2id 使用 Libsodium API 的並行度設定，而非完全照搬 RFC 9106。單檔仍為 50 MiB，不是串流加密。

## 直接更新原儲存庫（V2.0 → V2.1.1）
1. 備份目前程式碼、加密檔案、密碼及金鑰。不要刪除舊 App 或儲存庫。
2. 解壓縮本 ZIP，將其中的 `src/`、`build.mjs`、`package.json`、`test.mjs`、`verify-build.mjs`、`README.md` 上傳至現有儲存庫 main 根目錄，覆蓋同名檔案。保留目錄結構，不要多包一層資料夾。
3. 必須同步覆蓋 `.github/workflows/pages.yml`，可直接在 GitHub 網頁編輯舊檔並貼上本包內容。建議將 workflow 最後提交，避免部分更新的中間狀態被建置。若前一批提交的建置失敗，最終完整提交會再執行。
4. Settings → Pages → Source 保持 GitHub Actions，不需要新儲存庫或新網址。Actions → Build and deploy AEGIS Vault V2.1.1，確認測試、建置、完整性檢查與部署全部成功。
5. 使用原本網址。首次從 V2.0 更新時，舊 Service Worker 可能還在控制頁面：先備份工作區，關閉全部舊分頁及主畫面 App，再重新開啟。如仍不更新，清除該站網站資料前務必備份；之後新版有「檢查更新」。
6. Android 使用 Chrome 一般分頁，按頁面底部「安裝／加入主畫面」。若瀏覽器發出安裝事件則顯示原生安裝提示，否則顯示手動操作指引。也可直接使用 Chrome ⋮ 選單的安裝應用程式／安裝與建立捷徑。iPhone 使用 Safari 分享 → 加入主畫面。無法保證所有 Android 裝置均可安裝為獨立 App。
7. 測試新舊格式、錯誤金鑰、竄改、兩種手機瀏覽器、離線冷啟動與更新；尚未通過實機測試前保留原始資料。

本機建置：Node.js 22，`npm install --ignore-scripts`、`npm test`、`npm run build`、`node verify-build.mjs`。目前 npm registry 無法在開發容器連線，未產出 lockfile。正式發布前應審核首次 CI 產生的 package-lock.json、提交並改用 npm ci，將所有 Actions 固定到經審查的 commit SHA，獨立審計依賴及發布流程。

## V2.1 強化
- 啟動時使用本機原生 Libsodium 產生的固定 AEGIS-256 和 Argon2id 向量，驗證 encrypt/decrypt 及拒絕竄改；失敗則不啟用新格式加解密。
- Build 自動重算 HTML CSP inline hash，worker 以 SHA-256 指紋命名。SW 安裝時核對資源 SHA-256 後才啟用，版本快取按 scope 隔離，清理本應用舊快取。這只能檢查發布資源一致性，不能防止攻擊者同時修改網站與 SW，並非獨立簽章或供應鏈審計。
- 手動檢查更新、更新提示，不強制重新載入而丟失資料；關閉或清除時可取消進行中的 worker 運算。記憶體清理僅盡力，無法保證 JS 字串、瀏覽器、系統鍵盤、剪貼簿和 Blob 的安全抹除。
- 安全配置和金鑰模式選項、密碼長度提示（不估計真實熵）。保持原手機介面。

## 驗證狀態
已產生並核對原生 Libsodium 的固定測試向量，JS 靜態語法檢查。npm 依賴未能下載，尚未跑 V2.1 真正的 WASM 測試、建置及 iOS/Android 實機測試。256/512 MiB 只是待驗證配置。大型檔案串流、硬體金鑰儲存、獨立發布簽章及安全審計未完成。
