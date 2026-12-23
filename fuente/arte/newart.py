# Arte nuevo en pixel-art, dibujado por código:
#  - un subjefe nuevo (fila 7 de minis.png): Arnés (El harness), 3 poses de 120x96
#  - puertas de los pasillos (doors.png): 9 diseños, uno por sala, 4 cuadros de 36x56 (cerrada, entreabierta, abierta con luz, abierta)
# Uso: python3 -I newart.py <minis.png actual> <carpeta de salida>
import sys, math, subprocess
SRC, OUT = sys.argv[1], sys.argv[2]


def hx(s):
    return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def mixc(a, b, t):
    a, b = hx(a) if isinstance(a, str) else a, hx(b) if isinstance(b, str) else b
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)


class Spr:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.c = [[None] * w for _ in range(h)]

    def put(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.c[y][x] = hx(c) if isinstance(c, str) else c

    def get(s, x, y):
        return s.c[y][x] if 0 <= x < s.w and 0 <= y < s.h else None

    # máscaras: conjuntos de puntos
    @staticmethod
    def rect(x, y, w, h):
        return {(i, j) for i in range(x, x + w) for j in range(y, y + h)}

    @staticmethod
    def ell(cx, cy, rx, ry):
        return {(i, j) for i in range(int(cx - rx) - 1, int(cx + rx) + 2) for j in range(int(cy - ry) - 1, int(cy + ry) + 2)
                if ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1}

    @staticmethod
    def poly(pts):
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        out = set()
        for j in range(int(min(ys)), int(max(ys)) + 1):
            for i in range(int(min(xs)), int(max(xs)) + 1):
                px_, py_, inside = i + 0.5, j + 0.5, False
                for k in range(len(pts)):
                    (x1, y1), (x2, y2) = pts[k], pts[(k + 1) % len(pts)]
                    if (y1 > py_) != (y2 > py_) and px_ < (x2 - x1) * (py_ - y1) / (y2 - y1) + x1:
                        inside = not inside
                if inside:
                    out.add((i, j))
        return out

    @staticmethod
    def line(x0, y0, x1, y1, w=1):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        out = set()
        for k in range(n + 1):
            x, y = x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n
            for i in range(-(w // 2), w - w // 2):
                for j in range(-(w // 2), w - w // 2):
                    out.add((round(x) + i, round(y) + j))
        return out

    # pinta una forma con luz arriba a la izquierda y sombra abajo a la derecha
    def shape(s, m, base, hi=None, sh=None):
        hi = hi or mixc(base, '#ffffff', 0.35)
        sh = sh or mixc(base, '#000000', 0.45)
        mid = mixc(base, sh, 0.5)
        for (x, y) in m:
            if (x - 1, y) not in m or (x, y - 1) not in m:
                c = hi
            elif (x + 1, y) not in m or (x, y + 1) not in m:
                c = sh
            elif (x + 2, y) not in m or (x, y + 2) not in m:
                c = mid
            else:
                c = base
            s.put(x, y, c)

    def fill(s, m, c):
        for (x, y) in m:
            s.put(x, y, c)

    def glow(s, cx, cy, r, c, amax):
        c = hx(c)
        for y in range(int(cy - r), int(cy + r) + 1):
            for x in range(int(cx - r), int(cx + r) + 1):
                d = math.hypot(x - cx, y - cy) / r
                o = s.get(x, y)
                if d < 1 and o is not None:
                    a = amax * math.ceil((1 - d) * 3) / 3
                    s.put(x, y, tuple(min(255, round(o[i] + c[i] * a)) for i in range(3)) + (255,))

    def outline(s, c='#120c14'):
        c = hx(c)
        add = [(x, y) for y in range(s.h) for x in range(s.w) if s.c[y][x] is None and any(
            s.get(x + dx, y + dy) is not None and s.get(x + dx, y + dy) != c for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for x, y in add:
            s.c[y][x] = c


IRON, LEATHER, GOLD, BRASS = '#5f5c78', '#7a4420', '#d9a441', '#c08a2c'


# ---------- Arnés: un gólem-jaula que guarda el orbe de fuego (el modelo) ----------
def arnes(pose):
    s = Spr(120, 96)
    dy = {0: 0, 1: 2, 2: 12}[pose]
    lean = {0: 0, 1: -5, 2: 0}[pose]
    cx = 60 + lean
    # piernas y botas
    if pose == 2:  # arrodillado
        s.shape(s.rect(40, 80, 34, 8), IRON)
        s.shape(s.rect(36, 86, 22, 6), '#3a384c'); s.shape(s.rect(64, 86, 24, 6), '#3a384c')
    else:
        spread = 6 if pose == 1 else 0
        s.shape(s.rect(44 - spread, 70, 11, 18), IRON); s.shape(s.rect(65 + spread // 2, 70, 11, 18), IRON)
        s.shape(s.rect(38 - spread, 86, 19, 7), '#3a384c'); s.shape(s.rect(63 + spread // 2, 86, 19, 7), '#3a384c')
    # cintura con hebilla
    s.shape(s.rect(cx - 17, 62 + dy, 34, 9), LEATHER)
    s.shape(s.rect(cx - 3, 63 + dy, 7, 7), GOLD)
    # jaula: fondo oscuro, orbe, barrotes y aros
    cage = s.ell(cx, 44 + dy, 22, 20)
    s.fill(cage, '#1a0e08')
    if pose != 2:
        s.glow(cx, 46 + dy, 18, '#ff6b2c', 0.55)
        if pose == 0:
            orb = s.ell(cx, 46 + dy, 8, 8)
            s.shape(orb, '#ff8a2c', '#ffe08a', '#c8401a'); s.fill(s.ell(cx - 2, 44 + dy, 3, 3), '#fff2c0')
    bars = [-18, -12, -6, 0, 6, 12, 18] if pose == 0 else [-18, -12, 12, 18] if pose == 1 else [-18, -10, 8, 18]
    for bx in bars:
        m = {(x, y) for (x, y) in s.rect(cx + bx - 1, 24 + dy, 3, 42) if (x, y) in s.ell(cx, 44 + dy, 23, 21)}
        if pose == 2 and bx in (-10, 8):
            m = {(x + (1 if bx > 0 else -1) * max(0, (y - 40 - dy) // 6), y) for (x, y) in m if y > 34 + dy}
        s.shape(m, IRON)
    for ry in (30, 58):
        ring = {(x, y) for (x, y) in s.rect(cx - 23, ry + dy, 47, 3) if (x, y) in s.ell(cx, 44 + dy, 23, 21)}
        s.shape(ring, '#4a4860')
    # correas del arnés y hebilla del pecho
    for a, b in (((cx - 22, 28 + dy), (cx - 10, 64 + dy)), ((cx + 22, 28 + dy), (cx + 10, 64 + dy))):
        s.shape(s.line(*a, *b, 4), LEATHER)
    s.shape(s.rect(cx - 22, 27 + dy, 45, 4), LEATHER)
    s.shape(s.rect(cx - 3, 26 + dy, 7, 6), GOLD)
    # hombreras
    s.shape(s.ell(cx - 26, 30 + dy, 9, 8), IRON); s.shape(s.ell(cx + 26, 30 + dy, 9, 8), IRON)
    # brazos
    if pose == 0:
        s.shape(s.rect(cx - 34, 34, 10, 26), IRON); s.shape(s.ell(cx - 29, 64, 7, 6), '#4a4860')
        s.shape(s.rect(cx + 24, 34, 10, 26), IRON); s.shape(s.ell(cx + 29, 64, 7, 6), '#4a4860')
    elif pose == 1:  # un brazo al frente y el otro arriba: lanza el orbe
        s.shape(s.rect(cx - 50, 30 + dy, 24, 9), IRON); s.shape(s.ell(cx - 52, 34 + dy, 7, 7), '#4a4860')
        s.shape(s.rect(cx + 24, 6 + dy, 10, 26), IRON); s.shape(s.ell(cx + 29, 6 + dy, 7, 6), '#4a4860')
        orb = s.ell(cx - 52, 22 + dy, 9, 9)
        s.shape(orb, '#ff8a2c', '#ffe08a', '#c8401a'); s.fill(s.ell(cx - 54, 20 + dy, 3, 3), '#fff2c0')
        for k, (x, y) in enumerate([(cx - 40, 26), (cx - 36, 30), (cx - 44, 14), (cx - 62, 16)]):
            s.fill(s.rect(x, y + dy, 3, 2), '#ffd166' if k % 2 else '#ff6b2c')
    else:  # colgando hasta el piso
        s.shape(s.rect(cx - 36, 36 + dy, 10, 34), IRON); s.shape(s.ell(cx - 31, 86, 7, 5), '#4a4860')
        s.shape(s.rect(cx + 26, 36 + dy, 10, 34), IRON); s.shape(s.ell(cx + 31, 86, 7, 5), '#4a4860')
    # casco con visera encendida
    hy = 8 + dy + (4 if pose == 2 else 0)
    hxx = cx + (3 if pose == 2 else 0)
    s.shape(s.ell(hxx, hy + 9, 11, 10) | s.rect(hxx - 11, hy + 9, 23, 8), IRON)
    s.fill(s.rect(hxx - 9, hy + 10, 12, 3), '#ffb030' if pose != 2 else '#4a2a14')
    if pose != 2:
        s.fill(s.rect(hxx - 8, hy + 11, 4, 1), '#fff2c0')
    s.shape(s.rect(hxx - 2, hy - 3, 5, 4), GOLD)
    if pose == 2:  # estrellas de mareo
        for x, y in ((cx - 16, 4), (cx + 2, 1), (cx + 18, 5)):
            s.fill({(x, y + 2), (x + 1, y + 1), (x + 1, y + 2), (x + 1, y + 3), (x + 2, y + 2)}, '#ffe08a')
    s.outline()
    return s


# ---------- puertas: marco y hoja según la sala ----------
W, H = 36, 56
def arch_mask(inset):
    r = 18 - inset
    return {(x, y) for y in range(inset, H) for x in range(inset, W - inset)
            if y >= 18 or (x - 17.5) ** 2 + (y - 18) ** 2 <= (r + 0.5) ** 2}


OUTER, INNER = arch_mask(0), arch_mask(4)
DOORS = [
    # (marco, luz de adentro, hoja)
    ('#3d3856', '#ff6b2c', 'cage'), ('#6a3424', '#ff6b2c', 'forge'), ('#2f5a62', '#5fe8ff', 'hatch'),
    ('#4a2e18', '#b05cff', 'books'), ('#3a3a4a', '#ffd166', 'vault'), ('#2e4034', '#5cffa0', 'grate'),
    ('#8a6218', '#ffb020', 'hive'), ('#2e3448', '#ffd166', 'clock'), ('#5a3a1e', '#ffb050', 'map'),
]


def leaf(kind):
    lw, lh = W - 8, H - 4
    s = Spr(lw, lh)
    full = {(x - 4, y - 4) for (x, y) in INNER}
    if kind in ('forge', 'books', 'map', 'clock'):
        wood = {'forge': '#6a4024', 'books': '#3a2414', 'map': '#5a3a1e', 'clock': '#2a2e40'}[kind]
        for i in range(0, lw, 4):
            s.shape({p for p in full if i <= p[0] < i + 4}, mixc(wood, '#000000', 0.15 * ((i // 4) % 2)))
    if kind == 'forge':
        for by in (12, 36):
            s.shape({p for p in full if by <= p[1] < by + 3}, '#4a4860')
            for x in range(3, lw - 2, 6): s.put(x, by + 1, '#a8a2c0')
        s.fill(s.rect(9, 19, 10, 8), '#1a0a06'); s.fill(s.rect(10, 22, 8, 4), '#ff6b2c'); s.fill(s.rect(11, 24, 6, 2), '#ffd166')
        for x in (11, 14, 17): s.fill(s.rect(x, 19, 1, 8), '#4a4860')
    if kind == 'books':
        for sy in (12, 24, 36):
            s.shape({p for p in full if sy + 9 <= p[1] < sy + 11}, '#6a4a2a')
            x = 2
            for k in range(8):
                c = ['#4a1e5a', '#5a1e2e', '#1e2e5a', '#1e4a3a', '#5a4a1e'][k % 5]
                h_ = 7 + (k * 3) % 3
                s.fill(s.rect(x, sy + 9 - h_, 2 + k % 2, h_), c); s.put(x, sy + 9 - h_, mixc(c, '#ffffff', 0.4))
                x += 3 + k % 2
                if x > lw - 4: break
    if kind == 'map':
        s.shape(s.rect(5, 12, 18, 16), '#c9a86a', '#e8d4a0', '#8a7044')
        for (a, b) in (((8, 24), (12, 18)), ((12, 18), (17, 22)), ((17, 22), (20, 15))):
            s.fill(s.line(*a, *b), '#6a3a1e')
        s.fill(s.line(18, 13, 21, 16) | s.line(21, 13, 18, 16), '#a01e2e')
        s.shape(s.rect(4, 36, 20, 3), '#4a4860')
    if kind == 'clock':
        s.shape(s.ell(13.5, 14, 9, 9), '#d9a441', '#ffe08a', '#7a5418'); s.shape(s.ell(13.5, 14, 7, 7), '#e8d8b0')
        s.fill(s.line(13, 14, 13, 9), '#2a1a10'); s.fill(s.line(13, 14, 17, 15), '#2a1a10')
        s.shape(s.rect(3, 34, 22, 3), '#c08a2c'); s.shape(s.ell(7, 44, 4, 4), '#8a6418'); s.shape(s.ell(19, 42, 3, 3), '#8a6418')
    if kind == 'hatch':
        s.shape(full, '#3a5a64', '#6a9aa6', '#1a2e34')
        for (x, y) in [(2, 20), (lw - 3, 20), (2, 44), (lw - 3, 44), (13, 4)]: s.put(x, y, '#a8d0d8')
        s.shape({(x, y) for (x, y) in s.ell(13.5, 28, 9, 9) if (x, y) not in s.ell(13.5, 28, 6, 6)}, '#c0c8d0', '#ffffff', '#6a7280')
        s.fill(s.line(5, 28, 22, 28, 2) | s.line(13, 19, 13, 37, 2), '#c0c8d0'); s.shape(s.ell(13.5, 28, 2, 2), '#e0505e')
        s.shape(s.rect(0, 42, lw, 4), '#b06a32')
    if kind == 'vault':
        s.shape(full, '#4a4a5c', '#7a7a90', '#24242e')
        s.shape({(x, y) for (x, y) in s.ell(13.5, 26, 11, 11) if (x, y) not in s.ell(13.5, 26, 8, 8)}, '#d9a441', '#ffe08a', '#7a5418')
        for k in range(6):
            a = k * math.pi / 3
            s.fill(s.line(13, 26, round(13 + math.cos(a) * 7), round(26 + math.sin(a) * 7)), '#d9a441')
        s.shape(s.ell(13.5, 26, 2, 2), '#2a1a08')
        s.fill(s.rect(12, 42, 3, 5), '#120c08')
    if kind == 'hive':
        R = 4.2
        for (x, y) in full:
            best = min(((x - (c * R * 1.73 + (R * 0.87 if r % 2 else 0))) ** 2 + (y - r * R * 1.5) ** 2, r, c) for r in range(0, 14) for c in range(-1, 8))
            d = math.sqrt(best[0])
            s.put(x, y, '#5a3a10' if d > R * 0.78 else ('#c08a24' if (best[1] * 3 + best[2]) % 4 == 0 else '#8a5a14'))
        for x in range(0, lw, 3): s.fill(s.rect(x, 0, 2, 2 + (x * 7) % 5), '#e0aa3a')
    if kind in ('cage', 'grate'):
        bar = '#5f5c78' if kind == 'cage' else '#4a5a50'
        for x in range(1, lw, 5):
            s.shape({p for p in full if x <= p[0] < x + 2}, bar)
        for by in ((10, 30, 46) if kind == 'cage' else (16, 40)):
            s.shape({p for p in full if by <= p[1] < by + 2}, bar)
        if kind == 'grate':
            s.shape(s.line(20, 4, 20, 22, 1), '#8a9a90'); s.shape({(x, y) for (x, y) in s.ell(17, 25, 4, 4) if (x, y) not in s.ell(17, 25, 2, 2) and y >= 25}, '#8a9a90')
            for x in range(0, lw, 4): s.put(x, lh - 3, '#3a6a2a'); s.put(x + 1, lh - 2, '#2a5a2a')
    # recorta a la forma del arco
    for y in range(lh):
        for x in range(lw):
            if (x, y) not in full: s.c[y][x] = None
    return s


def door(frame_kind, frame, glow, kind):
    s = Spr(W, H)
    # marco de piedra o material, con dovelas
    s.shape(OUTER - INNER, frame_kind)
    for k in range(9):
        a = math.pi + k * math.pi / 8
        x, y = round(17.5 + math.cos(a) * 16), round(18 + math.sin(a) * 16)
        s.put(x, y, mixc(frame_kind, '#000000', 0.5))
    for y in range(22, H, 8):
        s.put(1, y, mixc(frame_kind, '#000000', 0.5)); s.put(W - 2, y, mixc(frame_kind, '#000000', 0.5))
    # adentro: oscuro, con la luz de la sala si está abierta
    s.fill(INNER, '#0a0810')
    if frame in (1, 2) or kind in ('cage', 'grate'):
        s.glow(17.5, H, 22 if frame == 2 else 16, glow, 0.55 if frame == 2 else 0.35)
    if frame == 3 and kind in ('cage', 'grate'):
        s.fill(INNER, '#0a0810')
    lf = leaf(kind)
    scale = [1.0, 0.5, 0.14, 0.14][frame]
    lw = lf.w
    for y in range(lf.h):
        for x in range(lw):
            sx = int(x / scale) if scale < 1 else x
            if sx < lw and x < max(1, round(lw * scale)):
                c = lf.c[y][sx]
                if c is not None and (4 + x, 4 + y) in INNER:
                    s.put(4 + x, 4 + y, mixc(c, '#000000', 0.35) if frame else c)
    # umbral: la puerta se apoya en el piso
    s.shape(s.rect(0, H - 3, W, 3), mixc(frame_kind, '#000000', 0.25))
    s.outline()
    return s


def save(sheet_w, sheet_h, cells, path):
    buf = bytearray(sheet_w * sheet_h * 4)
    for (sp, ox, oy) in cells:
        for y in range(sp.h):
            for x in range(sp.w):
                c = sp.c[y][x]
                if c is not None:
                    i = ((oy + y) * sheet_w + ox + x) * 4
                    buf[i:i + 4] = bytes(c)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{sheet_w}x{sheet_h}', '-i', '-', '-pix_fmt', 'rgba', path], input=bytes(buf), check=True)


# minis.png: las 7 filas que ya existen + Arnés (fila 7) + Brújula (fila 8)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], capture_output=True, check=True).stdout
assert len(raw) == 360 * 672 * 4, len(raw)
old = Spr(360, 672)
for y in range(672):
    for x in range(360):
        i = (y * 360 + x) * 4
        if raw[i + 3] > 0: old.c[y][x] = tuple(raw[i:i + 4])
# Brújula quedó sin usar: en El mapa está Konrad, que ayuda en vez de pelear
cells = [(old, 0, 0)] + [(arnes(p), p * 120, 7 * 96) for p in range(3)]
save(360, 768, cells, f'{OUT}/minis.png')
save(4 * W, 9 * H, [(door(f, g, gl, k), fr * W, r * H) for r, (f, gl, k) in enumerate(DOORS) for fr, g in enumerate(range(4))], f'{OUT}/doors.png')
print('ok')
