// North starts here: the app (App.jsx) renders into #root. Kept apart so the design system can import App.jsx's parts
// (the metric tile) without starting the whole app.
import { createRoot } from "react-dom/client";
import { Root } from "./App.jsx";
import { smartType } from "./lib.js";

// ?h=1 turns on the hierarchy layer being tried (Seth, Dec 16: "ramp in linear use negative space in such a good way and
// hierarchy. im starting to think our designs system isn't setup for that"): words in graphite, detail in slate, navy only for
// what you can act on, a section title that outranks its rows, and space by structure. Settings first (shell.html ".hz")
if (/[?&]h=1\b/.test(location.search)) document.documentElement.classList.add("hz");
smartType();
createRoot(document.getElementById("root")).render(<Root />);
