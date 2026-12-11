// the people's photos (source/src/photos.js) as files for "North, taken apart": its patterns draw them, the way the product does
import fs from "node:fs"; import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const { PHOTOS } = await import(path.join(root, "source/src/photos.js"));
const out = path.join(root, "design-system/case/img/people"); fs.mkdirSync(out, { recursive: true });
for (const [n, uri] of Object.entries(PHOTOS)) { const m = /^data:image\/(\w+);base64,(.+)$/.exec(uri); if (m) fs.writeFileSync(path.join(out, `${n}.${m[1]}`), Buffer.from(m[2], "base64")); }
console.log("people:", Object.keys(PHOTOS).join(" "));
