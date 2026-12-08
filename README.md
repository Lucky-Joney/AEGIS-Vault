# AEGIS Vault 2.0 Mobile — 開發測試原始碼

這不是已建置、已審計的正式發布版。環境無法連到 npm，尚未執行 JavaScript/WASM 加密測試、建置或手機測試。保留 V1.1 原始檔與備份，請勿用重要資料測試。

## 建置
Node.js 22：`npm install`、`npm test`、`npm run build`。只發布 `dist/` 內容。`npm test` 包含以原生 Libsodium 產生的跨實作相容測試向量，以及雙模式、錯誤密碼、竄改測試。第一次成功安裝後請檢查並提交 package-lock.json，之後將工作流程安裝步驟改成 npm ci。正式發布應審查依賴及固定 Actions commit SHA。

## GitHub Pages
先建立獨立測試分支或測試儲存庫，勿直接覆蓋正在使用的版本。解壓縮後保留完整目錄結構（包含隱藏的 `.github/workflows/pages.yml`），將內容提交到測試儲存庫 main 分支。在 Settings → Pages → Source 選 GitHub Actions（不是 Deploy from a branch）。Actions 裡的 Build and deploy AEGIS Vault 工作流程會在測試和建置成功後部署。若初次推送早於 Pages 設定，可在 Actions 手動 Run workflow。手機上傳複雜目錄不方便時使用電腦或 Codex。

## 規格
AEGIS-256，256-bit key、256-bit nonce、256-bit tag，Argon2id v1.3，預設 128 MiB / 4 次，手動選擇 64 MiB / 3 次。Libsodium 的 KDF API 使用自身的並行度設定，並非完整照搬 RFC 9106 的四 lanes 設定。不會自動降級。舊 AEGIS01! 只解密。AEGIS02! 新格式 header 57 bytes: magic(8), profile(1), salt(16), nonce(32)，完整 header 作為 AAD，密文末尾 32 bytes tag。加密檔案元資料同 V1.1。使用獨立 Web Worker；不引入執行時 CDN。PWA 快取包括 worker bundle。現有版本的 Service Worker 可能在關閉所有舊頁面後才更新。

## 測試要求
確認 npm 依賴實際提供必要 API、WASM 及 32-byte tag；測試未通過禁止發布。iPhone Safari、主畫面 PWA、Android Chrome 分別測試兩種 KDF、離線冷啟動、舊版格式、文字/檔案、錯誤密碼及竄改；記錄耗時及記憶體限制。瀏覽器或網站本身若遭控制，仍可能竊取明文和密碼；需審計及受信任的發布管道。記憶體清除僅盡力而為。
