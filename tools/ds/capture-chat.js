// The chat's components used to be captured here as copies of the page (a meeting draft, an answer, Google Chat). Since Dec 14
// the system draws the real chat live from the product (chat.jsx CHAT_HOST), so there is nothing left to copy: this writes the
// empty list cards-to-system.py still reads. (Its walk had lost its captures and its closing braces, and stopped refresh.sh.)
const fs = require("fs");
const OUT2 = (process.env.DS_TMP || __dirname) + "/cap3.json";
fs.writeFileSync(OUT2, JSON.stringify({ items: [] }));
console.log("items 0 (the chat is drawn live from the product)");
