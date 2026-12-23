import sys
sys.argv=[sys.argv[0], sys.argv[1], sys.argv[2], '/dev/null']
exec(open('sprites2.py').read().split('# --- personaje:')[0])  # reutiliza load/frames/native/clean/paste
Z, OUT = sys.argv[1], sys.argv[2]
sh = frames(f'{Z}/Personaje/explorer.png', 4, 2)
s = (sh[3][0]['bb'][3] - sh[3][0]['bb'][1] + 1) / 64
CW, CH, FW, FH = 94, 68, 96, 70
sheet = bytearray(FW * 8 * FH * 4)
for c, fr in enumerate(sh[3]):
    # la gorra queda en x=28, igual que en los cuadros normales; la guitarra se extiende a la derecha
    fr = dict(fr); fr['cx'] = fr['cx'] + (CW / 2 - 28) * s
    paste(sheet, FW * 8, clean(native(sh, fr, s, CW, CH), CW, CH, True), CW, CH, c, 0, FW, FH)
open(OUT + '/guitar.rgba', 'wb').write(sheet)
