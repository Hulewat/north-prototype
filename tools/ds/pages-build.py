#!/usr/bin/env python3
"""The design system's public front door, for designers, engineers and AI agents alike (Seth, Dec 15: "it needs to be used by
everyone, engineers and agents and designers"). GitHub Pages serves this repo, so design-system/project is already online; this
writes what makes it usable from one address, https://hulewat.github.io/north-prototype/design-system/ :

  design-system/index.html            the page people open: browse, build, hand to an agent, every component, the motion
  design-system/AGENTS.md             the brief an AI agent reads first (absolute URLs, so it works from the link alone)
  design-system/llms.txt              the same, as the llms.txt index agents look for
  design-system/SPEC.md               how it looks and moves: HANDOFF.md's foundation, interaction, motion and charts, and its checklist
  design-system/north-design-system.zip   every file above and the system's files, for teams that want them offline

Everything is generated from design-system/project (manifest, choose.json), design-system/viewer/data.js (the list) and HANDOFF.md,
so it never drifts: refresh.sh runs it after the viewer is rebuilt. The zip is byte-identical when nothing changed (fixed times).
  python3 tools/ds/pages-build.py
"""
import html, json, os, re, zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
DS = os.path.join(ROOT, "design-system"); PROJ = os.path.join(DS, "project")
SITE = "https://hulewat.github.io/north-prototype/"
BASE = SITE + "design-system/"
# the system itself, live: "North, taken apart" (Seth, Dec 15: the one design system; the separate Components viewer is gone)
CASE = "https://claude.ai/artifact/8xmSY8Nvpm35QyBt9jvqEG"
E = html.escape

# ---- the components, as the viewer lists them (name, group, one line, when to use it)
s = open(os.path.join(DS, "viewer/data.js")).read()
data = json.loads(s[s.index("{"):s.rstrip().rstrip(";").rindex("}") + 1])
comps = [c for c in data["comps"] if os.path.exists(os.path.join(PROJ, "components", c["id"], "README.md"))]
choose = json.load(open(os.path.join(PROJ, "choose.json")))["components"]
groups = []
for c in comps:
    if c["group"] not in groups: groups.append(c["group"])
moments = sorted(f for f in os.listdir(os.path.join(ROOT, "docs/moments")) if f.endswith(".gif"))
MOMENT = {"sidebar_hover": "Hover grows from the pointer", "dropdown_from_button": "A menu grows out of its button",
          "answer_actions": "The answer's row of moves", "agents_hover": "Hover on a group: the rest step back",
          "meetings_calendar": "A calendar changing view"}

# ---- SPEC.md: HANDOFF.md sections 1-5 (foundation, interaction, motion, charts, window sizes) and the checklist, without North's own pages
H = open(os.path.join(ROOT, "HANDOFF.md")).read()
def sec(a, b): i = H.index(a); j = H.index(b, i) if b else len(H); return H[i:j].rstrip()
spec = sec("## 1. Foundation", "## 6. Pages") + "\n\n" + sec("## 11. Checklist", "**Meetings calendar")
spec = re.sub(r"\]\((source/|docs/)", r"](../\1", spec).replace("](design-system/project/", "](project/")
spec = f"""# North design system: how it looks and moves

Every value here comes from North's source, linked to the function or token that sets it, and checked against it on every build (tools/review/doccheck.js). The components are at {BASE} ; every timing is in
[`project/motion.json`](project/motion.json): import it, never retype one. To see it move, open the prototype ({SITE}): press **D**
for every motion value named in plain English, **T** then click any element to see which values drive it. The clips in
[`docs/moments`](../docs/moments/) show the moments most often built wrong: if your build doesn't move like the clip, it isn't done.

---

{spec}
"""
open(os.path.join(DS, "SPEC.md"), "w").write(spec)

