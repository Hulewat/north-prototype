// ?heavy=1: the worst realistic content a big company writes, fed through the data (never by editing a component), so the check
// (tools/review/heavy.js) sees each place with it (Seth, Dec 16: "a lot of our examples are very short ... make sure this all
// works when there is a lot of text"). Realistic means what people really write: a deal named the way a brokerage names itself,
// a routine described in four sentences, a meeting title with its date and its purpose. Off by default.
export const HEAVY = (() => { try { return new URLSearchParams(location.search).has("heavy"); } catch { return false; } })();
// the short sample, or the long one when ?heavy is on
export const H = (short, long) => (HEAVY ? long : short);
