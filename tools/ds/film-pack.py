#!/usr/bin/env python3
"""Pack one film's frames for the system page. capture-films.js records each layer at 60 frames a second, one PNG a frame; this makes:
  <layer>.webm and all.webm   VP9 with alpha at 1.5x, every frame: what the page plays where the browser can (a video decodes as it
                              goes, so it stays smooth; all.webm is every layer flattened, for when the film is together)
  <layer>-s<k>.webp           every other frame (30 a second) stacked in strips: the fallback where a browser can't play video with
                              alpha (Safari), and what the Overview's small videos are cut from (bento-films.py)
  python3 film-pack.py <dir> <frames> <fps> <layer>...      prints {"per", "frames"} for films.json, then deletes the PNGs
"""
import json, os, subprocess, sys
from PIL import Image

d, n, fps, layers = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
png = lambda L, i: os.path.join(d, f"{L}-{i}.png")

# flattened: each layer over the one below it, as the page stacks them
for i in range(n):
    out = None
    for L in layers:
        im = Image.open(png(L, i)).convert("RGBA")
        out = im if out is None else Image.alpha_composite(out, im)
    out.save(png("all", i))

def enc(name):  # -auto-alt-ref 0 keeps the alpha; a keyframe every 12 frames keeps scrubbing quick
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(fps), "-start_number", "0", "-i", os.path.join(d, f"{name}-%d.png"),
                    "-vf", "scale=trunc(iw*0.75/2)*2:trunc(ih*0.75/2)*2:flags=lanczos", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
                    "-crf", "30", "-b:v", "0", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", "-g", "12", "-auto-alt-ref", "0",
                    "-an", os.path.join(d, f"{name}.webm")], check=True)
for L in layers + ["all"]:
    enc(L)

# strips: every other frame, as many as fit under webp's 16383px
w, h = Image.open(png(layers[0], 0)).size
keep = list(range(0, n, 2))
per = max(1, 16000 // h)
for L in layers:
    fr = [png(L, i) for i in keep]
    for k in range(0, len(fr), per):
        ims = [Image.open(f) for f in fr[k:k + per]]
        s = Image.new("RGBA", (w, h * len(ims)))
        for j, im in enumerate(ims):
            s.paste(im, (0, j * h))
        s.save(os.path.join(d, f"{L}-s{k // per}.webp"), "WEBP", quality=84, method=4)

for f in os.listdir(d):
    if f.endswith(".png"):
        os.remove(os.path.join(d, f))
print(json.dumps({"per": per, "frames": len(keep)}))
