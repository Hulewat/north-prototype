// The chat on "North, taken apart" can answer real questions (Seth, Dec 15: "i want to make sure chat can answer actual
// questions"). Asks it the questions people really ask, with Claude stood in by a recorder, and fails when a question goes to the
// wrong thing or what it needs isn't in what North sends Claude (a token's value, a rule, a part's code, the how-to guide).
// It can't judge Claude's words; it proves Claude was given what the answer needs.
//   node tools/review/case-ask.js [url]
const { chromium } = require("playwright");
const URL = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "http://127.0.0.1:8792/";
// each: the question, what it should be about (none: the system as a whole), and what its answer needs to be given
const BANK = [
  { q: "How do I start using this in my own product?", about: null, has: ["tokens.css", "bundle.js", "hulewat.github.io"] },
  { q: "What font does North use?", about: "Type", has: ["Instrument Sans"] },
  { q: "What's the hex for navy?", about: "navy", has: ["#093555"] },
  { q: "How fast should a card open?", about: "Card grows open", has: ["open.expand"] },
  { q: "What's the spacing scale?", about: null, has: ["space-1 2px"] },
  { q: "When do I use a Draft card instead of a Routine card?", about: ["Draft card", "Routine card"], has: ["Use it for"] },
  { q: "Show me the code for the chat bar", about: "Chat bar", has: ["code, cut from the repo"] },
  { q: "and how do I change its color?", about: ["Chat bar", "Color"], has: ["navy #093555"] },
  { q: "How do I make a new component?", about: "Make a component", has: ["Grow a part before adding one"] },
  { q: "Can I use pills for labels?", about: null, has: ["No pills"] },
  { q: "What color is the label role?", about: "label", has: [] }, // a role named with a plain word is still found when the question is about colour (Dec 18)
  { q: "Which chart should I use for a win rate?", about: "Charts", has: ["a rate against its goal"] },
  { q: "Who is Riley?", about: "Riley", has: ["Riley, Sales lead"] },
  { q: "What does her team do?", about: "Riley", has: ["Outbound sales agent"] },
  { q: "What does the Heatmap show and how does it open?", about: "Heatmap", has: ["code, cut from the repo"] },
  { q: "What's the corner radius on cards?", about: "radius-card", has: ["8px"] },
  { q: "Is there a dark mode?", about: null, has: ["Its tokens"] },
];
(async () => {
  const b = await chromium.launch(), q = await b.newPage({ viewport: { width: 1440, height: 900 } }), bad = [], errs = []; q.on("pageerror", (e) => errs.push(e.message));
  await q.addInitScript(() => { window.__calls = []; const sample = async (input, o) => { window.__calls.push(input); o && o.onText && o.onText({ text: "(recorded)", delta: "(recorded)" }); return { text: "(recorded)", truncated: false }; };
    sample.limits = async () => ({}); sample.json = async () => null; window.claude = { use: async (n) => (n === "sample" ? sample : null) }; });
  await q.goto(URL + "#overview"); await q.waitForTimeout(4000);
  for (const [i, t] of BANK.entries()) {
    if (!i) { await q.mouse.move(700, 400); await q.keyboard.press("k"); await q.waitForTimeout(400); } else await q.evaluate(() => document.querySelector(".kc input").focus());
    await q.keyboard.type(t.q, { delay: 1 }); await q.keyboard.press("Enter"); await q.waitForTimeout(1200);
    const p = await q.evaluate((n) => (window.__calls.length >= n ? window.__calls[window.__calls.length - 1][0].content : null), i + 1);
    if (!p) { bad.push(`"${t.q}": nothing was sent to Claude`); continue; }
    const line = (p.match(/The question (is about: [^\n]*|names nothing in particular)/) || [""])[0], want = t.about == null ? [] : [].concat(t.about);
    if (!want.length && !/names nothing/.test(line)) bad.push(`"${t.q}": should be about the system as a whole, went to ${line.replace("The question is about: ", "")}`);
    want.forEach((w) => { if (!line.includes(w)) bad.push(`"${t.q}": should be about ${w}, went to ${line.replace("The question ", "")}`); });
    t.has.forEach((h) => { if (!p.includes(h)) bad.push(`"${t.q}": Claude isn't given "${h}"`); });
  }
  errs.forEach((e) => bad.push(`page error: ${e}`));
  await b.close(); console.log(`${BANK.length} questions · ${bad.length ? bad.length + " won't be answered right" : "each goes to the right thing, with what its answer needs"}`); bad.forEach((x) => console.log("  " + x)); process.exit(bad.length ? 1 : 0);
})();
