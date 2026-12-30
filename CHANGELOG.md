# Changelog

## 1.1.0 · Build 3012.2 · 2026-12-30

- Refresh the native QTS background task list when the open app sees Foto-Sync start or finish.

## 1.1.0 · Build 3012.1 · 2026-12-30

- Send a QTS informational event when Foto-Sync starts.

## 1.1.0 · Build 3012 · 2026-12-30

- Use the configured QNAP share path when creating the sync trash inside the existing destination.

## 1.1.0 · Build 2812 · 2026-12-28

- Update to iCloudPD 1.37.0 to fix deletion reconciliation when iCloud counts more Recently Deleted items than it lists.

## 1.1.0 · Build 1712.1 · 2026-12-17

- Correct the installer payload length and initialize the watchdog health check.

## 1.1.0 · Build 1712 · 2026-12-17

- Keep QTS background tasks visible through local file processing and restore missing task registration during the watchdog check.
- Retry once when iCloudPD reports an inconsistent Recently Deleted listing and report that cause if the retry fails.

## 1.1.0 · Build 1612.2 · 2026-12-16

- Report inconsistent and empty iCloud listings during deletion reconciliation.

## 1.1.0 · Build 1612.1 · 2026-12-16

- Use iCloudPD's updated deletion manifest to confirm complete sync scans independently of log wording.

## 1.1.0 · Build 1612 · 2026-12-16

- Include incomplete file counts and examples in watchdog notifications.
- Report unconfirmed iCloud reconciliation separately.

## 1.1.0 · Build 1412.2 · 2026-12-14

- Register the background task feed under the API path forwarded by QTS.

## 1.1.0 · Build 1412.1 · 2026-12-14

- Register running backups and syncs for the QTS background task list.

## 1.1.0 · Build 1412 · 2026-12-14

- Close the Apple sign-in dialog when the worker leaves authentication.

## 1.1.0 · Build 1312.1 · 2026-12-13

- Bundle iCloudPD 1.36.2 to fix the Apple sign-in HTTP 503 regression.

## 1.1.0 · Build 1312 · 2026-12-13

- Restore private app folder permissions and report path and Apple sign-in errors separately.

## 1.1.0 · Build 1012 · 2026-12-10

- Add one-way iCloud sync profiles with a flat destination and a recoverable trash folder.
- Keep trash manually or expire it after a configurable number of days or successful sync runs.
- Bundle iCloudPD 1.36.0 for identity-based deletion confirmation.

## 1.0.0 · Build 0812.3 · 2026-12-08

- Show all backup runs from the last seven days and add space beside the history scrollbar.

## 1.0.0 · Build 0812.2 · 2026-12-08

- Place the backup schedule under the status and extend the history column alongside both sections.

## 1.0.0 · Build 0812.1 · 2026-12-08

- Keep the full kulmi84 wordmark visible and center the dashboard status badge.

## 1.0.0 · Build 0812 · 2026-12-08

- Use the scalable kulmi84 gear logo with the Code wordmark in the app header.
- Restyle the interface with charcoal surfaces, clearer metrics and readable status colors.

## 0.1.27 · 2026-12-08

- Start all idle enabled backup profiles from the dashboard with a single button.

## 0.1.26 · 2026-12-08

- Round the corners of the black QTS app icons.

## 0.1.25 · 2026-12-08

- Select a fixed daily backup time in Europe/Berlin or keep interval scheduling per account.

## 0.1.24 · 2026-12-08

- Show the bundled kulmi84 GitHub avatar in the app header.

## 0.1.23 · 2026-12-08

- Add an expandable destination tree and create subfolders with inherited share permissions.

## 0.1.22 · 2026-12-08

- Separate backup timestamps and add a legend for the file comparison.

## 0.1.21 · 2026-12-08

- Increase the size of the outlined vector wordmark for clearer lettering in the app header.

## 0.1.20 · 2026-12-08

- Restore the black QTS desktop icon with the full cloud wordmark.

## 0.1.19 · 2026-12-08

- Add a black outline to the cloud in the app header.

## 0.1.18 · 2026-12-08

- Compare expected and inspected iCloud media items with the archive file count per backup profile.

## 0.1.17 · 2026-12-08

- Discover shared iCloud Photo Libraries through iCloudPD and prefill a separate backup profile for each library.

## 0.1.16 · 2026-12-08

- Add a persistent backup history and a per-account schedule to the dashboard.
- Use decimal storage units and hide the new-files counter when it is zero.

## 0.1.15 · 2026-12-08

- Inherit QNAP destination permissions for published media and repair legacy permissions of identified archive hard links on the first run.

## 0.1.14 · 2026-12-08

- Show the full cloud and gear wordmark in the app header on a transparent background.

## 0.1.13 · 2026-12-08

- Treat transient Apple indexing errors as resolved when iCloudPD confirms a complete backup and exits successfully. Keep genuine download and archive errors visible.

## 0.1.12 · 2026-12-08

- Use the simplified cloud and gear for the small QTS app icon.

## 0.1.11 · 2026-12-08

- Add a close button to the notification banner.

## 0.1.10 · 2026-12-08

- Use a simplified vector cloud and gear in the app header alongside the existing title.

## 0.1.9 · 2026-12-08

- Identify the last iCloudPD stage, additional Apple failures, and allowlisted service error codes.

## 0.1.8 · 2026-12-08

- Use a full-size, opaque monochrome desktop icon without a second frame in QTS.

## 0.1.7 · 2026-12-08

- Display known iCloudPD error reasons and the process exit code without retaining raw downloader output.

## 0.1.6 · 2026-12-08

- Add a transparent margin to QTS icons so the rounded white frame fits inside the desktop icon mask.

## 0.1.5 · 2026-12-08

- Route each iCloudPD authentication worker to a private loopback port, allowing QTS to keep port 8080.

## 0.1.4 · 2026-12-08

- Use the approved monochrome cloud logo with the GitHub gear in the app header and QTS icons.

## 0.1.3 · 2026-12-08

- Use a private temporary directory on the QPKG installation volume for the iCloudPD Linux launcher, including the startup version check.

## 0.1.2 · 2026-12-08

- Monochrome vector logo and high-resolution QTS icons.
- Move the QTS proxy and local service to port 19886 to resolve the conflict with Bitwarden Backup.

## 0.1.1 · 2026-12-08

- Watchdog alerts, recovery events and test warnings are routed through QNAP QuLog and Notification Center.
- Existing account settings and sessions are retained. The legacy SMTP configuration is removed on startup.

## 0.1.0 · 2026-12-08

- First x86_64 QPKG for QTS 5.2.x with bundled iCloudPD 1.35.0.
- Independent account scheduling, QTS-integrated sign-in, and protected session persistence.
- Bilingual dashboard, NAS folder picker, archive publication, watchdog, and SMTP notifications.
- Pinned build inputs, tests, and GitHub Actions packaging workflow.
- QTS installation, live Apple accounts, and QNAP restart behavior remain pending hardware verification.
