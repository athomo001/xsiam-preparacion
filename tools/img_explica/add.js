// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
// node add.js S leccion < "n: texto" -> agrega a data/img_explica.md; exige una línea por imagen
const fs=require('fs'),[,,S,id]=process.argv,l=JSON.parse(fs.readFileSync(`${S}/${id}.json`));
const t=new Map([...fs.readFileSync(0,'utf8').matchAll(/^(\d+): (.+)$/gm)].map(m=>[+m[1],m[2].trim()]));
const falta=l.map((_,i)=>i+1).filter(n=>!t.has(n));if(falta.length||t.size!==l.length)throw Error(`${id}: faltan ${falta} (${t.size}/${l.length})`);
const f='data/img_explica.md',cur=fs.readFileSync(f,'utf8');if(cur.includes(`## ${id}\n`))throw Error('ya existe '+id);
fs.writeFileSync(f,cur.trimEnd()+`\n\n## ${id}\n`+l.map((p,i)=>`${p.split('/').pop().replace(/\.\w+$/,'')}: ${t.get(i+1)}`).join('\n')+'\n');console.log(id,'ok',l.length);
