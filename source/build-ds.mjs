// The design system's bundle: the product's own chart components (src/ds.jsx), and the app's stylesheet.
// Usage: node build-ds.mjs <design system project folder>
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "fs";
import { scopedAgentsCss } from "./scope-agents-css.mjs";

const dest = process.argv[2];
if (!dest) throw new Error("pass the design system project folder");
const names = ["Column", "StackedColumn", "Line", "HorizontalBars", "DailyTicks", "TickBar", "Ring", "Ruler", "Range", "Area", "Field", "EmailField", "PhoneField", "AmountField", "SelectField", "Heatmap", "MetricTile", "GoalTiles", "Deck", "FileTiles", "RoutineCard", "Card", "Sidebar", "TopBar", "Menu", "Sheet", "Toast", "ListRow", "TickRows", "Checkbox", "WorkList", "NeedsYou", "Calendar", "MonthSoFar", "TheirSide", "ChatHome", "Thread", "ConversationList", "Answer", "AnswerActions", "DraftCard", "GoogleChat", "ChatBar", "Button", "NorthRead", "SectionHeading", "Tooltip"];
const out = await build({
  entryPoints: ["src/ds.jsx"], bundle: true, minify: true, format: "iife", jsx: "automatic", write: false,
  define: { "process.env.NODE_ENV": '"production"' }, loader: { ".css": "text", ".svg": "text" }, target: "es2020",
});
const header = `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: "North", components: names.map((name) => ({ name })) })} */\n`;
const js = out.outputFiles[0].text;
if (/<\/script|<!--/i.test(js)) console.warn("bundle holds </script or <!--: escaping");
writeFileSync(`${dest}/components/bundle.js`, header + js.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--"));
// the app's stylesheet, as the product loads it
const agx = await scopedAgentsCss();
const embed = readFileSync("src/agents-embed.css", "utf8");
const shell = readFileSync("src/shell.html", "utf8");
const css = `@import url("https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&display=swap");\n` + shell.slice(shell.indexOf("<style>") + 7, shell.indexOf("</style>")) + "\n" + agx + "\n" + embed;
writeFileSync(`${dest}/components/bundle.css`, css);
console.log("bundle.js", (header.length + js.length) / 1e6, "MB · bundle.css", css.length / 1e6, "MB");
