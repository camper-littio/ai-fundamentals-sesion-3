import sys
exec(open('sprites2.py').read().split('# --- personaje:')[0])
Z, OUT = sys.argv[1], sys.argv[2]
names = ['01-Brasa', '02-Voltaria', '03-Oculus', '04-Cerrojero', '05-Anzuelo', '06-Vespa', '07-Pendulo']
CW, CH, FW, FH = 118, 94, 120, 96
sheet = bytearray(FW * 3 * FH * 7 * 4)
for r, n in enumerate(names):
    sh = frames(f'{Z}/{n}/{n[3:]}.png', 3, 1)
    # una escala por subjefe: que sus tres poses quepan en el cuadro
    s = max(max((f['bb'][3] - f['bb'][1] + 1) / (CH - 4), (f['bb'][2] - f['bb'][0] + 1) / (CW - 4)) for f in sh[3])
    for c, fr in enumerate(sh[3]):
        fr = dict(fr); fr['cx'] = fr['mx']
        paste(sheet, FW * 3, clean(native(sh, fr, s, CW, CH), CW, CH), CW, CH, c, r, FW, FH)
open(OUT + '/minis.rgba', 'wb').write(sheet)
