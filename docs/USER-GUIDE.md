# Benutzerhandbuch

## Konto und erste Sicherung

1. Öffne **Apple-Konten** und wähle **+ Konto**. Erfasse Anzeigenamen und Apple-ID. Wähle mit **Durchsuchen …** einen vorhandenen Unterordner. Zwei Profile dürfen weder denselben Ordner verwenden noch ineinander liegen.
2. Wähle Ordnerstruktur und Intervall. Der Standard sind 360 Minuten. Aktiviere XMP bei Bedarf und **Erweiterter Datenschutz** bei einer Apple-ID mit ADP. Für ADP muss der iCloud-Webzugriff in den Apple-Einstellungen erlaubt sein. Bestätige eine Freigabeanfrage auf einem vertrauenswürdigen Gerät.
3. Aktiviere das Konto und speichere es. Der Zeitplan beginnt zeitnah mit dem ersten Lauf. In **Übersicht** kannst du **Jetzt sichern** verwenden, sofern kein Lauf aktiv ist.
4. Sobald der Status gelb wird, öffne **Anmelden**. Gib Passwort und danach den sechsstelligen Code ein. Der Lauf setzt sich nach erfolgreicher Anmeldung automatisch fort. Ein offener Anmeldedialog am Dienst wird nach 20 Minuten beendet und muss manuell durch einen neuen Lauf aktiviert werden.
5. Prüfe Status, Zeitpunkt und die gesicherten Originale im Zielordner. Wenn die aktuelle Sitzung abgelaufen ist, startet **Jetzt sichern** einen neuen Versuch. **Anmeldung erneuern** verwirft nach Bestätigung die bisherige Sitzung für dieses Profil.

Pro Profil wird genau eine Mediathek gesichert. Ein leeres Feld verwendet die persönliche Standardmediathek. Trage für eine freigegebene iCloud-Fotomediathek deren von iCloudPD ermittelte Mediathek-ID ein. Für persönliche und freigegebene Mediathek derselben Apple-ID richte zwei Profile mit getrennten Ordnern ein. Geteilte Alben und freigegebene Fotomediatheken sind unterschiedliche Apple-Funktionen. Die Ermittlung einer abweichenden ID ist in Version 0.1.0 außerhalb der Oberfläche mit iCloudPDs `--list-libraries` möglich.

## Archiv und Ordnerwechsel

iCloudPD durchsucht die Mediathek bei jedem Lauf vollständig. Bereits passende lokale Dateien werden bei der inkrementellen Sicherung wiederverwendet. Der versteckte Ordner .icloudpd-work-… im Ziel enthält den Downloadbestand und wiederaufnehmbare Teildateien. Sichere ihn gemeinsam mit dem Archiv, wenn du den Bestand später auf ein anderes Volume übertragen willst. Die sichtbaren Originale nutzen auf demselben Dateisystem Hardlinks. Das spart eine zweite physische Kopie. XMP-Dateien werden separat veröffentlicht. Verwalte das Archiv und den versteckten Ordner als schreibgeschützten Bestand für gewöhnliche Freigabenutzer.

iCloudPD sucht vorhandene Dateien anhand der bei einem Lauf eingestellten Ordnerstruktur. Ein Wechsel von Jahr/Monat nach Jahr/Monat/Tag verändert den Suchpfad und kann zu vollständigen Neudownloads führen. Deshalb sperrt die App Ziel, Apple-ID, Mediathek und Layout nach dem ersten begonnenen Lauf. Für ein anderes Layout kann das alte Profil deaktiviert und ein neues Profil mit einem neuen Ordner angelegt werden. Eine automatische Archivmigration gibt es in Version 0.1.0 nicht.

## Benachrichtigungen

Hinterlege unter **Benachrichtigungen** den SMTP-Host, Port, Absender und Empfänger. Für Port 465 ist in der Regel direktes TLS erforderlich, für Port 587 STARTTLS. Optional kannst du erfolgreiche Läufe melden lassen. Die Kalender-App dient als Vorlage für den unabhängigen Watchdog. SMTP ist hier eine separate Konfiguration.

**Test-E-Mail senden** prüft die Annahme durch den SMTP-Server. **Watchdog prüfen** zeigt aktuelle Befunde in der Oberfläche. Der unabhängige Prüflauf ist alle fünf Minuten geplant. Identische Warnungen werden bei fortbestehendem Zustand frühestens nach 24 Stunden erneut gesendet. Eine verlässliche Vorabwarnung ist ohne ein von Apple oder iCloudPD geliefertes Ablaufdatum nicht verfügbar.

## User guide EN

Add an account, choose a dedicated existing backup folder, and set the interval and layout. The default interval is six hours. A new enabled account runs automatically. On the dashboard choose **Sign in** when iCloudPD requests a password or two-factor code. Enter credentials through QTS HTTPS. When Advanced Data Protection is enabled, allow web access in Apple's settings and confirm consent on a trusted device.

Existing original files are preserved after cloud deletions. The hidden working directory contains reusable download files and partial downloads. Keep it together with the archive. A new layout or library requires a new profile and a separate directory. A new profile may download the complete library again.

Configure SMTP and use **Send test email** to validate server acceptance. **Test watchdog** displays current findings. Independent checks run every five minutes and suppress repeated identical alerts for 24 hours.
