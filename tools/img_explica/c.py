# Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
# contexto recortado: 420 caracteres antes de cada imagen y 260 despues
import sys,re
S=sys.argv[1]
for id in sys.argv[2:]:
    t=open(f'{S}/{id}.txt',encoding='utf-8').read();keep=[False]*len(t)
    for m in re.finditer(r'\[IMG[^\]]*\]',t):
        for i in range(max(0,m.start()-330),min(len(t),m.end()+140)):keep[i]=True
    out='';p=True
    for ch,k in zip(t,keep):
        if k: out+=ch
        elif p: out+=' … '
        p=k
    print('=====',id);print(re.sub(r'\n\s*','\n',out))
