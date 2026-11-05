# 0.8.2 maintenance / 维护记录 — 2026-11-05

## 中文

本轮保持患者头痛日记定位，集中修复实际使用中遇到的问题：

- 患者与医生的过期或缺失会话也能完成退出，避免卡在“登录过期”；有效会话的请求来源、角色及防跨站请求校验继续生效。
- 医生申请明确显示姓名仅在申请时必填（1–80 字符），八种语言均提供可读提示、定位错误字段并保留其他输入。已有账号登录无需姓名。账号审批、患者访问授权仍是独立步骤。
- Windows 启动、停止按 UTF-8 读取进程记录，兼容 PowerShell 5.1/7 和中文、空格路径。保留进程路径、启动时间及命令行核验。
- 将启动器纳入 `scripts/windows-portable`，便携打包从该目录读取启动器，避免外部资源带回旧版本。Windows CI 使用独立中文路径检查首次、重复/并发启动、停止、重启、端口冲突及数据保留。
- 中英文说明保留已发布的项目简介，并区分主分支维护修复与原发布附件。

**发布范围：** 本轮同步主分支源码，不覆盖既有 `v0.8.2` 标签、源码 ZIP、Windows ZIP、Android APK 或校验文件。旧 Release 附件不包含本轮维护修复；需要修复时使用当前主分支，或由部署者按下述步骤更新。真实手机、正式 HTTPS 部署、母语与临床可用性验收仍待完成。演示账号和密码仅在本机私下交付，不随源码发布，不提供通用登录密码。

**安全更新：** 先保存并导出尚未同步的浏览器记录，停止对应服务，备份完整 `data`（含 SQLite 和密钥）及旧程序。更新 `project`，将新源码的 `scripts/windows-portable` 内五个启动文件复制至便携包根目录，保留原 `data`、运行时、地址及端口。重新启动并核对记录；不要删除站点数据或将另一副本的空库覆盖原库。患者和医生可以在同一服务的不同标签页登录；医生入口为 `/clinician.html`。

本机验证通过：203 项核心测试，24 项 Windows 启动器检查，八种语言的申请完整流程，以及过期退出、医患审阅、患者记录、离线/弱网、Android 页面模拟与多语言布局脚本。源码与 Windows 便携打包校验通过；测试均使用隔离合成数据。远程运行结果见仓库 [Actions](https://github.com/Alias1027/Multi-language-Headache-Diary/actions)，以本次提交对应的运行记录为准；历史绿色结果不能代替本次验证。

## English

This maintenance keeps the patient headache diary scope and fixes observed usability failures:

- Expired/missing patient and clinician sessions can sign out successfully; active-session origin, role and CSRF checks remain enforced.
- Clinician registration explains the registration-only display name requirement (1–80 characters). All eight languages show readable validation, focus the invalid field and retain other inputs. Existing-account sign-in does not require a name. Operator approval and patient access permission remain separate.
- Windows startup/shutdown reads process records explicitly as UTF-8 across PowerShell 5.1/7, including Unicode and spaced paths. Process-path, start-time and command-line checks remain enforced.
- Portable launchers now live in `scripts/windows-portable` and packaging reads them from source, preventing older external resources from reintroducing the defect. Windows CI exercises clean/repeated/concurrent startup, stop/restart, port conflicts and data preservation in a disposable Unicode path.
- Bilingual documentation retains the published project introduction and distinguishes current-source maintenance from frozen release assets.

**Publication scope:** Update main-branch source without replacing the existing `v0.8.2` tag, source ZIP, Windows ZIP, Android APK or checksum files. Those original assets do not contain this maintenance; use current source or have the operator perform the update below. Physical-device, deployed HTTPS, native-speaker and clinical usability acceptance remain pending. Local demo credentials are privately delivered and excluded from source; no universal sign-in password is shipped.

**Safe update:** Save/export browser-pending entries, stop the correct service, and back up the complete `data` directory (SQLite and keys) plus the old program. Update `project` and copy its five `scripts/windows-portable` launcher files to the portable root. Keep the existing data, runtime, URL and port. Restart and verify records. Never clear site data or overwrite records with another copy's empty database. Patient and clinician sessions can coexist in separate tabs; the clinician portal is `/clinician.html`.

Local validation passed: 203 core tests, 24 Windows launcher checks, full registration flows in eight languages, and sign-out, care review, patient entry, offline/weak-network, simulated Android page and multilingual layout scripts. Source and Windows portable packaging verification passed. Tests use isolated synthetic data. Use this commit's run on [Actions](https://github.com/Alias1027/Multi-language-Headache-Diary/actions); older green runs do not validate this update.
