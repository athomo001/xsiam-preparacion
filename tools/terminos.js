// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Corrige traducciones literales del material ("cosido", "Sala de Crisis", "OGC"…) y unifica cada término con el
 * nombre que usa la consola y el examen. Solo toca texto en español: ni código, ni lo marcado lang="en", ni el OCR.
 * Se aplica al final de build_study.js, con los id de bloque ya calculados: notas y progreso no se mueven.
 * Autocomprobación: node tools/terminos.js
 */
const L = '(?<![\\p{L}\\p{N}_])', R = '(?![\\p{L}\\p{N}_])';
const cap = (from, to) => /^\p{Lu}/u.test(from) ? to[0].toUpperCase() + to.slice(1) : to;
const rule = (re, to, only) => ({ re: new RegExp(`${L}(?:${re})${R}`, 'giu'), to, only });

const RULES = [
  // stitched = unido con sus registros. No es "correlacionado": las correlation rules son otra cosa
  rule('(?:problemas|incidencias|issues) (?:combinad|cosid|vinculad)[oa]s ?[/(] ?stitched issues\\)?', 'issues unidos (stitched issues)'),
  rule('(?:problemas|incidencias|issues) (?:combinad|cosid)[oa]s', 'issues unidos (stitched issues)'),
  rule('(?:problemas|incidencias|alertas|issues) no (?:combinad|cosid)[oa]s', 'issues no unidos'),
  rule("incidencia combinada ?/ ?['‘]?atada['’]?", 'incidencia unida (stitched issue)'),
  rule('(?:problema|issue) (?:combinad|cosid)o', 'issue unido (stitched issue)'),
  // Nombres de la consola
  rule('salas? de (?:crisis|guerra)', 'War Room'),
  rule('terminal en vivo', 'Live Terminal'),
  rule('centro de acciones', 'Action Center'),
  rule('OGC', 'CGO'),
  rule('una intuición', 'un insight'),
  rule('clientes potenciales', 'pistas (leads)'),
  rule('generadores finales \\(final spawners\\)', 'final spawners'),
  rule('generadores \\(spawners\\)', 'spawners'),
  rule('máquinas? virtual(?:es)? (?:del? )?(?:broker|intermediario|corredor)', 'Broker VM'),
  rule('puntos finales', 'endpoints'),
  rule('libros? de (?:estrategias|jugadas)', 'playbook'),
  rule('manuales de (?:procedimientos|Cortex XSIAM)', 'playbooks'),
  rule('catálogo de manuales', 'catálogo de playbooks'),
  // Parsing y datos
  rule('(reglas?) de análisis(?: sintáctico)?', '$1 de parsing'),
  rule('análisis sintáctico', 'parsing'),
  rule('conjuntos de datos', 'datasets'),
  rule('conjunto de datos', 'dataset'),
  rule('preajustes', 'presets'),
  rule('preajuste', 'preset'),
  // Etapas de XQL: el nombre que se escribe en la consulta
  rule('(etapas?) de modificación', '$1 alter', /^m8/),
  rule('(etapas?) de filtrado', '$1 filter', /^m8/),
  rule('(etapas?) de configuración', '$1 config', /^m8/),
  rule('(etapas?) de compilación', '$1 comp', /^m8/),
  rule('(etapas?) de unión', '$1 join', /^m8/),
  rule('(etapas?) de llamada', '$1 call', /^m8/),
  rule('(etapas?) de vista', '$1 view', /^m8/),
  rule('(etapas?) de destino', '$1 target', /^m8/),
  rule('(etapas?) de dataset', '$1 dataset', /^m8/),
  rule('formato sintáctico', 'syntactic sugar'),
  // Multi-tenant
  rule('(?:la )?multitenencia', 'el modelo multi-tenant'),
  rule('multiusuario', 'multi-tenant'),
  rule('(?:usuario|inquilino)s secundarios', 'tenants secundarios', /^m4-l(9|10)$/),
  rule('(?:usuario|inquilino) (principal|secundario)', 'tenant $1', /^m4-l(9|10)$/),
];

// "la incidencia destacada" → "el issue destacado": cambia también el artículo y los adjetivos
const ART = { la: 'el', las: 'los', una: 'un', unas: 'unos', esta: 'este', estas: 'estos', esa: 'ese', esas: 'esos', dicha: 'dicho', dichas: 'dichos',
  otra: 'otro', otras: 'otros', nueva: 'nuevo', nuevas: 'nuevos', misma: 'mismo', mismas: 'mismos', toda: 'todo', todas: 'todos', muchas: 'muchos',
  varias: 'varios', alguna: 'algún', algunas: 'algunos', ninguna: 'ningún', cuya: 'cuyo', cuyas: 'cuyos', primera: 'primer', numerosas: 'numerosos' };
