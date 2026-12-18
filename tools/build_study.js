#!/usr/bin/env node
// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Construye data/study.js (pestaña Estudio) a partir de los módulos Markdown del proyecto.
 *  - Limpia el texto convertido desde PDF (palabras pegadas, marcadores de página, viñetas) — tools/text_clean.js
 *  - Extrae las imágenes base64 incrustadas a data/study_img/ (deduplicadas por hash)
 *  - Convierte Markdown a HTML con un conversor mínimo (sin dependencias)
 *  - Convierte las tablas de "Knowledge Check" en tarjetas de autoevaluación (pregunta → mostrar respuesta)
 *  - Añade a cada imagen su descripción (la frase "La imagen muestra…" del texto) y, si el OCR es legible,
 *    la transcripción de su texto (data/ocr_images.json, generado con tools/ocr_images.ps1)
 *  - Divide cada módulo en bloques por encabezado para el índice y el buscador
 *  - Parte cada sección del programa oficial (tools/programa.js) en lecciones y le asigna a cada una sus preguntas del banco
 * Uso: node tools/build_study.js (después de build_bank.js: lee data/questions.js)
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const clean = require('./text_clean');
const PROGRAMA = require('./programa');
const EXTRA_CARDS = require('../data/cards_extra.json');
// Alternativas incorrectas en inglés (mismo orden que en kc_opciones.txt) y por qué la correcta es correcta
const KC_EN = require('../data/kc_en_porque.json');
// qEn/aEn en ese archivo corrigen el inglés que el material trae vacío o dañado
const enFix = id => { const x = KC_EN[id] || {}; return { ...(x.qEn ? { qEn: x.qEn } : {}), ...(x.aEn ? { aEn: x.aEn } : {}) }; };
// Alternativas incorrectas de cada tarjeta y arreglos de las que el material trae dañadas (data/kc_opciones.txt)
const KC = {};
for (const l of fs.readFileSync(path.join(__dirname, '..', 'data', 'kc_opciones.txt'), 'utf-8').split(/\r?\n/)) {
  if (!l.trim() || l[0] === '#') continue;
  const m = /^([0-9a-f]{10}) ([|?=]) (.+)$/.exec(l);
  const key = m && { '|': 'w', '?': 'q', '=': 'a' }[m[2]];
  const o = m && (KC[`kc-${m[1]}`] = KC[`kc-${m[1]}`] || {});
  if (!m || o[key]) throw new Error(`data/kc_opciones.txt, línea mal escrita o repetida: ${l}`);
  o[key] = key === 'w' ? m[3].split(' | ').map(s => s.trim()) : m[3];
}
const kcFix = fc => { const o = KC[fc.id] || {}; return { ...fc, q: o.q || fc.q, a: o.a || fc.a }; };
const assignQuestions = require('./assign_questions');
const { fixText, fixHtml } = require('./terminos');

const ROOT = path.join(__dirname, '..');
const PROJECT = path.join(ROOT, '..');
const IMG_DIR = path.join(ROOT, 'data', 'study_img');
const OCR_FILE = path.join(ROOT, 'data', 'ocr_images.json');

// Las 9 secciones del programa oficial van en tools/programa.js; aquí, lo que las rodea.
// Los id (m0, m1…) no se cambian: las notas y el progreso guardados dependen de ellos.
const START = '★ Empieza aquí (examen)';
const MODULES = [
  { id: 'm0', phase: START, file: 'simulador_v2/data/resumen_esencial.md', title: 'Resumen esencial por dominio (léelo primero)', domains: [1, 2, 3, 4, 5, 6, 'G'], curated: true },
  { id: 'm1', phase: START, file: '00_Guia_Certificacion/01_Guia_Estudio_XSIAM_Analyst.md', title: 'Guía de estudio y estrategia', domains: ['G'] },
  { id: 'm2', phase: START, file: '00_Guia_Certificacion/02_Datasheet_Oficial_XSIAM_Analyst.md', title: 'Blueprint y ficha técnica oficial', domains: ['G'] },
  ...PROGRAMA.map((s, i) => ({ ...s, phase: `${i + 1}. ${s.title}` })),
  { id: 'm3', phase: 'Otros (fuera del programa Analyst)', file: '06_Otros_Fuera_de_XSIAM_Analyst/07_PaloAlto_Cybersecurity_Survival_Guide.md', title: 'Cybersecurity Survival Guide', domains: ['G'] },
];

