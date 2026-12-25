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
ORDER = ["Overview", "Actions", "Forms", "Surfaces", "Voice", "Lists", "Cards", "Data", "Charts", "Chat", "Chat, put together", "Pages, put together"]
# the parts are the components; a whole screen or section is the parts put together: one way to combine them, there to learn
# from and recombine, not a box to build inside
REGROUP = {"AnswerActions": "Actions", "Toast": "Surfaces",
           **{k: "Chat, put together" for k in ("ChatHome", "Thread", "GoogleChat", "ConversationList")},
           **{k: "Pages, put together" for k in ("Calendar", "MonthSoFar", "NeedsYou", "TheirSide")}}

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
               "body .ds-blk>:not(.ds-cap):not(:has(.surface)){background:var(--paper)!important;border-radius:12px!important;padding:22px 26px!important;box-sizing:content-box;width:fit-content!important;min-width:calc(100% - 52px)}"
               "body .ds-blk>.ds-cap{margin-bottom:12px}"
               "body .ds-blk.is-phone>:not(.ds-cap){width:fit-content!important;padding:20px!important}</style>")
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

# where each component lives in the code: a file and a line found in it (re-found on every build, so the line numbers never
# go stale), and the classes that style it (every rule for them in shell.html, overrides included)
CODE = {
  "ActionRow": [("chat.jsx", 'className="ch-acts"'), ("chat.jsx", "function ActBtn")], "AnswerActions": [("chat.jsx", 'className="ch-acts"'), ("chat.jsx", "function ActBtn")],
  "AgentCard": [("agents-team.jsx", "agt-card2")], "AnswerWithTake": [("chat.jsx", 'className="ch-msg ch-north-msg"')], "AskBar": [("App.jsx", 'className="home-ask"')],
  "AttentionRows": [("health.jsx", 'className="talk"')], "Button": [("App.jsx", ".btn-pri, .cc-btn")], "Calendar": [("meetings.jsx", "mg-grid")],
  "Card": [("health.jsx", 'className="surface"')], "ChatAnswer": [("chat.jsx", 'className="ch-msg ch-north-msg"'), ("chat.jsx", "export function ChatVisual")],
  "ChatHome": [("chat.jsx", 'className="chat-empty"')], "Checkbox": [("routines.jsx", 'className="rx-chk"')], "Composer": [("chat.jsx", 'className="chat-compose"')],
  "ConversationList": [("chat.jsx", 'className="chs-col"')], "DealSteps": [("teams.jsx", "dp-steps")], "DeckCard": [("teams.jsx", 'className="tm-blk"')],
  "DeckCover": [("files.jsx", "sd-fit")], "FileTiles": [("dept.jsx", "fl-grid")], "GoalTiles": [("App.jsx", "top is-lead is-goals")],
  "GoogleChat": [("gchat.jsx", "export function GcHandoff")], "InProgress": [("field.jsx", 'className="fd-mv"')], "ListRow": [("teams.jsx", 'className="tm-rows"')],
  "MeetingCard": [("chat.jsx", "ch-msg ag-msg tp-msg")], "MessageCard": [("chat.jsx", "ch-msg ag-msg tp-msg")], "TaskCard": [("chat.jsx", "ch-msg ag-msg tp-msg")],
  "MetricTile": [("App.jsx", "className={`mtile")], "MonthSoFar": [("field.jsx", 'className="fd-score"')], "NeedsYou": [("goals.jsx", "export function NeedsYou")],
  "NorthRead": [("teams.jsx", 'className="tm-read"')], "PeopleThread": [("chat.jsx", 'className="ch-ppl"')], "RoutineOffer": [("routines.jsx", 'className="rt-s"')],
  "SectionHeading": [("teams.jsx", 'className="dh-sec"')], "Sidebar": [("App.jsx", "className={`nav-row"), ("App.jsx", "className={`nav-list")], "TextMove": [("teams.jsx", 'className="tm-rows"')],
  "TheirSide": [("teams.jsx", 'className="dp-ct"')], "Thread": [("chat.jsx", 'className="chat-list"')], "TickRows": [("teams.jsx", "cc-trows")],
  "Toast": [("chat.jsx", "chat-toast")], "Tooltip": [("visuals.jsx", "export function TipBody")], "UserMessage": [("chat.jsx", "ch-bubble")],
  "WorkInProgress": [("work.jsx", "className={`wk-pi")], "WorkRows": [("work.jsx", 'className="wk-list"')], "Working": [("chat.jsx", 'className="nr-status"')],
  "YourWork": [("field.jsx", 'className="fd-nc"')], "Field": [("forms.jsx", "export function Field("), ("routines.jsx", "<Field")], "EmailField": [("forms.jsx", "export function emailFix(")], "PhoneField": [("forms.jsx", "export function fmtPhone(")], "AmountField": [("forms.jsx", "export function fmtAmount(")], "SelectField": [("forms.jsx", "function FieldMenu(")],
  # the phone's own parts (and the phone versions on a desktop component's page)
  "TopBar": [("mday.jsx", 'className="nmc-top')], "Menu": [("mobile.jsx", "function Menu(")], "Sheet": [("mday.jsx", 'className="msheet mnew"')],
}
CODE["NeedsYou"] += [("mchat.jsx", "className={`nmc-dcard")]; CODE["Calendar"] += [("mday.jsx", "function MCal(")]; CODE["MetricTile"] += [("mhome.jsx", 'className="mhm-keys"')]
CODE["AskBar"] += [("mhome.jsx", "export function NorthAsk(")]; CODE["Composer"] += [("mchat.jsx", "function ReplyBar(")]
CSS = {"ActionRow": ["ch-acts", "ch-act", "cc-btn"], "AnswerActions": ["ch-acts", "ch-act"], "Button": ["cc-btn", "rt-b", "btn-out"], "Card": ["surface"], "Checkbox": ["rx-chk"], "Field": ["ff"], "EmailField": ["ff-s"], "PhoneField": ["ff-pre"], "AmountField": ["ff-row"], "SelectField": ["ff-m", "ff-o"],
       "MetricTile": ["mtile"], "Sidebar": ["nav-row"], "Tooltip": ["tip"], "Toast": ["chat-toast"], "UserMessage": ["ch-bubble"], "TickRows": ["cc-trow"], "ListRow": ["tm-rows"],
       "TextMove": ["tm-hr"], "AskBar": ["home-ask"], "Composer": ["chat-compose"], "WorkRows": ["wk-r"], "WorkInProgress": ["wk-pi"], "NeedsYou": ["nd-row"]}
