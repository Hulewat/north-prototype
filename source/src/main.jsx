// North starts here: the app (App.jsx) renders into #root. Kept apart so the design system can import App.jsx's parts
// (the metric tile) without starting the whole app.
import { createRoot } from "react-dom/client";
import { Root } from "./App.jsx";

createRoot(document.getElementById("root")).render(<Root />);
