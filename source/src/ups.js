// ups.js: the files you add. The + on any ask bar (desktop and phone) and Work's own Upload put them in one place, so they're still in Work when you come
// back to it, and the toast offers to go there. The desktop's + used to say "Attaching files is coming" and point at a target that isn't on Ask North's
// own page, and on Your Day it did nothing (overnight, Dec 26)
export const kindOfFile = (file) => { const n = file.name.toLowerCase(), t = file.type || "";
  return t.startsWith("image/") ? "Image" : t.startsWith("video/") ? "Video" : /\.(pptx?|key)$/.test(n) ? "Deck" : /\.(xlsx?|csv|numbers)$/.test(n) ? "Sheet" : /\.(pdf|docx?|pages|txt|md)$/.test(n) ? "Doc" : "File"; };
export const UPS = { list: [], on: new Set() };
export const addUps = (files, by) => { const fs = [...(files || [])]; if (!fs.length) return null;
  UPS.list = [...fs.map((file, i) => ({ k: `up-${Date.now()}-${i}`, up: true, url: URL.createObjectURL(file), t: file.name, kind: kindOfFile(file), sub: "uploaded", by: by || "seth", when: "Just now" })).reverse(), ...UPS.list];
  UPS.on.forEach((f) => f(UPS.list)); return fs.length > 1 ? `Added ${fs.length} files to Work` : `Added to Work: ${fs[0].name}`; };
// the picker, opened inside the click (iOS opens it for nothing else)
export const pick = (then) => { const i = document.createElement("input"); i.type = "file"; i.multiple = true; i.style.display = "none"; document.body.appendChild(i); i.onchange = () => { then(i.files); i.remove(); }; i.click(); };
// the desktop's +, on every ask bar
export const attachFile = (by) => pick((files) => { const said = addUps(files, by === "sam" ? "sam" : "seth"); if (said) dispatchEvent(new CustomEvent("north:toast", { detail: { t: said, act: { l: "Open", fn: () => dispatchEvent(new CustomEvent("north:go", { detail: "files" })) } } })); });
