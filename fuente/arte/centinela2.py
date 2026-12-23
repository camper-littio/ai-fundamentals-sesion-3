#!/usr/bin/env python3
# Ataques v2 del Centinela (pack v8, Centinela/Ataques-v2): 4 ataques x 2 capas (centinela, efectos), 96 cuadros de 512x288 a 24 fps.
# Las hojas originales miden 4096x3456 (56 MB cada una al decodificarse): aquí se recorta cada cuadro a sus píxeles visibles,
# se quitan los repetidos y todo va a un solo atlas. Salida: centinela2.png + centinela2.json ([sx, sy, w, h, dx, dy] por cuadro).
# Uso: python3 -I centinela2.py <carpeta Ataques-v2> <carpeta de salida>
import json, subprocess, sys

SRC, OUT = sys.argv[1], sys.argv[2]
ATKS = ['ground_slam', 'core_blast', 'shoulder_charge', 'rock_rain']
CW, CH, N, AW = 512, 288, 96, 2048

def load(path):
    w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip().split(','))
    return w, subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], capture_output=True, check=True).stdout

crops, meta = {}, {}
for a in ATKS:
    meta[a] = {}
    for layer in ('centinela', 'efectos'):
        W, raw = load(f'{SRC}/{a}/{layer}.png')
        out = []
        for n in range(N):
            x0, y0 = CW * (n % 8), CH * (n // 8)
            xa, xb, ya, yb = CW, -1, CH, -1
            for y in range(CH):
                al = raw[((y0 + y) * W + x0) * 4 + 3:((y0 + y) * W + x0 + CW) * 4:4]
                s = al.lstrip(b'\0')
                if not s: continue
                xa = min(xa, CW - len(s)); xb = max(xb, len(al.rstrip(b'\0')) - 1); ya = min(ya, y); yb = y
            if xb < 0: out.append(None); continue
            w, h = xb - xa + 1, yb - ya + 1
            px = b''.join(raw[((y0 + y) * W + x0 + xa) * 4:((y0 + y) * W + x0 + xa + w) * 4] for y in range(ya, yb + 1))
            crops.setdefault((w, h, px), []).append((a, layer, n))
            out.append([w, h, xa, ya, (w, h, px)])
        meta[a][layer] = out
        del raw

# estantes: de más alto a más bajo, filas de AW de ancho
place, x, y, sh = {}, 0, 0, 0
for key in sorted(crops, key=lambda k: -k[1]):
    w, h, _ = key
    if x + w > AW: x, y, sh = 0, y + sh + 1, 0
    place[key] = (x, y); x += w + 1; sh = max(sh, h)
AH = y + sh
buf = bytearray(AW * AH * 4)
for (w, h, px), (sx, sy) in place.items():
    for r in range(h):
        buf[((sy + r) * AW + sx) * 4:((sy + r) * AW + sx + w) * 4] = px[r * w * 4:(r + 1) * w * 4]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{AW}x{AH}', '-i', '-', '-pix_fmt', 'rgba', f'{OUT}/centinela2.png'], input=bytes(buf), check=True)
js = {a: {('c' if l == 'centinela' else 'e'): [None if f is None else [*place[f[4]], f[0], f[1], f[2], f[3]] for f in fr] for l, fr in ls.items()} for a, ls in meta.items()}
json.dump(js, open(f'{OUT}/centinela2.json', 'w'), separators=(',', ':'))
print(f'atlas {AW}x{AH}, {len(crops)} cuadros únicos de {sum(len(v) for v in crops.values())}')
