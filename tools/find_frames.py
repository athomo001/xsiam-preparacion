# Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
# Busca los recuadros amarillos o naranjas con que el curso marca dónde mirar o pulsar en sus capturas,
# y escribe js/console-hotspots.js (capturas guiadas de la Consola). Uso: python tools/find_frames.py   (necesita pillow y numpy)
import json, os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'data', 'study_img')
# Revisadas a ojo: son diagramas, texto suelto o etiquetas de color, no pantallas donde se pulsa
SKIP = set('''01f8c0977285d0 a6f3d9c7f9e055 62669120c85d65 1a65a1e74e4cf3 3d44bad8bb43c1 528d2b464e9f03 df71904c4e1443 187e5e0430ff3d
c8b2a9eccfbe1a 33177c891228bd c394fb05899b03 b668b628b35efc 0521e9e9c81b9e 6be3f2d59ece24 f84f801706df71 249c8d5b05ee43 060ca8b63b086e
69ce7260a66e9a df8f2fd19b44dd d1319e7e42a2d2 ebd8366442ff8a dd2c9a22dff972 778c470b07c5d3 d35b24cae1eaa9 e8a2e269a98848 c731a641f370a0
e116268a6505e6 78d65e3b809728 4410b5cb1fd9e6 83c21032d14444 6ea8f4c559da1b 46cc1377698143 b16d9b14068a58 eec81900c20f46 f9ef10e775e816
eb7d40f1cce6b2'''.split())


def frames(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    r, g, b = (np.asarray(im).astype(int)[..., k] for k in range(3))
    mark = ((r > 235) & (g > 150) & (g < 215) & (b < 70)) | ((r > 230) & (g > 135) & (g < 185) & (b > 50) & (b < 125) & (r - b > 120))
    if mark.sum() < 60:
        return []
    out, left = [], set(map(tuple, np.argwhere(mark).tolist()))
    while left:  # grupos de píxeles marcados que se tocan (con un hueco de hasta 1 píxel)
        todo = [left.pop()]
        group = list(todo)
        while todo:
            y, x = todo.pop()
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    p = (y + dy, x + dx)
                    if p in left:
                        left.remove(p)
                        todo.append(p)
                        group.append(p)
        if len(group) < 60:
            continue
        ys, xs = zip(*group)
        x0, y0 = min(xs), min(ys)
        bw, bh = max(xs) - x0 + 1, max(ys) - y0 + 1
        if bw < 12 or bh < 12:
            continue
        a = np.zeros((bh, bw), bool)
        for y, x in group:
            a[y - y0, x - x0] = True
        t = max(3, int(min(bw, bh) * .15))
        sides = (a[:t].any(0), a[-t:].any(0), a[:, :t].any(1), a[:, -t:].any(1))
        inside = a[bh // 4:bh - bh // 4, bw // 4:bw - bw // 4]
        # Es un marco si tiene los cuatro lados y el centro vacío (una etiqueta naranja está rellena)
        if min(s.mean() for s in sides) > .6 and inside.mean() < .15:
            out.append([round(100 * x0 / w, 2), round(100 * y0 / h, 2), round(100 * bw / w, 2), round(100 * bh / h, 2)])
    return sorted(out, key=lambda q: (q[1], q[0]))


found = {}
for f in sorted(os.listdir(SRC)):
    name = f.rsplit('.', 1)[0]
    if f.endswith('.png') and name not in SKIP:
        boxes = frames(os.path.join(SRC, f))
        if boxes:
            found[name] = boxes
with open(os.path.join(ROOT, 'js', 'console-hotspots.js'), 'w', encoding='utf-8', newline='\n') as out:
    out.write('// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)\n')
    out.write('// Generado por tools/find_frames.py — no editar a mano. Recuadros de cada captura, en % de su tamaño: [izquierda, arriba, ancho, alto]\n')
    out.write('window.CONSOLE_HOTSPOTS = {\n' + ',\n'.join(f'"{k}":{json.dumps(v, separators=(",", ":"))}' for k, v in found.items()) + '\n};\n')
print(len(found), 'capturas con recuadro,', sum(map(len, found.values())), 'recuadros')
