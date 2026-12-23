// the try cards' timings, from the one place they're set (motion-spec.js, tryIt)
import { SPEC } from "./motion-spec.js";
const T = SPEC.tryIt[1], v = (k) => T[k][1], ease = (k) => ({ duration: v(k).duration, ease: v(k).ease });
export const M = { count: v("count")[0], fade: v("fade")[0], out: v("out")[0], slide: ease("slide"), open: ease("open") };
