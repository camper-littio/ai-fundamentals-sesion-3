import subprocess, sys, ast
COL = {'0': 'ff8a8a', '7': '5cffa0', '8': 'c8ffd8', '9': '1e6a3a', '3': '5fe8ff', '4': 'd8fdff', 'k': '16181d', 'g': 'd9a441', 'h': 'ffe08a', 'd': '8a5a1c', 's': 'e0505e', 'r': 'b3263e', 'y': 'ffd166', 'n': '0a0812', 'c': 'bcd8ff', 'a': 'ff6b2c', '5': 'b05cff', '6': 'f0d0ff', 'u': 'a9a2c2', 't': '6b6585', 'i': '3d3856', 'm': 'f2e6c2', 'b': '5b8cff', 'v': '2f4fa8', 'x': 'b0703c', 'f': '7a4a24', '2': '4a2a14', 'o': 'f6f3ec', 'e': 'ff9a3c', 'w': 'c9bfa6', 'p': 'e2d3b0', 'q': 'a8946a', '1': '6b1d2b'}
icons = ast.literal_eval(open(sys.argv[1]).read())
S, pad = 12, 16
W = len(icons) * (16 * S + pad) + pad; H = 16 * S + 2 * pad
buf = bytearray(bytes.fromhex('2b2740') * (W * H))
for i, rows in enumerate(icons):
    ox = pad + i * (16 * S + pad)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch == '.': continue
            c = bytes.fromhex(COL.get(ch, 'ff00ff'))
            for yy in range(S):
                o = ((pad + y * S + yy) * W + ox + x * S) * 3
                buf[o:o + S * 3] = c * S
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-i', '-', sys.argv[2]], input=bytes(buf), check=True)
