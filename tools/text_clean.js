// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Limpieza del texto convertido desde PDF (módulos teóricos) antes de pasarlo a HTML.
 *
 * Los .md salieron de una conversión PDF → texto → traducción automática y arrastran:
 *  - palabras pegadas ("enla", "deTodos", "alos")
 *  - marcadores de página ("=========PAGE")
 *  - viñetas "•" sueltas o en mitad de un párrafo
 *  - "Nota:" pegada al final de otro párrafo
 *  - términos traducidos que no coinciden con el examen ("puntos finales" = endpoints)
 *
 * Todo es heurístico pero conservador: si una regla no está segura, no toca el texto.
 * Uso: const clean = require('./text_clean'); const dict = clean.buildDictionary([md1, md2]);
 *      clean.cleanMarkdown(md, dict)
 */
'use strict';

// Palabras de función que suelen quedar pegadas a la siguiente en la conversión
const FW = ['de', 'en', 'del', 'la', 'el', 'los', 'las', 'a', 'y', 'al', 'con', 'por', 'para', 'un', 'una', 'su', 'sus',
  'que', 'o', 'se', 'lo', 'es', 'no', 'como', 'más', 'sin', 'sobre', 'entre', 'desde', 'hasta', 'este', 'esta', 'cada', 'si',
  'the', 'of', 'to', 'and', 'on', 'for'];
const FW_ES = new Set(FW.slice(0, 34));

// Palabras reales que la regla de frecuencias confundiría con dos palabras pegadas
const REAL_WORDS = new Set(['conforma', 'contenga', 'conversiones', 'demarca', 'demuestra', 'demuestran', 'demás', 'depila',
  'detiene', 'ellas', 'ellos', 'estados', 'lados', 'porque', 'separa', 'silos', 'sintácticas', 'denotación', 'aprueba',
  'conrol', 'además', 'acerca', 'ahora', 'aparte', 'abajo', 'afuera', 'aparece', 'aparecen', 'contiene', 'contienen',
  'contexto', 'conjunto', 'portal', 'detener', 'devuelve', 'devolver', 'informa',
  'ya', 'uno', 'ley', 'ello', 'ella', 'ola', 'sea', 'aun', 'eso', 'esa', 'yes', 'sede', 'seen', 'oy', 'aes', 'quede', 'databases',
  'unos', 'unas', 'sola', 'solo', 'solos']);

// Palabras de función cortas: "enla", "ylos", "dela" son dos de ellas pegadas
const SHORT_FW = new Set(['de', 'en', 'la', 'el', 'los', 'las', 'a', 'y', 'al', 'con', 'por', 'para', 'un', 'una', 'su', 'sus',
  'que', 'o', 'se', 'lo', 'del', 'le', 'les', 'es']);

// Correcciones puntuales que las reglas generales no alcanzan
const FIXES = { apartir: 'a partir', através: 'a través', reddefinida: 'red definida', porejemplo: 'por ejemplo', loscasos: 'los casos' };

const WORD_RE = /[A-Za-zÁÉÍÓÚÑáéíóúñü]+/g;

/** Frecuencias (en minúsculas) de todas las palabras del corpus: decide qué es una palabra real */
function buildDictionary(texts) {
  const freq = new Map();
  for (const t of texts) {
    const clean = t.replace(/\(data:image[^)]*\)/g, '');
    for (const w of clean.match(WORD_RE) || []) {
      const k = w.toLowerCase();
      freq.set(k, (freq.get(k) || 0) + 1);
    }
  }
  return freq;
}

/** "enla" → "en la"; "deTodos" → "de Todos". Solo si la segunda parte es una palabra frecuente */
function splitGlued(word, freq) {
  // Caso 1: palabra de función en minúscula + palabra con mayúscula ("deCortex", "delAsignador")
  const camel = /^([a-záéíóúñ]+)([A-ZÁÉÍÓÚÑ][a-záéíóúñ].*)$/.exec(word);
  if (camel && FW_ES.has(camel[1])) return `${camel[1]} ${camel[2]}`;

  const low = word.toLowerCase();
  if (FIXES[low]) return /^[A-ZÁÉÍÓÚ]/.test(word) ? FIXES[low][0].toUpperCase() + FIXES[low].slice(1) : FIXES[low];
  if (REAL_WORDS.has(low) || /[A-Z].*[A-Z]/.test(word)) return word;
  const c = freq.get(low) || 0;
  // Dos palabras de función pegadas ("enla", "ylos")
  for (let k = 1; k < low.length; k++) {
    const a = low.slice(0, k), b = low.slice(k);
    if (SHORT_FW.has(a) && SHORT_FW.has(b) && c * 15 < (freq.get(b) || 0)) return `${word.slice(0, k)} ${word.slice(k)}`;
  }
  if (low.length < 5) return word;
  // Dos palabras frecuentes pegadas en una forma que casi no aparece ("delcumplimiento", "cortexdetecta")
  if (low.length >= 9 && c <= 2) {
    for (let k = 3; k <= low.length - 5; k++) {
      if ((freq.get(low.slice(0, k)) || 0) >= 30 && (freq.get(low.slice(k)) || 0) >= 30) return `${word.slice(0, k)} ${word.slice(k)}`;
    }
  }
  for (const fw of FW) {
    if (!low.startsWith(fw) || low.length - fw.length < 3) continue;
    const rest = low.slice(fw.length);
    const rc = freq.get(rest) || 0;
    // La forma pegada es rara y la parte de la derecha muy común → casi seguro es un error de conversión
    if (rc >= 8 && c * 15 < rc) return `${word.slice(0, fw.length)} ${word.slice(fw.length)}`;
  }
  return word;
}

