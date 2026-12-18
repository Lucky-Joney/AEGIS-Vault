# Security Policy / 安全政策

## Supported versions / 支持版本

Security maintenance targets the latest stable release of AEGIS Vault. Older releases are not guaranteed to receive security fixes. Compatibility with historical ciphertext does not imply continued security support for older application versions.

安全维护以最新稳定版本为主，旧版本不保证获得安全修复。支持历史密文解密不代表继续维护旧版应用程序。

## Reporting a vulnerability / 漏洞报告

Please report suspected security vulnerabilities privately through [GitHub private vulnerability reporting](https://github.com/Lucky-Joney/AEGIS-Vault/security/advisories/new), when available. If private reporting is unavailable, open an issue asking for a private reporting channel without revealing vulnerability details.

请优先通过上述 GitHub 私密漏洞报告入口提交安全问题。如入口尚不可用，可创建 Issue 请求私密联系方式，但不要公开漏洞细节。

Include the affected version, browser and operating system, reproduction steps using synthetic test data, expected and actual behavior, and potential impact. Never include real passwords, private keys, personal files, sensitive plaintext or production credentials. Please allow time for investigation and coordinated disclosure before publishing exploit details. No fixed response time or bug bounty is promised.

请提供受影响版本、浏览器及操作系统、使用虚构测试数据的复现步骤、预期与实际行为及潜在影响。禁止提交真实密码、私钥、敏感明文、个人文件或生产凭据。请在公开漏洞细节前给予调查、修复及协调披露的合理时间。本项目不承诺固定响应时间或漏洞奖金。

## Security boundaries / 安全边界

AEGIS Vault is a browser-based, local-processing encryption application. Its security depends on the integrity of the delivered application, browser, device, dependencies and credentials. Automated tests and resource hashes are not substitutes for independent security auditing. The project has not completed an independent security audit and makes no claim of FIPS product validation. Keep independent backups and verify decryption before relying on encrypted data as the only copy.

AEGIS Vault 是在浏览器本地处理数据的加密应用。安全性依赖发布程序、浏览器、设备、依赖库及凭据的完整性与安全性。自动化测试和资源哈希不能替代独立安全审计。目前尚未完成独立安全审计，不宣称产品已通过 FIPS 验证。请保留独立备份，并验证解密成功后再考虑处理原始资料。
