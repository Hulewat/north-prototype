#!/usr/bin/env python3
"""Give "North, taken apart" (design-system/case) every component and foundation, in its own layout: the system page draws each
component's design-system preview on its stage and reads the tokens, motion and READMEs from the viewer's data.js. Only those
files come across (kit/data.js, kit/tokens.css, kit/components/), never the viewer's page: one system, one way of showing it.

  python3 tools/ds/case-kit.py [viewer dir] [case dir]     (refresh.sh runs it after the viewer is built)
"""
import os, shutil, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "design-system/viewer")
OUT = os.path.join(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "design-system/case"), "kit")
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
for f in ("data.js", "tokens.css"): shutil.copy(os.path.join(SRC, f), OUT)
shutil.copytree(os.path.join(SRC, "components"), os.path.join(OUT, "components"))
print("kit:", len([f for _, _, fs in os.walk(OUT) for f in fs]), "files")