# the parts merged on Dec 11 (57 to 42) link to every piece of code they were made from (the old names stay above as the pieces)
MERGED = {"WorkList": ["WorkInProgress", "WorkRows", "YourWork", "InProgress"], "ChatBar": ["AskBar", "Composer"], "DraftCard": ["MeetingCard", "MessageCard", "TaskCard"],
          "RoutineCard": ["AgentCard", "RoutineOffer"], "Deck": ["DeckCard", "DeckCover"], "Answer": ["ChatAnswer", "AnswerWithTake", "UserMessage", "Working"]}
for new, olds in MERGED.items():
    CODE[new] = list(dict.fromkeys(e for o in olds for e in CODE.get(o, [])))
    CSS[new] = list(dict.fromkeys(c for o in olds for c in CSS.get(o, [])))
CODE["Heatmap"] = [("health.jsx", "function Heatmap(")]; CSS["Heatmap"] = ["hm"]
SRC = os.path.join(HERE, "..", "..", "source", "src")
GH = "https://github.com/Hulewat/north-prototype/blob/main/source/src/"
def line_of(f, needle):
    for i, l in enumerate(open(os.path.join(SRC, f), encoding="utf-8"), 1):
        if needle in l:
            return i
    return None
# the charts are the product's own chart functions, as the design system's bundle draws them (src/ds.jsx)
dsx = open(os.path.join(SRC, "ds.jsx"), encoding="utf-8").read()
for name in ["Column", "StackedColumn", "Line", "HorizontalBars", "DailyTicks", "TickBar", "Ring", "Ruler", "Range", "Area"]:
    m = re.search(r"\n  " + name + r": \[(.*?)\n  [A-Z]\w*: \[|\n  " + name + r": \[(.*?)\n\};", dsx, re.S)
    blk = (m.group(1) or m.group(2)) if m else ""
    fns = [f for f in dict.fromkeys(re.findall(r"<(?:Viz V=\{)?([A-Z]\w+)", blk)) if f not in ("Team", "Chat", "Viz", "R", "S", "Rows")]  # not the demo wrappers
    CODE[name] = []
    for fn in fns:
        for f in sorted(os.listdir(SRC)):
            if f.endswith(".jsx") and line_of(f, f"export function {fn}("):
                CODE[name].append((f, f"export function {fn}(")); break
