// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
// Comprueba las guías de la Consola: cada consulta funciona (o falla a propósito), cada imagen existe y pertenece a una sola guía. Uso: node tools/test_console.js [-v]
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..'), box = { performance };
box.window = box;
vm.createContext(box);
['js/mock-data.js', 'js/xql-engine.js', 'js/console-guides-xql.js', 'js/console-guides.js', 'js/console-hotspots.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf-8'), box, { filename: f }));
const cat = { ...box.XQL_CATALOG, datasets: { ...box.XQL_CATALOG.datasets, ...box.CONSOLE_DEMO } };
const run = q => { try { const r = box.XQL.createEngine(cat).run(q); return { n: r.rows.length, row: r.rows[0] }; } catch (e) { return { err: e.message, n: 0 }; } };
const imgs = new Set(fs.readdirSync(path.join(dir, 'data/study_img')).map(f => f.replace(/\.\w+$/, '')));
const bad = [], seen = new Set();
for (const g of box.CONSOLE_XQL) {
  for (const i of g.imgs) { if (!imgs.has(i)) bad.push(`${i}: no existe esa imagen`); if (seen.has(i)) bad.push(`${i}: repetida`); seen.add(i); }
  const a = run(g.xql), b = g.fix && run(g.fix), zero = /^Cero filas/.test(g.look), id = g.imgs[0];
  if (g.fix ? a.n : a.err || (!a.n && !zero)) bad.push(`${id}: ${g.fix ? `debía fallar y devolvió ${a.n} filas` : a.err || '0 filas'}`);
  if (g.fix && !b.n) bad.push(`${id}: la corrección no funciona: ${b.err || '0 filas'}`);
  if (process.argv[2] === '-v') console.log(id, a.err || `${a.n} ${JSON.stringify(a.row || null).slice(0, 200)}`, b ? `→ ${b.err || b.n}` : '');
}
const short = new Set();
for (const [id, g] of Object.entries(box.CONSOLE_GUIDES)) for (const [p, from] of g.imgs.split(' ').map(x => x.split(':'))) {
  if (from && !(+from > 0 && (g.mission || +from < g.steps.length))) bad.push(`guía ${id}: ${p}:${from} no es un paso válido`);
  const n = [...imgs].filter(i => i.startsWith(p)).length;
  if (n !== 1) bad.push(`guía ${id}: ${p} corresponde a ${n} imágenes`);
  if (short.has(p)) bad.push(`guía ${id}: ${p} ya está en otra guía`);
  short.add(p);
}
for (const i of Object.keys(box.CONSOLE_HOTSPOTS)) if (!imgs.has(i)) bad.push(`${i}: recuadros de una imagen que no existe`);
console.log(`${short.size} imágenes con guía a mano, ${Object.keys(box.CONSOLE_HOTSPOTS).length} capturas con recuadros`);
console.log(`${box.CONSOLE_XQL.length} consultas, ${seen.size} imágenes, ${bad.length} problemas`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
