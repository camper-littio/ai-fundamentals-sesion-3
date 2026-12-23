# Konrad (sala El mapa): 6 poses de 120x84 y el portal de 40x84, a píxel nativo con la misma escala
import sys
exec(open('sprites2.py').read().split('# --- personaje:')[0].replace('Z = sys.argv[1]; OUT = sys.argv[2]', ''))
SRC, OUT = sys.argv[1], sys.argv[2]
W, H, b = load(SRC)

def region(x0, y0, x1, y1):
    xs, ys = [], []
    for y in range(y0, y1):
        for x in range(x0, x1):
            if b[(y * W + x) * 4 + 3] > 128: xs.append(x); ys.append(y)
    bb = (min(xs), min(ys), max(xs), max(ys))
    top = [x for x, y in zip(xs, ys) if y <= bb[1] + (bb[3] - bb[1]) * 0.25]
    return dict(cell=(x0, y0, x1, y1), bb=bb, cx=sum(top) / len(top), mx=(bb[0] + bb[2]) / 2, my=(bb[1] + bb[3]) / 2)

sheet = (W, H, b, None)
regs = [region(0, 0, 512, 512), region(512, 0, 1024, 512), region(1024, 0, 1536, 512),
        region(0, 512, 512, 1024), region(512, 512, 1024, 1024), region(1205, 512, 1536, 1024)]
portal = region(1000, 512, 1205, 1024)
s = (regs[0]['bb'][3] - regs[0]['bb'][1] + 1) / 76  # Konrad de pie mide 76 px de arte
print('escala', round(s, 2), [r['bb'] for r in regs], portal['bb'])
CW, CH = 120, 84
out = bytearray(CW * 6 * CH * 4)
for c, fr in enumerate(regs):
    paste(out, CW * 6, clean(native(sheet, fr, s, CW, CH), CW, CH), CW, CH, c, 0, CW, CH, 0, 0)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{CW * 6}x{CH}', '-i', '-', '-pix_fmt', 'rgba', f'{OUT}/konrad.png'], input=bytes(out), check=True)
PW = 40
p = clean(native(sheet, portal, s, PW, CH, 'center'), PW, CH)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{PW}x{CH}', '-i', '-', '-pix_fmt', 'rgba', f'{OUT}/portal.png'], input=bytes(p), check=True)
