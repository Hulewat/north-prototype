// The component pages' live North: each component is the real product, running, cropped to it. A recipe says where it lives
// (the page's hash), how to get there (steps), and which element it is. One recipe per kind of the component: a page with one
// kind shows it alone, untitled; a page with several titles each and puts a full-width line between them (Seth, Dec 14).
// Recipes are the capture scripts' own (tools/ds/capture-cards.js, capture-chat.js, capture-phone.js), as live steps.
window.NORTH_LIVE = (() => {
  const OPEN_CHAT = [["clickText", ".sl-r", "Outbound behind pace"], ["wait", 1800]];
  const DEAL = [["clickText", "button.tm-hr", "Coastline"], ["wait", 2200]];
  const SAM = [["seat", "Sam"], ["hash", "dashboard"], ["wait", 2600]];
  const R = {
    AnswerActions: [{ hash: "", steps: OPEN_CHAT, sel: ".ch-acts", idx: "last" }],
    Answer: [{ hash: "", steps: OPEN_CHAT, sel: ".ch-msg.ch-north-msg", idx: "last" }],
    Thread: [{ t: "A conversation with North", hash: "", steps: OPEN_CHAT, sel: ".chat-shell" },
      { t: "A direct message", hash: "", steps: [["clickText", ".sl-r", "Jordan, Calvin"], ["wait", 1800]], sel: ".chat-shell" }],
    ChatHome: [{ hash: "", sel: ".chat-shell" }],
    ConversationList: [{ hash: "", sel: ".chs-col" }],
    ChatBar: [{ t: "In a conversation", hash: "", sel: ".chat-compose" }, { t: "On Your Day", hash: "your-day", sel: ".home-ask" },
      { t: "On the phone", hash: "", phone: true, sel: ".nmc-barwrap" }],
    DraftCard: [{ t: "A meeting", hash: "", steps: [["ask", "Book a meeting with Heather tomorrow about the hiring plan"], ["wait", 9000]], sel: ".ch-msg.ag-msg", idx: "last" },
      { t: "Something to do", hash: "", steps: [["ask", "Remind Jordan to send the renewal list by Friday"], ["wait", 9000]], sel: ".ch-msg.ag-msg", idx: "last" },
      { t: "A message", hash: "", steps: [["ask", "Tell Heather the hiring plan is approved"], ["wait", 9000]], sel: ".ch-msg.ag-msg", idx: "last" }],
    GoogleChat: [{ hash: "", steps: [["ask", "Why is Outbound behind?"], ["wait", 10000], ["click", ".ch-gc", "last"], ["wait", 1400]], sel: ".ch-msg.ch-north-msg", idx: "last" }],
    RoutineCard: [{ hash: "dashboard", steps: [["click", ".demo-routine", 0], ["wait", 3500]], sel: ".ch-msg:has(.rt)", idx: "last" }],
    Toast: [{ hash: "dashboard", steps: [["click", ".demo-land", 0], ["wait", 700]], sel: '[class*="toast"]:not([class*="toast-"])', again: true }],
    NeedsYou: [{ t: "Your Day", hash: "your-day", sel: ".nd" }, { t: "Company Health", hash: "company-health", sel: ".talk", scroll: true },
      { t: "On the phone", hash: "your-day", phone: true, sel: ".nmc-dcard" }],
    Calendar: [{ t: "On the desk", hash: "your-day", sel: ".mg-grid" }, { t: "On the phone", hash: "your-day", phone: true, sel: ".mday-calsec" }],
    MetricTile: [{ t: "On the desk", hash: "dashboard", sel: ".top.is-lead:not(.is-goals) > .mtile" }, { t: "On the phone", hash: "dashboard", phone: true, sel: ".mhm-keys" }],
    GoalTiles: [{ hash: "dashboard", sel: ".top.is-goals", scroll: true }],
    Heatmap: [{ hash: "company-health", sel: ".hm" }],
    // Work's in-progress strip repeats the list's first row, so it isn't its own kind
    WorkList: [{ t: "Work", hash: "work", sel: ".wk-list" }, { t: "Home: needs you", hash: "", steps: SAM, sel: ".fd-nc" }, { t: "Home: in progress", hash: "", steps: SAM, sel: ".fd-mv", scroll: true }],
    MonthSoFar: [{ hash: "", steps: SAM, sel: ".fd-score", scroll: true }],
    Deck: [{ t: "On a team page", hash: "dept-sales", sel: ".tm-blk", scroll: true }, { t: "The fit deck", hash: "dept-revops", sel: ".sd-fit", scroll: true }],
    FileTiles: [{ hash: "dept-sales", sel: ".fl-grid", scroll: true }],
    Checkbox: [{ hash: "dept-sales", steps: DEAL, sel: ".dp-steps", scroll: true }],
    TheirSide: [{ hash: "dept-sales", steps: DEAL, sel: "ul.tm-rows:has(.dp-ct)", scroll: true }],
    ListRow: [{ hash: "your-day", sel: ".nd-row" }],
    TickRows: [{ hash: "dept-sales", sel: ".cc-trows", scroll: true }],
    Card: [{ hash: "dashboard", sel: ".card.arr" }],
    Sidebar: [{ hash: "dashboard", sel: ".nav-list" }],
    Menu: [{ hash: "your-day", phone: true, steps: [["click", "header.nmc-top .mwk-bar button", 0], ["wait", 1200]], sel: ".mm" }],
    Sheet: [{ hash: "your-day", phone: true, steps: [["click", "header.nmc-top .mwk-bar button", 1], ["wait", 1200]], sel: ".msheet" }],
    TopBar: [{ hash: "your-day", phone: true, sel: "header.nmc-top" }],
  };
  // the steps, run against the product's own document: wait for a thing, then act on it the way a person would
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const find = (doc, sel, idx) => { const all = [...doc.querySelectorAll(sel)].filter((e) => e.getClientRects().length); return idx === "last" ? all[all.length - 1] : all[idx || 0]; };
  const scrollTo = (win, el, block = "center") => { const doc = win.document; for (let n = el.parentElement; n && n !== doc.documentElement; n = n.parentElement) { const cs = win.getComputedStyle(n);
      if (/auto|scroll/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) { const r = el.getBoundingClientRect(), nr = n.getBoundingClientRect(); n.scrollTop += block === "start" ? r.top - nr.top - 16 : r.top - nr.top - (nr.height - r.height) / 2; return; } }
    const r = el.getBoundingClientRect(); win.scrollBy(0, block === "start" ? r.top - 16 : r.top - (win.innerHeight - r.height) / 2); };
  const waitFor = async (doc, sel, idx, ms = 8000) => { const t0 = Date.now(); for (;;) { const e = find(doc, sel, idx); if (e) return e; if (Date.now() - t0 > ms) return null; await sleep(120); } };
  async function run(win, rec, alive = () => true) { const doc = win.document;
    for (const [k, a, b] of rec.steps || []) { if (!alive()) return null;
      if (k === "wait") await sleep(a);
      else if (k === "hash") { win.location.hash = a; await sleep(400); }
      else if (k === "click") { const t0 = Date.now(); let e = null; while (!e && Date.now() - t0 < 8000) { const all = [...doc.querySelectorAll(a)]; e = b === "last" ? all[all.length - 1] : all[b || 0]; if (!e) await sleep(120); } if (!e) return null; e.click(); }
      else if (k === "clickText") { const t0 = Date.now(); let e = null; while (!e && Date.now() - t0 < 8000) { e = [...doc.querySelectorAll(a)].find((x) => x.textContent.includes(b)); if (!e) await sleep(120); } if (!e) return null; e.click(); }
      else if (k === "seat") { const acct = [...doc.querySelectorAll(".acct, .side-foot button")].pop(); if (acct) acct.click(); await sleep(600); const o = [...doc.querySelectorAll(".acct-o")].find((x) => x.textContent.includes(a)); if (o) o.click(); await sleep(900); }
      else if (k === "ask") { const inp = await waitFor(doc, ".chat-compose textarea, .chat-compose input, .chat-input textarea, .chat-input input", 0); if (!inp) return null; inp.focus();
        const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(inp), "value").set; set.call(inp, a); inp.dispatchEvent(new win.Event("input", { bubbles: true }));
        await sleep(120); inp.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true })); } }
    const el = await waitFor(doc, rec.sel, rec.idx); if (el && rec.scroll) { scrollTo(win, el); await sleep(500); } return el; }
  return { R, run, find, scrollTo };
})();
