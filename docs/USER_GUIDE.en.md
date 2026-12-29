# English user guide — 0.8.2

## 2026-12-29 · Continue a diary entry

On the diary home page, choose **Write entry** to return to the form with your selected date and draft text intact. The banner shows today. Check the date in the form when entering an earlier day. You can review your answers before saving in either guided or full view. Scroll down to reveal the next question above the action bar.

In the overview, orange marks a headache day, green marks a headache-free day and a dashed outline marks unknown status. A dot indicates a recorded acute dose. If records conflict, check the daily answer against the attack details. **A missing entry does not count as a headache-free day.** The optional assessment is below the overview. Collapse the overview to get there faster. The progress bar counts answered questions only.

## 29 December 2026 · Assessment 0.5 research preview

Save the current diary first. Open **My diary → Comprehensive assessment 0.5**. Start with pages 1 and 2 for intake or page 14 for follow-up. Pages 3–13 are optional and repeatable. Skip questions or resume a draft. Link a saved attack on pages 6, 7 or 13. Use both the map and text on page 13. Choose a date window on page 14 to compare recall with saved daily entries. This comparison excludes unsent or unsaved changes.

Open history to review and revise a saved entry without replacing its original. Show the latest confirmed versions in person. Normal accounts retain assessments encrypted on the same browser and site. Use the same account and address after signing back in. Sign-out clears temporary demo assessments. Avoid shared devices. The erase action at the bottom affects only this account’s local assessments. Clearing site data or changing devices loses access. **The diary export, server backups and clinician sync do not include the form.**

Clinicians can open follow-up prompts with an authorized report and compare page 14 in person. Eight interface languages lead to two adult forms, Chinese and English. Use synthetic data pending supervisor review. Save and close old tabs, then load the updated site online before using it offline. Keep site data. The earlier APK is unchanged. See the [crosswalk and rules](ASSESSMENT_05.md).


## 28 December 2026 · Guided entry and review

Choose a date in My diary. Switch between Step by step and Full form at any time. Both views use the same draft. Switching views does not save a record.

- **Daily check-in.** Select No to document a headache-free day. A missing entry does not count as a headache-free day. Answer the acute medication question separately. Record activity impact and actual use of preventive treatment. Expand plan details only when the plan changed.
- **An attack.** If you report a headache, you can add timing, pain location, symptoms and impact. Select pictures or labels using your own left and right. Add a description in your own words, including where the pain started or spread. You can leave an entire detail form empty if all you know is the daily status. Resolve conflicting answers before saving.
- **Medicines and review.** If you took a medicine, add its name, time and dose. Expand follow-up if relevant. Select Review entries, then Edit to revisit a section. Confirm and save records the reviewed entries together. Saved entries can still be revised. Check for pending sync when offline.
- **Research participation (optional).** The information in Settings is local. No study is open for enrollment. Opening this section does not grant access or share any diary data.

The 28 December change covered diary entry. For the new assessment see the research preview section above.

## Maintenance update · 12 December 2026

This preview includes these changes. The original v0.8.2 ZIPs and Android preview APK are unchanged. Save your work, close old tabs and reopen the original address and port. Keep the browser’s site data.

### Using multiple clinician tabs

When a tab returns to the foreground or reconnects, it hides patient information until the clinician, session and current grant are verified. A foreground tab also checks every 30 seconds. Signing out, signing in again or switching clinicians in another tab of the same browser closes the old workspace. A new grant after revocation cannot reactivate a previous form. Save drafts before switching sessions.

During a temporary outage, unsent input stays in that tab’s memory. Keep the tab open and retry. The same session and grant must be confirmed to continue. Closing or reloading the tab may lose unsent text.

### Checking dates behind the numbers

1. Patients open **Visit summary**. Clinicians first select an authorized patient. Choose dates and generate a visit summary. The clinician’s default period ends on the most recent diary date and covers up to 365 days. A saved report retains its original interval.
2. Select any of the four headline metrics or use **View dates** in the daily record table. Expand the remaining or unknown dates to check self-reports, attacks carried over, medication entries and discrepancies.
3. Multiple attacks on one day contribute one headache day. The episode count sums individual starts. The daily self-report measure uses the patient’s answer, while the headline count includes attack evidence. A dash indicates an unavailable denominator. Only completed days in the diary time zone within the selected period and on or after enrollment are eligible.
4. Evidence reflects the record when the summary was generated. Regenerate after edits or when an older summary lacks evidence. Print hides the interactive lists. A downloaded visit JSON contains date-level evidence and should be kept private. The simulated institutional transfer keeps its existing scope.

### Upgrades and backups

- Reconnect the browser or PWA on the original device, site and account. An unknown journal version stops writes. Preserve site data and use a compatible build. Browser JSON exports are unencrypted review files. Android recovery requires the encrypted backup format.
- The Android preview source checks history, pending edits, operation identities and account ownership before restoring. A repeated restore does not replay an already restored backup. A same-profile archive that omits later changes, contains divergent entries or conflicts with a linked account is refused. Wrong passwords, cancellation and failed validation leave the active profile in place. Inspect older backups on a clean test device. Back up the current profile before confirming replacement with another one. Profiles are never merged automatically.
- See [local verification](LOCAL_REVIEW.md) for reproducible checks. The independent mini-program has its own instructions.

## Published build

