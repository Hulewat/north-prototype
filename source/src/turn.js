// One transition (Seth, Dec 15: "Put every open and close through a single function that knows all the regions of the page, so
// nothing can be left out", then "bring the one transition and the jump check into the North prototype, starting with how chats
// and files open on desktop"). North's twin of turn() on "North, taken apart": every open and close of a page, the chat and a
// conversation goes through here, the one place that knows the screen's regions. What's about to change fades out, the change
// happens while it can't be seen, and what's next fades in once it's laid out. Nothing appears, vanishes or changes while seen.
// Timings: motion-spec.js, turn.leave and turn.arrive (the system page's page swap: 180ms out, 240ms in).
// Checked by tools/review/north-turns.js.
import { flushSync } from "react-dom";
import { SPEC } from "./motion-spec.js";

let T = { leave: SPEC.turn[1].leave[1], arrive: SPEC.turn[1].arrive[1], over: SPEC.turn[1].over[1], rise: SPEC.turn[1].rise[1][0], fade: SPEC.turn[1].fade[1][0], chart: SPEC.turn[1].chart[1][0] };
// DialKit tunes the two live: App hands the current values in on every render
export const tuneTurn = (t) => { if (t && t.leave && t.arrive) T = t; };
const ms = (t) => Math.round((t.duration ?? 0.2) * 1000), bez = (t) => `cubic-bezier(${(t.ease || [0.22, 1, 0.36, 1]).join(",")})`;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// the regions. els: everything that turns (one on its way out included). seen(e, to): whether it's seen once the change is made,
// given what the change opens. The change always waits until the region is fully out: rendering the next page while the last one
// fades would stall the fade (the main thread is busy) and it would stutter
const REGIONS = {
  // the panel beside the sidebar: the page in it (its top bar and its scroll), the chat when it fills the panel (Ask North, ⌘K), or
  // a file opened as a page over it. The sidebar never turns: the row you picked lights at once, the way a sidebar does
  panel: {
    els: () => $$(".main > .topbar, .main > .scroll, .chat-shell.is-full, .fm.is-page"),
    seen: (e, to) => (e.classList.contains("chat-shell") ? to === "chat" : e.classList.contains("fm") ? to === "file" : to === "page"),
    // what's under another layer now (the page under Ask North or under a file page; Ask North under a file page) isn't seen, so it
    // goes at once instead of fading: fading, it showed through the layer fading over it
    under: (e) => (e.matches(".main > *") ? !!$(".chat-shell.is-full, .fm.is-page") : e.classList.contains("chat-shell") ? !!$(".fm.is-page") : false),
    // the chat comes in once it has landed: its box is the panel's, and still (it opens by moving into place, unseen)
    ready: (to) => { if (to !== "chat") return true; const s = $(".chat-shell.is-full"), m = $(".main"); if (!s || !m) return true;
      const a = s.getBoundingClientRect(), b = m.getBoundingClientRect(), k = `${Math.round(a.left)},${Math.round(a.top)},${Math.round(a.width)},${Math.round(a.height)}`;
      const still = k === s.dataset.turnAt ? (+s.dataset.turnStill || 0) + 1 : 0; s.dataset.turnAt = k; s.dataset.turnStill = still;
      const home = Math.abs(a.left - b.left) < 1.5 && Math.abs(a.top - b.top) < 1.5 && Math.abs(a.width - b.width) < 1.5 && Math.abs(a.height - b.height) < 1.5;
      return (home && still >= 1) || still >= 4; },
  },
  // the conversation side of a full chat: its title, the conversation, the composer, a new chat's greeting and texture. The list
  // of conversations and the header's buttons stay (what you picked shows at once); a file open beside the talk stays too
  talk: {
    els: () => { const s = $(".chat-shell.is-full"), h = s && $(".chat-head", s); if (!s) return [];
      return [...[...s.children].filter((c) => !c.matches(".chs-col, .chat-head, .sdoc")), ...(h ? [...h.children].filter((c) => !c.matches("button, .ibtn, .chat-spacer, .wl-wrap")) : [])]; },
    // a new chat's texture is seen only in a new chat
    seen: (e) => { const s = e.closest(".chat-shell"); return !!s && (!e.matches(".nw-tex, .chat-newfill") || s.classList.contains("is-newchat")); },
  },
};

