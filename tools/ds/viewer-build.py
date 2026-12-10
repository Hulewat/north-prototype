#!/usr/bin/env python3
"""Build the North Components viewer from the design system's project folder.

The design system's own page belongs to its artifact type and can't be changed: its cards are small and it is one long
scroll. This builds a companion page from the very same files (every component's live preview, its guidelines, the
tokens and the README): a sidebar to jump anywhere, one component at a time on a canvas you can zoom and pan.

  python3 tools/ds/viewer-build.py <design system project dir> <out dir> [--pages]

--pages builds the copy GitHub Pages serves at /components/: no copy of the prototype inside it (Try it opens the site's own
../index.html), and the page carries its own doctype, as it isn't wrapped the way an artifact is.

Writes <out>/index.html (the viewer), data.js (what to list), tokens.css, components/bundle.css|js and
components/<Comp>/preview.html (each preview with the stylesheets and the bundle the design system page would preload).
"""
import json, os, re, shutil, sys

PROJ, OUT = sys.argv[1], sys.argv[2]
PAGES = "--pages" in sys.argv[3:]
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&display=swap">'
ORDER = ["Overview", "Actions", "Surfaces", "Voice", "Lists", "Cards", "Data", "Charts", "Chat", "Chat, put together", "Pages, put together"]
# the parts are the components; a whole screen or section is the parts put together: one way to combine them, there to learn
# from and recombine, not a box to build inside
REGROUP = {"AnswerActions": "Actions", "Toast": "Surfaces",
           **{k: "Chat, put together" for k in ("ChatHome", "Thread", "ChatAnswer", "AnswerWithTake", "GoogleChat", "PeopleThread", "ConversationList")},
           **{k: "Pages, put together" for k in ("AttentionRows", "WorkRows", "DealSteps", "Calendar", "DeckCard", "InProgress", "MonthSoFar", "NeedsYou",
                                                  "TheirSide", "WorkInProgress", "YourWork")}}

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(os.path.join(OUT, "components"))
shutil.copy(os.path.join(PROJ, "tokens.css"), OUT)
for f in ("bundle.css", "bundle.js"):
    shutil.copy(os.path.join(PROJ, "components", f), os.path.join(OUT, "components", f))

comps = []
cdir = os.path.join(PROJ, "components")
for name in sorted(os.listdir(cdir)):
    pv = os.path.join(cdir, name, "preview.html")
    if not os.path.isfile(pv):
        continue
    html = open(pv, encoding="utf-8").read()
    m = re.search(r"@dsCard([^>]*)-->", html)
    attrs = m.group(1) if m else ""
    get = lambda k, d=None: (re.search(k + r'="([^"]*)"', attrs) or [None, d])[1]
    num = lambda k, d: int((re.search(k + r"=(\d+)", attrs) or [None, d])[1])
    if name == "Cover":  # the viewer opens on its own cover: the North mark with the crew
        continue
    group = REGROUP.get(name) or get("group") or "Other"
    sub = (get("subtitle") or "").replace("&#x27;", "’").replace("&amp;", "&")
    readme = ""
    rp = os.path.join(cdir, name, "README.md")
    if os.path.isfile(rp):
        readme = open(rp, encoding="utf-8").read()
    # the preview as the design system page runs it: tokens, fonts, the bundle's stylesheet and script preloaded
    inject = FONT + '<link rel="stylesheet" href="../../tokens.css"><link rel="stylesheet" href="../bundle.css"><script src="../bundle.js"></script>'
    # here you zoom and scroll instead, so a long card shows whole: no "Show more"
    inject += "<style>.ds-clip{max-height:none!important}.ds-clip::after{display:none!important}.ds-more-b{display:none!important}.dsx-more{display:none!important}</style>"
    # a chart card opens on its first chart with "Show N more": open the rest, here there is room
    inject += "<script>addEventListener('load',()=>setTimeout(()=>document.querySelectorAll('.dsx-more').forEach(b=>/^Show \\d/.test(b.textContent)&&b.click()),150))</script>"
    # a state's caption sits on the grey, the component in its paper card beneath it
    inject += ("<style>html body:has(.ds-blk){background:#f1f1f0!important}"
               "body .ds-blk>:not(.ds-cap){background:var(--paper)!important;border-radius:12px!important;padding:22px 26px!important;box-sizing:border-box}"
               "body .ds-blk>.ds-cap{margin-bottom:12px}</style>")
    # an answer's icons push their label out on hover, as in the product (chat.actOpen: 0.34s ease 0.32, 0.72, 0, 1)
    inject += ("<script>addEventListener('load',()=>setTimeout(()=>document.querySelectorAll('.ch-act').forEach(b=>{const l=b.querySelector('.ch-act-l');"
               "if(!l||l.offsetWidth>1)return;const e='cubic-bezier(.32,.72,0,1)';l.style.transition=`width .34s ${e},margin-left .34s ${e},opacity .2s`;"
               "const w=l.scrollWidth,set=(on)=>{l.style.width=on?w+'px':'0px';l.style.marginLeft=on?'6px':'0px';l.style.opacity=on?'1':'0'};set(false);"
               "b.addEventListener('pointerenter',()=>set(true));b.addEventListener('pointerleave',()=>set(false))}),250))</script>")
    html = html.replace("<head>", "<head>" + inject, 1) if "<head>" in html else inject + html
    os.makedirs(os.path.join(OUT, "components", name))
    open(os.path.join(OUT, "components", name, "preview.html"), "w", encoding="utf-8").write(html)
    comps.append({"id": name, "name": "Cover" if name == "Cover" else name, "group": group, "sub": sub,
                  "w": num("width", 960), "h": num("height", 600), "readme": readme})

