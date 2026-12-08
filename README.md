# iCloud Photos Backup for QNAP

[English](README.en.md) · [Installation](docs/INSTALL.md) · [Benutzerhandbuch](docs/USER-GUIDE.md) · [Technische Prüfung](docs/VERIFICATION.md) · [Änderungen](CHANGELOG.md)

iCloud Photos Backup 0.1.23 sichert Fotos und Videos unabhängiger Apple-Konten auf einem QNAP TS-673A mit QTS 5.2.x. Das QPKG enthält iCloudPD 1.35.0 und Node.js. Die Bedienung erfolgt über den HTTPS-Zugang von QTS.

- Pro Profil lassen sich Apple-ID, separater Zielordner, Sicherungsintervall, Ordnerstruktur und optionale XMP-Dateien einstellen.
- Originalfotos, Videos, Apple ProRAW, RAW+JPEG-Paare und die MOV-Komponente von Live Photos werden durch iCloudPD verarbeitet. Für eine freigegebene iCloud-Fotomediathek lässt sich deren ID angeben.
- Die Oberfläche zeigt Status, Fortschritt, Archivgröße, Dateizähler und den nächsten Lauf. Der unabhängige Watchdog prüft Dienst, Sicherungsalter, Anmeldestatus und Speicher. Warnungen gehen an QuLog und werden gemäß den Regeln im QNAP Notification Center zugestellt.
- Fotos bleiben im Archiv erhalten, wenn sie in iCloud gelöscht werden. Die App löscht keine Inhalte aus iCloud.
- Passwort und 2FA-Code werden im QTS-Fenster direkt an die lokale iCloudPD-WebUI weitergeleitet. Pro Profil bleiben die geschützten Sitzungstoken auf der NAS gespeichert.

**Abnahmestand**

Der lokale Paketbau, die Paketstruktur, die automatisierten Anwendungstests und der parallele Passwortdialog wurden geprüft. Installation und kompletter iCloud-Durchlauf auf QTS 5.2.x stehen noch aus. Details und Abnahmeschritte stehen in der [technischen Prüfdokumentation](docs/VERIFICATION.md).

Copyright © 2026 Marcin Kulmaczewski (kulmi84). [MIT-Lizenz](LICENSE) und [Drittanbieterhinweise](THIRD_PARTY_NOTICES.md).
