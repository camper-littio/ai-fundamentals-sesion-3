# Fondos pixel-art por sala: 480x270, se muestran a 4x (1920x1080) con image-rendering: pixelated.
# Uso: python3 -I bg.py <carpeta de salida>
import sys, zlib, struct, math, random
W, H = 480, 270
OUT = sys.argv[1]


def hx(s): return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


class Cv:
    def __init__(s, c): s.p = bytearray(bytes(hx(c)) * (W * H))
    def get(s, x, y): i = (y * W + x) * 3; return tuple(s.p[i:i + 3])
    def px(s, x, y, c):
        if 0 <= x < W and 0 <= y < H:
            i = (y * W + x) * 3; s.p[i:i + 3] = bytes(hx(c) if isinstance(c, str) else c)
    def mix(s, x, y, c, a):
        if 0 <= x < W and 0 <= y < H and a > 0:
            c = hx(c) if isinstance(c, str) else c; o = s.get(x, y)
            s.px(x, y, tuple(min(255, round(o[k] + (c[k] - o[k]) * a)) for k in range(3)))
    def add(s, x, y, c, a):
        if 0 <= x < W and 0 <= y < H and a > 0:
            c = hx(c) if isinstance(c, str) else c; o = s.get(x, y)
            s.px(x, y, tuple(min(255, round(o[k] + c[k] * a)) for k in range(3)))
    def rect(s, x, y, w, h, c):
        for yy in range(max(0, y), min(H, y + h)):
            for xx in range(max(0, x), min(W, x + w)): s.px(xx, yy, c)
    def line(s, x0, y0, x1, y1, c):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1): s.px(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c)
    def disc(s, cx, cy, r, c):
        for y in range(int(cy - r), int(cy + r) + 1):
            for x in range(int(cx - r), int(cx + r) + 1):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r: s.px(x, y, c)
    def ring(s, cx, cy, r0, r1, c):
        for y in range(int(cy - r1), int(cy + r1) + 1):
            for x in range(int(cx - r1), int(cx + r1) + 1):
                if r0 * r0 <= (x - cx) ** 2 + (y - cy) ** 2 <= r1 * r1: s.px(x, y, c)
    # brillo por bandas (4 escalones) para que la luz también sea pixel-art
    def glow(s, cx, cy, rx, ry, c, amax, steps=4):
        for y in range(int(cy - ry), int(cy + ry) + 1):
            for x in range(int(cx - rx), int(cx + rx) + 1):
                d = math.hypot((x - cx) / rx, (y - cy) / ry)
                if d < 1: s.add(x, y, c, amax * math.ceil((1 - d) * steps) / steps)
    # baja el contraste del centro (donde va el texto) hacia el color base, con borde escalonado
    def dim(s, base, f=0.45, x0=30, y0=26, x1=450, y1=238):
        b = hx(base)
        for y in range(H):
            for x in range(W):
                e = min(x - x0, x1 - x, y - y0, y1 - y)
                if e < 0: continue
                k = f if e >= 9 else (0.85, 0.7, 0.55)[e // 3] * (f / 0.45 if f < 0.45 else 1)
                o = s.get(x, y); s.px(x, y, tuple(round(b[i] + (o[i] - b[i]) * k) for i in range(3)))
    def png(s, name, base=None):
        if base: s.dim(base, 0.5, 24, -9, 456, 21)
        raw = b''.join(b'\0' + bytes(s.p[y * W * 3:(y + 1) * W * 3]) for y in range(H))
        ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
        open(f'{OUT}/{name}', 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw, 9)) + ch(b'IEND', b''))


def shade(c, f):
    c = hx(c) if isinstance(c, str) else c
    return tuple(max(0, min(255, round(v * f))) for v in c)


# muro de ladrillos o bloques: tono por pieza, luz arriba, sombra abajo, algún desportillado
def bricks(cv, r, bw, bh, cols, mortar, jitter=0, y0=0, y1=H, chip=0.25):
    for row, y in enumerate(range(y0, y1, bh)):
        x = -((row % 2) * bw // 2) - r.randrange(bw // 2) * (jitter > 0)
        while x < W:
            w = bw + (r.randint(-jitter, jitter) if jitter else 0)
            c = r.choice(cols)
            cv.rect(x, y, w - 1, bh - 1, c)
            cv.rect(x, y, w - 1, 1, shade(c, 1.35))
            cv.rect(x, y + bh - 2, w - 1, 1, shade(c, 0.72))
            cv.rect(x + w - 2, y + 1, 1, bh - 2, shade(c, 0.8))
            for _ in range(2):
                if r.random() < chip: cv.px(x + r.randrange(2, max(3, w - 3)), y + r.randrange(2, bh - 2), shade(c, 0.6))
            cv.rect(x + w - 1, y, 1, bh, mortar)
            x += w
        cv.rect(0, y + bh - 1, W, 1, mortar)


def pillar(cv, x, w, base, hi, lo, bands=None, band=None):
    cv.rect(x, 0, w, H, base)
    cv.rect(x, 0, 2, H, hi); cv.rect(x + w - 2, 0, 2, H, lo)
    if bands:
        for y in bands:
            cv.rect(x - 2, y, w + 4, 5, band); cv.rect(x - 2, y, w + 4, 1, shade(band, 1.4)); cv.rect(x - 2, y + 4, w + 4, 1, shade(band, 0.6))


def both(f):  # dibuja algo en los dos márgenes (izquierda y su espejo)
    f(lambda x: x); f(lambda x: W - 1 - x)


# ---------- 1 · Sala de los hilos (Nexum, el Arquitecto): nodos dorados unidos por hilos violetas ----------
def nexo():
    r = random.Random(11); cv = Cv('#0c0814')
    bricks(cv, r, 32, 16, ['#1c1628', '#201a30', '#181424', '#241c36'], '#0c0814', chip=0.35)
    nodes = [(60, 40), (130, 70), (200, 36), (280, 64), (350, 40), (420, 72), (90, 130), (170, 150), (240, 120), (310, 150), (390, 130), (60, 210), (140, 230), (240, 200), (330, 226), (420, 206)]
    links = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (0, 6), (1, 7), (2, 8), (3, 8), (4, 9), (5, 10), (6, 7), (7, 8), (8, 9), (9, 10), (6, 11), (7, 12), (8, 13), (9, 14), (10, 15), (11, 12), (12, 13), (13, 14), (14, 15)]
    for a, b in links:
        (x0, y0), (x1, y1) = nodes[a], nodes[b]
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n):
            x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n + 4 * math.sin(i / n * math.pi))
            cv.px(x, y, '#6a2a9a' if i % 3 else '#9a4ad0')
    for x, y in nodes:
        cv.glow(x, y, 12, 12, '#b05cff', 0.25)
        cv.rect(x - 3, y - 3, 7, 7, '#8a6418'); cv.rect(x - 2, y - 2, 5, 5, '#d9a441'); cv.rect(x - 1, y - 1, 3, 3, '#3a1a5a'); cv.px(x, y, '#e0b0ff')
    # rombo grande al centro, como el del pecho de Nexum
    cx, cy = 240, 130
    for d in range(26, -1, -1):
        c = '#3a1a5a' if d > 20 else '#6a2a9a' if d > 10 else '#c070ff'
        for k in range(-d, d + 1):
            cv.px(cx + k, cy - (d - abs(k)), c); cv.px(cx + k, cy + (d - abs(k)), c)
    cv.glow(cx, cy, 60, 60, '#b05cff', 0.3)
    cv.dim('#0c0814', 0.45)
    for x0 in (3, W - 25): pillar(cv, x0, 22, '#241c36', '#3a2e58', '#0e0a18', [28, 130, 232], '#8a6418')
    cv.rect(0, 262, W, 8, '#1c1628')
    for x in range(0, W, 24): cv.rect(x, 262, 23, 1, '#3a2e58')
    cv.glow(240, 268, 160, 14, '#b05cff', 0.2)
    cv.png('bg-nexo.png', '#0c0814')


