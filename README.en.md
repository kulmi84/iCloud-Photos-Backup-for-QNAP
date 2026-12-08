# iCloud Photos Backup for QNAP

[Download QPKG](https://github.com/kulmi84/iCloud-Photos-Backup-for-QNAP/releases/latest) · [Deutsch](README.md) · [Installation](docs/INSTALL.md#installation-en) · [User guide](docs/USER-GUIDE.md#user-guide-en) · [Verification](docs/VERIFICATION.md)

Version 1.0.0 (Build 0812.2) backs up photos and videos for independent Apple accounts on a QNAP TS-673A running QTS 5.2.x. The QPKG bundles iCloudPD 1.35.0 and Node.js. Open the app through the QTS HTTPS interface.

- Configure a destination, interval, folder layout, and optional XMP sidecars for each profile.
- Back up original media, Live Photo videos, Apple ProRAW, and both files from RAW+JPEG pairs. A shared iCloud Photo Library can be selected by its library ID.
- Monitor progress, file counts, storage usage, schedules, and sign-in state. The independent watchdog logs alerts to QuLog for delivery through QNAP Notification Center.
- Cloud deletions leave local archives intact. The app never deletes cloud content.
- Enter the password and two-factor code in the browser. Account-specific session tokens are kept in a private NAS directory.

The local package and automated app tests were checked. Successful backups for a personal and a shared library were observed on a TS-673A. The full acceptance checklist for other QTS and account configurations remains open. See the [verification record](docs/VERIFICATION.md).

## Screenshots

The dashboard shows Build 0812.2 in QTS. The account settings use example data.

![Dashboard with backup history, library counts and schedule](docs/images/dashboard.png)

![Account settings with a daily start time and a destination folder](docs/images/account-settings.png)

[App icon](docs/images/app-icon.png)

Copyright © 2026 Marcin Kulmaczewski (kulmi84). [MIT license](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md).
