'use strict';
const de = {
  runAll:'Alles sichern', startedAll:'Gestartete Sicherungen', noReadyJobs:'Gerade ist kein aktiviertes Profil für einen neuen Lauf frei.',
  scheduleMode:'Zeitplanung', scheduleInterval:'Intervall', scheduleDaily:'Täglich um', dailyClock:'Startzeit (Europe/Berlin)',
  authRetry:'Apple hat die Anmeldung nicht abgeschlossen. Prüfe vor einem weiteren Versuch die Anmeldung auf einem vertrauenswürdigen Gerät.', profileMode:'Profilmodus', profileBackup:'Backup', profileSync:'Einweg-Sync', trashRetention:'Papierkorb leeren',
  trashDays:'Nach Tagen', trashRuns:'Nach erfolgreichen Abgleichen', trashManual:'Manuell',
  syncHelp:'Neuen, leeren Zielordner wählen. Dateien liegen direkt darin. Bestätigte iCloud-Löschungen landen im Unterordner „Papierkorb“.',
  newFolder:'Neuer Ordner', createFolder:'Anlegen', folderName:'Ordnername',
  countLegendCloud:'iCloud-Einträge: von Apple gemeldete Fotos und Videos.',
  countLegendChecked:'Geprüft: von iCloudPD verarbeitete Einträge.',
  countLegendFiles:'Archivdateien: gespeicherte Dateien. Ein Live Photo kann als Bild und Video vorliegen.',
  countCloud:'iCloud-Einträge', countChecked:'Geprüft', countArchive:'Archivdateien', countConfirmed:'Vollständiger Lauf bestätigt', countUnconfirmed:'Vollständigkeit offen', countPending:'iCloud-Zahl erscheint nach dem nächsten Lauf.',
  findLibraries:'Geteilte Mediatheken suchen', addShared:'Geteilte Mediathek hinzufügen', noShared:'Apple meldet keine geteilte Mediathek für dieses Konto.', librarySearchFailed:'Mediatheken konnten nicht ermittelt werden.',
  history:'Sicherungsverlauf', historyWindow:'Letzte 7 Tage', schedule:'Sicherungsplan', noRuns:'Keine Sicherungsläufe in den letzten 7 Tagen.', waitingAuth:'Wartet auf Apple-Anmeldung', every:'Alle', minutesUnit:'Min.', hoursUnit:'Std.',
  phaseStarting:'Start', phaseApple:'Apple-Anmeldung oder Mediatheksabfrage', phaseDownload:'Download',
  subtitle:'Fotos und Videos auf dem QNAP sichern', language:'Sprache', dashboard:'Übersicht', accounts:'Apple-Konten', notifications:'Benachrichtigungen',
  qulogHelp:'QNAP Notification Center stellt Warnungen nach deinen QTS-Regeln zu.', testWarning:'Testwarnung senden', warningSent:'Testwarnung an QuLog übergeben. Prüfe die Zustellung im QNAP Notification Center.',
  backupStatus:'Sicherungsstatus', add:'+ Konto', edit:'Kontoeinstellungen', name:'Anzeigename', folder:'Sicherungsordner', browse:'Durchsuchen …',
  interval:'Sicherungsintervall (Minuten)', free:'Freier Mindestplatz (MiB)', layout:'Ordnerstruktur', month:'Jahr/Monat', day:'Jahr/Monat/Tag',
  year:'Jahr', flat:'Keine Unterordner', library:'Mediathek-ID (optional)', enabled:'Aktiviert', adp:'Erweiterter Datenschutz (ADP)',
  save:'Speichern', close:'Schließen',
  testWatchdog:'Watchdog prüfen', pick:'Sicherungsordner auswählen',
  up:'Übergeordneter Ordner', choose:'Ordner verwenden', appleLogin:'Apple-Anmeldung', submit:'Bestätigen', password:'Apple-Passwort',
  code:'Sechsstelliger Bestätigungscode', run:'Jetzt sichern', renew:'Anmeldung erneuern', sign:'Anmelden', modify:'Bearbeiten',
  success:'Sicherung erfolgreich', ready:'Bereit', disabled:'Deaktiviert', error:'Fehler', auth:'Anmeldung erforderlich', running:'Sicherung läuft',
  photos:'Fotos', videos:'Videos', files:'Dateien', size:'Speicherverbrauch', latest:'Letzte erfolgreiche Sicherung', next:'Nächste Sicherung',
  newFiles:'Neue Dateien', noAccounts:'Noch keine Konten eingerichtet.', loginCheck:'Anmeldung wird geprüft …', confirm:'Gespeicherte Apple-Sitzung für dieses Konto verwerfen?',
  noIssues:'Keine Probleme erkannt.', notChecked:'Noch keine Watchdog-Prüfung.', saved:'Gespeichert.',
  errors:{folderName:'Bitte einen gültigen Ordnernamen eingeben.', folderExists:'Diesen Ordner gibt es bereits.', qulogFailed:'QuLog konnte die Warnung nicht annehmen.', reload:'Seite neu laden und erneut versuchen.', folder:'Bitte einen erreichbaren Ordner in einer QNAP-Freigabe auswählen.',
    privateFolder:'Der private App-Ordner konnte nicht gesichert werden. Prüfe Eigentümer und Berechtigungen.', targetChanged:'Der interne Pfad der QNAP-Freigabe hat sich geändert.', invalid:'Eingaben prüfen.', overlap:'Sicherungsordner dürfen sich nicht überschneiden.', syncFolder:'Wähle für den Sync einen leeren Ordner.', locked:'Modus, Apple-ID, Ziel, Ordnerstruktur und Mediathek sind nach dem ersten Start fest. Richte für eine neue Ablage ein separates Konto ein.',
    busy:'Konto ist deaktiviert oder eine Sicherung läuft bereits.', authState:'Der Anmeldestatus hat sich geändert. Bitte erneut versuchen.',
    https:'Öffne die App über den HTTPS-Zugang von QTS.',
    unavailable:'Sicherungsordner oder Laufzeit nicht erreichbar.', space:'Zu wenig freier Speicherplatz.', symlink:'Der Sicherungsordner enthält einen unzulässigen Verweis.',
    appleSetup:'Apple meldet, dass iCloud noch eingerichtet werden muss. Prüfe, ob Fotos auf iCloud.com geöffnet werden kann.',
    appleIndexing:'Apple indiziert die iCloud-Fotomediathek noch.',
    appleListing:'Apple hat nur einen Teil der Mediathek aufgelistet.',
    appleThrottled:'Apple hat die Anfrage abgewiesen. Der Dienst drosselt möglicherweise Anfragen.',
    appleService:'Apple meldet, dass der iCloud-Dienst vorübergehend nicht verfügbar ist.',
    appleWebAccess:'Apple meldet, dass der Zugriff auf iCloud-Daten im Web deaktiviert ist.',
    appleConsent:'Die Freigabe auf einem vertrauenswürdigen Apple-Gerät fehlt oder ist abgelaufen.',
    appleLibrary:'iCloudPD kann die ausgewählte Mediathek nicht laden. Mediathek-ID und Apple-Fotos-Status prüfen.',
    appleSignIn:'Apple hat die Anmeldung oder die gespeicherte Sitzung abgelehnt.',
    appleTLS:'Die sichere Verbindung zu Apple konnte nicht geprüft werden.',
    appleNetwork:'Der iCloud-Dienst war während des Laufs nicht erreichbar.',
    appleDownload:'iCloudPD konnte mindestens eine Datei nicht vollständig laden oder schreiben.',
    engineArgs:'iCloudPD hat seine Startoptionen oder eine Eingabe abgelehnt.',
    archivePermissions:'Die Rechte des Zielordners konnten nicht übernommen werden.',
    interrupted:'Sicherung unterbrochen.', engine:'iCloudPD hat den Lauf nicht erfolgreich abgeschlossen.', conflict:'Eine vorhandene Archivdatei wurde nicht überschrieben.',
    syncScanIncomplete:'iCloudPD hat den Löschabgleich nicht bestätigt. Die vorhandenen Dateien bleiben erhalten.', syncScopeChanged:'Die Datei für den Löschabgleich passt nicht zur Profilkonfiguration.', syncManifestAccess:'iCloudPD konnte nicht auf die Datei für den Löschabgleich zugreifen.', syncListingChanged:'iCloud hat beim Löschabgleich unterschiedliche Mediatheklisten geliefert.', syncRecentlyDeleted:'iCloud lieferte auch beim zweiten Versuch keine konsistente Liste der zuletzt gelöschten Fotos.', syncListingEmpty:'iCloud hat beim Löschabgleich eine leere Mediathekliste geliefert.', partial:'Unvollständige Downloads gefunden. Die Sicherung wird wiederholt.', port:'Interner iCloudPD-Port ist belegt.', portBridge:'iCloudPD hat den privaten Anmeldeport nicht geöffnet.'}
};
const en = {
  runAll:'Back up all', startedAll:'Backups started', noReadyJobs:'No enabled profile is ready for a new run.',
  scheduleMode:'Scheduling', scheduleInterval:'Interval', scheduleDaily:'Daily at', dailyClock:'Start time (Europe/Berlin)',
  authRetry:'Apple did not complete sign-in. Check sign-in on a trusted device before trying again.', profileMode:'Profile mode', profileBackup:'Backup', profileSync:'One-way sync', trashRetention:'Empty trash',
  trashDays:'After days', trashRuns:'After successful syncs', trashManual:'Manually',
  syncHelp:'Choose a new, empty destination. Files go directly into this folder. Confirmed iCloud deletions move to its Papierkorb subfolder.',
  newFolder:'New folder', createFolder:'Create', folderName:'Folder name',
  countLegendCloud:'iCloud items: photos and videos reported by Apple.',
  countLegendChecked:'Checked: items processed by iCloudPD.',
  countLegendFiles:'Archive files: saved files. A Live Photo can have an image and a video.',
  countCloud:'iCloud items', countChecked:'Checked', countArchive:'Archive files', countConfirmed:'Full run confirmed', countUnconfirmed:'Completeness unconfirmed', countPending:'iCloud count appears after the next run.',
  findLibraries:'Find shared libraries', addShared:'Add shared library', noShared:'Apple reports no shared library for this account.', librarySearchFailed:'Could not list libraries.',
  history:'Backup history', historyWindow:'Last 7 days', schedule:'Backup schedule', noRuns:'No backup runs in the last 7 days.', waitingAuth:'Waiting for Apple sign-in', every:'Every', minutesUnit:'min', hoursUnit:'hr',
  phaseStarting:'Startup', phaseApple:'Apple sign-in or library lookup', phaseDownload:'Download',
  subtitle:'Back up photos and videos to your QNAP', language:'Language', dashboard:'Overview', accounts:'Apple accounts', notifications:'Notifications',
  qulogHelp:'QNAP Notification Center delivers alerts according to your QTS rules.', testWarning:'Send test warning', warningSent:'Test warning submitted to QuLog. Check delivery in QNAP Notification Center.',
  backupStatus:'Backup status', add:'+ Account', edit:'Account settings', name:'Display name', folder:'Backup folder', browse:'Browse …',
  interval:'Backup interval (minutes)', free:'Minimum free space (MiB)', layout:'Folder layout', month:'Year/Month', day:'Year/Month/Day',
  year:'Year', flat:'No subfolders', library:'Library ID (optional)', enabled:'Enabled', adp:'Advanced Data Protection (ADP)',
  save:'Save', close:'Close',
  testWatchdog:'Test watchdog', pick:'Choose a backup folder',
  up:'Parent folder', choose:'Use folder', appleLogin:'Apple sign-in', submit:'Submit', password:'Apple password',
  code:'Six-digit verification code', run:'Back up now', renew:'Renew sign-in', sign:'Sign in', modify:'Edit',
  success:'Backup successful', ready:'Ready', disabled:'Disabled', error:'Error', auth:'Sign-in required', running:'Backup running',
  photos:'Photos', videos:'Videos', files:'Files', size:'Storage used', latest:'Last successful backup', next:'Next backup',
  newFiles:'New files', noAccounts:'No accounts configured.', loginCheck:'Checking sign-in …', confirm:'Discard the saved Apple session for this account?',
  noIssues:'No issues found.', notChecked:'No watchdog check yet.', saved:'Saved.',
  errors:{folderName:'Enter a valid folder name.', folderExists:'This folder already exists.', qulogFailed:'QuLog did not accept the alert.', reload:'Reload the page and try again.', folder:'Choose an available folder in a QNAP share.',
    privateFolder:'The private app folder could not be secured. Check ownership and permissions.', targetChanged:'The internal path of the QNAP share has changed.', invalid:'Check the entered values.', overlap:'Backup folders must not overlap.', syncFolder:'Choose an empty sync destination.', locked:'Mode, Apple ID, destination, layout and library are fixed after the first run. Set up a separate profile for a new destination.',
    busy:'The account is disabled or a backup is already running.', authState:'The sign-in state changed. Try again.',
    https:'Open the app through QTS over HTTPS.',
    unavailable:'Backup folder or runtime unavailable.', space:'Low disk space.', symlink:'The folder contains an unsupported symbolic link.',
    appleSetup:'Apple reports that iCloud setup is incomplete. Check whether Photos opens on iCloud.com.',
    appleIndexing:'Apple is still indexing the iCloud Photo Library.',
    appleListing:'Apple returned only part of the library listing.',
    appleThrottled:'Apple denied the request and may be throttling traffic.',
    appleService:'Apple reports that iCloud is temporarily unavailable.',
    appleWebAccess:'Apple reports that access to iCloud data on the web is disabled.',
    appleConsent:'Approval on a trusted Apple device is missing or expired.',
    appleLibrary:'iCloudPD cannot load the selected library. Check the library ID and Apple Photos status.',
    appleSignIn:'Apple rejected the sign-in or the saved session.',
    appleTLS:'The secure connection to Apple could not be verified.',
    appleNetwork:'iCloud was unreachable during the run.',
    appleDownload:'iCloudPD could not download or write at least one complete file.',
    engineArgs:'iCloudPD rejected its arguments or input.',
    archivePermissions:'Could not inherit the destination folder permissions.',
    interrupted:'Backup interrupted.', engine:'iCloudPD did not finish successfully.', conflict:'An existing archived file was preserved.',
    syncScanIncomplete:'iCloudPD did not confirm deletion reconciliation. Existing files are retained.', syncScopeChanged:'Deletion tracking does not match the profile configuration.', syncManifestAccess:'iCloudPD could not access the deletion tracking file.', syncListingChanged:'iCloud returned inconsistent library listings during deletion reconciliation.', syncRecentlyDeleted:'iCloud returned an inconsistent Recently Deleted listing on both attempts.', syncListingEmpty:'iCloud returned an empty library listing during deletion reconciliation.', partial:'Incomplete downloads found. The backup will retry.', port:'The internal iCloudPD port is already in use.', portBridge:'iCloudPD did not open its private sign-in port.'}
};
const byId = id => document.getElementById(id);
let language = localStorage.getItem('language') === 'en' ? 'en' : 'de';
const t = key => (language === 'de' ? de : en)[key] || key;
const date = value => value ? new Intl.DateTimeFormat('de-DE', { timeZone:'Europe/Berlin', day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23' }).format(value) : '–';
const num = value => Intl.NumberFormat(language).format(value);
const bytes = value => {
  const units = ['B','KB','MB','GB','TB'];
  const unit = Math.min(4, Math.floor(Math.log(Math.max(1,value))/Math.log(1000)));
  return Intl.NumberFormat(language,{ maximumFractionDigits:2 }).format(value / 1000 ** unit) + ' ' + units[unit];
};
let overview = null;
let startingAll = false;
let folderState = null;
let folderRoot = null;
const folderCache = new Map();
const openedFolders = new Set();
let authId = null;
let authKind = null;

function el(tag, content, cls) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (cls) node.className = cls;
  return node;
}
function button(label, fn) {
  const node = el('button', t(label));
  node.type = 'button';
  node.onclick = () => execute(fn);
  return node;
}
function notice(text) {
  const node = byId('notice');
  byId('noticeText').textContent = text;
  node.hidden = !text;
}
async function execute(work) {
  try { notice(''); await work(); }
  catch (error) { notice(t('errors')[error.message] || t('errors').unavailable); }
}
async function call(route, data) {
  const headers = { 'X-IPB-Token':token };
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(apiRoot + route, { headers, method:data === undefined ? 'GET' : 'POST',
    body:data === undefined ? undefined : JSON.stringify(data), cache:'no-store' });
  const result = await res.json();
  if (!res.ok) throw Error(result.error);
  return result;
}
function show(view) {
  for (const nav of document.querySelectorAll('nav button')) {
    const current = nav.dataset.view === view;
    nav.setAttribute('aria-current', current ? 'page' : 'false');
    byId(nav.dataset.view).hidden = !current;
  }
}
function showScheduleFields(form) {
  const daily = form.elements.namedItem('scheduleMode').value === 'daily';
  byId('intervalField').hidden = daily;
  byId('dailyField').hidden = !daily;
  form.elements.namedItem('minutes').disabled = daily;
  form.elements.namedItem('dailyTime').disabled = !daily;
}
function edit(account = {}) {
  const form = byId('accountForm');
  const defaults = { id:'', name:'', appleId:'', folder:'', minutes:360, scheduleMode:'interval', dailyTime:'03:00', freeMiB:1024, layout:'month', library:'', enabled:true, adp:false, xmp:false,
    mode:'backup', retentionMode:'days', retentionLimit:30 };
  for (const [key,value] of Object.entries({ ...defaults, ...account })) {
    const field = form.elements.namedItem(key);
    if (!field) continue;
    if (field.type === 'checkbox') field.checked = value;
    else field.value = value;
  }
  if (!form.elements.namedItem('dailyTime').value) form.elements.namedItem('dailyTime').value = '03:00';
  showScheduleFields(form);
  showSyncFields(form);
  form.hidden = false;
  form.elements.namedItem('name').focus();
}
function showSyncFields(form, reset = false) {
  const sync = form.elements.namedItem('mode').value === 'sync';
  const mode = form.elements.namedItem('retentionMode');
  const limit = form.elements.namedItem('retentionLimit');
  const timed = sync && mode.value !== 'manual';
  byId('syncHelp').hidden = !sync;
  byId('layoutField').hidden = sync;
  form.elements.namedItem('layout').disabled = sync;
  byId('retentionModeField').hidden = mode.disabled = !sync;
  byId('retentionLimitField').hidden = limit.disabled = !timed;
  byId('retentionLabel').textContent = t(mode.value === 'runs' ? 'trashRuns' : 'trashDays');
  if (timed && (reset || !limit.value)) limit.value = mode.value === 'runs' ? 10 : 30;
}
function renderAuth() {
  const dialog = byId('authDialog');
  if (!dialog.open) return;
  const account = overview.accounts.find(item => item.id === authId);
  if (account?.status !== 'auth' || !account.auth || account.auth === 'required') return dialog.close();
  const kind = { need_password:'password', need_mfa:'code' }[account.auth];
  const field = byId('authForm').elements.namedItem('secret');
  const message = account.authError ? (t('errors')[account.authReason] || t('authRetry')) : t('loginCheck');
  byId('authMessage').textContent = account.name + ' · ' + (kind && !account.authError ? t('appleLogin') : message);
  byId('authForm').hidden = !kind;
  if (kind && kind !== authKind) {
    authKind = kind;
    field.value = '';
    field.type = kind === 'password' ? 'password' : 'text';
    field.autocomplete = kind === 'code' ? 'one-time-code' : 'current-password';
    field.inputMode = kind === 'code' ? 'numeric' : 'text';
    field.pattern = kind === 'code' ? '[0-9]{6}' : '.+';
    byId('authLabel').textContent = t(kind);
    field.focus();
  }
}
async function action(account, name) {
  await call(name, { id:account.id });
  await refresh();
}
function login(account) {
  authId = account.id;
  authKind = null;
  byId('authDialog').showModal();
  renderAuth();
}
function line(account, settings) {
  const row = el('article',undefined,'row');
  const left = el('div');
  const title = el('h3',account.name + ' ');
  if (account.mode === 'sync') title.append(el('span', t('profileSync'), 'badge'), ' ');
  title.append(el('span', t(account.status), 'badge ' + account.status));
  left.append(title);
  if (settings) left.append(el('div',account.appleId + ' · ' + account.folder,'detail'));
  else {
    const totals = account.totals || {};
    left.append(el('div', t('latest') + ' ' + date(account.last), 'detail'),
      el('div', t('next') + ' ' + date(account.next), 'detail'));
    const inventory = account.inventory;
    const counts = el('div', undefined, 'backup-counts');
    const values = [t('countArchive') + ' ' + num(totals.files || 0), bytes(totals.bytes || 0)];
    if (inventory) values.unshift(t('countCloud') + ' ' + num(inventory.total), t('countChecked') + ' ' + num(inventory.checked));
    if (account.downloaded > 0) values.push(t('newFiles') + ' ' + num(account.downloaded));
    counts.append(el('div', values.join(' · '), 'detail'));
    if (!inventory) counts.append(el('div', t('countPending'), 'detail'));
    else if (!inventory.running) counts.append(el('div',
      [t(inventory.confirmed ? 'countConfirmed' : 'countUnconfirmed'), date(inventory.finished)].join(' · '), 'detail'));
    if (inventory) {
      const legend = el('ul', undefined, 'count-legend detail');
      for (const key of ['countLegendCloud', 'countLegendChecked', 'countLegendFiles']) legend.append(el('li', t(key)));
      counts.append(legend);
    }
    left.append(counts);
    if (account.error) {
      const phaseLabels = { starting:'phaseStarting', apple:'phaseApple', download:'phaseDownload' };
      const details = [t('errors')[account.error] || t(account.error)];
      if (Object.hasOwn(phaseLabels,account.phase)) details.push(t(phaseLabels[account.phase]));
      if (Number.isInteger(account.exitCode)) details.push('iCloudPD Exit-Code ' + account.exitCode);
      if (account.appleCode) details.push('Apple ' + account.appleCode);
      left.append(el('div',details.join(' · '),'detail'));
    }
    if (account.status === 'running') {
      const meter = el('progress'); meter.max = 100; if (account.progress) meter.value = account.progress;
      meter.setAttribute('aria-label',t('running')); left.append(meter);
    }
  }
  const actions = el('div',undefined,'actions');
  if (settings) {
    const modify = button('modify',() => edit(account));
    modify.disabled = ['running','auth'].includes(account.status) && account.auth !== 'required';
    actions.append(modify);
    if (account.enabled && !modify.disabled) actions.append(button('findLibraries',() => action(account,'discover')));
    const discovery = account.libraryDiscovery;
    if (discovery?.result === 'success') {
      if (!discovery.libraries.length) left.append(el('div',t('noShared'),'detail'));
      for (const [index, library] of discovery.libraries.entries()) {
        if (overview.accounts.some(item => item.appleId === account.appleId && item.library === library)) continue;
        const name = account.name + ' · ' + (language === 'de' ? 'Geteilt' : 'Shared') + (index ? ' ' + (index+1) : '');
        actions.append(button('addShared',() => edit({ name, appleId:account.appleId, library, adp:account.adp,
          layout:account.layout, minutes:account.minutes, scheduleMode:account.scheduleMode || 'interval', dailyTime:account.dailyTime, xmp:account.xmp, freeMiB:account.freeMiB })));
      }
    } else if (discovery) left.append(el('div',t('errors')[discovery.error] || t('librarySearchFailed'),'detail'));
  }
  const moving = account.status === 'running' || (account.status === 'auth' && account.auth !== 'required');
  if (account.enabled && !moving) {
    actions.append(button('run',() => action(account,'run')),button('renew',async () => {
      if (confirm(t('confirm'))) { await action(account,'renew'); login(account); }
    }));
  }
  if (account.status === 'auth' && moving) actions.append(button('sign',() => login(account)));
  row.append(left,actions);
  return row;
}
function renderHistory(accounts) {
  const runs = accounts.flatMap(account => account.history.map(run => ({ ...run, name: account.name })))
    .sort((a,b) => b.finished - a.finished);
  byId('history').replaceChildren(...(runs.length ? runs.map(run => {
    const row = el('article',undefined,'history-entry');
    const caption = el('div',undefined,'history-caption');
    caption.append(el('strong',run.name), el('span',t(run.result),'badge ' + run.result));
    const details = [date(run.finished)];
    if (run.newFiles > 0) details.push(t('newFiles') + ' ' + num(run.newFiles));
    if (run.error && run.result === 'error') details.push(t('errors')[run.error] || t(run.error));
    row.append(caption,el('div',details.join(' · '),'detail'));
    return row;
  }) : [el('p',t('noRuns'),'detail')]));
}

function renderSchedule(accounts) {
  byId('schedule').replaceChildren(...(accounts.length ? accounts.map(account => {
    const row = el('article',undefined,'schedule-row');
    const interval = account.minutes % 60 === 0 ? num(account.minutes / 60) + ' ' + t('hoursUnit') :
      num(account.minutes) + ' ' + t('minutesUnit');
    const when = !account.enabled ? t('disabled') :
      account.status === 'auth' ? t('waitingAuth') :
      account.status === 'running' ? t('running') : t('next') + ' ' + date(account.next);
    const timing = account.scheduleMode === 'daily' ? t('scheduleDaily') + ' ' + account.dailyTime : t('every') + ' ' + interval;
    row.append(el('strong',account.name),el('span',timing,'detail'),el('span',when,'detail'));
    return row;
  }) : [el('p',t('noAccounts'),'detail')]));
}

function render() {
  const accounts = overview.accounts;
  byId('runAll').disabled = startingAll || !accounts.some(item => item.enabled &&
    item.status !== 'running' && (item.status !== 'auth' || item.auth === 'required'));
  const totals = accounts.reduce((sum, item) => {
    for (const key of Object.keys(sum)) sum[key] += item.totals?.[key] || 0;
    return sum;
  },{photos:0,videos:0,bytes:0});
  const overall = ['error','auth','running','success','ready','disabled'].find(key => accounts.some(item => item.status === key)) || 'ready';
  byId('summary').replaceChildren(...[
    [t('backupStatus'),t(overall),'badge '+overall],[t('photos'),num(totals.photos)],[t('videos'),num(totals.videos)],[t('size'),bytes(totals.bytes)]
  ].map(([label,value,cls]) => {
    const metric = el('div',undefined,'metric');
    metric.append(el('span',label),el('strong',value,cls)); return metric;
  }));
  byId('status').replaceChildren(...(accounts.length ? accounts.map(account => line(account,false)) : [el('p',t('noAccounts'))]));
  byId('accountList').replaceChildren(...(accounts.length ? accounts.map(account => line(account,true)) : [el('p',t('noAccounts'))]));
  renderHistory(accounts);
  renderSchedule(accounts);
  byId('version').textContent = 'iCloud Photos Backup ' + overview.version + ' Build ' + overview.build + ' · iCloudPD ' + overview.engine;
  const watchdog = overview.watchdog;
  byId('health').textContent = watchdog.checked ? date(watchdog.checked) + ' · ' + (watchdog.findings.join(' / ') || t('noIssues')) : t('notChecked');
  if (watchdog.notificationError) byId('health').append(el('p',t('errors').qulogFailed));
  renderAuth();
}
let refreshing = false;
let qtsSyncJobs = '';
function refreshQtsTasks(accounts) {
  const active = accounts.filter(account => account.mode === 'sync' &&
    (account.status === 'running' || (account.status === 'auth' && account.auth !== 'required')))
    .map(account => account.id).sort().join(',');
  if (active === qtsSyncJobs || window.parent === window) return;
  try {
    const desktop = window.parent;
    if (desktop.location.origin !== window.location.origin) return;
    const storeId = desktop.QNAP?.QOS?.config?.T_DOING_TASK_LIST;
    const tasks = storeId && desktop.Ext?.StoreMgr?.item(storeId);
    if (!tasks || typeof tasks.reload !== 'function') return;
    // Let QTS discover and refresh the registered task feed through its own store.
    tasks.reload();
    qtsSyncJobs = active;
  } catch {
    // The QTS desktop API is optional and may differ by firmware.
  }
}

async function refresh() {
  if (refreshing) return;
  refreshing = true;
  try {
    overview = await call('overview');
    refreshQtsTasks(overview.accounts);
    render();
  }
  finally { refreshing = false; }
}
async function loadFolder(path) {
  const entry = await call('folders' + (path ? '?path=' + encodeURIComponent(path) : ''));
  folderCache.set(entry.current, entry);
  return entry;
}
function showFolders() {
  byId('current').textContent = folderState.current;
  byId('choose').disabled = !folderState.selectable;
  byId('newFolder').disabled = !folderState.canCreate;
  function branch(entry) {
    const list = el('ul',undefined,'folder-branches');
    for (const folder of entry.folders) {
      const item = el('li');
      const opened = openedFolders.has(folder.path);
      const toggle = el('button',opened ? '▾' : '▸','folder-toggle');
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', String(opened));
      toggle.setAttribute('aria-label', folder.name);
      toggle.onclick = () => folderAction(async () => {
        if (opened) openedFolders.delete(folder.path);
        else {
          await loadFolder(folder.path);
          openedFolders.add(folder.path);
        }
        showFolders();
      });
      const choose = el('button',folder.name,'folder-select');
      choose.type = 'button';
      choose.setAttribute('aria-pressed',String(folder.path === folderState.current));
      choose.onclick = () => folderAction(async () => {
        folderState = folderCache.get(folder.path) || await loadFolder(folder.path);
        openedFolders.add(folder.path);
        byId('newFolderForm').hidden = true;
        showFolders();
      });
      item.append(toggle,choose);
      if (opened && folderCache.has(folder.path)) item.append(branch(folderCache.get(folder.path)));
      list.append(item);
    }
    return list;
  }
  byId('folderList').replaceChildren(branch(folderCache.get(folderRoot)));
}
async function folderAction(work) {
  const error = byId('folderError');
  error.textContent = '';
  try { await work(); }
  catch (cause) { error.textContent = t('errors')[cause.message] || t('errors').unavailable; }
}
async function folders(path) {
  folderCache.clear();
  openedFolders.clear();
  const root = await loadFolder();
  folderRoot = root.current;
  folderState = root;
  if (path && path !== folderRoot) {
    const existing = await loadFolder(path).catch(() => null);
    if (existing) {
      folderState = existing;
      let current = existing;
      while (current.parent) {
        openedFolders.add(current.current);
        current = folderCache.get(current.parent) || await loadFolder(current.parent);
      }
    }
  }
  byId('folderError').textContent = '';
  byId('newFolderForm').hidden = true;
  showFolders();
  byId('folders').showModal();
}
function translate() {
  document.documentElement.lang = language;
  byId('closeNotice').setAttribute('aria-label', t('close'));
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t);
  showSyncFields(byId('accountForm'));
  if (overview) render();
}
byId('lang').value = language;
byId('lang').onchange = event => { language = event.target.value; localStorage.setItem('language',language); translate(); };
for (const node of document.querySelectorAll('nav button')) node.onclick = () => show(node.dataset.view);
byId('add').onclick = () => edit();
byId('closeEdit').onclick = () => { byId('accountForm').hidden = true; };
byId('browse').onclick = () => execute(() => folders(byId('accountForm').elements.namedItem('folder').value));
byId('newFolder').onclick = () => {
  byId('newFolderForm').hidden = false;
  byId('folderName').value = '';
  byId('folderName').placeholder = t('folderName');
  byId('folderName').focus();
};
byId('newFolderForm').onsubmit = event => {
  event.preventDefault();
  const submit = event.currentTarget.querySelector('button');
  const parent = folderState.current;
  submit.disabled = true;
  folderAction(async () => {
    const created = await call('folders',{ parent, name:byId('folderName').value });
    await loadFolder(parent);
    folderCache.set(created.current, created);
    openedFolders.add(parent);
    folderState = created;
    byId('newFolderForm').hidden = true;
    showFolders();
  }).finally(() => { submit.disabled = false; });
};
byId('cancelFolder').onclick = () => byId('folders').close();
byId('choose').onclick = () => {
  byId('accountForm').elements.namedItem('folder').value = folderState.current;
  byId('folders').close();
};
byId('accountForm').elements.namedItem('scheduleMode').onchange = () => showScheduleFields(byId('accountForm'));
byId('accountForm').elements.namedItem('mode').onchange = event => showSyncFields(event.currentTarget.form);
byId('accountForm').elements.namedItem('retentionMode').onchange = event => showSyncFields(event.currentTarget.form, true);
byId('accountForm').onsubmit = event => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget));
  for (const key of ['enabled','adp','xmp']) payload[key] = payload[key] === 'on';
  payload.freeMiB = Number(payload.freeMiB);
  if (payload.retentionLimit !== undefined) payload.retentionLimit = Number(payload.retentionLimit);
  if (payload.scheduleMode === 'interval') payload.minutes = Number(payload.minutes);
  execute(async () => { await call('account',payload); byId('accountForm').hidden = true; notice(t('saved')); await refresh(); });
};
byId('closeNotice').onclick = () => notice('');
byId('runAll').onclick = () => execute(async () => {
  startingAll = true;
  byId('runAll').disabled = true;
  try {
    const { started } = await call('runall',{});
    notice(started ? t('startedAll') + ' ' + num(started) : t('noReadyJobs'));
    await refresh();
  } finally {
    startingAll = false;
    if (overview) render();
  }
});
byId('testWarning').onclick = () => execute(async () => { await call('testwarning',{}); notice(t('warningSent')); });
byId('testWatchdog').onclick = () => execute(async () => {
  const { findings } = await call('testwatchdog',{}); notice(findings.join('\n') || t('noIssues'));
});
byId('closeAuth').onclick = () => byId('authDialog').close();
byId('authDialog').onclose = () => { byId('authForm').reset(); };
byId('authForm').onsubmit = event => {
  event.preventDefault();
  const field = event.currentTarget.elements.namedItem('secret');
  const value = field.value; field.value = '';
  execute(async () => {
    await call(authKind,{ id:authId,value });
    await refresh();
  });
};
translate(); show('dashboard'); execute(refresh);
setInterval(() => refresh().catch(() => {}), 2500);