let run = null; // the turn in progress. Asked again while it's still fading out, the last request wins
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
const wait = (n) => new Promise((r) => setTimeout(r, n));
const vars = () => { const s = document.documentElement.style; s.setProperty("--turn-leave", `${ms(T.leave)}ms`); s.setProperty("--turn-leave-e", bez(T.leave)); s.setProperty("--turn-arrive", `${ms(T.arrive)}ms`); s.setProperty("--turn-arrive-e", bez(T.arrive));
  const ov = T.over || SPEC.turn[1].over[1], rise = typeof T.rise === "number" ? T.rise : SPEC.turn[1].rise[1][0];
  s.setProperty("--turn-over", `${ms(ov)}ms`); s.setProperty("--turn-over-e", bez(ov)); s.setProperty("--turn-over-rise", `${rise}px`);
  const sd = T.side || SPEC.turn[1].side[1]; s.setProperty("--side-d", `${ms(sd)}ms`); s.setProperty("--sx", bez(sd));
  s.setProperty("--turn-over-fade", `${Math.round((typeof T.fade === "number" ? T.fade : SPEC.turn[1].fade[1][0]) * 1000)}ms`); };
// marked with an attribute React doesn't own: a class added to a box React draws is wiped the next time React sets its className
// (the chat's, as the question landed in it, showed it at full strength in the middle of the turn)
const hide = (e) => e.setAttribute("data-turn", "hide"), show = (e) => e.setAttribute("data-turn", "show"), off = (e) => e.removeAttribute("data-turn");

// a move that would be stalled by a heavy first frame (a file page growing out of its row while what's in it is still being drawn)
// starts once the page is calm: a quick frame after the heavy ones, or at most `max` ms
// (calm: a frame near this machine's quickest so far, after the heavy one; a slow machine is calm at its own pace. A click always gets its
// answer within a quarter second)
export const whenCalm = (fn, max = 260) => { const t0 = performance.now(); let last = 0, best = Infinity, quick = 0, r = 0, dead = false;
  const tick = (t) => { if (dead) return; if (last) { const d = t - last; best = Math.min(best, d); quick = d < Math.min(150, best * 2 + 8) ? quick + 1 : 0; } last = t;
    if (quick >= 1 || t - t0 > max) fn(); else r = requestAnimationFrame(tick); };
  r = requestAnimationFrame(tick); return () => { dead = true; cancelAnimationFrame(r); }; };
