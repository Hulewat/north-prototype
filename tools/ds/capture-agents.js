// The system's cover: North's agents, each team cut out of the live product's Agents page (its own renders, backdrop removed), with
// their names and what they do. Run by refresh.sh, or alone: node tools/ds/capture-agents.js [prototype url]
// Writes design-system/case/img/agents/<n>.webp and img/agents/agents.json: [{ name, role, w, h }]
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const OUT = path.join(__dirname, "../../design-system/case/img/agents");
const URL = process.argv[2] || "file://" + path.join(__dirname, "../../index.html");
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto(URL + "?r=" + Date.now() + "#agents"); await p.waitForTimeout(5500); await p.mouse.move(5, 895);
  const n = await p.locator(".agt-team").count(), out = [];
  // each team's agents, from the product's own list (agents-team.jsx TEAMS): A("animal", "Name", "What it does")
  const src = fs.readFileSync(path.join(__dirname, "../../source/src/agents-team.jsx"), "utf8"), blk = src.slice(src.indexOf("export const TEAMS"), src.indexOf("];", src.indexOf("export const TEAMS")));
  const subs = blk.split(/\{ k: "/).slice(1).map((b) => [...b.matchAll(/A\("[^"]+", "([^"]+)", "([^"]+)"/g)].map((m) => ({ n: m[1], d: m[2] })));
  // the strip's own pictures (TEAM_ART), as the page draws them
  const thumbs = await p.evaluate(() => [...document.querySelectorAll(".agt-team .agt-th img")].map((i) => i.src));
  thumbs.forEach((d, i) => { const m = /^data:image\/(\w+);base64,(.*)$/.exec(d); if (m) fs.writeFileSync(path.join(OUT, `t${i}.${m[1] === "jpeg" ? "jpg" : m[1]}`), Buffer.from(m[2], "base64")); });
  for (let i = 0; i < n; i++) {
    await p.evaluate((i) => document.querySelectorAll(".agt-team")[i].click(), i); await p.waitForTimeout(1400); await p.mouse.move(5, 895); await p.waitForTimeout(400);
    const meta = await p.evaluate((i) => { const t = document.querySelectorAll(".agt-team")[i], s = document.querySelector(".agt-stage"), r = s.getBoundingClientRect(), lines = [...t.querySelectorAll(".agt-tt > *")].map((e) => e.textContent.trim());
      let st = document.getElementById("cap-a"); if (!st) { st = document.createElement("style"); st.id = "cap-a"; document.head.append(st); }
      st.textContent = "html,body{background:transparent!important}body *{visibility:hidden!important}.agt-stage,.agt-stage *{visibility:visible!important}";
      return { name: lines[0], role: lines[1] || "", r: { x: r.x, y: r.y, width: r.width, height: r.height } }; }, i);
    const f = path.join(OUT, `${i}.png`); await p.screenshot({ path: f, clip: meta.r, omitBackground: true });
    await p.evaluate(() => (document.getElementById("cap-a").textContent = ""));
    out.push({ name: meta.name, role: meta.role, agents: subs[i] || [], thumb: (/^data:image\/(\w+)/.exec(thumbs[i] || "") || [])[1], w: Math.round(meta.r.width), h: Math.round(meta.r.height) }); console.log("team", meta.name, meta.role);
  }
  execFileSync("python3", ["-c", "import sys,glob,os\nfrom PIL import Image\nfor f in glob.glob(os.path.join(sys.argv[1],'[0-9]*.png')):\n  Image.open(f).save(f[:-4]+'.webp','WEBP',quality=88,method=4); os.remove(f)", OUT]);
  fs.writeFileSync(path.join(OUT, "agents.json"), JSON.stringify(out, null, 1)); await b.close();
})();
