// The motion settings (M) the app builds from its dials, built once from their defaults: for parts drawn on their own (the design
// system's components), so a heatmap or a tile moves exactly as it does in the product, from the same spec (motion-spec.js)
import { SPEC } from "./motion-spec.js";
import { bezier } from "./lib.js";
const isFolder = (v) => v && typeof v === "object" && !Array.isArray(v) && !v.type;
const build = (spec) => { const o = {}; for (const [k, [, v]] of Object.entries(spec)) o[k] = isFolder(v) ? build(v) : Array.isArray(v) ? v[0] : v; return o; };
export function defaultMotion() { const D = build(SPEC); const E = bezier(D.data.elementEase.ease); return { ...D, ctx: { E, spread: D.data.stagger, D } }; }
