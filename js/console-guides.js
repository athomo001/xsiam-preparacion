// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
// Guías paso a paso de las imágenes de Estudio que se practican en pantallas que funcionan.
// Cada una: imgs = primeros 6 caracteres del nombre de cada imagen; steps = [qué hacer, evento que la da por hecha (null = solo mirar), qué se resalta]; fin = la idea para llevarse.
// mission: 'id' reutiliza los pasos de una misión de console.js; 'a2e566:2' = esa imagen empieza en el paso 2 (los anteriores se hacen solos). El orden para elegir guía está en guideFor() de console.js.
window.CONSOLE_GUIDES = (() => {
  const cx = a => `[data-cx="${a.replace(/\\/g, '\\\\')}"]`, fld = p => `[data-cx-f="${p.replace(/\\/g, '\\\\')}"]`;
  const nav = (screen, name) => [`En el menú de la izquierda, aprieta ${name}.`, `screen:${screen}`, [cx(`go|${screen}`)]];
  const press = (text, ev, ...sel) => [text, ev, sel.map(s => (/^[.#[]|^tr|^input/.test(s) ? s : cx(s)))];
  const type = (text, path, v) => [`${text} Escribe: ${v}`, `set:${path}=${v}`, [fld(path)]];
  const pick = (text, path, v) => [text, `set:${path}=${v}`, [fld(path)]];
  const see = (text, ...sel) => [text, null, sel];
  const run = (text = 'Aprieta Run para buscar.') => press(text, 'run', 'frun', 'xrun');

  const QB = nav('builder', 'Query Builder');
  const basic = [QB, press('Aprieta la tarjeta Basic. Se abre un formulario: buscas sin escribir código.', 'qform:basic', 'qopenf|basic')];
  const legacy = [QB, press('Aprieta Legacy mode. Cambian las tarjetas: ahora eliges por tipo de dato.', 'legacy:true', 'qlegacy')];
  const open0 = [nav('queries', 'Query Center'), press('Aprieta el nombre XQL-QUERY-1786185. Se abre con sus resultados.', 'open:XQL-QUERY-1786185', 'qopen|0')];
  const case214 = (tab, text, ...more) => [nav('cases', 'Cases'), press('Elige el caso 214, el de mayor puntuación. A la derecha aparece su detalle.', 'case:214', 'case|214'), press(`Aprieta la pestaña ${tab}.`, `tab:${tab}`, `tab|${tab}`), ...(text ? [see(text, '.cx-detail')] : []), ...more];

  // Perfiles: cada imagen marca una opción distinta, así que la guía cambia justo esa. key = "sección_opción"
  const SECTION = {
    Malware: ['Portable Executable and DLL Examination', 'Behavioral Threat Protection', 'Ransomware Protection', 'Cryptominers Protection', 'Endpoint Scanning'],
    Exploit: ['Browser Exploits Protection', 'Logical Exploits Protection', 'Known Vulnerable Processes Protection', 'Operating System Exploit Protection', 'Exploit Protection for Additional Processes'],
    Restrictions: ['Executable Files', 'Network Location Files', 'Removable Media Files', 'Optical Drive Files'], 'Agent Settings': ['Agent Security', 'XDR Pro Endpoints', 'Response Actions'],
  };
  const profile = (imgs, kind, key, value, why, fin) => {
    const s = key.split('_')[0], opt = key.slice(s.length + 1), where = SECTION[kind][s];
    return { imgs, t: `Perfil ${kind}: ${where}`, fin, steps: [
      nav('profiles', 'Prevention Profiles'),
      press('Aprieta Add Profile. Se abre una ventana para elegir el sistema y el tipo.', 'ask:profile', 'padd'),
      ...(kind === 'Malware' ? [] : [press(`Marca el tipo ${kind}.`, `ptype:${kind}`, `input[value="${kind}"]`)]),
      press('Aprieta Next. Aparecen las secciones del perfil.', `prof:${kind}`, 'pnext'),
      press(`En ${where}, busca ${opt} y quita la marca de Use Default. Aparecen un punto rojo y un menú: falta elegir.`, `pdef:${key}`, `pdef|${key}`),
      pick(`Abre el menú y elige ${value}. ${why}`, `p.vals.${key}`, value),
      ...(opt === 'Action Mode' ? [press('Aprieta Simular ataque y mira qué pasa con esa opción.', `psim:${s}`, `psim|${s}`)] : []),
      type('El nombre es obligatorio.', 'p.name', 'Mi perfil'),
      press('Aprieta Create. El perfil queda en la lista, con Usage Count en 0.', 'prof-saved', 'psave')] };
  };
  // Regla de correlación: mismo recorrido; cambia la parte que marca cada imagen
  const corr = (imgs, t, middle, fin) => ({ imgs, t, fin, steps: [
    nav('rules', 'Detection Rules'), press('Aprieta la pestaña Correlation.', 'rtab:Correlation', 'rtab|Correlation'), press('Aprieta + Add Correlation. Se abre New Correlation Rule: a la izquierda, sus cuatro partes.', 'screen:corr', 'corr-new'),
    type('Parte 1: ponle nombre.', 'c.name', 'Word abre programas'), ...middle, press('Aprieta Create. La regla aparece en la lista.', 'corr-saved', 'csave')] });

  return {
    // ---------------------------------------------------------------- Query Builder
    'qb-xql': { imgs: 'd4b154 7497ed c4c1aa', t: 'Query Builder: de las tarjetas al editor XQL', steps: [QB,
      see('A la izquierda, formularios listos. A la derecha, las opciones para escribir tú la consulta.', '.cx-qcards'),
      press('Aprieta la tarjeta XQL. Se abre el editor vacío.', 'screen:xql', 'xnew'),
      ['Escribe en el editor: dataset = xdr_data', 'type:dataset = xdr_data', ['#cxXql']], run('Aprieta Run. Abajo aparecen los resultados.')], fin: 'Formulario si no quieres escribir código; XQL si necesitas algo que el formulario no ofrece.' },
    nueva: { imgs: 'a40f3f 5dab54', t: 'Empieza una consulta desde cero', steps: [nav('queries', 'Query Center'), press('Aprieta New XQL Query. Se abre el editor vacío.', 'screen:xql', 'xnew'),
      ['Escribe en el editor: dataset = xdr_data', 'type:dataset = xdr_data', ['#cxXql']], run('Aprieta Run. Abajo aparecen los resultados.')], fin: 'Toda consulta empieza diciendo de qué dataset salen los datos.' },
    'qb-legacy': { imgs: '519f06', t: 'Query Builder: el modo antiguo', steps: [...legacy, see('Mira Network: dice deprecated. Va a desaparecer y lo reemplaza Network Connections.', '[data-cx="qopenf|network"]')], fin: 'En Legacy mode eliges por tipo de dato: procesos, archivos, red, registro.' },
    'qb-basic': { imgs: 'e69a14 c52a63', t: 'Query Builder: la plantilla básica', steps: [...basic,
      type('Busca la IP del atacante.', 'f.vals.IP ADDRESS', '185.220.101.47'),
      see('El signo = se puede cambiar por != para buscar todo lo distinto. Empty values acepta campos vacíos. Arriba, Run on dice dónde se busca: por defecto, solo en xdr_data.', '.cx-field'), run()], fin: 'Con una IP ya sabes qué equipos hablaron con el atacante. No hace falta llenar todos los campos.' },
    'qb-helper': { imgs: 'c4b464', t: 'Query builder helper: subredes y comodines', steps: [...basic, press('Aprieta Query builder helper. Se abre la ayuda con ejemplos.', 'fhelp', 'fhelp'), press('Lee los ejemplos y aprieta Entendido.', 'closed', '.cx-end .primary'),
      type('Prueba con una subred completa.', 'f.vals.IP ADDRESS', '10.10.20.0/24'), run()], fin: 'El asterisco es comodín, la barra vertical significa uno u otro, y con /24 buscas una subred completa.' },
    'qb-continue': { imgs: '0b79a4', t: 'Continue in XQL: del formulario a la consulta', steps: [...basic, type('Llena un solo campo.', 'f.vals.HOST NAME', 'WS-FIN-07'),
      press('Aprieta Continue in XQL. Tu formulario se convierte en una consulta.', 'continue', 'fxql'),
      see('Esto es lo que se escribió solo. XDM_ALIAS.hostname es el campo que llenaste, y fields elige las columnas.', '.cx-code-box'),
      ['Abajo está XQL Helper. Escribe en su buscador: replace', 'hq:replace', ['#cxHq']],
      see('Aparece la tarjeta de replace: dice para qué sirve y trae un ejemplo. Si la aprietas, el ejemplo se agrega a tu consulta.', '.cx-help'), run('Ahora aprieta Run. Verás lo mismo que si lo hubieras buscado desde el formulario.')], fin: 'Armas con formulario y miras cómo queda escrito: es la forma más fácil de aprender XQL.' },
    'qb-endpoint': { imgs: '2297a8', t: 'Query Builder: plantilla Endpoint', steps: [QB, press('Aprieta la tarjeta Endpoint. Aparecen cuatro campos.', 'qform:endpoint', 'qopenf|endpoint'), type('Llena solo el nombre del programa.', 'f.vals.FILE\\PROCESS NAME', 'powershell.exe'), run()], fin: 'Pide equipo, IP, nombre y hash del archivo, pero basta con llenar lo que sepas.' },
    'qb-acciones': { imgs: 'ae6676', t: 'Acciones de archivo: marca solo lo que te interesa', steps: [...legacy, press('Aprieta File. Arriba aparecen sus acciones: crear, leer, renombrar, borrar y escribir.', 'qform:file', 'qopenf|file'),
      press('Todas vienen marcadas. Aprieta All: se quitan todas de una vez.', 'act:All', 'fact|All'), press('Marca solo create.', 'act:create', 'fact|create'), run(),
      see('Quedan solo los archivos creados. Mira la columna ACTION_FILE_NAME: ahí está ls.dmp, la copia de las claves.', '.cx-scroll'),
      ['Ahora compara con el registro. Aprieta Query Builder.', 'screen:builder', [cx('go|builder')]], press('Aprieta Registry.', 'qform:registry', 'qopenf|registry'),
      see('Las acciones cambian: aquí son crear, borrar o renombrar claves y valores. Cada tipo de dato tiene las suyas.', '.cx-acts')], fin: 'Proceso: ejecutar o inyectar. Archivo: crear, leer, renombrar, borrar, escribir. Registro: claves y valores. Red: entrante, saliente o fallida. Menos acciones marcadas, menos ruido.' },
    'qb-proceso': { imgs: '4943c6', t: 'Buscar un proceso en Legacy mode', steps: [...legacy, press('Aprieta Process.', 'qform:process', 'qopenf|process'), see('Execution: un programa se ejecutó. Injection: un proceso metió código dentro de otro.', '.cx-acts'), type('Busca un programa por su nombre.', 'f.vals.NAME', 'rundll32.exe'), run()], fin: 'Cada campo que llenas reduce los resultados: nombre, hash, usuario o firma.' },
    'qb-host': { imgs: 'e34770', t: 'Sumar condiciones del equipo', steps: [...legacy, press('Aprieta Process.', 'qform:process', 'qopenf|process'), press('Aprieta + HOST. Aparece otra parte del formulario: nombre, IP y sistema del equipo.', 'add:host', 'fadd|host'), type('Pide un solo equipo.', 'f.vals.HOST_NAME', 'WS-FIN-07'), run()], fin: 'El proceso dice qué pasó; HOST limita en qué equipo.' },
    'qb-all': { imgs: '09ac7b 7d1c90', t: 'All Actions: buscar en todo a la vez', steps: [...legacy, press('Aprieta All Actions. Busca en archivos, red, registro y procesos al mismo tiempo.', 'qform:all', 'qopenf|all'), press('Aprieta + PROCESS para decir quién lo hizo.', 'add:proc', 'fadd|proc'), type('Busca todo lo que hizo este programa.', 'f.vals.PROCESS_NAME', 'rundll32.exe'), run(),
      see('En EVENT_TYPE verás tipos distintos mezclados: red, registro, archivos y procesos.', '.cx-scroll')], fin: 'Sirve cuando todavía no sabes si la pista está en un archivo, en la red o en el registro.' },

    // ---------------------------------------------------------------- editor XQL
    'xql-helper': { imgs: '06205d', t: 'XQL Helper: comandos con ejemplos', steps: [QB, press('Aprieta la tarjeta XQL.', 'screen:xql', 'xnew'), ['Escribe en el editor: dataset = xdr_data', 'type:dataset = xdr_data', ['#cxXql']],
      press('Aprieta la pestaña XQL Helper. Aparece la lista de comandos.', 'xtab:XQL Helper', 'xtab|XQL Helper'), press('Aprieta filter. El ejemplo se agrega a tu consulta.', 'stage', 'stage|2'), run()], fin: 'No tienes que memorizar cómo se escribe cada comando: aquí está el ejemplo.' },
    schema: { imgs: '05bd44 611043 cf1a53 83456c eee748', t: 'Schema: el índice de campos', steps: [QB, press('Aprieta la tarjeta XQL.', 'screen:xql', 'xnew'), press('Aprieta la pestaña Schema.', 'xtab:Schema', 'xtab|Schema'),
      press('Abre xdr_data y luego aprieta agent_hostname. El nombre del campo se escribe solo en el editor.', 'field', '[data-ds="xdr_data"] summary', '[data-ds="xdr_data"] [data-cx="field|agent_hostname"]')], fin: 'Cuando no sepas cómo se llama un campo, búscalo en Schema. La consola real muestra además su tipo y si guarda una lista.' },
    guardar: { imgs: '0379a8 d1c2d3 32b407 fb1515 925ac3', t: 'Guardar una consulta', steps: [...open0, see('Estos son los botones: el reloj programa, Save as guarda y Run ejecuta ahora.', '.cx-ed .cx-end'), press('Aprieta Save as. Se abren los destinos: BIOC, correlación, biblioteca de consultas y widget.', 'saveas', 'saveas'),
      press('Elige Query to Library. Se abre una ventana para el nombre.', 'ask:lib', 'tolib'), press('Deja el nombre o cámbialo, y aprieta Save.', 'tolib', 'do-lib'), press('Aprieta la pestaña Query Library. Tu consulta ya está en la lista.', 'xtab:Query Library', 'xtab|Query Library')], fin: 'La misma consulta puede terminar como regla, como widget o en la biblioteca. Ese nombre exacto es el que usas para llamarla después.' },
    renombrar: { imgs: '8d48aa', t: 'Ponle un nombre que se entienda', steps: [nav('queries', 'Query Center'), press('En la primera fila, aprieta ⋮ y después Rename.', 'ask:name', 'menu|queries|0', 'qname|0'), press('Escribe un nombre y aprieta Save. Cambia en la tabla.', 'renamed', 'do-name')], fin: 'Cortex les pone un número. Si la vas a reutilizar, cámbialo por un nombre que diga algo.' },
    columnas: { imgs: 'f6ddc5 b9becd', t: 'Elige qué columnas ver', steps: [nav('queries', 'Query Center'), press('Aprieta ⋮ arriba a la derecha. Se abre la configuración de la tabla.', 'ask:layout', 'layout|queries'), press('Marca Created By, que no se estaba viendo.', 'col:by', 'input[value="by"]'), press('Aprieta Apply. La columna aparece en la tabla.', 'layout', 'do-layout|queries')], fin: 'Las columnas que faltan no se perdieron: solo estaban escondidas.' },
    tiempo: { imgs: '523793', t: 'Elige el período de la búsqueda', steps: [...open0, ['Abre Time frame y elige Oct 14th 08:00 - 12:00.', 'time', ['[data-cx-change="time"]']], run('Aprieta Run. Ahora solo salen los eventos de esas horas.')], fin: 'Un período corto responde más rápido. Si no encuentras algo, revisa primero el período.' },
    vistas: { imgs: 'e2b74b edec4a 72d6d8 3e2393 5b4dcf 5c7ae5', t: 'Tres formas de ver los resultados', steps: [...open0, see('Estás en Table: una columna por cada dato.', '.cx-scroll'), press('Aprieta Graph. Los mismos datos, dibujados.', 'xview:Graph', 'xview|Graph'), press('Aprieta Advanced. Cada fila aparece completa, con el nombre de cada dato.', 'xview:Advanced', 'xview|Advanced'), press('Vuelve a Table.', 'xview:Table', 'xview|Table')], fin: 'Table para comparar, Graph para ver de un vistazo y Advanced para copiar una fila completa y que se entienda.' },

    // ---------------------------------------------------------------- issues y casos
    'abrir-issue': { imgs: '242623', t: 'Abre un issue y mira su detalle', steps: [nav('issues', 'Issues'), press('Aprieta el nombre del primer issue. Se abre su detalle en un panel a la derecha; la tabla sigue a la izquierda.', 'issue', 'issue|1001', '#cxMain [data-cx^="issue|"]'),
      see('El panel tiene Overview, War Room y Work Plan. En Overview: Description, Assignee/Status/Action, MITRE ATT&CK, Affected Assets, Linked Cases y Evidence (la cadena de procesos).', '#cxIPanel'),
      press('En Linked Cases aprieta el caso: saltas al caso que lo contiene.', 'case', '#cxIPanel [data-cx="case|214"]')], fin: 'Un clic en el issue muestra el detalle sin salir de la lista; desde Linked Cases llegas al caso.' },
    'estado-issue': { imgs: '521bfa', t: 'Cambia el estado de un issue', steps: [nav('issues', 'Issues'), press('En la fila de PowerShell haz clic derecho (o aprieta ⋮), después Change Status y elige In Progress. New sale en gris porque es el estado actual.', 'istatus:In Progress', 'menu|issue|1001', 'sub|status', 'istatus|1001|In Progress')], fin: 'Los tres estados son New, In Progress y Resolved.' },
    'cgo-filtro': { imgs: 'a3a057:1', t: 'Filtra los issues por su CGO', steps: [nav('issues', 'Issues'),
      see('La columna CGO Name dice qué proceso originó cada cadena. Los issues de WS-FIN-07 comparten el mismo CGO: WINWORD.EXE.', 'td[data-k="cgo"]'),
      press('En "Memory dumping with comsvcs.dll" haz clic derecho sobre la celda CGO Name (o ⋮) y elige Show rows with \'WINWORD.EXE\'. Se agrega el filtro CGO Name = WINWORD.EXE.', 'ishow:=', 'menu|issue|1005', 'ishow|1005|cgo|=')],
      fin: 'Filtrar por CGO junta todos los issues de un mismo ataque, aunque los haya detectado otro motor.' },
    'cgo-nube': { imgs: '2a87af:2', t: 'Tarjeta de causalidad de la nube', steps: [nav('issues', 'Issues'),
      press('En "Unusual IAM role assumption by identity" usa ⋮ → Investigate Causality Chain → Open Card in same tab.', 'card:1016', 'menu|issue|1016', 'sub|causal', 'card|1016'),
      see('En la nube no hay procesos. Arriba: AMAZON | AWS | cuenta y View Raw Log. A la izquierda, Information Overview: identidad, Caller IP, ASN, geolocalización, User Agent. Al centro: IP → identidad (▲ issue) → recurso.', '.cx-cside'),
      press('Abajo abre la pestaña All Events: los 36 eventos de CloudTrail de esa identidad.', 'ctab:All Events', 'ctab|All Events')],
      fin: 'La tarjeta de nube responde quién (identidad), desde dónde (IP) y sobre qué recurso actuó. Open Timeline no existe para estos issues.' },
    'debug-issue': { imgs: '1cf70a:1', t: 'Debug issue: el issue en JSON', steps: [nav('issues', 'Issues'),
      ['Mantén Alt y haz clic derecho sobre la fila "Suspicious PowerShell Command Line". Al final del menú aparece Debug issue: elígelo.', 'debug', ['tr[data-row="issue|1001"]', '[data-cx="idebug|1001"]']],
      press('Cambia a Tree View: los mismos campos, en árbol.', 'dbgv', 'dbgv|Tree View')],
      fin: 'Debug issue muestra todos los campos del issue (Json View o Tree View) y permite copiarlos. Solo aparece con Alt + clic derecho.' },
    'auto-caso': { imgs: 'c429fb:3', t: 'Automation en el Overview del caso', steps: case214('Overview', 'La tarjeta Automation dice cuántos playbooks terminaron en los issues del caso, cuáles esperan y cuál se recomienda. View in Issues & Insights tab lleva a la lista.'),
      fin: 'Automation resume los playbooks del caso: los completos, los que esperan a una persona y los recomendados.' },
    'tags-issue': { imgs: '2926db:1', t: 'Tags y columnas de la tabla de Issues', steps: [nav('issues', 'Issues'),
      see('La columna Tags muestra de dónde vino cada issue: DS = data source (PANW/XDR Agent, PANW/NGFW, Okta, AWS CloudTrail…). Junto a ella: Issue Domain, Category, Detection Method y CGO Name. Es la misma idea que los Tags de Cases.', 'td .cx-tag')],
      fin: 'Las mismas etiquetas sirven para filtrar issues y casos: así encuentras todo lo que vino de una fuente.' },
    pivote: { imgs: '516cbd', t: 'Salta del issue a otra vista', steps: [nav('issues', 'Issues'), press('Aprieta ⋮, después Pivots to views y View Case.', 'case:214', 'menu|issue|1001', 'sub|pivot', '#cxMenu [data-cx="case|214"]')], fin: 'Pivot es saltar a otra vista con el mismo issue, sin tener que buscarlo de nuevo.' },
    activos: { imgs: 'cb6182 12cc94 4ebfff', t: 'Artefactos y activos del caso', steps: case214('Key Assets & Artifacts', 'A la izquierda, los artefactos: lo que participó en el ataque. A la derecha, los activos: lo que fue afectado.'), fin: 'Artefacto: la huella del ataque (archivo, hash, IP). Activo: lo que proteges (equipo, usuario).' },
    insights: { imgs: '5071a6 a5f2e4', t: 'Issues & Insights del caso', steps: case214('Issues & Insights', 'Son los issues de este caso. Atiende primero los más graves; con ⋮ tienes las mismas acciones que en la tabla general.'), fin: 'Los insights son los de menor gravedad: no piden acción, pero dan contexto.' },
    cronologia: { imgs: '2cc6b4 ac965f', t: 'Por qué se juntaron estos issues', steps: case214('Timeline', 'Lee cada línea: dice por qué ese issue entró al caso.'), fin: 'Cortex agrupa por la misma cadena de procesos, el mismo equipo, usuario, hash o dominio.' },
    ejecuciones: { imgs: 'd2fc55 ed564a', t: 'Executions: las cadenas del caso', steps: case214('Executions', '', press('Cada equipo tiene su cadena. Aprieta Open Causality View en el primero.', 'card', '#cxMain [data-cx^="card|"]'), press('Aprieta el proceso marcado CGO.', 'node:word', 'node|word')), fin: 'Executions junta las cadenas por equipo; al abrir una, ves quién empezó.' },
    asignar: { imgs: '1c9bd0', t: 'Asígnate un caso', steps: [nav('cases', 'Cases'), press('Elige el caso 214.', 'case:214', 'case|214'), press('Aprieta Assign to me. Unassigned cambia por tu nombre.', 'assign', 'assign')], fin: 'Un caso sin responsable no lo trabaja nadie: asignarlo es el primer paso.' },
    'estado-caso': { imgs: '0d6e8b:2 b911f4:3', t: 'Cambia el estado y cierra un caso', steps: [nav('cases', 'Cases'), press('Elige el caso 218, el de la prueba EICAR.', 'case:218', 'case|218'),
      press('Abre el menú ⋮ del caso (arriba a la derecha), entra a Change Status y elige Resolved. Ahí también están Change Severity, Create Exclusion, Manage Score y Merge Cases.', 'ask:resolve', 'menu|case|218', 'sub|cst', 'cst|218|Resolved'),
      ['En * Mark This Case As elige Resolved - Security Testing: EICAR es un archivo de prueba. Hasta elegir, los botones están apagados.', 'set:res=Security Testing', ['#cxRes']],
      press('Aprieta Resolve. El caso queda "Resolved - Security Testing". Resolve & Create Exclusions además evitaría que estos issues vuelvan a aparecer.', 'resolved', 'do-resolve|218')],
      fin: 'Para cerrar un caso siempre hay que decir el motivo (Mark This Case As): True Positive, False Positive, Known Issue, Duplicate Case, Security Testing u Other. Los estados son New, In Progress y Resolved.' },
    'tags-caso': { imgs: '172135:1', t: 'Filtra casos por sus Tags', steps: [nav('cases', 'Cases'),
      see('Esta es la vista de tabla de Cases. La columna TAGS muestra etiquetas con sigla: DS = data source, EG = endpoint group, ET = etiqueta puesta a mano.', 'td.cx-tags'),
      press('En el caso 214 pulsa +3 More para ver todas sus etiquetas.', 'ctmore', 'ctmore|214'),
      press('Haz clic en la etiqueta EG Finanzas: se agrega el filtro Tags = EG | Finanzas y quedan solo esos casos.', 'ctag', 'ctag|214|2')],
      fin: 'Las etiquetas sirven para filtrar y agrupar casos. El filtro queda arriba, junto a Status != Resolved; con la × lo quitas.' },
    'score-caso': { imgs: '4fc366:1 a2ec2c:2', t: 'Revisa y ajusta el puntaje de un caso', steps: [nav('cases', 'Cases'),
      press('Abre Manage Case Score del caso 214: haz clic en su puntaje 92 (o clic derecho sobre la fila → Manage Case Score).', 'ask:score', 'mscore|214'),
      see('SmartScore puso 92. Las flechas rojas ↑ son razones que suben el puntaje (malware, alertas raras, varias fuentes); las azules ↓ lo bajan. Debajo, los insights de prevalencia.', '#cxDlg .cx-why'),
      ['Elige Set score manually, escribe 95 y aprieta Apply.', 'score', ['#cxDlg input[value="manual"]', '[data-cx="do-score|214"]']]],
      fin: 'El puntaje sale de una regla (rule-based), de SmartScore o se pone a mano. Si lo pones a mano, SmartScore deja de cambiarlo.' },
    'merge-caso': { imgs: '93c517:2', t: 'Junta dos casos (Merge Cases)', steps: [nav('cases', 'Cases'), press('Elige el caso 218.', 'case:218', 'case|218'),
      press('Abre el menú ⋮ del caso y elige Merge Cases.', 'ask:merge', 'menu|case|218', 'cmerge|218'),
      press('Elige el caso destino y aprieta Merge. Los issues pasan a ese caso y 218 queda Resolved - Duplicate Case.', 'merged', 'do-merge|218')],
      fin: 'Merge Cases sirve cuando dos casos son el mismo ataque: los issues quedan juntos en uno y el otro se cierra como duplicado.' },
    'war-nota': { imgs: '2be14b:3 b3fd92:4', t: 'Marca notas y revisa entradas de la War Room', steps: [...case214('Case War Room'),
      press('En la respuesta de DBot al comando !file abre Actions y elige Mark as note. La entrada queda destacada.', 'wnote', '[data-cx="menu|went|3"]', 'wnote|3'),
      press('Abre de nuevo Actions en esa entrada y elige View artifact in new tab: ves la salida completa.', 'wview', '[data-cx="menu|went|3"]', 'wview|3'),
      ['Escribe Trojan en Search...: se resaltan las coincidencias.', 'wsearch', ['#cxWvS']]],
      fin: 'Mark as note destaca lo importante del caso. View artifact in new tab abre la salida completa de un comando, con buscador.' },
    arroba: { imgs: '91f8cd', t: 'Llama a tu equipo con @', steps: case214('Case War Room', '', press('Aprieta el ejemplo que empieza con @.', 'fill:@', 'fill|@equipo revisen este caso'), press('Aprieta Enviar. El mensaje queda escrito en el caso.', 'war', 'war-send')), fin: 'Regla fácil: ! para comandos, / para acciones del sistema y @ para personas.' },

    // ---------------------------------------------------------------- equipos
    desaislar: { imgs: '6e1151', t: 'Quita el aislamiento desde Endpoint Isolation', steps: [nav('endpoints', 'All Endpoints'), press('Primero hay que aislarlo. En WS-FIN-07 aprieta ⋮, Security Operations, Isolate Endpoint.', 'ask:isolate', 'menu|ep|WS-FIN-07', 'sub|secops', 'isolate|WS-FIN-07'), press('Aprieta Isolate. Aparece la marca Isolated.', 'isolated:WS-FIN-07', 'do-isolate|WS-FIN-07'),
      nav('actions', 'Action Center'), press('En el panel ACTION CENTER, abre Currently Applied Actions: lo que sigue aplicado ahora.', 'acopen', 'acopen'), press('Elige Endpoint Isolation: la lista de equipos aislados.', 'aview:Endpoint Isolation', 'aview|Endpoint Isolation'),
      press('Clic derecho sobre WS-FIN-07 (o ⋮), Cancel Endpoint Isolation. Sale de la lista.', 'unisolated', 'menu|eiso|WS-FIN-07', 'unisolate|WS-FIN-07')], fin: 'También se quita desde All Endpoints (Security Operations) o en el propio equipo, con Cytool. Edit Isolation Comment deja escrito por qué se aisló.' },
    acciones: { imgs: 'ac5906 3dc53d', t: 'Action Center: revisa cómo terminó cada acción', steps: [nav('endpoints', 'All Endpoints'), press('Lanza una acción: en WS-FIN-07 aprieta ⋮, Security Operations, Initiate Malware Scan.', 'act:Malware Scan', 'menu|ep|WS-FIN-07', 'sub|secops', 'act|Malware Scan|WS-FIN-07'), nav('actions', 'Action Center'),
      see('Mira STATUS: ✓ verde terminó bien, ✓ gris sigue en curso (In Progress), ✕ rojo falló (Failed) y Expired nunca llegó. Tu escaneo pasa de In Progress a Completed en unos segundos.', '.cx-acmain .cx-scroll'),
      press('A la izquierda, abre Currently Applied Actions: lo que sigue aplicado ahora (aislamientos, listas, cuarentena).', 'acopen', 'acopen')], fin: 'Mandar la acción no significa que se cumplió: revísala siempre aquí.' },
    'acciones-detalle': { imgs: 'db8d16', t: 'Baja lo que trajo una acción', steps: [nav('actions', 'Action Center'), press('En Retrieve Issue Data (ID 12) aprieta ⋮ (o clic derecho), Additional data.', 'adet:12', 'menu|act|12', 'adet|12'),
      see('Arriba: Action, Creation Time, Status y Action Parameters. Abajo, la tabla Actions: un renglón por equipo.', '.cx-kv'), press('En WS-HR-03 aprieta ⋮ (o clic derecho), Download files.', 'download', 'menu|adep|12', 'adl|12')],
      fin: 'Download files solo se habilita cuando la acción terminó bien (Completed Successfully). Así bajas lo que trajeron Retrieve Endpoint Files o Retrieve Issue Data.' },
    equipos: { imgs: 'c7cb0d', t: 'Los equipos con agente', steps: [nav('endpoints', 'All Endpoints'), see('Mira las columnas: ENDPOINT TYPE (también hay un Kubernetes Node), ENDPOINT STATUS, OPERATING SYSTEM con su versión y AGENT VERSION. La etiqueta PRO marca la licencia Pro del agente.', '.cx-scroll')], fin: 'Conectado no es lo mismo que protegido: Endpoint Status dice si habla con Cortex; Operational Status, si de verdad protege.' },
    'datos-equipo': { imgs: '04d990', t: 'Endpoint Data: mirar sin tocar', steps: [nav('endpoints', 'All Endpoints'), press('Clic derecho sobre WS-FIN-07 (o ⋮ al final de la fila), Endpoint Data, Open Asset View.', 'edata:asset', 'menu|ep|WS-FIN-07', 'sub|edata', 'easset|WS-FIN-07'),
      see('Es la ficha del activo: tipo, estado, sistema, IP, usuario, grupo y política. Nada de esto cambia el equipo.', '.cx-kv'),
      press('Cierra la ficha. Abre otra vez el menú: Endpoint Data, View Endpoint Logs. Se abre una consulta con los registros de WS-FIN-07.', 'edata:logs', 'cancel', 'menu|ep|WS-FIN-07', 'sub|edata', 'elogs|WS-FIN-07')],
      fin: 'Endpoint Data son seis vistas de solo lectura: activo, riesgo, casos, política, acciones y registros. Para actuar está Security Operations.' },
    'control-equipo': { imgs: '0c26ac', t: 'Endpoint Control: administra el agente', steps: [nav('endpoints', 'All Endpoints'), press('Clic derecho sobre WS-FIN-07 (o ⋮), Endpoint Control, Change Endpoint Alias.', 'ask:alias', 'menu|ep|WS-FIN-07', 'sub|control', 'ealias|WS-FIN-07'),
      type('Ponle un alias fácil de recordar.', 'ealias', 'Notebook de Finanzas'), press('Aprieta Save. Aparece la columna ENDPOINT ALIAS con tu alias.', 'alias', 'do-ealias|WS-FIN-07')],
      fin: 'Endpoint Control administra el agente: heartbeat, actualizarlo, proxy, desinstalarlo o borrarlo de la consola. No responde a un ataque: eso es Security Operations.' },
    'iconos-endpoints': { imgs: '705597', t: 'Los iconos de All Endpoints', steps: [nav('endpoints', 'All Endpoints'), press('Arriba a la derecha, aprieta ⋮: es el Column manager.', 'ask:ecols', 'ecols'), pick('Enciende IPv6 Address. La columna aparece al instante.', 'ecolv.ipv6', true),
      press('Cierra y aprieta la hoja con flecha (Export to file): baja la tabla como CSV.', 'export', 'cancel', 'eexport'), press('Aprieta las flechas en círculo (Refresh): vuelve a leer la tabla.', 'refresh', 'erefresh'), press('Aprieta la llave: Tokens and Passwords.', 'ask:tokens', 'etokens')],
      fin: 'Llave: tokens y contraseñas. Hoja con flecha: exportar. Flechas en círculo: actualizar. Tres puntos: elegir columnas.' },
    'filtros-endpoints': { imgs: '851608', t: 'Filtros, orden y selección de equipos', steps: [nav('endpoints', 'All Endpoints'),
      see('Arriba está el filtro Endpoint Status = Connected, Disconnected: por eso faltan equipos (Found 9 out of 11). El embudo negro en ENDPOINT STATUS avisa que ahí hay un filtro.', '.cx-fbar'),
      press('Aprieta el embudo ⏷ de ENDPOINT STATUS para modificar la condición.', 'ask:efunnel', 'efunnel|status'), pick('Marca Lost.', 'efv.2', true), press('Aprieta Apply. Aparece WS-VENTAS-11, que estaba perdido.', 'efilter', 'do-efunnel|status'),
      press('Aprieta las flechas de ENDPOINT NAME: ordena por nombre.', 'esort', 'esort|name'), press('Marca la casilla de WS-FIN-07.', 'esel:WS-FIN-07', 'esel|WS-FIN-07'), press('Marca también WS-HR-03: arriba dice 2 Selected.', 'esel:2', 'esel|WS-HR-03'),
      press('Aprieta Revert: vuelve el filtro guardado y se va otra vez el Lost.', 'erevert', 'erevert')], fin: 'Si te faltan equipos en la lista, mira primero los filtros de arriba y los embudos negros.' },
    'atajos-equipo': { imgs: 'd719e7 f86146', t: 'Atajos al pasar el mouse por un equipo', steps: [nav('endpoints', 'All Endpoints'),
      press('Pasa el mouse por la fila de WS-FIN-07: al final aparecen iconos. Aprieta el primero (⊘), Isolate Endpoint.', 'ask:isolate', 'qiso|WS-FIN-07'), press('Confirma con Isolate.', 'isolated:WS-FIN-07', 'do-isolate|WS-FIN-07'),
      press('Vuelve a pasar el mouse por WS-FIN-07 y aprieta el segundo icono (▭), Initiate Live Terminal.', 'screen:terminal', 'qterm|WS-FIN-07')],
      fin: 'Los iconos de la fila son atajos: aislar, Live Terminal, ver el activo y ver sus issues, sin abrir menús.' },
    'hosts-caso': { imgs: 'fdd34e', t: 'Actúa sobre un equipo desde el caso', steps: case214('Key Assets & Artifacts', '', press('En Hosts, aprieta ⋮ de WS-FIN-07, Security Operations, Isolate Endpoint.', 'ask:isolate', 'menu|chost|WS-FIN-07', 'sub|csec', 'isolate|WS-FIN-07'), press('Confirma con Isolate.', 'isolated:WS-FIN-07', 'do-isolate|WS-FIN-07'),
      press('Abre otra vez ⋮, Open View, Open Asset View: solo mira.', 'edata:asset', 'menu|chost|WS-FIN-07', 'sub|cview2', 'easset|WS-FIN-07')), fin: 'Desde el caso hay dos ramas: Security Operations actúa sobre el equipo; Open View solo abre información.' },
    ejecutarjob: { imgs: '7557fb 2db2f0 1932c8 9cea72 7e0aa9', t: 'La página de Jobs', steps: [nav('jobs', 'Jobs'), see('Cada fila es una tarea programada: qué la activa, cuándo y qué playbook ejecuta.', '.cx-scroll'), press('Aprieta Run now. El número de ejecuciones sube.', 'run-job', 'run-job|0')], fin: 'Un Job ejecuta un playbook sin esperar un issue. La consola real también deja pausarlo, desactivarlo o editarlo.' },
    tablero: { imgs: '2014ae', t: 'El tablero', steps: [press('Aprieta Dashboard.', 'screen:dashboard', 'go|dashboard'), press('Aprieta Agentes conectados. Saltas a la lista que hay detrás de ese número.', 'screen:endpoints', '.cx-tile[data-cx="go|endpoints"]')], fin: 'Cada número del tablero es una puerta a la lista completa.' },

    // ---------------------------------------------------------------- políticas y perfiles
    'politica-nueva': { imgs: '69437a d33bd1 9c830e 1180af', t: 'Crea una regla de política completa', steps: [nav('policy', 'Prevention Policy Rules'), press('Aprieta Add Policy. Paso 1: nombre, plataforma y un perfil de cada tipo.', 'ask:policy', 'pol-new'), press('Déjalo así y aprieta Next. Paso 2: a qué equipos.', 'pol-2', 'pol-2'), press('Elige un grupo y aprieta Next. Paso 3: el resumen.', 'pol-3', 'pol-3'),
      press('Aprieta Done. La regla aparece en la lista, pero todavía no está guardada.', 'pol-done', 'pol-done'), press('Este paso se olvida mucho: arriba dice Unsaved policy changes. Aprieta Save.', 'pol-saved', 'pol-save')], fin: 'Done no guarda. Si cierras sin apretar Save, pierdes la regla.' },
    'perfil-malware': profile('bcac74 2f6d84 20f749 a3221d', 'Malware', '0_Action Mode', 'Report', 'Debajo sale el aviso de riesgo.', 'Con Report el ataque siguió: solo avisó. Con Block se habría detenido. Esa diferencia es clásica de examen.'),
    'perfil-cuarentena': profile('f0e04b', 'Malware', '0_Quarantine Malicious Executables', 'Enabled', 'Ahora, además de bloquear, mueve el archivo a otro lugar.', 'Bloquear impide que corra; la cuarentena además lo mueve. De fábrica la cuarentena viene apagada.'),
    'perfil-wildfire': profile('ed3ce9', 'Malware', '0_Action when file is unknown to WildFire', 'Run Local Analysis', 'Es también el valor de fábrica.', 'Si WildFire no conoce el archivo, el agente lo examina solo. Si lo cambias a Allow, un archivo nuevo queda sin revisar.'),
    'perfil-ransomware': profile('d10309', 'Malware', '2_Protection Mode', 'Aggressive', 'Debajo sale la advertencia.', 'Aggressive pone más archivos señuelo, pero puede molestar a algunos programas. De fábrica viene en Normal.'),
    'perfil-mineros': profile('ca04b7', 'Malware', '3_Action Mode', 'Report', 'Debajo sale el aviso amarillo.', 'En Report avisa, pero no frena.'),
    'escaneo-usuario': profile('8df0a8', 'Malware', '4_End-User Initiated Local Scan', 'Disabled', 'Así la persona ya no puede escanear por su cuenta.', 'De fábrica el usuario sí puede escanear.'),
    'escaneo-periodico': profile('47d26a 24e15d', 'Malware', '4_Periodic Scan', 'Enabled', 'En la consola real, además eliges semana o mes, día y hora.', 'El escaneo periódico viene apagado de fábrica.'),
    'escaneo-usb': profile('214139', 'Malware', '4_Scan Removable Media Drives', 'Enabled', 'Ahora también se revisan los USB.', 'De fábrica los USB no se escanean.'),
    'exploit-navegador': profile('0aa5ec 66db89 9e4744 8f5233', 'Exploit', '0_Action Mode', 'Report', 'Sale el aviso de riesgo: es más débil que Block.', 'Block detiene y avisa, Report solo avisa y Disabled no hace nada. Con un punto rojo pendiente no se puede guardar.'),
    'exploit-logico': profile('a08302', 'Exploit', '1_Action Mode', 'Block', 'Es el valor de fábrica.', 'Exploits lógicos: abusan de algo normal del sistema, como cargar una DLL.'),
    'exploit-conocidos': profile('4ab0e9 84571c', 'Exploit', '2_Action Mode', 'Block', 'Es el valor de fábrica.', 'La lista de programas (Word, Excel, CMD) viene fija: no la eliges tú.'),
    'exploit-sistema': profile('042ce1', 'Exploit', '3_Action Mode', 'Block', 'Es el valor de fábrica.', 'Evita que un atacante consiga más permisos de los que tiene.'),
    'exploit-propios': profile('6d2d9d', 'Exploit', '4_Action Mode', 'Block', 'Esta sección viene apagada.', 'Son dos pasos: ponerla en Block y, en la consola real, anotar los nombres de tus programas.'),
    'restriccion-carpetas': profile('f5df2c a26672 56df40 52b37a', 'Restrictions', '0_Action Mode', 'Block', 'De fábrica viene en Disabled.', 'Restrictions limita desde dónde se ejecuta, sin mirar si el archivo es malo. Todo viene apagado: lo enciendes tú.'),
    'restriccion-usb': profile('1d06e4', 'Restrictions', '2_Action Mode', 'Block', 'Así nada se ejecuta desde un USB.', 'En red, USB y discos no hay lista de bloqueo: se bloquea todo, menos lo permitido.'),
    'agente-pro': profile('055d49', 'Agent Settings', '1_XDR Pro Endpoints Capabilities', 'Enabled', 'Es el interruptor de las funciones Pro.', 'Viene apagado. Sin esto no hay recolección mejorada ni búsqueda de vulnerabilidades.'),
    'agente-proteccion': profile('e36db9', 'Agent Settings', '0_XDR Agent Tampering Protection', 'Enabled', 'Es también el valor de fábrica.', 'Protege al propio agente para que nadie lo apague. Viene encendido.'),

    // ---------------------------------------------------------------- reglas de correlación
    'corr-general': corr('b37317 e65528 2c997c', 'Crea una regla de correlación', [press('Parte 2: aprieta Test. Dice cuántas veces habría saltado hoy.', 'ctest', 'ctest'), pick('Elige cada cuánto se repite: Every 30 minutes.', 'c.when', 'Every 30 minutes')], 'Cuatro partes: general, búsqueda XQL, supresión y acción.'),
    'corr-frecuencia': corr('eedb0b', 'Cada cuánto se ejecuta la regla', [pick('En Time Schedule elige Hourly.', 'c.when', 'Hourly')], 'Más seguido detecta antes, pero también consume más.'),
    'corr-supresion': corr('688578', 'Suprimir avisos repetidos', [pick('Parte 3: marca Enable issue suppression. Aparecen la duración y el campo.', 'c.sup', 'true'), pick('En Fields elige actor_effective_username, el usuario.', 'c.supF', 'actor_effective_username')], 'Recibes un solo aviso por usuario en esa hora, aunque se repita cien veces.'),
    'corr-accion': corr('c68d99', 'Las cuatro acciones de una regla', [pick('Parte 4: abre Action y elige Save data to dataset.', 'c.act', 'Save data to dataset')], 'Las cuatro: generar un issue, guardar en un dataset, agregar a un lookup o sacar de él. Para probar una regla nueva, conviene guardar en un dataset.'),
    'corr-gravedad': corr('b6f6cb', 'Qué issue genera la regla', [pick('Parte 4: con Generate issue aparece la gravedad. Elige High.', 'c.sev', 'High'), pick('Elige la categoría Credential Access.', 'c.cat', 'Credential Access')], 'Con Generate issue defines la gravedad y la categoría que tendrá el aviso.'),
    'corr-import': { imgs: 'f47234', t: 'Importa reglas de correlación', steps: [nav('rules', 'Detection Rules'), press('Aprieta la pestaña Correlation.', 'rtab:Correlation', 'rtab|Correlation'), press('Aprieta Import. Se abre la ventana para arrastrar el archivo.', 'ask:import', 'cimport'), press('Aprieta browse your files: se elige un JSON de ejemplo.', 'cfile', 'cfile'), press('Aprieta Import. Las reglas aparecen en la lista.', 'imported', 'do-import')], fin: 'Las reglas de correlación se exportan e importan en JSON, varias a la vez: sirve para respaldo y para pasarlas a otro tenant.' },
    'corr-campos': corr('19d2f2', 'Conecta la consulta con el issue', [pick('Parte 4: en Host name elige agent_hostname.', 'c.map_host', 'agent_hostname'), pick('En User name elige actor_effective_username.', 'c.map_user', 'actor_effective_username')], 'Si no conectas los campos, el issue llega casi vacío y Cortex no puede juntarlo bien con otros.'),

    // ---------------------------------------------------------------- datasets
    datasets: { imgs: '08870f 2db19b 1639e2 daab0c a25cd9 6afeee', t: 'Dataset Management', steps: [nav('datasets', 'Dataset Management'), see('Mira el nombre: fabricante, producto y raw. Al lado está el tipo, si es el predeterminado y hasta dónde llegan los datos.', '.cx-scroll'),
      press('En panw_ngfw_traffic_raw aprieta ⋮ y elige Set as default. Download sale en gris: solo sirve con Lookup.', 'dsdef', 'menu|ds|1', 'dsdef|1'), see('Ahora dice Yes en su fila. Se buscará ahí cuando tu consulta no nombre un dataset.', 'tr[data-row="ds|1"]')], fin: 'Ver y dejar como predeterminado: todos. Borrar: todos menos System. Descargar: solo Lookup.' },
    lookup: { imgs: '2c627b', t: 'Sube una lista (Lookup)', steps: [nav('datasets', 'Dataset Management'), press('Aprieta + Lookup. Se abre la ventana para subir el archivo.', 'ask:lookup', 'lkadd'), press('Aprieta Add. La lista aparece abajo, con tipo Lookup.', 'lookup', 'do-lk')], fin: 'Acepta CSV, TSV o JSON de hasta 30 megas. Sirve para listas como empleados o IP conocidas.' },
    vista: { imgs: '4b7ee7 6c5eaf', t: 'Crea una vista de un dataset', steps: [nav('datasets', 'Dataset Management'), press('Aprieta la pestaña Dataset Views.', 'dtab:Dataset Views', 'dtab|Dataset Views'), press('Aprieta New Dataset View. Se abre la ventana con nombre y consulta.', 'ask:view', 'dvadd'), press('Aprieta Run para probar la consulta.', 'dvrun', 'dvrun'), press('Aprieta Save. La vista aparece en la lista.', 'view', 'do-dv')], fin: 'Una vista muestra solo lo que su consulta devuelve: sirve para dar acceso a un pedazo del dataset.' },

    // ---------------------------------------------------------------- imágenes que se practican con una misión
    'm-caso': { mission: 'caso', imgs: 'a2e566:1 e3e867:2 eff591:2 66a49e:2 80951d:2 fc9dac:2 c2d9ee:2' }, 'm-cgo': { mission: 'cgo', imgs: 'cb5cf2:1 2dbd41:1 e7dd96:1 c5da9b:2 8756bb:4 cab03b:7 e25fe7:6 b1d5fc:2 46f47c:6' }, 'm-linea': { mission: 'linea', imgs: '82e303:2 648440:2 313a48:2' },
    'm-rehacer': { mission: 'rehacer', imgs: 'ccdfad:1 052072:2' }, 'm-programar': { mission: 'programar', imgs: '1a009b:2 921111:6 b635ff:4 d63478:2 50d7ad:2' }, 'm-caza': { mission: 'caza', imgs: 'dd6e6d:2' },
    'm-aislar': { mission: 'aislar', imgs: '6da42b:1' }, 'm-terminal': { mission: 'terminal', imgs: 'f73d6d:1' }, 'm-excluir': { mission: 'excluir', imgs: 'a99917:1 243204:1' }, 'm-estrella': { mission: 'estrella', imgs: 'e054c0:1 9b00c4:3 7a956c:2' },
    'm-bioc': { mission: 'bioc', imgs: '44238b:1 0f8d12:2 23b61b:3 2594a3:22 bdcb9a:17 7561f0:25 a71d9d:1' }, 'm-playbook': { mission: 'playbook', imgs: '6bd075:1 cfb4b3:2 b6c65d:3' }, 'm-job': { mission: 'job', imgs: 'f691c8:2 bfb363:2' },
    'm-politica': { mission: 'politica', imgs: '54a75f:1 f76eba:1' }, 'm-war': { mission: 'war', imgs: 'd27227:3 4176e5:3 37c26a:4' },
  };
})();
