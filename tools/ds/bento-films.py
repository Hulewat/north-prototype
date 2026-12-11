#!/usr/bin/env python3
"""The Overview's bento plays North's moves as small videos: each film's layers composited frame by frame, at 1x, as H.264,
with a short hold on the last frame so a loop reads. Reads design-system/case/img/films, writes design-system/case/img/bento.
Usage: python3 tools/ds/bento-films.py [film ...]"""
import json, os, subprocess, sys, tempfile
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "design-system", "case")
SRC, OUT = os.path.join(ROOT, "img", "films"), os.path.join(ROOT, "img", "bento")
F = json.load(open(os.path.join(SRC, "films.json")))
os.makedirs(OUT, exist_ok=True)
HOLD = 1.2  # seconds on the last frame
for fid in (sys.argv[1:] or ["line", "flag", "tile", "book", "nav", "pace"]):
    f = F[fid]; W, H, per, n, fps = f["w"], f["h"], f.get("per", 1), f["frames"], f.get("fps", 30)
    strips = {}
    def strip(lid, k):
        key = (lid, k)
        if key not in strips: strips[key] = Image.open(os.path.join(SRC, fid, f"{lid}-s{k}.webp")).convert("RGBA")
        return strips[key]
    tmp = tempfile.mkdtemp(prefix="bento-")
    total = n + int(HOLD * fps)
    for i in range(total):
        fi = min(i, n - 1); k, row = divmod(fi, per)
        canvas = Image.new("RGBA", (W * 2, H * 2), (254, 251, 249, 255))  # North's paper
        for l in f["layers"]:
            s = strip(l["id"], k); sc = s.width / W; h = round(H * sc)
            canvas.alpha_composite(s.crop((0, row * h, s.width, row * h + h)).resize((W * 2, H * 2)))
        # the bento shows them at about half their width; 1.25x keeps them sharp on a retina screen at that size
        out = canvas.convert("RGB").resize((round(W * 1.25) // 2 * 2, round(H * 1.25) // 2 * 2), Image.LANCZOS)
        out.save(os.path.join(tmp, f"{i:04d}.png"))
        if i == n - 1: out.save(os.path.join(OUT, f"{fid}.jpg"), quality=88)
    strips.clear()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", os.path.join(tmp, "%04d.png"), "-c:v", "libx264", "-preset", "veryfast",
                    "-crf", "22", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", os.path.join(OUT, f"{fid}.mp4")], check=True)
    print(fid, W, H, n, "frames", os.path.getsize(os.path.join(OUT, f"{fid}.mp4")) // 1024, "KB")
