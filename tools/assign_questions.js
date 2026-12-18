// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Asigna cada pregunta del banco a la lección del programa que más se le parece (lesson.qs = ids).
 * Compite entre las lecciones que cubren su subtema del blueprint; otra lección solo gana si es claramente más parecida.
 * shortcut: parecido por palabras (TF-IDF), puede errar entre lecciones vecinas; corregir a mano en data/audit/lesson_overrides.json.
 */
const fs = require('fs');
const path = require('path');

const OUTSIDE = 0.6; // peso de una lección que no cubre el subtema
const words = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z_][a-z0-9_]{2,}/g) || [];
const counts = list => list.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());

module.exports = function assignQuestions(lessons, questionsFile) {
  const src = fs.readFileSync(questionsFile, 'utf-8');
  const bank = JSON.parse(src.slice(src.indexOf('window.XSIAM_BANK = ') + 20).trim().replace(/;$/, ''));
  const overridesFile = path.join(path.dirname(questionsFile), 'audit', 'lesson_overrides.json');
  const overrides = fs.existsSync(overridesFile) ? JSON.parse(fs.readFileSync(overridesFile, 'utf-8')) : {};

  const tf = lessons.map(l => counts([...words(l.blocks.map(b => b.text).join(' ')), ...Array(8).fill(words(l.title)).flat()]));
  const df = new Map();
  tf.forEach(m => m.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)));
  const vector = m => {
    const v = new Map();
    let norm = 0;
    m.forEach((n, w) => { if (df.has(w)) { const x = (1 + Math.log(n)) * Math.log(lessons.length / df.get(w)); v.set(w, x); norm += x * x; } });
    return { v, norm: Math.sqrt(norm) || 1 };
  };
  const docs = tf.map(vector);
  lessons.forEach(l => { l.qs = []; });
  for (const q of bank) {
    let best = lessons.find(l => l.id === overrides[q.id]);
    if (overrides[q.id] && !best) throw new Error(`lesson_overrides.json: no existe la lección ${overrides[q.id]}`);
    if (!best) {
      const right = q.options.filter(o => q.answer.includes(o.letter)).map(o => `${o.text} ${(q.optionsES || {})[o.letter] || ''}`).join(' ') + (q.match || []).flat().join(' ');
      const { v, norm } = vector(counts(words([q.qEN, q.qES, right, right, q.expES, q.explanation].join(' '))));
      let top = -1;
      lessons.forEach((l, i) => {
        let dot = 0;
        v.forEach((x, w) => { dot += x * (docs[i].v.get(w) || 0); });
        const score = dot / (norm * docs[i].norm) * (l.subs.includes(q.sub) ? 1 : OUTSIDE);
        if (score > top) { top = score; best = l; }
      });
    }
    best.qs.push(q.id);
  }
  console.log(`Preguntas asignadas: ${bank.length} · lecciones sin preguntas del banco: ${lessons.filter(l => !l.qs.length).map(l => l.id).join(', ') || 'ninguna'}`);
};
