// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
// uso: node ctx.js leccion -> texto con marcadores [IMG n hash] y lista json
const fs=require('fs');global.window={};eval(fs.readFileSync('data/study.js','utf8'));
const S=process.argv[2],id=process.argv[3];const m=window.XSIAM_STUDY.find(x=>x.id===id);let n=0,l=[];
let t='';for(const b of m.blocks){if(/-simple$/.test(b.id))continue;t+='\n## '+b.title+'\n'+b.html.replace(/<details class="img-text">[\s\S]*?<\/details>/g,'').replace(/<img[^>]*src="([^"]*)"[^>]*>/g,(_,s)=>{l.push(s);return `\n[IMG ${++n} ${s.split('/').pop()}]\n`}).replace(/<[^>]+>/g,' ').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n')}
fs.writeFileSync(S+'/'+id+'.json',JSON.stringify(l));console.log(t);
