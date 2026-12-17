#!/usr/bin/env python3
"""tokens.css from tokens.json: the design system's one token source, so a change in tokens.json reaches the CSS (Seth, Dec 17:
"i want this built into the rules and spacing and creating components"). tokens.json follows the product's shell.html :root;
tools/review/tokens.js checks they agree.   python3 tools/ds/tokens-css.py"""
import json, os
P = os.path.join(os.path.dirname(__file__), "../../design-system/project")
d = json.load(open(os.path.join(P, "tokens.json")))
c = lambda u: f" /* {u} */" if u else ""
out = ["/* North — generated from tokens.json */", ':root, [data-theme="light"] {']
out += [f"  --{t['name']}: {t['value']['light']};{c(t.get('usage'))}" for t in d["color"]["tokens"]]
out += [f"  --{t['name']}: {t['value']};{c(t.get('usage'))}" for t in d["shadow"]["tokens"]]
out += ["}", ":root {"]
out += [f"  --{t['name']}: {t['value']};{c(t.get('usage'))}" for t in d["spacing"]["tokens"] + d["radius"]["tokens"]]
fam = d["type"]["families"]
out += [f"  --font-{k}: {v};" for k, v in fam.items()]
styles = [s | {"family": g["family"]} for g in d["type"]["groups"] for s in g["styles"]]
out += [f"  --text-{s['name']}: {s['fontWeight']} {s['fontSize']}/{s['lineHeight']} var(--font-{s['family']});{c(s.get('usage'))}" for s in styles]
out += ["}"]
for s in styles:
    out += [f".{s['name']} {{", f"  font-family: var(--font-{s['family']});", f"  font-size: {s['fontSize']};", f"  line-height: {s['lineHeight']};",
            f"  font-weight: {s['fontWeight']};", f"  letter-spacing: {s.get('letterSpacing', '0')};", "}"]
open(os.path.join(P, "tokens.css"), "w").write("\n".join(out) + "\n")
print(f"tokens.css: {len(d['color']['tokens'])} colours, {len(d['spacing']['tokens'])} spaces, {len(styles)} type styles")