rank = lambda g: ORDER.index(g) if g in ORDER else len(ORDER)
comps.sort(key=lambda c: (rank(c["group"]), c["name"].lower()))
tokens = json.load(open(os.path.join(PROJ, "tokens.json"), encoding="utf-8"))
index = json.load(open(os.path.join(PROJ, "design-system.json"), encoding="utf-8"))
# the cover: the North mark and the crew, the agents as they stand on the Agents page (each team lead, cut out of its team's art)
import subprocess
leads_js = ("import { TEAM_CUT } from './team-art.js';"
            "const order = ['riley', 'calvin', 'marco', 'penny', 'dean', 'orin', 'fia'];"
            "console.log(JSON.stringify(order.map((k) => { const f = TEAM_CUT[k].figs.find((x) => x.k === 'lead'); return { id: k, src: f.src, w: f.w, h: f.h }; })));")
crew = json.loads(subprocess.run(["node", "--input-type=module", "-e", leads_js], cwd=os.path.join(HERE, "..", "..", "source", "src"),
                                 capture_output=True, text=True, check=True).stdout)
cover = {"mark": open(os.path.join(HERE, "..", "..", "source", "src", "marks", "north.svg"), encoding="utf-8").read(), "crew": crew}
mp = os.path.join(PROJ, "motion.json")  # every timing, generated from the product's source (tools/ds/motion-tokens.mjs)
motion = json.load(open(mp, encoding="utf-8")) if os.path.isfile(mp) else {}
data = {"north": "../index.html" if PAGES else "north.html", "motion": motion, "cover": cover, "title": index.get("title", "North"), "changed": (index.get("lastChange") or {}).get("at", ""),
        "readme": open(os.path.join(PROJ, "README.md"), encoding="utf-8").read(), "comps": comps, "tokens": tokens}
js = "window.DS = " + json.dumps(data, ensure_ascii=True).replace("</", "<\\/") + ";\n"
open(os.path.join(OUT, "data.js"), "w", encoding="utf-8").write(js)
page = open(os.path.join(HERE, "viewer.html"), encoding="utf-8").read()
if PAGES:
    page = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + page + "</body></html>"
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(page)
# Live: the prototype itself, the same build, so each component can be used where it lives
proto = open(os.path.join(HERE, "..", "..", "index.html"), encoding="utf-8").read()
if not proto.lstrip().lower().startswith("<!doctype"):  # served as its own page, not wrapped like the artifact's page: it needs the skeleton itself
    proto = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + proto + "</body></html>"
if not PAGES:
    open(os.path.join(OUT, "north.html"), "w", encoding="utf-8").write(proto)
if PAGES:
    print(f"viewer (GitHub Pages): {len(comps)} components -> {OUT}"); sys.exit(0)
files = sorted(os.path.relpath(os.path.join(d, f), OUT) for d, _, fs in os.walk(OUT) for f in fs)
json.dump(files, open(os.path.join(OUT, "..", "viewer-files.json"), "w"))
print(f"viewer: {len(comps)} components, {len(files)} files -> {OUT}")
