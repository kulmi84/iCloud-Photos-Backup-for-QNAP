# iCloud Photos Backup for QNAP

[QPKG herunterladen](https://github.com/kulmi84/iCloud-Photos-Backup-for-QNAP/releases/latest) · [English](README.en.md) · [Installation](docs/INSTALL.md) · [Benutzerhandbuch](docs/USER-GUIDE.md) · [Technische Prüfung](docs/VERIFICATION.md) · [Änderungen](CHANGELOG.md)

iCloud Photos Backup 1.0.0 (Build 0812.2) sichert Fotos und Videos unabhängiger Apple-Konten auf einem QNAP TS-673A mit QTS 5.2.x. Das QPKG enthält iCloudPD 1.35.0 und Node.js. Die Bedienung erfolgt über den HTTPS-Zugang von QTS.

- Pro Profil lassen sich Apple-ID, separater Zielordner, feste tägliche Startzeit oder Sicherungsintervall, Ordnerstruktur und optionale XMP-Dateien einstellen.
- Originalfotos, Videos, Apple ProRAW, RAW+JPEG-Paare und die MOV-Komponente von Live Photos werden durch iCloudPD verarbeitet. Geteilte iCloud-Fotomediatheken lassen sich in der App suchen und als separate Profile sichern.
- Die Oberfläche zeigt Status, Fortschritt, Archivgröße, Dateizähler und den nächsten Lauf. Der unabhängige Watchdog prüft Dienst, Sicherungsalter, Anmeldestatus und Speicher. Warnungen gehen an QuLog und werden gemäß den Regeln im QNAP Notification Center zugestellt.
- Fotos bleiben im Archiv erhalten, wenn sie in iCloud gelöscht werden. Die App löscht keine Inhalte aus iCloud.
- Passwort und 2FA-Code werden im QTS-Fenster direkt an die lokale iCloudPD-WebUI weitergeleitet. Pro Profil bleiben die geschützten Sitzungstoken auf der NAS gespeichert.

## Screenshots

Die Übersicht zeigt Build 0812.2 in QTS. Die Kontoeinstellungen verwenden Beispieldaten.

![Übersicht mit Sicherungsverlauf, Mediathekvergleich und Sicherungsplan](docs/images/dashboard.png)

![Kontoeinstellungen mit täglicher Startzeit und Zielordner](docs/images/account-settings.png)

[App-Symbol](docs/images/app-icon.png)

## Abnahmestand

Der Paketbau und die automatisierten Anwendungstests wurden lokal geprüft. Auf einer TS-673A wurden erfolgreiche Sicherungsläufe für eine persönliche und eine geteilte Mediathek beobachtet. Der vollständige Abnahmeplan für weitere QTS- und Kontokonfigurationen bleibt offen. Details und Abnahmeschritte stehen in der [technischen Prüfdokumentation](docs/VERIFICATION.md).

Copyright © 2026 Marcin Kulmaczewski (kulmi84). [MIT-Lizenz](LICENSE) und [Drittanbieterhinweise](THIRD_PARTY_NOTICES.md).