# ---------- 1 · Forja (Brasa) ----------
def forge():
    r = random.Random(1); cv = Cv('#120806')
    bricks(cv, r, 22, 11, ['#2c1712', '#331a14', '#3a1f17', '#2a1410', '#40231a'], '#120806', jitter=6)
    # hollín arriba, calor abajo
    for y in range(0, 60):
        for x in range(W): cv.mix(x, y, '#080404', 0.55 * (1 - y / 60) if (x + y) % 2 or y < 40 else 0)
    cv.glow(240, 268, 300, 90, '#ff5a1a', 0.32)
    # horno grande al fondo
    cx, top = 240, 92
    for y in range(top, 262):
        hw = 70 if y > top + 70 else int(70 * math.sqrt(max(0, 1 - ((top + 70 - y) / 70) ** 2)))
        for x in range(cx - hw - 8, cx + hw + 9):
            inside = abs(x - cx) <= hw - 12 and y > top + 12
            cv.px(x, y, '#0d0504' if inside else ('#4a2a1e' if (x // 9 + y // 6) % 2 else '#3e2318'))
    cv.glow(cx, 258, 56, 40, '#ff7a1a', 0.75); cv.glow(cx, 262, 30, 18, '#ffe08a', 0.6)
    for i in range(26):  # brasas en la boca del horno
        x = cx - 50 + r.randrange(100); y = 246 + r.randrange(14); cv.rect(x, y, 2, 2, r.choice(['#ffd166', '#ff6b2c', '#ff9a3c']))
    # viga del techo con cadenas, ganchos y herramientas colgando
    cv.rect(0, 0, W, 8, '#3a2414'); cv.rect(0, 7, W, 2, '#1a100a')
    for x in range(0, W, 24): cv.rect(x, 1, 1, 6, '#2a180c')
    for x, n, tool in [(64, 22, 'm'), (110, 34, 't'), (370, 30, 'm'), (416, 20, 't')]:
        for y in range(9, 9 + n, 3): cv.rect(x, y, 2, 2, '#5a5476')
        y = 9 + n
        if tool == 'm':
            cv.rect(x - 7, y, 16, 7, '#4a4560'); cv.rect(x - 7, y, 16, 1, '#7a7590'); cv.rect(x, y + 7, 2, 16, '#5a3a20')
        else:
            cv.line(x - 4, y, x + 1, y + 20, '#4a4560'); cv.line(x + 5, y, x + 1, y + 20, '#4a4560'); cv.disc(x + 1, y + 2, 2, '#6b6585')
    # piso de placas de hierro con grietas de lava
    cv.rect(0, 262, W, 8, '#1c1418')
    for x in range(0, W, 32): cv.rect(x, 262, 31, 1, '#3a2e34'); cv.rect(x + 31, 262, 1, 8, '#0c080a')
    for _ in range(14):
        x, y = r.randrange(W), 264 + r.randrange(5)
        for k in range(r.randint(4, 10)):
            cv.px(x, y, '#ff8a2c' if k % 3 else '#ffd166'); x += 1; y = min(269, max(263, y + r.choice([-1, 0, 0, 1])))
    cv.dim('#120806', 0.42)
    pillar(cv, 3, 22, '#2a1814', '#4a2a20', '#140a08', [26, 110, 200], '#4a4560')
    pillar(cv, W - 25, 22, '#2a1814', '#4a2a20', '#140a08', [26, 110, 200], '#4a4560')
    cv.png('bg-forge.png', '#120806')


# ---------- 2 · Conductos (Voltaria) ----------
def pipes():
    r = random.Random(2); cv = Cv('#081014')
    for ty in range(0, H, 16):
        for tx in range(0, W, 16):
            c = r.choice(['#122028', '#14242c', '#101c24', '#162830'])
            cv.rect(tx, ty, 15, 15, c); cv.rect(tx, ty, 15, 1, shade(c, 1.4)); cv.rect(tx, ty, 1, 15, shade(c, 1.2)); cv.rect(tx, ty + 14, 15, 1, shade(c, 0.7))
            if r.random() < 0.12: cv.rect(tx + 6, ty + 6, 3, 3, shade(c, 0.7)); cv.px(tx + 7, ty + 7, '#5fe8ff')
    # trazos de circuito: sistemas conectados
    nodes = [(80, 70), (180, 50), (300, 64), (400, 90), (120, 160), (240, 140), (360, 170), (200, 220), (320, 230)]
    for (a, b) in [(0, 1), (1, 2), (2, 3), (0, 4), (1, 5), (2, 5), (3, 6), (4, 5), (5, 6), (4, 7), (5, 7), (6, 8), (7, 8)]:
        (x0, y0), (x1, y1) = nodes[a], nodes[b]
        cv.line(x0, y0, x1, y0, '#1f5a66'); cv.line(x1, y0, x1, y1, '#1f5a66')
    for x, y in nodes:
        cv.rect(x - 6, y - 5, 13, 11, '#18323a'); cv.rect(x - 6, y - 5, 13, 1, '#2f6a76'); cv.glow(x, y, 14, 12, '#5fe8ff', 0.25); cv.rect(x - 1, y - 1, 3, 3, '#9ff4ff')
    # tubos de cobre arriba con bridas y válvulas
    for y, t in [(4, 6), (14, 4)]:
        cv.rect(0, y, W, t, '#8a4a22'); cv.rect(0, y, W, 1, '#d98a4a'); cv.rect(0, y + t - 1, W, 1, '#4a2410')
        for x in range(18, W, 46): cv.rect(x, y - 1, 4, t + 2, '#b06a32'); cv.rect(x, y - 1, 4, 1, '#f0b070')
    for x in (150, 330):
        cv.ring(x, 9, 5, 7, '#c0c8d0'); cv.line(x - 6, 9, x + 6, 9, '#c0c8d0'); cv.line(x, 3, x, 15, '#c0c8d0'); cv.disc(x, 9, 1.5, '#ff4a4a')
    cv.dim('#081014', 0.5)
    # columnas: tubo grueso vertical con medidores
    for x0 in (3, W - 25):
        pillar(cv, x0, 22, '#16323a', '#2f6a76', '#0a1a20')
        for y in range(30, H, 60): cv.rect(x0 - 1, y, 24, 6, '#8a4a22'); cv.rect(x0 - 1, y, 24, 1, '#d98a4a')
        cv.disc(x0 + 11, 160, 7, '#c0c8d0'); cv.disc(x0 + 11, 160, 5, '#0e1a20'); cv.line(x0 + 11, 160, x0 + 14, 157, '#ff4a4a')
    # piso de rejilla con brillo de abajo
    cv.rect(0, 262, W, 8, '#0c1a20')
    for x in range(0, W, 4): cv.rect(x, 263, 2, 6, '#1e3a44')
    for x in range(20, W, 60): cv.glow(x, 268, 24, 8, '#5fe8ff', 0.3)
    cv.rect(0, 262, W, 1, '#3a7a86')
    cv.png('bg-pipes.png', '#081014')


# ---------- 3 · Biblioteca (Oculus) ----------
def lib():
    r = random.Random(3); cv = Cv('#0c0810')
    books = ['#4a1e5a', '#5a1e2e', '#1e2e5a', '#1e4a3a', '#5a4a1e', '#3a1e4a', '#6a2a3a', '#2a3a6a', '#4a3a2a']
    for sy in range(10, 262, 32):
        cv.rect(0, sy + 26, W, 4, '#3a2414'); cv.rect(0, sy + 26, W, 1, '#6a4a2a'); cv.rect(0, sy + 29, W, 1, '#1a100a')
        x = 0
        while x < W:
            w = r.randint(3, 6); h = r.randint(16, 25); c = r.choice(books)
            if r.random() < 0.06: x += r.randint(4, 10); continue
            if r.random() < 0.05:  # libro inclinado
                for k in range(h): cv.rect(x + k // 4, sy + 26 - k, w, 1, c)
                x += w + h // 4 + 1; continue
            cv.rect(x, sy + 26 - h, w, h, c); cv.rect(x, sy + 26 - h, 1, h, shade(c, 1.4)); cv.rect(x + w - 1, sy + 26 - h, 1, h, shade(c, 0.6))
            cv.rect(x, sy + 26 - h + 3, w, 1, '#c9a86a' if r.random() < 0.5 else shade(c, 1.6)); cv.rect(x, sy + 26 - 4, w, 1, shade(c, 1.6))
            x += w
    # cornisa tallada arriba y velas en los estantes
    cv.rect(0, 0, W, 10, '#2a1a10'); cv.rect(0, 8, W, 2, '#6a4a2a')
    for x in range(6, W, 14): cv.rect(x, 2, 6, 5, '#3a2414'); cv.rect(x, 2, 6, 1, '#6a4a2a')
    for x, y in [(60, 36), (150, 100), (330, 68), (420, 132), (90, 196), (390, 228)]:
        cv.rect(x, y - 6, 2, 6, '#e8dcc0'); cv.px(x, y - 8, '#ffd166'); cv.px(x, y - 7, '#ff9a3c'); cv.glow(x, y - 8, 16, 14, '#ffb050', 0.3)
    # runas violetas flotando
    for x, y in [(110, 60), (370, 110), (250, 180), (60, 140), (430, 200)]:
        cv.glow(x, y, 12, 12, '#b05cff', 0.35)
        for dx, dy in [(0, -3), (0, 3), (-3, 0), (3, 0), (0, 0)]: cv.px(x + dx, y + dy, '#e0b0ff')
    cv.dim('#0c0810', 0.3)
    for x0 in (3, W - 25):  # columnas: costados de estantería con remates
        pillar(cv, x0, 22, '#3a2414', '#6a4a2a', '#1a100a', [24, 120, 216], '#6a4a2a')
    # piso de tablas y alfombra violeta
    cv.rect(0, 262, W, 8, '#2a1a10')
    for x in range(0, W, 26): cv.rect(x, 262, 1, 8, '#1a100a')
    cv.rect(0, 262, W, 1, '#6a4a2a')
    cv.rect(150, 264, 180, 6, '#4a1e5a')
    for x in range(150, 330, 4): cv.px(x, 265, '#c9a86a'); cv.px(x + 2, 268, '#c9a86a')
    cv.png('bg-lib.png', '#0c0810')


# ---------- 4 · Bóveda (Cerrojero) ----------
def vault():
    r = random.Random(4); cv = Cv('#0a0a0e')
    for py in range(0, H, 30):
        for px_ in range(-(py // 30 % 2) * 20, W, 40):
            c = r.choice(['#1c1c24', '#20202a', '#1a1a22', '#24242e'])
            cv.rect(px_, py, 39, 29, c); cv.rect(px_, py, 39, 1, '#3a3a4a'); cv.rect(px_, py, 1, 29, '#30303e'); cv.rect(px_, py + 28, 39, 1, '#0e0e14'); cv.rect(px_ + 38, py, 1, 29, '#0e0e14')
            for rx, ry in [(3, 3), (34, 3), (3, 24), (34, 24)]: cv.rect(px_ + rx, py + ry, 2, 2, '#4a4a5c'); cv.px(px_ + rx, py + ry, '#6a6a80')
            if r.random() < 0.15: cv.line(px_ + 8, py + 10, px_ + 18, py + 16, '#2a1e18')
    for y in (58, 178):  # bandas doradas
        cv.rect(0, y, W, 5, '#7a5a14'); cv.rect(0, y, W, 1, '#d9a441'); cv.rect(0, y + 4, W, 1, '#3a2a08')
    # puerta de bóveda gigante
    cx, cy = 240, 140
    cv.disc(cx, cy, 96, '#14141a'); cv.ring(cx, cy, 86, 96, '#3a3a4a'); cv.ring(cx, cy, 92, 94, '#5a5a70'); cv.ring(cx, cy, 70, 74, '#7a5a14'); cv.ring(cx, cy, 40, 46, '#4a4a5c')
    for k in range(12):
        a = k * math.pi / 6; cv.disc(cx + math.cos(a) * 91, cy + math.sin(a) * 91, 3, '#6a6a80')
    for k in range(6):
        a = k * math.pi / 3; cv.line(round(cx + math.cos(a) * 12), round(cy + math.sin(a) * 12), round(cx + math.cos(a) * 40), round(cy + math.sin(a) * 40), '#d9a441')
    cv.disc(cx, cy, 12, '#d9a441'); cv.disc(cx, cy, 6, '#3a2a08')
    # llaves colgando arriba
    for x in range(70, W - 60, 48):
        cv.rect(x, 0, 1, 14 + (x % 3) * 4, '#5a5a70'); y = 14 + (x % 3) * 4
        cv.ring(x, y + 4, 2, 4, '#d9a441'); cv.rect(x, y + 8, 2, 12, '#d9a441'); cv.rect(x + 2, y + 16, 3, 2, '#d9a441'); cv.rect(x + 2, y + 19, 2, 1, '#d9a441')
    # monedas en el piso, a los lados
    for x in list(range(36, 90, 5)) + list(range(392, 446, 5)):
        h = 4 + (x * 7) % 9
        for k in range(h): cv.rect(x, 261 - k * 2, 5, 2, '#d9a441' if k % 2 else '#a87a20')
    cv.dim('#0a0a0e', 0.45)
    for x0 in (3, W - 25):
        pillar(cv, x0, 22, '#24242e', '#4a4a5c', '#0e0e14', [24, 100, 176, 240], '#7a5a14')
        for y in range(10, H, 14): cv.rect(x0 + 5, y, 2, 2, '#6a6a80'); cv.rect(x0 + 15, y, 2, 2, '#6a6a80')
    for x in range(0, W, 12):  # piso ajedrezado oro y negro
        cv.rect(x, 262, 12, 8, '#3a2a08' if x // 12 % 2 else '#121216')
    cv.rect(0, 262, W, 1, '#d9a441')
    cv.png('bg-vault.png', '#0a0a0e')


# ---------- 5 · Colmena (Vespa) ----------
def hive():
    r = random.Random(5); cv = Cv('#140c02')
    R = 13.0; dx = R * math.sqrt(3); dy = R * 1.5
    fill = {}
    for y in range(H):
        for x in range(W):
            row = round(y / dy); best = None
            for rr in (row - 1, row, row + 1):
                off = dx / 2 if rr % 2 else 0
                col = round((x - off) / dx)
                for cc in (col - 1, col, col + 1):
                    hx_, hy_ = cc * dx + off, rr * dy
                    d = math.hypot(x - hx_, y - hy_)
                    if best is None or d < best[0]: best = (d, rr, cc, hx_, hy_)
            d, rr, cc, hx_, hy_ = best
            # distancia al borde del hexágono (punta arriba)
            ax, ay = abs(x - hx_), abs(y - hy_)
            edge = R * math.sqrt(3) / 2 - max(ax, ax * 0.5 + ay * math.sqrt(3) / 2)
            k = fill.setdefault((rr, cc), r.random())
            if edge < 1.2: cv.px(x, y, '#4a3010' if y - hy_ < 0 else '#2e1c08')
            elif k < 0.22:  # celda con miel que brilla
                t = (y - hy_ + R) / (2 * R); cv.px(x, y, shade('#c07a14', 0.35 + 0.3 * (1 - t)) if edge > 2.2 else '#7a4a0c')
            elif k < 0.35: cv.px(x, y, '#3a2a14' if edge > 2.5 else '#4a3416')  # tapada con cera
            else: cv.px(x, y, '#1e1406' if edge > 3 else '#2a1c08')
    # cera chorreando desde arriba
    cv.rect(0, 0, W, 4, '#9a6c1c')
    for x in range(0, W, 3):
        n = r.choice([0, 0, 2, 3, 4, 6, 8, 11]) if x % 9 else 0
        cv.rect(x, 4, 3, n, '#9a6c1c'); cv.rect(x, 4 + n, 3, 2, '#c08a24') if n else None
        cv.px(x, 1, '#f0c860')
    cv.glow(240, 270, 280, 70, '#ffb020', 0.25)
    cv.dim('#140c02', 0.3)
    for x0 in (3, W - 25):
        pillar(cv, x0, 22, '#3a2a10', '#6a4a1a', '#1a1006')
        for y in range(6, H, 34): cv.rect(x0 + 2, y, 18, r.randint(4, 14), '#c08a24'); cv.rect(x0 + 2, y, 18, 1, '#f0c860')
    # charco de miel en el piso
    cv.rect(0, 262, W, 8, '#3a240a')
    for x in range(0, W): cv.px(x, 262 + (1 if (x // 7) % 3 == 0 else 0), '#c08a24')
    cv.rect(120, 264, 240, 4, '#a0701a'); cv.rect(140, 264, 60, 1, '#f0c860')
    cv.png('bg-hive.png', '#140c02')


# ---------- 6 · Torre del reloj (Péndulo) ----------
def clock():
    r = random.Random(6); cv = Cv('#0a0c14')
    bricks(cv, r, 44, 20, ['#1a1e2c', '#1e2232', '#171a28', '#222638'], '#0a0c14', chip=0.4)
    def gear(cx, cy, R, teeth, c, hole):
        for y in range(int(cy - R - 5), int(cy + R + 6)):
            for x in range(int(cx - R - 5), int(cx + R + 6)):
                d = math.hypot(x - cx, y - cy); a = math.atan2(y - cy, x - cx)
                t = (a / (2 * math.pi) * teeth) % 1
                if d <= R or (d <= R + 5 and t < 0.5): cv.px(x, y, c)
        cv.ring(cx, cy, R - 6, R - 3, shade(c, 0.7)); cv.disc(cx, cy, hole, '#0a0c14'); cv.ring(cx, cy, hole, hole + 2, shade(c, 1.4))
        for k in range(5):
            a = k * 2 * math.pi / 5; cv.disc(cx + math.cos(a) * R * 0.55, cy + math.sin(a) * R * 0.55, R * 0.16, shade(c, 0.5))
    gear(24, 20, 46, 14, '#5a4a20', 8); gear(456, 30, 38, 12, '#5a4a20', 7); gear(70, 250, 30, 10, '#4a3e1c', 6); gear(420, 256, 34, 11, '#4a3e1c', 6)
    # esfera del reloj al fondo
    cx, cy = 240, 120
    cv.disc(cx, cy, 98, '#d9c89a'); cv.ring(cx, cy, 92, 98, '#7a5a14'); cv.ring(cx, cy, 98, 101, '#3a2a08'); cv.disc(cx, cy, 88, '#1e2232')
    for k in range(12):
        a = k * math.pi / 6
        for rr in range(72, 84): cv.rect(round(cx + math.cos(a) * rr), round(cy + math.sin(a) * rr), 2, 2, '#d9a441')
    for k in range(60):
        a = k * math.pi / 30; cv.px(round(cx + math.cos(a) * 86), round(cy + math.sin(a) * 86), '#a88a40')
    cv.disc(cx, cy, 5, '#d9a441')
    cv.dim('#0a0c14', 0.45)
    for x0 in (3, W - 25):
        pillar(cv, x0, 22, '#222638', '#3a4058', '#0e1018', [26, 130, 230], '#7a5a14')
    cv.rect(0, 262, W, 8, '#1a1e2c')
    for x in range(0, W, 40): cv.rect(x, 262, 39, 1, '#3a4058'); cv.rect(x + 18, 265, 4, 4, '#7a5a14')
    cv.png('bg-clock.png', '#0a0c14')


# ---------- 7 · Cripta inundada (Anzuelo) ----------
def flood():
    r = random.Random(7); cv = Cv('#060c0a')
    bricks(cv, r, 26, 13, ['#16201c', '#1a2620', '#141c18', '#1e2a22'], '#060c0a', jitter=5)
    for _ in range(260):  # musgo en los bordes de arriba de las piedras
        x, y = r.randrange(W), r.randrange(0, H, 13)
        cv.rect(x, y, r.randint(2, 6), 1, r.choice(['#2a5a2a', '#3a6a2a', '#1e4a22']))
    for _ in range(18):  # manchas de humedad
        x = r.randrange(W); n = r.randint(20, 90)
        for y in range(0, n): cv.mix(x, y, '#2a3a30', 0.5); cv.mix(x + 1, y, '#2a3a30', 0.25)
    # garfio gigante colgando de una cadena al centro
    for y in range(0, 112, 6): cv.rect(237, y, 6, 4, '#3a4a40'); cv.rect(238, y + 4, 4, 2, '#2a3a30')
    cv.rect(234, 110, 12, 6, '#5a6a60')
    cv.rect(237, 116, 6, 40, '#6a7a70'); cv.rect(237, 116, 2, 40, '#9aaaa0')
    for y in range(150, 200):
        for x in range(190, 250):
            d = math.hypot(x - 216, y - 156)
            if 20 <= d <= 27 and y >= 156: cv.px(x, y, '#9aaaa0' if d < 22 else '#6a7a70')
    cv.rect(190, 136, 6, 22, '#6a7a70'); cv.rect(186, 134, 6, 6, '#9aaaa0')
    cv.glow(216, 170, 70, 60, '#3aff8a', 0.12)
    # lápidas a los lados
    for x0 in (60, 380):
        for x, h in ((x0, 26), (x0 + 30, 20)):
            cv.rect(x, 258 - h, 16, h, '#26302a'); cv.disc(x + 8, 258 - h, 8, '#26302a'); cv.rect(x + 6, 262 - h, 4, 10, '#141c18'); cv.rect(x + 3, 264 - h, 10, 3, '#141c18')
    # cadenas con garfios colgando
    for x, n in [(60, 40), (120, 24), (380, 34), (430, 52)]:
        for y in range(0, n, 4): cv.rect(x, y, 2, 3, '#4a5a50'); cv.px(x, y + 3, '#2a3a30')
        cv.ring(x + 3, n + 5, 3, 5, '#8a9a90'); cv.rect(x, n, 2, 3, '#8a9a90'); cv.px(x + 7, n + 3, '#c0d0c8')
    # agua verde al fondo y neblina
    cv.glow(240, 262, 280, 40, '#3aff8a', 0.12)
    cv.dim('#060c0a', 0.45)
    for x0 in (3, W - 25):
        pillar(cv, x0, 22, '#1a2620', '#2e4034', '#0a120e', [30, 150], '#3a4a40')
        for y in range(200, 262): cv.mix(x0 + 2, y, '#2a5a2a', 0.5); cv.mix(x0 + 19, y, '#2a5a2a', 0.5)
    for y in range(258, H):
        for x in range(W):
            cv.px(x, y, '#0e2a22' if (x + y * 3) // 5 % 4 else '#1e4a3a')
    for x in range(0, W, 9): cv.rect(x + (x % 4), 258, 4, 1, '#5cffa0' if x % 27 == 0 else '#2e6a52')
    cv.png('bg-flood.png', '#060c0a')


# ---------- 8 · Sala del mapa ----------
def maproom():
    r = random.Random(10); cv = Cv('#0e0806')
    for x in range(0, W, 12):  # tablones verticales
        c = r.choice(['#2a1a10', '#2e1c12', '#26180e', '#321f14'])
        cv.rect(x, 0, 11, H, c); cv.rect(x, 0, 1, H, shade(c, 1.3)); cv.rect(x + 11, 0, 1, H, '#120a06')
        for _ in range(3): y = r.randrange(H); cv.rect(x + 3, y, 5, 1, shade(c, 0.75))
    for y in (44, 214): cv.rect(0, y, W, 6, '#4a2e18'); cv.rect(0, y, W, 1, '#7a5a30'); cv.rect(0, y + 5, W, 1, '#1a100a')
    # el mapa: pergamino con el camino por las ocho salas hasta la guarida
    x0, y0, x1, y1 = 96, 54, 384, 206
    cv.rect(x0, y0, x1 - x0, y1 - y0, '#8a7450')
    for y in range(y0, y1):
        for x in range(x0, x1):
            e = min(x - x0, x1 - 1 - x, y - y0, y1 - 1 - y)
            if e < 6: cv.mix(x, y, '#3a2a14', 0.5 - e * 0.07)
            elif (x * 7 + y * 3) % 23 == 0: cv.px(x, y, '#7a6440')
    pts = [(124, 180), (160, 150), (200, 176), (236, 140), (272, 168), (304, 128), (336, 156), (356, 104)]
    cols = ['#7a1e2e', '#1e3a7a', '#5a1e6a', '#7a5a14', '#1e5a3a', '#1e5a5a', '#7a3a14', '#4a1e1e']
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(abs(bx - ax), abs(by - ay))
        for i in range(0, n, 4): cv.rect(round(ax + (bx - ax) * i / n), round(ay + (by - ay) * i / n), 2, 2, '#4a3418')
    for (x, y), c in zip(pts, cols):
        cv.disc(x, y, 6, '#3a2a14'); cv.disc(x, y, 5, c); cv.px(x - 2, y - 2, shade(c, 1.8))
    gx, gy = 356, 76  # la guarida del Centinela: una X roja
    cv.line(gx - 8, gy - 8, gx + 8, gy + 8, '#a01e2e'); cv.line(gx - 7, gy - 8, gx + 9, gy + 8, '#a01e2e')
    cv.line(gx + 8, gy - 8, gx - 8, gy + 8, '#a01e2e'); cv.line(gx + 9, gy - 8, gx - 7, gy + 8, '#a01e2e')
    for dx, dy in [(0, -14), (0, 14), (-14, 0), (14, 0)]: cv.line(130, 82, 130 + dx, 82 + dy, '#4a3418')  # rosa de los vientos
    cv.disc(130, 82, 3, '#a01e2e'); cv.px(130, 66, '#3a2a14')
    for x, y in [(98, 56), (380, 56), (98, 202), (380, 202)]: cv.rect(x, y, 3, 3, '#c9c9d9')
    # candelabros a los lados
    for x in (60, 420):
        cv.rect(x - 8, 150, 17, 2, '#7a5a14'); cv.rect(x - 1, 150, 3, 26, '#7a5a14'); cv.rect(x - 6, 174, 13, 3, '#7a5a14')
        for dx in (-7, 0, 7):
            cv.rect(x + dx, 142, 2, 8, '#e8dcc0'); cv.px(x + dx, 140, '#ffd166'); cv.px(x + dx, 139, '#ff9a3c'); cv.glow(x + dx, 140, 18, 16, '#ffb050', 0.25)
    cv.dim('#0e0806', 0.42)
    for x0 in (3, W - 25): pillar(cv, x0, 22, '#3a2414', '#6a4a2a', '#1a100a', [24, 120, 216], '#7a5a14')
    cv.rect(0, 262, W, 8, '#2a1a10')
    for x in range(0, W, 30): cv.rect(x, 262, 1, 8, '#1a100a')
    cv.rect(0, 262, W, 1, '#6a4a2a'); cv.rect(110, 264, 260, 6, '#5a1e1e')
    for x in range(110, 370, 4): cv.px(x, 265, '#c9a86a')
    cv.png('bg-map.png', '#0e0806')


# ---------- Cámara del núcleo (el Centinela), versión infernal: el ventanal muestra un cielo en llamas con luna de sangre
# y el castillo ardiendo; columnas con venas de oro fundido, braseros grandes, cadenas y un río de lava bajo el piso;
# bajo el ventanal, la placa del núcleo (el modelo en el centro del sistema) ----------
GOLD, GOLDHI, AMBER, LAVA, LAVAHI = '#d9a441', '#ffd166', '#ffb030', '#ff4a1a', '#ff8a2a'
def lair():
    r = random.Random(9); cv = Cv('#0e0406')
    bricks(cv, r, 24, 12, ['#2e1214', '#34161a', '#2a1012', '#3a1a1c'], '#0e0406', chip=0.25)
    for _ in range(26):  # grietas con brillo de lava
        x, y = r.randrange(W), r.randrange(20, 150)
        for k in range(r.randint(5, 14)):
            cv.px(x, y, '#0a0204'); cv.add(x + 1, y, LAVA, 0.25); x += r.choice([-1, 0, 1]); y += 1
    cv.dim('#0e0406', 0.62, 28, 18, 452, 150)  # muro tranquilo detrás de la pelea
    for y in range(44):  # la bóveda se pierde en la sombra
        for x in range(W): cv.mix(x, y, '#0e0406', 0.7 * (1 - y / 44))
    for cx0 in (150, 330):  # cadenas que cuelgan de la bóveda
        for y in range(0, 34, 4):
            cv.rect(cx0, y, 2, 3, '#3a2a2a') if (y // 4) % 2 else cv.rect(cx0 - 1, y, 4, 2, '#4a3434')
    # ventanal ojival: dos arcos de radio R que se cruzan arriba
    x0, x1, top, sill, R = 168, 312, 26, 126, 90  # baja del título y de la barra de vida
    spring = top + round(math.sqrt(R * R - (R - (x1 - x0) / 2) ** 2))
    def inside(x, y, g=0):
        if y > sill + g or y < top - g: return False
        if y >= spring: return x0 - g <= x <= x1 + g
        return math.hypot(x - (x0 + R), y - spring) <= R + g and math.hypot(x - (x1 - R), y - spring) <= R + g
    sky = ['#1a0608', '#2a080a', '#46100e', '#6a1a10', '#9a2a12', '#c8461a', '#e8702a']
    for y in range(top - 6, sill + 6):
        for x in range(x0 - 6, x1 + 7):
            if inside(x, y): cv.px(x, y, sky[min(6, int((y - top) / (sill - top) * 7))])
            elif inside(x, y, 5): cv.px(x, y, '#5a3034' if inside(x, y, 1) or not inside(x - 1, y + 1, 5) else '#3a2024')
    for _ in range(90):  # ceniza y brasas que suben
        x, y = r.randrange(x0, x1), r.randrange(top, sill)
        if inside(x, y): cv.px(x, y, r.choice([LAVAHI, AMBER, '#a0401a', '#ffd166']))
    mx, my = 240, 64  # la luna de sangre en el rosetón
    for y in range(my - 46, my + 46):
        for x in range(mx - 46, mx + 46):
            d = math.hypot(x - mx, y - my)
            if d < 46 and inside(x, y): cv.add(x, y, LAVA, 0.3 * math.ceil((1 - d / 46) * 4) / 4)
    cv.disc(mx, my, 19, '#c8341e'); cv.ring(mx, my, 14, 19.5, '#a82818')
    for x, y, rr in [(mx + 6, my - 5, 4), (mx - 7, my + 6, 3), (mx + 4, my + 9, 2), (mx - 4, my - 8, 2)]: cv.disc(x, y, rr, '#8a1e12')
    for y in range(my - 19, my + 20):
        for x in range(mx + 8, mx + 20):
            if math.hypot(x - mx, y - my) <= 19: cv.mix(x, y, '#5a0e0a', 0.4)
    # el castillo a lo lejos, en llamas, con columnas de humo
    for tx, tw, th, roof in [(176, 14, 18, 0), (192, 10, 12, 0), (204, 18, 26, 1), (226, 12, 16, 0), (244, 20, 30, 1), (268, 12, 18, 0), (282, 16, 24, 1), (300, 12, 14, 0)]:
        cv.rect(tx, sill - th, tw, th, '#140406')
        if roof:
            for k in range(tw // 2 + 1): cv.rect(tx + k, sill - th - k, tw - 2 * k, 1, '#140406')
        else:
            for k in range(tx, tx + tw, 4): cv.rect(k, sill - th - 3, 2, 3, '#140406')
        for _ in range(th // 10): cv.px(tx + r.randrange(2, tw - 2), sill - r.randrange(6, th - 4), LAVAHI)
        if r.random() < 0.6:  # llamas en la cima
            fx_, fy = tx + tw // 2, sill - th - (tw // 2 if roof else 3)
            for dx, hgt, c in [(-2, 3, LAVA), (0, 6, LAVAHI), (2, 4, AMBER)]: cv.rect(fx_ + dx, fy - hgt, 2, hgt, c)
            for k in range(14):
                if inside(fx_ + k // 3, fy - 8 - k * 2): cv.mix(fx_ + k // 3, fy - 8 - k * 2, '#2a1a1a', 0.5); cv.mix(fx_ + 1 + k // 3, fy - 8 - k * 2, '#2a1a1a', 0.35)
    # tracería: rosetón con radios, travesaño y dos parteluces, en piedra rojiza
    cv.ring(mx, my, 30, 33.5, '#3a2024'); cv.ring(mx, my, 33, 34, '#5a3034')
    for k in range(8):
        a = k * math.pi / 4
        for t in range(21, 31): cv.rect(round(mx + t * math.cos(a)), round(my + t * math.sin(a)), 2, 2, '#3a2024')
    for x in range(x0 - 2, x1 + 3):
        if inside(x, 102, 2): cv.rect(x, 102, 1, 4, '#3a2024'); cv.px(x, 102, '#5a3034')
    for mxl in (214, 263): cv.rect(mxl, 102, 4, sill - 102, '#3a2024'); cv.rect(mxl, 102, 1, sill - 102, '#5a3034')
    cv.rect(x0 - 8, sill + 1, x1 - x0 + 17, 4, '#40222a'); cv.rect(x0 - 8, sill + 1, x1 - x0 + 17, 1, '#5a3034')  # alféizar
    # luz roja que entra en diagonal
    for y in range(sill + 5, 150):
        for x in range(150, 330):
            u = x - 240 + (y - sill) * 0.5
            if -64 < u < 64 and abs(u) % 40 < 22: cv.add(x, y, LAVA, 0.06)
    # columnas con venas de oro fundido
    for cx0 in (92, 360):
        pillar(cv, cx0, 28, '#2a1418', '#40222a', '#140a0c', [22, 142], '#5a2a1a')
        for tx in (cx0 + 8, cx0 + 19):
            x, y = tx, 30
            while y < 140:
                n = r.randint(8, 16); cv.rect(x, y, 1, n, LAVAHI); y += n
                cv.rect(x - 1, y - 1, 3, 3, GOLDHI); cv.glow(x, y, 6, 6, LAVA, 0.18, 2)
                j = r.choice([-3, 3]); j = j if cx0 + 4 <= x + j <= cx0 + 23 else -j
                cv.rect(min(x, x + j), y, abs(j) + 1, 1, LAVAHI); x += j
    # estandartes de las ocho salas (los colores de sus banderas), chamuscados abajo
    ROOMC = ['#4a1e6a', '#6a3424', '#1e3a7a', '#5a1e6a', '#7a5a14', '#1e5a3a', '#1e5a5a', '#7a3a14']
    for k, bx in enumerate([34, 54, 130, 148, 320, 338, 414, 434]):
        c = ROOMC[k]
        cv.rect(bx - 2, 24, 16, 2, '#7a5a14'); cv.px(bx - 3, 24, GOLDHI); cv.px(bx + 14, 24, GOLDHI)
        for y in range(26, 68):
            for x in range(bx, bx + 12):
                if y >= 60 and abs(x - bx - 5.5) < (y - 60) * 0.8: continue  # punta en V
                cv.px(x, y, shade(c, 1.15) if x == bx else shade(c, 0.7) if x == bx + 11 else c)
                if y >= 56 and (x * 7 + y * 3) % 5 == 0: cv.px(x, y, '#1a0a08')  # quemado
        cv.rect(bx + 4, 40, 4, 4, '#7a5a14'); cv.px(bx + 5, 41, GOLDHI)
    # braseros grandes a los lados
    for bx in (72, 408):
        cv.glow(bx, 100, 44, 40, LAVA, 0.34)
        cv.rect(bx - 5, 116, 11, 34, '#2a1418'); cv.rect(bx - 5, 116, 1, 34, '#40222a')
        cv.rect(bx - 11, 112, 23, 5, '#8a5a1c'); cv.rect(bx - 11, 112, 23, 1, GOLDHI); cv.rect(bx - 9, 117, 19, 1, '#5a3e14')
        for dx, hgt, c in [(-9, 7, '#c8341e'), (-6, 12, LAVA), (-3, 18, LAVAHI), (0, 24, AMBER), (3, 17, LAVAHI), (6, 11, LAVA), (9, 6, '#c8341e')]:
            cv.rect(bx + dx - 1, 112 - hgt, 3, hgt, c)
        cv.rect(bx - 1, 92, 3, 10, GOLDHI); cv.px(bx, 88, '#ffe08a'); cv.px(bx - 4, 96, '#ffe08a')
    # la placa del núcleo bajo el ventanal, con pistas fundidas hacia las columnas
    cv.glow(240, 140, 64, 24, LAVA, 0.32)
    for yy, xa, xb in [(140, 120, 222), (145, 120, 222), (140, 258, 360), (145, 258, 360)]:
        cv.rect(xa, yy, xb - xa, 1, '#8a2a12')
        for x in range(xa + 6, xb, 22): cv.rect(x, yy - 1, 3, 3, LAVAHI); cv.px(x + 1, yy, GOLDHI)
    cv.rect(222, 132, 36, 17, '#5a2a14'); cv.rect(223, 133, 34, 15, '#8a3a1c')
    for x in range(226, 256, 3): cv.px(x, 133, GOLDHI); cv.px(x, 147, GOLDHI)
    cv.rect(232, 136, 16, 9, LAVAHI); cv.rect(234, 138, 12, 5, AMBER); cv.rect(238, 139, 4, 3, '#fff2c0')
    # cimientos con grietas de lava y un río de lava al fondo
    bricks(cv, r, 36, 14, ['#1e0c0e', '#240e10', '#1a0a0c'], '#0a0204', y0=150, chip=0.1)
    for _ in range(40):
        x, y = r.randrange(W), r.randrange(164, 250)
        for k in range(r.randint(6, 16)):
            cv.px(x, y, LAVA if k % 3 else LAVAHI); cv.add(x, y - 1, LAVA, 0.2); x += 1; y = min(252, max(160, y + r.choice([-1, 0, 1])))
    for y in range(252, H):  # el río
        for x in range(W):
            v = (x * 3 + y * 7 + (x // 6) * 5) % 11
            cv.px(x, y, LAVAHI if v < 2 else LAVA if v < 6 else '#c8341e')
    for x in range(W): cv.glow(x, 252, 1, 22, LAVA, 0.012, 2) if x % 4 == 0 else None
    cv.png('bg-lair.png', '#0e0406')


# ---------- Salida: el amanecer por el portón ----------
def exit_():
    r = random.Random(8); cv = Cv('#120c0a')
    bricks(cv, r, 30, 14, ['#3a2a20', '#40301e', '#362618', '#4a3626'], '#120c0a', chip=0.3)
    cx, top, hw = 240, 30, 120  # portón abierto con cielo
    for y in range(top, 262):
        w = hw if y > top + hw else int(hw * math.sqrt(max(0, 1 - ((top + hw - y) / hw) ** 2)))
        for x in range(cx - w, cx + w):
            t = (y - top) / (262 - top)
            sky = [(42, 30, 70), (110, 50, 80), (220, 110, 70), (255, 180, 90)][min(3, int(t * 4.6))]
            cv.px(x, y, sky)
        for x in (cx - w - 6, cx + w):
            cv.rect(x, y, 6, 1, '#6a5240' if y % 8 < 7 else '#2a1e14')
    cv.disc(cx, 236, 26, '#ffe08a'); cv.glow(cx, 236, 90, 60, '#ffb050', 0.35)
    for y, x0, x1 in [(206, 140, 230), (190, 250, 330), (220, 290, 360)]: cv.rect(x0, y, x1 - x0, 4, '#c08aa0'); cv.rect(x0 + 6, y - 3, x1 - x0 - 12, 3, '#d8a0b0')
    for x in range(cx - hw, cx + hw):  # colinas
        h = 14 + round(8 * math.sin(x / 23) + 5 * math.sin(x / 9)); cv.rect(x, 262 - h, 1, h, '#2a1e2a')
    cv.dim('#120c0a', 0.34); cv.dim('#120c0a', 0.6, 30, 236, 450, 262)
    for x0 in (3, W - 25):
        pillar(cv, x0, 22, '#4a3626', '#6a5240', '#1e140c', [26, 140, 240], '#6a5240')
    cv.rect(0, 262, W, 8, '#3a2a20')
    for x in range(0, W, 20): cv.rect(x, 262, 19, 1, '#6a5240')
    cv.png('bg-exit.png', '#120c0a')


for f in (nexo, forge, pipes, lib, vault, hive, clock, flood, maproom, lair, exit_): f()
print('ok')