// ------------------------------------------------------------------
// Markdown → HTML mínimo
// ------------------------------------------------------------------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img loading="lazy" alt="${alt}" src="${src}">`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => /^(https?:|#)/.test(href) ? `<a href="${href}" target="_blank" rel="noopener">${t}</a>` : t);
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[\s(])_([^_\s][^_]*?)_(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[Number(i)])}</code>`);
  return s;
}

function slug(text, used) {
  let base = text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'sec';
  let id = base, n = 2;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
}

// Frase que describe la imagen vecina ("La imagen muestra…", "En el siguiente ejemplo…")
const IMG_SENTENCE = /(?:^|(?<=[.!?]\s))((?:La|Esta|En la|En esta|Esa) (?:imagen|captura|figura)[^.!?]*[.!?]|(?:La siguiente|El siguiente) (?:imagen|captura|figura|diagrama|ejemplo)[^.!?]*[.!?])/i;

// Tarjetas de autoevaluación: "Question? Answer" → { q, a }
function splitQA(s) {
  const i = s.lastIndexOf('?');
  if (i < 0 || i >= s.length - 2) return null;
  const q = s.slice(0, i + 1).trim(), a = s.slice(i + 1).trim().replace(/^[-:–]\s*/, '');
  return q.length > 8 && a ? { q, a } : null;
}

let OCR = {};
let FREQ = new Map();
const FLASHCARDS = [];
const imgStats = { caption: 0, ocr: 0 };

function figureHTML(src, alt, caption) {
  const base = (/study_img\/([0-9a-f]+)\./.exec(src) || [])[1];
  const lines = base && OCR[base];
  let ocrHtml = '', altText = alt;
  if (lines && lines.length) {
    const prose = clean.ocrToProse(lines);
    const quality = clean.ocrQuality(lines, FREQ);
    if (!altText && quality >= 0.6) altText = `Captura: ${prose.slice(0, 160)}`;
    if (quality >= 0.82 && prose.length >= 40) {
      ocrHtml = `<details class="img-text"><summary>📝 Leer el texto de esta imagen</summary><p>${esc(prose)}</p><p class="img-text-note">Transcripción automática: puede tener pequeños errores; ante la duda, mira la imagen.</p></details>`;
      imgStats.ocr++;
    }
  }
  if (caption) imgStats.caption++;
  return `<figure class="study-fig"><img loading="lazy" alt="${esc(caption || altText || 'Captura de la consola de Cortex')}" src="${src}" title="Clic para ampliar">${caption ? `<figcaption>${inline(caption)}</figcaption>` : ''}${ocrHtml}</figure>`;
}

function mdToBlocks(md, prefix, moduleTitle) {
  const lines = md.split(/\r?\n/);
  const blocks = [];               // { id, level, title, html: [] }
  const used = new Set();
  let cur = { id: `${prefix}-intro`, level: 1, title: 'Introducción', html: [] };
  blocks.push(cur);
  let i = 0;
  let para = [];
  let expectObjectives = false;
  let pendingFigure = null;        // figura recién emitida, por si la frase siguiente la describe
  let kcCount = 0;

  const pushHtml = h => { cur.html.push(h); if (!/^<figure/.test(h)) pendingFigure = null; };
  // Subtítulo: si la sección actual ya es larga, abre una sección nueva (bloques cortos = más fáciles de leer,
  // de escuchar y de marcar como estudiados); si no, queda como subtítulo dentro de la sección
  const curLen = () => cur.html.reduce((n, h) => n + h.replace(/<[^>]+>/g, '').length, 0);
  const subhead = title => {
    const plain = title.replace(/^🎯\s*/, '');
    if (curLen() > 1600 && !/^🎯/.test(title) && plain.length >= 6) {
      cur = { id: `${prefix}-${slug(plain, used)}`, level: 4, title: plain, html: [] };
      blocks.push(cur);
      pendingFigure = null;
    } else {
      pushHtml(`<h5 class="subhead">${inline(title)}</h5>`);
    }
  };

  const flush = () => {
    if (!para.length) return;
    let text = para.join(' ').replace(/\s{2,}/g, ' ').trim();
    const single = para.length === 1;
    para = [];
    if (!text) return;

    // Objetivos del curso pegados en una sola línea → lista
    if (expectObjectives) {
      expectObjectives = false;
      const items = clean.splitObjectives(text);
      if (items) { pushHtml(`<ul class="objectives">${items.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`); return; }
    }
    if (/^Objetivos( del curso| de la lección| del módulo)?:?$/i.test(text)) {
      expectObjectives = true;
      subhead(`🎯 ${text.replace(/:$/, '')}`);
      return;
    }
    // La imagen anterior se describe en esta frase → pie de foto
    if (pendingFigure !== null) {
      const m = IMG_SENTENCE.exec(text);
      if (m && m.index === 0) {
        const idx = pendingFigure;
        cur.html[idx] = cur.html[idx].replace(/<figure class="study-fig"><img loading="lazy" alt="[^"]*"/, `<figure class="study-fig"><img loading="lazy" alt="${esc(m[1])}"`)
          .replace(/(<img [^>]*>)(?!<figcaption)/, `$1<figcaption>${inline(m[1])}</figcaption>`);
        imgStats.caption++;
        text = text.slice(m[1].length).trim();
        pendingFigure = null;
        if (!text) return;
      }
    }
    // Subtítulo suelto (línea corta sin punto final)
    if (single && clean.looksLikeSubheading(text)) { subhead(text); return; }
    // Título pegado a la primera frase del párrafo
    const glued = clean.splitGluedHeading(text);
    if (glued) {
      subhead(glued[0]);
      text = glued[1];
    }
    pushHtml(`<p>${inline(text)}</p>`);
  };

  // Imagen sola en su línea: si el párrafo anterior la describe, esa frase pasa a ser el pie de foto
  const emitFigure = (alt, src) => {
    let caption = '';
    const last = cur.html.length - 1;
    if (last >= 0 && /^<p>/.test(cur.html[last])) {
      const plain = cur.html[last].replace(/^<p>|<\/p>$/g, '');
      const m = /(?:^|[.!?]\s)((?:La|Esta|En la|En esta) (?:imagen|captura|figura)[^.!?<]*[.!?])\s*$/.exec(plain)
        || /(?:^|[.!?]\s)([^.!?<]*(?:se muestra(?:n)? (?:a continuación|en la (?:imagen|siguiente))|como se muestra a continuación)[^.!?<]*[.:])\s*$/.exec(plain);
      if (m) {
        caption = m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        // La frase se mueve al pie de foto (no se repite en el párrafo ni en la lectura en voz alta)
        const rest = plain.slice(0, plain.lastIndexOf(m[1])).trim();
        if (rest) cur.html[last] = `<p>${rest}</p>`; else cur.html.pop();
      }
    }
    cur.html.push(figureHTML(src, alt, caption));
    pendingFigure = caption ? null : cur.html.length - 1;
  };

  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    if (/^```/.test(t)) {
      flush();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) buf.push(lines[i++]);
      i++;
      pushHtml(`<pre class="code">${esc(buf.join('\n'))}</pre>`);
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(t);
    if (h) {
      flush();
      const level = h[1].length;
      const title = h[2].replace(/[*_`#]/g, '').replace(/\s+=+\s*.*$/, '').trim();
      if (level <= 4 && title) {
        cur = { id: `${prefix}-${slug(title, used)}`, level, title, html: [] };
        blocks.push(cur);
        pendingFigure = null;
      } else {
        pushHtml(`<h${Math.min(level + 1, 6)}>${inline(h[2])}</h${Math.min(level + 1, 6)}>`);
      }
      i++;
      continue;
    }
    if (/^(-{3,}|={3,}|\*{3,})$/.test(t)) { flush(); i++; continue; }
    if (/^\|.*\|$/.test(t) && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1].trim())) {
      flush();
      const rawRow = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = rawRow(t);
      i += 2;
      const body = [];
      while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) body.push(rawRow(lines[i++]));
      const all = [head, ...body];
      // ¿Tabla de Knowledge Check? (pregunta+respuesta en inglés | pregunta+respuesta en español)
      const qaRows = all.filter(r => r.length === 2 && splitQA(r[0]) && /[¿?]/.test(r[1]));
      if (head.length === 2 && qaRows.length >= Math.max(2, all.length * 0.6)) {
        const cards = qaRows.map(r => {
          const en = splitQA(r[0]);
          const es = splitQA(r[1]) || en;
          // Id estable: depende del texto de la pregunta, no de su posición (el progreso sobrevive a cambios del material)
          const id = `kc-${crypto.createHash('sha1').update(en.q).digest('hex').slice(0, 10)}`;
          kcCount++;
          const fc = kcFix({ id, m: prefix, b: cur.id, q: clean.cleanLine(es.q, FREQ), a: clean.cleanLine(es.a, FREQ), qEn: en.q, aEn: en.a });
          Object.assign(fc, enFix(id));
          if (!FLASHCARDS.some(x => x.id === id)) FLASHCARDS.push(fc); // la misma pregunta puede repetirse entre módulos
          // Como en el examen: primero en inglés y debajo en español; la respuesta y su porqué se arman al responder (app.js)
          return `<div class="kc-card" data-kc="${id}">
  <div class="kc-q kc-en" lang="en">${esc(fc.qEn)}</div>
  <div class="kc-es">${inline(fc.q)}</div>
  <div class="kc-opts"></div>
  <div class="kc-a" role="status" hidden></div>
</div>`;
        });
        pushHtml(`<div class="kc"><div class="kc-head">🧠 Mini cuestionario · ${cards.length} preguntas <span class="faint">Elige una alternativa: te dice al momento si acertaste.</span></div>${cards.join('')}</div>`);
        continue;
      }
      const cell = c => {
        // Imagen sola en una celda (iconos de acciones): se muestra como icono, sin OCR
        return inline(c);
      };
      pushHtml(`<div class="table-scroll"><table class="cheat"><thead><tr>${head.map(c => `<th>${cell(c)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^([*+-]|\d+[.)])\s+/.test(t)) {
      flush();
      const ordered = /^\d/.test(t);
      const items = [];
      while (i < lines.length && /^\s*([*+-]|\d+[.)])\s+/.test(lines[i])) {
        items.push(inline(lines[i].trim().replace(/^([*+-]|\d+[.)])\s+/, '')));
        i++;
        while (i < lines.length && lines[i].trim() === '' && i + 1 < lines.length && /^\s*([*+-]|\d+[.)])\s+/.test(lines[i + 1])) i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      pushHtml(`<${tag}>${items.map(x => `<li>${x}</li>`).join('')}</${tag}>`);
      continue;
    }
    if (/^>/.test(t)) {
      flush();
      const buf = [];
      while (i < lines.length && /^>/.test(lines[i].trim())) buf.push(lines[i++].trim().replace(/^>\s?/, ''));
      const body = buf.join(' ');
      const kind = /^\*\*(Importante|Advertencia|Precaución|Trampa)/i.test(body) ? 'warn'
        : /^\*\*(Nota|Sugerencia|Consejo|Tip|Recuerda|Mnemotecnia)/i.test(body) ? 'note'
        : /^\*\*(En el examen|Examen)/i.test(body) ? 'exam' : '';
      pushHtml(kind ? `<div class="callout-study ${kind}">${inline(body)}</div>` : `<blockquote>${inline(body)}</blockquote>`);
      continue;
    }
    if (t === '') { flush(); i++; continue; }
    const img = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(t);
    if (img) { flush(); emitFigure(img[1], img[2]); i++; continue; }
    para.push(t);
    i++;
  }
  flush();
  return blocks.filter(b => b.html.length || b.level <= 2);
}

const stripTags = h => h
  .replace(/<details class="img-text">[\s\S]*?<\/details>/g, m => ' ' + m.replace(/<[^>]+>/g, ' ') + ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

// ------------------------------------------------------------------
fs.mkdirSync(IMG_DIR, { recursive: true });
const writtenImgs = new Set(fs.readdirSync(IMG_DIR));
let imgCount = 0, imgBytes = 0;
const out = [];

if (fs.existsSync(OCR_FILE)) OCR = JSON.parse(fs.readFileSync(OCR_FILE, 'utf-8'));
else console.warn('Sin data/ocr_images.json: las imágenes no tendrán transcripción (ver tools/ocr_images.ps1)');

// Primera pasada: leer todo para construir el diccionario de palabras del corpus
const sources = MODULES.map(m => {
  const full = path.join(PROJECT, m.file);
  if (!fs.existsSync(full)) { console.warn('No existe', m.file); return null; }
  return fs.readFileSync(full, 'utf-8').replace(/<!--[\s\S]*?-->/g, '');
});
FREQ = clean.buildDictionary(sources.filter(Boolean));

MODULES.forEach((m, idx) => {
  let md = sources[idx];
  if (md === null) return;
  // Imágenes base64 → archivos
  md = md.replace(/!\[([^\]]*)\]\(data:image\/(png|jpe?g|gif|webp);base64,([A-Za-z0-9+/=\s]+)\)/g, (_, alt, ext, b64) => {
    const buf = Buffer.from(b64.replace(/\s+/g, ''), 'base64');
    const name = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 14) + '.' + (ext === 'jpeg' ? 'jpg' : ext);
    if (!writtenImgs.has(name)) { fs.writeFileSync(path.join(IMG_DIR, name), buf); writtenImgs.add(name); imgBytes += buf.length; }
    imgCount++;
    return `![${alt}](data/study_img/${name})`;
  });
  // Imágenes relativas al md original (carpetas *_img) → ruta desde simulador_v2
  const dir = path.dirname(m.file).replace(/\\/g, '/');
  md = md.replace(/!\[([^\]]*)\]\((?!data\/|https?:)([^)\s]+)\)/g, (_, alt, rel) => `![${alt}](${dir.startsWith('simulador_v2') ? '' : '../'}${path.posix.join(dir.replace(/^simulador_v2\/?/, ''), rel)})`);
  // El resumen propio ya está limpio; el material convertido desde PDF pasa por el limpiador
  if (!m.curated) md = clean.cleanMarkdown(md, FREQ);
  const prefix = m.id;
  const blocks = mdToBlocks(md, prefix, m.title).map(b => ({ id: b.id, level: b.level, title: clean.cleanLine(b.title, FREQ), html: b.html.join('\n') }));
  const full = blocks.map(b => ({ ...b, text: stripTags(`${b.title} ${b.html}`) }));
  const base = { phase: m.phase, file: m.file, outOfScope: !!m.outOfScope, curated: !!m.curated };
  if (!m.lessons) out.push({ ...base, id: prefix, title: m.title, domains: m.domains, blocks: full });
  else {
    const starts = m.lessons.map(([title, slugId]) => {
      const at = full.findIndex(b => b.id === `${prefix}-${slugId}`);
      if (at < 0) throw new Error(`No se encontró el inicio de la lección "${title}" (${prefix}-${slugId})`);
      return at;
    });
    if (starts.some((s, i) => i && s <= starts[i - 1])) throw new Error(`Lecciones desordenadas en ${m.title}`);
    // Antes de la primera lección solo puede haber títulos de portada
    if (full.slice(0, starts[0]).some(b => stripTags(b.html))) throw new Error(`Hay contenido sin lección en ${m.title}`);
    m.lessons.forEach(([title, , subs], i) => {
      const subList = subs.split(' ').filter(Boolean);
      const lesson = { ...base, id: `${prefix}-l${i + 1}`, section: m.title, title: `${i + 1}. ${title}`, subs: subList,
        domains: subList.length ? [...new Set(subList.map(x => Number(x[0])))] : ['G'], blocks: full.slice(starts[i], starts[i + 1]) };
      const ids = new Set(lesson.blocks.map(b => b.id));
      FLASHCARDS.forEach(c => { if (ids.has(c.b)) c.m = lesson.id; });
      // Cuestionarios que en el material vienen en texto corrido (sin tabla): transcritos y traducidos a mano
      for (const [q, ans, qEn, aEn] of EXTRA_CARDS[lesson.id] || []) {
        const id = `kc-${crypto.createHash('sha1').update(qEn || q).digest('hex').slice(0, 10)}`;
        FLASHCARDS.push(kcFix({ id, m: lesson.id, b: lesson.blocks[0].id, q, a: ans, qEn, aEn }));
      }
      out.push(lesson);
    });
  }
  console.log(`${m.file}: ${blocks.length} bloques`);
});

const lessons = out.filter(m => m.section);
if (lessons.length !== 59) throw new Error(`Se esperaban 59 lecciones y hay ${lessons.length}`);
assignQuestions(lessons, path.join(ROOT, 'data', 'questions.js'));

// Explicación "En simple" (data/en_simple.md) al principio de cada lección
const simple = new Map(fs.readFileSync(path.join(ROOT, 'data', 'en_simple.md'), 'utf-8').split(/^## (?=m\d+-l\d+\s*$)/m).slice(1)
  .map(s => [/^\S+/.exec(s)[0], s.replace(/^\S+/, '')]));
// Explicación de cada imagen (data/img_explica.md), debajo de la imagen; el lector de voz la lee como un párrafo más
// (una lista por imagen: la misma imagen puede salir dos veces en una lección, con textos en ese orden)
const explica = new Map();
let explicadas = 0;
for (const sec of fs.readFileSync(path.join(ROOT, 'data', 'img_explica.md'), 'utf-8').split(/^## /m).slice(1)) {
  const id = /^\S+/.exec(sec)[0];
  for (const m of sec.matchAll(/^(\w+): (.+)$/gm)) {
    const k = `${id}/${m[1]}`;
    explica.set(k, [...(explica.get(k) || []), m[2].trim()]);
    explicadas++;
  }
}
const addExplica = (html, id) => html.replace(/<img [^>]*src="[^"]*?([^"\/]+)\.\w+"[^>]*>/g, (img, file) => {
  const k = `${id}/${file}`, cola = explica.get(k);
  const t = cola && cola.shift();
  if (cola && !cola.length) explica.delete(k);
  return t ? `${img}<p class="img-explica"><strong>Qué muestra la imagen:</strong> ${esc(t)}</p>` : img;
});
// Correcciones de términos: al final, para no alterar los id ni la asignación de preguntas
for (const m of out) {
  if (!m.curated) for (const b of m.blocks) { b.title = fixText(b.title, m.id); b.html = addExplica(fixHtml(b.html, m.id), m.id); }
  if (m.section) {
    if (!simple.has(m.id)) throw new Error(`Falta "${m.id}" en data/en_simple.md`);
    const html = mdToBlocks(simple.get(m.id), `${m.id}-simple`)[0].html.join('\n');
    m.blocks.unshift({ id: `${m.id}-simple`, level: 2, title: '🧩 En simple', html });
    simple.delete(m.id);
  }
  for (const b of m.blocks) b.text = stripTags(`${b.title} ${b.html}`);
}
if (simple.size) throw new Error(`En data/en_simple.md sobran lecciones: ${[...simple.keys()].join(', ')}`);
if (explica.size) throw new Error(`En data/img_explica.md sobran imágenes: ${[...explica.keys()].join(', ')}`);
console.log(`imágenes explicadas: ${explicadas}`);
for (const c of FLASHCARDS) {
  c.q = fixText(c.q, c.m); c.a = fixText(c.a, c.m);
  const w = (KC[c.id] || {}).w;
  if (!w) throw new Error(`A la tarjeta ${c.id} le faltan alternativas en data/kc_opciones.txt: ${c.q}`);
  c.w = w.map(s => fixText(s, c.m));
  const x = KC_EN[c.id];
  if (!x || !x.why || !Array.isArray(x.wEn) || x.wEn.length !== c.w.length) throw new Error(`A la tarjeta ${c.id} le falta el inglés o el porqué en data/kc_en_porque.json: ${c.q}`);
  c.wEn = x.wEn; c.why = x.why; Object.assign(c, enFix(c.id));
  if (new Set([c.a, ...c.w].map(s => s.toLowerCase())).size !== c.w.length + 1) throw new Error(`Alternativas repetidas en la tarjeta ${c.id}`);
  delete KC[c.id];
}
if (Object.keys(KC).length) throw new Error(`En data/kc_opciones.txt sobran tarjetas: ${Object.keys(KC).join(', ')}`);

const js = '// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)\n/* Generado por tools/build_study.js — no editar a mano. */\nwindow.XSIAM_STUDY = ' + JSON.stringify(out) + ';\n'
  + 'window.XSIAM_FLASHCARDS = ' + JSON.stringify(FLASHCARDS) + ';\n';
fs.writeFileSync(path.join(ROOT, 'data', 'study.js'), js);
console.log(`study.js: ${(js.length / 1048576).toFixed(1)} MB · imágenes referenciadas: ${imgCount} · nuevas escritas: ${(imgBytes / 1048576).toFixed(1)} MB`);
console.log(`tarjetas de autoevaluación: ${FLASHCARDS.length} · imágenes con pie de foto: ${imgStats.caption} · con transcripción: ${imgStats.ocr}`);
