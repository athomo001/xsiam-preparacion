// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * XSIAM Analyst Lab — lógica de la interfaz.
 * Vistas: Inicio, Práctica, Examen, Repaso (repetición espaciada), Lab XQL, Guía.
 * El progreso se guarda en localStorage (solo en este navegador); usa Exportar en la Guía para respaldarlo.
 */
(function () {
  'use strict';

  // ================================================================
  // Datos de referencia
  // ================================================================
  const BANK = window.XSIAM_BANK || [];
  const BY_ID = new Map(BANK.map(q => [q.id, q]));
  // Programa oficial: 9 secciones → 59 lecciones (tools/programa.js). Cada lección es un módulo de Estudio con sus preguntas (qs)
  const LESSONS = (window.XSIAM_STUDY || []).filter(m => m.section);
  const SECTIONS = [...new Set(LESSONS.map(l => l.phase))].map(phase => ({ phase, lessons: LESSONS.filter(l => l.phase === phase) }));

  const DOMAINS = {
    1: { en: 'Alerting and Detection Processes', es: 'Procesos de alerta y detección', w: 19 },
    2: { en: 'Incident Handling and Response', es: 'Gestión y respuesta a incidentes', w: 20 },
    3: { en: 'Automation and Playbooks', es: 'Automatización y playbooks', w: 15 },
    4: { en: 'Data Analysis (XQL)', es: 'Análisis de datos con XQL', w: 14 },
    5: { en: 'Endpoint Security Management', es: 'Gestión de seguridad de endpoints', w: 12 },
    6: { en: 'Threat Intel Management & ASM', es: 'Inteligencia de amenazas y ASM', w: 20 },
  };

  const SUB_NAMES = {
    '1.1': 'Tipos de alertas analíticas', '1.2': 'Gestión y priorización de alertas', '1.3': 'Priorizaciones personalizadas', '1.4': 'Fuentes de alerta (Correlation, Agent, BIOC, IOC)',
    '2.1': 'Creación de incidentes', '2.2': 'Evidencia: forense, ITDR, causalidad, timeline', '2.3': 'Analizar y responder incidentes', '2.4': 'Acciones de respuesta automatizadas', '2.5': 'Leads e IOCs (hunting)', '2.6': 'Contexto del incidente', '2.7': 'Alert grouping vs data stitching',
    '3.1': 'Playbooks para respuesta', '3.2': 'Componentes de playbooks', '3.3': 'Playground',
    '4.1': 'Modelos de datos XDM', '4.2': 'Esquemas XDM', '4.3': 'XQL sobre datasets', '4.4': 'Sintaxis, esquemas y almacenamiento', '4.5': 'Query Library, XQL Helper, scheduled queries',
    '5.1': 'Perfiles y políticas', '5.2': 'Estado del agente', '5.3': 'Monitoreo en tiempo real', '5.4': 'Live Terminal, aislamiento, scan, file retrieval',
    '6.1': 'Feeds e indicadores', '6.2': 'Veredictos y reputación', '6.3': 'Reglas de indicadores', '6.4': 'Gestión de veredictos y exclusiones', '6.5': 'Relaciones entre indicadores', '6.6': 'Inventario de activos', '6.7': 'Attack Surface Threat Response Center', '6.8': 'Reglas de superficie de ataque',
  };

  // Términos de búsqueda en el material de estudio por subtema (separados por |)
  const SUB_QUERY = {
    '1.1': 'Analytics BIOC|analytics', '1.2': 'score|starr|featured|destacad', '1.3': 'prioriz|scoring rule|starring', '1.4': 'BIOC|correlation|correlación|IOC',
    '2.1': 'agrup|grouping|merge|fusion', '2.2': 'causality|causalidad|timeline|forense|ITDR', '2.3': 'Under Investigation|resolv|triage', '2.4': 'isolat|aisla|terminate|quarantine|cuarentena',
    '2.5': 'artifact|artefacto|hunting|IOC', '2.6': 'Key Assets|War Room|contexto', '2.7': 'stitching|alert grouping|agrupación de alertas',
    '3.1': 'playbook trigger|desencaden|playbook', '3.2': 'sub-playbook|subplaybook|condicional|conditional|manual', '3.3': 'playground',
    '4.1': 'XDM|modelo de datos|data model', '4.2': 'xdm.', '4.3': 'dataset', '4.4': 'filter|comp|alter|cold|hot storage', '4.5': 'Query Library|biblioteca de consultas|XQL Helper|scheduled|programad',
    '5.1': 'perfil|profile|policy|política', '5.2': 'Connection Lost|Disconnected|estado del agente|agent status', '5.3': 'monitor', '5.4': 'Live Terminal|aislamiento|isolation|retrieve|recuper|scan',
    '6.1': 'feed|indicador|indicator', '6.2': 'verdict|veredicto|reputation|reputación|reliability', '6.3': 'IOC rule|regla|prevention', '6.4': 'exclusion|exclusión|allow list',
    '6.5': 'relationship|relación', '6.6': 'inventario|inventory|asset', '6.7': 'Threat Response Center|threat response', '6.8': 'attack surface rule|reglas de superficie|ASM rule',
  };

  const DIFF = { 1: '● Fácil', 2: '●● Media', 3: '●●● Difícil' };

  // Formato del examen. Actualiza estos valores si Palo Alto publica cambios.
  const EXAM_INFO = {
    questions: 60,
    minutes: 90,
    eslMinutes: 30,
    target: 75,
    facts: [
      ['Duración', '90 minutos', 'https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/datasheets/education/XSIAMAnalyst-datasheet.pdf'],
      ['Acomodación ESL', '+30 min automáticos en países de habla no inglesa', 'https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/datasheets/education/XSIAMAnalyst-datasheet.pdf'],
      ['Puntaje de aprobación', '860 en escala 300–1000 (escalado, no es un %)', 'https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/ebooks/panw-certification-handbook.pdf'],
      ['Cantidad de preguntas', 'No publicada oficialmente (fuentes no oficiales: 50–75)', null],
      ['Tipos de pregunta', 'Selección múltiple; Pearson menciona también matching y ordering', 'https://www.pearsonvue.com/us/en/paloaltonetworks.html'],
      ['Preguntas de prueba', 'Incluye ítems no calificados indistinguibles', 'https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/ebooks/panw-certification-handbook.pdf'],
      ['Precio', 'USD 250 (puede variar por país)', 'https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/datasheets/education/certification-faq.pdf'],
      ['Reintentos', 'Espera de 15, 30 y luego 90 días tras cada intento fallido', 'https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/ebooks/panw-certification-handbook.pdf'],
      ['Vigencia', '2 años', 'https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/datasheets/education/certification-faq.pdf'],
      ['Ruta de estudio gratuita', 'learn.paloaltonetworks.com', 'https://learn.paloaltonetworks.com/'],
    ],
  };

  const STATUS = {
    OK: { label: 'Verificada', cls: 'ok' },
    FIXED: { label: 'Clave corregida', cls: 'warn' },
    TRIVIAL: { label: 'Básica', cls: 'info' },
    AMBIGUOUS: { label: 'Ambigua', cls: 'warn' },
    FABRICATED: { label: 'Premisa inventada', cls: 'bad' },
  };
  const RELIABLE = ['OK', 'FIXED', 'TRIVIAL'];
  // Preguntas de una lección que la práctica muestra por defecto (sin ambiguas ni inventadas)
  const usable = l => l.qs.filter(id => RELIABLE.includes(BY_ID.get(id).status));

  // ================================================================
  // Utilidades
  // ================================================================
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const DAY = 86400000;

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function domBadge(d) {
    return `<span class="badge dom d${d}" title="${esc(DOMAINS[d].en)}">D${d} · ${esc(DOMAINS[d].es)}</span>`;
  }

  function statusBadge(st) {
    const s = STATUS[st] || STATUS.OK;
    return `<span class="badge ${s.cls}">${esc(s.label)}</span>`;
  }

  // ================================================================
  // Persistencia
  // ================================================================
  const STORE_KEY = 'xsiam_analyst_lab_v2';
  // Estructura por defecto con preferencias de accesibilidad (dislexia, velocidad TTS y pronunciación fonética)
  // Estudio: notes (nota por sección), hl (resaltados por sección), read (secciones marcadas como entendidas),
  // kc (tarjetas de autoevaluación con repetición espaciada), prefs.read (ajustes de lectura)
  const DEFAULT_READ = () => ({ size: 17, lh: 1.75, ls: 0, width: 72, theme: 'dark', font: 'sans', ruler: false, focus: false, gloss: true, en: true });
  const DEFAULT_STORE = () => ({ q: {}, labs: {}, exams: [], currentExam: null, notes: {}, hl: {}, read: {}, kc: {}, console: {}, prefs: { lang: 'EN', dyslexicFont: false, ttsRate: 1.0, ttsVoice: '', ttsPhonetic: true, focus: { sound: 'pink', vol: 30, check: 3 }, read: DEFAULT_READ() } });
  let store = loadStore();

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return normalizeStore(raw ? JSON.parse(raw) : {});
    } catch (e) {
      return DEFAULT_STORE();
    }
  }

  // Un respaldo antiguo no trae las claves nuevas: se completan sin perder lo guardado
  function normalizeStore(data) {
    const s = Object.assign(DEFAULT_STORE(), data);
    s.prefs = Object.assign(DEFAULT_STORE().prefs, data.prefs || {});
    s.prefs.focus = Object.assign(DEFAULT_STORE().prefs.focus, data.prefs && data.prefs.focus);
    s.prefs.read = Object.assign(DEFAULT_READ(), (data.prefs && data.prefs.read) || {});
    for (const k of ['notes', 'hl', 'read', 'kc', 'console']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
    return s;
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* almacenamiento no disponible */ }
    if (typeof updateProgressBtn === 'function' && document.getElementById('btnProgress')) updateProgressBtn();
    if (typeof renderMilestones === 'function' && document.getElementById('milestones')) renderMilestones();
  }

  // La Consola puede abrir otra pestaña: sin esto, la última en guardar borraría el progreso de la otra
  window.addEventListener('storage', e => {
    if (e.key !== STORE_KEY || !e.newValue) return;
    const focus = store.prefs.focus; // initFocus conserva esta referencia
    store = loadStore();
    store.prefs.focus = Object.assign(focus, store.prefs.focus);
  });

  // Repetición espaciada (cajas de Leitner): acierto sube de caja, fallo vuelve a 0
  const BOX_DAYS = [0, 1, 3, 7, 16, 35];
  function record(q, correct) {
    const s = store.q[q.id] || (store.q[q.id] = { seen: 0, ok: 0, bad: 0, box: 0, due: 0 });
    s.seen++;
    s.last = Date.now();
    s.lastOk = correct;
    if (correct) { s.ok++; s.box = Math.min(s.box + 1, 5); }
    else { s.bad++; s.box = 0; }
    s.due = Date.now() + BOX_DAYS[s.box] * DAY;
    save();
  }

  function dueQuestions() {
    const now = Date.now();
    return BANK.filter(q => {
      const s = store.q[q.id];
      return s && s.bad > 0 && s.due <= now && q.status !== 'FABRICATED';
    });
  }

  function isCorrect(q, selected) {
    const sel = Array.from(selected).sort().join(',');
    return sel === q.answer.slice().sort().join(',');
  }

  // ================================================================
  // Navegación
  // ================================================================
  let currentView = 'home';
  // Pestaña del simulador (abierta desde una imagen o "Open in new tab"): no cambia dónde quedaste en la otra
  const SIM_TAB = /[?&](guia|cx)=/.test(location.search);
  function show(view) {
    // Si salimos de la vista de estudio, pausar la síntesis de voz para evitar audio en segundo plano
    if (currentView === 'study' && view !== 'study') {
      stopTts();
    }
    currentView = view;
    if (!SIM_TAB) { store.prefs.lastView = view; save(); }
    $$('#nav button').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    $$('.view').forEach(v => v.classList.toggle('active', v.id === `view-${view}`));
    window.scrollTo(0, 0); // antes de dibujar: Estudio puede bajar a la sección donde quedaste
    if (view === 'home') renderHome();
    if (view === 'practice' && !practice.pool) restorePractice();
    if (view === 'review') startReview();
    if (view === 'exam') renderExam();
    if (view === 'lab') renderLab();
    if (view === 'console') window.CONSOLE.init({ store: () => store, save, toast });
    if (view === 'guide') renderGuide();
    if (view === 'study') renderStudy();
    try { history.replaceState(null, '', `#${view}`); } catch (e) { /* file:// sin history */ }
  }

  function updateDueBadge() {
    const n = dueQuestions().length;
    const b = $('#dueBadge');
    b.textContent = n;
    b.className = n ? 'badge bad' : 'badge';
  }

  // ================================================================
  // INICIO
  // ================================================================
  function domainStats() {
    const out = {};
    for (const d of Object.keys(DOMAINS)) out[d] = { total: 0, seen: 0, ok: 0, answered: 0 };
    for (const q of BANK) {
      if (!RELIABLE.includes(q.status) && q.status !== 'AMBIGUOUS') continue;
      const o = out[q.domain];
      o.total++;
      const s = store.q[q.id];
      if (s) { o.seen++; o.answered += s.seen; o.ok += s.ok; }
    }
    return out;
  }

  function readiness(stats) {
    let score = 0, weight = 0;
    for (const [d, st] of Object.entries(stats)) {
      if (!st.answered) continue;
      score += DOMAINS[d].w * (st.ok / st.answered);
      weight += DOMAINS[d].w;
    }
    return weight ? Math.round(score / weight * 100) : null;
  }

  function renderHome() {
    const stats = domainStats();
    const ready = readiness(stats);
    const seen = Object.values(stats).reduce((s, x) => s + x.seen, 0);
    const total = Object.values(stats).reduce((s, x) => s + x.total, 0);
    const labsDone = XQL_CHALLENGES.CHALLENGES.filter(c => store.labs[c.id] && store.labs[c.id].done).length;
    const lastExam = store.exams[store.exams.length - 1];

    $('#kpis').innerHTML = [
      ['Precisión ponderada', ready === null ? '—' : `${ready}%`, 'aciertos ponderados por el peso de cada dominio'],
      ['Preguntas vistas', `${seen}/${total}`, 'del banco confiable (sin inventadas)'],
      ['Desafíos XQL', `${labsDone}/${XQL_CHALLENGES.CHALLENGES.length}`, 'del caso Operación Factura'],
      ['Último examen', lastExam ? `${lastExam.pct}%` : '—', lastExam ? new Date(lastExam.date).toLocaleDateString() : 'aún no rindes un simulacro'],
    ].map(([l, v, sub]) => `<div class="card kpi"><span class="l">${l}</span><span class="v">${v}</span><span class="faint">${sub}</span></div>`).join('');

    $('#domainBars').innerHTML = Object.entries(DOMAINS).map(([d, info]) => {
      const st = stats[d];
      const acc = st.answered ? pct(st.ok, st.answered) : 0;
      const cov = pct(st.seen, st.total);
      return `<div>
        <div class="dbar-head"><span><span class="badge dom d${d}">D${d}</span> <b>${esc(info.es)}</b> <span class="faint">${info.w}%</span></span>
        <span class="faint">${st.answered ? `${acc}% aciertos` : 'sin datos'} · ${cov}% visto</span></div>
        <div class="dbar"><span class="cov" style="width:${cov}%"></span><span class="acc d${d}" style="width:${acc}%;height:4px;top:3px"></span><i class="goal"></i></div>
      </div>`;
    }).join('');

    $('#programBars').innerHTML = SECTIONS.map(({ phase, lessons }) => {
      const done = lessons.filter(l => moduleProgress(l).pct === 100).length;
      const next = lessons.find(l => moduleProgress(l).pct < 100) || lessons[0];
      const answered = lessons.flatMap(usable).filter(id => store.q[id]).length;
      const total = lessons.flatMap(usable).length;
      return `<div class="prog-row"><div><b>${esc(phase)}</b>
          <div class="dbar"><span style="width:${pct(done, lessons.length)}%;background:var(--ok)"></span></div>
          <span class="faint">${done} de ${lessons.length} lecciones estudiadas · ${answered} de ${total} preguntas vistas</span></div>
        <button class="btn btn-sm" data-lesson-open="${next.id}" aria-label="Estudiar ${esc(phase)}">Estudiar</button>
        <button class="btn btn-sm" data-lesson-test="${esc(phase)}" ${total ? '' : 'disabled'} aria-label="Practicar ${esc(phase)}">Practicar</button></div>`;
    }).join('');

    // Recomendación: dominio de mayor peso × (1 - precisión)
    let worst = null, worstScore = -1;
    for (const [d, st] of Object.entries(stats)) {
      const acc = st.answered ? st.ok / st.answered : 0;
      const gap = DOMAINS[d].w * (1 - acc) * (st.seen < st.total ? 1.2 : 1);
      if (gap > worstScore) { worstScore = gap; worst = d; }
    }
    const due = dueQuestions().length;
    $('#nextStep').innerHTML = `<h2>Siguiente paso sugerido</h2>
      ${due ? `<div class="callout bad" style="margin-bottom:10px">Tienes <b>${due}</b> pregunta(s) falladas listas para repasar.</div>` : ''}
      <p style="margin-bottom:12px">Tu mayor brecha ponderada está en ${domBadge(worst)}. Practica ese dominio y luego rinde un simulacro completo.</p>
      <div class="row">
        <button class="btn btn-primary" data-go="practice" data-domain="${worst}">Practicar D${worst}</button>
        ${due ? '<button class="btn" data-go="review">Repasar falladas</button>' : ''}
        <button class="btn" data-go="exam">Simulacro</button>
        <button class="btn" data-go="lab">Lab XQL</button>
      </div>`;

    $('#examHistory').innerHTML = store.exams.length
      ? store.exams.slice(-6).reverse().map(e => `<li><span>${new Date(e.date).toLocaleString()}</span><span>${e.correct}/${e.n} · <b style="color:${e.pct >= EXAM_INFO.target ? 'var(--ok)' : 'var(--bad)'}">${e.pct}%</b> · ${e.minutes} min</span></li>`).join('')
      : '<li class="muted">Aún no hay simulacros. Rinde uno para medir tu ritmo y resistencia.</li>';

    const byStatus = {};
    BANK.forEach(q => { byStatus[q.status] = (byStatus[q.status] || 0) + 1; });
    const byOrigin = { bank: 0, generated: 0, imported: 0 };
    const byDiff = { 1: 0, 2: 0, 3: 0 };
    BANK.forEach(q => { byOrigin[q.origin] = (byOrigin[q.origin] || 0) + 1; byDiff[q.difficulty] = (byDiff[q.difficulty] || 0) + 1; });
    $('#bankQuality').innerHTML = `<p class="faint" style="margin-bottom:8px">${BANK.length} preguntas: ${byOrigin.bank} de los bancos originales (auditadas), ${byOrigin.generated} nuevas creadas desde la documentación oficial${byOrigin.imported ? ` y ${byOrigin.imported} importadas de otros bancos` : ''}. Las "inventadas" y las de temas fuera del alcance Analyst quedan fuera de los simulacros.</p>
      <div class="row" style="margin-bottom:6px">${Object.entries(STATUS).map(([k, s]) => `<span class="badge ${s.cls}">${s.label}: ${byStatus[k] || 0}</span>`).join('')}</div>
      <div class="row">${[1, 2, 3].map(d => `<span class="diff d-${d}">${DIFF[d]}: ${byDiff[d]}</span>`).join('<span class="faint">·</span>')}</div>`;
    updateDueBadge();
  }

  // ================================================================
  // Tarjeta de pregunta (compartida)
  // ================================================================
  // Enunciado: español arriba, inglés abajo. Alternativas: siempre en inglés,
  // con globito en español al pasar el mouse (y el "por qué" una vez respondida).
  // ---------- preguntas de unir (q.match): lo elegido se guarda como "fila-ficha"; la pareja correcta tiene el mismo número ----------
  // Las fichas salen desordenadas, y nunca en el mismo orden que las filas
  for (const q of BANK) if (q.match) do q.order = shuffle(q.match.map((_, i) => i)); while (q.order.every((x, i) => x === i));
  let held = null; // ficha tomada: { id de la pregunta, ficha }
  const pairsOf = sel => new Map([...sel].filter(x => /^\d+-\d+$/.test(x)).map(x => x.split('-').map(Number)));
  const isAnswered = (q, sel) => (q.match ? pairsOf(sel).size === q.match.length : [...sel].length > 0);
  function matchHTML(q, st) {
    const pairs = pairsOf(st.selected), used = new Set(pairs.values()), mine = held && held.id === q.id ? held.j : null;
    const text = (en, es) => `<span class="T">${esc(en)}<span class="T-es">${esc(es)}</span></span><span class="opt-tip" role="tooltip"><span class="tip-label">ES</span>${esc(es)}</span>`;
    const rows = q.match.map(([en, es], i) => {
      const j = pairs.get(i), put = j !== undefined, ok = j === i;
      return `<div class="opt m-left">${text(en, es)}</div>
        <div><button class="opt m-slot ${put ? '' : 'empty'} ${st.revealed ? (ok ? 'right' : 'wrong') : ''}" data-letter="slot-${i}" data-drop="slot-${i}" ${put && !st.revealed ? `draggable="true" data-drag="${j}"` : ''} ${st.revealed ? 'aria-disabled="true"' : ''} aria-label="${esc(en)}: ${put ? esc(q.match[j][2]) : 'vacío'}">${put ? text(q.match[j][2], q.match[j][3]) : `<span class="T">${st.revealed ? 'Sin responder' : 'Pon aquí la respuesta'}</span>`}</button>${st.revealed && !ok ? `<p class="m-fix">✔ Iba: ${esc(q.match[i][2])}</p>` : ''}</div>`;
    }).join('');
    const bank = q.order.filter(j => !used.has(j)).map(j => `<button class="opt m-chip ${mine === j ? 'sel' : ''}" data-letter="pick-${j}" draggable="true" data-drag="${j}" aria-pressed="${mine === j}">${text(q.match[j][2], q.match[j][3])}</button>`).join('');
    return `${st.revealed ? '' : `<p class="m-help">Arrastra cada respuesta a su lugar. También puedes apretar la respuesta y después el casillero.</p>`}
      <div class="match ${mine !== null ? 'holding' : ''}">${rows}</div>
      ${st.revealed ? '' : `<div class="m-bank" data-drop="back">${bank || '<span class="faint">Ya las pusiste todas. Si aprietas una, vuelve a esta caja.</span>'}</div>`}`;
  }
  function selectMatch(q, st, what) {
    const [kind, n] = what.split('-'), i = Number(n), pairs = pairsOf(st.selected), j = held && held.id === q.id ? held.j : null;
    if (!/^(pick|slot|back)$/.test(kind)) return; // teclas A-E y 1-5: aquí no hay letras
    held = null;
    if (kind === 'pick') { if (j !== i) held = { id: q.id, j: i }; }
    else if (j === null) pairs.delete(i); // apretar un casillero lleno devuelve la ficha
    else {
      for (const [a, b] of pairs) if (b === j) pairs.delete(a);
      if (kind === 'slot') pairs.set(i, j);
    }
    st.selected = new Set([...pairs].map(p => p.join('-')));
    // Al redibujar se pierde el foco: se devuelve para poder seguir con el teclado
    queueMicrotask(() => { const e = $(`.view.active [data-letter="${what}"]`) || $('.view.active .m-chip'); if (e) e.focus({ preventScroll: true }); });
  }

  function questionHTML(q, st) {
    const reveal = st.revealed;
    const correct = new Set(q.answer);
    const optsES = q.optionsES || {};
    const why = q.whyES || {};
    const opts = q.options.map(o => {
      let cls = '';
      if (reveal) {
        if (correct.has(o.letter)) cls = 'right';
        else if (st.selected.has(o.letter)) cls = 'wrong';
      } else if (st.selected.has(o.letter)) cls = 'sel';
      const tr = optsES[o.letter];
      const tipWhy = reveal && why[o.letter] ? `<span class="tip-why">${esc(why[o.letter])}</span>` : '';
      const tip = tr || tipWhy ? `<span class="opt-tip" role="tooltip">${tr ? `<span class="tip-label">ES</span>${esc(tr)}` : ''}${tipWhy}</span>` : '';
      return `<button class="opt ${cls}" data-letter="${o.letter}" ${reveal ? 'aria-disabled="true"' : ''}><span class="L">${o.letter}</span><span class="T">${mdInline(o.text)}${tr ? `<span class="T-es">${mdInline(tr)}</span>` : ''}</span>${tip}</button>`;
    }).join('');
    const chooseTxt = q.choose > 1 ? `<span class="choose">Choose ${q.choose === 2 ? 'two' : q.choose === 3 ? 'three' : q.choose}. (Selecciona ${q.choose})</span>` : '';
    return `
      <div class="qmeta">
        ${domBadge(q.domain)}
        ${st.showStatus === false ? '' : statusBadge(q.status)}
        ${q.difficulty ? `<span class="diff d-${q.difficulty}" title="Dificultad">${DIFF[q.difficulty]}</span>` : ''}
        ${st.showStatus !== false && q.origin === 'generated' ? '<span class="badge info" title="Creada desde la documentación oficial">Nueva</span>' : ''}
        ${st.showStatus !== false && q.outOfScope ? '<span class="badge warn" title="Tema de administración/ingeniería, fuera del alcance Analyst">Fuera de alcance</span>' : ''}
        <span class="faint">${esc(q.sub || '')} · ${esc(q.id)}</span>
        <span class="spacer"></span>
        <span class="faint">${st.counter || ''}</span>
      </div>
      <div class="qtext" lang="en">${mdInline(q.qEN || q.qES)}</div>
      ${q.qES && q.qES !== q.qEN ? `<div class="qalt"><span class="tip-label">ES</span>${mdInline(q.qES)}</div>` : ''}
      ${q.exhibit ? `<div class="exhibit"><div class="exhibit-label">Exhibit</div><pre>${esc(q.exhibit)}</pre></div>` : ''}
      ${q.image ? `<div class="exhibit"><div class="exhibit-label">Exhibit</div><img src="${esc(q.image)}" alt="${esc(q.imageAlt || 'Imagen del enunciado')}"></div>` : ''}
      ${chooseTxt}
      ${q.needsImage ? '<div class="callout warn" style="margin:8px 0">Esta pregunta usaba una imagen del examen original que no está disponible.</div>' : ''}
      <div class="hintbox ${st.showHint ? 'show' : ''}"><div class="callout">💡 ${mdInline(q.hint || 'Relaciona la pregunta con el subtema ' + q.sub + ' del blueprint.')}</div></div>
      ${q.match ? matchHTML(q, st) : `<div class="options">${opts}</div>`}`;
  }

  // Markdown mínimo y seguro para explicaciones del banco: escapa todo y solo interpreta **negrita**, `código`,
  // listas (*, -, 1.) y párrafos. Antes se mostraban los ** y los saltos de línea se perdían (texto corrido).
  function mdInline(text) {
    return esc(text)
      .replace(/\*\*([^*]+?)\*\*/g, '<b>$1</b>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/(^|[\s(«"'])\*([^*\s][^*]*?)\*(?=[\s.,;:)?!»"']|$)/g, '$1<b>$2</b>');
  }

  function mdLite(text) {
    if (!text) return '';
    const fmt = s => esc(s)
      .replace(/\*\*([^*]+?)\*\*/g, '<b>$1</b>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/(^|\s)\*([^*\s][^*]*?)\*(?=[\s.,;:)]|$)/g, '$1<b>$2</b>');
    const out = [];
    let list = null;
    const close = () => { if (list) { out.push(`<${list.tag}>${list.items.map(i => `<li>${i}</li>`).join('')}</${list.tag}>`); list = null; } };
    let para = [];
    const flush = () => { if (para.length) { out.push(`<p>${fmt(para.join(' '))}</p>`); para = []; } };
    for (const raw of String(text).split(/\r?\n/)) {
      const t = raw.trim();
      const li = /^([*\-•]|\d+[.)])\s+(.*)$/.exec(t);
      if (!t) { flush(); close(); continue; }
      if (li) {
        flush();
        const tag = /^\d/.test(li[1]) ? 'ol' : 'ul';
        if (!list || list.tag !== tag) { close(); list = { tag, items: [] }; }
        list.items.push(fmt(li[2]));
        continue;
      }
      if (list && /^\s{2,}/.test(raw)) { list.items[list.items.length - 1] += ' ' + fmt(t); continue; }
      close();
      para.push(t);
    }
    flush(); close();
    return out.join('');
  }

  function feedbackHTML(q, selected) {
    const ok = isCorrect(q, selected);
    const parts = [];
    const hits = [...pairsOf(selected)].filter(([i, j]) => i === j).length;
    if (q.match) parts.push(`<div class="callout ${ok ? 'ok' : 'bad'}"><h4>${ok ? '✔ Correcto' : '✘ Incorrecto'}</h4><p>Uniste bien <b>${hits} de ${q.match.length}</b>.${ok ? '' : ' Para que cuente como correcta tienen que estar todas.'}</p></div>`);
    else parts.push(`<div class="callout ${ok ? 'ok' : 'bad'}"><h4>${ok ? '✔ Correcto' : '✘ Incorrecto'}</h4><p>Respuesta correcta: <b>${q.answer.join(', ')}</b>${ok ? '' : ` · marcaste ${Array.from(selected).sort().join(', ') || '—'}`}</p></div>`);
    if (q.status === 'FIXED') parts.push(`<div class="callout warn"><h4>Clave corregida por la auditoría</h4><p>El banco original marcaba "${esc(q.originalAnswer)}". ${esc(q.note)}</p></div>`);
    else if (q.status === 'AMBIGUOUS') parts.push(`<div class="callout warn"><h4>Pregunta ambigua</h4><p>${esc(q.note)}</p></div>`);
    else if (q.status === 'FABRICATED') parts.push(`<div class="callout bad"><h4>Premisa inventada — no la memorices</h4><p>${esc(q.note)}</p></div>`);
    const explanation = q.expES || q.explanation;
    if (explanation) parts.push(`<div class="callout md"><h4>¿Por qué?</h4>${mdLite(explanation)}</div>`);
    const why = q.whyES || {};
    if (Object.keys(why).length) {
      const correct = new Set(q.answer);
      parts.push(`<div class="why-list"><h4>Análisis de cada alternativa</h4>${q.options.map(o => `
        <div class="why-row ${correct.has(o.letter) ? 'is-right' : selected.has(o.letter) ? 'is-wrong' : ''}">
          <span class="L">${o.letter}</span>
          <div><div class="why-opt">${esc(o.text)}${q.optionsES && q.optionsES[o.letter] ? ` <span class="faint">— ${esc(q.optionsES[o.letter])}</span>` : ''}</div>
          <div class="why-txt md">${mdLite(why[o.letter] || '')}</div></div>
        </div>`).join('')}</div>`);
    }
    if (q.note && !['FIXED', 'AMBIGUOUS', 'FABRICATED'].includes(q.status)) parts.push(`<div class="callout ok md"><h4>Clave para el examen</h4>${mdLite(q.note)}</div>`);
    const ref = q.ref && /^https?:\/\//.test(q.ref) ? `<a href="${esc(q.ref)}" target="_blank" rel="noopener">documentación oficial</a>` : (q.ref ? esc(q.ref) : '');
    parts.push(`<div class="row study-link"><button class="btn btn-sm" data-study="${esc(q.sub || '')}" data-sdomain="${q.domain}">📖 Estudiar este tema (${esc(q.sub || '')} · ${esc(SUB_NAMES[q.sub] || '')})</button>${ref ? `<span class="faint">Fuente: ${ref}</span>` : ''}</div>`);
    return parts.join('');
  }

  // ================================================================
  // PRÁCTICA
  // ================================================================
  const practice = { pool: null, idx: 0, selected: new Set(), revealed: false, showHint: false, session: { ok: 0, n: 0 }, mode: 'free', streak: 0, ended: false, end: 0 };
  let practiceTimer = null;

  const MODES = [
    { id: 'free', name: '🎛 Libre', desc: 'Usa los filtros de abajo' },
    { id: 'quick', name: '⚡ Rápido 10', desc: '10 al azar, todos los dominios', n: 10 },
    { id: 'timed', name: '⏱ Contrarreloj', desc: '20 preguntas en 20 minutos', n: 20, minutes: 20 },
    { id: 'survival', name: '💀 Supervivencia', desc: 'Hasta tu primer error' },
    { id: 'hard', name: '🔥 Solo difíciles', desc: 'Dificultad alta, al azar', n: 20 },
    { id: 'scenario', name: '🧩 Escenarios', desc: 'Casos con exhibit o contexto', n: 20 },
    { id: 'multi', name: '✌ Choose two', desc: 'Solo multi-respuesta', n: 15 },
    { id: 'weak', name: '🎯 Mis débiles', desc: 'Tu dominio con más brecha', n: 15 },
  ];

  function initPracticeFilters() {
    const sel = $('#pDomain');
    sel.innerHTML = '<option value="all">Todos los dominios</option>' + Object.entries(DOMAINS).map(([d, i]) => `<option value="${d}">D${d} · ${esc(i.es)} (${i.w}%)</option>`).join('');
    fillSubs();
    $('#pLesson').innerHTML = '<option value="all">Todo el programa</option>' + SECTIONS.map(({ phase, lessons }) => `<optgroup label="${esc(phase)}">
      <option value="${esc(phase)}">Toda la sección (${lessons.flatMap(usable).length})</option>
      ${lessons.map(l => `<option value="${l.id}" ${l.qs.length ? '' : 'disabled'}>${esc(l.title)} (${usable(l).length})</option>`).join('')}</optgroup>`).join('');
    // Programa y dominio son dos formas de dividir lo mismo: elegir una limpia la otra
    $('#pLesson').addEventListener('change', e => setLesson(e.target.value));
    $('#pDomain').addEventListener('change', () => { $('#pLesson').value = 'all'; fillSubs(); startPractice('free'); });
    ['#pSub', '#pDiff', '#pOrigin', '#pOrder', '#pAmbig', '#pFab', '#pOos'].forEach(s => $(s).addEventListener('change', () => startPractice('free')));
    renderModes();
  }

  // Practica una lección (id) o una sección completa (nombre)
  function setLesson(value) {
    $('#pLesson').value = value;
    $('#pDomain').value = 'all';
    fillSubs();
    ['#pDiff', '#pOrigin'].forEach(s => { $(s).value = 'all'; });
    startPractice('free');
  }

  function lessonQuestionIds() {
    const v = $('#pLesson').value;
    return v === 'all' ? null : new Set(LESSONS.filter(l => l.id === v || l.phase === v).flatMap(l => l.qs));
  }

  function fillSubs() {
    const d = $('#pDomain').value;
    const subs = Object.keys(SUB_NAMES).filter(s => d === 'all' || s.startsWith(d + '.'));
    $('#pSub').innerHTML = '<option value="all">Todos los subtemas</option>' + subs.map(s => `<option value="${s}">${s} · ${esc(SUB_NAMES[s])}</option>`).join('');
  }

  function renderModes() {
    const best = (store.records && store.records.survival) || 0;
    $('#modes').innerHTML = MODES.map(m => `<button class="mode-card ${practice.mode === m.id ? 'on' : ''}" data-mode="${m.id}"><b>${m.name}</b><span>${m.id === 'survival' ? `${m.desc} · récord ${best}` : m.desc}</span></button>`).join('');
  }

  // Filtros de calidad comunes a todos los modos
  function qualityOk(q, inLesson) {
    if (q.status === 'AMBIGUOUS' && !$('#pAmbig').checked) return false;
    if (q.status === 'FABRICATED' && !$('#pFab').checked) return false;
    // Broker VM y parsing están en el programa aunque no en el blueprint: al elegir una lección se incluyen
    if (q.outOfScope && !$('#pOos').checked && !(inLesson && inLesson.has(q.id))) return false;
    return true;
  }

  const isScenario = q => !!q.exhibit || (q.qEN || '').length > 220;

  function weakestDomain() {
    const stats = domainStats();
    let worst = '1', worstScore = -1;
    for (const [d, st] of Object.entries(stats)) {
      const acc = st.answered ? st.ok / st.answered : 0.5;
      const gap = DOMAINS[d].w * (1 - acc);
      if (gap > worstScore) { worstScore = gap; worst = d; }
    }
    return worst;
  }

  function smartOrder(pool) {
    const rank = q => { const s = store.q[q.id]; if (!s) return 1; if (s.lastOk === false) return 0; return 2 + s.box; };
    return shuffle(pool).sort((a, b) => rank(a) - rank(b));
  }

  function startPractice(modeId) {
    const mode = MODES.find(m => m.id === (modeId || practice.mode)) || MODES[0];
    clearInterval(practiceTimer);
    const inLesson = mode.id === 'free' ? lessonQuestionIds() : null;
    let pool = BANK.filter(q => qualityOk(q, inLesson) && (!inLesson || inLesson.has(q.id)));
    if (mode.id === 'free') {
      const d = $('#pDomain').value, sub = $('#pSub').value, diff = $('#pDiff').value, origin = $('#pOrigin').value;
      pool = pool.filter(q => (d === 'all' || String(q.domain) === d)
        && (sub === 'all' || q.sub === sub)
        && (diff === 'all' || String(q.difficulty) === diff)
        && (origin === 'all' || (origin === 'bank' ? q.origin === 'bank' : q.origin !== 'bank')));
      const order = $('#pOrder').value;
      if (order === 'random') pool = shuffle(pool);
      else if (order === 'smart') pool = smartOrder(pool);
      else if (order === 'easy') pool = shuffle(pool).sort((a, b) => (a.difficulty || 2) - (b.difficulty || 2));
    } else {
      if (mode.id === 'hard') pool = pool.filter(q => q.difficulty === 3);
      if (mode.id === 'scenario') pool = pool.filter(isScenario);
      if (mode.id === 'multi') pool = pool.filter(q => q.choose > 1);
      if (mode.id === 'weak') { const w = weakestDomain(); pool = smartOrder(pool.filter(q => String(q.domain) === w)); }
      else pool = shuffle(pool);
      if (mode.n) pool = pool.slice(0, mode.n);
    }
    Object.assign(practice, { pool, idx: 0, selected: new Set(), revealed: false, showHint: false, session: { ok: 0, n: 0 }, mode: mode.id, streak: 0, ended: false, end: 0 });
    if (mode.minutes) {
      practice.end = Date.now() + mode.minutes * 60000;
      practiceTimer = setInterval(() => {
        const left = practice.end - Date.now();
        const el = $('#pTimer');
        if (el) el.textContent = fmtClock(left);
        if (left <= 0) { clearInterval(practiceTimer); practice.ended = true; toast('¡Tiempo!'); renderPractice(); }
      }, 1000);
    }
    renderModes();
    renderPractice();
  }

  function fmtClock(ms) {
    const left = Math.max(0, ms);
    return `${String(Math.floor(left / 60000)).padStart(2, '0')}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
  }

  function sessionBar() {
    const p = practice;
    if (p.mode === 'free') return '';
    const m = MODES.find(x => x.id === p.mode);
    const extra = p.mode === 'timed' ? `<span>⏱ <b id="pTimer" class="mono">${fmtClock(p.end - Date.now())}</b></span>`
      : p.mode === 'survival' ? `<span>Racha: <b>${p.streak}</b> · récord ${(store.records && store.records.survival) || 0}</span>`
      : p.mode === 'weak' && p.pool[0] ? `<span>${domBadge(p.pool[0].domain)}</span>` : '';
    return `<div class="session-bar"><b>${m.name}</b>${extra}<span class="faint">${p.session.ok}/${p.session.n} correctas</span><span class="spacer"></span><button class="btn btn-sm" data-mode="${p.mode}">Reiniciar</button><button class="btn btn-sm btn-ghost" data-mode="free">Salir del modo</button></div>`;
  }

  function practiceSummary() {
    const p = practice;
    const m = MODES.find(x => x.id === p.mode);
    let title = '¡Terminaste el set!';
    if (p.mode === 'survival') {
      store.records = store.records || {};
      const best = store.records.survival || 0;
      if (p.streak > best) { store.records.survival = p.streak; save(); title = `¡Nuevo récord: ${p.streak} seguidas!`; }
      else title = `Racha de ${p.streak} (récord ${best})`;
    } else if (p.mode === 'timed' && p.ended) title = 'Se acabó el tiempo';
    return `<div class="card stack"><h2>${title}</h2>
      <p class="muted">${m.name} · ${p.session.ok}/${p.session.n} correctas (${pct(p.session.ok, p.session.n)}%)</p>
      <div class="row"><button class="btn btn-primary" data-mode="${p.mode}">Repetir</button><button class="btn" data-go="review">Repasar falladas</button><button class="btn btn-ghost" data-mode="free">Práctica libre</button></div></div>`;
  }

  function rememberPractice() {
    const q = practice.pool && practice.pool[practice.idx];
    if (!q) return;
    store.prefs.lastPractice = {
      mode: practice.mode, qid: q.id,
      f: { lesson: $('#pLesson').value, domain: $('#pDomain').value, sub: $('#pSub').value, diff: $('#pDiff').value, origin: $('#pOrigin').value, order: $('#pOrder').value },
    };
    save();
  }

  // Al volver a abrir: mismos filtros y misma pregunta (los modos con reloj vuelven como Libre)
  function restorePractice() {
    const lp = store.prefs.lastPractice;
    if (!lp) return startPractice();
    try {
      if (lp.f) {
        $('#pDomain').value = lp.f.domain || 'all';
        fillSubs();
        $('#pLesson').value = lp.f.lesson || 'all';
        if (!$('#pLesson').value) $('#pLesson').value = 'all';
        $('#pSub').value = lp.f.sub || 'all';
        $('#pDiff').value = lp.f.diff || 'all';
        $('#pOrigin').value = lp.f.origin || 'all';
        $('#pOrder').value = lp.f.order || 'smart';
      }
    } catch (e) { /* filtros de una versión anterior */ }
    const mode = ['timed', 'survival'].includes(lp.mode) ? 'free' : lp.mode;
    startPractice(MODES.some(m => m.id === mode) ? mode : 'free');
    const i = practice.pool.findIndex(q => q.id === lp.qid);
    if (i > 0) practice.idx = i;
    else if (i < 0 && BY_ID.has(lp.qid) && qualityOk(BY_ID.get(lp.qid), lessonQuestionIds())) practice.pool.unshift(BY_ID.get(lp.qid));
    renderPractice();
  }

  function renderPractice() {
    const box = $('#practiceCard');
    const p = practice;
    rememberPractice();
    $('#pCount').textContent = p.session.n ? `Sesión: ${p.session.ok}/${p.session.n} (${pct(p.session.ok, p.session.n)}%)` : `${p.pool.length} preguntas`;
    if (!p.pool.length) { box.innerHTML = sessionBar() + '<div class="card muted">No hay preguntas con estos filtros. Si elegiste una lección, puede que las suyas sean ambiguas o inventadas: actívalas con las casillas de arriba.</div>'; return; }
    if (p.idx >= p.pool.length || p.ended) {
      clearInterval(practiceTimer);
      box.innerHTML = practiceSummary();
      return;
    }
    const q = p.pool[p.idx];
    box.innerHTML = sessionBar() + `<div class="qcard">
      ${questionHTML(q, { selected: p.selected, revealed: p.revealed, showHint: p.showHint, counter: `${p.idx + 1} / ${p.pool.length}` })}
      <div class="qfoot">
        <div class="row">
          <button class="btn btn-sm" data-act="hint" ${p.revealed ? 'disabled' : ''}>Pista <kbd>H</kbd></button>
        </div>
        <div class="row">
          <button class="btn" data-act="skip">Saltar</button>
          ${p.revealed ? '<button class="btn btn-primary" data-act="next">Siguiente <kbd>Enter</kbd></button>' : '<button class="btn btn-primary" data-act="check">Verificar <kbd>Enter</kbd></button>'}
        </div>
      </div>
      <div class="feedback ${p.revealed ? 'show' : ''}">${p.revealed ? feedbackHTML(q, p.selected) : ''}</div>
      <div class="shortcuts">Atajos: <kbd>A</kbd>–<kbd>E</kbd> o <kbd>1</kbd>–<kbd>5</kbd> elegir · <kbd>Enter</kbd> verificar/siguiente · <kbd>H</kbd> pista · pasa el mouse sobre una alternativa para ver su traducción</div>
    </div>`;
  }

  function selectLetter(q, st, letter) {
    if (st.revealed) return;
    if (q.match) return selectMatch(q, st, letter);
    if (!q.options.some(o => o.letter === letter)) return;
    if (q.choose > 1) {
      if (st.selected.has(letter)) st.selected.delete(letter);
      else if (st.selected.size < q.choose) st.selected.add(letter);
      else toast(`Esta pregunta pide exactamente ${q.choose} respuestas`);
    } else {
      st.selected = new Set([letter]);
    }
  }

  function practiceAction(act, letter) {
    const p = practice;
    const q = p.pool[p.idx];
    if (!q) return;
    if (letter) { selectLetter(q, p, letter); }
    else if (act === 'hint') p.showHint = !p.showHint;
    else if (act === 'check') {
      if (!isAnswered(q, p.selected)) return toast(q.match ? 'Te falta poner alguna respuesta' : 'Selecciona una respuesta');
      if (q.choose > 1 && p.selected.size !== q.choose) return toast(`Selecciona ${q.choose} opciones`);
      p.revealed = true;
      const ok = isCorrect(q, p.selected);
      p.session.n++; if (ok) p.session.ok++;
      if (p.mode === 'survival') { if (ok) p.streak++; else p.survivalOver = true; }
      if (q.status !== 'FABRICATED') record(q, ok);
      updateDueBadge();
    } else if (act === 'next' || act === 'skip') {
      if (p.mode === 'survival' && p.survivalOver) { p.ended = true; p.survivalOver = false; }
      p.idx++; p.selected = new Set(); p.revealed = false; p.showHint = false;
    }
    renderPractice();
  }

  // ================================================================
  // REPASO (repetición espaciada)
  // ================================================================
  const review = { pool: [], idx: 0, selected: new Set(), revealed: false, showHint: false, done: 0 };

  function startReview() {
    Object.assign(review, { pool: shuffle(dueQuestions()), idx: 0, selected: new Set(), revealed: false, showHint: false, done: 0 });
    renderReview();
  }

  function renderReview() {
    const box = $('#reviewCard');
    const r = review;
    if (!r.pool.length || r.idx >= r.pool.length) {
      const pending = BANK.map(q => store.q[q.id]).filter(s => s && s.bad > 0 && s.due > Date.now());
      const next = pending.length ? new Date(Math.min(...pending.map(s => s.due))) : null;
      box.innerHTML = `<div class="card"><h2>${r.done ? '¡Repaso completado!' : 'Nada para repasar ahora'}</h2>
        <p class="muted">Las preguntas que fallas vuelven aquí con intervalos crecientes (hoy, 1, 3, 7, 16 y 35 días) hasta que las domines.</p>
        ${next ? `<p style="margin-top:8px">Próximo repaso: <b>${next.toLocaleString()}</b> · ${pending.length} pregunta(s) en espera.</p>` : ''}
        <div class="row" style="margin-top:12px"><button class="btn btn-primary" data-go="practice">Ir a práctica</button></div></div>`;
      updateDueBadge();
      return;
    }
    const q = r.pool[r.idx];
    const s = store.q[q.id] || {};
    box.innerHTML = `<div class="qcard">
      ${questionHTML(q, { selected: r.selected, revealed: r.revealed, showHint: r.showHint, counter: `Repaso ${r.idx + 1} / ${r.pool.length} · fallada ${s.bad || 0} vez/veces` })}
      <div class="qfoot">
        <div class="row"><button class="btn btn-sm" data-act="hint" ${r.revealed ? 'disabled' : ''}>Pista <kbd>H</kbd></button></div>
        <div class="row">${r.revealed ? '<button class="btn btn-primary" data-act="next">Siguiente <kbd>Enter</kbd></button>' : '<button class="btn btn-primary" data-act="check">Verificar <kbd>Enter</kbd></button>'}</div>
      </div>
      <div class="feedback ${r.revealed ? 'show' : ''}">${r.revealed ? feedbackHTML(q, r.selected) : ''}</div>
    </div>`;
  }

  function reviewAction(act, letter) {
    const r = review;
    const q = r.pool[r.idx];
    if (!q) return;
    if (letter) selectLetter(q, r, letter);
    else if (act === 'hint') r.showHint = !r.showHint;
    else if (act === 'check') {
      if (!isAnswered(q, r.selected)) return toast(q.match ? 'Te falta poner alguna respuesta' : 'Selecciona una respuesta');
      if (q.choose > 1 && r.selected.size !== q.choose) return toast(`Selecciona ${q.choose} opciones`);
      r.revealed = true;
      record(q, isCorrect(q, r.selected));
      r.done++;
    } else if (act === 'next') {
      r.idx++; r.selected = new Set(); r.revealed = false; r.showHint = false;
    }
    renderReview();
  }

  // ================================================================
  // EXAMEN
  // ================================================================
  let exam = null;
  let timerHandle = null;

  function pickWeighted(pool, n) {
    const byD = {};
    for (const q of shuffle(pool)) (byD[q.domain] = byD[q.domain] || []).push(q);
    const alloc = Object.entries(DOMAINS).map(([d, i]) => ({ d, exact: n * i.w / 100 }));
    alloc.forEach(a => { a.n = Math.floor(a.exact); });
    let rest = n - alloc.reduce((s, a) => s + a.n, 0);
    alloc.slice().sort((a, b) => (b.exact - b.n) - (a.exact - a.n)).forEach(a => { if (rest > 0) { a.n++; rest--; } });
    const chosen = [];
    const shortfall = [];
    for (const a of alloc) {
      const avail = byD[a.d] || [];
      chosen.push(...avail.slice(0, a.n));
      if (avail.length < a.n) shortfall.push(`D${a.d}: ${avail.length}/${a.n}`);
      byD[a.d] = avail.slice(a.n);
    }
    const leftovers = shuffle(Object.values(byD).flat());
    while (chosen.length < n && leftovers.length) chosen.push(leftovers.pop());
    return { qs: shuffle(chosen), shortfall };
  }

  function renderExam() {
    if (exam && !exam.finished) { $('#examSetup').style.display = 'none'; $('#examResult').style.display = 'none'; $('#examRun').style.display = 'block'; renderExamQuestion(); return; }
    if (exam && exam.finished) return;
    const prev = store.currentExam;
    $('#examRun').style.display = 'none';
    $('#examResult').style.display = 'none';
    $('#examSetup').style.display = 'block';
    $('#examSetup').innerHTML = `<div class="grid grid-2">
      <div class="card stack">
        <h1>Simulacro de examen</h1>
        <p class="muted">Selección ponderada según el blueprint (D1 19% · D2 20% · D3 15% · D4 14% · D5 12% · D6 20%). Sin retroalimentación hasta el final, con marcado para revisión y navegación libre, como en Pearson VUE.</p>
        <div class="row">
          <label class="field">Preguntas<input type="number" id="eN" min="10" max="120" value="${EXAM_INFO.questions}"></label>
          <label class="field">Minutos<input type="number" id="eMin" min="5" max="240" value="${EXAM_INFO.minutes}"></label>
        </div>
        <label class="check"><input type="checkbox" id="eEsl"> Sumar ${EXAM_INFO.eslMinutes} min de acomodación ESL (inglés no nativo)</label>
        <label class="field">Nivel
          <select id="eLevel">
            <option value="mix">Mixto, como el examen real</option>
            <option value="easy">Suave: sin preguntas difíciles</option>
            <option value="hard">Exigente: sin preguntas fáciles</option>
          </select>
        </label>
        <label class="check"><input type="checkbox" id="eAmbig"> Incluir preguntas ambiguas (no recomendado)</label>
        <div class="row">
          <button class="btn btn-primary" id="eStart">Comenzar simulacro</button>
          ${prev ? '<button class="btn" id="eResume">Reanudar simulacro en curso</button>' : ''}
        </div>
      </div>
      <div class="card stack">
        <h2>Cómo usarlo</h2>
        <ul style="padding-left:18px;font-size:14px" class="muted">
          <li>Responde todo: no hay penalización por error, una respuesta en blanco siempre es incorrecta.</li>
          <li>Marca con <kbd>F</kbd> las dudosas y vuelve a ellas desde la grilla.</li>
          <li>Navega con <kbd>←</kbd> <kbd>→</kbd>; elige con <kbd>A</kbd>–<kbd>E</kbd>.</li>
          <li>Apunta a ${EXAM_INFO.target}% o más en varios simulacros seguidos antes de agendar.</li>
          <li>Al terminar, cada respuesta alimenta tu repaso espaciado.</li>
        </ul>
        <div class="callout warn">El corte oficial es 860 en una escala escalada de 300 a 1000, que no equivale a un porcentaje fijo de aciertos. El ${EXAM_INFO.target}% de este simulador es una meta de preparación con margen.</div>
      </div>
    </div>`;
    $('#eStart').onclick = () => {
      const n = Math.max(10, Math.min(120, Number($('#eN').value) || EXAM_INFO.questions));
      const minutes = (Number($('#eMin').value) || EXAM_INFO.minutes) + ($('#eEsl').checked ? EXAM_INFO.eslMinutes : 0);
      const level = $('#eLevel').value;
      const pool = BANK.filter(q => (RELIABLE.includes(q.status) || ($('#eAmbig').checked && q.status === 'AMBIGUOUS'))
        && !q.outOfScope
        && (level === 'mix' || (level === 'hard' && (q.difficulty || 2) >= 2) || (level === 'easy' && (q.difficulty || 2) <= 2)));
      const { qs, shortfall } = pickWeighted(pool, n);
      exam = { ids: qs.map(q => q.id), answers: {}, flags: [], idx: 0, start: Date.now(), end: Date.now() + minutes * 60000, minutes, finished: false };
      store.currentExam = exam;
      save();
      if (shortfall.length) toast(`Banco corto en ${shortfall.join(', ')}: se completó con otros dominios`);
      startTimer();
      renderExam();
    };
    if (prev) $('#eResume').onclick = () => { exam = prev; startTimer(); renderExam(); };
  }

  function startTimer() {
    clearInterval(timerHandle);
    const t = $('#timer');
    t.classList.add('show');
    const tick = () => {
      const left = Math.max(0, exam.end - Date.now());
      const m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60;
      t.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      t.classList.toggle('low', left < 5 * 60000);
      if (left <= 0) { clearInterval(timerHandle); toast('Tiempo agotado'); finishExam(); }
    };
    tick();
    timerHandle = setInterval(tick, 1000);
  }

  function stopTimer() {
    clearInterval(timerHandle);
    $('#timer').classList.remove('show');
  }

  function renderExamQuestion() {
    const q = BY_ID.get(exam.ids[exam.idx]);
    const selected = new Set(exam.answers[q.id] || []);
    const done = id => isAnswered(BY_ID.get(id), exam.answers[id] || []), answered = exam.ids.filter(done).length;
    const flagged = exam.flags.includes(q.id);
    $('#examRun').innerHTML = `<div class="exam-layout">
      <div class="qcard">
        ${questionHTML(q, { selected, revealed: false, showHint: false, showStatus: false, counter: `Pregunta ${exam.idx + 1} de ${exam.ids.length}` })}
        <div class="qfoot">
          <button class="btn ${flagged ? 'on' : ''}" data-ex="flag">${flagged ? '🚩 Marcada' : '🚩 Marcar para revisión'} <kbd>F</kbd></button>
          <div class="row">
            <button class="btn" data-ex="prev" ${exam.idx === 0 ? 'disabled' : ''}>← Anterior</button>
            <button class="btn btn-primary" data-ex="next" ${exam.idx === exam.ids.length - 1 ? 'disabled' : ''}>Siguiente →</button>
          </div>
        </div>
      </div>
      <aside class="card tight stack">
        <div class="row"><b>${answered}/${exam.ids.length}</b><span class="faint">respondidas</span></div>
        <div class="navgrid">${exam.ids.map((id, i) => `<button data-jump="${i}" class="${done(id) ? 'ans' : ''} ${i === exam.idx ? 'cur' : ''} ${exam.flags.includes(id) ? 'flag' : ''}">${i + 1}</button>`).join('')}</div>
        <div class="legend"><span><i style="background:#1d3357"></i>Respondida</span><span><i style="background:var(--warn)"></i>Marcada</span></div>
        <button class="btn btn-primary" data-ex="finish">Terminar y calificar</button>
        <button class="btn btn-ghost btn-sm" data-ex="abort">Abandonar simulacro</button>
      </aside>
    </div>`;
  }

  function examAction(act, letter) {
    if (!exam || exam.finished) return;
    const q = BY_ID.get(exam.ids[exam.idx]);
    if (letter) {
      const st = { selected: new Set(exam.answers[q.id] || []), revealed: false };
      selectLetter(q, st, letter);
      exam.answers[q.id] = Array.from(st.selected);
    } else if (act === 'flag') {
      exam.flags = exam.flags.includes(q.id) ? exam.flags.filter(x => x !== q.id) : exam.flags.concat(q.id);
    } else if (act === 'prev' && exam.idx > 0) exam.idx--;
    else if (act === 'next' && exam.idx < exam.ids.length - 1) exam.idx++;
    else if (act === 'finish') {
      const blank = exam.ids.filter(id => !isAnswered(BY_ID.get(id), exam.answers[id] || [])).length;
      const msg = `${blank ? `Tienes ${blank} pregunta(s) sin responder. ` : ''}${exam.flags.length ? `${exam.flags.length} marcada(s) para revisión. ` : ''}¿Terminar y calificar?`;
      if (!window.confirm(msg)) return;
      finishExam();
      return;
    } else if (act === 'abort') {
      if (!window.confirm('¿Abandonar el simulacro? No se guardará el resultado.')) return;
      exam = null; store.currentExam = null; save(); stopTimer(); renderExam();
      return;
    }
    store.currentExam = exam;
    save();
    renderExamQuestion();
  }

  function finishExam() {
    if (!exam || exam.finished) return;
    stopTimer();
    exam.finished = true;
    const qs = exam.ids.map(id => BY_ID.get(id));
    const perDomain = {};
    let correct = 0;
    for (const q of qs) {
      const sel = new Set(exam.answers[q.id] || []);
      const ok = isCorrect(q, sel);
      if (ok) correct++;
      const d = perDomain[q.domain] || (perDomain[q.domain] = { n: 0, ok: 0 });
      d.n++; if (ok) d.ok++;
      record(q, ok);
    }
    const usedMin = Math.round((Math.min(Date.now(), exam.end) - exam.start) / 60000);
    const result = { date: Date.now(), n: qs.length, correct, pct: pct(correct, qs.length), minutes: usedMin, perDomain };
    store.exams.push(result);
    store.currentExam = null;
    save();
    exam.result = result;
    renderExamResult('all');
  }

  function renderExamResult(filter) {
    const r = exam.result;
    const qs = exam.ids.map(id => BY_ID.get(id));
    const pass = r.pct >= EXAM_INFO.target;
    $('#examRun').style.display = 'none';
    $('#examSetup').style.display = 'none';
    const box = $('#examResult');
    box.style.display = 'block';
    const items = qs.map((q, i) => ({ q, i, sel: new Set(exam.answers[q.id] || []) }))
      .filter(x => filter === 'all' || (filter === 'bad' && !isCorrect(x.q, x.sel)) || (filter === 'flag' && exam.flags.includes(x.q.id)));
    box.innerHTML = `<div class="card stack">
      <div class="score-hero">
        <div class="score-ring" style="--p:${r.pct};--ring-color:${pass ? 'var(--ok)' : 'var(--bad)'}"><div><span><b>${r.pct}%</b><span class="faint">${r.correct}/${r.n}</span></span></div></div>
        <div class="stack" style="flex:1;min-width:240px">
          <h1>${pass ? 'Sobre la meta de preparación' : 'Bajo la meta de preparación'}</h1>
          <p class="muted">Meta sugerida: ${EXAM_INFO.target}% · Tiempo usado: ${r.minutes} de ${exam.minutes} min · Ritmo: ${(r.minutes * 60 / r.n).toFixed(0)} s por pregunta</p>
          <div class="domain-bars">${Object.keys(DOMAINS).map(d => {
            const x = r.perDomain[d];
            if (!x) return '';
            const p = pct(x.ok, x.n);
            return `<div><div class="dbar-head"><span><span class="badge dom d${d}">D${d}</span> ${esc(DOMAINS[d].es)}</span><span>${x.ok}/${x.n} · <b style="color:${p >= EXAM_INFO.target ? 'var(--ok)' : 'var(--bad)'}">${p}%</b></span></div>
              <div class="dbar"><span class="acc d${d}" style="width:${p}%"></span><i class="goal"></i></div></div>`;
          }).join('')}</div>
        </div>
      </div>
      <div class="row">
        <button class="btn btn-primary" data-exr="new">Nuevo simulacro</button>
        <button class="btn" data-go="review">Repasar falladas</button>
        <span class="spacer"></span>
        <span class="faint">Revisar:</span>
        <button class="btn btn-sm ${filter === 'all' ? 'on' : ''}" data-exr="all">Todas</button>
        <button class="btn btn-sm ${filter === 'bad' ? 'on' : ''}" data-exr="bad">Incorrectas</button>
        <button class="btn btn-sm ${filter === 'flag' ? 'on' : ''}" data-exr="flag">Marcadas</button>
      </div>
      <div>${items.map(({ q, i, sel }) => {
        const ok = isCorrect(q, sel);
        return `<details class="review-item"><summary><span class="badge ${ok ? 'ok' : 'bad'}">${i + 1}</span><span>${esc(q.qES || q.qEN)}</span></summary>
          ${questionHTML(q, { selected: sel, revealed: true, showHint: false, counter: '' })}
          ${feedbackHTML(q, sel)}</details>`;
      }).join('') || '<p class="muted">No hay preguntas en este filtro.</p>'}</div>
    </div>`;
  }

  // ================================================================
  // LAB XQL
  // ================================================================
  const engine = XQL.createEngine(XQL_CATALOG);
  const ALL_CH = XQL_CHALLENGES.CHALLENGES.concat([XQL_CHALLENGES.SANDBOX]);
  let curCh = null;
  let labInit = false;

  const SNIPPETS = [
    ['dataset = xdr_data', 'dataset = xdr_data\n'],
    ['| filter', '| filter '],
    ['event_type = ENUM.PROCESS', 'event_type = ENUM.PROCESS'],
    ['| fields', '| fields '],
    ['| alter x = ', '| alter x = '],
    ['| comp count() as n by', '| comp count() as n by '],
    ['| sort desc', '| sort desc '],
    ['| dedup', '| dedup '],
    ['| limit 10', '| limit 10'],
    ['contains', ' contains ""'],
    ['in ()', ' in ("", "")'],
    ['incidr', 'incidr(action_remote_ip, "10.0.0.0/8")'],
    ['!= null', ' != null'],
    ['config case_sensitive = true', 'config case_sensitive = true\n| '],
  ];

  function labState(id) { return store.labs[id] || (store.labs[id] = { done: false, attempts: 0, hints: 0, solutionSeen: false, draft: '' }); }

  function renderLab() {
    if (!labInit) {
      labInit = true;
      $('#snips').innerHTML = SNIPPETS.map(([l, v], i) => `<button data-snip="${i}">${esc(l)}</button>`).join('');
      $('#xqlRun').onclick = runXql;
      $('#xqlHint').onclick = showXqlHint;
      $('#xqlSolution').onclick = showXqlSolution;
      $('#xqlFormat').onclick = formatXql;
      const ed = $('#xqlEditor');
      ed.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runXql(); }
        if (e.key === 'Tab') { e.preventDefault(); insertAtCursor('  '); }
      });
      ed.addEventListener('input', () => { if (curCh) { labState(curCh.id).draft = ed.value; save(); } });
      $$('#labTabs button').forEach(b => b.onclick = () => labTab(b.dataset.tab));
      renderSchema();
      renderCheat();
      const last = store.prefs.lastLab && ALL_CH.find(c => c.id === store.prefs.lastLab);
      const firstOpen = last || XQL_CHALLENGES.CHALLENGES.find(c => !labState(c.id).done) || XQL_CHALLENGES.CHALLENGES[0];
      loadChallenge(firstOpen.id);
    }
    renderChList();
  }

  function labTab(tab) {
    $$('#labTabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    $$('[data-pane]').forEach(p => { p.style.display = p.dataset.pane === tab ? 'block' : 'none'; });
  }

  function renderChList() {
    $('#chList').innerHTML = ALL_CH.map((c, i) => {
      const st = labState(c.id);
      const num = c.id === 'sandbox' ? '∞' : i + 1;
      return `<button data-ch="${c.id}" class="${curCh && curCh.id === c.id ? 'active' : ''}">
        <span class="st ${st.done ? 'done' : ''}">${st.done ? '✓' : num}</span>
        <span>${esc(c.title)}</span>
        <span class="lvl">${c.level ? '●'.repeat(c.level) : ''}</span></button>`;
    }).join('');
  }

  function loadChallenge(id) {
    curCh = ALL_CH.find(c => c.id === id);
    store.prefs.lastLab = id;
    save();
    const st = labState(id);
    $('#chInfo').innerHTML = `<div class="row" style="margin-bottom:6px"><span class="badge">Blueprint ${esc(curCh.blueprint)}</span>${curCh.level ? `<span class="badge">Nivel ${curCh.level}</span>` : ''}${st.done ? '<span class="badge ok">Resuelto</span>' : ''}</div>
      <h2>${esc(curCh.title)}</h2>
      <p class="muted" style="margin-bottom:8px">${esc(curCh.story)}</p>
      <div class="callout"><b>Objetivo:</b> ${esc(curCh.task)}</div>
      <div id="chHints"></div>`;
    $('#xqlEditor').value = st.draft || (id === 'sandbox' ? curCh.solution : '');
    $('#xqlBanner').className = 'result-banner info';
    $('#xqlBanner').textContent = 'Escribe tu consulta y ejecútala con Ctrl+Enter.';
    $('#xqlTable').innerHTML = '<p class="faint" style="padding:16px">Sin resultados todavía.</p>';
    $('#xqlStats').textContent = '';
    renderHints();
    renderChList();
  }

  function renderHints() {
    const st = labState(curCh.id);
    const shown = curCh.hints.slice(0, st.hints);
    $('#chHints').innerHTML = shown.map((h, i) => `<div class="callout warn" style="margin-top:8px">Pista ${i + 1}: ${esc(h)}</div>`).join('')
      + (st.solutionSeen ? `<pre class="code" style="margin-top:8px">${esc(curCh.solution)}</pre>` : '');
  }

  function showXqlHint() {
    const st = labState(curCh.id);
    if (st.hints >= curCh.hints.length) return toast('No hay más pistas: puedes ver la solución');
    st.hints++;
    save();
    renderHints();
  }

  function showXqlSolution() {
    const st = labState(curCh.id);
    if (!st.solutionSeen && curCh.check && !window.confirm('¿Ver la solución? Intenta primero con las pistas.')) return;
    st.solutionSeen = true;
    save();
    renderHints();
  }

  function insertAtCursor(text) {
    const ed = $('#xqlEditor');
    const s = ed.selectionStart, e = ed.selectionEnd;
    ed.value = ed.value.slice(0, s) + text + ed.value.slice(e);
    ed.selectionStart = ed.selectionEnd = s + text.length;
    ed.focus();
    ed.dispatchEvent(new Event('input'));
  }

  function formatXql() {
    const ed = $('#xqlEditor');
    let out = '', depth = 0, inStr = null;
    for (const ch of ed.value.replace(/\s*\n\s*/g, ' ')) {
      if (inStr) { if (ch === inStr) inStr = null; out += ch; continue; }
      if (ch === '"' || ch === "'") { inStr = ch; out += ch; continue; }
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === '|' && depth === 0) { out = out.trimEnd() + '\n| '; continue; }
      out += ch;
    }
    ed.value = out.replace(/\| +/g, '| ').trim();
    ed.dispatchEvent(new Event('input'));
  }

  function validateChallenge(ch, query, res) {
    if (!ch.check) return null;
    for (const [re, msg] of ch.require || []) if (!re.test(query)) return { ok: false, reason: msg };
    for (const [re, msg] of ch.forbid || []) if (re.test(query)) return { ok: false, reason: msg };
    const exp = engine.run(ch.solution);
    if (ch.check.rowsOnly) return res.rows.length === exp.rows.length ? { ok: true } : { ok: false, reason: `Tu consulta devolvió ${res.rows.length} filas; se esperaban ${exp.rows.length}.` };
    const cols = ch.check.cols && ch.check.cols.length ? ch.check.cols : exp.columns;
    return XQL.compareResults(res, exp, { cols, ordered: ch.check.ordered, exactColumns: ch.check.exactColumns });
  }

  function runXql() {
    const q = $('#xqlEditor').value;
    const banner = $('#xqlBanner');
    const st = labState(curCh.id);
    st.attempts++;
    let res;
    try {
      res = engine.run(q);
    } catch (e) {
      banner.className = 'result-banner bad';
      banner.innerHTML = `<b>Error:</b> ${esc(e.message)}${e.hint ? `<br><span class="muted">${esc(e.hint)}</span>` : ''}`;
      $('#xqlStats').textContent = '';
      save();
      return;
    }
    renderTable(res);
    labTab('results');
    $('#xqlStats').textContent = `${res.rows.length} fila(s) · ${res.ms} ms`;
    const v = validateChallenge(curCh, q, res);
    const warn = res.warnings.length ? `<br><span class="muted">${esc(res.warnings.join(' '))}</span>` : '';
    if (!v) {
      banner.className = 'result-banner info';
      banner.innerHTML = `Consulta ejecutada.${warn}`;
    } else if (v.ok) {
      const first = !st.done;
      st.done = true;
      banner.className = 'result-banner ok';
      banner.innerHTML = `<b>✔ Objetivo cumplido.</b> ${esc(curCh.learn || '')}${warn}`;
      if (first) { toast('¡Desafío resuelto!'); renderChList(); $('#chInfo .row').insertAdjacentHTML('beforeend', '<span class="badge ok">Resuelto</span>'); }
    } else {
      banner.className = 'result-banner warn';
      banner.innerHTML = `<b>La consulta corre, pero aún no cumple el objetivo.</b> ${esc(v.reason)}${warn}`;
    }
    save();
  }

  const TIME_FIELDS = /(^_time$|last_seen|_timestamp$)/;
  function fmtCell(k, v) {
    if (v === null || v === undefined) return '<td class="null">null</td>';
    if (TIME_FIELDS.test(k) && typeof v === 'number') return `<td>${esc(XQL.fmtTime(v))}</td>`;
    if (Array.isArray(v)) return `<td title="${esc(JSON.stringify(v))}">${esc(JSON.stringify(v))}</td>`;
    if (v === '') return '<td class="null">""</td>';
    return `<td title="${esc(v)}">${esc(v)}</td>`;
  }

  function renderTable(res) {
    const max = 300;
    if (!res.rows.length) { $('#xqlTable').innerHTML = '<p class="faint" style="padding:16px">La consulta no devolvió filas.</p>'; return; }
    const cols = res.columns;
    $('#xqlTable').innerHTML = `<table class="data"><thead><tr><th>#</th>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${res.rows.slice(0, max).map((r, i) => `<tr><td class="faint">${i + 1}</td>${cols.map(c => fmtCell(c, r[c])).join('')}</tr>`).join('')}</tbody></table>
      ${res.rows.length > max ? `<p class="faint" style="padding:8px 12px">Mostrando ${max} de ${res.rows.length} filas.</p>` : ''}`;
  }

  function renderSchema() {
    const C = XQL_CATALOG;
    const fieldsBtns = list => `<div class="fields">${list.map(f => `<button data-field="${esc(f)}">${esc(f)}</button>`).join('')}</div>`;
    const ds = Object.entries(C.datasets).map(([name, d]) => `<details><summary>dataset = ${esc(name)}</summary><p class="faint">${esc(d.description)} (${d.rows.length} filas)</p>${fieldsBtns(d.schema)}</details>`).join('');
    const dm = Object.entries(C.datamodels).map(([name, fn]) => `<details><summary>datamodel dataset = ${esc(name)}</summary><p class="faint">Vista normalizada XDM de ${esc(name)}.</p>${fieldsBtns(Object.keys(fn(C.datasets[name].rows[0])))}</details>`).join('');
    const ps = `<details><summary>presets</summary><p class="faint">preset = xdr_file · network_story (endpoint + firewall unidos: incluye fw_app, fw_rule_matched, fw_bytes_sent). En XSIAM real también existen authentication_story, xdr_event_log, host_inventory_*</p></details>`;
    $('#schema').innerHTML = `<p class="faint" style="margin-bottom:6px">Clic en un campo para insertarlo en el editor. Datos sintéticos del 14-oct-2026 (UTC).</p>${ds}${dm}${ps}`;
  }

  function renderCheat() {
    const rows = [
      ['Fuente', 'dataset = xdr_data · dataset in (a, b) · preset = network_story · datamodel dataset = panw_ngfw_traffic_raw'],
      ['Config', 'config case_sensitive = true timeframe = 7d   (va antes de dataset; por defecto XQL NO distingue mayúsculas)'],
      ['filter', 'filter event_type = ENUM.PROCESS and action_process_image_name in ("cmd.exe", "powershell.exe")'],
      ['Operadores', '=  !=  <  >  <=  >=  contains  not contains  in ()  not in ()  ~=  !~= (regex, distingue mayúsculas)  incidr  not incidr  and  or  not'],
      ['Nulos', 'campo = null · campo != null · campo != ""   (null y "" son distintos)'],
      ['Comodines', 'in ("*powershell*")   — el * solo aplica dentro de in()'],
      ['fields', 'fields agent_hostname, action_remote_ip as ip   · excluir: fields - event_id'],
      ['alter', 'alter mb = round(bytes_sent / 1048576, 2), host = lowercase(agent_hostname)'],
      ['comp', 'comp count() as n, count_distinct(action_remote_ip) as ips, sum(bytes_sent) as total by agent_hostname'],
      ['sort / limit', 'sort desc n · limit 20'],
      ['dedup', 'dedup agent_hostname, action_remote_ip'],
      ['top', 'top 5 action_process_image_name   → TOP_COUNT, TOP_PERCENT'],
      ['join', 'join type = inner (dataset = endpoints | fields endpoint_name, endpoint_status) as ep ep.endpoint_name = host_name   (conflict_strategy = right por defecto)'],
      ['union', 'union (dataset = panw_ngfw_threat_raw)'],
      ['iploc', 'iploc action_remote_ip   → loc_country, loc_city, loc_asn_org'],
      ['bin', 'bin _time span = 1h'],
      ['Funciones', 'lowercase, uppercase, concat, len, split, arrayindex, replace, regextract, json_extract_scalar, incidr, coalesce, if, round, to_integer, to_string, extract_time, format_timestamp, timestamp_diff'],
    ];
    $('#xqlCheat').innerHTML = `<table class="cheat" style="width:100%"><tbody>${rows.map(([a, b]) => `<tr><th>${esc(a)}</th><td><code>${esc(b)}</code></td></tr>`).join('')}</tbody></table>
      <p class="faint" style="margin-top:10px">El laboratorio implementa un subconjunto de XQL con datos sintéticos. Etapas como windowcomp, view o transaction, y los widgets, solo existen en XSIAM real.</p>`;
  }

  // ================================================================
  // ESTUDIO (material de los módulos)
  // ================================================================
  const STUDY = window.XSIAM_STUDY || [];
  const FLASH = window.XSIAM_FLASHCARDS || [];
  const GLOSSARY = window.XSIAM_GLOSSARY || [];
  const study = { domain: 'all', module: null, query: '', init: false, view: 'module' };
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Sección con contenido propio (no solo un título): es la que se puede escuchar y marcar como entendida
  const readable = b => !!b.html && b.html.replace(/<[^>]+>/g, '').trim().length > 20;

  // Bloque por id (para notas, resaltados y tarjetas)
  const BLOCKS = new Map();
  STUDY.forEach(m => m.blocks.forEach(b => BLOCKS.set(b.id, { m, b })));

  function moduleProgress(m) {
    const bs = m.blocks.filter(readable);
    const done = bs.filter(b => store.read[b.id]).length;
    return { done, total: bs.length, pct: pct(done, bs.length) };
  }

  function renderStudy() {
    if (!study.init) {
      study.init = true;
      let deb = null;
      $('#sQuery').addEventListener('input', e => {
        clearTimeout(deb);
        deb = setTimeout(() => { study.query = e.target.value.trim(); renderStudyNav(); }, 200);
      });
      initStudyTools();
      if (!store.prefs.markedBefore) {
        const lastDone = STUDY.filter(m => m.section && moduleProgress(m).pct === 100).pop();
        if (lastDone) markBefore(lastDone);
        store.prefs.markedBefore = 1;
        save();
      }
      // Retomar donde quedó la última vez
      const last = store.prefs.lastStudy;
      // Antes cada sección era un solo módulo (m10): se busca la lección que hoy contiene ese bloque
      const lastMod = last && ((BLOCKS.get(last.b) || {}).m || STUDY.find(m => m.id === last.m || m.id.startsWith(`${last.m}-l`)));
      if (lastMod) openModule(lastMod.id, last.b, null, true);
      else if (STUDY.length) openModule(STUDY[0].id);
    } else {
      // Al volver de una evaluación u otra pestaña, show() subió al inicio: bajar a la sección donde quedaste
      const last = store.prefs.lastStudy;
      if (last && last.m === study.module && last.b) openModule(last.m, last.b, null, true);
    }
    renderStudyNav();
    updateStudyBadges();
  }

  function moduleMatchesDomain(m) {
    return study.domain === 'all' || m.domains.map(String).includes(study.domain);
  }

  function renderStudyNav() {
    $('#sDomains').innerHTML = [['all', 'Todos'], ...Object.keys(DOMAINS).map(d => [d, `D${d}`]), ['G', 'General']]
      .map(([k, l]) => `<button data-sdom="${k}" class="${study.domain === k ? 'on' : ''}">${l}</button>`).join('');
    const mods = STUDY.filter(moduleMatchesDomain);
    if (study.query.length >= 3) {
      $('#sNav').innerHTML = studySearch(study.query, mods);
      return;
    }

    const item = m => {
      const p = moduleProgress(m);
      const open = study.module === m.id;
      const here = (store.prefs.lastStudy || {}).b;
      return `<button class="snav-mod ${open ? 'active' : ''} ${m.curated ? 'curated' : ''}" data-smod="${m.id}">
        <span class="snav-icon">${m.curated ? '⭐' : p.pct === 100 ? '✅' : '📘'}</span>
        <span class="snav-text">${esc(m.title)}
          <span class="snav-count faint">${p.done}/${p.total} secciones</span>
          <span class="snav-prog" title="${p.done} de ${p.total} apartados marcados como entendidos"><span style="width:${p.pct}%"></span></span>
        </span>
      </button>
      ${open ? `<div class="snav-toc">${m.blocks.filter(b => b.title !== 'Introducción').map(b => `<button class="l${b.level} ${store.read[b.id] ? 'done' : ''}" data-sblock="${b.id}" data-smodule="${m.id}">${store.read[b.id] ? '<span class="tick">✓</span>' : ''}${here === b.id ? '<span title="Aquí quedaste">📍 </span>' : ''}${esc(b.title)}${store.notes[b.id] ? ' <span title="Tiene nota">📝</span>' : ''}</button>`).join('')}</div>` : ''}`;
    };
    const navItems = [...new Set(mods.map(m => m.phase))].map(phase => {
      const group = mods.filter(m => m.phase === phase);
      const ps = group.map(moduleProgress);
      const done = ps.filter(p => p.pct === 100).length;
      const secs = ps.reduce((n, p) => n + p.done, 0), all = ps.reduce((n, p) => n + p.total, 0);
      return `<details class="snav-sec" name="snav" ${group.some(m => m.id === study.module) ? 'open' : ''}>
        <summary>${esc(phase)} <span class="faint" title="${done} de ${group.length} lecciones completas · ${secs} de ${all} secciones">${done}/${group.length} · ${pct(secs, all)} %</span></summary>${group.map(item).join('')}</details>`;
    }).join('');

    $('#sNav').innerHTML = navItems || '<p class="faint">No hay módulos para este dominio.</p>';
  }

  function searchTerms(query) {
    return query.split('|').map(s => s.trim().toLowerCase()).filter(s => s.length >= 2);
  }

  // Lecciones cuyo título contiene todas las palabras buscadas, sin importar tildes ni signos. Sirve pegar el título
  // de la web, también el de su evaluación
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function lessonsByTitle(query) {
    const words = plain(query).split(' ').filter(w => w !== 'evaluacion');
    return words.join('') ? LESSONS.filter(l => { const t = plain(l.title); return words.every(w => t.includes(w)); }) : [];
  }

  function studySearch(query, mods) {
    const lessons = lessonsByTitle(query).map(l => `<button class="sres" data-smod="${l.id}"><div class="t">📘 ${esc(l.title)}</div><div class="s">Lección completa · ${esc(l.phase)}</div></button>`).join('');
    const terms = searchTerms(query);
    const hits = [];
    for (const m of mods) {
      for (const b of m.blocks) {
        const low = b.text.toLowerCase();
        let score = 0, first = -1;
        for (const t of terms) {
          let i = low.indexOf(t);
          if (i >= 0 && (first < 0 || i < first)) first = i;
          while (i >= 0) { score++; i = low.indexOf(t, i + t.length); }
          if (b.title.toLowerCase().includes(t)) score += 15;
        }
        // El resumen esencial primero: es la explicación más corta y clara
        if (score && m.curated) score += 10;
        if (score) hits.push({ m, b, score, first });
      }
    }
    hits.sort((a, b) => b.score - a.score);
    if (!hits.length) return lessons || `<p class="faint">Sin resultados para "${esc(query)}".</p>`;
    const markRe = new RegExp(`(${terms.map(escRe).join('|')})`, 'gi');
    return lessons + `<p class="faint">${hits.length} sección(es) · las más relevantes primero</p>` + hits.slice(0, 40).map(({ m, b, first }) => {
      const start = Math.max(0, first - 70);
      const snippet = esc(b.text.slice(start, start + 220)).replace(markRe, '<mark>$1</mark>');
      return `<button class="sres" data-sblock="${b.id}" data-smodule="${m.id}"><div class="t">${m.curated ? '⭐ ' : ''}${esc(m.title)} › ${esc(b.title)}</div><div class="s">${start ? '…' : ''}${snippet}…</div></button>`;
    }).join('');
  }

  // Botones de cada sección: escuchar, nota, resaltados y "entendido"
  function blockToolsHTML(b) {
    const hl = (store.hl[b.id] || []).length;
    const read = !!store.read[b.id];
    return `<div class="study-tools">
      ${readable(b) ? `<button class="btn btn-sm btn-ghost tts-block-btn" data-tts-block="${b.id}" title="Escuchar esta sección">🔊 Escuchar</button>` : ''}
      <button class="btn btn-sm btn-ghost tts-block-btn" data-note-edit="${b.id}" title="Escribir una nota con tus palabras">📝 Nota</button>
      ${hl ? `<button class="btn btn-sm btn-ghost tts-block-btn" data-hl-clear="${b.id}" title="Quitar los resaltados de esta sección">🧽 Quitar ${hl} resaltado${hl > 1 ? 's' : ''}</button>` : ''}
      ${readable(b) ? `<button class="btn btn-sm tts-block-btn read-toggle ${read ? 'on' : ''}" data-read-toggle="${b.id}" title="Márcala cuando puedas explicarla con tus palabras">${read ? '✓ Entendido' : '○ Marcar como entendido'}</button>` : ''}
    </div>`;
  }

  function noteHTML(id) {
    const n = store.notes[id];
    if (!n || !n.t) return '';
    return `<div class="note-box"><div class="note-head"><span>📝 Tu nota</span><button class="btn btn-sm btn-ghost" data-note-edit="${id}">Editar</button></div><div class="note-text">${esc(n.t).replace(/\n/g, '<br>')}</div></div>`;
  }

  function moduleHeaderHTML(m) {
    const p = moduleProgress(m);
    const words = m.blocks.reduce((n, b) => n + b.text.split(/\s+/).length, 0);
    const minutes = Math.max(1, Math.round(words / 160));
    const cards = FLASH.filter(c => c.m === m.id).length;
    return `
        <div class="study-roadmap-badge">
          <span class="badge ok">${esc(m.phase || 'Material de estudio')}</span>
          <span class="faint">${m.section ? `Lección ${LESSONS.indexOf(m) + 1} de ${LESSONS.length} del programa · ` : ''}⏱ ~${minutes} min de lectura</span>
        </div>
        <h1 class="study-title">${esc(m.title)}</h1>
        <div class="row" style="margin-bottom:8px">
          ${m.domains.map(d => d === 'G' ? '<span class="badge">General</span>' : domBadge(d)).join('')}
          ${m.outOfScope ? '<span class="badge warn">Está en el programa de estudios, pero no en el blueprint del examen</span>' : ''}
        </div>
        <div class="mod-progress" id="sModProg">${modProgressHTML(p)}</div>
        <div class="row" style="margin:6px 0 0"><button class="btn btn-sm" data-read-all="${m.id}">${p.pct === 100 ? '↺ Desmarcar lección' : '✓ Marcar lección completa'}</button>${(() => {
          const n = STUDY.slice(0, STUDY.indexOf(m)).filter(x => moduleProgress(x).pct < 100).length;
          const k = STUDY.slice(0, STUDY.indexOf(m)).filter(x => moduleProgress(x).done).length;
          return (n ? `<button class="btn btn-sm" data-read-before="${m.id}">⏮ Marcar como listo todo lo anterior (${n} lecciones)</button>` : '')
            + (k ? `<button class="btn btn-sm" data-unread-before="${m.id}">↺ Desmarcar todo lo anterior (${k} lecciones)</button>` : '');
        })()}</div>
        <div class="row" style="margin:10px 0 4px">
          ${cards ? `<button class="btn btn-sm" data-cards-start="${m.id}">🃏 Practicar las ${cards} tarjetas de ${m.section ? 'esta lección' : 'este módulo'}</button>` : ''}
          ${m.section ? (usable(m).length ? `<button class="btn btn-sm btn-primary" data-lesson-test="${m.id}">✅ Evaluación: ${usable(m).length} preguntas</button>` : '<span class="faint">Evalúate con las tarjetas: el banco no tiene preguntas verificadas de esta lección.</span>') : ''}
        </div>
        ${m.curated ? '' : `<p class="faint" style="margin:6px 0 12px">Fuente: ${esc(m.file)} · Texto convertido desde los PDF oficiales y limpiado. Si algo se lee raro, revisa la imagen o el ⭐ Resumen esencial.</p>`}`;
  }

  // Imágenes que se pueden practicar: enlace a su guía en el simulador, siempre en la misma pestaña aparte
  function addConsoleButtons() {
    $$('#sMain img[src*="study_img/"]').forEach(img => {
      const id = img.getAttribute('src').split('/').pop().slice(0, 14);
      if (window.CONSOLE.guideFor(id)) (img.closest('figure') || img).insertAdjacentHTML('afterend', `<a class="btn btn-sm cx-try" target="simulador" href="?${new URLSearchParams({ guia: id, l: study.module })}#console">🖱️ Practicar esto en el simulador ↗</a>`);
    });
  }

  function modProgressHTML(p) {
    return `<div class="dbar" title="${p.done} de ${p.total} secciones"><span style="width:${p.pct}%;background:var(--ok)"></span></div><span class="faint">${p.done} de ${p.total} secciones entendidas (${p.pct} %)</span>`;
  }

  function openModule(id, blockId, query, instant) {
    const m = STUDY.find(x => x.id === id);
    if (!m) return;
    if (study.module !== id || study.view !== 'module') {
      study.module = id;
      study.view = 'module';
      const modIndex = STUDY.findIndex(x => x.id === id);
      const prevMod = modIndex > 0 ? STUDY[modIndex - 1] : null;
      const nextMod = modIndex < STUDY.length - 1 ? STUDY[modIndex + 1] : null;

      $('#sMain').innerHTML = `${moduleHeaderHTML(m)}
        <div class="study-content">${m.blocks.map(b => `<section class="study-block ${store.read[b.id] ? 'is-read' : ''}" id="${b.id}">
          <div class="tts-block-header">
            ${b.title !== 'Introducción' ? `<h${Math.min(b.level + 1, 5)} class="block-title">${esc(b.title)}</h${Math.min(b.level + 1, 5)}>` : '<span></span>'}
            ${readable(b) ? blockToolsHTML(b) : ''}
          </div>
          <div class="note-slot" data-note-slot="${b.id}">${noteHTML(b.id)}</div>
          ${b.html}
        </section>`).join('')}</div>
        <div class="study-nav-footer">
          ${prevMod ? `<button class="btn btn-sm" data-smod="${prevMod.id}">← Anterior: ${esc(prevMod.title)}</button>` : '<span></span>'}
          ${nextMod ? `<button class="btn btn-sm btn-primary" data-smod="${nextMod.id}">Siguiente: ${esc(nextMod.title)} →</button>` : '<span></span>'}
        </div>`;
      addConsoleButtons();
      applyGlossary($('#sMain'));
      $$('#sMain .kc').forEach(mountQuiz);
      applyHighlights();
      onModuleLoaded(m);
    }
    store.prefs.lastStudy = { m: id, b: blockId || null };
    save();
    if (!study.query) renderStudyNav();
    const target = blockId ? document.getElementById(blockId) : null;
    if (target) {
      if (query) highlightIn(target, searchTerms(query));
      if (instant) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
      else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.classList.remove('flash'); void target.offsetWidth; target.classList.add('flash');
    } else {
      window.scrollTo(0, 0);
    }
  }

  // ================================================================
  // Estudio: notas, resaltados, "entendido", glosario, imágenes, ajustes de lectura
  // ================================================================
  function refreshBlockTools(id) {
    const info = BLOCKS.get(id);
    const sec = document.getElementById(id);
    if (!info || !sec) return;
    const tools = sec.querySelector('.study-tools');
    if (tools) tools.outerHTML = blockToolsHTML(info.b);
  }

  function toggleRead(id) {
    if (store.read[id]) delete store.read[id];
    else store.read[id] = Date.now();
    store.prefs.lastStudy = { m: study.module, b: id };
    save();
    const sec = document.getElementById(id);
    if (sec) sec.classList.toggle('is-read', !!store.read[id]);
    refreshBlockTools(id);
    const m = STUDY.find(x => x.id === study.module);
    if (m && $('#sModProg')) $('#sModProg').innerHTML = modProgressHTML(moduleProgress(m));
    renderStudyNav();
    if (store.read[id] && m && moduleProgress(m).pct === 100) { toast('🎉 ¡Lección completa! Repásalo con sus tarjetas.'); autoMarkBefore(m); }
  }

  // Marca (o desmarca, si ya estaba completa) todas las secciones de la lección
  function readAll(mid) {
    const m = STUDY.find(x => x.id === mid);
    if (!m) return;
    const bs = m.blocks.filter(readable);
    const full = moduleProgress(m).pct === 100;
    bs.forEach(b => { if (full) delete store.read[b.id]; else if (!store.read[b.id]) store.read[b.id] = Date.now(); });
    // Desmarcar es el espejo de marcar: ofrece deshacer también todo lo anterior (Cancelar = solo esta lección)
    const prev = full ? STUDY.slice(0, STUDY.indexOf(m)).filter(x => moduleProgress(x).done) : [];
    const back = prev.length && confirm(`¿Desmarcar también las ${prev.length} lecciones anteriores?\n\nAceptar = sí, todo hacia atrás.\nCancelar = solo esta lección.`);
    if (back) prev.forEach(x => x.blocks.forEach(b => { delete store.read[b.id]; }));
    save();
    bs.forEach(b => { const sec = document.getElementById(b.id); if (sec) sec.classList.toggle('is-read', !full); refreshBlockTools(b.id); });
    if ($('#sModProg')) $('#sModProg').innerHTML = modProgressHTML(moduleProgress(m));
    renderStudyNav();
    const btn = document.querySelector(`[data-read-all="${mid}"]`);
    if (btn) btn.textContent = full ? '✓ Marcar lección completa' : '↺ Desmarcar lección';
    toast(full ? (back ? `Lección y ${prev.length} anteriores desmarcadas.` : 'Lección desmarcada.') : '🎉 Lección marcada como completa.');
    if (!full) autoMarkBefore(m);
  }

  // Marca como entendidas todas las lecciones que van antes de esta en el programa
  function markBefore(m) {
    const prev = STUDY.slice(0, STUDY.indexOf(m)).filter(x => moduleProgress(x).pct < 100);
    prev.forEach(x => x.blocks.filter(readable).forEach(b => { if (!store.read[b.id]) store.read[b.id] = Date.now(); }));
    return prev.length;
  }

  // Al completar una lección del programa, todo lo anterior queda listo
  function autoMarkBefore(m) {
    if (!m || !m.section || moduleProgress(m).pct < 100) return;
    const n = markBefore(m);
    if (!n) return;
    save();
    renderStudyNav();
    toast(`✓ También quedaron listas las ${n} lecciones anteriores.`);
  }

  function readBefore(mid, btn) {
    const m = STUDY.find(x => x.id === mid);
    const n = STUDY.slice(0, STUDY.indexOf(m)).filter(x => moduleProgress(x).pct < 100).length;
    if (!n || !confirm(`¿Marcar como listas las ${n} lecciones anteriores a "${m.title}"?`)) return;
    markBefore(m);
    save();
    btn.remove();
    renderStudyNav();
    toast(`✓ ${prev.length} lecciones anteriores marcadas como listas.`);
  }

  // Deshace lo anterior: deja sin marcar todas las lecciones que van antes de esta
  function unreadBefore(mid, btn) {
    const m = STUDY.find(x => x.id === mid);
    const prev = STUDY.slice(0, STUDY.indexOf(m)).filter(x => moduleProgress(x).done);
    if (!prev.length || !confirm(`¿Desmarcar las ${prev.length} lecciones anteriores a "${m.title}"? Esta lección queda como está.`)) return;
    prev.forEach(x => x.blocks.forEach(b => { delete store.read[b.id]; }));
    save();
    btn.remove();
    renderStudyNav();
    toast(`↺ ${prev.length} lecciones anteriores desmarcadas.`);
  }

  function openNoteEditor(id, append) {
    const slot = document.querySelector(`[data-note-slot="${id}"]`);
    if (!slot) return;
    const cur = (store.notes[id] && store.notes[id].t) || '';
    const val = append ? (cur ? `${cur}\n` : '') + append : cur;
    slot.innerHTML = `<div class="note-editor">
      <textarea rows="4" aria-label="Tu nota" placeholder="Escribe con tus palabras lo que entendiste. Explicarlo ayuda a recordarlo.">${esc(val)}</textarea>
      <div class="row"><button class="btn btn-sm btn-primary" data-note-save="${id}">Guardar <kbd>Ctrl</kbd>+<kbd>Enter</kbd></button>
      <button class="btn btn-sm" data-note-cancel="${id}">Cancelar</button>
      ${cur ? `<button class="btn btn-sm btn-ghost" data-note-del="${id}">Borrar nota</button>` : ''}</div></div>`;
    const ta = slot.querySelector('textarea');
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveNote(id); } });
  }

  function saveNote(id, del) {
    const slot = document.querySelector(`[data-note-slot="${id}"]`);
    const ta = slot && slot.querySelector('textarea');
    const text = del ? '' : (ta ? ta.value.trim() : '');
    const info = BLOCKS.get(id);
    if (text) store.notes[id] = { t: text, at: Date.now(), m: info ? info.m.id : study.module, title: info ? info.b.title : '' };
    else delete store.notes[id];
    save();
    if (slot) slot.innerHTML = noteHTML(id);
    renderStudyNav();
    updateStudyBadges();
    toast(text ? 'Nota guardada' : 'Nota borrada');
  }

  // Texto de una sección con un mapa a sus nodos (para encontrar un resaltado guardado)
  function blockTextMap(section) {
    let text = '';
    const map = [];
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest('.study-tools, .note-slot, button, .cx-try') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    while (walker.nextNode()) {
      map.push({ node: walker.currentNode, from: text.length });
      text += walker.currentNode.nodeValue;
    }
    return { text, map };
  }

  function findQuoteRange(section, quote) {
    const words = quote.trim().split(/\s+/).filter(Boolean).map(escRe);
    if (!words.length) return null;
    const { text, map } = blockTextMap(section);
    if (!map.length) return null;
    const m = new RegExp(words.join('\\s*'), 'i').exec(text);
    return m ? rangeFor(map, m.index, m.index + m[0].length) : null;
  }

  function applyHighlights() {
    if (!window.CSS || !CSS.highlights || typeof Highlight === 'undefined') return;
    const ranges = [];
    $$('#sMain .study-block').forEach(sec => {
      for (const q of store.hl[sec.id] || []) {
        const r = findQuoteRange(sec, q);
        if (r) ranges.push(r);
      }
    });
    if (ranges.length) CSS.highlights.set('user-hl', new Highlight(...ranges));
    else CSS.highlights.delete('user-hl');
  }

  function addHighlight(range) {
    const sec = sectionOf(range.startContainer);
    const quote = range.toString().replace(/\s+/g, ' ').trim();
    if (!sec || !quote) return;
    if (sectionOf(range.endContainer) !== sec) { toast('Resalta dentro de una misma sección'); return; }
    if (quote.length > 800) { toast('Selección muy larga: resalta frases más cortas'); return; }
    (store.hl[sec.id] = store.hl[sec.id] || []).push(quote);
    save();
    applyHighlights();
    refreshBlockTools(sec.id);
    updateStudyBadges();
    if (!window.CSS || !CSS.highlights) toast('Resaltado guardado (este navegador no puede mostrarlo; usa Chrome o Edge)');
    else toast('Resaltado guardado');
  }

  function clearHighlights(id) {
    delete store.hl[id];
    save();
    applyHighlights();
    refreshBlockTools(id);
    updateStudyBadges();
  }

  // ---------- Glosario: subraya la primera aparición de cada término por sección ----------
  let GL_RE = null;
  const GL_KEY = new Map();
  function glossaryRegex() {
    if (GL_RE) return GL_RE;
    const terms = [];
    GLOSSARY.forEach((g, i) => [g.t, ...(g.alias || [])].forEach(t => { GL_KEY.set(t, i); terms.push(t); }));
    terms.sort((a, b) => b.length - a.length);
    GL_RE = new RegExp(`(^|[^\\p{L}\\p{N}_./-])(${terms.map(escRe).join('|')})(?![\\p{L}\\p{N}_])`, 'gu');
    return GL_RE;
  }

  function applyGlossary(root) {
    if (!store.prefs.read.gloss || !GLOSSARY.length) return;
    const re = glossaryRegex();
    root.querySelectorAll('.study-block').forEach(sec => {
      const seen = new Set();
      const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, {
        acceptNode: n => n.parentElement.closest('pre, code, a, button, h1, h2, h3, h4, h5, h6, .gl, .kc-en, .study-tools, .note-slot, summary, textarea, figcaption, th')
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        let cur = node;
        while (cur && cur.nodeValue) {
          re.lastIndex = 0;
          let m, hit = null;
          while ((m = re.exec(cur.nodeValue))) {
            const key = GL_KEY.get(m[2]);
            if (key !== undefined && !seen.has(key)) { hit = { m, key }; break; }
          }
          if (!hit) break;
          const termNode = cur.splitText(hit.m.index + hit.m[1].length);
          const after = termNode.splitText(hit.m[2].length);
          const span = document.createElement('span');
          span.className = 'gl';
          span.tabIndex = 0;
          span.dataset.gl = hit.key;
          termNode.replaceWith(span);
          span.appendChild(termNode);
          seen.add(hit.key);
          cur = after;
        }
      }
    });
  }

  function showGlossaryTip(el) {
    const g = GLOSSARY[Number(el.dataset.gl)];
    const tip = $('#glTip');
    if (!g || !tip) return;
    tip.innerHTML = `<b>${esc(g.t)}</b><span>${esc(g.d)}</span>`;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const top = r.bottom + 8 + tip.offsetHeight > window.innerHeight ? r.top - tip.offsetHeight - 8 : r.bottom + 8;
    tip.style.top = `${Math.max(8, top)}px`;
    tip.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - tip.offsetWidth - 8))}px`;
  }
  const hideGlossaryTip = () => { const t = $('#glTip'); if (t) t.hidden = true; };

  // ---------- Imagen ampliada ----------
  function openLightbox(img) {
    const box = $('#lightbox');
    box.querySelector('img').src = img.src;
    const fig = img.closest('figure');
    const cap = fig && (fig.querySelector('.img-explica') || fig.querySelector('figcaption'));
    box.querySelector('.lightbox-cap').textContent = cap ? cap.textContent : '';
    box.hidden = false;
  }
  const closeLightbox = () => { $('#lightbox').hidden = true; };

  // ---------- Ajustes de lectura ----------
  function applyReadPrefs() {
    const r = store.prefs.read;
    const st = document.body.style;
    st.setProperty('--read-size', `${r.size}px`);
    st.setProperty('--read-lh', r.lh);
    st.setProperty('--read-ls', `${r.ls}em`);
    st.setProperty('--read-width', `${r.width}ch`);
    document.body.dataset.readTheme = r.theme;
    document.body.dataset.readFont = r.font;
    document.body.classList.toggle('read-focus', !!r.focus);
    document.body.classList.toggle('hide-en', !r.en);
    if (!r.ruler) $('#readRuler').hidden = true;
    const set = (sel, v) => { const el = $(sel); if (el) { if (el.type === 'checkbox') el.checked = !!v; else el.value = String(v); } };
    set('#rsLh', r.lh); set('#rsLs', r.ls); set('#rsWidth', r.width); set('#rsTheme', r.theme); set('#rsFont', r.font);
    set('#rsRuler', r.ruler); set('#rsFocus', r.focus); set('#rsGloss', r.gloss); set('#rsEn', r.en);
    const sv = $('#rsSizeVal'); if (sv) sv.textContent = r.size;
  }

  function initStudyTools() {
    const r = () => store.prefs.read;
    const bind = (sel, key, parse) => {
      const el = $(sel);
      if (!el) return;
      el.addEventListener('change', () => {
        r()[key] = el.type === 'checkbox' ? el.checked : parse(el.value);
        save();
        applyReadPrefs();
        if (key === 'gloss' && study.module) { const id = study.module; study.module = null; openModule(id); }
      });
    };
    bind('#rsLh', 'lh', Number); bind('#rsLs', 'ls', Number); bind('#rsWidth', 'width', Number);
    bind('#rsTheme', 'theme', String); bind('#rsFont', 'font', String);
    bind('#rsRuler', 'ruler'); bind('#rsFocus', 'focus'); bind('#rsGloss', 'gloss'); bind('#rsEn', 'en');
    $('#readSettings').addEventListener('click', e => {
      const b = e.target.closest('[data-rs="size"]');
      if (!b) return;
      r().size = Math.min(26, Math.max(13, r().size + Number(b.dataset.step)));
      save();
      applyReadPrefs();
    });
    $('#sCardsBtn').addEventListener('click', () => startCards(null));
    $('#sNotesBtn').addEventListener('click', renderNotesView);

    const main = $('#sMain');
    // Glosario: pasar el mouse, enfocar con Tab o tocar
    main.addEventListener('mouseover', e => { const g = e.target.closest('.gl'); if (g) showGlossaryTip(g); });
    main.addEventListener('mouseout', e => { if (e.target.closest('.gl')) hideGlossaryTip(); });
    main.addEventListener('focusin', e => { const g = e.target.closest('.gl'); if (g) showGlossaryTip(g); });
    main.addEventListener('focusout', e => { if (e.target.closest('.gl')) hideGlossaryTip(); });
    main.addEventListener('click', e => {
      const g = e.target.closest('.gl');
      if (g) { showGlossaryTip(g); return; }
      const img = e.target.closest('.study-content img, .study-content figure img');
      if (img) openLightbox(img);
    });
    window.addEventListener('scroll', hideGlossaryTip, { passive: true });
    // Guardar la sección que estás leyendo (la primera visible bajo la barra superior)
    let scrollDeb = null;
    window.addEventListener('scroll', () => {
      if (currentView !== 'study' || study.view !== 'module') return;
      clearTimeout(scrollDeb);
      scrollDeb = setTimeout(() => {
        const sec = $$('#sMain .study-block').find(el => el.getBoundingClientRect().bottom > 110);
        if (sec && study.module) { store.prefs.lastStudy = { m: study.module, b: sec.id }; save(); }
      }, 400);
    }, { passive: true });
    $('#lightbox').addEventListener('click', closeLightbox);

    // Regla de lectura: franja que sigue al mouse para no perder la línea
    const ruler = $('#readRuler');
    main.addEventListener('mousemove', e => {
      if (!store.prefs.read.ruler) return;
      const h = Math.round(store.prefs.read.size * store.prefs.read.lh * 1.25);
      const rect = main.getBoundingClientRect();
      ruler.hidden = false;
      ruler.style.height = `${h}px`;
      ruler.style.left = `${rect.left}px`;
      ruler.style.width = `${rect.width}px`;
      ruler.style.top = `${e.clientY - h / 2}px`;
    });
    main.addEventListener('mouseleave', () => { ruler.hidden = true; });
  }

  function updateStudyBadges() {
    const due = dueCards(null).length;
    const fresh = FLASH.filter(c => !store.kc[c.id]).length;
    const cb = $('#sCardsBadge');
    if (cb) {
      cb.textContent = due || fresh;
      cb.className = due ? 'badge bad' : 'badge';
      cb.title = due ? `${due} tarjetas para repasar hoy` : `${fresh} tarjetas nuevas`;
    }
    const nb = $('#sNotesBadge');
    if (nb) nb.textContent = Object.keys(store.notes).length + Object.values(store.hl).reduce((n, l) => n + l.length, 0);
  }

  // ---------- Mis notas ----------
  function renderNotesView() {
    stopTts();
    study.view = 'notes';
    const ids = new Set([...Object.keys(store.notes), ...Object.keys(store.hl)]);
    const byMod = new Map();
    for (const id of ids) {
      const info = BLOCKS.get(id);
      if (!info) continue;
      if (!byMod.has(info.m)) byMod.set(info.m, []);
      byMod.get(info.m).push(info.b);
    }
    const order = STUDY.filter(m => byMod.has(m));
    $('#sMain').innerHTML = `<div class="row"><button class="btn btn-sm" data-smod="${study.module || STUDY[0].id}">← Volver al material</button><span class="spacer"></span>
        ${ids.size ? '<button class="btn btn-sm" id="notesExport">⬇ Descargar mis notas (.md)</button>' : ''}</div>
      <h1 class="study-title">📝 Mis notas y resaltados</h1>
      <p class="muted">Releer tus propias palabras es el mejor repaso rápido antes del examen.</p>
      ${order.length ? order.map(m => `<h2 class="notes-mod">${esc(m.title)}</h2>${m.blocks.filter(b => byMod.get(m).includes(b)).map(b => `
        <div class="card notes-item">
          <div class="row"><b>${esc(b.title)}</b><span class="spacer"></span><button class="btn btn-sm btn-ghost" data-sblock="${b.id}" data-smodule="${m.id}">📖 Ir a la sección</button></div>
          ${store.notes[b.id] ? `<div class="note-text">${esc(store.notes[b.id].t).replace(/\n/g, '<br>')}</div>` : ''}
          ${(store.hl[b.id] || []).map(q => `<div class="hl-quote">🖍 «${esc(q)}»</div>`).join('')}
        </div>`).join('')}`).join('')
        : '<div class="card callout">Todavía no tienes notas. En cada sección usa <b>📝 Nota</b>, o selecciona texto y elige <b>🖍 Resaltar</b> o <b>📝 Anotar</b>.</div>'}`;
    const ex = $('#notesExport');
    if (ex) ex.onclick = () => {
      const md = order.map(m => `# ${m.title}\n\n` + m.blocks.filter(b => byMod.get(m).includes(b)).map(b =>
        `## ${b.title}\n\n${store.notes[b.id] ? store.notes[b.id].t + '\n\n' : ''}${(store.hl[b.id] || []).map(q => `> ${q}`).join('\n\n')}\n`).join('\n')).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
      a.download = `mis-notas-xsiam-${new Date().toISOString().slice(0, 10)}.md`;
      a.click();
      URL.revokeObjectURL(a.href);
    };
    window.scrollTo(0, 0);
  }

  // ---------- Tarjetas de autoevaluación (práctica de recuperación + repetición espaciada) ----------
  function rateCard(id, ok) {
    const s = store.kc[id] || (store.kc[id] = { seen: 0, ok: 0, bad: 0, box: 0, due: 0 });
    s.seen++;
    s.last = Date.now();
    if (ok) { s.ok++; s.box = Math.min(s.box + 1, 5); }
    else { s.bad++; s.box = 0; }
    s.due = Date.now() + BOX_DAYS[s.box] * DAY;
    save();
    updateStudyBadges();
  }

  const dueCards = scope => { const now = Date.now(); return FLASH.filter(c => (!scope || c.m === scope) && store.kc[c.id] && store.kc[c.id].due <= now); };
  const newCards = scope => FLASH.filter(c => (!scope || c.m === scope) && !store.kc[c.id]);

  const cards = { list: [], i: 0, opts: null, pick: null, scope: null, ok: 0, bad: 0 };

  // Alternativas de una tarjeta, en orden al azar: [{ t: texto, ok: es la correcta }]
  // t: español (lector de voz); en: inglés, que se muestra primero como en el examen
  const kcOptions = c => shuffle([{ t: c.a, en: c.aEn, ok: true }, ...c.w.map((t, i) => ({ t, en: (c.wEn || [])[i] || t, ok: false }))]);
  const kcAnswerHTML = c => `<div class="kc-en kc-ans" lang="en"><b>Answer:</b> ${mdInline(c.aEn)}</div><div class="kc-es ${c.a === c.aEn ? 'kc-same' : ''}"><b>Respuesta:</b> ${mdInline(c.a)}</div>${c.why ? `<div class="kc-why"><b>Por qué:</b> ${mdInline(c.why)}</div>` : ''}`;
  const kcOptionsHTML = (opts, pick, attr) => `<div class="options">${opts.map((o, i) => {
    const cls = pick === null ? '' : o.ok ? 'right' : i === pick ? 'wrong' : '';
    const tag = !cls ? '' : `<b class="kc-tag">${o.ok ? '✓ Correcta' : '✗ Tu respuesta'}</b>`;
    return `<button class="opt ${cls}" ${attr}="${i}" ${pick === null ? '' : 'aria-disabled="true"'}><span class="L">${i + 1}</span><span class="T"><span class="opt-en ${o.en === o.t ? '' : 'kc-en'}" lang="en">${mdInline(o.en || o.t)}</span>${o.en && o.en !== o.t ? `<span class="kc-es opt-es">${mdInline(o.t)}</span>` : ''}${tag}</span></button>`;
  }).join('')}</div>`;

  // Mini cuestionarios dentro de las lecciones
  function mountQuiz(kc) {
    kc.querySelectorAll('.kc-card').forEach(card => {
      card._opts = kcOptions(FLASH.find(c => c.id === card.dataset.kc));
      card._pick = null;
      card.classList.remove('rated-ok', 'rated-bad');
      card.querySelector('.kc-opts').innerHTML = kcOptionsHTML(card._opts, null, 'data-kc-pick');
      card.querySelector('.kc-a').hidden = true;
    });
    let foot = kc.querySelector('.kc-foot');
    if (!foot) {
      kc.insertAdjacentHTML('beforeend', '<div class="kc-foot row study-tools"><span class="kc-score" role="status"></span><span class="kc-next row"></span></div>');
      foot = kc.querySelector('.kc-foot');
    }
    foot.querySelector('.kc-score').textContent = '';
    foot.querySelector('.kc-next').innerHTML = '';
  }

  function pickQuiz(btn) {
    const card = btn.closest('.kc-card');
    if (card._pick !== null) return;
    const kc = card.closest('.kc');
    const pick = card._pick = Number(btn.dataset.kcPick);
    const ok = card._opts[pick].ok;
    // Al repetir no se vuelve a puntuar: acertar justo después de ver la respuesta no cuenta como sabida
    if (!kc._again) rateCard(card.dataset.kc, ok);
    const opts = card.querySelector('.kc-opts');
    opts.innerHTML = kcOptionsHTML(card._opts, pick, 'data-kc-pick');
    opts.querySelectorAll('.opt')[pick].focus({ preventScroll: true });
    const a = card.querySelector('.kc-a');
    a.innerHTML = kcAnswerHTML(FLASH.find(c => c.id === card.dataset.kc));
    a.hidden = false;
    card.classList.add(ok ? 'rated-ok' : 'rated-bad');
    const all = [...kc.querySelectorAll('.kc-card')];
    const done = all.filter(c => c._pick !== null).length;
    const good = all.filter(c => c.classList.contains('rated-ok')).length;
    const end = done === all.length;
    kc.querySelector('.kc-score').textContent = `${ok ? '✓ Correcto' : '✗ Incorrecto'}. ${end ? 'Resultado' : 'Llevas'}: ${good} de ${done} bien${end ? '' : ` · faltan ${all.length - done}`}.`;
    if (end) {
      const sec = kc.closest('.study-block');
      if (sec && BLOCKS.has(sec.id)) {
        if (!store.read[sec.id] && readable(BLOCKS.get(sec.id).b)) toggleRead(sec.id);
        else { store.prefs.lastStudy = { m: study.module, b: sec.id }; save(); renderStudyNav(); }
      }
      const m = STUDY.find(x => x.id === study.module);
      kc.querySelector('.kc-next').innerHTML = `<button class="btn btn-sm" data-kc-again>↻ Repetir</button>${m && m.section && usable(m).length
        ? `<button class="btn btn-sm btn-primary" data-lesson-test="${m.id}">✅ Evaluación: ${usable(m).length} preguntas</button>` : ''}`;
    }
  }

  function startCards(scope) {
    stopTts();
    const due = shuffle(dueCards(scope));
    // Primero las del resumen esencial: son las más directas para el examen
    const fresh = newCards(scope).sort((a, b) => (a.m === 'm0' ? 0 : 1) - (b.m === 'm0' ? 0 : 1));
    let list = [...due, ...fresh];
    if (!list.length) list = shuffle(FLASH.filter(c => !scope || c.m === scope)); // todo al día: repaso libre
    Object.assign(cards, { list: list.slice(0, 15), i: 0, opts: null, pick: null, scope, ok: 0, bad: 0 });
    study.view = 'cards';
    renderCard();
  }

  function renderCard() {
    const n = cards.list.length;
    const back = `<button class="btn btn-sm" data-cards-exit>← Volver al material</button>`;
    if (!n) { $('#sMain').innerHTML = `${back}<div class="card callout" style="margin-top:12px">No hay tarjetas en este módulo.</div>`; return; }
    if (cards.i >= n) {
      const p = pct(cards.ok, cards.ok + cards.bad);
      $('#sMain').innerHTML = `<div class="cards-view">${back}
        <div class="flashcard done"><div class="fc-q">Ronda terminada · ${p} % de aciertos</div>
        <p class="muted">${cards.ok} correctas · ${cards.bad} por repasar. Las que fallaste salen otra vez en la próxima ronda; las que acertaste, desde mañana.</p></div>
        <div class="row fc-actions"><button class="btn btn-primary" data-cards-start="${cards.scope || ''}">🃏 Otra ronda</button>${back}</div></div>`;
      updateStudyBadges();
      return;
    }
    const c = cards.list[cards.i];
    const mod = STUDY.find(m => m.id === c.m);
    const s = store.kc[c.id];
    cards.opts = cards.opts || kcOptions(c);
    const done = cards.pick !== null;
    $('#sMain').innerHTML = `<div class="cards-view">
      <div class="row">${back}<span class="spacer"></span><span class="faint">Tarjeta ${cards.i + 1} de ${n} · ${s ? `vista ${s.seen} ${s.seen === 1 ? 'vez' : 'veces'}` : 'nueva'}</span></div>
      <div class="dbar" style="margin:10px 0 14px"><span style="width:${pct(cards.i, n)}%;background:var(--accent)"></span></div>
      <div class="flashcard">
        <div class="fc-src faint">${esc(mod ? mod.title : '')}</div>
        <div class="fc-q kc-en" lang="en" tabindex="-1">${esc(c.qEn)}</div>
        <div class="kc-es fc-es">${esc(c.q)}</div>
        ${kcOptionsHTML(cards.opts, cards.pick, 'data-cards-pick')}
        ${done ? `<div class="fc-a" role="status"><b>${cards.opts[cards.pick].ok ? '✓ ¡Correcto!' : '✗ No era esa. Saldrá otra vez.'}</b> ${kcAnswerHTML(c)}</div>` : ''}
      </div>
      <div class="row fc-actions">
        ${done ? `<button class="btn btn-primary" data-cards-next>${cards.i + 1 < n ? 'Siguiente' : 'Ver resultado'} → <kbd>Enter</kbd></button>` : ''}
        <button class="btn btn-ghost" data-cards-speak>🔊 Escuchar</button>
        <button class="btn btn-ghost" data-sblock="${c.b}" data-smodule="${c.m}">📖 Ver en el material</button>
      </div>
      <p class="faint" style="margin-top:12px">Piensa tu respuesta antes de leer las alternativas. Teclas <kbd>1</kbd> a <kbd>${cards.opts.length}</kbd> para elegir.</p>
    </div>`;
    if (!done) window.scrollTo(0, 0);
    $(done ? '[data-cards-next]' : '.flashcard .fc-q').focus();
  }

  function cardsAction(act, val) {
    if (act === 'pick') {
      if (cards.pick !== null || !cards.opts[val]) return;
      cards.pick = Number(val);
      const ok = cards.opts[val].ok;
      rateCard(cards.list[cards.i].id, ok);
      if (ok) cards.ok++; else cards.bad++;
      renderCard();
      speakCard(true);
    } else if (act === 'next') {
      stopTts();
      cards.i++;
      cards.opts = cards.pick = null;
      renderCard();
    } else if (act === 'speak') speakCard(cards.pick !== null);
  }

  function speakCard(answerOnly) {
    const c = cards.list[cards.i];
    if (!c) return;
    speakPlain(answerOnly ? `${cards.opts[cards.pick].ok ? 'Correcto' : 'No era esa'}. Respuesta: ${c.a}` : `${c.q} ${cards.opts.map((o, i) => `Opción ${i + 1}: ${o.t}`).join('. ')}`);
  }

  // Lectura simple de un texto suelto (tarjetas): misma voz, velocidad y pronunciación que el lector
  function speakPlain(text) {
    if (!tts.supported) return;
    stopTts();
    const u = new SpeechSynthesisUtterance(prepareTextForSpeech(text));
    u.rate = tts.rate;
    if (tts.voice) { u.voice = tts.voice; u.lang = tts.voice.lang; } else u.lang = 'es-MX';
    tts.currentUtterance = u;
    window.speechSynthesis.speak(u);
  }

  // Clics de la pestaña Estudio que no son de navegación. Devuelve true si lo atendió.
  function studyClick(t) {
    const d = t.dataset;
    if (d.readToggle) { toggleRead(d.readToggle); return true; }
    if (d.readAll) { readAll(d.readAll); return true; }
    if (d.readBefore) { readBefore(d.readBefore, t); return true; }
    if (d.unreadBefore) { unreadBefore(d.unreadBefore, t); return true; }
    if (d.noteEdit) { openNoteEditor(d.noteEdit); return true; }
    if (d.noteSave) { saveNote(d.noteSave); return true; }
    if (d.noteDel) { saveNote(d.noteDel, true); return true; }
    if (d.noteCancel) { const s = document.querySelector(`[data-note-slot="${d.noteCancel}"]`); if (s) s.innerHTML = noteHTML(d.noteCancel); return true; }
    if (d.hlClear) { clearHighlights(d.hlClear); return true; }
    if (d.kcPick) { pickQuiz(t); return true; }
    if (d.kcAgain !== undefined) {
      const kc = t.closest('.kc');
      kc._again = true;
      mountQuiz(kc);
      kc.scrollIntoView({ block: 'center' });
      kc.querySelector('.opt').focus({ preventScroll: true });
      return true;
    }
    if (d.cardsStart !== undefined) { startCards(d.cardsStart || null); return true; }
    if (d.cardsExit !== undefined) { const id = study.module || STUDY[0].id; study.module = null; openModule(id); return true; }
    if (d.cardsPick) { cardsAction('pick', d.cardsPick); return true; }
    if (d.cardsNext !== undefined) { cardsAction('next'); return true; }
    if (d.cardsSpeak !== undefined) { cardsAction('speak'); return true; }
    return false;
  }

  function highlightIn(el, terms) {
    if (!terms.length) return;
    el.querySelectorAll('mark').forEach(mk => mk.replaceWith(document.createTextNode(mk.textContent)));
    el.normalize();
    const src = `(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`;
    const re = new RegExp(src, 'gi');
    const reTest = new RegExp(src, 'i'); // sin 'g' para que test() no arrastre lastIndex
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (reTest.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
    nodes.slice(0, 200).forEach(n => {
      const span = document.createElement('span');
      span.innerHTML = esc(n.nodeValue).replace(re, '<mark>$1</mark>');
      n.replaceWith(...span.childNodes);
    });
  }

  // Desde una pregunta: abre Estudio filtrado por dominio y buscando el subtema
  // Abre directo la sección del Resumen esencial de ese subtema y deja la búsqueda lista para ir al material largo
  function openStudyFor(sub, domain) {
    study.domain = domain ? String(domain) : 'all';
    study.query = SUB_QUERY[sub] || SUB_NAMES[sub] || '';
    show('study');
    $('#sQuery').value = study.query;
    const summary = STUDY.find(m => m.curated);
    const re = new RegExp('^' + escRe(sub) + '(?![0-9])|^[0-9][.][0-9] y ' + escRe(sub) + '(?![0-9])');
    const block = summary && summary.blocks.find(b => re.test(b.title));
    if (block) {
      openModule(summary.id, block.id);
      toast(`Resumen de ${sub}. A la izquierda tienes el material completo de este tema.`);
    } else {
      toast(`Buscando material de ${sub} · ${SUB_NAMES[sub] || ''}`);
    }
    renderStudyNav();
  }

  // ================================================================
  // Accesibilidad: Modo de lectura y tipografía para dislexia
  // ================================================================
  function initDyslexia() {
    const isDyslexic = !!(store.prefs && store.prefs.dyslexicFont);
    applyDyslexiaMode(isDyslexic, false);
    const btn = $('#btnDyslexia');
    if (btn) {
      btn.addEventListener('click', () => {
        store.prefs = store.prefs || {};
        store.prefs.dyslexicFont = !store.prefs.dyslexicFont;
        save();
        applyDyslexiaMode(store.prefs.dyslexicFont, true);
      });
    }
  }

  function applyDyslexiaMode(enable, showToastNotification) {
    document.body.classList.toggle('dyslexia-font', enable);
    const btn = $('#btnDyslexia');
    if (btn) {
      btn.classList.toggle('btn-primary', enable);
      btn.classList.toggle('on', enable);
      btn.setAttribute('aria-pressed', enable ? 'true' : 'false');
      btn.textContent = enable ? '🔤 Dislexia: ON' : '🔤 Dislexia: OFF';
    }
    if (showToastNotification) {
      toast(enable ? 'Fuente y espaciado para dislexia activados' : 'Tipografía estándar restaurada');
    }
  }

  // ================================================================
  // Texto a Voz (TTS - Speech Synthesis) para Material de Estudio
  // ================================================================
  const tts = {
    supported: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
    speaking: false,
    paused: false,
    module: null,
    blocks: [],
    blockIndex: 0,
    rate: 1.0,
    voice: null,
    currentUtterance: null,
    session: 0,
    stopAt: null,
    following: true,
    heard: 0,       // segundos leídos desde la última pausa de atención
    mark: null,     // dónde empezó ese tramo: { blockIndex, node, offset }
    recent: [],     // últimas frases leídas
    check: null     // pausa de atención abierta: { job, i }
  };

  function initTts() {
    if (!tts.supported) {
      const bar = $('#studyTtsBar');
      if (bar) bar.style.display = 'none';
      return;
    }

    initFocus();
    // Cargar velocidad guardada en las preferencias
    if (store.prefs && store.prefs.ttsRate) {
      tts.rate = parseFloat(store.prefs.ttsRate) || 1.0;
      const rateSelect = $('#ttsRateSelect');
      // Comparación numérica: 1.0 guardado se serializa "1" y no calzaba con la opción "1.0"
      const opt = rateSelect && [...rateSelect.options].find(o => parseFloat(o.value) === tts.rate);
      if (opt) rateSelect.value = opt.value;
    }

    // Doble clic sobre una palabra del material: leer desde ahí
    $('#sMain').addEventListener('dblclick', speakFromPoint);
    // Seleccionar texto: botonera para leer solo eso o partir desde ahí
    initSelectionReader();

    // Inicializar voces del sintetizador
    populateVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }

    // Controles de la barra superior del reproductor
    $('#ttsPlayBtn').addEventListener('click', toggleTtsPlay);
    $('#ttsStopBtn').addEventListener('click', stopTts);
    $('#ttsGoBtn').addEventListener('click', () => scrollToReading());
    $('#ttsBackPill').addEventListener('click', () => scrollToReading());
    let pillDeb = null;
    window.addEventListener('scroll', () => { clearTimeout(pillDeb); pillDeb = setTimeout(updateReadingPill, 120); }, { passive: true });
    $('#ttsPrevBtn').addEventListener('click', prevTtsBlock);
    $('#ttsNextBtn').addEventListener('click', nextTtsBlock);

    // Ajuste dinámico de velocidad de lectura
    $('#ttsRateSelect').addEventListener('change', e => {
      const newRate = parseFloat(e.target.value) || 1.0;
      tts.rate = newRate;
      store.prefs = store.prefs || {};
      store.prefs.ttsRate = newRate;
      save();
      // Si la voz está sonando, relanza la sección actual a la nueva velocidad
      if (tts.speaking && !tts.paused) {
        speakCurrentBlock();
      }
    });

    // Selección de voz sintética
    $('#ttsVoiceSelect').addEventListener('change', e => {
      const uri = e.target.value;
      store.prefs = store.prefs || {};
      store.prefs.ttsVoice = uri;
      save();
      const voices = window.speechSynthesis.getVoices();
      tts.voice = voices.find(v => v.voiceURI === uri) || null;
      if (tts.speaking && !tts.paused) {
        speakCurrentBlock();
      }
    });

    // Control para activar/desactivar optimización fonética de inglés
    const phoneticCheck = $('#ttsPhoneticCheck');
    if (phoneticCheck) {
      phoneticCheck.checked = !(store.prefs && store.prefs.ttsPhonetic === false);
      phoneticCheck.addEventListener('change', e => {
        store.prefs = store.prefs || {};
        store.prefs.ttsPhonetic = e.target.checked;
        save();
        if (tts.speaking && !tts.paused) {
          speakCurrentBlock();
        }
      });
    }
  }

  function populateVoices() {
    if (!tts.supported) return;
    const select = $('#ttsVoiceSelect');
    if (!select) return;
    const all = window.speechSynthesis.getVoices();
    if (!all.length) return;

    // Solo español (Latinoamérica y España) e inglés (EE. UU. y Reino Unido); el resto se descarta
    const groups = TTS_VOICE_GROUPS.map(g => ({
      ...g,
      voices: all.filter(v => g.match(voiceRegion(v))).sort(compareVoices),
    }));
    const voices = groups.flatMap(g => g.voices);

    select.innerHTML = groups.filter(g => g.voices.length).map(g =>
      `<optgroup label="${esc(g.label)}">${g.voices.map(v => `<option value="${esc(v.voiceURI)}">${esc(voiceLabel(v))}</option>`).join('')}</optgroup>`
    ).join('') || '<option value="">Predeterminada del navegador</option>';

    // Restaurar selección previa guardada o usar la mejor voz latina disponible
    const savedUri = store.prefs && store.prefs.ttsVoice;
    tts.voice = voices.find(v => v.voiceURI === savedUri) || voices[0] || null;
    if (tts.voice) select.value = tts.voice.voiceURI;
  }

  const LATAM_REGIONS = ['CL', 'MX', 'US', '419', 'AR', 'CO', 'PE', 'VE', 'UY', 'PY', 'BO', 'EC', 'GT', 'CR', 'PA', 'DO', 'PR', 'SV', 'HN', 'NI', 'CU'];
  const REGION_NAMES = {
    'es-CL': 'Chile', 'es-MX': 'México', 'es-US': 'EE. UU.', 'es-419': 'Latinoamérica', 'es-AR': 'Argentina', 'es-CO': 'Colombia',
    'es-PE': 'Perú', 'es-VE': 'Venezuela', 'es-UY': 'Uruguay', 'es-PY': 'Paraguay', 'es-BO': 'Bolivia', 'es-EC': 'Ecuador',
    'es-GT': 'Guatemala', 'es-CR': 'Costa Rica', 'es-PA': 'Panamá', 'es-DO': 'Rep. Dominicana', 'es-PR': 'Puerto Rico',
    'es-SV': 'El Salvador', 'es-HN': 'Honduras', 'es-NI': 'Nicaragua', 'es-CU': 'Cuba', 'es-ES': 'España',
    'en-US': 'EE. UU.', 'en-GB': 'Reino Unido',
  };
  const TTS_VOICE_GROUPS = [
    { label: 'Español latino (recomendadas)', match: r => r.lang === 'es' && LATAM_REGIONS.includes(r.region) },
    { label: 'Español de España', match: r => r.lang === 'es' && r.region === 'ES' },
    { label: 'Inglés', match: r => r.lang === 'en' && (r.region === 'US' || r.region === 'GB') },
  ];

  // "es_MX" / "es-mx" → { lang: 'es', region: 'MX' }
  function voiceRegion(v) {
    const [lang = '', region = ''] = (v.lang || '').replace('_', '-').split('-');
    return { lang: lang.toLowerCase(), region: region.toUpperCase(), tag: `${lang.toLowerCase()}-${region.toUpperCase()}` };
  }

  // Voces neuronales ("Natural"/"Online"/Google) suenan mucho mejor que las SAPI locales
  const isNaturalVoice = v => /natural|online|neural|google/i.test(v.name);

  function compareVoices(a, b) {
    const ra = voiceRegion(a), rb = voiceRegion(b);
    const ia = LATAM_REGIONS.indexOf(ra.region), ib = LATAM_REGIONS.indexOf(rb.region);
    if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    if (isNaturalVoice(a) !== isNaturalVoice(b)) return isNaturalVoice(a) ? -1 : 1;
    return a.name.localeCompare(b.name);
  }

  // "Microsoft Catalina Online (Natural) - Spanish (Chile)" → "Catalina · Chile ★"
  function voiceLabel(v) {
    const r = voiceRegion(v);
    const name = v.name.replace(/^(Microsoft|Google)\s+/i, '').replace(/\s*\(.*$|\s+-\s+.*$|\s+Online.*$|\s+Desktop.*$/i, '').trim() || v.name;
    return `${name} · ${REGION_NAMES[r.tag] || r.tag}${isNaturalVoice(v) ? ' ★' : ''}`;
  }

  function onModuleLoaded(m) {
    if (!tts.supported) return;
    // Si el usuario cambia de módulo, cancelamos cualquier narración activa
    if (tts.module !== m.id) {
      stopTts();
      tts.module = m.id;
    }
    // Filtrar secciones con contenido de texto legible
    tts.blocks = m.blocks.filter(readable);
    tts.blockIndex = 0;
    updateTtsUi();
  }

  function updateTtsUi() {
    const playBtn = $('#ttsPlayBtn');
    const stopBtn = $('#ttsStopBtn');
    const prevBtn = $('#ttsPrevBtn');
    const nextBtn = $('#ttsNextBtn');
    const badge = $('#ttsBadge');
    const title = $('#ttsTitle');
    const detail = $('#ttsDetail');
    const bar = $('#studyTtsBar');

    if (!bar) return;
    window.FocusSound.play(tts.speaking && !tts.paused);

    if (tts.speaking) {
      bar.classList.add('active-speaking');
      stopBtn.disabled = false;
      $('#ttsGoBtn').disabled = false;
      prevBtn.disabled = tts.blockIndex <= 0;
      nextBtn.disabled = tts.blockIndex >= tts.blocks.length - 1;

      if (tts.paused) {
        playBtn.textContent = '▶ Reanudar';
        playBtn.className = 'btn btn-sm btn-primary';
        badge.textContent = 'Pausado';
        badge.className = 'badge warn';
      } else {
        playBtn.textContent = '⏸ Pausar';
        playBtn.className = 'btn btn-sm btn-ghost';
        badge.textContent = 'Leyendo';
        badge.className = 'badge ok';
      }

      const curr = tts.blocks[tts.blockIndex];
      if (curr) {
        title.textContent = curr.title && curr.title !== 'Introducción' ? curr.title : 'Lectura en curso';
        detail.textContent = `Sección ${tts.blockIndex + 1} de ${tts.blocks.length} · Velocidad: ${tts.rate}x`;
      }
    } else {
      bar.classList.remove('active-speaking');
      playBtn.textContent = '▶ Escuchar';
      playBtn.className = 'btn btn-sm btn-primary';
      stopBtn.disabled = true;
      $('#ttsGoBtn').disabled = true;
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      badge.textContent = 'Inactivo';
      badge.className = 'badge';

      const currentMod = STUDY.find(x => x.id === study.module);
      title.textContent = currentMod ? currentMod.title : 'Lector de voz para estudio';
      detail.textContent = `${tts.blocks.length} secciones disponibles`;
      clearHighlightTtsBlock();
    }
  }

  function toggleTtsPlay() {
    if (!tts.supported) return;
    window.FocusSound.unlock();
    if (tts.speaking) {
      if (tts.check) return resumeFocus(false);
      if (tts.paused) {
        window.speechSynthesis.resume();
        tts.paused = false;
        if (tts.lastRange && !readingVisible(tts.lastRange)) scrollToReading();
        tts.following = true;
        updateTtsUi();
      } else {
        window.speechSynthesis.pause();
        tts.paused = true;
        updateTtsUi();
      }
    } else {
      if (!tts.blocks.length) {
        toast('No hay contenido legible en este módulo');
        return;
      }
      tts.speaking = true;
      tts.paused = false;
      tts.blockIndex = 0;
      tts.stopAt = null;
      speakCurrentBlock();
    }
  }

  function stopTts() {
    if (!tts.supported) return;
    tts.lastRange = null;
    const pill = $('#ttsBackPill');
    if (pill) pill.hidden = true;
    tts.session++;
    tts.stopAt = null;
    closeFocus();
    window.speechSynthesis.cancel();
    tts.speaking = false;
    tts.paused = false;
    clearHighlightTtsBlock();
    updateTtsUi();
  }

  function prevTtsBlock() {
    tts.stopAt = null;
    if (tts.blockIndex > 0) {
      tts.blockIndex--;
      speakCurrentBlock();
    }
  }

  function nextTtsBlock() {
    tts.stopAt = null;
    if (tts.blockIndex < tts.blocks.length - 1) {
      tts.blockIndex++;
      speakCurrentBlock();
    } else {
      stopTts();
      toast('Lectura del módulo finalizada');
    }
  }

  // ================================================================
  // Normalizador y optimizador fonético para TTS (Español + Términos en inglés)
  // Limpia sintaxis ruidosa y adapta términos en inglés para pronunciación fluida
  // ================================================================
  function prepareTextForSpeech(rawText, title) {
    if (!rawText) return '';
    // block.text ya empieza con el título (build_study.js lo antepone); se separa con una pausa
    // en vez de volver a anteponerlo, que era lo que hacía leer los títulos dos veces
    let text = rawText;
    if (title && text.startsWith(title)) {
      text = title === 'Introducción' ? text.slice(title.length) : `${title}. ${text.slice(title.length)}`;
    }

    // "100 000" → "100000": con el espacio, la voz decía "cien cero cero cero"
    text = text.replace(/(?<![\d.,])\d{1,3}(?:[ \u00a0\u2009\u202f]000)+(?![\d.,]\d|\d)/g, n => n.replace(/\D/g, ''));

    // 1. Limpieza de URLs y rutas de archivos para evitar deletreos incómodos
    text = text.replace(/https?:\/\/[^\s)]+/gi, ' enlace a la documentación ');
    // Rutas de menú "Settings > Configurations > General": pausa corta en vez de "mayor que"
    text = text.replace(/\s*>\s*(?=[A-ZÁÉÍÓÚ+])/g, ', ');
    // Abreviaturas que la voz confunde con fin de frase o deletrea
    text = text.replace(/\betc\./gi, 'etcétera').replace(/\be\.g\./gi, 'por ejemplo').replace(/\bi\.e\./gi, 'es decir');
    text = text.replace(/(\/|\.\.\/)[a-zA-Z0-9_\-\.\/]+\.(png|jpg|jpeg|webp|pdf|md)/gi, ' ');

    // 2. Decodificación y limpieza de entidades y caracteres residuales
    text = text.replace(/&amp;/g, ' y ')
               .replace(/&lt;/g, ' menor que ')
               .replace(/&gt;/g, ' mayor que ')
               .replace(/&quot;/g, ' ')
               .replace(/&#39;/g, ' ')
               .replace(/\|/g, ', ')                       // Evitar lectura de "barra vertical" en tablas
               .replace(/!=/g, ' distinto de ')
               .replace(/==/g, ' igual a ')
               .replace(/>=/g, ' mayor o igual que ')
               .replace(/<=/g, ' menor o igual que ')
               .replace(/->|→/g, ' pasa a ')
               .replace(/›/g, ' en ')
               .replace(/[*_#`~[\]]/g, ' ')
               .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}️‍]/gu, ' ') // emojis: algunas voces los leen ("chincheta")
               .replace(/\s+/g, ' ');

    // 3. Adaptación fonética para términos en inglés en sintetizadores en español
    //    (con una voz en inglés los términos ya suenan bien y la adaptación los estropearía)
    const isEnglishVoice = tts.voice && voiceRegion(tts.voice).lang === 'en';
    const usePhonetic = !isEnglishVoice && !(store.prefs && store.prefs.ttsPhonetic === false);
    if (usePhonetic) {
      const PHONETIC_MAP = [
        // Siglas y marcas de Palo Alto Networks y ciberseguridad
        [/\bCortex XSIAM\b/gi, 'Cortex Éxiam'],
        [/\bXSIAM\b/gi, 'Éxiam'],
        [/\bCortex XDR\b/gi, 'Cortex Ex-D-R'],
        [/\bXDR Pro\b/gi, 'Ex-D-R Pro'],
        [/\bXDR\b/gi, 'Ex-D-R'],
        [/\bXQL Helper\b/gi, 'Ex-Q-L Jélper'],
        [/\bXQL\b/gi, 'Ex-Q-L'],
        [/\bXDM\b/gi, 'Ex-D-M'],
        [/\bBIOCs?\b/gi, 'B-Ioc'],
        [/\bIOCs?\b/gi, 'I-O-C'],
        [/\bITDR\b/gi, 'I-T-D-R'],
        [/\bASM\b/gi, 'A-S-M'],
        [/\bTIM\b/gi, 'Tim'],
        [/\bCGO\b/gi, 'C-G-O'],
        [/\bEDR\b/gi, 'E-D-R'],
        [/\bSIEM\b/gi, 'Siem'],
        [/\bSOAR\b/gi, 'Soar'],
        [/\bSOC\b/gi, 'Soc'],
        [/\bMITRE ATT&CK\b/gi, 'Mitre Attack'],
        [/\bATT&CK\b/gi, 'Attack'],
        [/\bPearson VUE\b/gi, 'Píerson Viu'],
        [/\bWildFire\b/gi, 'Uáild-fair'],

        // Componentes centrales y arquitectura
        [/\bData stitching\b/g, 'Deita stíching'],
        [/\bdata stitching\b/g, 'deita stíching'],
        [/\bAlert grouping\b/g, 'Alért grúping'],
        [/\balert grouping\b/g, 'alért grúping'],
        [/\bLive Terminal\b/gi, 'Láiv Términal'],
        [/\bPlayground\b/gi, 'Pleigraund'],
        [/\bPlaybooks?\b/gi, 'Pleibuk'],
        [/\bsub-playbooks?\b/gi, 'sub-pleibuk'],
        [/\bEndpoints?\b/gi, 'End-point'],
        [/\bDatasets?\b/gi, 'Deitaset'],
        [/\bThreat Hunting\b/gi, 'Zret Jánting'],
        [/\bThreat Response Center\b/gi, 'Zret Rispóns Sénter'],
        [/\bAttack Surface Threat Response Center\b/gi, 'Atack Sérfes Zret Rispóns Sénter'],
        [/\bAttack Surface Management\b/gi, 'Atack Sérfes Mánashment'],
        [/\bAttack Surface\b/gi, 'Atack Sérfes'],
        [/\bWar Room\b/gi, 'Guor Rum'],
        [/\bKey Assets?\b/gi, 'Ki Áset'],
        [/\bBroker VM\b/gi, 'Bróker V-M'],
        [/\bBlueprints?\b/gi, 'Blúprint'],

        // Estados de incidentes y agentes
        [/\bNew, Under Investigation y Resolved\b/gi, 'Niú, Ánder investiguéishon y Risólvd'],
        [/\bNew\b/g, 'Niú'],
        [/\bResolved\b/gi, 'Risólvd'],
        [/\bClosed\b/gi, 'Clousd'],
        [/\bPending\b/gi, 'Pénding'],
        [/\bEscalated\b/gi, 'Escaléited'],
        [/\bConnection Lost\b/gi, 'Conékshon lost'],
        [/\bConnected\b/gi, 'Conékted'],
        [/\bDisconnected\b/gi, 'Disconékted'],
        [/\bUninstalled\b/gi, 'An-instóld'],
        [/\bVDI Pending Login\b/gi, 'V-D-I pénding lógin'],
        [/\bOffline\b/gi, 'Óflain'],
        [/\bOnline\b/gi, 'Ónlain'],
        [/\bMalware\b/gi, 'Málwer'],
        [/\bFirewall(s)?\b/gi, 'Fáier-uol$1'],

        // Términos operativos y forenses
        [/\bFeatured fields?\b/gi, 'Fíchurd filds'],
        [/\bStarring\b/gi, 'Estárring'],
        [/\bstarring\b/gi, 'estárring'],
        [/\bScoring\b/gi, 'Escóring'],
        [/\bscoring\b/gi, 'escóring'],
        [/\bScheduled queries\b/gi, 'Esquediuld cuéris'],
        [/\bscheduled queries\b/gi, 'esquediuld cuéris'],
        [/\bScheduled query\b/gi, 'Esquediuld cuéri'],
        [/\bscheduled query\b/gi, 'esquediuld cuéri'],
        [/\bQuery Library\b/gi, 'Cuéri Láibrari'],
        [/\bCausality chain\b/gi, 'Causaliti chein'],
        [/\bCausality Group Owner\b/gi, 'Causaliti Grup Óuner'],
        [/\bTimeline\b/gi, 'Táimlain'],
        [/\bPhishing\b/gi, 'Físhing'],
        [/\bphishing\b/gi, 'físhing'],
        [/\bMalware scan\b/gi, 'Málwer escán'],
        [/\bmalware scan\b/gi, 'málwer escán'],
        [/\bFile retrieval\b/gi, 'Fáil ritríval'],
        [/\bfile retrieval\b/gi, 'fáil ritríval'],
        [/\bHot storage\b/gi, 'Jot stóradsh'],
        [/\bhot storage\b/gi, 'jot stóradsh'],
        [/\bCold storage\b/gi, 'Cold stóradsh'],
        [/\bcold storage\b/gi, 'cold stóradsh'],
        [/\bFeeds?\b/gi, 'Fid'],
        [/\bLeads?\b/gi, 'Lid'],
        [/\bTriage\b/gi, 'Triásh'],
        [/\btriage\b/gi, 'triásh'],
        [/\bBypass\b/gi, 'Báipas'],
        [/\bbypass\b/gi, 'báipas'],
        [/\bPayloads?\b/gi, 'Péiloud'],
        [/\bHashes?\b/gi, 'Jash'],
        [/\braw\b/gi, 'ro'],
        [/\bActive Directory\b/gi, 'Áctiv Directori'],
        [/\bPowerShell\b/gi, 'Páuer-shel'],
        [/\bLSASS\b/gi, 'Ele-sass'],
        [/\bMimikatz\b/gi, 'Mímicatz'],
        [/\bBrain dumps?\b/gi, 'Brein damp'],
        [/\bPractice exams?\b/gi, 'Práctis ecsam'],

        // Abreviaciones comunes
        [/\bvs\.?\b/gi, 'versus'],
        [/\bej:|\bej\./gi, 'por ejemplo, '],
        [/\bp\.?\s*ej\.?/gi, 'por ejemplo, '],
        [/\bUSD (\d+)/gi, '$1 dólares'],
        [/\b(\d+)%\b/g, '$1 por ciento'],
        [/\bN1\/N2\/N3\b/gi, 'Nivel 1, Nivel 2 o Nivel 3'],
        [/\bN1\/N2\b/gi, 'Nivel 1 o Nivel 2']
      ];

      for (const [re, rep] of PHONETIC_MAP) {
        text = text.replace(re, rep);
      }
    }

    return text.trim();
  }

  // from = { node, offset }: lectura parcial desde un punto (doble clic o texto seleccionado).
  // tts.stopAt = { blockIndex, node, offset }: punto donde terminar ("Leer selección")
  // auto = true: pasa sola a la sección siguiente (no reinicia la cuenta de la pausa de atención)
  function speakCurrentBlock(from, auto) {
    if (!tts.supported || !tts.blocks.length) return;
    closeFocus();
    if (!auto) Object.assign(tts, { heard: 0, mark: null, recent: [] });
    window.speechSynthesis.cancel();

    const block = tts.blocks[tts.blockIndex];
    const section = block && document.getElementById(block.id);
    if (!section) {
      stopTts();
      return;
    }

    highlightTtsBlock(block.id, !from);

    // Se lee el texto tal como se ve en pantalla, con un mapa a sus nodos para resaltar la frase en curso
    const { text, map } = sectionSpeechText(section);
    const start = from ? indexAtPoint(map, text.length, from.node, from.offset) : 0;
    const stopAt = tts.stopAt && tts.stopAt.blockIndex === tts.blockIndex ? tts.stopAt : null;
    const stop = stopAt ? indexAtPoint(map, text.length, stopAt.node, stopAt.offset) : text.length;
    // Se corta también donde empieza y termina cada figura: una frase no mezcla la explicación con el párrafo vecino
    const end = Math.max(start, stop);
    const cuts = map.filter((e, k) => k && e.from > start && e.from < end && figureOf(e.node) !== figureOf(map[k - 1].node)).map(e => e.from);
    const chunks = [start, ...cuts].flatMap((p, k) => splitForSpeech(text.slice(p, k < cuts.length ? cuts[k] : end)).map(([a, b]) => [a + p, b + p]));

    // Cada lectura tiene su número de sesión: cancel() dispara onend/onerror de la locución
    // anterior y, sin esta marca, ese evento tardío avanzaba de sección y se saltaba contenido
    const job = { session: ++tts.session, text, map, chunks };
    // Al partir desde una palabra dentro de la figura, el usuario ya la está mirando: sin espera previa
    job.fig = from && chunks.length ? figureAt(job, 0) : null;
    tts.speaking = true;
    tts.paused = false;
    tts.following = true;
    updateTtsUi();
    speakChunk(job, 0);
  }

  // ---------- Concentración: sonido de fondo y pausas de atención ----------
  const focusPrefs = () => store.prefs.focus;

  function askFocus(job, i) {
    tts.check = { job, i };
    tts.paused = true;
    updateTtsUi();
    window.FocusSound.bell();
    const d = $('#focusCheck');
    $('#focusRecent').textContent = tts.recent.join(' ');
    d.querySelector('details').open = false;
    document.title = '⏸ ¿Sigues ahí? · XSIAM Analyst Lab'; // se ve aunque estés en otra pestaña
    if (!d.open) d.showModal();
  }

  function closeFocus() {
    tts.check = null;
    const d = $('#focusCheck');
    if (d.open) d.close();
  }

  function resumeFocus(again) {
    const { job, i } = tts.check, mark = tts.mark;
    closeFocus();
    if (again && mark && mark.node.isConnected) {
      tts.blockIndex = mark.blockIndex;
      speakCurrentBlock(mark);
      return;
    }
    Object.assign(tts, { heard: 0, mark: null, recent: [], paused: false, following: true });
    updateTtsUi();
    speakChunk(job, i);
  }

  function initFocus() {
    const f = focusPrefs(), snd = window.FocusSound;
    $('#focusSound').value = f.sound; $('#focusVol').value = f.vol; $('#focusEvery').value = String(f.check);
    const apply = () => { snd.set(f.sound, f.vol / 100); $('#focusVol').disabled = f.sound === 'off'; };
    apply();
    let preview = null;
    const changed = () => {
      f.sound = $('#focusSound').value; f.vol = Number($('#focusVol').value); f.check = Number($('#focusEvery').value);
      save(); apply();
    };
    // Si no se está leyendo, suena unos segundos para poder elegir
    const listen = () => {
      changed();
      clearTimeout(preview);
      snd.play(true);
      preview = setTimeout(() => snd.play(tts.speaking && !tts.paused), 4000);
    };
    $('#focusSound').addEventListener('change', listen);
    $('#focusVol').addEventListener('input', listen);
    $('#focusEvery').addEventListener('change', changed);
    $('#focusYes').addEventListener('click', () => resumeFocus(false));
    $('#focusAgain').addEventListener('click', () => resumeFocus(true));
    // Esc cierra el aviso y deja la lectura en pausa; "Reanudar" la continúa
    $('#focusCheck').addEventListener('close', () => { document.title = PAGE_TITLE; });
  }
  const PAGE_TITLE = document.title;


  // Lo que no se lee en voz alta: botones, respuestas ocultas, textos en inglés (la voz en español los
  // pronuncia mal), el editor de notas y las transcripciones de imágenes cerradas
  const TTS_SKIP = 'button, .cx-try, .study-tools, .kc-en, [hidden], .note-editor, .img-text-note, summary, textarea';
  // Elementos de bloque: al pasar de uno a otro se agrega una pausa (punto) si el texto no la tenía
  const TTS_BLOCK = 'p, li, td, th, h1, h2, h3, h4, h5, h6, figcaption, blockquote, pre, .callout-study, .kc-q, .kc-es, .kc-a > div, .note-text, details > p, .hl-quote';

  function sectionSpeechText(section) {
    let text = '';
    let prevBlock = null;
    const map = [];
    const body = document.body;
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT, {
      acceptNode: n => {
        const el = n.parentElement;
        if (el.closest(TTS_SKIP)) return NodeFilter.FILTER_REJECT;
        const det = el.closest('details');
        if (det && !det.open) return NodeFilter.FILTER_REJECT;
        if (body.classList.contains('hide-en') && el.closest('[lang="en"]')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (!n.nodeValue.trim()) continue;
      const block = n.parentElement.closest(TTS_BLOCK);
      if (text) {
        if (block !== prevBlock) {
          // Cambio de párrafo, ítem, celda o título: pausa natural (antes se leía todo seguido)
          text += /[.!?:;]\s*$/.test(text) ? ' ' : '. ';
        } else if (!/\s$/.test(text) && !/^[\s,.;:)]/.test(n.nodeValue)) {
          // Mismo párrafo partido en nodos (negritas, términos del glosario): se une tal cual se ve
          const prevEl = map[map.length - 1].node.parentElement;
          if (prevEl.closest('td, th') !== n.parentElement.closest('td, th')) text += ' ';
        }
      }
      prevBlock = block;
      map.push({ node: n, from: text.length });
      text += n.nodeValue;
    }
    return { text, map };
  }

  // Posición en el texto de la sección de un punto del DOM. Una selección (triple clic, arrastre
  // entre párrafos) puede empezar o terminar en un elemento y no en un nodo de texto.
  function indexAtPoint(map, textLen, container, offset) {
    if (!container) return textLen;
    const e = map.find(x => x.node === container);
    if (e) return e.from + offset;
    const p = document.createRange();
    p.setStart(container, offset);
    const next = map.find(x => p.comparePoint(x.node, 0) >= 0);
    return next ? next.from : textLen;
  }

  const sectionOf = node => node && (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement).closest('.study-block');

  // only = true: lee solo lo seleccionado; false: parte en la selección y sigue con el resto
  function readRange(range, only) {
    const idx = tts.blocks.findIndex(b => b.id === (sectionOf(range.startContainer) || {}).id);
    if (idx === -1) return;
    let stopAt = null;
    if (only) {
      const endSec = sectionOf(range.endContainer);
      let endIdx = endSec ? tts.blocks.findIndex(b => b.id === endSec.id) : -1;
      stopAt = { blockIndex: idx, node: null }; // por defecto: hasta el final de la sección inicial
      if (endIdx >= idx) {
        stopAt = { blockIndex: endIdx, node: range.endContainer, offset: range.endOffset };
        // Triple clic suele terminar justo al inicio de la sección siguiente: no saltar a ella
        const { text, map } = sectionSpeechText(endSec);
        if (endIdx > idx && indexAtPoint(map, text.length, range.endContainer, range.endOffset) === 0) {
          stopAt = { blockIndex: endIdx - 1, node: null };
        }
      }
    }
    tts.blockIndex = idx;
    tts.stopAt = stopAt;
    speakCurrentBlock({ node: range.startContainer, offset: range.startOffset });
  }

  function initSelectionReader() {
    const pop = $('#ttsSelPop');
    const main = $('#sMain');
    if (!pop || !main) return;
    let selRange = null;
    const hide = () => pop.classList.remove('show');
    const check = () => {
      const sel = window.getSelection();
      if (!sel.rangeCount || sel.isCollapsed || !sel.toString().trim()) return hide();
      const r = sel.getRangeAt(0);
      if (!main.contains(sectionOf(r.startContainer))) return hide();
      selRange = r.cloneRange();
      // Sobre la primera línea seleccionada; si no cabe arriba, debajo de la selección
      const first = r.getClientRects()[0] || r.getBoundingClientRect();
      pop.classList.add('show');
      const above = first.top - pop.offsetHeight - 8;
      pop.style.top = `${above < 70 ? r.getBoundingClientRect().bottom + 8 : above}px`;
      pop.style.left = `${Math.max(8, Math.min(first.left, window.innerWidth - pop.offsetWidth - 8))}px`;
    };
    // detail === 2 es el doble clic, que ya lee desde la palabra por su cuenta
    main.addEventListener('mouseup', e => { if (e.detail !== 2) setTimeout(check, 0); });
    main.addEventListener('keyup', e => { if (e.shiftKey) check(); });
    document.addEventListener('mousedown', e => { if (!pop.contains(e.target)) hide(); });
    window.addEventListener('scroll', hide, { passive: true });
    pop.addEventListener('mousedown', e => e.preventDefault()); // que el clic no borre la selección
    pop.addEventListener('click', e => {
      const btn = e.target.closest('[data-sel-mode]');
      if (!btn || !selRange) return;
      hide();
      window.getSelection().removeAllRanges();
      const mode = btn.dataset.selMode;
      if (mode === 'hl') return addHighlight(selRange);
      if (mode === 'note') {
        const sec = sectionOf(selRange.startContainer);
        if (sec) openNoteEditor(sec.id, `«${selRange.toString().replace(/\s+/g, ' ').trim()}» → `);
        return;
      }
      readRange(selRange, mode === 'only');
    });
  }

  function rangeFor(map, a, b) {
    const locate = pos => {
      let e = map[0];
      for (const x of map) { if (x.from <= pos) e = x; else break; }
      return [e.node, Math.min(Math.max(pos - e.from, 0), e.node.nodeValue.length)];
    };
    const r = document.createRange();
    r.setStart(...locate(a));
    r.setEnd(...locate(b));
    return r;
  }

  // Chrome y Edge cortan en silencio las locuciones largas (~15 s) y a veces nunca emiten onend,
  // dejando la sección muda. Se lee en frases cortas encadenadas. Devuelve pares [inicio, fin].
  function splitForSpeech(text, max = 220) {
    // Fin de frase = puntuación seguida de espacio (no corta URLs, versiones ni "docs.paloalto…")
    const re = /(?:[^.!?;:]|[.!?;:](?!\s|$))*(?:[.!?;:]+|$)\s*/g;
    const out = [];
    const push = (a, b) => {
      while (a < b && /\s/.test(text[a])) a++;
      while (b > a && /\s/.test(text[b - 1])) b--;
      if (a < b) out.push([a, b]);
    };
    let bufStart = 0, bufEnd = 0, m;
    while ((m = re.exec(text)) && m[0]) {
      let s = m.index;
      const e = s + m[0].length;
      while (e - s > max) {
        // Frase demasiado larga (listas o tablas sin puntuación): cortar en la última coma o espacio
        const piece = text.slice(s, s + max);
        let cut = piece.lastIndexOf(',');
        if (cut < max / 2) cut = piece.lastIndexOf(' ');
        if (cut < max / 2) cut = max - 1;
        push(bufStart, bufEnd);
        push(s, s + cut + 1);
        s += cut + 1;
        bufStart = bufEnd = s;
      }
      if (e - bufStart > max) { push(bufStart, bufEnd); bufStart = s; }
      bufEnd = e;
    }
    push(bufStart, bufEnd);
    return out;
  }

  // Alto real de la barra superior (cambia con la letra para dislexia y en pantallas angostas)
  // Incluye el aviso "Volviste a donde quedaste", que queda fijo debajo (oculto mide 0)
  const topbarH = () => document.querySelector('.topbar').offsetHeight + $('#resumeBar').offsetHeight;

  // ---------- Imágenes: encuadrar imagen + explicación y dar tiempo para mirarla ----------
  const LOOK_BEFORE = 2000, LOOK_AFTER = 4000; // ms antes y después de leer la explicación

  const figureOf = node => node.parentElement.closest('figure.study-fig');
  const figureAt = (job, i) => figureOf(rangeFor(job.map, ...job.chunks[i]).startContainer);

  // Espera sin contar el tiempo en pausa. Con la pestaña oculta no espera: nadie está mirando
  async function lookPause(ms, session) {
    let last = Date.now();
    while (ms > 0 && !document.hidden && session === tts.session) {
      await new Promise(r => setTimeout(r, 100));
      const now = Date.now();
      if (!tts.paused) ms -= now - last;
      last = now;
    }
    while (tts.paused && session === tts.session) await new Promise(r => setTimeout(r, 100));
  }

  function releaseFigure() {
    $$('.study-fig.tts-fig').forEach(f => { f.classList.remove('tts-fig'); f.querySelector('img').style.maxHeight = ''; });
  }

  // Se llama al entrar o salir de una figura; después sigue con la frase i
  async function changeFigure(job, fig, i) {
    const { session } = job;
    const leaving = job.fig;
    job.fig = fig;
    if (leaving) await lookPause(LOOK_AFTER, session);
    if (session !== tts.session) return;
    releaseFigure();
    if (fig) {
      const img = fig.querySelector('img');
      // Las imágenes cargan al acercarse: si aparece tarde, empuja el texto y descuadra la pantalla
      img.loading = 'eager';
      await Promise.race([img.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
      if (session !== tts.session) return;
      fig.classList.add('tts-fig');
      const text = [...fig.querySelectorAll('.img-explica, figcaption')].pop();
      const below = text ? text.getBoundingClientRect().bottom - img.getBoundingClientRect().bottom : 0;
      img.style.maxHeight = `${Math.max(160, window.innerHeight - topbarH() - below - 40)}px`;
      tts.lastRange = rangeFor(job.map, ...job.chunks[i]);
      if (tts.following) scrollToReading();
      await lookPause(LOOK_BEFORE, session);
    }
    speakChunk(job, i);
  }

  function readingVisible(range) {
    const r = range.getBoundingClientRect();
    return r.top >= topbarH() + 4 && r.bottom <= window.innerHeight - 8;
  }

  // Lleva la pantalla a la frase que se está leyendo (queda en el primer tercio, bajo la barra superior)
  function scrollToReading(smooth = true) {
    const range = tts.lastRange;
    if (!range) return;
    const r = range.getBoundingClientRect();
    let top = r.top - topbarH() - (window.innerHeight - topbarH()) / 3;
    // Explicación de una imagen: la imagen arriba y el texto debajo, si caben juntos
    const fig = figureOf(range.startContainer);
    if (fig) {
      const figTop = fig.getBoundingClientRect().top - topbarH() - 20;
      if (r.bottom - figTop <= window.innerHeight - 8) top = figTop;
    }
    window.scrollBy({ top, behavior: smooth ? 'smooth' : 'auto' });
    tts.following = true;
    updateReadingPill();
  }

  // Botón flotante "Volver a donde voy" cuando la frase en curso quedó fuera de la pantalla
  function updateReadingPill() {
    const pill = $('#ttsBackPill');
    if (!pill) return;
    const show = tts.speaking && tts.lastRange && currentView === 'study' && study.view === 'module' && !readingVisible(tts.lastRange);
    pill.hidden = !show;
    if (show) {
      const below = tts.lastRange.getBoundingClientRect().top > window.innerHeight;
      pill.textContent = below ? '📍 Volver a donde voy leyendo ↓' : '📍 Volver a donde voy leyendo ↑';
    }
  }

  function markSentence(range) {
    tts.lastRange = range;
    if (window.CSS && CSS.highlights && typeof Highlight !== 'undefined') {
      CSS.highlights.set('tts-sentence', new Highlight(range));
      CSS.highlights.delete('tts-word');
    }
    // Seguir la lectura con el scroll solo mientras el usuario la está mirando; si se fue a otra
    // parte del texto (p. ej. a buscar dónde hacer doble clic) no se le mueve la página, pero
    // aparece el botón "Volver a donde voy leyendo"
    const visible = readingVisible(range);
    if (!visible && tts.following) scrollToReading();
    else tts.following = visible;
    updateReadingPill();
  }

  function markWord(range) {
    if (!window.CSS || !CSS.highlights || typeof Highlight === 'undefined') return;
    const h = new Highlight(range);
    h.priority = 1; // por encima del resaltado de la frase
    CSS.highlights.set('tts-word', h);
  }

  function speakChunk(job, i) {
    const { session, chunks } = job;
    if (session !== tts.session || !tts.speaking) return;
    const fig = i < chunks.length ? figureAt(job, i) : null;
    if (fig !== job.fig) return changeFigure(job, fig, i);
    if (i >= chunks.length) {
      if (tts.stopAt && tts.blockIndex >= tts.stopAt.blockIndex) {
        stopTts();
        toast('Selección leída');
        return;
      }
      // Secuenciar la lectura al siguiente bloque de forma fluida
      if (tts.blockIndex < tts.blocks.length - 1) {
        tts.blockIndex++;
        speakCurrentBlock(null, true);
      } else {
        stopTts();
        toast('Lectura del módulo finalizada');
      }
      return;
    }
    const [a, b] = chunks[i];
    const spoken = prepareTextForSpeech(job.text.slice(a, b));
    if (!spoken) return speakChunk(job, i + 1); // solo emojis o símbolos
    const every = focusPrefs().check;
    if (every && !tts.stopAt && tts.heard >= every * 60) return askFocus(job, i);
    if (!tts.mark) { const e = job.map.filter(x => x.from <= a).pop(); tts.mark = { blockIndex: tts.blockIndex, node: e.node, offset: Math.min(a - e.from, e.node.nodeValue.length) }; }
    markSentence(rangeFor(job.map, a, b));
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.rate = tts.rate;
    if (tts.voice) { utter.voice = tts.voice; utter.lang = tts.voice.lang; }
    else utter.lang = 'es-MX';
    // Palabra en curso: la voz informa la posición en el texto hablado (ya adaptado fonéticamente),
    // que se lleva a la palabra equivalente del texto en pantalla por su orden dentro de la frase
    const rawWords = [...job.text.slice(a, b).matchAll(/\S+/g)].map(w => [a + w.index, a + w.index + w[0].length]);
    const spokenCount = (spoken.match(/\S+/g) || []).length;
    utter.onboundary = (e) => {
      if (session !== tts.session || (e.name && e.name !== 'word') || !rawWords.length) return;
      const k = (spoken.slice(0, e.charIndex).match(/\S+/g) || []).length;
      const idx = Math.min(rawWords.length - 1, Math.round(k * rawWords.length / Math.max(spokenCount, 1)));
      markWord(rangeFor(job.map, ...rawWords[idx]));
    };
    utter.onend = () => {
      if (session !== tts.session) return;
      tts.heard += spoken.length / (14 * tts.rate); // shortcut: tiempo estimado (14 letras/s); medir con reloj si alguna voz se aleja mucho
      tts.recent = [...tts.recent, job.text.slice(a, b)].slice(-3);
      speakChunk(job, i + 1);
    };
    utter.onerror = (e) => {
      if (session !== tts.session || e.error === 'canceled' || e.error === 'interrupted') return;
      toast('Aviso de síntesis de voz: ' + e.error);
      speakChunk(job, i + 1); // no quedarse mudo: seguir con la siguiente frase
    };
    // Referencia viva: si Chrome recolecta la locución como basura, nunca llega su onend
    tts.currentUtterance = utter;
    window.speechSynthesis.speak(utter);
  }

  function playBlockById(blockId) {
    if (!tts.supported) return;
    const idx = tts.blocks.findIndex(b => b.id === blockId);
    if (idx !== -1) {
      tts.blockIndex = idx;
      tts.stopAt = null;
      tts.speaking = true;
      tts.paused = false;
      speakCurrentBlock();
    }
  }

  function speakFromPoint(e) {
    if (!tts.supported || e.target.closest('button, a, input, select')) return;
    const section = e.target.closest('.study-block');
    const idx = section ? tts.blocks.findIndex(b => b.id === section.id) : -1;
    if (idx === -1) return;

    // Posición exacta del cursor dentro del texto (Chrome/Edge: caretRangeFromPoint; Firefox: caretPositionFromPoint)
    let node, offset;
    if (document.caretPositionFromPoint) {
      const p = document.caretPositionFromPoint(e.clientX, e.clientY);
      if (p) { node = p.offsetNode; offset = p.offset; }
    } else if (document.caretRangeFromPoint) {
      const r = document.caretRangeFromPoint(e.clientX, e.clientY);
      if (r) { node = r.startContainer; offset = r.startOffset; }
    }
    if (!node || node.nodeType !== Node.TEXT_NODE || !section.contains(node)) return;

    // Retroceder al inicio de la palabra para no partir a media palabra
    while (offset > 0 && !/\s/.test(node.nodeValue[offset - 1])) offset--;

    window.getSelection().removeAllRanges(); // el doble clic deja la palabra seleccionada
    tts.blockIndex = idx;
    tts.stopAt = null;
    speakCurrentBlock({ node, offset });
  }

  function highlightTtsBlock(blockId, scroll = true) {
    clearHighlightTtsBlock();
    const el = document.getElementById(blockId);
    if (el) {
      el.classList.add('tts-reading-active');
      // Al partir desde una palabra no se desplaza: el usuario ya está mirando ahí
      if (scroll) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function clearHighlightTtsBlock() {
    $$('.study-block.tts-reading-active').forEach(b => b.classList.remove('tts-reading-active'));
    releaseFigure();
    if (window.CSS && CSS.highlights) { CSS.highlights.delete('tts-sentence'); CSS.highlights.delete('tts-word'); }
  }

  // ================================================================
  // GUÍA
  // ================================================================
  const TRAPS = [
    ['Estados de incidente', 'New, Under Investigation y Resolved (con motivo de resolución). "Pending", "Escalated" o "Closed" no existen en XSIAM; "Closed" es terminología de XSOAR.'],
    ['Estados del agente', 'Connected, Disconnected, Connection Lost (sin contacto 30 días por defecto), Uninstalled y VDI Pending Login. "Offline" o "Inactive" no son estados.'],
    ['Creación de incidentes', 'Según la documentación, las alertas de severidad media o superior abren incidentes; las informativas y de baja severidad se agrupan como contexto.'],
    ['XQL que no existe', 'No hay LIKE, BETWEEN, distinct, append, starts_with ni regex_match. Usa contains, >= y <=, dedup, union, comodín * dentro de in() y ~=.'],
    ['Combinar datasets', 'dataset in (a, b) es válido; para unir resultados de consultas distintas usa union; para correlacionar por campo usa join.'],
    ['Alert grouping vs data stitching', 'Alert grouping agrupa alertas distintas en un incidente. Data stitching une datos de distintas fuentes (endpoint, firewall, identidad) sobre el mismo evento.'],
    ['Exclusiones de alertas', 'Las alertas excluidas no se guardan ni entran a incidentes o búsquedas. La regla puede aplicarse opcionalmente a alertas históricas, que quedan en gris.'],
    ['Featured fields', 'Sirven para destacar alertas por host, usuario, IP o grupo de AD (por ejemplo, ejecutivos).'],
    ['Datasets reales', 'xdr_data, panw_ngfw_traffic_raw, panw_ngfw_threat_raw, msft_azure_ad_raw, amazon_aws_raw. No existen wildfire_raw ni azure_ad_raw.'],
    ['XDM', 'Es UN esquema unificado (xdm.*) alimentado por reglas de modelado; no hay "modelos" separados por tipo de dato.'],
    ['Robo de credenciales', 'El volcado de LSASS (Mimikatz, comsvcs MiniDump) lo frena la protección contra robo de contraseñas y credenciales del perfil de Malware.'],
  ];

  function renderGuide() {
    const facts = EXAM_INFO.facts.length
      ? `<ul class="list-plain">${EXAM_INFO.facts.map(([k, v, src]) => `<li><span>${esc(k)}</span><span style="text-align:right">${esc(v)}${src ? ` · <a href="${esc(src)}" target="_blank" rel="noopener">fuente</a>` : ''}</span></li>`).join('')}</ul>`
      : '<p class="muted">Consulta la ficha oficial en 00_Guia_Certificacion.</p>';
    $('#guide').innerHTML = `<h1>Guía del examen y del simulador</h1>
      <p class="lead">Lo esencial para planificar tu preparación, más las trampas que la auditoría del banco encontró con más frecuencia.</p>
      <div class="grid grid-2">
        <div class="card"><h2>Formato del examen</h2>${facts}</div>
        <div class="card"><h2>Blueprint oficial</h2><ul class="list-plain">${Object.entries(DOMAINS).map(([d, i]) => `<li><span>${domBadge(d)}</span><b>${i.w}%</b></li>`).join('')}</ul></div>
      </div>
      <div class="card" style="margin-top:16px"><h2>Trampas frecuentes</h2>
        <table class="cheat" style="width:100%"><tbody>${TRAPS.map(([a, b]) => `<tr><th style="width:220px">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
      </div>
      <div class="grid grid-2" style="margin-top:16px">
        <div class="card"><h2>Plan sugerido</h2>
          <ol style="padding-left:18px;font-size:14px" class="muted">
            <li><b>Base:</b> lee y escucha el ⭐ Resumen esencial en Estudio (una sección por sesión) y responde sus tarjetas.</li>
            <li><b>Diagnóstico:</b> un simulacro de 60 preguntas para ver tu punto de partida.</li>
            <li><b>Dominios grandes primero:</b> D2, D6 y D1 suman el 59% del examen.</li>
            <li><b>XQL práctico:</b> resuelve los 18 desafíos del Lab; el examen pregunta sintaxis y conceptos.</li>
            <li><b>Repaso diario:</b> 10–15 minutos en la pestaña Repaso.</li>
            <li><b>Simulacros con tiempo:</b> agenda el examen cuando superes ${EXAM_INFO.target}% en tres seguidos.</li>
          </ol>
        </div>
        <div class="card stack"><h2>Tu progreso</h2>
          <p class="muted" style="font-size:14px">Se guarda solo en este navegador. Exporta un respaldo para moverlo a otro equipo.</p>
          <div class="row">
            <button class="btn" id="gExport">Exportar progreso</button>
            <label class="btn">Importar<input type="file" id="gImport" accept=".json" hidden></label>
            <button class="btn btn-ghost" id="gReset">Reiniciar todo</button>
          </div>
        </div>
      </div>`;
    $('#gExport').onclick = () => {
      const blob = new Blob([JSON.stringify(store, null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `xsiam-progreso-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    };
    $('#gImport').onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      f.text().then(t => {
        try { store = normalizeStore(JSON.parse(t)); save(); toast('Progreso importado'); renderGuide(); updateDueBadge(); applyReadPrefs(); }
        catch (err) { toast('Archivo inválido'); }
      });
    };
    $('#gReset').onclick = openProgressModal;
  }

  // ================================================================
  // Ruta de certificación: barra de progreso con hitos (barra superior)
  // ================================================================
  // Cada hito devuelve { done, total, unit } y su progreso es done/total (0 a 1)
  const MILESTONES = [
    { id: 'start', icon: '🚀', name: 'Primer paso', how: 'Responde una pregunta o marca una sección como entendida.', go: () => show('practice'),
      calc: () => ({ done: Math.min(1, Object.keys(store.q).length + Object.keys(store.read).length), total: 1, unit: '' }) },
    { id: 'summary', icon: '⭐', name: 'Resumen esencial', how: 'Marca como entendidas todas las secciones del Resumen esencial (Estudio).',
      go: () => { show('study'); const m = STUDY.find(x => x.curated); if (m) openModule(m.id); },
      calc: () => { const m = STUDY.find(x => x.curated); const p = m ? moduleProgress(m) : { done: 0, total: 1 }; return { done: p.done, total: p.total || 1, unit: 'secciones' }; } },
    { id: 'cards', icon: '🃏', name: 'Tarjetas', how: 'Practica 60 tarjetas de autoevaluación (botón 🃏 Tarjetas en Estudio).',
      go: () => { show('study'); startCards(null); },
      calc: () => ({ done: Math.min(60, Object.keys(store.kc).length), total: 60, unit: 'tarjetas' }) },
    { id: 'domains', icon: '🗺️', name: 'Todos los dominios', how: 'Ve al menos la mitad de las preguntas de cada uno de los 6 dominios (Práctica).', go: () => show('practice'),
      calc: () => { const st = domainStats(); const parts = Object.values(st).map(o => Math.min(1, o.seen / Math.max(1, o.total * 0.5))); return { done: parts.filter(x => x >= 1).length, total: 6, unit: 'dominios', frac: parts.reduce((a, b) => a + b, 0) / 6 }; } },
    { id: 'lab', icon: '⚡', name: 'Lab XQL', how: 'Resuelve los 18 desafíos de consultas XQL.', go: () => show('lab'),
      calc: () => ({ done: XQL_CHALLENGES.CHALLENGES.filter(c => (store.labs[c.id] || {}).done).length, total: XQL_CHALLENGES.CHALLENGES.length, unit: 'desafíos' }) },
    { id: 'accuracy', icon: '🎯', name: 'Precisión 75 %', how: 'Llega a 75 % de aciertos ponderados respondiendo al menos 30 preguntas.', go: () => show('home'),
      calc: () => { const n = Object.keys(store.q).length; const r = readiness(domainStats()) || 0; const frac = n < 30 ? 0.5 * n / 30 : Math.min(1, r / 75); return { done: n < 30 ? n : r, total: n < 30 ? 30 : 75, unit: n < 30 ? 'preguntas' : '% de aciertos', frac }; } },
    { id: 'exam', icon: '⏱️', name: 'Primer simulacro', how: 'Termina un simulacro completo de examen.', go: () => show('exam'),
      calc: () => ({ done: Math.min(1, store.exams.length), total: 1, unit: 'simulacro' }) },
    { id: 'ready', icon: '🏆', name: 'Listo para rendir', how: 'Saca 75 % o más en tus últimos 3 simulacros seguidos.', go: () => show('exam'),
      calc: () => { let k = 0; for (let i = store.exams.length - 1; i >= 0 && store.exams[i].pct >= 75 && k < 3; i--) k++; return { done: k, total: 3, unit: 'simulacros ≥ 75 %' }; } },
  ];

  function milestoneState() {
    return MILESTONES.map(m => {
      const r = m.calc();
      const frac = Math.max(0, Math.min(1, r.frac !== undefined ? r.frac : r.done / r.total));
      return { m, r, frac, reached: frac >= 1 };
    });
  }

  let msTimer = null;
  let msReached = null;
  function renderMilestones() {
    clearTimeout(msTimer);
    msTimer = setTimeout(() => {
      const box = $('#milestones');
      if (!box || !STUDY.length) return;
      const st = milestoneState();
      const total = Math.round(st.reduce((a, x) => a + x.frac, 0) / st.length * 100);
      const reached = st.filter(x => x.reached).length;
      const next = st.find(x => !x.reached);
      const ids = st.filter(x => x.reached).map(x => x.m.id);
      if (msReached) {
        const nuevo = st.find(x => x.reached && !msReached.includes(x.m.id));
        if (nuevo) toast(`🎉 ¡Hito logrado: ${nuevo.m.icon} ${nuevo.m.name}!`);
      }
      msReached = ids;
      box.innerHTML = `<span class="ms-label" title="Promedio de avance de los ${st.length} hitos">Tu ruta: <b>${total} %</b></span>
        <div class="ms-track" role="list" aria-label="Hitos de tu ruta de certificación">
          <div class="ms-fill" style="width:${total}%"></div>
          ${st.map((x, i) => `<button class="ms-dot ${x.reached ? 'reached' : x === next ? 'next' : ''}" role="listitem" data-ms="${i}"
              style="left:${((i + 1) / st.length) * 100}%; --p:${Math.round(x.frac * 100)}%"
              aria-label="${esc(x.m.name)}: ${x.reached ? 'logrado' : Math.round(x.frac * 100) + ' por ciento'}"><span>${x.m.icon}</span></button>`).join('')}
        </div>
        <span class="ms-count">${reached}/${st.length} hitos</span>`;
    }, 120);
  }

  function showMilestoneTip(btn) {
    const x = milestoneState()[Number(btn.dataset.ms)];
    const tip = $('#msTip');
    if (!x || !tip) return;
    const { r } = x;
    const prog = x.reached ? '<span class="ms-ok">✓ ¡Logrado!</span>'
      : `<span>Llevas <b>${r.done}${r.total > 1 ? ' de ' + r.total : ''}</b> ${esc(r.unit)} · ${Math.round(x.frac * 100)} %</span>`;
    tip.innerHTML = `<b class="ms-tip-title">${x.m.icon} ${esc(x.m.name)}</b><span>${esc(x.m.how)}</span>
      <div class="ms-tip-bar"><span style="width:${Math.round(x.frac * 100)}%"></span></div>${prog}
      ${x.reached ? '' : '<span class="faint">Clic en el ícono para ir.</span>'}`;
    tip.hidden = false;
    const rc = btn.getBoundingClientRect();
    tip.style.top = `${rc.bottom + 10}px`;
    tip.style.left = `${Math.max(8, Math.min(rc.left + rc.width / 2 - tip.offsetWidth / 2, window.innerWidth - tip.offsetWidth - 8))}px`;
  }
  const hideMilestoneTip = () => { const t = $('#msTip'); if (t) t.hidden = true; };

  function initMilestones() {
    const box = $('#milestones');
    if (!box) return;
    box.addEventListener('mouseover', e => { const b = e.target.closest('.ms-dot'); if (b) showMilestoneTip(b); });
    box.addEventListener('mouseout', e => { if (e.target.closest('.ms-dot')) hideMilestoneTip(); });
    box.addEventListener('focusin', e => { const b = e.target.closest('.ms-dot'); if (b) showMilestoneTip(b); });
    box.addEventListener('focusout', hideMilestoneTip);
    box.addEventListener('click', e => {
      const b = e.target.closest('.ms-dot');
      if (!b) return;
      hideMilestoneTip();
      MILESTONES[Number(b.dataset.ms)].go();
    });
    // La barra superior cambia de alto (letra para dislexia, pantallas angostas): los paneles fijos se ajustan
    const topbar = document.querySelector('.topbar');
    const setH = () => document.documentElement.style.setProperty('--topbar-h', `${topbar.offsetHeight}px`);
    setH();
    if (window.ResizeObserver) new ResizeObserver(setH).observe(topbar);
    renderMilestones();
  }

  // ================================================================
  // Mi progreso: qué hay guardado en este navegador, respaldo y borrado
  // ================================================================
  const VIEW_NAMES = { home: 'Inicio', practice: 'Práctica', exam: 'Examen', review: 'Repaso', lab: 'Lab XQL', console: 'Consola', study: 'Estudio', guide: 'Guía' };

  function progressSummary() {
    const qs = Object.values(store.q);
    return [
      ['Preguntas respondidas', qs.length],
      ['Simulacros terminados', store.exams.length + (store.currentExam ? ' (+1 en curso)' : '')],
      ['Desafíos XQL resueltos', Object.values(store.labs).filter(l => l.done).length],
      ['Secciones entendidas', Object.keys(store.read).length],
      ['Notas', Object.keys(store.notes).length],
      ['Resaltados', Object.values(store.hl).reduce((n, l) => n + l.length, 0)],
      ['Tarjetas practicadas', Object.keys(store.kc).length],
    ];
  }

  function hasProgress() {
    return progressSummary().some(([, v]) => parseInt(v, 10) > 0) || !!store.currentExam;
  }

  function updateProgressBtn() {
    const b = $('#btnProgress');
    if (b) b.classList.toggle('has-progress', hasProgress());
  }

  function openProgressModal() {
    const m = $('#progressModal');
    m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="pmTitle">
      <div class="row"><h2 id="pmTitle" style="margin:0">👤 Mi progreso</h2><span class="spacer"></span><button class="btn btn-sm btn-ghost" data-pm="close" aria-label="Cerrar">✕</button></div>
      <p class="muted" style="margin:8px 0 12px">Se guarda <b>solo en este navegador</b> de este computador. Si compartes el simulador, cada persona tiene su propio progreso. Si varias personas usan el mismo navegador, compartirán el progreso: bórralo antes de pasárselo a otra persona.</p>
      <ul class="list-plain">${progressSummary().map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('')}</ul>
      <div class="row" style="margin:14px 0">
        <button class="btn" data-pm="export">⬇ Descargar respaldo</button>
        <label class="btn">⬆ Cargar respaldo<input type="file" id="pmImport" accept=".json" hidden></label>
      </div>
      <div class="danger-zone">
        <h3>🗑 Borrar progreso</h3>
        <p class="faint" style="margin-bottom:8px">Elige qué borrar. No se puede deshacer: descarga un respaldo antes si lo quieres guardar.</p>
        <label class="check"><input type="checkbox" id="pmQ" checked> Preguntas, simulacros, repaso y Lab XQL</label>
        <label class="check"><input type="checkbox" id="pmS" checked> Estudio: secciones entendidas, notas, resaltados y tarjetas</label>
        <label class="check"><input type="checkbox" id="pmP"> Ajustes de lectura, voz y dislexia</label>
        <div class="row" style="margin-top:12px" id="pmDelRow"><button class="btn btn-danger" data-pm="ask">🗑 Borrar lo marcado</button></div>
      </div>
    </div>`;
    m.hidden = false;
    $('#pmImport').onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      f.text().then(t => {
        try { store = normalizeStore(JSON.parse(t)); save(); sessionStorage.setItem('xsiam_notice', 'import'); location.reload(); }
        catch (err) { toast('Archivo inválido'); }
      });
    };
  }

  function progressAction(act) {
    if (act === 'close') { $('#progressModal').hidden = true; return; }
    if (act === 'export') {
      const blob = new Blob([JSON.stringify(store, null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `xsiam-progreso-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      return;
    }
    const q = $('#pmQ').checked, st = $('#pmS').checked, pr = $('#pmP').checked;
    if (act === 'ask') {
      if (!q && !st && !pr) { toast('Marca al menos una opción'); return; }
      // Segundo paso visible: no se borra con un solo clic
      $('#pmDelRow').innerHTML = `<span class="confirm-txt">¿Seguro? Se borrará lo marcado.</span>
        <button class="btn btn-danger" data-pm="delete">Sí, borrar</button><button class="btn" data-pm="cancel">Cancelar</button>`;
      return;
    }
    if (act === 'cancel') { $('#pmDelRow').innerHTML = '<button class="btn btn-danger" data-pm="ask">🗑 Borrar lo marcado</button>'; return; }
    if (act === 'delete') {
      const fresh = DEFAULT_STORE();
      if (q) { store.q = {}; store.exams = []; store.currentExam = null; store.labs = {}; delete store.prefs.lastPractice; delete store.prefs.lastLab; }
      if (st) { store.notes = {}; store.hl = {}; store.read = {}; store.kc = {}; delete store.prefs.lastStudy; }
      if (pr) {
        const keep = ['lastView', 'lastPractice', 'lastLab', 'lastStudy'].filter(k => store.prefs[k] !== undefined).map(k => [k, store.prefs[k]]);
        store.prefs = fresh.prefs;
        keep.forEach(([k, v]) => { store.prefs[k] = v; });
      }
      if (q || st) store.prefs.lastView = 'home';
      save();
      sessionStorage.setItem('xsiam_notice', 'reset');
      try { history.replaceState(null, '', location.pathname); } catch (e) { /* file:// */ }
      location.reload(); // la app vuelve a dibujarse desde cero, sin restos en pantalla
    }
  }

  function showNotice(html, kind) {
    const bar = $('#resumeBar');
    bar.className = `resume-bar ${kind || ''}`;
    bar.innerHTML = `<div class="resume-inner">${html}<span class="spacer"></span><button class="btn btn-sm btn-ghost" data-rb="close" aria-label="Cerrar aviso">✕</button></div>`;
    bar.hidden = false;
    // Se va solo para no tapar el texto; con ✕ se cierra antes
    clearTimeout(showNotice._t);
    showNotice._t = setTimeout(() => { bar.hidden = true; }, 12000);
  }

  function resumeDescription(view) {
    if (view === 'study') {
      const ls = store.prefs.lastStudy;
      const info = ls && (ls.b ? BLOCKS.get(ls.b) : null);
      const mod = ls && STUDY.find(m => m.id === ls.m);
      if (info) return `Estudio · ${info.m.title} › ${info.b.title}`;
      if (mod) return `Estudio · ${mod.title}`;
    }
    if (view === 'practice' && practice.pool) return `Práctica · pregunta ${practice.idx + 1} de ${practice.pool.length}`;
    if (view === 'exam' && store.currentExam) return 'Examen · simulacro en curso';
    if (view === 'lab' && curCh) return `Lab XQL · ${curCh.title}`;
    return VIEW_NAMES[view] || view;
  }

  // ================================================================
  // Eventos globales
  // ================================================================
  document.addEventListener('click', e => {
    const t = e.target.closest('button, [data-go]');
    if (!t) return;
    if (t.dataset.pm) return progressAction(t.dataset.pm);
    if (t.dataset.rb) { $('#resumeBar').hidden = true; if (t.dataset.rb === 'home') show('home'); return; }
    if (t.id === 'btnProgress') return openProgressModal();
    if (t.dataset.view) return show(t.dataset.view);
    if (t.dataset.go) {
      if (t.dataset.domain) { $('#pLesson').value = 'all'; $('#pDomain').value = t.dataset.domain; fillSubs(); practice.pool = null; practice.mode = 'free'; }
      if (t.dataset.go === 'exam' && exam && exam.finished) exam = null;
      return show(t.dataset.go);
    }
    if (t.dataset.lessonTest) { if (!practice.pool) practice.pool = []; show('practice'); return setLesson(t.dataset.lessonTest); }
    if (t.dataset.lessonOpen) { show('study'); return openModule(t.dataset.lessonOpen); }
    if (t.dataset.study !== undefined) return openStudyFor(t.dataset.study, t.dataset.sdomain);
    if (t.dataset.ttsBlock) return playBlockById(t.dataset.ttsBlock);
    if (currentView === 'study') {
      if (studyClick(t)) return;
      if (t.dataset.sdom) { study.domain = t.dataset.sdom; return renderStudyNav(); }
      if (t.dataset.smod) return openModule(t.dataset.smod);
      if (t.dataset.sblock) return openModule(t.dataset.smodule, t.dataset.sblock, study.query);
    }
    if (currentView === 'practice') {
      if (t.dataset.mode) return startPractice(t.dataset.mode);
      if (t.dataset.letter) return practiceAction(null, t.dataset.letter);
      if (t.dataset.act) return practiceAction(t.dataset.act);
    }
    if (currentView === 'review') {
      if (t.dataset.letter) return reviewAction(null, t.dataset.letter);
      if (t.dataset.act) return reviewAction(t.dataset.act);
    }
    if (currentView === 'exam') {
      if (t.dataset.letter && exam && !exam.finished) return examAction(null, t.dataset.letter);
      if (t.dataset.ex) return examAction(t.dataset.ex);
      if (t.dataset.jump) { exam.idx = Number(t.dataset.jump); return renderExamQuestion(); }
      if (t.dataset.exr === 'new') { exam = null; return renderExam(); }
      if (t.dataset.exr) return renderExamResult(t.dataset.exr);
    }
    if (currentView === 'lab') {
      if (t.dataset.ch) return loadChallenge(t.dataset.ch);
      if (t.dataset.snip) return insertAtCursor(SNIPPETS[Number(t.dataset.snip)][1]);
      if (t.dataset.field) return insertAtCursor(t.dataset.field);
    }
  });

  // Preguntas de unir: arrastrar una ficha equivale a tomarla y apretar el casillero
  const dropZone = e => held && e.target.closest && e.target.closest('.view.active [data-drop]');
  document.addEventListener('dragstart', e => {
    const c = e.target.closest && e.target.closest('[data-drag]');
    if (!c) return;
    const q = currentView === 'exam' ? exam && BY_ID.get(exam.ids[exam.idx]) : (currentView === 'review' ? review : practice).pool[(currentView === 'review' ? review : practice).idx];
    if (!q) return;
    held = { id: q.id, j: Number(c.dataset.drag) };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
  });
  document.addEventListener('dragover', e => {
    const z = dropZone(e);
    $$('.m-over').forEach(x => x !== z && x.classList.remove('m-over'));
    if (z) { e.preventDefault(); z.classList.add('m-over'); }
  });
  document.addEventListener('drop', e => {
    const z = dropZone(e);
    if (!z) return;
    e.preventDefault();
    (currentView === 'exam' ? examAction : currentView === 'review' ? reviewAction : practiceAction)(null, z.dataset.drop);
  });
  document.addEventListener('dragend', () => { held = null; $$('.m-over').forEach(x => x.classList.remove('m-over')); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#lightbox').hidden) closeLightbox(); hideGlossaryTip(); hideMilestoneTip(); $('#progressModal').hidden = true; }
    if ((e.target.matches && e.target.matches('textarea, input, select')) || e.ctrlKey || e.metaKey || e.altKey) return;
    // Tarjetas: 1-4 elige la alternativa; después, Enter pasa a la siguiente (el botón queda enfocado)
    if (currentView === 'study' && study.view === 'cards' && cards.i < cards.list.length) {
      if (/^[1-4]$/.test(e.key)) { e.preventDefault(); cardsAction('pick', Number(e.key) - 1); }
      return;
    }
    if (e.key === 'Enter' && e.target.closest && e.target.closest('.match, .m-bank')) return; // Enter aprieta la ficha enfocada
    const k = e.key.toUpperCase();
    const letter = /^[A-E]$/.test(k) ? k : /^[1-5]$/.test(k) ? 'ABCDE'[Number(k) - 1] : null;
    if (currentView === 'practice' || currentView === 'review') {
      const act = currentView === 'practice' ? practiceAction : reviewAction;
      const st = currentView === 'practice' ? practice : review;
      if (letter) { act(null, letter); e.preventDefault(); }
      else if (k === 'ENTER') { act(st.revealed ? 'next' : 'check'); e.preventDefault(); }
      else if (k === 'H') act('hint');
    } else if (currentView === 'exam' && exam && !exam.finished) {
      if (letter) { examAction(null, letter); e.preventDefault(); }
      else if (k === 'F') examAction('flag');
      else if (k === 'ARROWRIGHT') examAction('next');
      else if (k === 'ARROWLEFT') examAction('prev');
    }
  });

  // ================================================================
  // Inicio
  // ================================================================
  if (!BANK.length) {
    document.querySelector('main').innerHTML = '<div class="card callout bad">No se pudo cargar data/questions.js. Ejecuta <code>node tools/build_bank.js</code> dentro de simulador_v2.</div>';
    return;
  }
  initPracticeFilters();
  initDyslexia();
  applyReadPrefs();
  initMilestones();
  initTts();
  const notice = sessionStorage.getItem('xsiam_notice');
  sessionStorage.removeItem('xsiam_notice');
  const fromHash = location.hash.slice(1);
  const initial = fromHash || store.prefs.lastView;
  if (initial && initial !== 'home' && document.getElementById(`view-${initial}`)) show(initial);
  else show('home');
  updateProgressBtn();
  if (notice === 'reset') showNotice('🗑 <b>Progreso borrado.</b> Empiezas de cero en este navegador.', 'ok');
  else if (notice === 'import') showNotice('⬆ <b>Respaldo cargado.</b> Tu progreso fue restaurado.', 'ok');
  else if (!fromHash && initial && initial !== 'home') {
    showNotice(`↩ Volviste a donde quedaste: <b>${esc(resumeDescription(initial))}</b>`
      + '<button class="btn btn-sm" data-rb="home">Ir al inicio</button>');
  }
  if (store.currentExam && initial !== 'exam') toast('Tienes un simulacro en curso: ve a Examen para reanudarlo');
})();
