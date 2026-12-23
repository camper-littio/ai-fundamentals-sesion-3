import math
exec(open('icons3.py').read().split('print(repr(')[0])
def gear():
    g = blank(); c = 8.0; ring = set(); head = set()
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
            if 3.5 <= r <= 5.9 or (5.9 < r <= 7.8 and near < 14): ring.add((x, y))
    shade(g, ring, 'g', 'h', 'd')
    shade(g, head, 's', 'y', 'r')
    g2 = outline(g)
    return g2
print(repr([[''.join(r) for r in gear()], [''.join(r) for r in crown()]]))