const INC = new RegExp(`${L}((?:(?:${Object.keys(ART).join('|')})\\s+){0,3})(incidencias?)((?:\\s+(?:[yo]\\s+)?\\p{L}+(?:ad|id|uest|uev|rític|ecífic|stóric|únic|iert|xtern|ntern|istint|icios|echos|sitiv|egativ)as?${R}){0,2})`, 'giu');
const fixInc = (m, arts, noun, adj) =>
  arts.replace(/\p{L}+/gu, w => cap(w, ART[w.toLowerCase()])) + cap(noun, /s$/i.test(noun) ? 'issues' : 'issue') + adj.replace(/a(s?)(?=\s|$)/g, 'o$1');

// "problema" es issue, salvo cuando significa falla o dificultad
const KEEP_PROBLEM = /^(m0|m5-|m6-|m9-l[12]$|m4-l[1257]$|m8-l12$)/;
const PROBLEM = new RegExp(`${L}problemas?${R}`, 'giu');
const BEFORE = /(soluci\p{L}+|resol\p{L}+|resuelv\p{L}+|diagn\p{L}+|sin|posibles?|potenciales|provo\p{L}+|caus\p{L}+|evit\p{L}+|ningún|cualquier|importante|planteamiento|encontr\p{L}+|tiene|tener|hay|si|principal(?:es)?)(?: (?:de|del|el|los|un|estos|este|algún|otros))*\s*$/iu;
const AFTER = /^ (?:de (?:rendimiento|conectividad|red|política|configuración|\p{L}*cumplimiento|confianza|compatibilidad|formato|sintaxis|integración|acceso|memoria)|con (?:el|la|los|las) |comunes|técnicos|conocidos|como|importante|o tarea|operativos|que resuelve|habitual)/iu;
const fixProblem = (m, at, s) => BEFORE.test(s.slice(Math.max(0, at - 40), at)) || AFTER.test(s.slice(at + m.length, at + m.length + 40))
  ? m : cap(m, /s$/i.test(m) ? 'issues' : 'issue');

function fixText(s, lessonId) {
  // Contador de Google Translate ("1.027 / 5.000") pegado con la pregunta, a veces tras repetirla en inglés
  s = s.replace(/^(\s*).*?[\d.]+\s\/\s5\.000\s*/, '$1');
  for (const r of RULES) if (!r.only || r.only.test(lessonId)) s = s.replace(r.re, (m, a) => cap(m, r.to.replace('$1', a)));
  s = s.replace(INC, fixInc);
  if (!KEEP_PROBLEM.test(lessonId)) s = s.replace(PROBLEM, fixProblem);
  return s.replace(/(?<![\p{L}])([Dd]e|[Aa]) el (?=issue|modelo multi-tenant)/gu, (m, p) => p + 'l ').replace(/(issues? (?:están|está|son|es|como)) (\p{L}+d)a(s?)(?!\p{L})/giu, '$1 $2o$3');
}

// Corrige solo los textos visibles en español del HTML
const SKIP = /(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<details[\s\S]*?<\/details>|<(\w+)[^>]*lang="en"[^>]*>[\s\S]*?<\/\2>|<[^>]+>)/g;
function fixHtml(html, lessonId) {
  let out = '', last = 0;
  for (const m of html.matchAll(SKIP)) { out += fixText(html.slice(last, m.index), lessonId) + m[0]; last = m.index + m[0].length; }
  return out + fixText(html.slice(last), lessonId);
}

module.exports = { fixText, fixHtml };

if (require.main === module) {
  const assert = require('assert');
  const t = (a, b, id = 'm10-l7') => assert.strictEqual(fixText(a, id), b);
  t('Los problemas cosidos pueden revelar', 'Los issues unidos (stitched issues) pueden revelar');
  t('la incidencia destacada', 'el issue destacado');
  t('Las incidencias relacionadas', 'Los issues relacionados');
  t('solucionar problemas de red', 'solucionar problemas de red');
  t('resolución de problemas', 'resolución de problemas');
  t('agrupa los problemas en casos', 'agrupa los issues en casos');
  t('el nombre de la incidencia', 'el nombre del issue');
  t('El OGC es el ancestro', 'El CGO es el ancestro');
  t('la etapa de modificación', 'la etapa alter', 'm8-l6');
  assert.strictEqual(fixHtml('<pre>problemas</pre><p title="problemas">los problemas</p>', 'm10-l1'), '<pre>problemas</pre><p title="problemas">los issues</p>');
  t('Which one? 1.027\u00a0/ 5.000 ¿Cuál es?', '¿Cuál es?');
  console.log('terminos.js: ok');
}
