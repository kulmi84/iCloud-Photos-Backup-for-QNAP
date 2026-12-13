# Benutzerhandbuch

## Konto und erste Sicherung

1. Öffne **Apple-Konten** und wähle **+ Konto**. Erfasse Anzeigenamen und Apple-ID. Wähle mit **Durchsuchen …** einen vorhandenen Unterordner. Zwei Profile dürfen weder denselben Ordner verwenden noch ineinander liegen.
2. Wähle Ordnerstruktur und Intervall. Der Standard sind 360 Minuten. Aktiviere XMP bei Bedarf und **Erweiterter Datenschutz** bei einer Apple-ID mit ADP. Für ADP muss der iCloud-Webzugriff in den Apple-Einstellungen erlaubt sein. Bestätige eine Freigabeanfrage auf einem vertrauenswürdigen Gerät.
3. Aktiviere das Konto und speichere es. Der Zeitplan beginnt zeitnah mit dem ersten Lauf. In **Übersicht** kannst du **Jetzt sichern** verwenden, sofern kein Lauf aktiv ist.
4. Sobald der Status gelb wird, öffne **Anmelden**. Gib Passwort und danach den sechsstelligen Code ein. Der Lauf setzt sich nach erfolgreicher Anmeldung automatisch fort. Ein offener Anmeldedialog am Dienst wird nach 20 Minuten beendet und muss manuell durch einen neuen Lauf aktiviert werden.
5. Prüfe Status, Zeitpunkt und die gesicherten Originale im Zielordner. Wenn die aktuelle Sitzung abgelaufen ist, startet **Jetzt sichern** einen neuen Versuch. **Anmeldung erneuern** verwirft nach Bestätigung die bisherige Sitzung für dieses Profil.

Pro Profil wird genau eine Mediathek gesichert. Ein leeres Feld verwendet die persönliche Standardmediathek. Trage für eine freigegebene iCloud-Fotomediathek deren von iCloudPD ermittelte Mediathek-ID ein. Für persönliche und freigegebene Mediathek derselben Apple-ID richte zwei Profile mit getrennten Ordnern ein. Geteilte Alben und freigegebene Fotomediatheken sind unterschiedliche Apple-Funktionen. Klicke beim bestehenden Konto auf **Geteilte Mediatheken suchen**. Wähle anschließend **Geteilte Mediathek hinzufügen**, einen separaten Zielordner und speichere das neue Profil.

## Archiv und Ordnerwechsel

iCloudPD durchsucht die Mediathek bei jedem Lauf vollständig. Bereits passende lokale Dateien werden bei der inkrementellen Sicherung wiederverwendet. Der versteckte Ordner .icloudpd-work-… im Ziel enthält den Downloadbestand und wiederaufnehmbare Teildateien. Sichere ihn gemeinsam mit dem Archiv, wenn du den Bestand später auf ein anderes Volume übertragen willst. Die sichtbaren Originale nutzen auf demselben Dateisystem Hardlinks. Das spart eine zweite physische Kopie. XMP-Dateien werden separat veröffentlicht. Verwalte das Archiv und den versteckten Ordner als schreibgeschützten Bestand für gewöhnliche Freigabenutzer.

iCloudPD sucht vorhandene Dateien anhand der bei einem Lauf eingestellten Ordnerstruktur. Ein Wechsel von Jahr/Monat nach Jahr/Monat/Tag verändert den Suchpfad und kann zu vollständigen Neudownloads führen. Deshalb sperrt die App Ziel, Apple-ID, Mediathek und Layout nach dem ersten begonnenen Lauf. Für ein anderes Layout kann das alte Profil deaktiviert und ein neues Profil mit einem neuen Ordner angelegt werden. Eine automatische Archivmigration gibt es in Version 1.1.0 nicht.

## Zugriffsrechte

Die QNAP-Freigabe steuert, wer das Archiv über SMB öffnen darf. Neu veröffentlichte Dateien und Ordner erhalten Eigentümer, Gruppe und POSIX-Rechte des Zielordners. Wenn vorhanden, übernimmt die App dessen Standard-ACL, sonst dessen Zugriffs-ACL. Beim ersten Sicherungslauf nach dem Update korrigiert die App identifizierbare ältere Hardlinks mit der früheren privaten Dateimaske und die zugehörigen betroffenen Ordner. Der versteckte Arbeitsordner bleibt privat. Separat gespeicherte ältere XMP-Dateien und reine Windows-ACL-Regeln lassen sich in QTS verwalten.

## Benachrichtigungen

Lege die Zustellregeln im **QNAP Notification Center** an. Die App schreibt Warnungen und Wiederherstellungen mit dem Präfix `[iCloud Photos Backup]` nach QuLog. Wähle für Wiederherstellungen gegebenenfalls auch Informationsereignisse aus.

**Testwarnung senden** erzeugt einen gekennzeichneten QuLog-Eintrag. Mit **Watchdog prüfen** kannst du zusätzlich die aktuellen Befunde in der App einsehen. Der unabhängige Prüflauf läuft alle fünf Minuten. Bei unveränderten Befunden folgt eine weitere Meldung frühestens nach 24 Stunden. Apple und iCloudPD stellen kein verlässliches Ablaufdatum für eine Vorabwarnung bereit.

## User guide EN

Add an account, choose a dedicated existing backup folder, and set the interval and layout. The default interval is six hours. A new enabled account runs automatically. On the dashboard choose **Sign in** when iCloudPD requests a password or two-factor code. Enter credentials through QTS HTTPS. When Advanced Data Protection is enabled, allow web access in Apple's settings and confirm consent on a trusted device.

Existing original files are preserved after cloud deletions. The hidden working directory contains reusable download files and partial downloads. Keep it together with the archive. A new layout or library requires a new profile and a separate directory. A new profile may download the complete library again.

Set up delivery rules in QNAP Notification Center. **Send test warning** creates a labeled QuLog entry. **Test watchdog** displays current findings. Independent checks run every five minutes and suppress repeated identical alerts for 24 hours.

## Einweg-Sync

Lege ein neues Profil im Modus **Einweg-Sync** an und wähle einen leeren, separaten Zielordner. Die App speichert Medien direkt darin. Sie greift für bestätigte iCloud-Löschungen auf iCloudPD 1.36.0 zurück. Ein Eintrag muss in zwei vollständigen Vergleichen fehlen und in „Zuletzt gelöscht“ bestätigt sein. Löschungen auf der NAS wirken sich nicht auf iCloud aus. Andere Profile bleiben im Backup-Modus.

Die App verschiebt bestätigte Dateien nach `Papierkorb` im Zielordner. Standardmäßig räumt sie eigene Papierkorbdateien nach 30 Tagen beim nächsten vollständigen Sync auf. Alternativ sind eine konfigurierbare Anzahl erfolgreicher Abgleiche (Vorschlag 10) oder manuelles Leeren möglich. Einträge, die iCloud vor dem nächsten Abgleich bereits endgültig entfernt hat, können ohne Bestätigung im Sync-Ordner bleiben.
