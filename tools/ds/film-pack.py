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

# a frame the browser pictured before it had painted part of the page comes out with a hole where both its neighbours are solid
# (the accounts film's footer, every third frame; one frame of the ask film): that hole is the capture's, not the move's, and it
# flickers as the film plays. Each such pixel takes the frame before's
import numpy as np
for L in layers:
    prev = np.asarray(Image.open(png(L, 0)).convert("RGBA")).copy(); cur = np.asarray(Image.open(png(L, 1)).convert("RGBA")).copy() if n > 1 else None
    for i in range(1, n - 1):
        nxt = np.asarray(Image.open(png(L, i + 1)).convert("RGBA"))
        hole = (cur[..., 3] < 128) & (prev[..., 3] > 245) & (nxt[..., 3] > 245)
        if hole.sum() > 40:
            cur[hole] = prev[hole]; Image.fromarray(cur).save(png(L, i)); print(f"film-pack: {L} frame {i}: filled a {int(hole.sum())}px hole", file=sys.stderr)
        prev, cur = cur, nxt.copy()

# a film whose frames came out the same as last time keeps the files it has: re-encoding makes every file byte-different even
# when nothing in it changed, and each publish then re-sent ~70MB (Seth, Dec 15: a publish took 5 hours). The fingerprint is every
# frame's pixels (after the holes are filled) and the settings, kept in tools/ds/films.sha.json, never published
import hashlib, shutil
if os.environ.get("FILM_KEEP"):  # (a debugging aid: keep this run's frames there, to compare two runs)
    os.makedirs(os.environ["FILM_KEEP"], exist_ok=True)
    for f in os.listdir(d):
        if f.endswith(".png"): shutil.copy(os.path.join(d, f), os.environ["FILM_KEEP"])
SHA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "films.sha.json")
fid = os.path.basename(os.path.normpath(d))
hs = hashlib.sha256(json.dumps([n, fps, layers]).encode())
for L in layers:
    for i in range(n):
        hs.update(np.asarray(Image.open(png(L, i)).convert("RGBA")).tobytes())
fp = hs.hexdigest(); known = json.load(open(SHA)) if os.path.exists(SHA) else {}
w0, h0 = Image.open(png(layers[0], 0)).size
outs = [f"{L}.webm" for L in layers + ["all"]] + [f"{L}-p.webp" for L in layers + ["all"]]
if known.get(fid) == fp and all(os.path.exists(os.path.join(d, f)) for f in outs):
    for f in os.listdir(d):
        if f.endswith(".png"): os.remove(os.path.join(d, f))
    print(f"film-pack: {fid} unchanged, kept", file=sys.stderr)
    print(json.dumps({"per": max(1, 16000 // h0), "frames": len(range(0, n, 2))})); sys.exit(0)

# flattened: each layer over the one below it, as the page stacks them
for i in range(n):
    out = None
    for L in layers:
        im = Image.open(png(L, i)).convert("RGBA")
        out = im if out is None else Image.alpha_composite(out, im)
    out.save(png("all", i))

# every scale is premultiplied (ffmpeg's premultiply/unpremultiply, PIL's RGBa): straight alpha mixed each light hairline with the
# black of the clear pixels beside it, so the films' lines came out dark and their edges uneven (Seth, Dec 14: "why are these lines so dark")
def enc(name):  # -auto-alt-ref 0 keeps the alpha; a keyframe every 12 frames keeps scrubbing quick
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(fps), "-start_number", "0", "-i", os.path.join(d, f"{name}-%d.png"),
                    "-vf", "format=rgba,premultiply=inplace=1,scale=trunc(iw*0.75/2)*2:trunc(ih*0.75/2)*2:flags=lanczos,unpremultiply=inplace=1", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
                    "-crf", "30", "-b:v", "0", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", "-g", "12", "-auto-alt-ref", "0",
                    "-an", os.path.join(d, f"{name}.webm")], check=True)
for L in layers + ["all"]:
    enc(L)
    # its first frame as a picture, at the video's size: the video's poster, so a film that's mounting (or an example you switch
    # to) shows its first moment at once instead of an empty stage while the video decodes (about half a second)
    first = Image.open(png(L, 0)).convert("RGBA")
    first.convert("RGBa").resize((int(first.width * 0.75) // 2 * 2, int(first.height * 0.75) // 2 * 2), Image.LANCZOS).convert("RGBA").save(os.path.join(d, f"{L}-p.webp"), "WEBP", quality=86, method=4)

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
known[fid] = fp; json.dump(known, open(SHA, "w"), indent=1, sort_keys=True)
print(json.dumps({"per": per, "frames": len(keep)}))
