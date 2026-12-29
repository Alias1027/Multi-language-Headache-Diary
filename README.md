# Headache Diary Lab · 0.8.2-preview.2

[Release notes](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.8.2-preview.2) · [Windows x64 portable](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2-preview.2/headache-diary-windows-x64-0.8.2-preview.2.zip) · [Source](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2-preview.2/headache-diary-source-0.8.2-preview.2.zip) · [SHA-256](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2-preview.2/SHA256SUMS.txt) · [简体中文](README.zh-CN.md)

## Web and PWA research preview · 29 December 2026

**Try a fictional case.** Choose a date, record an attack or medication, then review and confirm the entry. The diary flags a date mismatch or conflicting answer before review. Opening the form from the redesigned home page preserves the selected date and draft.

- **Explore a visit summary.** Inspect the dates behind a measure in eight interface languages. Clinician access requires a service connection, approval and patient permission. Tabs recheck the active session and grant.
- **Try the optional adult assessment.** Open My diary → Comprehensive assessment 0.5. Its 14 modules are available in Chinese and English for review. Responses stay in the original browser and site, outside diary sync, exports and server backups. Keep site data intact.
- **Check the build.** This tag identifies a preview of app version 0.8.2. No new Android APK is included. The [earlier v0.8.2 release](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.8.2) retains the original Android 0.1.0-preview APK and its original ZIPs. Clinical suitability and physical-device testing remain open.

[User guide](docs/USER_GUIDE.en.md) · [Assessment scope](docs/ASSESSMENT_05.md) · [Third-party notices](NOTICE.md) · [Synthetic checks](docs/LOCAL_REVIEW.md)

## Maintenance update — 2026-11-05

Current source includes expired-session sign-out recovery, clear clinician registration validation in all eight languages, and Windows launcher fixes for Unicode paths and UTF-8 process records. Operator approval and patient permissions remain enforced. The original v0.8.2 Release attachments retain their published snapshot; these later fixes are in the main branch. See the [maintenance record and safe update instructions](docs/MAINTENANCE_2026-11-05.md).

## At a glance / 太长不看

**English:** Headache Diary Lab is an eight-language, patient-centered headache diary research prototype for daily status, attacks, actual medication use and treatment feedback, with traceable visit summaries. It offers a Windows portable package, browser/PWA access and an Android preview that works offline from first launch. Clinicians can review and follow up through separate, patient-authorized accounts. It is not a full medical record or e-prescribing system. The source is available for personal noncommercial learning and experimentation; institutional or commercial use requires prior written permission.

**中文：** Headache Diary Lab 是支持八种语言的患者端头痛日记实验原型，用于记录每日状态、头痛发作、实际用药和疗效反馈，并生成可追溯的就诊摘要。当前提供 Windows 便携包、浏览器/PWA，以及首次使用无需联网的 Android 预览版；医生可在患者授权后通过独立账号审阅并随访。本产品不是完整病历或电子处方系统。源码可见，个人非商业学习与实验可用；机构及商业使用须事先取得书面授权。

## Android offline patient preview 0.1.0-preview

A bundled Android app now starts offline without an account, supports consecutive-day entries in all eight languages, password-encrypted backups/restoration, and explicit account linking/manual synchronization to a deployed HTTPS service. Recording delegates to an installed phone recorder, with an existing-audio picker fallback. No speech model is bundled. Browser and PWA versions are retained.

