# Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
# mosaico compacto: columnas de 760, cada imagen va a la columna mas baja
import sys,json,glob,os
from PIL import Image,ImageDraw,ImageFont
S=sys.argv[1];F=ImageFont.truetype('arialbd.ttf',24);W=760;MAX=1560
for id in sys.argv[2:]:
    for f in glob.glob(f'{S}/{id}_*.png'): os.remove(f)
    l=json.load(open(f'{S}/{id}.json'))
    if not l: continue
    sh=[];cols=None
    def new():
        im=Image.new('RGB',(W*2,MAX),'#777');sh.append([im,ImageDraw.Draw(im),[0,0]])
    new()
    for n,p in enumerate(l,1):
        a=Image.open(p).convert('RGBA');bg=Image.new('RGBA',a.size,'white');bg.alpha_composite(a);a=bg.convert('RGB')
        r=min((W-8)/a.width,460/a.height,1.15);a=a.resize((max(1,int(a.width*r)),max(1,int(a.height*r))),Image.LANCZOS)
        im,d,c=sh[-1];k=0 if c[0]<=c[1] else 1
        if c[k]+a.height+32>MAX: new();im,d,c=sh[-1];k=0
        d.text((k*W+4,c[k]+2),f'#{n}',fill='yellow',font=F);im.paste(a,(k*W+4,c[k]+30));c[k]+=a.height+34
    for i,(im,d,c) in enumerate(sh,1): im.crop((0,0,W*2,max(c))).save(f'{S}/{id}_{i}.png')
    print(id,len(l),len(sh),end=' | ')
