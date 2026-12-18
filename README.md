# AEGIS Vault

**V2.4.1 · Security hardening edition** — 本地优先的文字与文件加密 PWA，面向 iPhone、Android 和桌面浏览器。

- 使用入口：[AEGIS Vault](https://lucky-joney.github.io/AEGIS-Vault/)
- [安全政策](SECURITY.md) · [版本记录](CHANGELOG.md) · [第三方许可证](THIRD_PARTY_NOTICES.md) · [Actions](https://github.com/Lucky-Joney/AEGIS-Vault/actions)
- **本项目尚未通过独立第三方安全审计，不是 FIPS 认证产品。** 请使用非敏感数据测试，保留原始资料及凭据的独立备份。

## 功能与使用

1. 打开加密页面，选择文字或文件、安全配置、密码/金钥，执行加密后保存结果。选择后量子模式时使用收件者公钥；私钥必须独立安全备份，不可分享。
2. 解密页面接受完整 Base64 文字（也接受旧版 `AEGIS1:` / `AEGIS2:` 包装）或加密文件。输入正确密码、随机金钥或对应私钥，无需单独提供 Salt 或 Nonce。
3. 设置页支持繁体中文、简体中文、English，浅色/深色/系统主题、加密强度记忆与手动检查更新。记住密码仅限当前会话；不会将凭据写入 localStorage。界面清除不能保证系统内存、键盘或剪贴簿的安全抹除。
4. iPhone 使用 Safari 分享菜单加入主画面；Android 使用 Chrome 安装应用/加入主画面。首次加载及软件更新需要网络，缓存安装成功后可离线使用；实际支持取决于浏览器。

文件仍采用每文件独立加密的批处理：每批最多 10 个、总计 100 MiB，单个原始文件最多 50 MiB。尚不支持大型文件流式加密。高级密码生成器使用系统密码学随机源和拒绝采样，16–128 字符，可选择字符类别；短密码不具有 256-bit 熵。

## 加密技术规格

| 模式 | 密钥衍生/封装 | 数据加密 |
| --- | --- | --- |
| 1 移动兼容 | Argon2id，64 MiB / 3 次 | AEGIS-256 |
| 2 高强度（默认） | Argon2id，128 MiB / 4 次 | AEGIS-256 |
| 3 超高强度 | Argon2id，256 MiB / 6 次 | AEGIS-256 |
| 4 极限强度 | Argon2id，512 MiB / 8 次 | AEGIS-256 |
| 128 随机金钥 | 32-byte 随机密钥 | AEGIS-256 |
| 129 后量子混合 | ML-KEM-1024 + X25519，noble createKitchenSink，SHAKE256 / HKDF-SHA256 | AEGIS-256 |

AEGIS-256 使用 32-byte 密钥、32-byte Nonce、32-byte 验证标签。密码模式使用 16-byte Salt，Argon2id 采用 libsodium `crypto_pwhash` API（Argon2id v1.3）的参数，不等同于所有 RFC 9106 参数组合。随机金钥使用 `AEGISKEY1:` + 43 字符无 padding 的 Base64URL。后量子模式使用 `AEGISPQPK1:`（1600-byte 公钥）和 `AEGISPQSK1:`（32-byte 种子），均为无 padding Base64URL。混合 KEM 是本项目专用封装，不是 X-Wing 或标准互通协议，也不认证寄件者身份；应独立核验收件者公钥。

### 封包与相容性

所有新文字输出为标准 Base64，无外层文字前缀；二进制文件直接保存封包。偏移从 0 起算，完整 header 作为附加验证数据（AAD）。

| 格式 | Header | 其余部分 |
| --- | --- | --- |
| `AEGIS01!`（旧版只读解密） | 8-byte magic + 32-byte salt + 12-byte IV = 52 bytes | AES-256-GCM ciphertext + 16-byte tag；PBKDF2-SHA256 600,000 次 |
| `AEGIS02!` | 8-byte magic + 1-byte profile + 16-byte salt + 32-byte nonce = 57 bytes | AEGIS-256 ciphertext + 32-byte tag |
| `AEGIS03!` | 8-byte magic + 32-byte nonce + 1600-byte hybrid KEM ciphertext = 1640 bytes | AEGIS-256 ciphertext + 32-byte tag |

解密后的内容为 4-byte 大端 metadata 长度 + UTF-8 JSON metadata（文件名和类型）+ 原始内容。认证失败即停止；不自动降级。旧版无法解开其发布时尚未支持的模式。V2.4.1 不变更上述格式或加密核心。

## 安全架构与威胁边界

- 本地 Web Worker 执行加密，应用自身不主动上传明文、密码、私钥或密文；系统剪贴簿、分享、键盘、浏览器扩展不受本应用完全控制。PWA 更新会连接发布站点。
- 核心启动时进行自检，已知答案测试、密文篡改检测和混合 KEM 往返测试用于发现部分错误；自检失败不允许对应运算。密码丢失不能恢复，512 MiB 模式可能受设备内存限制。
- 发布使用提交的 npm lockfile、`npm ci --ignore-scripts`、真实加密/模拟 UI 测试、内容指纹、CSP、资源 SHA-256 检查和固定提交 SHA 的直接 GitHub Actions 引用。资源哈希不等同于独立签章；控制发布源的攻击者也可能同时修改资源及其哈希。未完成独立签名发布、可复现构建和第三方安全审计。
- V2.4.1 新增 PR 测试、PR 依赖审查（中等及以上已知漏洞）、CodeQL 扫描、Dependabot 配置及 main 发布限制。PR 检查不部署；直接上传 main 仍允许，发布前依然执行锁文件验证、测试和构建检查。CodeQL 和依赖审查不保证发现所有漏洞；未强制 PR，故不能将 PR 审查视为直接推送的强制关卡。
- GitHub 环境发布分支、Dependency graph、Dependabot alerts/security updates、Secret scanning、Push protection、私密漏洞报告及账号 2FA 需在后台核验/启用。配置文件存在不代表这些设置已启用。不要将真实凭据或个人资料放入 issue、PR、日志或仓库。

## 构建、验证与更新

要求 Node.js 22，使用现有提交的 `package-lock.json`：

```sh
node verify-lock.mjs
npm ci --ignore-scripts
npm test
npm run build
node verify-build.mjs
```

发布目录 `dist/`，包含构建时收集的 `THIRD-PARTY-LICENSES.txt`。构建验证涵盖文件哈希、CSP、PWA manifest 和许可证声明。部署保持 GitHub Pages Source = GitHub Actions，发布只允许 `refs/heads/main`。不再自动生成缺失锁文件；缺失或不匹配则停止发布。

增量更新请保留路径，覆盖变更文件、添加新增文件；完全未改的文件保留。不要删除原仓库、切换网址或重装 PWA。依赖改变时更新并审查锁文件；只改变项目版本时同步 lockfile 根项目的版本字段。正常更新不必重复替换未变化的工作流程。更新后确认 Actions 的 Build and deploy AEGIS Vault 成功，再到设置检查更新。若旧缓存未更新，先备份工作区再关闭旧分页面和 PWA 后重开。

## 许可证与安全报告

项目自身授权类型尚待所有者决定；此版本不添加项目开源许可证、不授予第三方新的使用或分发权限。第三方依赖依其各自许可证授权，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。构建后的完整第三方许可证可从 [发布站点](https://lucky-joney.github.io/AEGIS-Vault/THIRD-PARTY-LICENSES.txt) 获取（V2.4.1 成功部署后生效）。漏洞报告请阅读 [SECURITY.md](SECURITY.md)。

V2.4.0 的 31 项自动化测试及 GitHub Pages 发布已成功；V2.4.1 是待 CI 验证的安全加固更新，不能把前一版本的结果作为本版本已部署或已通过审计的证明。
