# Technischer Stand und Abnahme

## Technische Entscheidungen

- Die [Kalender-Referenz](https://github.com/kulmi84/Google-Calendar-Backup-for-QNAP) gab die QPKG-Struktur, Desktop-Integration, lokale QTS-Proxy-Verbindung, Kartenansicht, Ordnerwahl und den unabhängigen Cron-Watchdog vor. Das iCloud-Projekt hat eigene Pfade, Ports, Laufzeiten und Cron-Markierung.
- Der integrierte [iCloudPD-Release](https://github.com/icloud-photos-downloader/icloud_photos_downloader/releases/tag/v1.35.0) ist 1.35.0 für Linux amd64. Sein offizieller Download wurde gegen SHA-256 geprüft. Der ELF-Starter ist x86_64 und enthält keinen PT_INTERP-Eintrag. Der musl-Build erwartet dagegen einen musl-Loader unter /lib. Die QTS-Version steht nicht in der Linux-Kompatibilitätsmatrix von iCloudPD. Der Start auf dem NAS wird deshalb zusätzlich mit `icloudpd --version` geprüft. Ein Container-Fallback wurde nicht eingebaut.
- Jedes Profil hat genau einen Worker auf einer eigenen Adresse aus 127.0.1.0/24 und einem vom Betriebssystem zugewiesenen Port. Ein mitgelieferter Linux-Adapter leitet nur den Bind-Aufruf des iCloudPD-Workers für seine lokale Adresse um. Die App spricht erst nach der Bind-Bestätigung mit dem Worker. Der QTS-Port 8080 bleibt frei für QTS. Der QTS-Dienst lauscht auf 127.0.0.1:19886. Er stellt nur die benötigten Informationen und Passwort-/2FA-Formularaktionen der [WebUI](https://icloud-photos-downloader.github.io/icloud_photos_downloader/webui.html) bereit. Der Browser erhält keine direkten Engine-Endpunkte.
- Laut [Authentifizierungsdokumentation](https://icloud-photos-downloader.github.io/icloud_photos_downloader/authentication.html) und [Quellcode](https://github.com/icloud-photos-downloader/icloud_photos_downloader/blob/v1.35.0/src/pyicloud_ipd/base.py) prüft iCloudPD persistierte Tokens, bevor es ein Passwort anfordert. Die App aktiviert ausschließlich den WebUI-Passwortanbieter. Der unverschlüsselte Keyring-Fallback bleibt außerhalb des Authentifizierungspfads. Die geschützte Sitzung ist weiterhin an Apples Gültigkeitsprüfung gebunden.
- Der Archivpfad verwendet den Downloadmodus mit Originalen und ohne EXIF-Umschreibung. Fertige Dateien gelangen über atomar neu angelegte Hardlinks ins Archiv. Ein Konflikt mit einer bestehenden Originaldatei wird gemeldet. Die Datei bleibt erhalten. XMP wird getrennt und exklusiv kopiert. Ein übrig gebliebenes Teildownloadfragment verhindert die Erfolgsmeldung.
- Die Paket- und Dienstintegration nutzt die QTS-Zugriffskontrolle für den QPKG-Proxy. Der Ordnerdialog prüft konfigurierte sichtbare Freigaben. Der Dienst arbeitet mit den Berechtigungen des QPKG-Dienstkontos und kann individuelle Freigaberechte angemeldeter QTS-Nutzer nicht ermitteln. Die Sitzungscookies sind über Dateirechte auf der NAS geschützt.

## Ausgeführt

- Upstream-SHA-256 und die ELF-Architektur des Linux-Downloaders geprüft.
- iCloudPD-Windows-Build 1.35.0 gestartet. Zwei voneinander unabhängige Status-APIs erreichten gleichzeitig den Zustand `need_password`. Dabei wurden keine echten Apple-Zugangsdaten verwendet.
- Anwendungstests zur Archivierung, zum Umfang der iCloudPD-Argumente, zur QPKG-Webanwendung und zur persistenten Konfiguration ausgeführt.
- Lokales QDK-x86_64-Paket mit Payload-, ELF-, Versions-, Lizenz- und Prüfsummenprüfung erstellt. Der GitHub-Actions-Workflow enthält zusätzlich einen Linux-Smoke-Test. Ein GitHub-Lauf wurde lokal nicht ausgeführt.

## Auf der TS-673A noch nicht verifiziert

1. QPKG im App Center installieren. Dienst starten, QTS-Desktop-App über HTTPS öffnen, auf anderem Rechner kontrollieren, dass der App-Dienst auf 19886 sowie der iCloudPD-Anmeldedienst ausschließlich lokal gebunden sind.
2. Zwei Konten mit separaten Testordnern anlegen. Parallel die Statusanzeige, Apple-Passwortdialog und sechsstelligen Code prüfen. Bei einem ADP-Konto die Freigabe auf einem vertrauenswürdigen Gerät bestätigen.
3. Ein kleines Inventar mit HEIC/JPEG/PNG, RAW, Video und Live Photo sichern. Größe, Metadaten, Sidecar und beide Live-Photo-Dateien prüfen; anschließend etwas in der Testmediathek löschen und kontrollieren, dass der lokale Bestand erhalten bleibt.
4. Einen Download unterbrechen, erneut starten und überprüfen, ob die Teildatei fortgesetzt oder vollständig ersetzt wird. Einen weiteren Lauf ohne neue Fotos ausführen. Er muss erfolgreich sein und null neue Dateien melden.
5. App stoppen/starten und anschließend die NAS neu starten. Für beide Tests nach dem Start einen Lauf anstoßen und prüfen, ob er mit bestehender Sitzung ohne neue Passworteingabe fortgesetzt wird. In einem zweiten Test die Anmeldung gezielt erneuern und Benachrichtigungen prüfen.
6. Nicht erreichbaren Zielordner und zu wenig freien Speicher simulieren. Der zweite Account muss weiterlaufen. Testwarnung, Zustellung im QNAP Notification Center und Wiederherstellung prüfen.
7. Upgrade und Deinstallation an einer Testinstallation durchführen. Einstellungen, Sitzung und Archiv müssen erhalten bleiben. Prüfen, dass App Center und Autostart korrekt wirken und ein sauberer Stop keinen Worker hinterlässt.

## Build

Der [Actions-Workflow](../.github/workflows/build-qpkg.yml) pinnt Engine, Node und QDK und erzeugt das x86_64-QPKG mit SHA-256-Datei. Der Workflow ist reproduzierbar aus denselben Eingaben ausführbar. QDK schreibt Zeitstempel in das Paket.

Für den manuellen Linux-Build: `npm ci --ignore-scripts`, die im Workflow genannten Laufzeiten und QDK 2.5.3 vorbereiten, dann `NODE_BIN=… NODE_LICENSE=… ENGINE_BIN=… PORT_BRIDGE=… ARCHIVE_PERMISSIONS=… sh scripts/prepare-qdk-project.sh` ausführen. Bauen mit `qbuild --root build/iCloudPhotosBackup --build-arch x86_64 --build-dir "$PWD/dist"`. Paketprüfung mit `node scripts/inspect-qpkg.js dist/iCloudPhotosBackup_0.1.22_x86_64.qpkg`.

Unter Windows kann Git Bash nach der Projektvorbereitung `QDK_PATH=… bash scripts/build-windows.sh` ausführen. Das Skript nutzt dieselbe QDK-Version mit lokalen Anpassungen für Dateikopie, Unix-Paketrechte und die dokumentierte QPKG-Größenprüfsumme. Es erzeugt kein QNAP-Signaturzertifikat.
