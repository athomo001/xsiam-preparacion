// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
const fs=require('fs');global.window={};eval(fs.readFileSync('data/study.js','utf8'));let r={};for(const m of window.XSIAM_STUDY.filter(m=>m.section)){const h=m.blocks.map(b=>b.html).join('');const a=(h.match(/<img /g)||[]).length,b=(h.match(/img-explica/g)||[]).length;const k=m.id.split('-')[0];(r[k]=r[k]||[m.section,0,0]);r[k][1]+=a;r[k][2]+=b}
console.log(r)
