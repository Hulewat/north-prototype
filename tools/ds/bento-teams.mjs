// The Overview's agents and their sub-agents: each team's cut-outs from source/src/team-art.js (TEAM_CUT), written out as
// files with where each one stands, so the page can stand them up and make them hop. Usage: node tools/ds/bento-teams.mjs
import fs from "node:fs"; import path from "node:path"; import url from "node:url";
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "design-system/case/img/bento/team");
const src = fs.readFileSync(path.join(ROOT, "source/src/team-art.js"), "utf8"), tmp = path.join(OUT, "_team-art.mjs");
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(tmp, src);
const { TEAM_CUT } = await import(url.pathToFileURL(tmp).href); fs.unlinkSync(tmp);
const meta = {};
for (const [team, t] of Object.entries(TEAM_CUT)) {
  meta[team] = { W: t.W, H: t.H, figs: t.figs.map((f) => { const m = /^data:image\/(\w+);base64,(.*)$/.exec(f.src), ext = m[1] === "jpeg" ? "jpg" : m[1], file = `${team}-${f.k}.${ext}`;
    fs.writeFileSync(path.join(OUT, file), Buffer.from(m[2], "base64")); return { k: f.k, x: f.x, y: f.y, w: f.w, h: f.h, src: `img/bento/team/${file}` }; }) };
}
fs.writeFileSync(path.join(OUT, "teams.json"), JSON.stringify(meta));
console.log(Object.keys(meta).length, "teams,", Object.values(meta).reduce((a, t) => a + t.figs.length, 0), "figures");
