# Reliquias de NoName en 16x16 (símbolo y color de la tabla del contexto v5)
import math
exec(open('icons2.py').read().split('# Engranaje del Ciclo')[0])
def cells_rect(x0, y0, x1, y1): return {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}
def cells_line(x0, y0, x1, y1, w=2):
    out = set(); n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for k in range(n + 1):
        x, y = x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n
        for i in range(w):
            for j in range(w): out.add((round(x) + i, round(y) + j))
    return {(x, y) for (x, y) in out if 0 <= x < N and 0 <= y < N}
def ring(cx, cy, r0, r1):
    return {(x, y) for x in range(N) for y in range(N) if r0 <= math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r1}
def fin(g): return [''.join(r) for r in outline(g)]

# NE · Martillo del Forjador: cabeza naranja al rojo, mango dorado en diagonal
def hammer():
    g = blank()
    shade(g, cells_rect(7, 7, 8, 15), 'g', 'h', 'd')
    shade(g, cells_rect(2, 2, 13, 6), 'a', 'y', 'f')
    shade(g, cells_rect(1, 3, 1, 5) | cells_rect(14, 3, 14, 5), 'a', 'y', 'f')
    g[3][4] = 'y'; g[3][5] = 'y'
    return fin(g)
# E · Conector Arcano: enchufe cian con patas claras y cable
def plug():
    g = blank()
    for x in (5, 9):
        shade(g, cells_rect(x, 1, x + 1, 4), 'm', 'o', 'w')
    body = cells_rect(3, 5, 12, 9) | cells_rect(4, 10, 11, 10) | cells_rect(5, 11, 10, 11)
    shade(g, body, '3', '4', 'v')
    shade(g, cells_rect(7, 12, 8, 15), '3', '4', 'v')
    g[7][6] = '4'; g[7][9] = '4'
    return fin(g)
# SE · Página del Grimorio: pergamino claro con borde violeta y renglones
def page():
    g = blank()
    shade(g, cells_rect(3, 1, 12, 14) - {(12, 1), (11, 1), (12, 2)}, '5', '6', 'i')
    for (x, y) in cells_rect(5, 3, 10, 12): g[y][x] = 'm'
    for y in (5, 8, 11):
        for x in range(6, 10 if y != 11 else 8): g[y][x] = 'i'
    g[2][11] = '6'; g[1][10] = '6'
    return fin(g)
# S · Sello de Acceso: candado dorado
def lock():
    g = blank()
    shade(g, ring(8, 6.5, 2.4, 4.3) & cells_rect(0, 0, 15, 7), 'u', 'o', 't')
    shade(g, cells_rect(2, 7, 13, 15), 'g', 'h', 'd')
    for (x, y) in {(7, 9), (8, 9), (7, 10), (8, 10), (7, 11), (8, 12), (7, 12)}: g[y][x] = 'n'
    return fin(g)
# SO · Eslabón Espectral: dos eslabones verdes enlazados
def chain():
    g = blank()
    a = {(x, y) for (x, y) in ring(5.5, 5.5, 1.7, 4.6)}
    b = {(x, y) for (x, y) in ring(10.5, 10.5, 1.7, 4.6)}
    shade(g, b, '7', '8', '9')
    shade(g, a, '7', '8', '9')
    for (x, y) in b & {(8, 7), (9, 7), (8, 8)}: pass
    return fin(g)
# NO · Engranaje del Ciclo: engranaje rojo que gira (flecha dorada)
def gear():
    g = blank(); c = 8.0; rg = set(); head = set()
    tri = [(7.4, 0.3), (7.4, 7.4), (13.2, 3.9)]
    teeth = [30, 90, 150, 210]
    for y in range(N):
        for x in range(N):
            px_, py_ = x + 0.5, y + 0.5
            if inpoly(px_, py_, tri): head.add((x, y)); continue
            dx, dy = px_ - c, py_ - c
            r, a = math.hypot(dx, dy), math.degrees(math.atan2(dy, dx))
            if -100 < a < -12: continue
            near = min(abs((a - t + 180) % 360 - 180) for t in teeth)
            if 3.5 <= r <= 5.9 or (5.9 < r <= 7.8 and near < 14): rg.add((x, y))
    shade(g, rg, 's', '0', 'r')
    shade(g, head, 'g', 'h', 'd')
    return fin(g)
print(repr([hammer(), plug(), page(), lock(), chain(), gear()]))
