#!/usr/bin/env python3
"""sheets.py: packs a review folder's screenshots into contact sheets (6 to a sheet, labelled), so the reviewer reads a few
images instead of one per state. Each separate image read re-sends everything before it, so fewer reads is most of the cost.
Usage: python3 tools/review/sheets.py <dir>   -> <dir>/sheet-1.png, sheet-2.png ... (the single shots stay for close looks)"""
import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]
for f in glob.glob(os.path.join(d, 'sheet-*.png')): os.remove(f)
shots = sorted(f for f in glob.glob(os.path.join(d, '[0-9]*.png')))
W, H, G, L = 393, 659, 16, 22  # 1x phone, gap, label band
for n in range(0, len(shots), 6):
    group = shots[n:n + 6]; cols = 3; rows = (len(group) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * W + (cols - 1) * G, rows * (H + L) + (rows - 1) * G), 'white'); dr = ImageDraw.Draw(sheet)
    for i, f in enumerate(group):
        x, y = (i % cols) * (W + G), (i // cols) * (H + L + G)
        im = Image.open(f).convert('RGB'); im = im.resize((W, int(im.height * W / im.width)))
        dr.text((x + 4, y + 4), os.path.basename(f), fill='black'); sheet.paste(im.crop((0, 0, W, H)), (x, y + L))
    sheet.save(os.path.join(d, f'sheet-{n // 6 + 1}.png'))
print(f'{(len(shots) + 5) // 6} sheets from {len(shots)} shots')
