#!/usr/bin/env node
// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/** Genera data/audit/REPORTE_AUDITORIA.md con las preguntas corregidas, ambiguas e inventadas. */
const fs = require('fs');
const path = require('path');
global.window = {};
require(path.join(__dirname, '..', 'data', 'questions.js'));
const bank = window.XSIAM_BANK;
const sections = [
  ['FIXED', 'Claves corregidas', 'La respuesta del banco original era incorrecta. El simulador usa la clave corregida.'],
  ['FABRICATED', 'Premisas inventadas', 'Usan términos, estados, funciones o datasets que no existen en XSIAM. Quedan fuera de práctica y simulacros por defecto.'],
  ['AMBIGUOUS', 'Ambiguas', 'Hay más de una respuesta defendible, falta una imagen o depende de la versión. Solo aparecen si las activas.'],
];
const clean = s => String(s || '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
let md = `# Reporte de auditoría del banco de preguntas\n\nGenerado por \`tools/audit_report.js\`. ${bank.length} preguntas únicas tras eliminar duplicados.\n\n`;
const count = {};
bank.forEach(q => { count[q.status] = (count[q.status] || 0) + 1; });
md += '| Estado | Cantidad |\n|---|---|\n' + Object.entries(count).map(([k, v]) => `| ${k} | ${v} |`).join('\n') + '\n\n';
for (const [st, title, desc] of sections) {
  const qs = bank.filter(q => q.status === st);
  md += `## ${title} (${qs.length})\n\n${desc}\n\n| ID | Dominio | Pregunta | Original | Corregida | Nota |\n|---|---|---|---|---|---|\n`;
  md += qs.map(q => `| ${q.id} | D${q.domain} (${q.sub}) | ${clean(q.qEN).slice(0, 140)} | ${clean(q.originalAnswer).slice(0, 40)} | ${q.answer.join(', ')} | ${clean(q.note)} |`).join('\n') + '\n\n';
}
fs.writeFileSync(path.join(__dirname, '..', 'data', 'audit', 'REPORTE_AUDITORIA.md'), md);
console.log('REPORTE_AUDITORIA.md generado');
