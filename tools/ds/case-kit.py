#!/usr/bin/env python3
"""Put the Components viewer inside "North, taken apart" (design-system/case/kit), so every component, chart and foundation opens
in the system itself. The system page frames it bare (?bare): no list of its own (the system's rail is the list), and the
prototype it opens for Try it is the system's own north.html (?north=../north.html), not a second copy.

  python3 tools/ds/case-kit.py [viewer dir] [case dir]     (refresh.sh runs it after the viewer is built)
"""
import os, shutil, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "design-system/viewer")
OUT = os.path.join(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "design-system/case"), "kit")
shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(SRC, OUT, ignore=shutil.ignore_patterns("north.html"))
p = os.path.join(OUT, "index.html"); s = open(p, encoding="utf-8").read()
BARE = ('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'  # served as its own page here, so it needs its doctype
        '<script>if (/[?&]bare\\b/.test(location.search)) document.documentElement.classList.add("bare")</script>\n'
        '<style>html.bare .app { grid-template-columns: minmax(0, 1fr) !important; } html.bare .rail, html.bare #menu, html.bare #prev, html.bare #next { display: none !important; } html.bare .bar:has(#ttl:empty) { display: none !important; }</style>\n')
s = BARE + s
for a, b in [('(DS.north || "north.html")', '(new URLSearchParams(location.search).get("north") || DS.north || "north.html")'),
             ('$("ttl").textContent = c.doc ? "" : c.name;', '$("ttl").textContent = c.doc ? "" : c.name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/ ([A-Z])(?=[a-z])/g, (m, x) => " " + x.toLowerCase()); /* said the way the system\'s rail says it */'),
             ('name: "Colour"', 'name: "Color"'), ('Every colour token', 'Every color token'), ('Click a colour to copy', 'Click a color to copy'), ('head("Colour",', 'head("Color",'),
             ('if (e.key === "ArrowDown" || e.key === "j")', 'if (document.documentElement.classList.contains("bare") && /^(ArrowDown|ArrowUp|j|k|\\/)$/.test(e.key)) return; /* bare: the system\'s rail is the list */\n    if (e.key === "ArrowDown" || e.key === "j")')]:
    if a not in s: sys.exit(f"case-kit: the viewer changed, can't find {a!r}")
    s = s.replace(a, b)
open(p, "w", encoding="utf-8").write(s)
print("kit:", len([f for _, _, fs in os.walk(OUT) for f in fs]), "files")