// Terminología: el examen es en inglés y la traducción automática usó equivalentes que confunden
const TERMS = [
  [/\bpuntos finales\b/g, 'endpoints'], [/\bPuntos finales\b/g, 'Endpoints'], [/\bPUNTOS FINALES\b/g, 'ENDPOINTS'],
  [/\bpunto final\b/g, 'endpoint'], [/\bPunto final\b/g, 'Endpoint'], [/\bPUNTO FINAL\b/g, 'ENDPOINT'],
  [/\binquilinos\b/g, 'tenants'], [/\bInquilinos\b/g, 'Tenants'], [/\binquilino\b/g, 'tenant'], [/\bInquilino\b/g, 'Tenant'],
  [/\bmanuales de procedimientos\b/g, 'playbooks'], [/\bmanual de procedimientos\b/g, 'playbook'],
  [/\b[Aa]signador de red de la máquina virtual (del agente|Broker)\b/g, 'Network Mapper de la Broker VM'],
  [/\b[Aa]signador de red\b/g, 'Network Mapper'],
  [/\bmáquina virtual Broker\b/g, 'Broker VM'], [/\bmáquina virtual del agente\b/g, 'Broker VM'],
];

/** Limpia una línea de texto normal (no código, no tablas de datos) */
function cleanLine(line, freq) {
  // Proteger código en línea y enlaces/imágenes
  const keep = [];
  let s = line.replace(/`[^`]*`|!?\[[^\]]*\]\([^)]*\)|https?:\/\/\S+/g, m => { keep.push(m); return `\u0001${keep.length - 1}\u0001`; });
  s = s.replace(WORD_RE, w => splitGlued(w, freq));
  for (const [re, rep] of TERMS) s = s.replace(re, rep);
  s = s
    .replace(/\s*=+\s*PAGE\b\s*/g, '\n\n')           // marcador de página en mitad del texto
    .replace(/\s*={4,}\s*/g, '\n\n')                  // separador "=======" pegado a un título
    .replace(/([a-záéíóúñ,;])\s*\.\.(?=\s|$)/g, '$1.') // ".." duplicado
    .replace(/\s+([,;:.)])(?=\s|$)/g, '$1')            // espacio antes de puntuación
    .replace(/\(\s+/g, '(')
    .replace(/([A-Za-záéíóúñ])\((?=[A-ZÁÉÍÓÚ][a-záéíóúñ]+ )/g, '$1 (')   // "XSIAM(Gestión Extendida" → "XSIAM (Gestión…"
    .replace(/ {2,}/g, ' ');
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => keep[Number(i)]);
}

/**
 * Normaliza el Markdown completo: marcadores de página, viñetas "•", notas pegadas.
 * Respeta bloques de código y tablas.
 */
function cleanMarkdown(md, freq) {
  const out = [];
  let inCode = false;
  for (let raw of md.split(/\r?\n/)) {
    const t = raw.trim();
    if (/^```/.test(t)) { inCode = !inCode; out.push(raw); continue; }
    if (inCode) { out.push(raw); continue; }
    if (/^=+\s*PAGE\s*$/i.test(t) || /^=+$/.test(t) || /^-{5,}$/.test(t)) { out.push(''); continue; }
    if (/^\|/.test(t)) { out.push(/^\|[\s:|-]+\|$/.test(t) ? t.replace(/-{4,}/g, '---').replace(/ {2,}/g, ' ') : cleanLine(t, freq)); continue; }
    if (/^#{1,6}\s/.test(t)) { out.push(cleanLine(t, freq)); continue; }

    let s = cleanLine(t, freq);
    // Viñeta "•" al inicio → lista Markdown
    s = s.replace(/^[•●▪◦]\s*/, '- ');
    // Viñetas "•" en mitad de una línea → una línea por ítem
    if (/\s[•●▪]\s/.test(s)) {
      const parts = s.split(/\s[•●▪]\s/);
      const first = parts.shift();
      out.push(first);
      if (!/^- /.test(first)) out.push('');
      parts.forEach(p => out.push(`- ${p.trim()}`));
      out.push('');
      continue;
    }
    // "… texto Nota: otra idea" → la nota va en su propio bloque destacado
    const nota = /^(.{25,}?[a-záéíóú0-9).])\s+(Nota|Importante|Sugerencia|Consejo|Advertencia|Precaución):\s+(.+)$/.exec(s);
    if (nota) {
      out.push(nota[1], '', `> **${nota[2]}:** ${nota[3]}`, '');
      continue;
    }
    if (/^(Nota|Importante|Sugerencia|Consejo|Advertencia|Precaución):\s+/.test(s)) {
      out.push('', `> ${s.replace(/^(\w+):/, '**$1:**')}`, '');
      continue;
    }
    out.push(s);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}

