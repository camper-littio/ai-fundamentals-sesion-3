# Konrad: las 6 poses v2 (estudia, libera energía, estrella, brazos arriba, apunta, toca el suelo) se suman como cuadros 6-11,
# con la misma escala y anclaje en los pies que las 6 primeras. Y el portal de NoName: 80 cuadros de 288 -> 192 px en una hoja 10x8.
import sys
exec(open('sprites2.py').read().split('# --- personaje:')[0].replace('Z = sys.argv[1]; OUT = sys.argv[2]', ''))
V2, KPNG, PORTAL_DIR, OUT = sys.argv[1:5]
S = 6.12  # la misma escala del primer Konrad: 76 px de arte de pie
sh = frames(V2, 3, 2)
CW, CH = 120, 84
kw, kh, kb = load(KPNG)
assert (kw, kh) == (720, 84), (kw, kh)
W2 = CW * 12
out = bytearray(W2 * CH * 4)
for y in range(CH):
    out[y * W2 * 4:y * W2 * 4 + kw * 4] = kb[y * kw * 4:(y + 1) * kw * 4]
for c, fr in enumerate(sh[3]):
    paste(out, W2, clean(native(sh, fr, S, CW, CH), CW, CH), CW, CH, 6 + c, 0, CW, CH, 0, 0)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W2}x{CH}', '-i', '-', '-pix_fmt', 'rgba', f'{OUT}/konrad.png'], input=bytes(out), check=True)
# portal: hoja 10x8 de cuadros de 192 (2/3), con transparencia
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '20', '-i', f'{PORTAL_DIR}/%03d.png', '-vf', 'scale=192:192:flags=area,tile=10x8', '-frames:v', '1', '-pix_fmt', 'rgba', f'{OUT}/portal.png'], check=True)
print('ok')