// something the change sets going a beat later (the question asked as the chat opens): inside a turn's change it happens right
// after the change, still unseen, so the chat arrives with the question already in it (it landed after, and the composer jumped)
export const onceChanged = (fn) => { if (run && run.changing) { run.later.push(fn); return true; } return false; };
// something heavy that can wait (a new chat's texture) waits until no turn is under way, so it never stalls a fade
export const turnBusy = () => !!run;
// a page coming over the conversation: when what it draws may start (turn.chart of the way through its rise), so its chart grows as
// it settles rather than after (Seth, Dec 22); null until that page shows
let overGo = null;
export const overDrawFrom = () => overGo;
// a page that turns in the panel skips its own fade (the turn is its fade): pages read this as they come and go
export const turning = () => !!run && run.how === "panel";
// turn(how, { change, to, ready, after }): how names the region; change() makes the change (inside flushSync, so the new thing is in the
// page before anything is shown); to says what it opens, where the region needs it (the panel: "chat" or "page"); ready() says the
// new thing is in place, when it arrives a beat after the change (a page that mounts once the old one has gone); after() runs once
// the change is in the page, still unseen (a conversation placed at its topic, so nothing scrolls once it's seen). Resolves once
// the new thing is fully in.
// over: a page that comes over what's there and goes back off it (something to act on, opened from a conversation). What's under it
// never turns: it stays drawn and still, so nothing goes blank while the page is being drawn. Coming, the page is drawn unseen, waits
// until ready (it has drawn and the page is calm), then comes in; going, only it fades, and what was under it is simply there
export function turn(how, { change, to, ready, after, over }) {
  const R = REGIONS[how], de = document.documentElement;
  // the phone (North Mobile, in its frame too) has its own moves; reduced motion just changes. The narrow desktop (561-960) is the
  // desktop on its rail, so it turns like the desktop
  if (!R || de.classList.contains("is-mobile") || matchMedia("(prefers-reduced-motion: reduce)").matches) { change(); if (after) setTimeout(after, 60); return Promise.resolve(); }
  // asked from inside a turn's own change (a change that calls something that would turn): it's already unseen, so just change
  if (run && run.changing) { change(); if (after) after(); return run.done; }
  if (run && run.how === how && !run.changed) { Object.assign(run, { change, to, ready, after }); return run.done; }
  // another kind of turn cuts in: the old one's change is dropped (you've moved on), and what it hid comes back unless the new
  // one hides it too
  const prev = run; if (prev) prev.dead = true;
  vars();
  const me = (run = { how, change, to, ready, after, changed: false, dead: false, held: new Set(), later: [] });
  overGo = null;
  if (over) { me.done = (async () => {
    const OV = ".fm.is-page.is-over", had = new Set($$(OV)), mark = (p) => performance.mark(`turn:${how}:over-${p}`); mark("out");
    // going: the page over it fades and sinks (shell.html), then it's taken away
    if (had.size) { had.forEach(hide); await frame(); await wait(ms(T.leave)); await frame(); if (me.dead) return; }
    me.changed = true; me.changing = true; try { flushSync(() => me.change()); me.later.forEach((f) => flushSync(f)); if (me.after) flushSync(() => me.after()); } catch (err) { console.error(err); } me.changing = false; mark("change");
    // coming: the new page starts hidden (never seen half drawn), and comes in once it's drawn and the page is calm
    // (all but invisible rather than invisible: at opacity 0 the browser skips painting it, and its first paint, the whole page at once,
    // then landed on the first frame of its arrival and froze it)
    const fresh = $$(OV).filter((e) => !had.has(e)); fresh.forEach((e) => e.setAttribute("data-turn", "prep"));
    if (fresh.length) { await frame(); await frame(); if (me.dead) return;
      for (let i = 0; me.ready && !me.ready() && i < 60; i++) { await frame(); if (me.dead) return; }
      fresh.forEach(show); mark("in");
      { const ov = T.over || SPEC.turn[1].over[1], c = typeof T.chart === "number" ? T.chart : SPEC.turn[1].chart[1][0]; overGo = performance.now() + 34 + ms(ov) * c; } await wait(Math.max(ms(T.arrive), ms(T.over || SPEC.turn[1].over[1]) + 34) + 20); if (me.dead) return; fresh.forEach(off); }
    // what went stays hidden until it's gone (its own exit may keep it a moment), so its last frames are never seen
    had.forEach((e) => { const t1 = performance.now(), g = () => (!e.isConnected || performance.now() - t1 > 1500 ? off(e) : setTimeout(g, 100)); g(); }); mark("done");
    if (run === me) run = null; })(); return me.done; }
  me.done = (async () => {
    const t0 = performance.now(), leave = ms(T.leave), mark = (p) => performance.mark(`turn:${how}:${p}`); mark("out");
    // out: everything in the region fades, seen or covered (a page under the chat changes unseen, never under a chat half gone)
    const gone = (e) => { e.style.setProperty("transition", "none", "important"); hide(e); void getComputedStyle(e).opacity; e.style.removeProperty("transition"); };
    R.els().forEach((e) => { if (R.under && R.under(e)) gone(e); else hide(e); me.held.add(e); });
    if (prev) prev.held.forEach((e) => { if (!me.held.has(e)) { show(e); setTimeout(() => off(e), ms(T.arrive) + 20); } });
    // the change waits until the region is fully out (and a frame more, so the last frame of the fade is painted)
    await frame(); { const left = leave - (performance.now() - t0); if (left > 0) await wait(left); } await frame(); if (me.dead) return;
    me.changed = true; mark("change");
    me.changing = true; try { flushSync(() => me.change()); me.changing = false; me.later.forEach((f) => flushSync(f)); if (me.after) flushSync(() => me.after()); } catch (err) { console.error(err); } me.changing = false;
    // what the change put in the region starts hidden too (no fade: it was never seen)
    R.els().forEach((e) => { if (!me.held.has(e)) { gone(e); me.held.add(e); } });
    // the new thing laid out (two frames), and in place if it comes a beat after the change
    await frame(); await frame(); if (me.dead) return;
    const ready = () => (me.ready ? me.ready() : true) && (R.ready ? R.ready(me.to) : true);
    for (let i = 0; !ready() && i < 60; i++) { await frame(); if (me.dead) return; }
    // what arrived late is hidden too, until now
    R.els().forEach((e) => { if (!me.held.has(e)) { gone(e); me.held.add(e); } });
    // in: what's seen now fades in; what isn't stays hidden until it's gone (its own exit) or covered
    const on = R.els().filter((e) => R.seen(e, me.to));
    on.forEach(show); mark("in");
    await wait(ms(T.arrive) + 20); if (me.dead) return;
    // done: let go of everything. What's still hidden is covered (a page under the chat) or on its way out (a closing chat or file
    // page, its own exit still running): that stays hidden until it's gone, so its last frames are never seen
    on.forEach(off);
    me.held.forEach((e) => { if (on.includes(e) || !e.isConnected) return off(e); if (!e.matches(".chat-shell, .fm")) return off(e);
      const t0 = performance.now(), gone = () => (!e.isConnected || performance.now() - t0 > 1500 ? off(e) : setTimeout(gone, 100)); gone(); });
    mark("done");
    if (run === me) run = null;
  })();
  return me.done;
}