# ---- AGENTS.md and llms.txt: an agent given only the link can find and read everything
comp_lines = "\n".join(f"- {c['name']} ({c['group']}): {c['sub']} Guide: {BASE}project/components/{c['id']}/README.md" for c in comps)
agents = f"""# North design system: for AI agents

You are building with North's design system: its components, its look and its motion. Use its parts as they are; never make a
new version of a component, an animation or a control the system has. The screens, words and data are your product's own.
Everything below is a public URL; fetch what you need.

## Read first
1. {BASE}project/README.md : how the system loads, and the rules that hold everywhere.
2. {BASE}project/api/tokens.md : every colour, type size, spacing step, radius and shadow, and the one job each does.
3. For each component you use, its guide (listed below) and its entry in {BASE}project/choose.json (use it for, not for, its
   states, what isn't designed yet).
   Making a chart? Start at "questions" in that file: each question people ask, and the chart that answers it.
4. {BASE}SPEC.md : the foundation (words by role, status, type, space), interaction patterns, motion and the one transition, charts, window sizes, each linked to its source, and the checklist.
(The project README's index names api/components/<Comp>.md; those don't exist. Use the guides below.)

## Load it
- Tokens: {BASE}project/tokens.css (CSS variables and fonts); {BASE}project/tokens.json for tools.
- Components: {BASE}project/components/bundle.css then {BASE}project/components/bundle.js (defines window.North).
  Or port from the source: {SITE}source/src/ (React 18, motion/react, CSS variables).
- Motion: every duration and easing from {BASE}project/motion.json. Never type a timing by hand.

## Hold to these
- Colour comes from the tokens, never a typed hex. Each colour has one meaning; grey is never a category.
- No drop shadows, no white surfaces or outlines added to components, never a box inside a box.
- Inside a block, two sizes and two weights; emphasis comes from room, not size.
- A move is navy (filled) or outlined, never grey text. One filled move in view: the main one on the left, the rest on the
  right, on one line. No pills.
- Hover grows from the pointer, a selection from where you clicked, a menu out of its button; things open where they sit.
  Nothing pops on, nothing moves by itself.
- Every chart answers the pointer with the system's tooltip and hover.

## Before calling it done
Walk the checklist at the end of {BASE}SPEC.md and compare the motion to the clips:
{chr(10).join(f"- {SITE}docs/moments/{m}" for m in moments)}

## Components ({len(comps)})
{comp_lines}

Everything at once: {BASE}north-design-system.zip . The same components, live, for people: "North, taken apart", {CASE}
"""
open(os.path.join(DS, "AGENTS.md"), "w").write(agents)
# the same brief on the page itself, so the link alone is enough: an agent that reads only this page has every rule and URL
def md_html(md):
    out, lst = [], None
    def link(m): u = m.group(1).rstrip(".,;:"); rest = m.group(1)[len(u):]; return f'<a href="{u}">{u}</a>{rest}'
    def inline(t): return re.sub(r"(https://[^\s)]+)", link, E(t))  # a full stop after an address is the sentence's, not the address's
    for ln in md.split("\n"):
        if ln.startswith("## "):
            if lst: out.append(f"</{lst}>"); lst = None
            out.append(f"<h3>{E(ln[3:])}</h3>"); continue
        m = re.match(r"^(\d+\.|-) (.*)", ln)
        if m:
            t = "ol" if m.group(1)[0].isdigit() else "ul"
            if lst != t:
                if lst: out.append(f"</{lst}>")
                out.append(f"<{t}>"); lst = t
            out.append(f"<li>{inline(m.group(2))}"); continue
        if ln.startswith("  ") and lst: out[-1] += " " + inline(ln.strip()); continue
        if lst: out.append(f"</{lst}>"); lst = None
        if ln.strip(): out.append(f"<p>{inline(ln)}</p>")
    if lst: out.append(f"</{lst}>")
    return "\n".join(out)
brief_html = md_html(agents[agents.index("## Read first"):agents.index("## Components (")])
open(os.path.join(DS, "llms.txt"), "w").write(f"""# North design system

> North's components, look and motion, for building a product on them. Start with {BASE}AGENTS.md .

## Start
- [For AI agents]({BASE}AGENTS.md): what to read, how to load it, the rules
- [How it looks and moves]({BASE}SPEC.md)
- [Tokens]({BASE}project/api/tokens.md)
- [Loading and rules]({BASE}project/README.md)

## Components
""" + "\n".join(f"- [{c['name']}]({BASE}project/components/{c['id']}/README.md): {c['sub']}" for c in comps) + "\n")

# ---- index.html: the page people open. It is drawn in North's own tokens and shows live components from the bundle
def comp_row(c):
    ch = choose.get(c["id"], {}); use = ch.get("use") or c["sub"]
    return (f'<li><a class="x-nm" href="{CASE}">{E(c["name"])}</a><span class="x-ds">{E(use)}</span>'
            f'<span class="x-lk"><a href="{CASE}">See it</a><a href="project/components/{E(c["id"])}/README.md">Guide</a></span></li>')
