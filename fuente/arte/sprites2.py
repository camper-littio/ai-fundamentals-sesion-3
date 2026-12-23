#!/usr/bin/env python3
# Recorta, alinea y baja a píxel nativo las hojas nuevas: 3 filas más del personaje y la hoja del Centinela.
import subprocess, sys
Z = sys.argv[1]; OUT = sys.argv[2]
L = lambda p: (p[0] * 299 + p[1] * 587 + p[2] * 114) // 1000

def load(path):
    w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip().split(','))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], capture_output=True, check=True).stdout
    return w, h, raw

def frames(path, cols, rows):
    W, H, b = load(path); cw, ch = W / cols, H / rows; out = []
    for r in range(rows):
        for c in range(cols):
            x0, y0, x1, y1 = int(c * cw), int(r * ch), int((c + 1) * cw), int((r + 1) * ch)
            xs, ys = [], []
            for y in range(y0, y1):
                for x in range(x0, x1):
                    if b[(y * W + x) * 4 + 3] > 128: xs.append(x); ys.append(y)
            bb = (min(xs), min(ys), max(xs), max(ys))
            top = [x for x, y in zip(xs, ys) if y <= bb[1] + (bb[3] - bb[1]) * 0.3]
            out.append(dict(cell=(x0, y0, x1, y1), bb=bb, cx=sum(top) / len(top), mx=(bb[0] + bb[2]) / 2, my=(bb[1] + bb[3]) / 2))
    return W, H, b, out

def native(sheet, fr, s, CW, CH, mode='feet'):
    W, H, b, _ = sheet
    sw, sh = round(CW * s), round(CH * s)
    if mode == 'feet': left, top = round(fr['cx'] - sw / 2), fr['bb'][3] + 1 - sh
    else: left, top = round(fr['mx'] - sw / 2), round(fr['my'] - sh / 2)
    x0, y0, x1, y1 = fr['cell']; buf = bytearray(sw * sh * 4)
    for yy in range(sh):
        sy = top + yy
        if sy < y0 or sy >= y1: continue
        for xx in range(sw):
            sx = left + xx
            if sx < x0 or sx >= x1: continue
            i = (sy * W + sx) * 4
            if b[i + 3] > 128: o = (yy * sw + xx) * 4; buf[o:o + 4] = b[i:i + 4]
    out = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{sw}x{sh}', '-i', '-', '-vf', f'scale={CW}:{CH}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], input=bytes(buf), capture_output=True, check=True).stdout
    return bytearray(out)

def clean(px, CW, CH, buttons=False):
    # alfa duro; botones claros sobre camisa oscura -> blanco puro (solo personaje)
    get = lambda x, y: px[(y * CW + x) * 4:(y * CW + x) * 4 + 4] if 0 <= x < CW and 0 <= y < CH and px[(y * CW + x) * 4 + 3] > 110 else None
    out = bytearray(CW * CH * 4)
    for y in range(CH):
        for x in range(CW):
            p = get(x, y)
            if not p: continue
            col = bytes(p[:3])
            if buttons and 26 <= y < 52 and L(p) >= 100 and max(p[:3]) - min(p[:3]) < 45 and sum(1 for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and (q := get(x + dx, y + dy)) and L(q) < 50) >= 3:
                col = b'\xff\xff\xff'
            o = (y * CW + x) * 4; out[o:o + 4] = col + b'\xff'
    return out

def paste(sheet, SW, img, CW, CH, col, row, FW, FH, ox=1, oy=1):
    for y in range(CH):
        o = ((row * FH + y + oy) * SW + col * FW + ox) * 4
        sheet[o:o + CW * 4] = img[y * CW * 4:(y + 1) * CW * 4]

# --- personaje: filas 8 daño, 9 salto, 10 esquiva (mismo lienzo 58x70, alto de pie 64) ---
base = bytearray(open(sys.argv[3], 'rb').read())  # hoja actual 464x560 sin borde
HW, HFW, HFH = 464, 58, 70
hero = base + bytearray(HW * HFH * 3 * 4)
for r, name in enumerate(['Camper-dano', 'Camper-salto', 'Camper-esquiva']):
    sh = frames(f'{Z}/Personaje/{name}.png', 4, 2)
    s = (sh[3][0]['bb'][3] - sh[3][0]['bb'][1] + 1) / 64
    for c, fr in enumerate(sh[3]):
        paste(hero, HW, clean(native(sh, fr, s, 56, 68), 56, 68, True), 56, 68, c, 8 + r, HFW, HFH)
open(OUT + '/hero4.rgba', 'wb').write(hero)

# --- Centinela: cuadros de 128x120, alto de pie 104 ---
BW, BH = 128, 120; cols = 4; rows = 7
boss = bytearray(cols * BW * rows * BH * 4)
gd = frames(f'{Z}/Centinela/guardia-dano.png', 2, 2)
ma = frames(f'{Z}/Centinela/marcha-ataques.png', 4, 3)
em = frames(f'{Z}/Centinela/Embestida.png', 3, 1)
ll = frames(f'{Z}/Centinela/Lluvia-de-rocas.png', 3, 1)
ro = frames(f'{Z}/Centinela/Rocas-efectos.png', 3, 1)
hgt = lambda f: f['bb'][3] - f['bb'][1] + 1
plan = [  # (hoja, índices, fila, alto de referencia)
    (gd, [0, 1, 2, 3], 0, hgt(gd[3][0]) / 104),            # guardia, brazos cruzados, daño x2
    (ma, [0, 1, 2, 3], 1, hgt(ma[3][8]) / 104),            # marcha
    (ma, [4, 5, 6, 7], 2, hgt(ma[3][8]) / 104),            # puñetazo al suelo
    (ma, [8, 9, 10, 11], 3, hgt(ma[3][8]) / 104),          # rayo del núcleo
    (em, [0, 1, 2], 4, hgt(em[3][0]) / 96),                # embestida
    (ll, [0, 1, 2], 5, hgt(ll[3][0]) / 104),               # lluvia de rocas
]
for sh, idx, row, s in plan:
    for c, k in enumerate(idx):
        paste(boss, cols * BW, clean(native(sh, sh[3][k], s, BW - 2, BH - 2), BW - 2, BH - 2), BW - 2, BH - 2, c, row, BW, BH)
s = hgt(ro[3][0]) / 30
for c in range(3):
    img = clean(native(ro, ro[3][c], s, 40, 40, 'center'), 40, 40)
    paste(boss, cols * BW, img, 40, 40, c, rows - 1, BW, BH, 0, 0)
open(OUT + '/boss.rgba', 'wb').write(boss)
print('hero 464x770, boss', cols * BW, 'x', rows * BH)
