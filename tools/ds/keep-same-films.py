#!/usr/bin/env python3
"""Films and clips that look the same as the published ones keep the published files.

refresh.sh --films re-records every move's film and every bento clip, and every one comes out as new bytes even when nothing in it
changed, so a ship would re-upload ~70MB for nothing (Seth, Dec 15: a publish took 5 hours). For each film (a folder under
design-system/case/img/films) and each bento clip (a .jpg poster with its .mp4), this compares every still (-p, -s0, -s1 webp; the
clip's jpg) with the published commit's (design-system/published.txt), both at 160px wide. When no still differs in more than 3% of
its pixels (a pixel differs when any channel moves by more than 24), nor in a quarter of any one 10px block (a word that changed colour,
a row's text: the sidebar's film kept Dashboard lit in coral a day after it went navy, overnight Dec 24), the whole film or clip is
restored from the published commit.
It prints what it kept and what really changed. Run it after refresh.sh --films, before committing.
    python3 tools/ds/keep-same-films.py [--dry]
"""
import io, os, subprocess, sys
from PIL import Image, ImageChops

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CASE = 'design-system/case/img'
DRY = '--dry' in sys.argv
PUB = open(os.path.join(ROOT, 'design-system/published.txt')).read().split()[0]

def git(*a, binary=False):
    r = subprocess.run(['git', '-C', ROOT, *a], capture_output=True)
    return r.stdout if binary else r.stdout.decode()

def published(path):
    data = git('show', f'{PUB}:{path}', binary=True)
    return data or None

def small(img):
    img = img.convert('RGB'); w = 160
    return img.resize((w, max(1, round(img.size[1] * w / img.size[0]))))

def apart(path):
    """share of pixels that moved, the new still against the published one (1.0 when there's no published one)"""
    old = published(path)
    if old is None: return 1.0
    a, b = small(Image.open(os.path.join(ROOT, path))), small(Image.open(io.BytesIO(old)))
    if a.size != b.size: return 1.0
    diff = ImageChops.difference(a, b); d = diff.get_flattened_data() if hasattr(diff, "get_flattened_data") else diff.getdata()
    d = [max(px) > 24 for px in d]; w, h = a.size
    block = max((sum(d[y * w + x] for y in range(by, min(by + 10, h)) for x in range(bx, min(bx + 10, w))) / 100 for by in range(0, h, 10) for bx in range(0, w, 10)), default=0)
    return max(sum(d) / len(d), 1.0 if block >= 0.25 else 0.0)

changed = set(git('status', '--porcelain', '--', CASE).split('\n'))
changed = {l[3:] for l in changed if l.strip()}
kept, moved = [], []
films = os.path.join(ROOT, CASE, 'films')
for name in sorted(os.listdir(films)):
    rel = f'{CASE}/films/{name}'
    if not any(c.startswith(rel + '/') for c in changed): continue
    stills = [f'{rel}/{f}' for f in sorted(os.listdir(os.path.join(ROOT, rel))) if f.endswith('.webp')]
    worst = max((apart(s) for s in stills), default=1.0)
    (kept if worst < 0.03 else moved).append((rel, worst))
bento = os.path.join(ROOT, CASE, 'bento')
for f in sorted(os.listdir(bento)):
    if not f.endswith('.jpg'): continue
    rel = f'{CASE}/bento/{f}'
    if rel not in changed: continue
    worst = apart(rel)
    (kept if worst < 0.03 else moved).append((rel, worst))
for rel, w in kept:
    paths = [rel] if os.path.isdir(os.path.join(ROOT, rel)) else [rel, rel[:-4] + '.mp4']
    if not DRY: git('checkout', PUB, '--', *paths)
    print(f'kept the published {rel} ({w:.1%} apart)')
for rel, w in moved: print(f'really changed: {rel} ({w:.1%} apart)')
print(f'{len(kept)} kept, {len(moved)} changed (against {PUB[:8]}, the published commit){" — dry run" if DRY else ""}')
