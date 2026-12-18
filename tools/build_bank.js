#!/usr/bin/env node
// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Construye data/questions.js (banco v2) a partir de:
 *   ../03_Bancos_y_Simulacros/simulator_data.json  (banco original)
 *   data/audit/result_*.json                         (auditoría: dominio oficial, estado, clave corregida)
 *   data/audit/dups.json                             (duplicados detectados)
 *   data/audit/overrides.json                        (correcciones posteriores a la auditoría)
 *   data/audit/difficulty_D*.json                    (dificultad 1-3 de las preguntas existentes)
 *   data/audit/outofscope_D*.json                    (ids de temas admin/ingeniería, fuera del alcance Analyst)
 *   data/translations/trans_*.json                   (alternativas en español y por qué de cada una)
 *   data/exhibits/<id>.png                         (imágenes de los enunciados, extraídas de los Word originales)
 *   data/new/*.json                                  (preguntas nuevas creadas desde la documentación e importadas)
 * Uso: node tools/build_bank.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const readJSON = f => JSON.parse(fs.readFileSync(f, 'utf-8'));
const filesIn = (dir, re) => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => re.test(f)).sort().map(f => path.join(dir, f)) : [];

const src = readJSON(path.join(ROOT, '..', '03_Bancos_y_Simulacros', 'simulator_data.json'));
const auditDir = path.join(ROOT, 'data', 'audit');
const audit = {};
for (const f of filesIn(auditDir, /^result_\d+\.json$/)) for (const a of readJSON(f)) audit[a.id] = a;
const tr = {};
for (const f of filesIn(path.join(ROOT, 'data', 'translations'), /^trans_\d+\.json$/)) Object.assign(tr, readJSON(f));
const difficulty = {};
for (const f of filesIn(auditDir, /^difficulty_D\d\.json$/)) Object.assign(difficulty, readJSON(f));
const outOfScope = new Set();
for (const f of filesIn(auditDir, /^outofscope_D\d\.json$/)) readJSON(f).forEach(id => outOfScope.add(id));
const overridesFile = path.join(auditDir, 'overrides.json');
const overrides = fs.existsSync(overridesFile) ? readJSON(overridesFile) : {};
const dups = readJSON(path.join(auditDir, 'dups.json'));
const dupsOf = {};
for (const [dupId, keepId] of Object.entries(dups)) (dupsOf[keepId] = dupsOf[keepId] || []).push(dupId);

// Palabras completas: "disk images" y "exhibiting" no significan que la pregunta traiga una imagen
const IMAGE_HINT = /\b(exhibit|image|screenshot|refer to the|shown below|following figure|imagen|captura)\b/i;
const imageOf = id => fs.existsSync(path.join(ROOT, 'data', 'exhibits', `${id}.png`)) ? `data/exhibits/${id}.png` : null;

const out = [];
const missing = [];
for (const q of src) {
  if (dups[q.id]) continue;
  const a = audit[q.id];
  if (!a) { missing.push(q.id); continue; }
  const original = (q.answer || '').replace(/\s+/g, ' ').trim();
  const item = {
    id: q.id,
    source: q.source,
    origin: 'bank',
    domain: a.domain,
    sub: a.sub,
    status: a.status,
    difficulty: difficulty[q.id] || 2,
    outOfScope: outOfScope.has(q.id),
    qEN: q.questionEN,
    qES: q.questionES,
    exhibit: null,
    options: q.options.map(o => ({ letter: o.letter, text: o.text })),
    answer: a.answer,
    choose: a.choose || a.answer.length,
    originalAnswer: original,
    optionsES: tr[q.id] ? tr[q.id].opts_es : null,
    whyES: tr[q.id] ? tr[q.id].why_es : null,
    expES: tr[q.id] ? tr[q.id].exp_es || null : null,
    explanation: (q.explanation || '').replace(/\n?-{3,}\s*$/, '').trim(),
    note: a.note_es,
    hint: a.hint_es,
    ref: null,
    duplicates: dupsOf[q.id] || [],
    image: imageOf(q.id),
    imageAlt: null,
    needsImage: !imageOf(q.id) && IMAGE_HINT.test(q.questionEN || ''),
  };
  // Correcciones posteriores (por ejemplo, detectadas al crear preguntas nuevas)
  const ov = overrides[q.id];
  if (ov) {
    for (const k of ['status', 'answer', 'note', 'expES', 'whyES', 'domain', 'sub', 'imageAlt']) if (ov[k] !== undefined) item[k] = ov[k];
    if (ov.answer) item.choose = ov.answer.length;
  }
  out.push(item);
}
if (missing.length) {
  console.error('Preguntas sin auditoría:', missing);
  process.exit(1);
}

// ------------------------------------------------------------------
// Preguntas nuevas (generadas desde la documentación o importadas de otros bancos)
// ------------------------------------------------------------------
const problems = [];
const seenIds = new Set(out.map(q => q.id));
for (const f of filesIn(path.join(ROOT, 'data', 'new'), /\.json$/)) {
  for (const n of readJSON(f)) {
    const id = n.id;
    // Preguntas de unir: match = [[izquierda EN, ES, derecha EN, ES], …], cada fila ya con su pareja correcta
    if (n.match) Object.assign(n, { options: [], optionsES: {}, whyES: {}, answer: n.match.map((_, i) => `${i}-${i}`), choose: 1 });
    const letters = (n.options || []).map(o => o.letter);
    const err = [];
    if (!id || seenIds.has(id)) err.push('id duplicado o vacío');
    if (!n.qEN || !n.qES) err.push('falta enunciado');
    if (n.match) { if (n.match.length < 2 || n.match.some(r => r.length !== 4 || r.some(x => !x))) err.push('parejas incompletas'); }
    else if (!Array.isArray(n.answer) || !n.answer.length || n.answer.some(l => !letters.includes(l))) err.push('clave inválida');
    if (!n.match && (n.choose || 1) !== (n.answer || []).length) err.push('choose ≠ largo de la clave');
    if (letters.some(l => !n.optionsES || !n.optionsES[l] || !n.whyES || !n.whyES[l])) err.push('faltan traducciones o por qué');
    if (letters.some(l => n.whyES && n.whyES[l] && /^Correcta/.test(n.whyES[l]) !== n.answer.includes(l))) err.push('por qué no coincide con la clave');
    if (!(n.domain >= 1 && n.domain <= 6)) err.push('dominio inválido');
    if (err.length) { problems.push(`${path.basename(f)} ${id}: ${err.join(', ')}`); continue; }
    seenIds.add(id);
    out.push({
      id,
      source: n.origin ? `Importada: ${n.origin}` : 'Creada desde documentación oficial',
      origin: n.origin ? 'imported' : 'generated',
      domain: n.domain,
      sub: n.sub,
      status: 'OK',
      difficulty: n.difficulty || 2,
      outOfScope: false,
      qEN: n.qEN,
      qES: n.qES,
      exhibit: n.exhibit || null,
      options: n.options.map(o => ({ letter: o.letter, text: o.text })),
      answer: n.answer,
      choose: n.choose || n.answer.length,
      ...(n.match ? { match: n.match } : {}),
      originalAnswer: n.answer.join(', '),
      optionsES: n.optionsES,
      whyES: n.whyES,
      expES: n.expES || null,
      explanation: '',
      note: n.note || '',
      hint: n.hint || '',
      ref: n.ref || null,
      duplicates: [],
      needsImage: false,
    });
  }
}

const count = (arr, key) => arr.reduce((m, q) => { const k = typeof key === 'function' ? key(q) : q[key]; m[k] = (m[k] || 0) + 1; return m; }, {});
const reliable = out.filter(q => ['OK', 'FIXED', 'TRIVIAL'].includes(q.status) && !q.outOfScope);
const header = `// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)\n/* Generado por tools/build_bank.js — no editar a mano. ${out.length} preguntas. */\n`;
fs.writeFileSync(path.join(ROOT, 'data', 'questions.js'), header + 'window.XSIAM_BANK = ' + JSON.stringify(out) + ';\n');
console.log('Preguntas:', out.length, '| duplicados descartados:', Object.keys(dups).length);
console.log('Por origen:', count(out, 'origin'));
console.log('Por estado:', count(out, 'status'));
console.log('Por dificultad:', count(out, 'difficulty'));
console.log('Confiables por dominio (sin fuera de alcance):', count(reliable, 'domain'));
console.log('Fuera de alcance:', out.filter(q => q.outOfScope).length, '| con exhibit:', out.filter(q => q.exhibit).length, '| Choose N:', out.filter(q => q.choose > 1).length);
console.log('Con traducción de alternativas:', out.filter(q => q.optionsES).length, '/', out.length);
if (problems.length) {
  console.warn(`\nPreguntas nuevas descartadas por errores (${problems.length}):`);
  problems.forEach(p => console.warn('  ' + p));
}
