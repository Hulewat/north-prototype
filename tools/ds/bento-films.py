#!/usr/bin/env python3
"""The Overview plays North's moves as small videos: each film's flattened recording (img/films/<id>/all.webm, 60 a second, with
alpha) laid on North's paper as H.264 at 60 a second, with a short hold on the last frame so a loop reads, and its last frame as the
poster. The tiles show them with mix-blend-mode: multiply, so the paper melts into the tile's. Reads design-system/case/img/films,
writes design-system/case/img/bento. Usage: python3 tools/ds/bento-films.py [film ...] (default: every film in films.json)"""
import json, os, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "design-system", "case")
SRC, OUT = os.path.join(ROOT, "img", "films"), os.path.join(ROOT, "img", "bento")
F = json.load(open(os.path.join(SRC, "films.json")))
os.makedirs(OUT, exist_ok=True)
HOLD = 1.2  # seconds on the last frame
# what the Overview leaves off a film, in video pixels (x, y, w, h): the K film's top 44 are the dashboard's grey band, its left 24
# the edge of the next tile. Only the Overview's copy is cut; the film itself stays whole
CROP = {"kask": (24, 44, 642, 336), "huddle": (0, 0, 1206, 680)}
# where the Overview's copy ends, in frames: the huddle's last line is in at 254, and after it the page scrolls to the answer
END = {"huddle": 254}
# a film whose all.webm didn't change (film-pack.py keeps an unchanged film's files) keeps its small video too: re-encoding makes it
# byte-different and every publish re-sends it. Keyed by the source's bytes, in tools/ds/bento.sha.json (never published)
import hashlib
SHA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bento.sha.json")
known = json.load(open(SHA)) if os.path.exists(SHA) else {}
for fid in (sys.argv[1:] or list(F)):
    src = os.path.join(SRC, fid, "all.webm")
    if not os.path.exists(src):
        print(fid, "no all.webm: record it with capture-films.js first"); continue
    fp = hashlib.sha256(open(src, "rb").read() + json.dumps([CROP.get(fid), END.get(fid), HOLD]).encode()).hexdigest()
    if known.get(fid) == fp and os.path.exists(os.path.join(OUT, f"{fid}.mp4")) and os.path.exists(os.path.join(OUT, f"{fid}.jpg")):
        print(fid, "unchanged, kept"); continue
    w, h = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", src], capture_output=True, text=True, check=True).stdout.strip().split(",")
    fps = F[fid].get("video", {}).get("fps", 60)
    mp4, jpg = os.path.join(OUT, f"{fid}.mp4"), os.path.join(OUT, f"{fid}.jpg")
    cut = (",trim=end_frame=%d,setpts=PTS-STARTPTS" % END[fid] if fid in END else "") + (",crop=%d:%d:%d:%d" % (CROP[fid][2], CROP[fid][3], CROP[fid][0], CROP[fid][1]) if fid in CROP else "")
    # libvpx-vp9 as the decoder, or the alpha is dropped; North's paper under it
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-c:v", "libvpx-vp9", "-i", src, "-f", "lavfi", "-i", f"color=c=0xfefbf9:s={w}x{h}:r={fps}",
                    "-filter_complex", f"[1:v][0:v]overlay=shortest=1{cut},tpad=stop_mode=clone:stop_duration={HOLD},format=yuv420p",
                    "-r", str(fps), "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-movflags", "+faststart", "-an", mp4], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-sseof", "-0.1", "-i", mp4, "-frames:v", "1", "-q:v", "3", jpg], check=True)
    known[fid] = fp; json.dump(known, open(SHA, "w"), indent=1, sort_keys=True)
    print(fid, *(CROP[fid][2:] if fid in CROP else (w, h)), fps, "fps", os.path.getsize(mp4) // 1024, "KB")
