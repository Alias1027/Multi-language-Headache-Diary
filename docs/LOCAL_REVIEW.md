# 本机验收 / Local checks · 0.8.2 · 2026-12-29

从含 package.json 的源码目录运行。使用 Node.js 24。自动测试使用合成数据及临时目录，不需要提供本机日记、账号或密钥。微信分支独立运行自己的检查。

Use Node.js 24 from the folder containing package.json. Run only against synthetic data. No real diary, credentials or production connection is needed. Run the mini-program checks in their separate branch.

| 命令 / Command | 复核内容 / What it checks |
| --- | --- |
| `node --test tests/*.test.mjs` | 全量服务、权限、历史和日期结果回归。部分 Windows 环境需要允许临时目录链接。Full Node suite, including disposable filesystem links. |
| `node --test tests/long-offline-recovery.test.mjs` | 30 天旧日志迁移和中断重试、90 天备份及恢复失败、365 天与三次修订的丢回执重放。Legacy upgrade, encrypted recovery and lost-acknowledgment replay in temporary storage. |
| `node scripts/diary-baseline.mjs` | 8 时区 96 个样本、11 项逐日核对、28/180/365 天三档性能负载。Fixed date and summary digests, metric reconciliation and local timings. |
| `node scripts/local-review.mjs --core-only` | 无浏览器依赖的专项测试。Run the targeted tests and timing baseline without browser dependencies. |
| `node scripts/local-review.mjs` | 四项专项连跑，含医生双页、八语摘要、弱网和 Android 模拟桥接。Targeted suite with browser checks. |
| `node scripts/clinician-tabs-check.mjs` | 同浏览器跨页换号、前台恢复、授权变化和原表单保护。Session, foreground and grant checks. |
| `node scripts/guided-browser-check.mjs` | 分步、冲突定位及保存前确认。Guided entry, date conflicts and review. |
| `node scripts/assessment05-browser-check.mjs` | 成人评估试填、账号隔离与修订。Bilingual adult forms, account isolation and revisions. |
| `node scripts/trace-browser-check.mjs` | Chrome 下八语 × 320、390、1200 像素，长文本、RTL 分数方向、日期、焦点、打印。Long text, RTL ratios, dates, keyboard focus and print in 24 viewport cases. |

浏览器脚本需要可用的 Playwright 和 Chromium。若未放在默认位置，可将 PLAYWRIGHT_MODULE 设为 Playwright 模块的绝对路径，将 BROWSER_EXECUTABLE 设为 Chrome 可执行文件路径。没有 npm 时可以直接运行 package.json 中相应的 node 命令。无需移动交付数据。

Browser scripts require Playwright and Chromium. Set PLAYWRIGHT_MODULE to the absolute path of an existing Playwright module and BROWSER_EXECUTABLE to Chrome if needed. Where npm is unavailable, run the corresponding node commands from package.json.

## 性能对照 / Compare timings

在同一机器、同一 Node 版本和相近负载下，将首次输出保存在源码目录以外的新文件中。PowerShell 示例使用唯一的临时文件名。

Use the same hardware, Node version and comparable system load. Save the first output outside the source tree. This PowerShell example creates a new temporary file.

```powershell
$reference = New-TemporaryFile
node scripts/diary-baseline.mjs | Set-Content -LiteralPath $reference.FullName -Encoding utf8
node scripts/diary-baseline.mjs $reference.FullName
```

比较输出中的 medianMs 和 medianChangePercent。计时只覆盖摘要计算，环境波动不代表功能退化。摘要指纹或日期核对不一致会使测试失败，应先复核统计口径和变更原因，再决定是否更新基准。不要以刷新哈希消除失败。

Compare medianMs and medianChangePercent. Timings cover summary calculation only. A digest mismatch or an unreconciled date count fails the test. Investigate changes to the calculation before accepting any new reference.

## 验收边界 / Scope

浏览器断网模拟和加密备份的合成存储桥接不能验证原生文件选择、系统强制终止、断电或真实网络切换。已发布的 APK 不含本轮源码修订。母语核对、实体设备及临床适用性需要另行验证。

The synthetic storage bridge and browser network simulation do not test native file selection, forced termination, power loss or a physical network handoff. This patch is not in the published APK. Native-language, device and clinical review remain separate.
