# Installation

1. Stelle eine QNAP TS-673A mit QTS 5.2.x und HTTPS-Zugang bereit. Lege in File Station pro Profil einen eigenen, vorhandenen Unterordner einer sichtbaren Freigabe an. Beispiel: /share/Sicherung/iCloud_Fotos/Marcin.
2. Lade iCloudPhotosBackup_0.1.20_x86_64.qpkg und die zugehörige .sha256-Datei herunter. Vergleiche die Prüfsumme, unter Windows zum Beispiel mit `Get-FileHash -Algorithm SHA256 .\iCloudPhotosBackup_0.1.20_x86_64.qpkg`.
3. Installiere das Paket als Administrator im App Center unter **Manuell installieren**. Das Projektpaket ist unsigniert. Falls das App Center es blockiert, prüfe die QTS-Einstellung für die manuelle Installation unsignierter eigener Pakete.
4. Öffne das App-Symbol aus der HTTPS-Sitzung von QTS. Beschränke den App-Zugriff auf vertrauenswürdige NAS-Administratoren. Der QTS-Proxy stellt den lokalen Dienst auf Port 19886 bereit. Der QTS-Verwaltungsport kann auf 8080 bleiben. Die iCloud-Anmeldung läuft über einen separat zugewiesenen lokalen Port.
5. Lege das erste Konto an und prüfe eine kleine Sicherung gemäß dem [Benutzerhandbuch](USER-GUIDE.md). Führe für die Erstinstallation den [NAS-Abnahmeplan](VERIFICATION.md) aus.

Updates werden über denselben App-Center-Ablauf eingespielt. Einstellungen, Watchdog-Status und Sitzungen liegen unter /etc/config/iCloudPhotosBackup. Sie bleiben bei Update und Deinstallation erhalten. Der Service- und der Watchdog-Prozess verwenden dort service.log und dessen Rotation service.log.1. Mediendateien und Arbeitsdateien liegen ausschließlich im ausgewählten Sicherungsordner. Der Deinstaller bearbeitet diese Daten nicht.

## Installation EN

Verify the SHA-256 digest and manually install the x86_64 QPKG in QTS App Center. This project package is unsigned. If QTS blocks it, review the App Center setting for trusted manually installed unsigned packages. Open the app from an HTTPS QTS session and limit access to trusted administrators. Create a dedicated, existing subfolder in a visible QNAP share for each profile.

Install upgrades through the same App Center workflow. Settings and sessions are kept under /etc/config/iCloudPhotosBackup. Archive files and the account working directories are preserved when uninstalling.
