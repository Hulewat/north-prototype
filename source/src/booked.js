// meetings North books (asked for, or made with +): one store for the phone and desktop, so a meeting booked anywhere is on
// every calendar. Each carries when North started on it (t0); for a few seconds after, it's still being set up: North checks
// the calendars, sends the invites, writes the agenda. workOf says which step it's on (null once it's done)
export const BOOKED = [];
const subs = new Set();
export const onBooked = (f) => { subs.add(f); return () => subs.delete(f); };
export const bookedChanged = () => subs.forEach((f) => f());
export const STEP_MS = 2600;
export const workOf = (x) => { if (!x || !x.t0) return null; const ppl = x.names || [], n = Math.max(0, Math.floor((Date.now() - x.t0) / STEP_MS));
  const steps = [ppl.length === 0 ? "Checking your calendar" : ppl.length === 1 ? `Checking ${ppl[0]}'s calendar` : ppl.length === 2 ? `Checking ${ppl[0]} and ${ppl[1]}'s calendars` : `Checking ${ppl.length} calendars`,
    ppl.length ? "Sending the invites" : "Holding the time", x.about ? `Writing the agenda from ${x.about}` : "Writing the agenda"];
  return n < steps.length ? steps[n] : null; };
export const busy = () => BOOKED.some((x) => workOf(x)) || (typeof TASKS !== "undefined" && TASKS.some((x) => stepOf(x)));
export const book = (rec) => { const r = { ...rec, k: rec.k || `bk-${Date.now()}`, t0: Date.now() + 400 }; BOOKED.push(r); bookedChanged(); return r; };

// tasks North hands out ("remind Paul to send the deck") or keeps for you ("remind me to…"), each due on a day, before a meeting
// when there's one it belongs to. A task for someone else is sent like a message: steps while it goes, then it's on their list
export const TASKS = [];
export const addTask = (rec) => { const r = { ...rec, k: rec.k || `tk-${Date.now()}`, t0: rec.steps ? Date.now() + 400 : null }; TASKS.push(r); bookedChanged(); return r; };
export const dropTask = (k) => { const i = TASKS.findIndex((x) => x.k === k); if (i > -1) TASKS.splice(i, 1); bookedChanged(); };
export const stepOf = (x) => { if (!x || !x.t0 || !x.steps) return null; const n = Math.max(0, Math.floor((Date.now() - x.t0) / STEP_MS)); return n < x.steps.length ? x.steps[n] : null; };
