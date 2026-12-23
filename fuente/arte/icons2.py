# Íconos 16x16 en texto (mismas letras de color que el deck): Corona de la Colmena (sub) y Engranaje del Ciclo (loops)
import math, subprocess, sys
N = 16
def blank(): return [['.'] * N for _ in range(N)]
def outline(g):
    out = [r[:] for r in g]
    for y in range(N):
        for x in range(N):
            if g[y][x] == '.' and any(0 <= x + dx < N and 0 <= y + dy < N and g[y + dy][x + dx] not in '.k' for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out[y][x] = 'k'
    return out
def shade(g, cells, base, hi, lo):
    for (x, y) in cells:
        up, left, down, right = (x, y - 1) in cells, (x - 1, y) in cells, (x, y + 1) in cells, (x + 1, y) in cells
        g[y][x] = hi if (not up or not left) else lo if (not down or not right) else base
def inpoly(px, py, pts):
    ins = False
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1: ins = not ins
    return ins

# Engranaje del Ciclo: anillo dentado abierto arriba a la derecha, con punta de flecha que sigue el giro
def gear():
    g = blank(); c = 8.0; ring = set(); head = set()
    a0, a1 = -80, -25
    base1 = (c + 2.4 * math.cos(math.radians(a0)), c + 2.4 * math.sin(math.radians(a0)))
    base2 = (c + 7.6 * math.cos(math.radians(a0)), c + 7.6 * math.sin(math.radians(a0)))
    tip = (c + 5.0 * math.cos(math.radians(a1 - 5)), c + 5.0 * math.sin(math.radians(a1 - 5)))
    for y in range(N):
        for x in range(N):
            dx, dy = x + 0.5 - c, y + 0.5 - c
            r, a = math.hypot(dx, dy), math.degrees(math.atan2(dy, dx))
            if inpoly(x + 0.5, y + 0.5, [base1, base2, tip]): head.add((x, y)); continue
            if a0 < a < a1 + 12: continue
            if 3.0 <= r <= 5.4 or (5.4 < r <= 7.3 and (a + 360 + 11) % 45 < 22): ring.add((x, y))
    shade(g, ring, 'g', 'h', 'd')
    shade(g, head, 's', 'y', 'r')
    return outline(g)

# Corona de la Colmena: la corona manda y dos drones salen a trabajar
def crown():
    g = blank(); cr = set()
    for y in range(5, 9):
        for x in range(3, 13): cr.add((x, y))
    for px_ in (3, 7, 12):
        for y in range(2, 5):
            for x in range(px_ - (y - 2) // 2 - (1 if px_ == 7 else 0), px_ + (y - 2) // 2 + 1 + (1 if px_ == 7 else 0) - (1 if px_ != 7 else 0) + 1):
                if 3 <= x <= 12: cr.add((x, y))
    shade(g, cr, 'g', 'h', 'd')
    g[6][7] = 's'; g[6][8] = 's'; g[7][7] = 'r'; g[7][8] = 'r'
    g[6][4] = 'c'; g[6][11] = 'c'
    # dos drones: alas, cuerpo a rayas
    for ox in (1, 10):
        g[10][ox + 1] = 'c'; g[10][ox + 3] = 'c'
        for k, x in enumerate(range(ox, ox + 5)):
            for y in (11, 12):
                g[y][x] = 'y' if k % 2 == 0 else 'n'
        g[13][ox + 2] = 'y'
    # hilos de mando de la corona a cada dron
    g[9][4] = 'd'; g[9][11] = 'd'
    return outline(g)

for name, f in (('loops', gear), ('sub', crown)):
    rows = [''.join(r) for r in f()]
    print(name, rows)
