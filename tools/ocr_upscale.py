# Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
import os, sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in os.listdir(src):
    im = Image.open(os.path.join(src, f)).convert('RGB')
    w, h = im.size
    k = 3 if h <= 200 else (2 if h <= 400 and w <= 2000 else 1)
    if k > 1: im = im.resize((w*k, h*k), Image.LANCZOS)
    im.save(os.path.join(dst, os.path.splitext(f)[0] + '.png'))