The [0.8.2 research pre-release](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.8.2) includes web/server 0.8.2 and Android 0.1.0-preview; [hosted CI](https://github.com/Alias1027/Multi-language-Headache-Diary/actions/runs/40021043776) passed for its tagged commit. **Physical-device acceptance follows the experimental pre-release; the candidate is not yet physically device-validated.** See [current release notes](RELEASE_NOTES_0.8.2.md) and [post-pre-release tasks](RELEASE_PARTICIPATION.md).

## 0.8.2 Sign-in portals and clinician access

The sign-in page clearly separates **Patient sign-in** and **Clinician sign-in**, using separate credentials. Choosing a portal neither changes an account's role nor grants access. Synthetic demonstration is a secondary option below the patient sign-in form.

Patients manage connection codes, clinician identity, access scope, expiry and revocation in **Settings → Clinician access**. **Advice & follow-up** shows a compact connection status and a **Manage access** shortcut. When no clinician is linked, **Connect my clinician** opens that settings section. Advice, plan history and patient feedback stay on the advice page.

Both portals and patient navigation are available in all eight languages, with right-to-left layout for Arabic and Urdu. Clinician registration still needs operator approval; sign-in and authorization require a service connection. Existing accounts, records and permissions are retained.


## First offline Android use

Install the standalone APK and create a local profile without connectivity. Use an existing phone recorder or import audio, and export/restore password-encrypted backups. Online account linking and clinician grants require separate confirmation. See the [Android guide](ANDROID_OFFLINE.md).

**0.8.2 research pre-release is published.** Download the current source, Windows and Android assets from the [0.8.2 Release](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.8.2); historical 0.7.0 files remain separate. Follow the new [bilingual clinician account and authorization guide](CLINICIAN_ACCESS.md).

[中文指南](USER_GUIDE.zh.md) · [README](../README.md) · [offline/mobile details](OFFLINE_MOBILE.md)

1. From the [0.8.2 Release](https://github.com/Alias1027/Multi-language-Headache-Diary/releases/tag/v0.8.2), select the Windows x64 portable ZIP and SHA256SUMS.txt. Verify the candidate's SHA-256 and extract all files. Double-click Start.cmd; source users install Node.js24 and run npm start. Stop.cmd stops the local service. Use the same extraction folder next time to retain its data.
2. Choose a synthetic case for a short demonstration, or register an experimental account for repeatable sign-in. Demo accounts have no recoverable password. Do not put real personal health information into this research prototype.
3. In My diary, choose the day, state whether headache/acute medication occurred, and complete the relevant pain and medication details. Unknown, no symptoms and missing answers are distinct. Untouched starter forms are excluded. Save after review.
4. Offline after initialization, continue other dates or amend the same day. The pending list distinguishes browser-only records from server-saved data. Keep the same browser and URL, export a backup, and sync when connected. If the session expires, sign in to the same account. Never clear a conflict queue before exporting and reviewing it.
5. Voice entry accepts recording/upload or reviewed Chinese/English text candidates. Models are optional and disabled by default. Review each field before applying it; suggested medication is not automatically an actual dose.
6. Once synchronized, choose a period and language in Visit summary. The summary shows missingness, diary statistics and a snapshot of published plan/feedback history. Print or download JSON. Later changes do not rewrite old reports.
7. Patient-entered advice remains identified as patient transcription. In Advice & follow-up, inspect confirmed clinician advice, each feedback entry and plan versions; these are not electronic prescriptions. Actual medication entries remain separate.
8. Settings controls language, simulated reminders, sharing consent and exports. All external reminder channels and institution delivery remain simulations; receipts do not mean a real clinician has read a record.

Phone browser use does not require a native app or PWA, but first needs an operator-provided HTTPS service. Default local startup does not expose the computer to phones. [Deployment instructions](MOBILE_DEPLOYMENT.md) and [real-device checklist](OFFLINE_MOBILE.md) describe what remains to be done. An installed PWA still needs initial setup and later service access for synchronization/reporting.

Back up the entire server data directory with the service stopped, including the encryption keys. Export pending browser entries separately. Never publish data, keys, recordings or backups. See [portable upgrades](WINDOWS_PORTABLE.md), [validation](VALIDATION.md) and [license/authorization](LICENSING.md).

Clinicians use the independent `/clinician.html` entry with separate credentials. After operator approval, patients explicitly grant expiring, revocable access. The workspace guides diary/feedback review, dated summary review and advice/follow-up confirmation. Patient changes invalidate earlier review evidence; historical plan and feedback links remain intact.


Clinicians can open `/clinician.html?lang=en` on the same service directly, without signing out of the patient account; the two portals use separate sessions. The 2026-11-05 maintenance fix lets an expired session complete sign-out and return to sign-in. Unsent records and unfinished entries remain protected and must be handled as instructed before sign-out. This maintenance update is available in the current source; the original v0.8.2 Release attachments remain unchanged.

### Daily headache record (local research build)

For each diary date, record headache presence, worst pain that day if a headache occurred, impact on usual activities and acute medicine use. Choose unknown when unsure. The visit summary shows the days observed for each measure and excludes today until the diary-local day has ended. The four answers are interpreted separately. [Questions and calculation rules](DAILY_HEADACHE_FORM.md)

### Resuming after a connection loss

On a device set up for offline recording, keep the original account and local drafts. Return to the diary when the connection is back and check the sync status. The page checks the connection even if no records were waiting. If the account has changed, sign back in with the original account. Wait for sync to finish before checking a second device.

### Reading a visit summary

- A dash (—) means the measure has no denominator or no usable rating. “0 / 5” means five days have a known status and zero meet the criterion. Check missing days and dates marked for review.
- An attack that continues past midnight provides evidence on both days. An attack that ends exactly at midnight does not count toward the new day. An unknown end supports only the date of onset. An explicitly ongoing attack counts through the current time. The same overlap rule applies to shared attack details.
- When clinicians switch patients, the previous patient’s diary, summaries and feedback clear immediately. Wait for the new patient’s details to load. If loading fails, reselect the patient and check their identity before reviewing.
