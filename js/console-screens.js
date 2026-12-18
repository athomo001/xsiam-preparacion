// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
// Pantallas de la Consola que se llenan como formulario: Query Builder, regla de correlación, perfiles, datasets y captura guiada.
// console.js entrega sus piezas en k (k.S es siempre el estado actual). Un control con data-cx-f="ruta" guarda su valor en S.ruta.
window.CONSOLE_SCREENS = k => {
  const { esc, btn, link, head, table, dialog, closeDialog, emit, go, render, runXql, toast, val } = k;
  const opt = (list, v) => list.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('');
  const select = (path, list, v, label) => `<select class="cx-in" data-cx-f="${path}" data-cx-r aria-label="${esc(label)}">${opt(list, v)}</select>`;
  const input = (path, v, label, more = '') => `<input class="cx-in" data-cx-f="${esc(path)}" value="${esc(v)}" aria-label="${esc(label)}" autocomplete="off" spellcheck="false" ${more}>`;

  // ---------------------------------------------------------------- Query Builder
  const BASIC = { 'IP ADDRESS': 'ip', 'HOST NAME': 'hostname', 'USER NAME': 'user', DOMAIN: 'domain' };
  const TEMPLATES = {
    basic: { t: 'Basic', f: BASIC },
    endpoint: { t: 'Endpoint', f: { 'HOST NAME': 'hostname', 'IP ADDRESS': 'ip', 'FILE\\PROCESS NAME': 'file_name', 'FILE\\PROCESS HASH': 'file_hash' } },
  };
  const ACTOR = { PROCESS_NAME: 'actor_process_image_name', CMD: 'actor_process_command_line' };
  const HOST = { HOST_NAME: 'agent_hostname', 'HOST IP': 'agent_ip_addresses', 'HOST OS': 'agent_os_type' };
  // a: acción → event_sub_type. f: campo del formulario → columna de xdr_data (solo los que tienen datos en el simulador)
  const LEGACY = {
    process: { t: 'Process', ev: 'PROCESS', a: { Execution: 'PROCESS_START', Injection: 'PROCESS_INJECTION' }, f: { NAME: 'action_process_image_name', CMD: 'action_process_image_command_line', SHA256: 'action_process_image_sha256', USER_NAME: 'actor_effective_username', SIGNATURE: 'action_process_signature_status' } },
    file: { t: 'File', ev: 'FILE', a: { create: 'FILE_CREATE_NEW', read: 'FILE_OPEN', rename: 'FILE_RENAME', delete: 'FILE_REMOVE', write: 'FILE_WRITE' }, f: { NAME: 'action_file_name', PATH: 'action_file_path' } },
    network: { t: 'Network', ev: 'NETWORK', a: { incoming: 'NET_ACCEPT', outgoing: 'NET_CONNECT', failed: 'NET_FAILED', raw_packet: 'NET_RAW' }, f: { 'REMOTE IP': 'action_remote_ip', 'REMOTE PORT': 'action_remote_port', 'REMOTE HOST': 'action_external_hostname' } },
    registry: { t: 'Registry', ev: 'REGISTRY', a: { create_registry_key: 'REGISTRY_CREATE_KEY', delete_registry_key: 'REGISTRY_DELETE_KEY', rename_registry_key: 'REGISTRY_RENAME_KEY', delete_registry_value: 'REGISTRY_DELETE_VALUE', set_registry_value: 'REGISTRY_SET_VALUE' }, f: { KEY_NAME: 'action_registry_key_name', VALUE_NAME: 'action_registry_value_name' } },
    all: { t: 'All Actions', f: {} },
  };
  // XDM_ALIAS: un nombre común que busca en varias columnas a la vez
  const ALIAS = {
    ip: ['agent_ip_addresses', 'action_remote_ip', 'action_local_ip'], hostname: ['agent_hostname'], user: ['actor_effective_username', 'causality_actor_effective_username'],
    domain: ['action_external_hostname', 'dst_action_external_hostname'], file_name: ['action_process_image_name', 'actor_process_image_name', 'action_file_name'], file_hash: ['action_process_image_sha256'],
  };
  const CORE = '_time, agent_hostname, agent_ip_addresses, actor_effective_username, event_type, actor_process_image_name, action_process_image_name, action_file_name, action_remote_ip, action_external_hostname';
  // Valor del formulario → condición XQL: "|" es uno u otro, "*" es comodín y una subred se busca con incidr
  function cond(col, v) {
    const list = v.split('|').map(x => x.trim()).filter(Boolean), q = x => `"${x.replace(/"/g, '')}"`;
    if (/^\d+\.\d+\.\d+\.\d+\/\d+$/.test(v)) return `${col} incidr ${q(v)}`;
    return list.length > 1 || v.includes('*') ? `${col} in (${list.map(q).join(', ')})` : `${col} = ${q(v)}`;
  }
  // Las plantillas escriben XQL sobre el modelo de datos; el simulador lo pasa a las columnas que tiene
  const fromAlias = xql => !/XDM_ALIAS|fieldset\./.test(xql) ? xql : xql.replace(/datamodel\s+dataset\s+in\s*\(\s*xdr_data\s*\)/i, 'dataset = xdr_data')
    .replace(/XDM_ALIAS\.(\w+)\s*=\s*null/g, (m, a) => ALIAS[a] ? `(${ALIAS[a].map(c => `${c} = null`).join(' and ')})` : m)
    .replace(/XDM_ALIAS\.(\w+)\s*(!=|=)\s*"""(.*?)"""/g, (m, a, op, v) => ALIAS[a] ? `${op === '!=' ? 'not ' : ''}(${ALIAS[a].map(c => cond(c, v)).join(' or ')})` : m)
    .replace(/\|\s*fields\s+fieldset\.xdm_core[^|]*/i, `| fields ${CORE}`);

  const newForm = key => ({ key, vals: {}, ops: {}, empty: {}, acts: Object.fromEntries(Object.keys((LEGACY[key] || {}).a || {}).map(a => [a, key !== 'process' || a === 'Execution'])), proc: false, host: false, time: 'Last 24H' });
  function formXql() {
    const f = k.S.f, tpl = TEMPLATES[f.key], terms = [];
    const take = (fields, make) => Object.entries(fields).forEach(([name, col]) => {
      const v = (f.vals[name] || '').trim(), no = f.ops[name] === '!=';
      if (v) terms.push(make(col, no, v) + (f.empty[name] ? ` or ${tpl ? `XDM_ALIAS.${col}` : col} = null` : ''));
      else if (f.empty[name]) terms.push(`${tpl ? `XDM_ALIAS.${col}` : col} = null`);
    });
    if (tpl) {
      take(tpl.f, (a, no, v) => `XDM_ALIAS.${a} ${no ? '!=' : '='} """${v.replace(/"/g, '')}"""`);
      return `datamodel dataset in (xdr_data)${terms.length ? `\n| FILTER ${terms.map(t => `( ${t} )`).join(' and ')}` : ''}\n| fields fieldset.xdm_core, xdm.source.host.ipv4_addresses, xdm.target.host.ipv4_addresses`;
    }
    const l = LEGACY[f.key], on = l.a ? Object.keys(l.a).filter(a => f.acts[a]) : [];
    if (l.ev) terms.push(`event_type = ENUM.${l.ev}`);
    if (l.a && on.length < Object.keys(l.a).length) terms.push(`event_sub_type in (${on.map(a => `"${l.a[a]}"`).join(', ')})`);
    const make = (col, no, v) => (no ? `not (${cond(col, v)})` : cond(col, v));
    take(l.f, make);
    if (f.proc) take(ACTOR, make);
    if (f.host) take(HOST, make);
    const cols = [...new Set(['_time', 'agent_hostname', 'event_type', 'event_sub_type', 'actor_process_image_name', ...Object.values(l.f), ...(l.ev ? [] : ['action_process_image_name', 'action_file_name', 'action_remote_ip'])])];
    return `dataset = xdr_data${terms.length ? `\n| filter ${terms.map(t => (/ or /.test(t) ? `(${t})` : t)).join('\n    and ')}` : ''}\n| fields ${cols.join(', ')}`;
  }
  const fieldBox = (name, emptyToo) => { const f = k.S.f; return `<div class="cx-field"><b>${esc(name)}</b><div>${`<select class="cx-in" data-cx-f="f.ops.${esc(name)}" aria-label="Operador de ${esc(name)}">${opt(['=', '!='], f.ops[name] || '=')}</select>`}${input(`f.vals.${name}`, f.vals[name] || '', name)}</div>${emptyToo ? `<label><input type="checkbox" data-cx-f="f.empty.${esc(name)}" ${f.empty[name] ? 'checked' : ''}> Empty values</label>` : ''}</div>`; };
  // Acciones, atributos, + PROCESS y + HOST: el formulario de un tipo (Process, File...), igual en Query Builder y en BIOC
  function entityForm() {
    const f = k.S.f, l = LEGACY[f.key], all = l.a && Object.keys(l.a).every(a => f.acts[a]);
    const extra = (key, name, fields) => (f[key] ? `<div class="cx-node-sec"><h3>${name}</h3><div class="cx-fields">${Object.keys(fields).map(n => fieldBox(n)).join('')}</div></div>` : '');
    return `<div class="cx-node-sec"><h3>${l.ev ? l.t.toUpperCase() : 'FILE, NETWORK, REGISTRY, EVENT LOG, IMAGE LOAD AND PROCESS'}</h3>
        ${l.a ? `<div class="cx-acts">${f.key === 'process' ? '' : `<label><input type="checkbox" data-cx="fact|All" ${all ? 'checked' : ''}> <b>All</b></label>`}${Object.keys(l.a).map(a => `<label><input type="checkbox" data-cx="fact|${a}" ${f.acts[a] ? 'checked' : ''}> ${a}</label>`).join('')}</div>` : '<p><i>All actions</i></p>'}
        <div class="cx-fields">${Object.keys(l.f).map(n => fieldBox(n)).join('')}</div></div>${extra('proc', 'PROCESS (quién lo hizo)', ACTOR)}${extra('host', 'HOST (en qué equipo)', HOST)}
        <div class="cx-row">${f.proc ? '' : btn('fadd|proc', '+ PROCESS')}${f.host ? '' : btn('fadd|host', '+ HOST')}</div>`;
  }
  // Los eventos del ataque de la historia (mock-data.js); el resto es trabajo normal y, si la regla lo toma, es un falso positivo
  const AT = (h, m) => Date.UTC(2026, 9, 14, h, m);
  const ATTACK = r => (/^(WS-FIN-07|SRV-FILE-02)$/.test(r.agent_hostname) && r._time >= AT(9, 12) && r._time <= AT(10, 6) && !/^(explorer|services|svchost)\.exe$/i.test(r.actor_process_image_name || ''))
    || (r.agent_hostname === 'SRV-WEB-01' && /^(php-fpm|bash)$/.test(r.actor_process_image_name || ''));
  const BIOC_TYPES = ['Collection', 'Credential Access', 'Dropper', 'Evasion', 'Execution', 'Exfiltration', 'Infiltration', 'Lateral Movement', 'Persistence', 'Privilege Escalation', 'Reconnaissance', 'Tampering', 'Other'];
  const MITRE_T = ['T1059.001 - PowerShell', 'T1204.002 - Malicious File', 'T1218.011 - Rundll32', 'T1003.001 - LSASS Memory', 'T1547.001 - Registry Run Keys', 'T1047 - WMI', 'T1567.002 - Exfiltration to Cloud Storage', 'T1505.003 - Web Shell'];
  const MITRE_TA = ['Initial Access', 'Execution', 'Persistence', 'Privilege Escalation', 'Defense Evasion', 'Credential Access', 'Discovery', 'Lateral Movement', 'Collection', 'Command and Control', 'Exfiltration'];
  // Qué condición quedó escrita, en una línea, para la columna Behavior
  const behavior = f => f.xql ? `XQL: ${f.xql.split('\n').slice(1).join(' ').slice(0, 90)}` : `${LEGACY[f.key].t.toUpperCase()} [ ${[...(LEGACY[f.key].a ? [Object.keys(LEGACY[f.key].a).filter(a => f.acts[a]).join(', ')] : []), ...Object.keys({ ...LEGACY[f.key].f, ...(f.proc ? ACTOR : {}), ...(f.host ? HOST : {}) }).filter(n => (f.vals[n] || '').trim()).map(n => `${n} ${f.ops[n] || '='} ${f.vals[n].trim()}`)].join(' AND ') || 'sin condiciones'} ]`;
  function biocTest() {
    const f = k.S.f, r = runXql(f.xql || formXql());
    if (r.err) return { rows: [], err: r.err };
    const bad = r.rows.filter(x => !ATTACK(x)).length, good = r.rows.length - bad;
    return { rows: r.rows, bad, good };
  }
  const qcard = (action, icon, name, text, off) => `<button type="button" class="cx-qcard ${off ? 'off' : ''}" data-cx="${action}"><i aria-hidden="true">${icon}</i><b>${name}</b><span>${text}</span></button>`;

  // ---------------------------------------------------------------- perfiles: sección → [opción, valores, valor de fábrica]
  const MODE = ['Block', 'Report', 'Disabled'], ONOFF = ['Enabled', 'Disabled'];
  const PROFILES = {
    Malware: {
      'Portable Executable and DLL Examination': ['Revisa los programas antes de que se ejecuten.', [['Action Mode', MODE, 'Block'], ['Quarantine Malicious Executables', ONOFF, 'Disabled'], ['Action when file is unknown to WildFire', ['Run Local Analysis', 'Allow', 'Block'], 'Run Local Analysis']], 'Alguien abre un .exe que WildFire marca como malware'],
      'Behavioral Threat Protection': ['Vigila lo que hacen los procesos en conjunto, no uno por uno.', [['Action Mode', MODE, 'Block']], 'Word abre PowerShell y este se conecta a internet'],
      'Ransomware Protection': ['Pone archivos señuelo: el ransomware los toca primero y queda descubierto.', [['Action Mode', MODE, 'Block'], ['Protection Mode', ['Normal', 'Aggressive'], 'Normal']], 'Un programa empieza a cifrar archivos'],
      'Cryptominers Protection': ['Contra quienes usan tu equipo para minar criptomonedas.', [['Action Mode', MODE, 'Block']], 'Se ejecuta un minero de criptomonedas'],
      'Endpoint Scanning': ['Busca malware dormido en el disco.', [['End-User Initiated Local Scan', ONOFF, 'Enabled'], ['Periodic Scan', ONOFF, 'Disabled'], ['Scan Removable Media Drives', ONOFF, 'Disabled']]],
    },
    Exploit: {
      'Browser Exploits Protection': ['Protege de páginas maliciosas.', [['Action Mode', MODE, 'Block']], 'Una página intenta explotar el navegador'],
      'Logical Exploits Protection': ['Frena el abuso de mecanismos normales del sistema, como cargar una DLL prohibida.', [['Action Mode', MODE, 'Block']], 'Un programa carga una DLL prohibida'],
      'Known Vulnerable Processes Protection': ['Protege programas conocidos, como Excel, Word o CMD.', [['Action Mode', MODE, 'Block']], 'Un documento trampa intenta ROP en Word'],
      'Operating System Exploit Protection': ['Evita que un atacante consiga más permisos de los que tiene.', [['Action Mode', MODE, 'Block']], 'Un proceso intenta escalar privilegios'],
      'Exploit Protection for Additional Processes': ['Para los programas propios de tu empresa. Viene apagada.', [['Action Mode', MODE, 'Disabled']], 'Atacan un programa propio de la empresa'],
    },
    Restrictions: {
      'Executable Files': ['Limita desde qué carpetas se puede ejecutar. No mira si el archivo es malo.', [['Action Mode', MODE, 'Disabled']], 'Alguien ejecuta un programa desde Descargas'],
      'Network Location Files': ['Programas que están en la red.', [['Action Mode', MODE, 'Disabled']], 'Alguien ejecuta un programa desde una carpeta de red'],
      'Removable Media Files': ['Programas que están en un USB.', [['Action Mode', MODE, 'Disabled']], 'Alguien ejecuta un programa desde un USB'],
      'Optical Drive Files': ['Programas que están en un CD o DVD.', [['Action Mode', MODE, 'Disabled']], 'Alguien ejecuta un programa desde un CD'],
      'Custom Prevention Rules': ['User-defined prevention rules using BIOCs. Lleva tus reglas BIOC al agente para que también bloqueen.', [['Action Mode', ONOFF, 'Disabled']]],
    },
    'Agent Settings': {
      'Agent Security': ['Protege al propio agente, para que nadie lo apague.', [['XDR Agent Tampering Protection', ONOFF, 'Enabled']]],
      'XDR Pro Endpoints': ['Interruptor de las funciones Pro. Sin esto no hay recolección mejorada de datos.', [['XDR Pro Endpoints Capabilities', ONOFF, 'Disabled'], ['Monitor and Collect Enhanced Endpoint Data', ONOFF, 'Enabled']]],
      'Response Actions': ['Qué se permite durante un aislamiento de red.', [['Allow List of Network Isolation', ONOFF, 'Disabled']]],
    },
  };
  const EFFECT = { Block: 'Detiene y crea un issue.', Report: '⚠ Solo avisa: crea un issue, pero deja que siga.', Disabled: 'Apagado: no hace nada.', Enabled: 'Encendido.', Aggressive: 'Más señuelos. Puede afectar a algunos programas y la gente podría verlos.', 'Run Local Analysis': 'Plan B: el agente lo examina solo, con respuesta temporal.', Allow: '⚠ Un archivo nuevo quedaría sin revisar.' };
  const SIM = { Block: '🛑 Detenido. Se creó un issue con Action = Prevented (Blocked).', Report: '⚠ Se creó un issue con Action = Detected (Reported), pero el ataque siguió.', Disabled: '❌ Nadie lo detuvo y no hay ningún issue.' };

  const ACTIONS = ['Generate issue', 'Save data to dataset', 'Add to lookup dataset', 'Remove from lookup dataset'];
  // Issues Fields Mapping: los diez campos de la consola real; la clave guarda la columna elegida en S.c.map_<clave>
  const MAP = [['domain', 'Domain'], ['host', 'Host Name'], ['init', 'Initiated By'], ['cmd', 'Initiator CMD'], ['path', 'Initiator Path'], ['sha', 'Initiator SHA256'], ['lip', 'Local IP'], ['ip', 'Remote IP'], ['rport', 'Remote Port'], ['user', 'User name']];
  const MAP_COLS = ['agent_hostname', 'actor_process_image_name', 'actor_process_command_line', 'actor_effective_username', 'action_process_image_name', 'action_process_image_sha256', 'action_local_ip', 'action_remote_ip', 'action_remote_port', 'action_external_hostname'];
  const MITRE_ALL = ['Reconnaissance', 'Resource Development', 'Initial Access', 'Execution', 'Persistence', 'Privilege Escalation', 'Defense Evasion', 'Credential Access', 'Discovery', 'Lateral Movement', 'Collection', 'Command and Control', 'Exfiltration', 'Impact'];
  const WHEN = ['Real Time', 'Every 10 minutes', 'Every 20 minutes', 'Every 30 minutes', 'Hourly', 'Daily', 'Custom'];

  const info = {
    builder: ['Query Builder', 'Elige cómo buscar: con un formulario, sin escribir código, o con XQL.', ['m10-l8', 'm8-l1']],
    qform: ['Query Builder', 'Llena solo lo que sepas. Run ejecuta; Continue in XQL te muestra la consulta que se armó.', ['m10-l8']],
    biocf: ['Create BIOC Rule', 'Paso 1: la condición y el nombre. Prueba siempre con Test antes de guardar: una regla sin afinar llena la consola de falsos positivos.', ['m10-l9']],
    corr: ['Create Correlation Rule', 'Una consulta XQL que se repite sola y hace algo cuando encuentra resultados.', ['m10-l9', 'm10-l10']],
    profiles: ['Prevention Profiles', 'Un perfil dice cómo proteger. No hace nada hasta que una regla de política lo usa.', ['m9-l3', 'm9-l4', 'm9-l5']],
    prof: ['Create New Profile', 'Elige qué hace cada protección. Use Default deja el valor de fábrica.', ['m9-l3', 'm9-l4', 'm9-l5']],
    datasets: ['Dataset Management', 'Dónde se guardan los datos que consultas con XQL.', ['m7-l3']],
    shot: ['Captura guiada', 'Es una captura real del curso: pulsa en los recuadros que marca.', []],
  };

  const screens = {
    builder() {
      const no = n => `qno|${n}`;
      const start = `<section class="cx-panel"><h3>Start free search</h3><div class="cx-qcards">${qcard(no('Graph Search'), '⬡', 'Graph Search <small>BETA</small>', 'Buscar de forma visual', 1)}${qcard('xnew', '{&lt;/&gt;}', 'XQL', 'Escribir la consulta a mano')}</div></section>`;
      const body = k.S.legacy
        ? `<div class="cx-row">${btn('xnew', 'XQL Search', 'primary')}${btn(no('Graph Search'), 'Graph Search BETA')}</div><div class="cx-qcards">
          ${qcard('qopenf|process', '⚙', 'Process', 'Ejecución e inyección de procesos')}${qcard('qopenf|file', '📄', 'File', 'Crear, leer, renombrar, borrar o escribir archivos')}${qcard('qopenf|network', '🌐', 'Network <small>deprecated</small>', 'Desaparecerá: usa Network Connections')}
          ${qcard(no('Image Load'), '🧩', 'Image Load', 'Módulos cargados por un proceso', 1)}${qcard('qopenf|registry', '🗝', 'Registry', 'Claves y valores del registro')}${qcard(no('Event Log'), '📋', 'Event Log', 'Registros de eventos', 1)}
          ${qcard(no('Network Connections'), '🔗', 'Network Connections', 'Conexiones unidas (stitched)', 1)}${qcard(no('Authentication'), '👤', 'Authentication', 'Inicios de sesión', 1)}${qcard('qopenf|all', '✳', 'All Actions', 'Busca en todos los tipos a la vez')}</div>`
        : `<div class="cx-cols"><section class="cx-panel"><h3>General Search</h3><div class="cx-qcards">${qcard('qopenf|basic', '🔎', 'Basic', 'IP, equipo, usuario y dominio')}${qcard(no('Free text'), '✎', 'Free text', 'Texto libre', 1)}</div></section>
          <section class="cx-panel"><h3>Templates</h3><div class="cx-qcards">${qcard(no('Asset Inventory'), '▤', 'Asset Inventory', 'Activos', 1)}${qcard(no('Identity'), '👤', 'Identity', 'Usuarios', 1)}${qcard('qopenf|endpoint', '🖥', 'Endpoint', 'Equipo, IP, archivo o hash')}${qcard(no('Network'), '🌐', 'Network', 'Red', 1)}${qcard(no('Cloud'), '☁', 'Cloud', 'Nube', 1)}</div></section>${start}</div>`;
      return head('Query Builder', '', `<button type="button" class="cx-btn ${k.S.legacy ? 'on' : ''}" data-cx="qlegacy" aria-pressed="${!!k.S.legacy}">Legacy mode: ${k.S.legacy ? 'ON' : 'OFF'}</button>`) + body + '<p class="cx-muted">Las tarjetas en gris existen en la consola real, pero aquí no se simulan.</p>';
    },

    qform() {
      const f = k.S.f, tpl = TEMPLATES[f.key], l = LEGACY[f.key];
      const all = l && l.a && Object.keys(l.a).every(a => f.acts[a]);
      const time = `<div class="cx-qtime"><b>TIME</b> <span class="cx-muted">Search will include:</span> ${k.times.map(t => `<label><input type="radio" name="cxFTime" value="${t}" data-cx-f="f.time" ${f.time === t ? 'checked' : ''}> ${t}</label>`).join('')}</div>`;
      const end = `<div class="cx-row cx-end">${link('fhelp', 'Query builder helper')}${link('fxql', 'Continue in XQL')}${link('fclear', 'Clear')}${btn('frun', 'Run', 'primary')}</div>`;
      if (tpl) return head(`Query Builder · ${tpl.t}`, '', `<label data-tip="Por defecto se busca solo en xdr_data, lo que reporta el agente.">Run on: <select class="cx-in"><option>Default datasets</option></select></label>${btn('go|builder', '← Volver')}`)
        + `<section class="cx-panel cx-form"><h3>${tpl.t.toUpperCase()}</h3><div class="cx-fields">${Object.keys(tpl.f).map(n => fieldBox(n, true)).join('')}</div>${time}${end}</section>`;
      return head('Query Builder', 'Legacy mode', btn('go|builder', '← Volver')) + `<section class="cx-panel cx-form cx-spine">${entityForm()}${time}${end}</section>`;
    },

    // Regla BIOC, paso 1: el mismo formulario por tipo, con nombre, Test sobre los datos pasados y Save
    biocf() {
      const f = k.S.f, t = f.test;
      return head('Create BIOC Rule', 'Paso 1 de 2: condición y nombre', btn('rtab2|BIOC', 'Cancel')) + `<section class="cx-panel cx-form cx-spine">
        <div class="cx-node-sec"><label>Rule Name ${input('f.name', f.name, 'Rule Name')}</label><p>Entity Type: <b>${LEGACY[f.key].t.toUpperCase()}</b> <span class="cx-muted">(solo lectura)</span></p></div>${entityForm()}
        <div class="cx-row cx-end">${btn('rtab2|BIOC', 'Cancel')}${btn('btest', 'Test')}${btn('bsave', 'Save', 'primary')}</div>
        ${t ? `<div class="cx-node-sec" aria-live="polite"><h3>Resultado del Test · datos históricos de xdr_data</h3><p class="${t.ok ? '' : 'bad'}">${t.msg}</p>${t.rows.length ? table(['Hora', 'Host', 'Proceso que actúa', 'Sobre qué', 'Usuario', 'Qué es'], t.rows.map(r => `<tr><td>${new Date(r._time).toISOString().slice(11, 19)}</td><td>${esc(r.agent_hostname)}</td><td>${esc(r.actor_process_image_name || '')}</td><td>${esc(r.action_process_image_name || r.action_file_name || r.action_remote_ip || r.action_registry_key_name || '')}</td><td>${esc(r.actor_effective_username || '')}</td><td>${ATTACK(r) ? '<b class="bad">Ataque</b>' : 'Trabajo normal: falso positivo'}</td></tr>`)) : ''}</div>` : ''}</section>`;
    },

    // Como "New Correlation Rule" de la consola: índice a la izquierda y cuatro secciones
    corr() {
      const c = k.S.c, rt = c.when === 'Real Time', gen = c.act === ACTIONS[0];
      const nav = ['General', 'XQL Search', 'Issue Suppression', 'Action'].map((t, i) => `<button type="button" class="cx-link" data-cx="cjump|cxCorr${i}">${i === 2 ? '' : '<b class="bad">•</b> '}${t}</button>`).join('');
      const map = ([key, name]) => `<label>${name} <select class="cx-in" data-cx-f="c.map_${key}" aria-label="${name}"><option value="">Select</option>${opt(MAP_COLS, c[`map_${key}`])}</select></label>`;
      return head('Correlation Rules', '', btn('rtab2|Correlation', '← Back')) + `<div class="cx-sidef"><nav class="cx-sidenav" aria-label="Secciones de la regla"><b>New Correlation Rule</b>${nav}</nav><div class="cx-form">
        <section class="cx-panel" id="cxCorr0"><h3>General</h3><label>Rule Name * ${input('c.name', c.name, 'Rule Name')}</label><label>Description ${input('c.desc', c.desc, 'Description')}</label></section>
        <section class="cx-panel" id="cxCorr1"><h3>XQL Search</h3><p class="cx-muted">Define the Correlation Rule</p>
          <div class="cx-row cx-end"><span class="cx-seg2">${btn('cmode|rt', 'Real Time', rt ? 'primary' : '', `aria-pressed="${rt}"`)}${btn('cmode|sch', 'Scheduled', rt ? '' : 'primary', `aria-pressed="${!rt}"`)}</span></div>
          <textarea class="cx-in cx-code" rows="5" data-cx-f="c.xql" spellcheck="false" aria-label="Consulta XQL">${esc(c.xql)}</textarea><div class="cx-row">${btn('ctest', 'Test')}<span aria-live="polite">${c.res || ''}</span></div>
          ${rt ? '<p class="cx-muted">Real Time revisa cada evento apenas llega. Solo admite consultas simples, sin agrupar ni unir datasets.</p>' : `<div class="cx-cols"><label><b class="bad">*</b> Time Schedule ${select('c.when', WHEN.slice(1), c.when, 'Time Schedule')}</label><label>Timezone <select class="cx-in" aria-label="Timezone"><option>America/Santiago (UTC -3)</option></select></label></div>
          <div class="cx-cols"><label>Query Time Frame <span data-tip="Cuánto tiempo hacia atrás revisa cada vez que se ejecuta">ⓘ</span> ${input('c.backN', c.backN, 'Cantidad', 'type="number" min="1" style="width:6em"')}</label><label>&nbsp;${select('c.backU', ['Hour/s', 'Day/s'], c.backU, 'Unidad')}</label></div>
          <p class="cx-muted">Más seguido detecta antes, pero consume más. Cada ejecución revisa ${esc(c.backN)} ${esc(c.backU)} hacia atrás.</p>`}</section>
        <section class="cx-panel" id="cxCorr2"><h3>Issue Suppression</h3><p class="cx-muted">Define whether issues generated by the Correlation Rule are suppressed by a duration time, field, or both</p><label><input type="checkbox" data-cx-f="c.sup" data-cx-r ${c.sup ? 'checked' : ''}> Enable issue suppression</label>${c.sup ? `<div class="cx-cols"><label>Duration time ${select('c.supT', ['1 Hour', '6 Hours', '1 Day'], c.supT, 'Duration')}</label><label>Fields ${select('c.supF', ['agent_hostname', 'actor_effective_username', 'action_remote_ip'], c.supF, 'Fields')}</label></div><p class="cx-muted">Un solo issue por cada ${esc(c.supF)} durante ${esc(c.supT)}, aunque se repita.</p>` : ''}</section>
        <section class="cx-panel" id="cxCorr3"><h3>Action</h3><label>Action ${select('c.act', ACTIONS, c.act, 'Action')}</label>
          ${gen ? `<div class="cx-cols"><label>Issue Name ${input('c.iname', c.iname || c.name, 'Issue Name')}</label><label>Domain <select class="cx-in" aria-label="Domain"><option>Security</option></select></label><label><b class="bad">*</b> Severity ${select('c.sev', ['Informational', 'Low', 'Medium', 'High', 'Critical'], c.sev, 'Severity')}</label><label><b class="bad">*</b> Category ${select('c.cat', ['Malware', 'Credential Access', 'Exfiltration', 'Lateral Movement', 'Other'], c.cat, 'Category')}</label></div>
          <h3>MITRE ATT&amp;CK</h3><div class="cx-mitre cx-mitre-pick">${MITRE_ALL.map(t => `<button type="button" data-cx="cmitre|${t}" class="${c.mitre.includes(t) ? 'on' : ''}" aria-pressed="${c.mitre.includes(t)}">${t}</button>`).join('')}</div><p class="cx-muted">Open complete MITRE matrix: en la consola real eliges también la técnica.</p>
          <label>Drill-Down Query ${input('c.drill', c.drill || '', 'Drill-Down Query', 'placeholder="Consulta que el analista abre desde el issue"')}</label>
          <details class="cx-panel" open><summary><b>ISSUES FIELDS MAPPING</b></summary><div class="cx-row"><span class="cx-muted">Map data from your XQL query to specific issue fields.</span><label class="cx-right"><input type="checkbox" data-cx-f="c.pre" data-cx-r ${c.pre ? 'checked' : ''}> Use preconfigured fields</label></div>
            ${c.pre ? '<p class="cx-muted">Cortex conecta los campos por ti con los nombres estándar de la consulta.</p>' : `<div class="cx-map">${MAP.map(map).join('')}</div>`}<p class="cx-muted">Si no conectas los campos, el issue llega casi vacío y Cortex no puede juntarlo bien con otros en un caso.</p></details>`
          : `<p class="cx-muted">${c.act === ACTIONS[1] ? 'Conviene para probar una regla nueva: ves qué detecta sin molestar a nadie.' : 'Mantiene al día una lista, por ejemplo de IP sospechosas.'}</p>`}</section>
        <div class="cx-row cx-end"><label><input type="checkbox" data-cx-f="c.off"> Disable</label>${btn('rtab2|Correlation', 'Cancel')}${btn('csave', 'Create', 'primary')}</div></div></div>`;
    },

    profiles: () => head('Prevention Profiles', `Found ${k.S.profiles.length} results`, btn('padd', '+ Add Profile', 'primary')) + table(['Platform', 'Type', 'Name', 'Summary', 'Usage Count', ''], k.S.profiles.map((p, i) => `<tr><td>${p.platform}</td><td>${p.type}</td><td>${link(`popen|${i}`, esc(p.name))}</td><td>${esc(p.sum)}</td><td>${p.uses}</td><td>${btn(`pdel|${i}`, 'Delete', '', p.uses ? 'disabled data-tip="Está en uso en una regla: no se puede borrar."' : '')}</td></tr>`)) + `<p class="cx-muted">Si Usage Count no es cero, el perfil está en uso y no se puede borrar.</p>`,

    prof() {
      const p = k.S.p, secs = PROFILES[p.type], edit = p.edit !== undefined;
      const nav = `<nav class="cx-sidenav" aria-label="Secciones del perfil"><b>${p.type} - ${p.platform}</b><button type="button" class="cx-link" data-cx="cjump|cxPs-1">General Information</button>${Object.keys(secs).map((n, i) => `<button type="button" class="cx-link" data-cx="cjump|cxPs${i}">${n}</button>`).join('')}</nav>`;
      // Custom Prevention Rules: el seguro de auto-apagado y las reglas BIOC que ya lleva el perfil
      const cpr = () => { const rules = edit ? k.S.profiles[p.edit].rules.map(n => k.S.bioc.find(r => r.name === n)).filter(Boolean) : [];
        return `<label><input type="checkbox" data-cx-f="p.auto" ${p.auto !== false ? 'checked' : ''}> Auto-disable rules that trigger more than <b>100</b> times in <b>30</b> minutes on all deployed agents</label><p class="cx-muted">Es un seguro: si una regla quedó mal hecha y salta sin parar, se apaga sola.</p>
          <h4>Prevention BIOC Rules <span class="cx-muted">Found ${rules.length} result${rules.length === 1 ? '' : 's'}</span></h4>${rules.length ? table(['Name', 'Behavior', '# of Issues'], rules.map(r => `<tr><td>${esc(r.name)}</td><td><code>${esc(r.behavior)}</code></td><td>0</td></tr>`)) : '<p class="cx-muted">There are no custom prevention rules (yet)</p>'}`; };
      return head(`${edit ? 'Profiles / ' : 'Create New Profile · '}${p.type} - ${p.platform}${edit ? ` (${esc(p.name)})` : ''}`, '', btn('go|profiles', 'Cancel')) + `<div class="cx-sidef">${nav}<div class="cx-form"><section class="cx-panel" id="cxPs-1"><h3>General Information</h3><label>Profile Name * ${input('p.name', p.name, 'Profile Name')}</label></section>
        ${Object.entries(secs).map(([name, [text, opts, attack]], s) => `<section class="cx-panel" id="cxPs${s}"><h3>${opts.some(([o]) => p.vals[`${s}_${o}`] === '') ? '<span class="cx-need" data-tip="Falta elegir una opción">●</span> ' : ''}${name}</h3><p class="cx-muted">${text}</p>${opts.map(([o, vals, def]) => {
          const key = `${s}_${o}`, v = p.vals[key], cur = v === undefined ? def : v;
          return `<div class="cx-popt"><span><b>${o}</b><br>${v === undefined ? esc(def) : `<select class="cx-in" data-cx-f="p.vals.${esc(key)}" data-cx-r aria-label="${esc(o)}"><option value="">Select</option>${opt(vals, v)}</select>`}</span><label><input type="checkbox" data-cx="pdef|${esc(key)}" ${v === undefined ? 'checked' : ''}> Use Default (${def})</label><em class="${/^⚠/.test(EFFECT[cur] || '') || !cur ? 'bad' : ''}">${cur ? EFFECT[cur] || '' : 'Please select an option'}</em></div>`;
        }).join('')}${name === 'Custom Prevention Rules' ? cpr() : ''}${attack ? `<div class="cx-row">${btn(`psim|${s}`, '▶ Simular ataque')}<span class="cx-muted">${attack}.</span></div><p aria-live="polite">${p.sim[s] || ''}</p>` : ''}</section>`).join('')}
        <div class="cx-row cx-end">${btn('psave', edit ? 'Save' : 'Create', 'primary')}</div></div></div>`;
    },

    datasets() {
      const tab = t => `<button type="button" data-cx="dtab|${t}" class="${k.S.dsTab === t ? 'on' : ''}" aria-pressed="${k.S.dsTab === t}">${t}</button>`;
      return head('Dataset Management') + `<div class="cx-tabs">${tab('Datasets')}${tab('Dataset Views')}</div>` + (k.S.dsTab === 'Datasets'
        ? `<div class="cx-row cx-end">${btn('lkadd', '+ Lookup', 'primary')}</div>` + table(['Dataset Name', 'Default', 'Type', 'Hot Range', 'Cold Range', ''], k.S.ds.map((d, i) => `<tr data-row="ds|${i}"><td><b>${esc(d.n)}</b></td><td>${d.def ? 'Yes' : 'No'}</td><td>${d.type}</td><td>${d.type === 'Lookup' ? '—' : 'Últimos 31 días'}</td><td>—</td><td>${btn(`menu|ds|${i}`, '⋮', 'cx-dots', `aria-label="Acciones de ${esc(d.n)}" aria-haspopup="menu"`)}</td></tr>`)) + '<p class="cx-muted">Raw: llega de afuera, con nombre fabricante_producto_raw. System: lo crea Cortex. Lookup: una lista que subes tú.</p>'
        : `<div class="cx-row cx-end">${btn('dvadd', '+ New Dataset View', 'primary')}</div>` + table(['View Name', 'XQL', 'Filas'], k.S.views.map(v => `<tr><td>${esc(v.n)}</td><td><code>${esc(v.xql)}</code></td><td>${v.rows}</td></tr>`), 'Todavía no hay vistas. Una vista es un pedazo de un dataset que puedes compartir con un rol.'));
    },

    shot() {
      const s = k.S.shot, boxes = window.CONSOLE_HOTSPOTS[s.id];
      return `<div class="cx-shotimg"><img src="data/study_img/${s.id}.png" alt="Captura real de la consola de Cortex">${boxes.map(([x, y, w, h], i) => `<button type="button" class="cx-hot ${s.hit.includes(i) ? 'hit' : ''}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" data-cx="hot|${i}" aria-label="Recuadro ${i + 1} de ${boxes.length}"></button>`).join('')}</div>`;
    },
  };

  const toXql = tab => { const f = k.S.f; k.openQuery({ text: formXql(), time: f.time, tab }); };
  const actions = {
    qno: n => toast(`${n} existe en la consola real, pero no está simulada aquí`),
    qlegacy: () => { k.S.legacy = !k.S.legacy; render(); emit(`legacy:${k.S.legacy}`); },
    qopenf: key => { k.S.f = newForm(key); k.S.screen = 'qform'; render(); emit(`qform:${key}`); },
    fact: a => { const f = k.S.f, ks = Object.keys(f.acts); if (a === 'All') { const on = !ks.every(x => f.acts[x]); ks.forEach(x => { f.acts[x] = on; }); } else f.acts[a] = !f.acts[a]; render(); emit(`act:${a}`); },
    fadd: key => { k.S.f[key] = true; render(); emit(`add:${key}`); },
    fclear: () => { k.S.f = newForm(k.S.f.key); render(); },
    fhelp: () => { dialog('Query builder helper', '<dl class="cx-dl"><dt><code>10.10.20.0/24</code></dt><dd>Una subred completa.</dd><dt><code>*shell*</code></dt><dd>El asterisco es comodín: cualquier texto que contenga shell.</dd><dt><code>WS-FIN-07|WS-HR-03</code></dt><dd>La barra vertical significa uno u otro.</dd><dt>Empty values</dt><dd>Busca los registros donde ese campo está vacío.</dd></dl>', 'cancel', 'Entendido'); emit('fhelp'); },
    frun: () => { const f = k.S.f; if (LEGACY[f.key] && LEGACY[f.key].a && !Object.values(f.acts).some(Boolean)) return toast('Marca al menos una acción'); toXql('Query Results'); k.run(); },
    fxql: () => { toXql('XQL Helper'); emit('continue'); },

    cjump: id => { const e = document.getElementById(id); if (e) e.scrollIntoView({ block: 'start' }); },
    cmode: m => { k.S.c.when = m === 'rt' ? 'Real Time' : 'Every 10 minutes'; render(); emit(`cmode:${m}`); },
    cmitre: t => { const l = k.S.c.mitre, i = l.indexOf(t); if (i < 0) l.push(t); else l.splice(i, 1); render(); emit(`mitre:${t}`); },
    // Import: la ventana de arrastrar un JSON; aquí se usa un archivo de ejemplo
    cimport: () => { dialog('Import Correlation Rules', `<div class="cx-drop"><b>Drag and Drop a file here</b><p class="cx-muted">You can also ${btn('cfile', 'browse your files')}</p><p id="cxFile" aria-live="polite"></p></div><p class="cx-muted">Se importan en JSON. Sirve para pasar reglas de un tenant a otro o para respaldo; se pueden importar varias a la vez.</p>`, 'do-import', 'Import'); emit('ask:import'); },
    cfile: () => { document.getElementById('cxFile').textContent = 'reglas_correlacion.json · 2 reglas'; k.S.imp = true; emit('cfile'); },
    'do-import': () => { if (!k.S.imp) return toast('Primero elige el archivo'); k.S.imp = false; k.S.corr.push({ name: 'Portable AnyDesk Detected', when: 'Real Time', on: true, act: 'Generate issue', desc: 'This rule looks for portable AnyDesk', mod: 'Oct 14th 2026 15:00:00' }, { name: 'Multiple failed logins then success', when: 'Every 20 minutes', on: true, act: 'Generate issue', desc: '', mod: 'Oct 14th 2026 15:00:00' }); closeDialog(); render(); toast('2 reglas importadas'); emit('imported'); },
    'corr-new': () => { k.S.c = { name: '', desc: '', backN: 1, backU: 'Hour/s', mitre: [], pre: false, xql: 'dataset = xdr_data\n| filter event_type = ENUM.PROCESS and actor_process_image_name = "WINWORD.EXE"\n| fields _time, agent_hostname, actor_process_image_name, action_process_image_name', when: 'Every 10 minutes', sup: false, supT: '1 Hour', supF: 'agent_hostname', act: ACTIONS[0], sev: 'Medium', cat: 'Malware' }; go('corr'); },
    rtab2: t => { k.S.rulesTab = t; go('rules'); },
    ctest: () => { const r = runXql(k.S.c.xql); k.S.c.res = r.err ? `<b class="bad">Error:</b> ${esc(r.err)}` : `${r.rows.length} coincidencia${r.rows.length === 1 ? '' : 's'} en los datos de hoy.${r.rows.length > 20 ? ' Son muchas: hará ruido.' : ''}`; render(); emit('ctest'); },
    csave: () => {
      const c = k.S.c, r = runXql(c.xql);
      if (!c.name.trim()) return toast('Falta el nombre de la regla');
      if (r.err) return toast('La consulta tiene un error: pulsa Test para verlo');
      k.S.corr.push({ name: c.name, when: c.when, on: !c.off, act: c.act, desc: c.desc, mod: 'Oct 14th 2026 15:00:00' });
      k.S.rulesTab = 'Correlation'; k.S.screen = 'rules'; render(); toast('Regla de correlación creada'); emit('corr-saved');
    },

    padd: () => { dialog('Create New Profile', `<label>Platform <select id="cxPPlat" class="cx-in"><option>Windows</option><option>macOS</option><option>Linux</option></select></label><fieldset><legend>Type</legend>${Object.keys(PROFILES).map((t, i) => `<label><input type="radio" name="cxPT" value="${t}" ${i ? '' : 'checked'}> ${t}</label>`).join('')}</fieldset>`, 'pnext', 'Next'); emit('ask:profile'); },
    pnext: () => { const type = document.querySelector('#cxDlg input[name="cxPT"]:checked').value; k.S.p = { type, platform: val('cxPPlat'), name: '', vals: {}, sim: {} }; closeDialog(); k.S.screen = 'prof'; render(); emit(`prof:${type}`); },
    pdef: key => { const v = k.S.p.vals; if (v[key] === undefined) v[key] = ''; else delete v[key]; render(); emit(`pdef:${key}`); },
    psim: s => { const p = k.S.p, v = p.vals[`${s}_Action Mode`], def = Object.values(PROFILES[p.type])[s][1][0][2]; p.sim[s] = v === '' ? 'Primero elige el Action Mode.' : SIM[v === undefined ? def : v]; render(); emit(`psim:${s}`); },
    psave: () => {
      const p = k.S.p;
      if (!p.name.trim()) return toast('Falta el nombre del perfil');
      if (Object.values(p.vals).includes('')) return toast('Hay opciones sin completar: búscalas por el punto rojo');
      const changed = Object.entries(p.vals).map(([key, v]) => `${key.slice(key.indexOf('_') + 1)}: ${v}`);
      const saved = { name: p.name, type: p.type, platform: p.platform, sum: changed.join(', ') || 'Valores de fábrica', vals: { ...p.vals }, cpr: p.type === 'Restrictions' && p.vals['4_Action Mode'] === 'Enabled', auto: p.auto !== false };
      if (p.edit !== undefined) { Object.assign(k.S.profiles[p.edit], saved); k.S.screen = 'profiles'; render(); toast('Perfil guardado'); return emit('prof-saved'); }
      k.S.profiles.push({ ...saved, uses: 0, rules: [] });
      k.S.screen = 'profiles'; render(); toast('Perfil creado. Todavía no protege: falta usarlo en una regla de política'); emit('prof-saved');
    },
    popen: i => { const x = k.S.profiles[i]; k.S.p = { type: x.type, platform: x.platform, name: x.name, vals: { ...(x.vals || {}) }, sim: {}, auto: x.auto, edit: Number(i) }; k.S.screen = 'prof'; render(); emit('popen'); },
    pdel: i => { k.S.profiles.splice(i, 1); render(); },

    'pol-new': () => {
      const list = t => `<select id="cxPol${t}" class="cx-in"><option>Default</option>${k.S.profiles.filter(p => p.type === t && p.platform === 'Windows').map(p => `<option>${esc(p.name)}</option>`).join('')}</select>`;
      dialog('Create New Policy · 1 de 3: General', `<label>Policy Name * <input id="cxPolN" class="cx-in" value="Equipos de Finanzas"></label><p>Platform: <b>Windows</b></p><label>Exploit ${list('Exploit')}</label><label>Malware ${list('Malware')}</label><label>Restrictions ${list('Restrictions')}</label>`, 'pol-2', 'Next'); emit('ask:policy');
    },
    'pol-2': () => { const name = val('cxPolN'); if (!name) return toast('Falta el nombre'); k.S.np = { name, exploit: val('cxPolExploit'), malware: val('cxPolMalware'), restr: val('cxPolRestrictions') }; dialog('Create New Policy · 2 de 3: Target', `<p>¿A qué equipos? Para muchos equipos, conviene filtrar por grupo.</p><label>Group <select id="cxPolG" class="cx-in">${[...new Set(k.S.endpoints.filter(e => e.os_type === 'AGENT_OS_WINDOWS').map(e => e.group_names))].map(g => `<option>${esc(g)}</option>`).join('')}</select></label>`, 'pol-3', 'Next'); emit('pol-2'); },
    'pol-3': () => { const p = k.S.np; p.group = val('cxPolG'); dialog('Create New Policy · 3 de 3: Summary', `<dl class="cx-dl"><dt>Name</dt><dd>${esc(p.name)}</dd><dt>Target</dt><dd>Group = ${esc(p.group)}</dd><dt>Malware</dt><dd>${esc(p.malware)}</dd><dt>Exploit</dt><dd>${esc(p.exploit)}</dd><dt>Restrictions</dt><dd>${esc(p.restr)}</dd></dl>`, 'pol-done', 'Done'); emit('pol-3'); },
    'pol-done': () => { const p = k.S.np; k.S.policies.splice(k.S.policies.length - 1, 0, { name: p.name, target: `Group = ${p.group}`, test: e => e.group_names === p.group, malware: p.malware, restr: p.restr }); k.S.polDirty = true; closeDialog(); render(); emit('pol-done'); },
    'pol-save': () => { k.S.polDirty = false; k.S.profiles.forEach(p => { p.uses = k.S.policies.filter(x => x.malware === p.name || x.restr === p.name).length; }); render(); toast('Políticas guardadas'); emit('pol-saved'); },

    dtab: t => { k.S.dsTab = t; render(); emit(`dtab:${t}`); },
    dsdef: i => { k.S.ds.forEach((d, n) => { d.def = n === Number(i); }); render(); emit('dsdef'); },
    dsdel: i => { k.S.ds.splice(i, 1); render(); },
    dsdown: () => toast('Descargado (simulado). Solo los Lookup se pueden descargar'),
    dsschema: i => { const d = k.S.ds[i], src = k.data[d.n]; dialog(`Schema · ${esc(d.n)}`, src ? `<p>${esc(src.description)}</p><p>${src.schema.map(x => `<code>${x}</code>`).join(' ')}</p>` : '<p>Columnas: usuario, cargo, equipo.</p>', 'cancel', 'Cerrar'); emit('dsschema'); },
    lkadd: () => { dialog('Add Lookup', '<label>Name <input id="cxLk" class="cx-in" value="empleados_vip"></label><p>Archivo: <b>empleados.csv</b> (de ejemplo)</p><p class="cx-muted">La consola real acepta CSV, TSV o JSON de hasta 30 megas.</p>', 'do-lk', 'Add'); emit('ask:lookup'); },
    'do-lk': () => { const n = val('cxLk'); if (!n) return toast('Falta el nombre'); k.S.ds.push({ n, type: 'Lookup' }); closeDialog(); render(); emit('lookup'); },
    dvadd: () => { dialog('New Dataset View', '<label>Name <input id="cxDvN" class="cx-in" value="solo_red"></label><label>XQL <textarea id="cxDvX" class="cx-in cx-code" rows="4" spellcheck="false">dataset = xdr_data\n| filter event_type = ENUM.NETWORK</textarea></label>' + `<div class="cx-row">${btn('dvrun', 'Run')}<span id="cxDvR" aria-live="polite"></span></div>`, 'do-dv', 'Save'); emit('ask:view'); },
    dvrun: () => { const r = runXql(val('cxDvX')); document.getElementById('cxDvR').textContent = r.err || `${r.rows.length} filas: eso es lo que mostrará la vista.`; emit('dvrun'); },
    'do-dv': () => { const xql = val('cxDvX'), r = runXql(xql), n = val('cxDvN'); if (!n) return toast('Falta el nombre'); if (r.err) return toast('La consulta tiene un error: pulsa Run para verlo'); k.S.views.push({ n, xql, rows: r.rows.length }); closeDialog(); render(); emit('view'); },

    // ---------- regla BIOC
    'bioc-form': key => { closeDialog(); k.S.f = { ...newForm(key), name: `BIOC-${13 + k.S.bioc.length}` }; go('biocf'); emit('bioc-form'); emit(`bioc-form:${key}`); },
    btest: () => {
      const f = k.S.f, l = LEGACY[f.key];
      if (!f.xql && l.a && !Object.values(f.acts).some(Boolean)) return toast('Marca al menos una acción');
      const t = biocTest(), n = t.rows.length;
      f.test = t.err ? { rows: [], ok: false, msg: `Error: ${esc(t.err)}` } : {
        rows: t.rows.slice(0, 40), ok: n && !t.bad,
        msg: !n ? 'Sin coincidencias. Así como está, la regla no habría visto nada: revisa los valores.'
          : !t.bad ? `${n === 1 ? '1 coincidencia, y es el ataque' : `${n} coincidencias, todas del ataque`}. Bien afinada: cada issue que genere valdrá la pena.`
          : !t.good ? `${n} coincidencia${n > 1 ? 's' : ''} y ninguna es el ataque: sería puro ruido. Cambia la condición.`
          : `${n} coincidencias: ${t.good} del ataque y <b>${t.bad} de trabajo normal (falsos positivos)</b>. Cada una sería un issue. Aquí son pocas, pero en una empresa real serían miles. Afina: agrega quién lo hace (+ PROCESS) o dónde (+ HOST).`,
      };
      render(); emit('btest'); if (f.test.ok) emit('btest-clean');
    },
    bsave: () => {
      const f = k.S.f;
      if (!(f.name || '').trim()) return toast('Falta el nombre de la regla');
      if (!f.xql && LEGACY[f.key].a && !Object.values(f.acts).some(Boolean)) return toast('Marca al menos una acción');
      f.type = f.type || ''; f.sev = f.sev || ''; f.tech = f.tech || ''; f.tactic = f.tactic || '';
      const sel = (path, list, label) => `<label>${label} <select class="cx-in" data-cx-f="${path}"><option value="">Select ${label.replace(' *', '')}</option>${opt(list, k.S.f[path.slice(2)])}</select></label>`;
      dialog('Create BIOC Rule · Paso 2 de 2', `<label>Name * ${input('f.name', f.name, 'Name')}</label>${sel('f.type', BIOC_TYPES, 'Type *')}${sel('f.sev', ['Informational', 'Low', 'Medium', 'High'], 'Severity *')}${sel('f.tech', MITRE_T, 'MITRE Technique')}${sel('f.tactic', MITRE_TA, 'MITRE Tactic')}
        <p class="cx-muted">El nombre de la regla será el nombre del issue y el Type pasa a su Category. Gravedad: <b>Medium o High</b> crean issues y un caso. <b>Low</b>: issues en la tabla Issues, sin caso. <b>Informational</b>: solo se ven en Insights.</p>`, 'bcreate', 'Create');
      emit('bioc-2');
    },
    bcreate: () => {
      const f = k.S.f;
      if (!f.name.trim()) return toast('Falta el nombre');
      if (!f.type || !f.sev) return toast('Type y Severity son obligatorios');
      const t = biocTest(), sev = f.sev.toLowerCase(), cases = {};
      const rule = { name: f.name.trim(), kind: f.xql ? 'XQL' : LEGACY[f.key].t, behavior: behavior(f), xql: f.xql || formXql(), type: f.type, sev: f.sev, tactic: f.tactic, hits: t.rows.length, fp: t.bad || 0, profiles: [] };
      k.S.bioc.push(rule);
      // El motor revisa lo que llega: aquí llegan eventos como los del Test, y cada uno es un issue
      t.rows.forEach(r => {
        let c = null;
        if (/medium|high/.test(sev)) {
          if (!cases[r.agent_hostname]) { cases[r.agent_hostname] = 230 + k.S.cases.length; k.S.cases.push({ id: cases[r.agent_hostname], name: `'${rule.name}' generated by XDR BIOC`, sev, score: sev === 'high' ? 55 : 30, status: 'New', assignee: 'Unassigned' }); }
          c = cases[r.agent_hostname];
        }
        k.S.issues.push({ alert_id: 3000 + k.S.issues.length, _time: r._time, alert_name: rule.name, alert_source: 'XDR BIOC', severity: sev, category: f.type, tactic: f.tactic, host_name: r.agent_hostname, user_name: r.actor_effective_username || '', mitre_technique: f.tech, action: 'DETECTED', incident_id: c, starred: false, status: 'New', excluded: false, insight: sev === 'informational' });
      });
      const n = t.rows.length, nc = Object.keys(cases).length;
      k.S.rulesTab = 'BIOC'; k.S.screen = 'rules'; render();
      dialog('Regla creada', `<div class="cx-bres"><p>La regla <b>${esc(rule.name)}</b> ya revisa todo lo que llega. ${n === 1 ? 'Llegó 1 evento' : `Llegaron ${n} eventos`} como los del Test:</p><ul>
        <li>${n} issue${n === 1 ? '' : 's'} llamado${n === 1 ? '' : 's'} "${esc(rule.name)}", con Category = ${esc(f.type)} y gravedad ${esc(f.sev)}.</li>
        <li>${sev === 'informational' ? 'Gravedad Informational: <b>no salen en la tabla Issues</b>, solo en Insights. Nadie los va a ver si no los busca.' : sev === 'low' ? 'Gravedad Low: salen en la tabla Issues, pero <b>no se crea ningún caso</b>.' : `Gravedad ${esc(f.sev)}: se ${nc === 1 ? 'creó 1 caso' : `crearon ${nc} casos`}. Míralos en Cases.`}</li>
        ${rule.fp ? `<li class="bad">${rule.fp} de esos issues son falsos positivos: trabajo normal que alguien tendrá que revisar y descartar.</li>` : n ? '<li>Ninguno es falso positivo.</li>' : '<li>No hubo coincidencias: la regla no generó nada.</li>'}</ul></div>`, 'cancel', 'Entendido');
      emit('bioc-new');
    },
    // Prevención personalizada, paso 2: el menú de la regla lleva a los perfiles de Restricciones que tienen la opción activada
    bprof: i => {
      const r = k.S.bioc[i], list = k.S.profiles.filter(p => p.type === 'Restrictions');
      dialog('Add to Restrictions Profile', `<p>Add 1 BIOC Rule <b>${esc(r.name)}</b> to the following profiles:</p>${['Windows', 'macOS', 'Linux'].map(pl => { const ps = list.filter(p => p.platform === pl); return `<fieldset><legend>${pl} profiles</legend>${ps.length ? ps.map(p => `<label ${p.cpr ? '' : 'data-tip="Este perfil no tiene activado Custom Prevention Rules"'}><input type="checkbox" name="cxBP" value="${esc(p.name)}" data-cx="bpick" ${p.cpr ? '' : 'disabled'}> ${esc(p.name)}${p.cpr ? '' : ' <span class="cx-muted">(Custom Prevention Rules: Disabled)</span>'}</label>`).join('') : '<p class="cx-muted">Sin perfiles de Restricciones.</p>'}</fieldset>`; }).join('')}
        ${list.some(p => p.cpr) ? '' : '<p class="bad">Ningún perfil tiene activado Custom Prevention Rules. Ese es el paso 1: hazlo en Prevention Profiles, con un perfil de tipo Restrictions.</p>'}`, `bprof-do|${i}`, 'Add');
      emit('ask:bprof');
    },
    bpick: () => emit('bpick'),
    'bprof-do': i => {
      const r = k.S.bioc[i], names = [...document.querySelectorAll('#cxDlg input[name="cxBP"]:checked')].map(x => x.value);
      if (!names.length) return toast('Marca al menos un perfil');
      names.forEach(n => { const p = k.S.profiles.find(x => x.name === n); if (!p.rules.includes(r.name)) p.rules.push(r.name); if (!r.profiles.includes(n)) r.profiles.push(n); });
      closeDialog(); render();
      toast(r.fp ? `Ojo: ahora el agente BLOQUEA. Esta regla tenía ${r.fp} falso${r.fp > 1 ? 's' : ''} positivo${r.fp > 1 ? 's' : ''}: cortaría trabajo normal. Si salta más de 100 veces en 30 minutos, se apaga sola.` : 'Listo: la regla ya no solo avisa, el agente bloquea. Es asíncrona: el proceso alcanza a iniciar y luego se termina.');
      emit('bioc-prevent');
    },
    'bioc-xql': () => { closeDialog(); k.S.screen = 'builder'; k.openQuery({ text: 'dataset = xdr_data\n| filter event_type = ENUM.PROCESS and actor_process_image_name = "WINWORD.EXE" and action_process_image_name = "powershell.exe"', time: 'Last 24H', tab: 'Query Results' }); toast('BIOC XQL solo admite etapas como filter y alter, y solo los datasets xdr_data y cloud_audit_log. Aprieta Run y después Save as → BIOC Rule'); emit('bioc-xql'); },
    'bioc-fromxql': () => { const q = k.S.q.text; k.S.f = { ...newForm('all'), xql: q, name: `BIOC-${13 + k.S.bioc.length}` }; if (!/^\s*dataset\s*=\s*(xdr_data|cloud_audit_log)\b/.test(q)) return toast('Una BIOC solo puede usar xdr_data o cloud_audit_log'); actions.bsave(); },
    hot: i => { const s = k.S.shot; if (!s.hit.includes(Number(i))) s.hit.push(Number(i)); render(); if (s.hit.length === window.CONSOLE_HOTSPOTS[s.id].length) emit('hot'); },
  };
  const menus = {
    bioc: (i, item) => item(`bprof|${i}`, 'Add to restrictions profile') + item('qno|Edit', 'Edit') + item('qno|Save as new', 'Save as new') + item('qno|Disable', 'Disable'),
    ds: (i, item) => { const d = k.S.ds[i]; return item(`dsschema|${i}`, 'View schema') + item(`dsdef|${i}`, 'Set as default', d.def) + item(`dsdown|${i}`, 'Download', d.type !== 'Lookup') + item(`dsdel|${i}`, 'Delete', d.type === 'System'); },
  };
  const state = () => ({
    legacy: false, f: newForm('basic'), c: null, p: null, shot: null, dsTab: 'Datasets', views: [], polDirty: false,
    profiles: [{ name: 'Windows estándar', type: 'Malware', platform: 'Windows', sum: 'Valores de fábrica', uses: 1 }, { name: 'Bloquear USB y Descargas', type: 'Restrictions', platform: 'Windows', sum: 'Removable Media: Block', vals: { '2_Action Mode': 'Block' }, uses: 1, cpr: false, rules: [] }],
    ds: [{ n: 'xdr_data', type: 'System', def: true }, ...['panw_ngfw_traffic_raw', 'panw_ngfw_threat_raw', 'okta_sso_raw', 'microsoft_windows_raw'].map(n => ({ n, type: 'Raw' })), { n: 'alerts', type: 'System' }, { n: 'endpoints', type: 'System' }],
  });
  return { info, screens, actions, menus, state, fromAlias };
};