shell = open(os.path.join(SRC, "shell.html"), encoding="utf-8").read().split("\n")
def code_md(name):
    out = []
    for f, needle in CODE.get(name, []):
        n = line_of(f, needle)
        if n:
            fn = re.match(r"(?:export )?function (\w+)", needle)
            phone = " (phone)" if re.match(r"m[a-z]+\.jsx$|mobile\.jsx$", f) and f not in ("meetings.jsx", "metric.jsx", "marks.jsx") else ""
            out.append(f"- [{(fn.group(1) + ' · ') if fn else ''}{f} L{n}]({GH}{f}#L{n}){phone}")
        else:
            print(f"  code link not found: {name} {f} {needle!r}")
    for cl in CSS.get(name, []):
        ls = [i for i, l in enumerate(shell, 1) if re.match(r"\s*\." + re.escape(cl) + r"(?![\w-])", l)][:6]
        if ls:
            more = f" and {len(ls) - 1} more" if len(ls) > 1 else ""
            out.append(f"- [`.{cl}` · shell.html L{ls[0]}]({GH}shell.html#L{ls[0]}){more}")
    return ("\n\n## Code\n" + "\n".join(out) + "\n") if out else ""
# choosing each one: when to use it, what to use instead, and the states the product has today (design-system/project/choose.json,
# written from each README and DESIGN-RULES.md); it goes into the README (the viewer, agents) and into data.js (the case page)
cp = os.path.join(PROJ, "choose.json")
CHOOSE = json.load(open(cp, encoding="utf-8"))["components"] if os.path.isfile(cp) else {}
MISS = {"empty": "empty", "loading": "loading", "error": "error", "disabled": "disabled", "empty list": "an empty list"}
def choose_md(ch):
    if not ch: return ""
    md = "\n\n## Choosing it\n\n**Use it for:** " + ch["use"] + "\n\n**Not for:** " + ch["not"] + "\n\n**States in the product:**\n" + "\n".join("- " + x for x in ch["has"])
    if ch.get("missing"): md += "\n\n**Not designed yet:** " + ", ".join(MISS[x] for x in ch["missing"]) + "."
    if ch.get("note"): md += "\n\n" + ch["note"]
    return md + "\n"
for c in comps:
    # the capture boilerplate says the same on every page; the viewer says it once, in Read me
    body = "\n".join(l for l in (c["readme"] or f"# {c['name']}\n").split("\n") if not l.startswith("- Captured from the prototype"))
    ch = CHOOSE.get(c["id"])
    if ch: c["choose"] = ch
    c["readme"] = body.rstrip("\n") + choose_md(ch) + code_md(c["id"])

rank = lambda g: ORDER.index(g) if g in ORDER else len(ORDER)
comps.sort(key=lambda c: (rank(c["group"]), c["name"].lower()))
# the project's manifest says what the system holds today: its README files and its components, each with its group and one line,
# written from the same list the viewer shows (Dec 19 backlog: it still listed the Dec 10 components, 22 gone and 16 missing, and an
# agent opening the folder would trust it). Its other keys (assets, storage) are the Design System type's own and are kept
_mp = os.path.join(PROJ, "manifest.json")
if os.path.exists(_mp):
    _m = json.load(open(_mp, encoding="utf-8"))
    _m["files"] = sorted(os.path.relpath(os.path.join(r, f), PROJ) for r, d, F in os.walk(PROJ) for f in F if f == "README.md" and os.path.abspath(r) != os.path.abspath(PROJ))
    _m["components"] = [{"name": c["name"], "group": c["group"], "summary": c.get("sub", "")} for c in comps if os.path.exists(os.path.join(PROJ, "components", c["id"], "README.md"))]
    json.dump(_m, open(_mp, "w", encoding="utf-8"), indent=2, ensure_ascii=False); open(_mp, "a").write("\n")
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
# Foundations · What to show: the rules for what a screen carries, read from DESIGN-RULES.md so there is one copy
rules = open(os.path.join(HERE, "..", "..", "DESIGN-RULES.md"), encoding="utf-8").read()
m = re.search(r"^## What a screen shows[^\n]*\n(.*?)(?=^## )", rules, re.S | re.M)
content = ("# What to show\n\n" + re.sub(r"\s*The\s+Components viewer shows this page under Foundations\.", "", re.sub(r"\n  ", " ", m.group(1))).strip()) if m else ""
data = {"content": content, "north": "../index.html" if PAGES else "north.html", "motion": motion, "cover": cover, "title": index.get("title", "North"), "changed": (index.get("lastChange") or {}).get("at", ""),
        "readme": open(os.path.join(PROJ, "README.md"), encoding="utf-8").read(), "comps": comps, "tokens": tokens, "questions": json.load(open(cp, encoding="utf-8")).get("questions", []) if os.path.isfile(cp) else []}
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