// ------------------------------------------------------------------
// Heurísticas sobre párrafos (las usa el conversor a HTML)
// ------------------------------------------------------------------

// Palabras que suelen abrir la primera frase tras un título pegado
const STARTERS = new Set(['Este', 'Esta', 'Estos', 'Estas', 'En', 'Puede', 'Puedes', 'Existen', 'Hay', 'Siga', 'Para', 'La', 'El',
  'Los', 'Las', 'Cortex', 'Un', 'Una', 'Cuando', 'Al', 'Si', 'Después', 'Antes', 'Desde', 'Utilice', 'Use', 'Seleccione', 'Vaya']);
const TRAILING_FW = new Set([...FW_ES, 'y', 'o', 'e', 'u', 'en', 'de', 'a']);

/**
 * "Inventario Unificado de Activos Esta lección describe…" → ["Inventario Unificado de Activos", "Esta lección describe…"]
 * Devuelve null si no parece un título pegado.
 */
function splitGluedHeading(text) {
  if (/^[-*\d<]/.test(text) || text.length < 40) return null;
  // Título duplicado: "Gestión, informes y cumplimiento Gestión, informes y cumplimiento Simplifica…"
  const dup = /^(.{6,80}?)\s+\1\s+(\S.{20,})$/.exec(text);
  if (dup) return [dup[1], dup[2]];
  const words = text.split(' ');
  for (let k = 2; k <= Math.min(11, words.length - 6); k++) {
    if (!STARTERS.has(words[k])) continue;
    const left = words.slice(0, k);
    const head = left.join(' ');
    if (/[.,;:!?()"«»]/.test(head)) return null;
    if (!/^[A-ZÁÉÍÓÚÑ¿]/.test(head)) return null;
    if (TRAILING_FW.has(left[left.length - 1].toLowerCase())) continue;
    const rest = words.slice(k).join(' ');
    // El resto tiene que ser una frase de verdad
    if (rest.split(' ').length < 6 || !/[.!?:]$/.test(rest.trim())) return null;
    return [head, rest];
  }
  return null;
}

/** Línea corta sin puntuación final, con mayúscula inicial: es un subtítulo perdido */
function looksLikeSubheading(text) {
  if (text.length < 3 || text.length > 85) return false;
  if (/[.;,!?]$/.test(text) || /^[-*\d>|!<]/.test(text)) return false;
  if (!/^[A-ZÁÉÍÓÚÑ¿"«]/.test(text)) return false;
  const words = text.split(/\s+/);
  // Fragmento de frase partido en dos líneas ("Esta lección abarca el módulo")
  if (/^(Esta|Este|Estos|Estas|En|Para|Si|Cuando|Puede|Puedes|Se|Al|Con|Por)$/.test(words[0]) && words.length > 2) return false;
  if (TRAILING_FW.has(words[words.length - 1].toLowerCase())) return false;
  return words.length <= 11;
}

/** "Describir A Investigar B Definir C" (objetivos del curso pegados) → ["Describir A", "Investigar B", …] */
function splitObjectives(text) {
  const parts = text.split(/\s+(?=(?:[A-ZÁÉÍÓÚ][a-záéíóúñ]+(?:ar|er|ir))\s)/);
  return parts.length >= 2 ? parts.map(p => p.trim()).filter(Boolean) : null;
}

/** Calidad de una transcripción OCR: fracción de palabras que existen en el corpus */
function ocrQuality(lines, freq) {
  const words = lines.join(' ').match(WORD_RE) || [];
  const long = words.filter(w => w.length >= 3);
  if (long.length < 8) return 0;
  return long.filter(w => (freq.get(w.toLowerCase()) || 0) >= 2).length / long.length;
}

/** Une las líneas OCR en prosa legible */
function ocrToProse(lines) {
  return lines.join('\n')
    .replace(/-\n(?=[a-záéíóú])/g, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

module.exports = { buildDictionary, cleanMarkdown, cleanLine, splitGluedHeading, looksLikeSubheading, splitObjectives, ocrQuality, ocrToProse };