[Installation, backup, sync and real-device checklist](docs/ANDROID_OFFLINE.md) · [Eight-language Android screenshots](docs/ANDROID_SCREENSHOTS.md). The [original 0.8.2 research pre-release](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.8.2) includes the Android 0.1.0-preview APK, source ZIP, Windows portable ZIP and checksums. [Hosted CI](https://github.com/Alias1027/Multi-language-Headache-Diary/actions/runs/40021043776) passed for the tagged commit; older CI results apply only to their own versions. **Physical-device acceptance is scheduled after the experimental pre-release; the candidate is not yet physically device-validated.** See [original release notes](docs/RELEASE_NOTES_0.8.2.md) and [post-pre-release testing tasks](docs/RELEASE_PARTICIPATION.md).

## 0.8.2 Sign-in portals and clinician access

The sign-in page clearly separates **Patient sign-in** and **Clinician sign-in**, using separate credentials. Choosing a portal neither changes an account's role nor grants access. Synthetic demonstration is a secondary option below the patient sign-in form.

Patients manage connection codes, clinician identity, access scope, expiry and revocation in **Settings → Clinician access**. **Advice & follow-up** shows a compact connection status and a **Manage access** shortcut. When no clinician is linked, **Connect my clinician** opens that settings section. Advice, plan history and patient feedback stay on the advice page.

Both portals and patient navigation are available in all eight languages, with right-to-left layout for Arabic and Urdu. Clinician registration still needs operator approval; sign-in and authorization require a service connection. Existing accounts, records and permissions are retained.



> **0.8.2 research pre-release.** Independent clinician sign-in, operator approval and revocable patient authorization replace simulated role switching. Existing v0.7.0 release assets and CI results describe v0.7.0 only. See [Clinician access guide](docs/CLINICIAN_ACCESS.md) for setup, patient permission and the review workflow. No electronic prescriptions or professional credential verification are provided.

**An eight-language, local-first research prototype for headache recording and clinician-readable follow-up.**

[简体中文 / Chinese](README.zh-CN.md) · **English documentation** · **0.8.2 research pre-release** · Node.js 24 · [Source-available license](LICENSE)

**Original v0.8.2 release and historical checks** [repository](https://github.com/Alias1027/Multi-language-Headache-Diary) · [four download assets](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.8.2) · [passing CI for the tagged commit](https://github.com/Alias1027/Multi-language-Headache-Diary/actions/runs/40021043776). Historical 0.7.0 and 0.6.1 remain available as separate versions; see [validation](docs/VALIDATION.md).

Headache Diary Lab connects daily status, headache episodes, medication use and reviewed voice-assisted input in one patient page. It produces reproducible summaries that show missing days and record coverage, alongside a separately authenticated and patient-authorized clinician workspace for assessments, advice and follow-up.

This release is for synthetic-data demonstrations and engineering evaluation. Translations, model accuracy and clinical outcomes have not been independently validated. Email delivery and the hospital receiver are local simulations; mini-program folders are integration scaffolds.


## Feature highlight: one-click Windows launch, browser access, and optional mini-program and PWA entry points

**Make the diary easier for patients and clinicians to try and open.** The separately prepared Windows portable delivery offers one-click startup. The browser is the main interface; mini-programs and PWA are optional entry points, with different readiness levels.

| Entry point | Available now | Deployment or validation still needed |
| --- | --- | --- |
| **Android offline patient app** | Separate APK starts without network/account, with eight languages, multi-day recording, native recorder access and encrypted backup/restore. | GitHub research pre-release APK; not published through an app store. Physical-device, cross-device restore and HTTPS sync acceptance remain pending. |
| **One-click Windows launch** | The full portable delivery includes its runtime and opens the browser on startup; local start/stop workflows have been verified. | This applies to the separately prepared Windows bundle. The GitHub source ZIP excludes the runtime and root launchers; source users need Node.js 24. |
| **Direct browser use** | Available on the host computer. Mobile users can choose browser access without a native app or PWA installation. | **Mobile access requires service deployment first.** Default startup remains local. An opt-in HTTPS reverse-proxy mode and configuration example are now included; an operator must deploy it and validate real devices. |
| **Optional mini-program entry points** | Web-container integration scaffolds for WeChat, Alipay and Douyin are included. | Service deployment, platform builds, eligibility/approval, business-domain setup and real-device QR testing are pending. No mini-program is live. |
| **Optional PWA entry point** | Manifest, cached shell and encrypted multi-day offline diary queue are implemented after initial setup. | Installation across target devices remains unverified. Mobile access needs deployment; a running backend is still required. Installation does not provide complete offline operation or activate real push notifications. |

See the [English usage guide and readiness boundaries](docs/USER_GUIDE.en.md) and [mini-program integration notes](miniapps/README.md). The portable delivery's Start Here pages provide device-specific instructions. The default local demo needs no separate database installation or speech-model download.

## Retained from 0.7.0: keep a diary through connectivity gaps

- **Multiple days offline:** after first online login and caching, continue daily entries and same-day amendments. Pending entries remain visible and encrypted in this browser; they are not silently counted as server-saved records.
- **Recoverable synchronization:** stable operation IDs, ordered replay, account checks, session-expiry recovery and explicit conflict/error states protect against duplicate submission and silent overwrites. Export pending records when review is needed.
- **Weak-network behavior:** cached static pages are used immediately; requests have finite timeouts. Reports and sharing require synchronization; voice/provider calls and care feedback remain service-dependent.
- **Mobile deployment foundation:** optional exact-origin HTTPS reverse proxy with Secure cookies, while default startup stays local. This is an operator-controlled synthetic pilot configuration, not a publicly deployed clinical service.

Read the [offline and weak-network guide](docs/OFFLINE_MOBILE.md), [mobile deployment guide](docs/MOBILE_DEPLOYMENT.md), and [English user guide](docs/USER_GUIDE.en.md). Browser storage can be cleared or evicted: request persistence where supported and keep a separate export. Older browsers without Web Locks cannot safely save the new queue. Eight-language phone-sized browser tests do not replace physical-device or native-language validation.

### 0.7.0 offline queue in all eight languages

All eight screenshots use the same synthetic diary at a 390 CSS-pixel viewport in a desktop browser, not a physical phone. See the [capture record](docs/screenshots/README.md).

| Chinese · 简体中文 | English |
| --- | --- |
| [![0.7.0 Chinese · 简体中文](docs/screenshots/offline-zh-070.jpg)](docs/screenshots/offline-zh-070.jpg) | [![0.7.0 English](docs/screenshots/offline-en-070.jpg)](docs/screenshots/offline-en-070.jpg) |

| Spanish · Español | French · Français |
| --- | --- |
| [![0.7.0 Spanish · Español](docs/screenshots/offline-es-070.jpg)](docs/screenshots/offline-es-070.jpg) | [![0.7.0 French · Français](docs/screenshots/offline-fr-070.jpg)](docs/screenshots/offline-fr-070.jpg) |

| Russian · Русский | Arabic · العربية · RTL |
| --- | --- |
| [![0.7.0 Russian · Русский](docs/screenshots/offline-ru-070.jpg)](docs/screenshots/offline-ru-070.jpg) | [![0.7.0 Arabic · العربية · RTL](docs/screenshots/offline-ar-070.jpg)](docs/screenshots/offline-ar-070.jpg) |

| Hindi · हिन्दी | Urdu · اردو · RTL |
| --- | --- |
| [![0.7.0 Hindi · हिन्दी](docs/screenshots/offline-hi-070.jpg)](docs/screenshots/offline-hi-070.jpg) | [![0.7.0 Urdu · اردو · RTL](docs/screenshots/offline-ur-070.jpg)](docs/screenshots/offline-ur-070.jpg) |

**0.7.0 local verification:** 169 core tests and 125 synthetic browser checks passed. Real phones, deployment and patient comprehension still need independent validation. [Evidence and reproduction](docs/VALIDATION.md).

## Previous 0.6.1: feedback history

- **Readable feedback history:** inspect individual patient updates alongside their plan version, source and time; earlier feedback remains available when a plan changes.
- **Traceable clinician summaries:** generated summaries include treatment plans, adjustments and patient-reported responses as a snapshot. Existing reports retain the content available when generated; advice and feedback never become actual medication entries automatically.
- **A focused release:** the patient diary remains the core product. Clinician accounts require operator approval and patient permission; reminders and hospital delivery remain local demonstrations. No speech model or real clinical service is activated by this update.

See the [patient workflow](docs/PATIENT_WORKFLOW.md), [representative product comparison and release priorities](docs/PRODUCT_COMPARISON.md), and [version-specific validation](docs/VALIDATION.md). The comparison uses first-party sources and identifies useful design patterns; it does not claim global novelty or superior clinical outcomes. This project is source-available, not OSI-approved open source.

**0.6.1 verification:** [Ubuntu and Windows CI](https://github.com/Alias1027/Multi-language-Headache-Diary/actions/runs/39118500923) each passed 137 automated tests and release/package checks. Earlier local checks include 101 browser checks using isolated synthetic data. See [validation and boundaries](docs/VALIDATION.md).

### New workflow examples

| Individual feedback history | Clinician summary with plan and feedback snapshot |
| --- | --- |
| [![0.6.1 individual synthetic feedback history](docs/screenshots/feedback-history-en-061.jpg)](docs/screenshots/feedback-history-en-061.jpg) | [![0.6.1 synthetic clinician summary with care history](docs/screenshots/clinician-summary-en-061.jpg)](docs/screenshots/clinician-summary-en-061.jpg) |

These examples use synthetic information. See [screenshot provenance](docs/screenshots/README.md); they demonstrate the interface and do not establish clinical effectiveness.

## Patient-centered changes in 0.6.0

This product is a **patient headache diary**, not a full medical chart, progress-note system or prescription engine. Patients can transcribe advice already received, identify its source, amend it without overwriting the original, and report their actual start, perceived changes or difficulty. Patient transcription remains visibly separate from clinician-entered confirmation; neither creates an actual dose entry.

An actual start date enables a 28-day-before/28-day-after diary view with complete-day eligibility and missing-record counts. This is descriptive observation, not a treatment-effect or causal conclusion. Voice candidates can be accepted or excluded individually; planned/advised/historical medication language is conservatively left for manual review. Rejected or unknown doses/units are not silently filled.

**Speech models remain optional interfaces only. No model, Python speech environment or cloud credential is included or enabled.** Text-based review works without them. See [patient workflow and limits](docs/PATIENT_WORKFLOW.md).

## Feature highlight: patient-controlled reminders

**Reminders that fit the patient's routine, designed to support continued diary use.** Patients choose the days, daily time and time zone, message language and content, and can adjust or disable the plan in Settings → Reminders.

- **Personalized with fewer interruptions:** quiet hours, pause dates, skipping completed daily check-ins and per-day deduplication reduce unnecessary repeat prompts.
- **Separate from clinical sharing:** explicit opt-in, with contacts and reminder history encrypted by the connected diary service and excluded from clinician summaries and clinical sharing.
- **Demonstrable and extensible:** test a saved plan and inspect its history; in-page notices, email, SMS, PWA, WeChat and Alipay have simulated channels with documented boundaries for future integration.

**Current status: every channel is a local simulation; no external messages are sent.** Real delivery requires provider setup, account binding and appropriate permission. Supporting continued use is a design goal; improved adherence and clinical outcomes have not been demonstrated. See [reminder behavior and integration boundaries](docs/REMINDERS.md).

**0.6.0 validation:** 122 automated tests and 71 browser checks passed locally with synthetic data. These are engineering checks, not clinical or model-accuracy validation. See [validation](docs/VALIDATION.md).

## What you can explore

- **One patient page:** daily status, pain location/quality, timing, symptoms, suspected triggers, acute medication, prevention and activity impact. Untouched starter forms do not become records.
- **Transparent summaries:** headache days, attacks and medication days remain separate. Missing/unknown responses, cross-midnight events, revisions and report periods have explicit rules.
- **Eight interface and report languages:** Chinese, English, Spanish, French, Russian, Arabic, Hindi and Urdu. Hindi is LTR; Arabic and Urdu are RTL. Changing the interface preserves existing reports and original notes.
- **Reviewed voice assistance:** record or upload original audio, retain it encrypted by the connected diary service, and review Chinese/English text candidates before filling the diary. Optional local/cloud adapters are provided; models and credentials are not bundled.
- **Authorized care workflow:** review → assessment → advice/plan record → follow-up, with versioned confirmations and patient feedback. A proposed plan never automatically becomes an actual dose record.
- **Sharing experiments:** explicit consent, encrypted packets, a mock recipient, receipts, idempotent retries and revocation of future sharing. JSON export and a limited FHIR R4 example are included.
- **Patient-controlled reminders (feature highlight):** configure days, time zone, language, message, quiet hours and pause dates in Settings. All six channels use local simulation; no real messages are sent. [Integration boundaries](docs/REMINDERS.md).
- **Offline drafts:** encrypted browser drafts and retry queues after the first successful visit. A trusted local device is required; encryption does not protect an unlocked or compromised device.

## Patient and clinician workflow

| Workspace | How to use it |
| --- | --- |
| **My diary** | Review the overview, record the day's status, complete relevant episode and medication fields, then review and save the entry. Untouched starter forms are excluded. |
| **Voice entry** | Open the floating panel, record/upload audio or type Chinese/English text, then review proposed fields and their source text before applying them. Automatic transcription requires a configured adapter. |
| **Advice & follow-up** | Review confirmed advice, each historical feedback entry and plan versions; use the connection-status shortcut to manage access in Settings. |
| **Visit summary** | Choose dates and language, generate a dated diary and care-history snapshot. |
| **Clinician entry** | Separate credentials, operator approval, patient permission, then review before confirmation. |
| **Settings** | Manage clinician access, language preferences, configurable simulated reminders, data export and the consent/receipt demonstration. The default demo does not send data to a real clinic. |

Use the language selector at the top of the page to change the interface. New reports follow that language unless a separate report preference or per-report choice is set. Existing reports and original free-text notes retain their own language.

## Downloads

[Release notes](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.8.2-preview.2) · [Windows x64 portable](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2-preview.2/headache-diary-windows-x64-0.8.2-preview.2.zip) · [Source](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2-preview.2/headache-diary-source-0.8.2-preview.2.zip) · [SHA-256](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2-preview.2/SHA256SUMS.txt)

### Original v0.8.2 including Android 0.1.0-preview

For the original build, download the [0.8.2 research pre-release](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.8.2) assets: [source ZIP](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2/headache-diary-source-0.8.2.zip), [Windows x64 portable ZIP](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2/headache-diary-windows-x64-0.8.2.zip), [Android 0.1.0-preview APK](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2/headache-diary-android-0.1.0-preview.apk), and [SHA256SUMS.txt](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.8.2/SHA256SUMS.txt). Verify each downloaded file against the checksum file; see the [Windows package guide](docs/WINDOWS_PORTABLE.md) and [Android guide](docs/ANDROID_OFFLINE.md). [Hosted checks for the tagged commit](https://github.com/Alias1027/Multi-language-Headache-Diary/actions/runs/40021043776) passed. The current documentation may be newer than the frozen release archives.

### Earlier published 0.7.0

Use the [v0.7.0 Release](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.7.0) Assets: [Windows x64 portable ZIP](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.7.0/headache-diary-windows-x64-0.7.0.zip), [source ZIP](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.7.0/headache-diary-source-0.7.0.zip), and [SHA256SUMS.txt](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/download/v0.7.0/SHA256SUMS.txt). These are separate from GitHub's automatic Source code archives. The portable ZIP includes Node.js 24 and Start/Stop; source users supply Node.js 24.

Extract to a new writable folder. Distributed archives contain no existing users, data, keys or audio. Existing users: back up the complete data directory and export pending browser records before upgrading; retain the same browser origin and original data/keys. Do not overwrite data with a clean package. See [portable upgrade/first use](docs/WINDOWS_PORTABLE.md). The v0.6.1 release and assets remain unchanged.

## Help test the prototype

Interested users can try a few synthetic tasks and share usability, language or accessibility feedback. No coding experience or personal health information is needed; participation is optional and this is not a clinical trial. See the [bilingual invitation](docs/TEST_INVITATION.md) and [tasks and feedback template](docs/RELEASE_PARTICIPATION.md). Contact **Junhui Liu M.D.** at [junhuiliu1025@gmail.com](mailto:junhuiliu1025@gmail.com), or use [this repository's Issues](https://github.com/Alias1027/Multi-language-Headache-Diary/issues). Institutional and commercial evaluation still requires prior written authorization; the invitation does not waive the license.

## Quick start from source

Install **Node.js 24.x**. No npm runtime dependencies, database installation, API key or model download is required for the default demo.

```sh
node --version
npm test
npm run check:release
npm start
```

Open **http://127.0.0.1:8765** and choose **Try synthetic case** (体验合成病例). Each demo entry creates a separate synthetic account. Stop the terminal with Ctrl+C; local records persist in `../data/` by default. The server binds to loopback; optional HTTPS reverse-proxy deployment is documented separately. `.env.example` documents optional environment variables and is not loaded automatically.

The separately prepared Windows portable folder includes `Start.cmd`, `Stop.cmd`, `Test.cmd` and its own runtime. These launchers are not required for the GitHub source checkout. See the [Chinese user guide](docs/USER_GUIDE.zh.md).

## Five-minute synthetic walkthrough

1. Open the synthetic case and inspect **My diary**. For September 1–28, 2026 the fixed example has **23/28 recorded days, 8 headache days, 7 attacks and 5 acute-medication days**; coverage is **82.1%**.
2. Switch interface languages. View Hindi LTR and Urdu RTL; clinical codes and numerical results remain unchanged.
3. Open **Visit summary**, select a period and generate a report. Choose a different report language if needed.
4. Follow [clinician access setup](docs/CLINICIAN_ACCESS.md) to register a separate approved account and authorize it from the patient page.
5. Try typed Chinese/English input in the voice panel, review its evidence and fill the form. Automatic transcription requires a configured adapter.

## Eight-language examples retained from 0.6.1

All eight screenshots were captured from **0.6.1** on **2026-10-18**, using the same isolated synthetic patient overview, reporting period (September 1–28, 2026) and browser viewport. Each capture includes the header and complete overview card. Select an image to open the original.

Every language shows **8 headache days, 7 attacks, 5 acute-medication days, 23/28 recorded days and 82.1% coverage**. LTR means left to right; RTL means right to left. Arabic and Urdu use RTL, while Hindi uses LTR.

| Chinese · 简体中文 · `zh` · LTR | English · English · `en` · LTR |
| --- | --- |
| [![0.6.1 Chinese synthetic patient overview](docs/screenshots/patient-zh-061.jpg)](docs/screenshots/patient-zh-061.jpg) | [![0.6.1 English synthetic patient overview](docs/screenshots/patient-en-061.jpg)](docs/screenshots/patient-en-061.jpg) |

| Spanish · Español · `es` · LTR | French · Français · `fr` · LTR |
| --- | --- |
| [![0.6.1 Spanish synthetic patient overview](docs/screenshots/patient-es-061.jpg)](docs/screenshots/patient-es-061.jpg) | [![0.6.1 French synthetic patient overview](docs/screenshots/patient-fr-061.jpg)](docs/screenshots/patient-fr-061.jpg) |

| Russian · Русский · `ru` · LTR | Arabic · العربية · `ar` · RTL |
| --- | --- |
| [![0.6.1 Russian synthetic patient overview](docs/screenshots/patient-ru-061.jpg)](docs/screenshots/patient-ru-061.jpg) | [![0.6.1 Arabic synthetic patient overview](docs/screenshots/patient-ar-061.jpg)](docs/screenshots/patient-ar-061.jpg) |

| Hindi · हिन्दी · `hi` · LTR | Urdu · اردو · `ur` · RTL |
| --- | --- |
| [![0.6.1 Hindi synthetic patient overview](docs/screenshots/patient-hi-061.jpg)](docs/screenshots/patient-hi-061.jpg) | [![0.6.1 Urdu synthetic patient overview](docs/screenshots/patient-ur-061.jpg)](docs/screenshots/patient-ur-061.jpg) |

**Scope:** All eight languages are available for interfaces and reports. Speech transcription and structured extraction currently provide Chinese/English adapters only, require a configured service, and keep human review in the loop. These screenshots demonstrate the interface; they are not evidence of native clinical translation approval or patient usability validation. See [capture details and reproduction](docs/screenshots/README.md) and [localization notes](docs/LOCALIZATION.md).

## Reproduce and inspect

`npm test` runs synthetic clinical, HTTP, access-control, localization, model-contract, offline and packaging regressions. `npm run check:release` checks current documentation versions, local links, source boundaries and offline assets. The [v0.6.1 tag workflow](https://github.com/Alias1027/Multi-language-Headache-Diary/actions/runs/39118500923) passed on Ubuntu and Windows. Check [Actions](https://github.com/Alias1027/Multi-language-Headache-Diary/actions) for results of later commits; the linked release result applies specifically to commit c1644cd.

Create a clean source ZIP with PowerShell (PowerShell 7 on Linux):

```powershell
pwsh -File scripts/package.ps1 -Destination ../headache-release
```

The destination must be new or empty and outside the source directory. Packaging fails if private/runtime material is mixed into the release inputs. After running the app, keep its `data/` outside the release checkout or package from a clean checkout. `SHA256SUMS.txt` covers the staged source and ZIP; `node scripts/verify-manifest.mjs ../headache-release` checks for missing, modified or extra files.

[Short GitHub descriptions and suggested topics](docs/GITHUB_ABOUT.md)

| Read next | Purpose |
| --- | --- |
| [Project report](docs/PROJECT_REPORT.md) / [implementation status](docs/IMPLEMENTATION_STATUS.md) | Clinical design, actual scope and unfinished work |
| [Data dictionary](docs/DATA_DICTIONARY.md) / [architecture](docs/ARCHITECTURE.md) | Definitions, provenance, storage and API boundaries |
| [Voice](docs/VOICE_INTEGRATION.md) / [model adapters](docs/MODEL_INTEGRATION.md) | Supported contracts, consent and manual review |
| [Localization](docs/LOCALIZATION.md) | Eight catalogs, directions and pending translation review |
| [Validation](docs/VALIDATION.md) / [release checklist](docs/RELEASE_CHECKLIST.md) | Evidence and release gate |
| [Contributing](CONTRIBUTING.md) / [security](SECURITY.md) / [notices](NOTICE.md) | Contribution, disclosure and licensing |

## Limits and next steps

Independent clinical-rule review, native-language review, patient comprehension testing, accessibility evaluation and security review remain pending. Chinese/English speech and model contracts have been tested with simulated responses, not benchmarked with live providers. Hindi/Urdu interfaces do not imply Hindi/Urdu/Hinglish speech support. No diagnostic accuracy, treatment benefit or population-coverage claim is made.

Real email, hospital deployment and WeChat/Alipay/Douyin mini-program launch need separate implementation and validation. Operator approval is not professional credential verification; advice records are not electronic prescriptions. See the [research plan](docs/RESEARCH_PLAN.md) for measurable next steps.

Contributions using synthetic examples are welcome, especially clinical boundary cases, native-language review and accessibility feedback. Please describe actual evidence and preserve the distinction between implemented features, proposed work and validated outcomes.

## License and authorization

Copyright (c) 2026 **Junhui Liu M.D.** Personal noncommercial learning and experimentation are permitted under [LICENSE](LICENSE). **All institutional and commercial use requires prior written authorization**, including nonprofit institutional evaluation. Contact [junhuiliu1025@gmail.com](mailto:junhuiliu1025@gmail.com) or the [official GitHub repository](https://github.com/Alias1027/Multi-language-Headache-Diary). This is source-available, not OSI-approved open source. Third-party licenses and previously granted rights in older versions remain unaffected. See [licensing details](docs/LICENSING.md).


**Historical 0.8.1 verification:** its local engineering results are retained in [validation evidence](docs/VALIDATION.md); they are not the final 0.8.2 results. Current evidence and outstanding post-pre-release tasks are linked in the [0.8.2 release notes](docs/RELEASE_NOTES_0.8.2.md).
