# Nexum (sala 1, El harness): hoja 2x2 de 627 px -> 4 poses de 120x96, misma escala, ancladas en la cabeza y los pies.
# Reemplaza la fila 7 de minis.png (Arnés) y deja la hoja con 4 columnas (las demás filas usan 3).
import sys
exec(open('sprites2.py').read().split('# --- personaje:')[0].replace('Z = sys.argv[1]; OUT = sys.argv[2]', ''))
SRC, MINIS7, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
sh = frames(SRC, 2, 2)
CW, CH, FW, FH = 118, 94, 120, 96
s = max(max((f['bb'][3] - f['bb'][1] + 1) / (CH - 4), (f['bb'][2] - f['bb'][0] + 1) / (CW - 4)) for f in sh[3])
print('escala', round(s, 2), [f['bb'] for f in sh[3]])
w7, h7, old = load(MINIS7)
assert (w7, h7) == (360, 672)
SW, SH = FW * 4, FH * 8
sheet = bytearray(SW * SH * 4)
for y in range(h7):
    sheet[y * SW * 4:y * SW * 4 + w7 * 4] = old[y * w7 * 4:(y + 1) * w7 * 4]
for c, fr in enumerate(sh[3]):
    paste(sheet, SW, clean(native(sh, fr, s, CW, CH), CW, CH), CW, CH, c, 7, FW, FH)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{SW}x{SH}', '-i', '-', '-pix_fmt', 'rgba', f'{OUT}/minis.png'], input=bytes(sheet), check=True)