comp_html = "".join(f'<section class="x-grp"><h3>{E(g)}</h3><ul>' + "".join(comp_row(c) for c in comps if c["group"] == g) + "</ul></section>" for g in groups)
mom_html = "".join(f'<figure><img src="../docs/moments/{E(m)}" alt="{E(MOMENT.get(m[:-4], m[:-4]))}" loading="lazy"><figcaption>{E(MOMENT.get(m[:-4], m[:-4].replace("_", " ").capitalize()))}</figcaption></figure>' for m in moments)
FILES = [("tokens.css", "project/tokens.css", "Every token as a CSS variable, with the fonts"),
         ("tokens.json", "project/tokens.json", "The same tokens for tools"),
         ("bundle.css", "project/components/bundle.css", "The components' styles"),
         ("bundle.js", "project/components/bundle.js", "The components (window.North)"),
         ("motion.json", "project/motion.json", "Every duration and easing"),
         ("choose.json", "project/choose.json", "When to use each component, and its states"),
         ("tokens.md", "project/api/tokens.md", "Every token and its one job"),
         ("SPEC.md", "SPEC.md", "How it looks and moves, linked to the source"),
         ("Source", "../source/src/", "The React source (React 18, Motion)")]
file_html = "".join(f'<tr><td><a href="{E(h)}">{E(n)}</a></td><td>{E(d)}</td></tr>' for n, h, d in FILES)
PROMPT = f"Build with the North design system. Read {BASE}AGENTS.md first and follow it."
page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>North design system</title>
<meta name="description" content="North's components, look and motion: browse them, build with them, or hand them to an AI agent.">
<link rel="alternate" type="text/markdown" href="AGENTS.md" title="For AI agents">
<link rel="stylesheet" href="project/tokens.css"><link rel="stylesheet" href="project/components/bundle.css">
<style>
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--paper,#fefbf9);color:var(--navy,#093555);font:16px/1.55 "Instrument Sans",system-ui,sans-serif;overflow-x:clip}}
.x-band{{padding-block:clamp(32px,5vw,72px);padding-inline:max(5vw,16px)}}
.x-in{{max-width:1240px;margin:0 auto}}
h1{{font-size:clamp(36px,5vw,56px);line-height:1.05;font-weight:500;margin:0 0 14px;letter-spacing:-.01em}}
h2{{font-size:28px;line-height:1.15;font-weight:500;margin:0 0 8px}}
h3{{font-size:15px;font-weight:500;margin:0 0 6px;color:var(--ink,#545454)}}
p{{margin:0 0 12px;max-width:68ch;color:var(--ink,#545454)}}
a{{color:var(--navy,#093555);text-underline-offset:3px;text-decoration-thickness:1px}}
.x-top{{background:linear-gradient(180deg,#ebf0f5,var(--paper,#fefbf9))}}
.x-hero{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:40px;align-items:center}}
@media(max-width:900px){{.x-hero{{grid-template-columns:minmax(0,1fr)}}}}
.x-live{{display:grid;gap:16px}}
.x-live>div{{background:var(--paper,#fefbf9);border-radius:8px;padding:20px;overflow:hidden;min-height:120px}}
.x-doors{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:28px}}
@media(max-width:760px){{.x-doors{{grid-template-columns:minmax(0,1fr)}}}}
.x-door{{background:var(--well,#e8e8e8);border-radius:8px;padding:4px}}
.x-door>div{{background:var(--paper,#fefbf9);border-radius:6px;padding:18px 18px 16px;height:100%;display:flex;flex-direction:column;gap:6px}}
.x-door b{{font-size:14px;font-weight:500;color:var(--ink,#545454)}}
.x-door strong{{font-size:18px;font-weight:500}}
.x-door p{{font-size:14px;margin:0;flex:1}}
.x-go{{display:inline-flex;align-items:center;height:38px;padding:0 16px;border-radius:6px;background:var(--navy,#093555);color:#fff;text-decoration:none;font-size:15px;font-weight:500;align-self:flex-start;margin-top:8px}}
.x-out{{background:none;color:var(--navy,#093555);box-shadow:inset 0 0 0 1px rgba(9,53,85,.22)}}
.x-prompt{{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--well,#e8e8e8);border-radius:8px;padding:14px 16px;margin:14px 0}}
.x-prompt code{{flex:1 1 320px;font:14px/1.5 ui-monospace,monospace;color:var(--navy,#093555);overflow-wrap:anywhere}}
button.go{{border:0;font:inherit;font-size:15px;font-weight:500;cursor:pointer;margin:0}}
pre{{background:var(--well,#e8e8e8);border-radius:8px;padding:14px 16px;overflow-x:auto;font:13px/1.6 ui-monospace,monospace;margin:12px 0}}
table{{width:100%;border-collapse:collapse;font-size:14px}} td{{padding:10px 12px 10px 0;border-bottom:.5px solid var(--line,#e8e8e8);vertical-align:top}}
td:first-child{{white-space:nowrap;font-weight:500}} td:last-child{{color:var(--ink,#545454)}}
.x-scroll{{overflow-x:auto}}
.x-ai{{font-size:14px;margin-top:4px}}
.x-brief{{columns:2 440px;column-gap:48px;margin-top:20px;font-size:14px}}
.x-brief h3{{break-after:avoid;margin-top:18px}} .x-brief ol,.x-brief ul{{margin:0 0 8px;padding-left:20px;color:var(--ink,#545454)}}
.x-brief li{{margin-bottom:6px;break-inside:avoid}} .x-brief a{{overflow-wrap:anywhere}}
.x-cols{{columns:2 420px;column-gap:48px;margin-top:18px}}
.x-grp{{break-inside:avoid;margin-bottom:28px}}
.x-grp ul{{list-style:none;margin:0;padding:0}}
.x-grp li{{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 16px;padding:10px 0;border-bottom:.5px solid var(--line,#e8e8e8)}}
.x-nm{{font-size:14px;font-weight:500;text-decoration:none}} .x-ds{{grid-column:1;font-size:13px;color:var(--ink,#545454)}}
.x-lk{{grid-column:2;grid-row:1/3;display:flex;gap:14px;align-items:center;font-size:13px;font-weight:500}}
.x-moments{{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;margin-top:18px}}
figure{{margin:0}} figure img{{display:block;width:100%;border-radius:8px;background:var(--well,#e8e8e8)}} figcaption{{font-size:13px;color:var(--ink,#545454);padding-top:6px}}
.x-foot{{border-top:.5px solid var(--line,#e8e8e8)}}
:focus-visible{{outline:2px solid var(--navy,#093555);outline-offset:2px}}
</style></head><body>
<header class="x-band x-top"><div class="x-in">
<div class="x-hero">
<div><h1>North design system</h1>
<p>North's components, how they look and how they move. Browse them, build with them, or hand them to an AI agent: it's one
system and one address for all three.</p>
<p class="x-ai">AI agent reading this page? Everything you need is on it, under For AI agents; the brief is also at <a href="{BASE}AGENTS.md">{BASE}AGENTS.md</a>.</p></div>
<div class="x-live" aria-label="Live components from the bundle"><div id="p1"></div><div id="p2"></div></div>
</div>
<div class="x-doors">
<div class="x-door"><div><b>Designers</b><strong>See every component</strong><p>Live, one at a time, with when to use it, its states and its motion.</p><a class="x-go" href="{CASE}">Open North, taken apart</a></div></div>
<div class="x-door"><div><b>Engineers</b><strong>Build with the files</strong><p>Tokens, the component bundle, every timing, and the source they come from.</p><a class="x-go x-out" href="#build">The files</a></div></div>
<div class="x-door"><div><b>AI agents</b><strong>Hand it the brief</strong><p>One file that tells an agent what to read, how to load it and the rules.</p><a class="x-go x-out" href="#agents">For agents</a></div></div>
</div>
</div></header>

<section class="x-band" id="agents"><div class="x-in">
<h2>For AI agents</h2>
<p>Paste this to any coding agent (Codex, Claude, Cursor). It reads the brief and fetches the rest itself.</p>
<div class="x-prompt"><code id="prompt">{E(PROMPT)}</code><button type="button" class="x-go" id="copy">Copy</button></div>
<p>Or just give it this page's link: the brief is written out below. <a href="AGENTS.md">AGENTS.md</a> is the same brief as a file;
<a href="llms.txt">llms.txt</a> is the index in the form agents look for.</p>
<div class="x-brief">{brief_html}</div>
</div></section>

<section class="x-band" id="build"><div class="x-in">
<h2>For engineers</h2>
<p>Load the tokens, then the components. Every timing comes from motion.json; never retype one.</p>
<pre>&lt;link rel="stylesheet" href="{BASE}project/tokens.css"&gt;
&lt;link rel="stylesheet" href="{BASE}project/components/bundle.css"&gt;
&lt;script src="{BASE}project/components/bundle.js"&gt;&lt;/script&gt;  &lt;!-- window.North --&gt;</pre>
<div class="x-scroll"><table>{file_html}</table></div>
<p style="margin-top:14px">Everything in one file: <a href="north-design-system.zip">north-design-system.zip</a>.</p>
</div></section>

<section class="x-band"><div class="x-in">
<h2>Components</h2>
<p>{len(comps)} components. See it opens the live component; Guide is when to use it, its states and its rules.</p>
<div class="x-cols">{comp_html}</div>
</div></section>

<section class="x-band"><div class="x-in">
<h2>Motion</h2>
<p>The moments most often built wrong, recorded from the product. If a build doesn't move like the clip, it isn't done.
Every value is in <a href="project/motion.json">motion.json</a>; how each works is in <a href="SPEC.md">SPEC.md</a>.</p>
<div class="x-moments">{mom_html}</div>
</div></section>

<footer class="x-band x-foot"><div class="x-in"><p>Generated from the design system's own files by tools/ds/pages-build.py on every rebuild, so it always matches
the product. The prototype it comes from: <a href="../">{SITE}</a></p></div></footer>
<script src="project/components/bundle.js"></script>
<script>
{{
  const show = (id, c) => {{ try {{ window.North && window.North.preview(document.getElementById(id), c); }} catch (e) {{}} }};
  show("p1", "Ring"); show("p2", "Column");
  // a preview is laid out at the component's own width; a narrower box scales it down whole, never cuts it
  const fit = (box) => {{ const k = box.firstElementChild; if (!k) return; k.style.zoom = ""; const w = k.scrollWidth, cw = box.clientWidth - 40;
    if (w > cw) k.style.zoom = String(cw / w); }};
  const boxes = ["p1", "p2"].map((id) => document.getElementById(id));
  const fitAll = () => boxes.forEach(fit); setTimeout(fitAll, 300); setTimeout(fitAll, 1500);
  const ro = new ResizeObserver(fitAll); boxes.forEach((b) => ro.observe(b));
  const b = document.getElementById("copy");
  b.addEventListener("click", async () => {{ try {{ await navigator.clipboard.writeText(document.getElementById("prompt").textContent); b.textContent = "Copied"; }} catch (e) {{ b.textContent = "Select and copy"; }} setTimeout(() => (b.textContent = "Copy"), 1800); }});
}}
</script>
</body></html>
"""
open(os.path.join(DS, "index.html"), "w").write(page)

# ---- the zip, byte-identical when nothing changed
INC = ["index.html", "AGENTS.md", "llms.txt", "SPEC.md"]
zp = os.path.join(DS, "north-design-system.zip"); tmp = zp + ".tmp"
with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z:
    def add(src, arc):
        zi = zipfile.ZipInfo(arc, (2026, 1, 1, 0, 0, 0)); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
        z.writestr(zi, open(src, "rb").read())
    for f in INC: add(os.path.join(DS, f), "north-design-system/" + f)
    for d, _, fs in sorted(os.walk(PROJ)):
        for f in sorted(fs):
            if f == "drift.md": continue  # the prototype's own drift list, not part of the system
            p = os.path.join(d, f); add(p, "north-design-system/project/" + os.path.relpath(p, PROJ))
    for m in moments: add(os.path.join(ROOT, "docs/moments", m), "north-design-system/docs/moments/" + m)
    # the source behind the foundation, the hover, the motion and the charts (SPEC.md's links); the product's own pages stay online
    for f in ["lib.js", "shell.html", "hover.js", "motion-spec.js", "mtune.js", "open-charts.jsx", "visuals.jsx"]:
        add(os.path.join(ROOT, "source/src", f), "north-design-system/source/src/" + f)
old = open(zp, "rb").read() if os.path.exists(zp) else None
if old == open(tmp, "rb").read(): os.remove(tmp)
else: os.replace(tmp, zp)
print(f"pages: {len(comps)} components, {len(moments)} clips -> design-system/index.html, AGENTS.md, llms.txt, SPEC.md, zip")
