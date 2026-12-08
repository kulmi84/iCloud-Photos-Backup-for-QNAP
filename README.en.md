# iCloud Photos Backup for QNAP

[Deutsch](README.md) · [Installation](docs/INSTALL.md#installation-en) · [User guide](docs/USER-GUIDE.md#user-guide-en) · [Verification](docs/VERIFICATION.md)

Version 0.1.22 backs up photos and videos for independent Apple accounts on a QNAP TS-673A running QTS 5.2.x. The QPKG bundles iCloudPD 1.35.0 and Node.js. Open the app through the QTS HTTPS interface.

- Configure a destination, interval, folder layout, and optional XMP sidecars for each profile.
- Back up original media, Live Photo videos, Apple ProRAW, and both files from RAW+JPEG pairs. A shared iCloud Photo Library can be selected by its library ID.
- Monitor progress, file counts, storage usage, schedules, and sign-in state. The independent watchdog logs alerts to QuLog for delivery through QNAP Notification Center.
- Cloud deletions leave local archives intact. The app never deletes cloud content.
- Enter the password and two-factor code in the browser. Account-specific session tokens are kept in a private NAS directory.

The local package, automated app tests, and concurrent iCloudPD password prompts were checked. Installation and end-to-end testing against Apple on QTS 5.2.x are pending. See the [verification record](docs/VERIFICATION.md).

Copyright © 2026 Marcin Kulmaczewski (kulmi84). [MIT license](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md).
