import math
exec(open('icons2.py').read().split('# Engranaje del Ciclo')[0])
def gear():
    g = blank(); c = 8.0; ring = set(); head = set()
    tri = [(7.6, 0.6), (7.6, 6.6), (12.4, 3.6)]  # punta arriba, apunta a la derecha: giro horario
    for y in range(N):
        for x in range(N):
            px_, py_ = x + 0.5, y + 0.5
            if inpoly(px_, py_, tri): head.add((x, y)); continue
            dx, dy = px_ - c, py_ - c
            r, a = math.hypot(dx, dy), math.degrees(math.atan2(dy, dx))
            if -90 <= a <= -28: continue  # hueco de la flecha
            tooth = (a + 360 + 15) % 60 < 30
            if 3.4 <= r <= 5.9 or (5.9 < r <= 7.6 and tooth): ring.add((x, y))
    shade(g, ring, 'g', 'h', 'd')
    shade(g, head, 's', 'y', 'r')
    return outline(g)
def crown():
    g = blank(); cr = set()
    rows = {1: [2, 7, 8, 13], 2: [2, 3, 6, 7, 8, 9, 12, 13], 3: [2, 3, 4, 6, 7, 8, 9, 11, 12, 13]}
    for y, xs in rows.items():
        for x in xs: cr.add((x, y))
    for y in (4, 5, 6, 7):
        for x in range(2, 14): cr.add((x, y))
    shade(g, cr, 'g', 'h', 'd')
    for x in range(2, 14): g[7][x] = 'd'
    for x in (4, 11): g[5][x] = 's'
    g[5][7] = 's'; g[5][8] = 's'; g[4][7] = 'y'
    for x in (2, 13): g[1][x] = 'h'
    g[1][7] = 'h'; g[1][8] = 'h'
    for ox in (1, 10):  # dos drones
        g[10][ox] = 'c'; g[10][ox + 1] = 'c'; g[10][ox + 3] = 'c'; g[10][ox + 4] = 'c'
        for x, ch in zip(range(ox, ox + 5), '.yny.'):
            if ch != '.': g[11][x] = ch
        for x, ch in zip(range(ox, ox + 5), 'ynyny'): g[12][x] = ch
        for x, ch in zip(range(ox, ox + 5), '.yny.'):
            if ch != '.': g[13][x] = ch
    g[9][4] = 'd'; g[9][11] = 'd'
    return outline(g)
print(repr([[''.join(r) for r in gear()], [''.join(r) for r in crown()]]))
