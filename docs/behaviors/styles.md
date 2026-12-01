# Styles (shell.html), by section

Each note: what it does, then where. Read the linked line for exact values.

## shell.html

- Layout (measured from Figma v7 · Fia / Hover agent · Coach, 1440 frame): 232px sidebar on the frame gradient; a glass card at x232 y13, 16px radius; content inset 33 left / 43 right. — [L9](../../source/src/shell.html#L9) `:root {`
- the sunk tray (Figma Action frame): a hairline, then four stacked inner shadows. Anything you act in, or that sits under what it belongs to, sits in it — [L11](../../source/src/shell.html#L11) `/* the face column holds everyone in a tight group: four faces at 60% overlap = 28 + 3 × 1`
- the face column holds everyone in a tight group: four faces at 60% overlap = 28 + 3 × 11.2 ≈ 62 (more tighten to fit) — [L12](../../source/src/shell.html#L12) `--face-col: 62px;`
- tray: 1.23:1 on paper (was #ededed, 1.14:1, and invisible on the page). A surface is one step from what it sits on — [L16](../../source/src/shell.html#L16) `--paper: #fefbf9; --well: #e6e4e1; /* tray: 1.23:1 on paper (was #ededed, 1.14:1, and invi`
- !important: an inline `background:` colour (how most marks set theirs) would otherwise wipe the noise — [L31](../../source/src/shell.html#L31) `.grain { background-image: var(--noise) !important; background-blend-mode: soft-light !imp`

### sidebar (rows x12 w212 h32, 2px apart; labels at x52)

- sidebar (rows x12 w212 h32, 2px apart; labels at x52) — [L36](../../source/src/shell.html#L36) `.side { min-height: 0; overflow-y: auto; scrollbar-width: none; display: flex; flex-direct`
- same space under the last row as every other section — [L49](../../source/src/shell.html#L49) `.nav-sec:first-child { padding-bottom: 3px; } /* same space under the last row as every ot`
- one row height across the whole sidebar, top group included — [L60](../../source/src/shell.html#L60) `.side nav .nav-row { height: 28px; } /* one row height across the whole sidebar, top group`
- every nav label shares the one grey; Ask North (the brand action) stays navy, the current page goes coral — [L62](../../source/src/shell.html#L62) `.nav-row { color: #5c5c5c; }`
- chat full screen covers the page: only Ask North reads as where you are, the page's row goes quiet (and comes back as the chat leaves) — [L71](../../source/src/shell.html#L71) `.nav-active, .nav-row .nav-label, .nav-row .nav-ico svg { transition: opacity .25s ease, c`

### glass card

- Figma v7: 59% white glass card; the top band (y −20 → 273) fades #fafafb → #ccdae1 at 50% — [L91](../../source/src/shell.html#L91) `background: rgba(255,255,255,.59); isolation: isolate; }`
- the card's 4px frost lives on a layer under its content, not on the card: a backdrop-filter on .main made everything in it invisible to glass laid on top (the voice pill, file veils), so those couldn't blur the page — [L94](../../source/src/shell.html#L94) `.main::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inh`
- Figma "Rectangle 3": #ccdae1 @50% at the top → #fafafb at the bottom, with a stacked inner shadow that seats it above the cards — [L114](../../source/src/shell.html#L114) `.content::before { content: ""; position: absolute; left: -40px; right: -100vw; top: 0; he`
- same column as the page ask bar (content pad 32 + 5), stops 24px short of the chips — [L130](../../source/src/shell.html#L130) `.dock { position: absolute; left: 37px; right: 468px; max-width: 837px; top: 13px; height:`
- docked, the bar is 34px: the voice button sits at the icons' weight, not over them — [L135](../../source/src/shell.html#L135) `.composer.is-docked .voice { width: 20px; height: 20px; margin-left: 4px; } /* docked, the`
- scale, not transform: the bars' own motion owns transform — [L136](../../source/src/shell.html#L136) `.composer.is-docked .voice .bars { scale: 0.6; } /* scale, not transform: the bars' own mo`
- the page's ask bar grows down as you write past its width: the field is a textarea that sizes to its text, the buttons hold the last line (8px under them, as when it's one line tall) — [L144](../../source/src/shell.html#L144) `.composer:not(.is-docked) { height: auto; min-height: 52px; align-items: flex-end; padding`

### cards: 1px well, paper surface, well-coloured footer

- cards: 1px well, paper surface, well-coloured footer — [L151](../../source/src/shell.html#L151) `.card { background: var(--well); border-radius: 8px; padding: 1px; display: flex; flex-dir`
- KPI rail: 4 cards, 16 apart; inside 12 / 15 label / 5 / 32 value / 5 / 14 bar / 12 — [L184](../../source/src/shell.html#L184) `.rail { display: grid; grid-template-rows: repeat(4, 1fr); gap: 16px; }`

### board: detail + list joined into one unit

- board: detail + list joined into one unit — [L199](../../source/src/shell.html#L199) `.board { margin-top: 56px; }`
- the campaign she built: Saved Charts' layout, its title carrying whose and since when, Remove set clear of the charts — [L203](../../source/src/shell.html#L203) `.cb { overflow: hidden; } .board.is-camp { padding-bottom: 8px; }`
- Remove sits clear of the charts: twice the Saved Charts gap — [L205](../../source/src/shell.html#L205) `.board.is-camp .board-body { margin-top: 24px; } /* Remove sits clear of the charts: twice`
- against a goal, not behind a pace: no red — [L206](../../source/src/shell.html#L206) `.board.is-camp .row-r small, .board.is-camp .card-foot .pace b { color: var(--navy); } .bo`
- behind pace is dark red; salmon stays the target — [L215](../../source/src/shell.html#L215) `.detail .pace { color: var(--alert); } /* behind pace is dark red; salmon stays the target`
- hover: the shared highlight that grows from the cursor (hover.js), not a flat fill — [L230](../../source/src/shell.html#L230) `.row-l, .row-r { display: flex; flex-direction: column; gap: 1px; }`
- behind pace reads dark red; salmon is only ever the target — [L237](../../source/src/shell.html#L237) `.row-r small { color: #b1042f; font-weight: 500; } /* behind pace reads dark red; salmon i`

### tooltip

- rhythm: eyebrow 16 · title 20 (+8) · rows 22 · section breaks 8 above and below the rule — [L242](../../source/src/shell.html#L242) `.tip-in { display: flex; flex-direction: column; gap: 0; } /* rhythm: eyebrow 16 · title 2`
- dividers run the full width of the tooltip — [L250](../../source/src/shell.html#L250) `.tip-r.is-sep { margin: 6px -14px 0; padding: 8px 14px 2px; border-top: 0.5px solid var(--`

### responsive: re-lay out, never just shrink

- DialKit spotlight: hovering a control outlines what it moves — [L284](../../source/src/shell.html#L284) `.dial-spot { outline: 1.5px dashed var(--coral) !important; outline-offset: 3px; border-ra`

### key metrics (2×2) + "you" column — 840 / 263 grid, 2 × 189 + 16 = 394 tall

- key metrics (2×2) + "you" column — 840 / 263 grid, 2 × 189 + 16 = 394 tall — [L294](../../source/src/shell.html#L294) `.top { position: relative; margin-top: 56px; display: grid; grid-template-columns: minmax(`

### opened key metric: fills the 1119 × 394 row

- opened key metric: fills the 1119 × 394 row — [L339](../../source/src/shell.html#L339) `.card.mopen { position: absolute; z-index: 6; padding: 0; display: block; background: none`

### one tile per metric (closed in its slot, open across the row)

- one tile per metric (closed in its slot, open across the row) — [L400](../../source/src/shell.html#L400) `.mtile { position: absolute; cursor: pointer; outline: none; }`
- hover cards for dots: sit right on the dot, with a little caret pointing at it — [L418](../../source/src/shell.html#L418) `.mo-seg-bar s { cursor: default; transition: transform .2s; }`
- description: tight to the label it explains, caret pointing down at it — [L428](../../source/src/shell.html#L428) `.mtile .mo-tip { left: 20px; bottom: calc(100% - 14px); width: auto; max-width: 340px; pad`

### Company health (Figma "Company Health · v8", 721:1043). Card y − 65 = scroll y.

- Company health (Figma "Company Health · v8", 721:1043). Card y − 65 = scroll y. — [L432](../../source/src/shell.html#L432) `.home-page { display: flex; flex-direction: column; }`
- docked copy: fills the top bar on Company health, on the same 32 / 43 content edges as the page — [L450](../../source/src/shell.html#L450) `.safe-note { padding: 24px; font-size: 13px; color: var(--ink); } .safe-note button { marg`
- one weight throughout; the next step is a quiet link with an arrow that steps forward on hover — [L458](../../source/src/shell.html#L458) `.ch-north-go { display: inline-flex; align-items: center; gap: 4px; color: var(--navy); fo`
- agenda ↔ heatmap: hovering one lights its match in the other — [L462](../../source/src/shell.html#L462) `.hm-cell, .hm-cat { transition: opacity .25s cubic-bezier(.22,1,.36,1), background .45s cu`
- the heatmap leads the page, in a thin-line container: title + key on top, a rule, then the lanes and their squares — [L467](../../source/src/shell.html#L467) `.ch-co .ch-hm { margin-top: 40px; border: 1px solid var(--line); border-radius: 12px; padd`
- ARR card v2: number on top, chart across the full width, the two stats in a row underneath — [L492](../../source/src/shell.html#L492) `.arrc-s2 { position: relative; flex: 1; border-radius: 8.2px; display: flex; flex-directio`

### North chat

- the same glass card as the page itself (.main): white at --glass-a, blurred, #e8e8e8 hairline — [L540](../../source/src/shell.html#L540) `background: rgba(255,255,255,var(--glass-a, .59)); -webkit-backdrop-filter: blur(var(--gla`
- opacity is the motion's alone: a CSS transition on it made every fade lag and smear — [L543](../../source/src/shell.html#L543) `.chat-shell { transition: background-color .35s, border-color .35s, box-shadow .35s; } /* `
- bar: just the field and suggestions over the blurred page — [L545](../../source/src/shell.html#L545) `.chat-shell.is-bar { background: transparent; border-color: transparent; box-shadow: none;`
- docked: a sibling of the page card, same edge, no lift — [L553](../../source/src/shell.html#L553) `.chat-shell.is-dock { box-shadow: none; }`
- docked: the sidebar folds to its rail and the page steps aside — [L562](../../source/src/shell.html#L562) `.app { transition: grid-template-columns .4s cubic-bezier(.32,.72,0,1); }`
- rail: one 1px icon per section (its items fly out on hover), no dividers, no open lists — [L576](../../source/src/shell.html#L576) `.rail-cat { display: none; position: relative; width: 40px; height: 36px; margin-top: 2px;`
- hover: a soft tint, the mark rises out of its arch (as in the sidebar), and the blues wash across the words — [L595](../../source/src/shell.html#L595) `.tip-ask:hover { background-color: rgba(74,134,178,.07); }`
- chart rules size every svg in the plot to 100% — [L601](../../source/src/shell.html#L601) `.tip-ask .north-logo { flex: none; width: 14px !important; height: 14px !important; } /* c`
- docked: the page steps aside rather than being covered — [L617](../../source/src/shell.html#L617) `.chat-head { flex: none; display: flex; align-items: center; gap: 9px; height: 52px; paddi`
- chart cards in chat (Figma: Fia charts · chat set) — [L718](../../source/src/shell.html#L718) `/* chat chart cards — Figma 733:325166 (card 556 · inset 20 · tray 80) */`
- chat chart cards — Figma 733:325166 (card 556 · inset 20 · tray 80) — [L719](../../source/src/shell.html#L719) `.cc { position: relative; container: cc / inline-size; border: 0.5px solid #d3d3d3; border`
- the tray sits under the chart: hairline, then four stacked inner shadows (Figma Action frame) — [L759](../../source/src/shell.html#L759) `.cc-tray { display: flex; align-items: center; justify-content: space-between; gap: 16px; `
- full screen: the card takes over the page's own card (.main), same edge and radius, no veil — [L781](../../source/src/shell.html#L781) `.cc-full { position: fixed; z-index: 59; overflow: hidden; background: #fefbf9; border: 1p`
- a table answer: the family table in the card; a row opens in the same card, with a way back — [L812](../../source/src/shell.html#L812) `.cc.is-table .cc-more.is-in { margin-top: 8px; }`
- the pop-out chat: resize from any edge or corner — [L829](../../source/src/shell.html#L829) `.chat-fr { position: absolute; z-index: 6; }`
- the chat riding the sidebar as it folds or opens: its left edge and width on the sidebar's own transition (.4s, same curve) — [L838](../../source/src/shell.html#L838) `.chat-shell.side-follow { left: var(--fl) !important; width: var(--fw) !important; transit`
- the crumbs' box spans the bar, over the docked ask field: only what's inside it takes clicks — [L842](../../source/src/shell.html#L842) `.topbar-crumbs { pointer-events: none; } .topbar-crumbs > * { pointer-events: auto; }`
- the build-in drives colour every frame; a CSS lag on top makes each square ease on its own — [L883](../../source/src/shell.html#L883) `.hm.is-building .hm-cell, .hm.is-building .hm-cat { transition: none; } /* the build-in dr`
- transposed: lanes across the top, their metrics down each column — [L886](../../source/src/shell.html#L886) `.hm.hm-t { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); grid-template-`
- hover a category: an arrow slides in after its name (it opens that lane's outcome metric) — [L899](../../source/src/shell.html#L899) `.hm-h-t { justify-content: flex-start; gap: 4px; align-items: center; }`
- while a square is still pale, its (possibly cream) type waits — [L919](../../source/src/shell.html#L919) `.hm-cell > * { opacity: var(--txt-o, 1); } /* while a square is still pale, its (possibly `
- accent heatmap: paper tile, a short status bar on the left edge, % behind in the status ink — [L922](../../source/src/shell.html#L922) `.hm-cell.is-accent::before { content: ""; position: absolute; left: 0; top: 14px; bottom: `
- taller, so the key gets noticed up by the title — [L930](../../source/src/shell.html#L930) `.hm-key-s i { display: block; width: 50px; height: 8px; border-radius: 2px; } /* taller, s`

### scoreboard tiles (home key-metric tile, closed shows the preview chart)

- scoreboard tiles (home key-metric tile, closed shows the preview chart) — [L955](../../source/src/shell.html#L955) `.sgrid-wrap { position: relative; margin-top: 9px; }`

### heatmap square opened: the home open card, grown out of the square

- heatmap square opened: the home open card, grown out of the square — [L959](../../source/src/shell.html#L959) `.hx { cursor: default; }`
- rest-of-lane rows: name, value and % each in their own column so the numbers line up — [L977](../../source/src/shell.html#L977) `.hx .mo-mv { display: grid; grid-template-columns: 7px minmax(0, 1fr) 62px 58px; column-ga`

### what to talk about: one card of rows; hover grows from the cursor, a row opens in place

- what to talk about: one card of rows; hover grows from the cursor, a row opens in place — [L989](../../source/src/shell.html#L989) `.talk { margin-top: 64px; }`

### metric page — one agenda item given the whole page

- metric page — one agenda item given the whole page — [L1032](../../source/src/shell.html#L1032) `.mp .ch-head.mp-head { margin-top: 40px; height: 196px; }`

### department page — same header, filters and parts as Company health

- department page — same header, filters and parts as Company health — [L1064](../../source/src/shell.html#L1064) `.dp-crumb { position: absolute; left: 11px; top: -36px; display: flex; gap: 8px; align-ite`

### the page beside a docked chat (or any narrow window): sized by the page's own width, not the screen's

- the page beside a docked chat (or any narrow window): sized by the page's own width, not the screen's — [L1107](../../source/src/shell.html#L1107) `@container pg (max-width: 1120px) {`
- heatmap: 7 lanes at ~120px each — smaller type, the % flag only on hover (the colour already says it) — [L1113](../../source/src/shell.html#L1113) `.hm-t .hm-head { padding: 10px 10px 0; }`
- Home: the "you" column keeps a readable width; the key metrics give way — [L1124](../../source/src/shell.html#L1124) `.top { grid-template-columns: minmax(0, 1fr) 248px; }`
- the sidebar's Ask North row is where chat lives when it's closed — [L1143](../../source/src/shell.html#L1143) `.chat-open .nav-row.is-ask { background: #fff; box-shadow: 0 1px 2px rgba(9,53,85,.06), 0 `
- North's mark (wordmark + Ask North). Hover on Ask North: the spokes push out one after another and come back; the chevron lifts — [L1146](../../source/src/shell.html#L1146) `.north-logo { display: block; overflow: visible; }`
- Ask North (half mark): on hover the spokes rise a step out of the arch, like the sun clearing the horizon — [L1149](../../source/src/shell.html#L1149) `.nl-sun { transition: transform .45s cubic-bezier(.34, 1.4, .64, 1); }`
- slow and wide: the colour rises through the word like light through glass, rests, and comes round again — never a streak. It lives on a copy of the label laid over the real one, so the real text never changes: on leave the copy just fades out (no snap of the text's own colour, so no blink) — [L1164](../../source/src/shell.html#L1164) `.nav-row.is-ask .nav-label { position: relative; }`
- starts the moment you hover: the colour is already at the word's edge, passes through it, then rests before the next pass — [L1171](../../source/src/shell.html#L1171) `@keyframes nm-text { 0% { background-position: 92% 0; } 45%, 100% { background-position: 8`
- ring hover: each wedge of the part grows outward from its inner edge, in a clockwise ripple; the key row shows share · owner; the rest steps back — [L1177](../../source/src/shell.html#L1177) `.cc-ring-part { transition: opacity .2s; cursor: pointer; }`
- a chat chart outside its card: in a pinned Home tile (open) and as that tile's preview (closed) — [L1187](../../source/src/shell.html#L1187) `.cc-embed { position: relative; width: 100%; }`

### chat card pass: dots only behind the graph, the breakdown is plain; every divider runs edge to edge; the small rows line up

- chat card pass: dots only behind the graph, the breakdown is plain; every divider runs edge to edge; the small rows line up — [L1206](../../source/src/shell.html#L1206) `.cc { --pad: 20px; }`
- Home's ask field is the chat's front door; while the chat is open it folds away (and its scrolled, docked copy hides) — [L1256](../../source/src/shell.html#L1256) `.home-ask { display: grid; grid-template-rows: 1fr; transition: grid-template-rows .45s cu`
- keep the composer's top margin inside its slot (it sat in a flex column before the fold wrapper) — [L1258](../../source/src/shell.html#L1258) `.home-ask .ask-slot { display: flow-root; } /* keep the composer's top margin inside its s`
- the Home's ask gives way only to the bare field it turns into; with a conversation up (popped out, docked, full) the page underneath stays whole: greeting and ask in place — [L1261](../../source/src/shell.html#L1261) `/* In progress takes the header: the ask bar folds away the same way it does for the chat `
- In progress takes the header: the ask bar folds away the same way it does for the chat — [L1262](../../source/src/shell.html#L1262) `.home-page.is-ip .home-ask { grid-template-rows: 0fr; opacity: 0; filter: blur(4px); point`
- the close sits on the buttons' edge (1089 at 1440): 876 is the list column, less its 52 — [L1263](../../source/src/shell.html#L1263) `.hello-ip { display: flex; align-items: center; justify-content: space-between; max-width:`
- the title lands first; the list follows it in, row by row — [L1267](../../source/src/shell.html#L1267) `.home-page.is-ip .nd-stg.is-in .pl-g h5, .home-page.is-ip .nd-stg.is-in .pl-r { animation-`
- asking from Home (K, the bare field): the greeting and the In progress ticker fold away with the ask, so only what needs you stays under the field; they come back when it closes. Folded by their real height (a grid row going 1fr to 0fr), so the move starts the moment the field opens: no max-height dead time — [L1272](../../source/src/shell.html#L1272) `.fold { display: grid; grid-template-rows: 1fr; transition: grid-template-rows .45s cubic-`
- page to page: the band goes with the page. Out with the old page; its new height is set while it can't be seen; in with the new page, over the same .24s as the page's own fade — [L1281](../../source/src/shell.html#L1281) `.content::before { opacity: var(--band-o, 1); }`
- ticks: thin, fixed-pitch, spread edge to edge (count comes from the width). Hover grows a stretch up from the baseline. — [L1287](../../source/src/shell.html#L1287) `.cc-ticks { display: flex !important; justify-content: space-between; align-items: flex-en`
- the 14 small ticks in a row grow with it — [L1298](../../source/src/shell.html#L1298) `.cc-mini { gap: 4px !important; height: 16px; align-items: flex-end; }`
- pinned answer on Home: rows stay one line so a docked chat never pushes the tile's button out — [L1307](../../source/src/shell.html#L1307) `.cc-embed .cc-trow > span:first-child { white-space: nowrap; overflow: hidden; text-overfl`
- the docked-width rule gives tile charts a 260px floor; a pinned answer's tile is a fixed height, so drop it there — [L1310](../../source/src/shell.html#L1310) `.mt-inner .mo-chart { min-height: 0 !important; }`
- the rows under the big chart: 14 medium everywhere (chat, full screen, Home tile) — [L1314](../../source/src/shell.html#L1314) `.cc-trow, .cc-full.is-big .cc-trow { font-size: 14px !important; }`
- ticks = the board's tick chart (723 frame, scales with the card). Hover spreads out from the tick under the cursor. — [L1317](../../source/src/shell.html#L1317) `.cc-ticks { display: block !important; height: auto !important; }`
- row ticks keep the same tick-to-gap ratio as the board (9 : 4.2) — [L1329](../../source/src/shell.html#L1329) `.cc-mini { gap: 3px !important; } .cc-mini i { width: 6px !important; border-radius: 1px !`
- one card, two layouts: inside the flying frame the card eases between its thread size and its page size (type, padding, chart height, ring width, row columns) while the frame moves, so it is one chart changing shape — [L1333](../../source/src/shell.html#L1333) `@property --pad { syntax: "<length>"; inherits: true; initial-value: 20px; }`
- at thread size the frame wears the card's own edge (0.5 #d3d3d3, no lift), so the hand-off to the thread card is invisible — [L1340](../../source/src/shell.html#L1340) `.cc-full { transition: border-color var(--morph-d, .5s), box-shadow var(--morph-d, .5s); }`
- in flight the card is not a size container, so its layout can't flip from narrow to regular halfway (that restarted every transition mid-move). The flight takes the chat card's layout as its fixed end: narrow if the chat card is narrow. — [L1344](../../source/src/shell.html#L1344) `.cc-full .cc { container-type: normal; }`
- full-screen chat: fills the page card's frame, one centred reading column, nothing blurred behind it — [L1368](../../source/src/shell.html#L1368) `.app { transition: grid-template-columns var(--shift-d, .55s) var(--shift-e, cubic-bezier(`
- rich cards in full-screen chat: the numbers and rows behind the chart sit inline — [L1375](../../source/src/shell.html#L1375) `.cc-more .cc-stats > div { min-width: 0; }`
- full-screen chat: the card loses its box and sits in the conversation like the text does. Chart on the left, what's behind it on the right (breakdown rows, then the four numbers 2 × 2), the action underneath — one screen, no scrolling inside an answer. The deal table stays in the card's own full screen. — [L1382](../../source/src/shell.html#L1382) `.cc.is-flat { --pad: 0px; border: 0; border-radius: 0; background: transparent; overflow: `
- the action: a plain line under the answer, not a tray — [L1406](../../source/src/shell.html#L1406) `.cc.is-flat .cc-tray { min-height: 0; margin-top: 18px; padding: 14px 0 0; background: non`
- a chart answer breaks out of the reading column (text stays ~760 wide, the chart gets ~1060) — [L1410](../../source/src/shell.html#L1410) `.chat-shell.is-full { container: shell / inline-size; }`
- calmer: one hero (number + chart) and one supporting element (the breakdown). The four numbers and the table stay in the card's own full screen — progressive disclosure, not everything at once. — [L1417](../../source/src/shell.html#L1417) `.cc.is-flat .cc-more { display: none; }`

### chat formatting from Figma 752:334990 (Chat · docked column)

- chat formatting from Figma 752:334990 (Chat · docked column) — [L1429](../../source/src/shell.html#L1429) `.chat-head { gap: 9px; padding: 0 10px 0 18px; }`
- thread: 20 / 22 inset, 28 between items — [L1434](../../source/src/shell.html#L1434) `.chat-shell.is-dock .chat-list, .chat-shell.is-float .chat-list { padding: 20px 22px 12px;`
- topic header: hairline above, 12 semibold, the topic you're in is coral — [L1437](../../source/src/shell.html#L1437) `.ch-topic { margin: 0 0 -8px; }`
- North's answer: no orb, full width, #3d3d3d 14.5 medium — [L1444](../../source/src/shell.html#L1444) `.ch-text { color: #3d3d3d; font-weight: 500; }`
- composer: 8 / 12 / 12 around a square-cornered 52 field; + · mic · voice on the right — [L1449](../../source/src/shell.html#L1449) `.chat-shell.is-dock .chat-compose, .chat-shell.is-float .chat-compose, .chat-compose { pad`
- context rides on top of the field as a tab (attached, full width) — [L1459](../../source/src/shell.html#L1459) `.chat-ctx { margin: 0; padding: 6px 6px 6px 12px; border: 0.5px solid #d3d3d3; border-bott`
- topics rail: 4px squares, 4 apart; the one you're in is a 10 × 4 navy dash — [L1466](../../source/src/shell.html#L1466) `.ch-index-lines { gap: 4px; padding: 10px 0 10px 5px; }`
- resize handle shows (3 × 40 at the right edge) — [L1471](../../source/src/shell.html#L1471) `.chat-resize::after { opacity: 1; }`
- ring card to Figma 752:335011: ring 267 across (svg column 296 incl. its grow room), legend at x 322, right under the subtitle — [L1473](../../source/src/shell.html#L1473) `.cc:not(.is-flat) .cc-ring:not(.is-mini) { grid-template-columns: minmax(0, 296px) minmax(`
- full screen is solid white, so the white bubble needs a ground of its own there — [L1478](../../source/src/shell.html#L1478) `.chat-shell .ch-bubble, .chat-shell.is-full .ch-bubble { background: rgba(9,53,85,.05); } `
- your words sit in the same soft bubble in every mode — [L1478](../../source/src/shell.html#L1478) `.chat-shell .ch-bubble, .chat-shell.is-full .ch-bubble { background: rgba(9,53,85,.05); } `
- a full view open (a chart, or a job beside the chat): the prototype's demo button steps out of its corner — [L1480](../../source/src/shell.html#L1480) `.view-full .demo-land { opacity: 0; pointer-events: none; }`
- no highlight stroke on the chat field when it's active: it keeps its #d3d3d3 edge — [L1482](../../source/src/shell.html#L1482) `.chat-input:focus-within, .chat-shell.is-voice .chat-input { border-color: #d3d3d3 !import`
- full-screen chat, collapsed answer: in the text column (same left edge as the reply), no box, stacked: title → number + chart → breakdown → the action, tight under it. Expand (⤢) opens the full card with the numbers and the table; it grows out of this card and shrinks back into it. — [L1486](../../source/src/shell.html#L1486) `.chat-shell.is-full .cc.is-flat { width: auto; margin-left: 0; }`
- the full card leaving a flat answer starts with no edge of its own and gains its surface as it grows — [L1501](../../source/src/shell.html#L1501) `.cc-full.is-flatsrc:not(.is-big) { border-color: transparent; background-color: rgba(254,2`
- navy buttons: on hover they lift a touch, go a shade brighter, and a soft light sits where the cursor is (it follows it) — [L1504](../../source/src/shell.html#L1504) `:is(.btn-pri, .cc-btn, .voice, .rt-b.is-pri, .ar-go) { position: relative; isolation: isol`
- loading: the card's own frame, empty, while the data comes in; a light sweeps across the chart area — [L1511](../../source/src/shell.html#L1511) `.cc.is-loading .cc-big > span:first-child { color: transparent; border-radius: 8px; }`
- buttons: no lift, no shadow — just a shade brighter and the light under the cursor — [L1530](../../source/src/shell.html#L1530) `:is(.btn-pri, .cc-btn, .voice, .rt-b.is-pri, .ar-go):hover, :is(.btn-pri, .cc-btn, .voice,`

### loading = a shimmer in the chart's own colours (coral → purple → teal) running over the empty shapes

- loading = a shimmer in the chart's own colours (coral → purple → teal) running over the empty shapes — [L1532](../../source/src/shell.html#L1532) `@keyframes cc-shim { from { background-position: 100% 0; } to { background-position: 0% 0;`
- the empty chart takes the same shimmer: shapes go a soft grey, and a colour band (blend: color) tints them as it passes — [L1540](../../source/src/shell.html#L1540) `.cc.is-loading .cc-ghost, .cc.is-loading .cc-tk, .cc.is-loading .cc-wedge { fill: #e3dfdb `
- status line at the top of a working answer: North + what it's doing (shimmering) + the step — [L1545](../../source/src/shell.html#L1545) `.nr-status { display: flex; align-items: baseline; gap: 8px; overflow: hidden; font-size: `
- open card: title + star + collapse stay pinned while the card scrolls; once scrolled they tighten and a full-width rule appears — [L1551](../../source/src/shell.html#L1551) `.cc-full .cc-head { margin: 0; transition: margin var(--morph-d, .45s) var(--morph-e, ease`
- while the card is moving, no scrollbar can appear and nudge the layout — [L1557](../../source/src/shell.html#L1557) `.cc-full.is-moving .cc-body { overflow: hidden !important; }`
- open / close: only the title, number and chart reshape. Everything below the chart (and the ring's key) never scales — it fades out, snaps to its new size unseen, and fades back in top → bottom as the card arrives. — [L1561](../../source/src/shell.html#L1561) `.cc-full.is-moving :is(.cc-break, .cc-more, .cc-tray, .cc-legend, .cc-break *, .cc-legend `
- the rows themselves step in top → bottom too — [L1567](../../source/src/shell.html#L1567) `.cc-full.is-big:not(.is-closing) .cc-break :is(.cc-h5, .cc-trow), .cc-full.is-big:not(.is-`
- back in the thread: the same parts fade in top → bottom on the card it landed on — [L1572](../../source/src/shell.html#L1572) `.is-return :is(.cc-break .cc-h5, .cc-trow, .cc-tray, .cc-legend li) { animation: cc-fadein`
- the instant a scrolled card resets to the top before collapsing: nothing animates, it just takes its resting layout — [L1577](../../source/src/shell.html#L1577) `.cc-full[data-reset] *, .cc-full[data-reset] { transition: none !important; }`

### the product's own charts inside a chat card

- the product's own charts inside a chat card — [L1579](../../source/src/shell.html#L1579) `.cc-viz { margin-top: 14px; }`
- drawn for a 723-wide board; at chat width the small labels would land ~4px. In a narrow card they're set to ~20 units (≈9px) — [L1583](../../source/src/shell.html#L1583) `@container cc (max-width: 470px) {`
- Home, closed tiles: one navy set. A pinned chat chart's preview goes to the same quiet grey as the other tiles' previews — [L1591](../../source/src/shell.html#L1591) `.mtile:not(.is-open) .cc-embed.is-mini { filter: grayscale(1) contrast(.55) brightness(1.3`
- point at a chart: a glass edge, not a box. Frosted band straddles the chart's edge; a sheen in the chart palette (coral → purple → teal) laps it slowly; a glint leans toward the cursor. All of it is masked to the band. — [L1595](../../source/src/shell.html#L1595) `@property --ar-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }`
- the target, switched on: filled glass in the chart palette. A slow coral → purple → teal sheen turns under a navy wash, a frosted highlight sits on top, a thin light rim holds the edge — the same material as the edge it puts on a chart. — [L1613](../../source/src/shell.html#L1613) `.chat-tool.chat-aim { outline: none; }`
- glass: a bright lip across the top and a soft specular bloom, so it reads as a lens, not a flat disc — [L1619](../../source/src/shell.html#L1619) `.chat-tool.chat-aim.is-on::before { content: ""; position: absolute; inset: 0; z-index: -1`
- the field grows with long questions: buttons stay on the bottom line, like Claude's composer — [L1628](../../source/src/shell.html#L1628) `.chat-input { height: auto !important; min-height: 52px; align-items: flex-end; padding-to`

### Continue in Google Chat: the handoff from North to where people talk

- Continue in Google Chat: the handoff from North to where people talk — [L1637](../../source/src/shell.html#L1637) `.ch-acts { flex-wrap: wrap; row-gap: 2px; }`
- after it's sent: one link back, and how it landed — [L1682](../../source/src/shell.html#L1682) `.gc-sent { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radiu`
- Google Chat handoff, v2: one To field (people and/or a #space), tags in a space, a draft you can talk to — [L1715](../../source/src/shell.html#L1715) `.ch-act:focus-visible { outline: none; background: rgba(9,53,85,.06); color: var(--navy); `
- the Google Chat side, over the page — [L1749](../../source/src/shell.html#L1749) `.gc-modal { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; pa`
- the Google Chat card is a link: a snapshot of the chart, where it lives, and the click opens it in North — [L1763](../../source/src/shell.html#L1763) `.gc-unfurl { display: block; width: min(420px, 100%); margin-top: 8px; padding: 0; text-al`
- answer actions: icons on one line; hover (or keyboard focus, or while it's open) slides the label out of the icon — [L1777](../../source/src/shell.html#L1777) `.ch-acts { flex-wrap: nowrap; gap: 2px; align-items: center; }`
- a question about a chart: the reference sits inside the bubble, one quiet line, no quote bar — [L1784](../../source/src/shell.html#L1784) `.ch-user > .ch-quote { display: none; }`
- handoff v3: centred title, one @ for everyone tagged, the list opens under what you're typing, any space in one click — [L1792](../../source/src/shell.html#L1792) `.gc-sheet { position: relative; }`
- section summary: on a section header, quiet until you hover the section — [L1811](../../source/src/shell.html#L1811) `.ch-topic-gc { margin-left: auto; align-self: center; display: inline-flex; align-items: c`
- handoff as one block: rows stacked like quadrants of a card, full-width rules between them, no floating boxes, no shadows — [L1820](../../source/src/shell.html#L1820) `.gc-sheet { padding: 0; gap: 0; border: 0.5px solid #d3d3d3; border-radius: 8px; backgroun`
- handoff as a tile (same anatomy as the metric tiles): the message on the paper panel, a footer strip in the well under it — [L1847](../../source/src/shell.html#L1847) `.gc-tile { position: relative; background: var(--well); border-radius: 9px; padding: 1px; `
- breathing room: the thread rests above the field instead of sitting on it (like Claude) — [L1886](../../source/src/shell.html#L1886) `.chat-list { padding-bottom: var(--tail, 120px) !important; }`
- a reserved answer never squeezes; its full height counts, so the space under it is real — [L1887](../../source/src/shell.html#L1887) `.chat-list > * { flex-shrink: 0; } /* a reserved answer never squeezes; its full height co`
- a recap reads like a short written note: a title, then paragraphs with room between them — [L1890](../../source/src/shell.html#L1890) `.gc-sumh { display: flex; align-items: baseline; gap: 12px; margin-top: 2px; }`
- Home's target while you're pointing: the same glass as the chat's — [L1896](../../source/src/shell.html#L1896) `.chat-picking .ask-aim { position: relative; isolation: isolate; overflow: hidden; border-`
- crosshair on the glass: ring and ticks go white — [L1906](../../source/src/shell.html#L1906) `.chat-tool.chat-aim.is-on svg circle, .chat-tool.chat-aim.is-on svg path, .chat-picking .a`
- the target's glass grows on (and shrinks off) instead of popping: the glass and its highlight live on two layers behind the icon that scale up from the middle with a little give; the icon crossfades navy ⇄ white — [L1911](../../source/src/shell.html#L1911) `.chat-tool.chat-aim, .ask-aim { position: relative; isolation: isolate; overflow: visible;`
- shrinking off is quicker and has no give — [L1923](../../source/src/shell.html#L1923) `.chat-tool.chat-aim:not(.is-on)::after, .chat-tool.chat-aim:not(.is-on)::before, :root:not`
- link preview in Google Chat: no underline, no lift — the chart eases up a touch inside its frame — [L1929](../../source/src/shell.html#L1929) `.gc-unfurl:hover { border-color: #e2e4e6; box-shadow: none; }`
- once it's sent for good the tile goes quiet: the paper panel dissolves into one cool, flat surface — [L1947](../../source/src/shell.html#L1947) `.gc-tile { transition: background-color .45s ease; }`
- agents: a small coloured mark, the name and lane, a short take and where it looked — [L1954](../../source/src/shell.html#L1954) `.ag-msg { display: flex; gap: 10px; align-items: flex-start; align-self: stretch; }`
- agents as orbs (drawn in SVG in agents.jsx); the wrapper only breathes while they think — [L1978](../../source/src/shell.html#L1978) `.aorb { position: relative; display: inline-block; flex: none; line-height: 0; border-radi`
- the crew: just their heads, alive. Each sways from the neck on its own rhythm (Fia slowest, Calvin quickest); working, it picks up — [L1984](../../source/src/shell.html#L1984) `.aorb-face { overflow: visible; border-radius: 0; }`
- whole characters (the Agents page): standing, they shift their weight from the feet now and then; working, a little more — [L1992](../../source/src/shell.html#L1992) `.aorb-body { overflow: visible; border-radius: 0; }`
- the walkway the crew stands on: a raised plank in the board's own line language (paper top, a shade on the front, hairline seams) — [L1999](../../source/src/shell.html#L1999) `.bd-deck .dk-top { fill: rgba(255,255,255,.66); stroke: rgba(9,53,85,.18); stroke-width: .`
- each one on it: working, planted at its station with its glow up and a busy bubble; idle, strolling the walkway — [L2004](../../source/src/shell.html#L2004) `.bd-walk { position: relative; display: inline-flex; align-items: flex-end; }`
- a real contact shadow at the feet: it travels with them, and tightens on each step — [L2008](../../source/src/shell.html#L2008) `.bd-shadow { position: absolute; left: 50%; bottom: -3px; width: 78%; height: 9px; transla`
- the puppet (puppet.jsx): feet on the box's bottom edge, everything moved by the rig — no CSS motion on the figure — [L2019](../../source/src/shell.html#L2019) `.pp { position: relative; display: block; flex: none; }`
- each one's words arrive in the colour of its chest glow — [L2043](../../source/src/shell.html#L2043) `.ag-orin { --ag-hi: #3d5bd9; } .ag-riley { --ag-hi: #1f9e5a; } .ag-calvin { --ag-hi: #b423`
- each word arrives in the agent's colour, then settles into the body ink — [L2047](../../source/src/shell.html#L2047) `@keyframes ag-word { 0% { opacity: 0; filter: blur(4px); transform: translateY(3px); color`
- an agent's take can come along to Google Chat — [L2062](../../source/src/shell.html#L2062) `.ag-acts { display: flex; margin-top: 6px; animation: ag-fade .5s cubic-bezier(.16, 1, .3,`
- footer controls read as buttons: a soft raised surface at rest, firmer on hover; flat once it's sent — [L2077](../../source/src/shell.html#L2077) `.gc-dest:not(:disabled), .gc-who:not(:disabled) { background: rgba(255,255,255,.6); box-sh`

### first run: the product teaches itself. The light that means "selected" is the light that means "try this".

- first run: the product teaches itself. The light that means "selected" is the light that means "try this". — [L2085](../../source/src/shell.html#L2085) `/* ⌥ hint: the hovered chart gets the glass edge at half strength; holding ⌥ brings the sa`
- ⌥ hint: the hovered chart gets the glass edge at half strength; holding ⌥ brings the same ring to full — [L2086](../../source/src/shell.html#L2086) `.chat-aim-ring > i { transition: opacity .35s cubic-bezier(.16,1,.3,1); }`
- the label sits where the pointing label will be (the cursor), so holding ⌥ swaps the words in place — [L2092](../../source/src/shell.html#L2092) `.chat-aim-label.is-nudge { transform: none; margin: 16px 0 0 16px; transform-origin: 0 0; `
- a keycap that presses itself, slowly: shows the move instead of describing it — [L2095](../../source/src/shell.html#L2095) `.ob-key { grid-row: span 2; align-self: center; display: inline-grid; place-items: center;`
- the button way, first run: the bar points at the shortcut — [L2103](../../source/src/shell.html#L2103) `.chat-pickbar .ob-next { display: inline-flex; align-items: center; gap: 5px; margin-left:`
- Watch, offered once after the first answer: the label is out and the same glass edge runs round it — [L2105](../../source/src/shell.html#L2105) `/* no ring: the button the note points at just fills, softly breathing, like a hover that `
- no ring: the button the note points at just fills, softly breathing, like a hover that waits for you — [L2106](../../source/src/shell.html#L2106) `.ch-act.is-hint { position: relative; color: var(--navy); background: rgba(9,53,85,.07); a`

### docked (narrow) cards: everything fits the column, buttons and labels stay on one line

- docked (narrow) cards: everything fits the column, buttons and labels stay on one line — [L2112](../../source/src/shell.html#L2112) `@container cc (max-width: 470px) {`
- agent suggestion: the line can wrap, the button never does — [L2123](../../source/src/shell.html#L2123) `.ag-sug-t { min-width: 0; flex: 1; text-wrap: pretty; }`
- a pinned answer's ring on a Home tile: just the ring, on the right, beside the number — [L2126](../../source/src/shell.html#L2126) `/* bleeds off the tile's lower-right corner: it's texture for the number, not data to read`
- bleeds off the tile's lower-right corner: it's texture for the number, not data to read, so the card's own edge crops it — [L2127](../../source/src/shell.html#L2127) `.mt-mini .cc-ring.is-mini { display: block; position: absolute; width: 84%; right: calc(-1`
- turns the biggest share (Outbound) into the arc that shows — [L2130](../../source/src/shell.html#L2130) `.mt-mini .cc-ring.is-mini svg { transform: rotate(-60deg); } /* turns the biggest share (O`
- Watch, first run: just the icon in its glass edge; a small note above says what it does. Dismiss it (or use Watch) and it's a plain icon again — [L2134](../../source/src/shell.html#L2134) `.ob-tip { position: absolute; right: -4px; bottom: calc(100% + 8px); z-index: 5; display: `
- the note can sit over any action: anchored by its left edge, caret under the icon it's about — [L2142](../../source/src/shell.html#L2142) `.ob-tip.is-left { right: auto; transform-origin: var(--cx, 20px) 100%; }`

### Watching: the bell in the chat's header, with what's on; the list opens under it

- Watching: the bell in the chat's header, with what's on; the list opens under it — [L2146](../../source/src/shell.html#L2146) `.wl-wrap { position: relative; display: flex; }`
- topics note: beside the rail, caret pointing at it; the rail gets the same glass edge — [L2170](../../source/src/shell.html#L2170) `.ob-tip.is-side { left: 22px; right: auto; bottom: auto; top: 50%; translate: 0 -50%; max-`
- the list hangs from the header's right edge, so it always sits inside the chat — [L2193](../../source/src/shell.html#L2193) `.chat-head { position: relative; }`
- Watching opens on hover; the row opens all the way, so no hover box behind it — [L2198](../../source/src/shell.html#L2198) `.wl-main:hover, .wl li.is-open .wl-main { background: none; }`
- Home: what changed — in the header, under the ask (where the shortcuts sit when there's no news). One quiet line each. Hover: the line lifts in place and its actions appear on it — Open in chat, ×. No popover. — [L2216](../../source/src/shell.html#L2216) `.brief { margin-top: 12px; max-width: 837px; }`
- the header band holds the greeting, the ask and what sits under it, whole — [L2232](../../source/src/shell.html#L2232) `.content:has(.home-ask):not(.ch-page)::before { height: var(--band-h, 232px); }`
- a ticks bar that runs to a target: the target is named at the bar's end; the empty ticks are the gap — [L2238](../../source/src/shell.html#L2238) `.cc-goalwrap { position: relative; padding-top: 18px; }`

### tuning layer (tune.jsx): dials hidden unless switched on with D; panel stops above the timeline; tune-an-element

- tuning layer (tune.jsx): dials hidden unless switched on with D; panel stops above the timeline; tune-an-element — [L2252](../../source/src/shell.html#L2252) `.dials-off .dialkit-root { display: none !important; }`
- sits above the timeline, never over its play controls — [L2253](../../source/src/shell.html#L2253) `.dialkit-panel { bottom: 80px !important; } /* sits above the timeline, never over its pla`
- Home's band: the agents' work as a living texture behind the greeting and the ask — [L2269](../../source/src/shell.html#L2269) `.content:has(.home-ask):not(.ch-page) { padding-top: 132px; }`
- on Home the bar floats over the band, so the band (and its texture) runs to the top edge; it gains its ground once you scroll — [L2271](../../source/src/shell.html#L2271) `.topbar.is-home { position: absolute; left: 0; right: 0; top: 0; z-index: 6; }`
- the same shimmer as Ask North in the sidebar, always on here so it reads as the way in — [L2295](../../source/src/shell.html#L2295) `.hw-ask-t { position: relative; }`
- an agent's answer about its work: the jobs it names, each opening on the Agents page — [L2304](../../source/src/shell.html#L2304) `.ag-jobs { display: flex; flex-direction: column; margin: 8px -8px 0; animation: agIn .4s `
- chats: one per subject. Full screen gets a column inside the chat window; docked, they live on the edge — [L2313](../../source/src/shell.html#L2313) `.chat-shell.has-chats .chat-list, .chat-shell.has-chats .chat-compose { margin-left: 264px`
- starts at the header's line (52px), so its divider meets it; contents stay where they were — [L2315](../../source/src/shell.html#L2315) `.chs-col { position: absolute; z-index: 6; left: 0; top: 52px; bottom: 0; width: 264px; di`
- chats grouped by who you were talking to; each row is just the subject — [L2337](../../source/src/shell.html#L2337) `.chs-l { flex: 1; min-height: 0; overflow-y: auto; margin-top: 8px; display: flex; flex-di`
- a new chat: the field sits in the middle of the window, the ways in underneath it — [L2346](../../source/src/shell.html#L2346) `.chat-shell.is-newchat .chat-list { flex: 1 1 0; justify-content: flex-end; padding-bottom`
- with the chats column, the thread and the field keep their full width in the space that's left — [L2360](../../source/src/shell.html#L2360) `.chat-shell.has-chats .chat-list { padding-left: max(28px, calc((100cqw - 264px - var(--co`
- a new chat: under the field, what's moving right now as quiet lines (no pills); each line changes as things move — [L2364](../../source/src/shell.html#L2364) `.chat-moving { display: flex; flex-direction: column; margin-top: 22px; }`
- chat rows hover like the sidebar: a soft pill grows out of where the cursor came in; the open chat sits filled — [L2377](../../source/src/shell.html#L2377) `.chs-col li, .chs-panel li { position: relative; }`
- one sentence per line: same size, same weight; the glyph says what kind of thing it is — [L2388](../../source/src/shell.html#L2388) `.cm-r { border-radius: 8px; padding: 0 10px !important; margin: 0 -10px; }`
- one dark gray for the words and the glyphs; only what needs you takes colour — [L2391](../../source/src/shell.html#L2391) `.cm-t b, .cm-l { color: #4a4a4a !important; }`
- a decision, answered in the thread: fills only, no outlines — [L2396](../../source/src/shell.html#L2396) `.ag-job { width: 100%; }`
- an agent's update: one quiet line under its name, no tools — [L2403](../../source/src/shell.html#L2403) `.ag-msg:has(.ag-who small) .ag-text { margin-top: 8px; }`
- deliveries: finished work handed back in the thread — [L2405](../../source/src/shell.html#L2405) `.ag-dls { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; animation: a`
- a delivery's foot: who it's for (and the note it was reworked with), then Open and Share — [L2418](../../source/src/shell.html#L2418) `.ag-dl-f { display: flex; align-items: center; gap: 12px; margin: 2px 0 -4px 20px; }`
- agent rows: the sidebar's hover; open in place — [L2425](../../source/src/shell.html#L2425) `.ag-job { position: relative; }`
- an agent's tools stay out of the way until you're on its answer (or using one) — [L2440](../../source/src/shell.html#L2440) `/* they come in at once and leave late, so overshooting the row by a few px (or a label pu`
- they come in at once and leave late, so overshooting the row by a few px (or a label pushing a button out from under the cursor) never blinks them away; the row also carries a little hover margin under itself — [L2442](../../source/src/shell.html#L2442) `.ag-msg .ag-actsrow { position: relative; opacity: 0; transition: opacity .25s ease .6s; a`
- the page card sits evenly in the window: the bottom gap only opens for the dials' timeline. The ask fields keep their height on screen (they ride up by the space the card gained), so nothing ends up hugging the bottom edge — [L2448](../../source/src/shell.html#L2448) `:root { --app-b: 72px; --lift: 0px; }`
- the chat's menus grow out of their button too — [L2454](../../source/src/shell.html#L2454) `@keyframes menuTL { from { clip-path: inset(0 calc(100% - 40px) calc(100% - 28px) 0 round `
- the orb is a lit sphere: a soft contact shadow under it keeps its pale top from melting into a white page — [L2462](../../source/src/shell.html#L2462) `.aorb-gl canvas { filter: drop-shadow(0 1px 1.5px rgba(40,30,90,.16)) drop-shadow(0 0 .5px`
- the orbs never pulse or grow: only the colour moves across them — [L2464](../../source/src/shell.html#L2464) `.aorb-gl, .aorb-gl.is-live { animation: none !important; transform: none !important; }`
- the shared hover (hover.js): a pill that grows sideways out of the pointer, like the sidebar's — [L2468](../../source/src/shell.html#L2468) `.hv-host { position: relative; }`
- React can rewrite a row's class mid-hover and drop hv-host: the fill still has a box to sit in — [L2469](../../source/src/shell.html#L2469) `:where(:has(> .hv-fill)) { position: relative; } :where(:has(> .hv-fill)) > :not(.hv-fill)`
- Files' filters pick, they don't act: the choice is paper on a gray track (as in the routine card), so the page keeps navy for actions — [L2476](../../source/src/shell.html#L2476) `.fl-ctl .seg, .fl-ctl .fl-views { border: 0; background: var(--sec); }`
- Home, two levels. What needs you is one card built like the chart cards: the tray is the frame (1.09px rim), the rows sit on paper inside, a footer line on the tray. In progress sits under it on the page: quieter, no card, no buttons — [L2481](../../source/src/shell.html#L2481) `.fd-nc { margin-top: 4px; padding: 1.09px 1.09px 0; border-radius: 10px; background: var(-`
- an item opened from the card keeps the card's rim — [L2487](../../source/src/shell.html#L2487) `.fd-grow .mt-clip { box-shadow: inset 0 0 0 1.09px var(--well); } /* an item opened from t`
- the card's rim + inner padding, so faces and titles line up with the rows above — [L2488](../../source/src/shell.html#L2488) `.fd-mv { margin-top: 36px; padding: 0 15.1px; } /* the card's rim + inner padding, so face`
- the work moving, in North's tick mark (as on the charts and the Agents floor): 20 fine ticks, lit to how far it's got — [L2499](../../source/src/shell.html#L2499) `.fd-mk { display: inline-flex; align-self: center; align-items: center; gap: 2.5px; height`
- a routine's work: its mark before the title — [L2505](../../source/src/shell.html#L2505) `.rt-mk { display: inline-flex; align-self: center; flex: none; margin-left: -4px; } .rt-mk`
- the routine mark in the face's spot, so the line under it aligns — [L2506](../../source/src/shell.html#L2506) `.rl3-rts .rt-g { width: 12px; height: 12px; flex: none; } /* the routine mark in the face'`
- those rows drop their old instant hover fill, so only the grow shows — [L2509](../../source/src/shell.html#L2509) `.pg .dd-m button.hv-host:hover:not(.is-on), .pg .rc-addm button.hv-host:hover, .ag-dl-m bu`
- dropdown motion from the dials (Menus → "Dropdown grows out of its button") — [L2513](../../source/src/shell.html#L2513) `.dd-m.is-unit { animation-duration: var(--menu-d, .62s) !important; animation-timing-funct`
- Agents has no charts: no target to point with, and no tip about it — [L2516](../../source/src/shell.html#L2516) `html:has(.agx) .ask-aim, html:has(.agx) .chat-aim, html:has(.agx) .chat-tip { display: non`
- K: the bar rises from the bottom, page stays sharp; its questions sit above the field — [L2518](../../source/src/shell.html#L2518) `.chat-shell.is-bar { top: auto !important; bottom: calc(var(--bar-b, 20px) + env(safe-area`
- the bar is one solid card (questions + field), the same card that grows into the answer — [L2523](../../source/src/shell.html#L2523) `.chat-shell.is-bar { background: rgba(255,255,255,.985) !important; -webkit-backdrop-filte`
- the answer floats over the page: solid enough to read, a real lift off what's under it — [L2527](../../source/src/shell.html#L2527) `.chat-shell.is-float { background: rgba(255,255,255,.985) !important; -webkit-backdrop-fil`
- one radius system for the bar and the panel it becomes: field 4px, 10px around it, so the card is 14px — [L2531](../../source/src/shell.html#L2531) `.chat-shell.is-bar, .chat-shell.is-float { border-radius: 14px !important; }`
- the K bar is one surface: the card is the field, so there's no box inside a box — [L2538](../../source/src/shell.html#L2538) `.chat-shell.is-bar { padding: 0 !important; }`
- the answer panel keeps the bar's anatomy: the field is the bottom of the card, set off by a hairline, not a box inside it — [L2542](../../source/src/shell.html#L2542) `.chat-shell.is-float .chat-compose { padding: 0 !important; border-top: 0.5px solid var(--`
- one edge: the shadow's hairline, not a border plus a ring — [L2544](../../source/src/shell.html#L2544) `.chat-shell.is-bar, .chat-shell.is-float { border-color: transparent !important; } /* one `
- what you're asking about rides in as a banner across the top of the bar (or above the field once it's an answer) — part of the card, no outline of its own — [L2546](../../source/src/shell.html#L2546) `.chat-shell.is-bar .chat-ctx, .chat-shell.is-float .chat-ctx { width: auto; margin: 0 !imp`
- Agents already has its field: K lifts that one instead of bringing a second — [L2551](../../source/src/shell.html#L2551) `html body .agx .ask-dock.is-north .composer.is-focus { border-color: transparent !importan`
- new chat: the agents at work, above the question — [L2555](../../source/src/shell.html#L2555) `.nl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: `
- the callouts under the field read at medium weight — [L2565](../../source/src/shell.html#L2565) `.chat-shell .cm-t b, .chat-shell .cm-l { font-weight: 500 !important; }`
- new chat texture: fills the room right of your chats, behind everything, fading out toward the bottom — [L2568](../../source/src/shell.html#L2568) `.nw-tex { position: absolute; left: 264px; right: 0; top: 53px; bottom: 0; z-index: 0; poi`
- the light under the new chat's texture: three pools in the agents' colours, very faint, fading out above the field — [L2572](../../source/src/shell.html#L2572) `.nw-glow { position: absolute; inset: 0; z-index: 0; overflow: hidden; -webkit-mask-image:`
- a chat's topics sit inside it: indented, on a hairline guide, so they never read as chats of their own — [L2580](../../source/src/shell.html#L2580) `.chs-col li.chs-tp, .chs-panel li.chs-tp { position: relative; margin-left: 14px; padding:`
- full screen: the topic squares sit at the thread's own edge, right of the chats column — [L2584](../../source/src/shell.html#L2584) `.chat-shell.is-full.has-chats .ch-index { left: 264px; }`

### one type scale (chat) — body 15 · interface 13 · meta 11.5 · weights 400/500 · navy + grey

- one type scale (chat) — body 15 · interface 13 · meta 11.5 · weights 400/500 · navy + grey · — [L2586](../../source/src/shell.html#L2586) `.chat-shell .ag-who b { font-size: 13px !important; font-weight: 500 !important; }`

### motion pass: nothing switches on/off, everything folds on one curve

- motion pass: nothing switches on/off, everything folds on one curve · — [L2601](../../source/src/shell.html#L2601) `:root { interpolate-size: allow-keywords; --sx: cubic-bezier(.32,.72,0,1); }`
- sidebar sections fold to the rail instead of display:none (which popped) — [L2603](../../source/src/shell.html#L2603) `.is-rail .nav-sec + .nav-sec .sec-head { display: flex !important; height: 0; padding-top:`
- the header: the collapse button is pinned to the sidebar's right edge, so it travels with the width on the same curve; the logo, name and search stay where they are and fade — [L2611](../../source/src/shell.html#L2611) `.side-head { position: relative; padding: 0 44px 0 10px !important; gap: 8px !important; }`
- folding: words go first, icons arrive after; opening: room first, words after — [L2618](../../source/src/shell.html#L2618) `.side-anim.is-rail .side .rail-cat { transition-delay: 0s, 0s, 0s, 0s, 0s, 0s, .18s !impor`
- K's bar and the float are 98% opaque white: blurring what's behind them cost a frame for nothing — [L2622](../../source/src/shell.html#L2622) `.chat-shell.is-bar, .chat-shell.is-float { -webkit-backdrop-filter: none !important; backd`
- chat decisions: "Not now" ends on the same right edge as "Step 3 of 4" — [L2624](../../source/src/shell.html#L2624) `.chat-shell .ag-dec { margin-right: -10px; }`
- K's speech bubble: your message before you send it · the chat's own user bubble (navy 500 on a navy tint, 4px tail corner), its tail corner on the cursor. No buttons: Enter sends, hold Space to talk — [L2628](../../source/src/shell.html#L2628) `.chat-shell.is-bar.is-bub { background: #f3f5f7 !important; border-radius: 14px 14px 14px `
- what you're pointing at: a quiet first line inside the bubble, set off by a hairline — [L2638](../../source/src/shell.html#L2638) `.chat-shell.is-bub .chat-ctx { background: transparent !important; padding: 9px 10px 0 14p`
- dark blue: the bubble is navy with white type — [L2643](../../source/src/shell.html#L2643) `.chat-shell.is-bar.is-bub { background: var(--navy) !important; box-shadow: 0 1px 2px rgba`
- topics: one line each (the subject, then how many questions, quietly), on North's white; the one you're in is a grey fill, nothing else — [L2652](../../source/src/shell.html#L2652) `.ch-index-panel { background: #fff !important; -webkit-backdrop-filter: none !important; b`
- the topic you are in is just navy; coral stays for a topic whose numbers changed (is-update) — [L2662](../../source/src/shell.html#L2662) `.ch-topic.is-cur b { color: var(--navy) !important; }`
- topics: the divider pushing out. One shape: white, a 1px line on its top, right and bottom in the divider's colour, open on the left, its width growing from the line. It sits above the chats column so it covers the divider's own stretch. — [L2666](../../source/src/shell.html#L2666) `.chat-shell { --tp-line: #d3d3d3; } .chat-shell.is-dock, .chat-shell.is-float { --tp-line:`
- raised from opening until it has fully retracted — [L2667](../../source/src/shell.html#L2667) `.chat-shell .ch-index.is-open, .chat-shell .ch-index.is-up { z-index: 8; } /* raised from `
- docked, the divider is the chat's own left edge: drawn inside the chat (not as its border) so the panel can open it — [L2679](../../source/src/shell.html#L2679) `.chat-shell.is-dock { border-left-color: transparent !important; }`
- the squares and the panel are one thing. Opening: each square scales up, moves right and spreads toward its own row while its title rises out of it. Closing: titles gather back, and the squares return while the panel retracts, meeting it at the line. — [L2684](../../source/src/shell.html#L2684) `.ch-index-lines i { transform-origin: 50% 50%; transition: transform .38s cubic-bezier(.32`
- the rows sit centred on the squares (the header doesn't push them down) — [L2687](../../source/src/shell.html#L2687) `.ch-index-panel { margin-top: -14px; }`
- the panel's corners: softer on the right, and where the divider turns into its top and bottom lines it curves (8px fillets), so the line flows out of the divider; the fillets grow with the panel — [L2690](../../source/src/shell.html#L2690) `.ch-index-panel > .tp-shape { border-radius: 0 10px 10px 0 !important; }`
- positioned from the shape's padding box, which sits inside its top and bottom lines: step out by the line's width — [L2701](../../source/src/shell.html#L2701) `.ch-index-panel > .tp-shape > .tp-fil.is-t { top: calc(-14px - var(--tp-w)); }`
- Watching, in the chat's header: the header's line pushing down. No card of its own: a white shape with the line on its sides and bottom (same colour and width as the header's), open on top, curving into its sides at 14px joints, height growing from the line — [L2706](../../source/src/shell.html#L2706) `.wl.is-push { background: transparent !important; border: 0 !important; box-shadow: none !`
- Watching from the sidebar: the page card's left edge pushing out to the right. Open on the left (the white covers the edge's own stretch), the edge's line on its top, right and bottom, 14px curves where the edge turns into them, width growing from the edge — [L2714](../../source/src/shell.html#L2714) `.wl.is-push.is-side { width: 320px !important; }`
- no line between the "Watching" heading and the first row — [L2722](../../source/src/shell.html#L2722) `.wl li:first-child { border-top: 0 !important; }`
- Watching: the header's joints are revealed as the panel grows (clipped to its height) — [L2725](../../source/src/shell.html#L2725) `.wl.is-push > .wp-shape > .wp-fil { position: absolute; top: 0; left: -14px; overflow: hid`
- the count travels: from the bell (or the sidebar row) into the heading, and back — [L2729](../../source/src/shell.html#L2729) `.wl.is-push > .wl-n { position: absolute; z-index: 3; top: 15px; right: 18px; font-size: 1`
- the type moves the way the panel does: heading first, then each row, arriving from the side it grows from, just behind its edge — [L2734](../../source/src/shell.html#L2734) `@keyframes wpInY { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; tra`
- PushShape joints: tiny SVGs anchored at the line's outer edge, drawing (and filling) outside themselves — [L2742](../../source/src/shell.html#L2742) `.ps { --ps-line: var(--tp-line, #d3d3d3); }`
- PushShape: the leading corner grows with the width so it never fights the joint — [L2752](../../source/src/shell.html#L2752) `.ch-index-panel > .ps.tp-shape.is-x, .wl.is-push.is-side > .ps.wp-shape.is-x { border-radi`
- Watching spreads along its line from what you touched: the rows clip to the same span — [L2756](../../source/src/shell.html#L2756) `.wl.is-push.is-side > .wp-in { clip-path: inset(var(--ps-cn, 0px) var(--ps-cm, 0px) var(--`
- flyouts that push out of the line at the rail's edge (EdgeFly): no box of their own, the shape is the surface — [L2760](../../source/src/shell.html#L2760) `.efly.rail-fly { position: fixed; z-index: 70; min-width: 0; width: 236px; padding: 0; bac`
- the K bubble opening into the dock (or full screen): its navy gives way to the surface in the first beat of the morph, not over a third of a second, which left a blue-grey slab over the page while it travelled — [L2769](../../source/src/shell.html#L2769) `.chat-shell.is-full { transition: background-color .12s ease-out, border-color .12s ease-o`
- full screen arriving: the sheet is solid at once; its header, your chats and the middle lift in just after it, in that order — [L2771](../../source/src/shell.html#L2771) `@keyframes chSheetIn { from { opacity: 0; transform: translateY(6px); } }`
- the bubble becomes the dock's surface the moment it starts to open — [L2776](../../source/src/shell.html#L2776) `.chat-shell.is-dock { transition: box-shadow .35s; } /* the bubble becomes the dock's surf`
- the chart you asked about, carried into the conversation above your question (a copy of the card as it was on the page) — [L2779](../../source/src/shell.html#L2779) `.ch-carry-row { display: flex; justify-content: flex-end; margin-bottom: -12px; }`
- the carried chart: the metric's own six months, quiet label above, no tile around it — [L2789](../../source/src/shell.html#L2789) `.ch-carry.is-live { width: 600px; max-width: 100%; }`
- a huddle: one contained row (the agents circling each other · who · how long · caret); opens into the room where they talk — [L2798](../../source/src/shell.html#L2798) `.hd { display: flex; flex-direction: column; gap: 6px; }`
- live: side by side, taking turns, each lifts and leans in as if it's its turn to talk — [L2809](../../source/src/shell.html#L2809) `.hd.is-live .hd-orb { animation: hdTalk 1.5s cubic-bezier(.45,0,.55,1) infinite; animation`
- no fade of its own: the chart draws itself on, like an answer's — [L2823](../../source/src/shell.html#L2823) `.ag-card { margin: 14px 0 4px; } /* no fade of its own: the chart draws itself on, like an`
- a chart arriving in the thread: its parts rise in one after another, the plot drawing as it comes (CardIn) — [L2828](../../source/src/shell.html#L2828) `@keyframes ccRise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; tran`
- expanding: what sits under the chart (stats, table, note) waits until the card has finished growing, then fades in where it belongs; the scrollbar's room is held from the start so nothing re-wraps as it comes and goes — [L2835](../../source/src/shell.html#L2835) `.cc-full .cc-body { scrollbar-gutter: stable; }`
- expanded: what's under the chart comes in as the card lands, the way the agents' list does: each part (the stats band, the header, every row, the note) fades and settles down from just above, top to bottom. Closing fades it out as one. — [L2839](../../source/src/shell.html#L2839) `@keyframes ccDrop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; tra`
- a chart open full size: the chat's own controls (Watching, dock, close) step back, so the only way out is the chart's own — [L2847](../../source/src/shell.html#L2847) `.chat-shell .chat-head :is(.ibtn, .wl-btn, .wl-wrap) { transition: opacity .2s ease; }`
- the ring, opened: bigger, and the ring and its legend sit together in the middle of the card rather than off in a corner — [L2850](../../source/src/shell.html#L2850) `.cc-full.is-big .cc-ring { grid-template-columns: 340px auto; justify-content: center; gap`
- the account row is a button now (the prototype's "view as"): the menu grows up out of it — [L2853](../../source/src/shell.html#L2853) `.acct-wrap { position: relative; }`
- the face never gives way to the name beside it; folded to the rail, the name takes no room and the face sits on the icons' centre line (rows are 40 wide) — [L2855](../../source/src/shell.html#L2855) `.acct .avatar { flex: none; }`
- folded to the rail, the menu keeps its full width and grows out past the rail instead of squeezing into it — [L2864](../../source/src/shell.html#L2864) `.is-rail .side .acct-m { position: fixed; left: 10px; right: auto; bottom: 76px; width: 22`
- the rail scrolls, so it would clip an absolute menu. 76px = the account row's top (70px up from the window's foot, measured) + the same 6px gap the open sidebar uses — [L2864](../../source/src/shell.html#L2864) `.is-rail .side .acct-m { position: fixed; left: 10px; right: auto; bottom: 76px; width: 22`
- ARR movement: a page of its own. The ledger leads, under its filters; Home's own bar chart follows at full width. Nothing is boxed; hairlines (strokes) do the separating. Hover is the sidebar's: soft pills opening out of the cursor, one along the row, one down the month. Two type sizes per block — [L2868](../../source/src/shell.html#L2868) `.card-head-r { display: inline-flex; align-items: center; gap: 8px; }`
- no band: like Company health, the page opens straight onto its own ground, so the empty top bar reads as nothing — [L2871](../../source/src/shell.html#L2871) `.content.ch-open::before { display: none; }`
- ARR movement over Home: a file opened full screen's frame — [L2875](../../source/src/shell.html#L2875) `.ao { position: fixed; z-index: 3001; overflow: hidden; border-radius: 16px; background: v`
- the frame carries its own, in the corner — [L2878](../../source/src/shell.html#L2878) `.ao .am-back { display: none; } /* the frame carries its own, in the corner */`
- the three numbers: Home's tiles, one row of three. Opened, the row makes room for the open chart (the tile fills the region) — [L2882](../../source/src/shell.html#L2882) `.am .top.is-arr { margin-top: 40px; overflow: visible; }`
- no top bar here: nothing lives in it on this page, so it isn't drawn, and the page scrolls clean to the top edge (its 64px is given back to the page as padding, so the header sits where it did) — [L2886](../../source/src/shell.html#L2886) `.topbar.is-bare { position: absolute; left: 0; right: 0; top: 0; z-index: 6; border-bottom`
- Work: no bar until you scroll (the page starts at the top, as in the frame); then the bar fills in behind its controls — [L2889](../../source/src/shell.html#L2889) `.topbar.is-float { position: absolute; left: 0; right: 0; top: 0; z-index: 6; }`
- the filters: the Agents list's own row. Quiet value-only dropdowns on a hairline, text on the content edge (the button's 10px inset is pulled back), the status on the right — [L2897](../../source/src/shell.html#L2897) `.am-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; margin: 48px 0 0;`
- the menu opens out of its own button: the button's shape grows into the menu, then the options settle in — [L2905](../../source/src/shell.html#L2905) `.am-dd-m { position: absolute; top: 0; left: 0; z-index: 40; min-width: 210px; padding: ca`
- filtering: as on the Agents list, the old view eases out and the new one arrives row by row (each row's delay is its place) — [L2912](../../source/src/shell.html#L2912) `@keyframes amIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transf`
- the title sits on its chart: the plot's own top label is the first thing under it — [L2922](../../source/src/shell.html#L2922) `.am-chart .arr-plot { margin-top: 6px; } /* the title sits on its chart: the plot's own to`
- the names only stay put on phones, where the ledger has to scroll sideways — [L2935](../../source/src/shell.html#L2935) `@media (max-width: 700px) { .am-tbl th[scope="row"], .am-tbl thead tr:last-child th:first-`
- the kind of month is in the numbers themselves, so no labels over them: measured months dark grey at regular, the month still moving salmon at semibold, plan months light grey. The year is already in the filter above — [L2945](../../source/src/shell.html#L2945) `.am-tbl td, .am-tbl tr.is-neg td, .am-tbl tr.is-total td { color: #1f1f1f; }`
- the row and the month you're on read in navy (the pills do the rest) — [L2951](../../source/src/shell.html#L2951) `.am-tbl tr.is-hr th[scope="row"], .am-tbl tr.is-hr td, .am-tbl :is(th, td).is-hi { color: `
- where the ledger turns live, then plan: a hairline, not a shaded column — [L2953](../../source/src/shell.html#L2953) `.am-tbl tr > .is-live, .am-tbl tr > .is-plan:not(.is-plan + .is-plan):not(.is-live + .is-p`
- arranging Home by hand: while a tile is carried, nothing selects and the cursor holds it. No shadow: it rides above the others and they make room under it — [L2961](../../source/src/shell.html#L2961) `.is-arranging, .is-arranging * { user-select: none !important; cursor: grabbing !important`
- the "ask about this" hint and its ring stay out of the way while you carry a tile — [L2962](../../source/src/shell.html#L2962) `.is-arranging :is(.chat-aim-label, .chat-aim-ring) { opacity: 0 !important; transition: op`
- a seat's goals: its own first, the team's quieter; one line ties it to the team's number — [L2973](../../source/src/shell.html#L2973) `.goal.is-team .goal-l b { color: #7f7f7f; font-weight: 400; }`
- a pin by name: the way back (or the choices), as quiet pills under North's one line — [L2977](../../source/src/shell.html#L2977) `.ch-opts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }`
- a job you set in motion landed: pushed out of the sidebar's edge beside Agents — [L2983](../../source/src/shell.html#L2983) `.efly.job-fly { width: 320px; }`
- a batch: one row per thing that came in; each opens in place — [L3001](../../source/src/shell.html#L3001) `.job-fly .jf-orbs { display: flex; } .job-fly .jf-orbs > * + * { margin-left: -4px; }`
- the face sits on the title's line, not between the lines — [L3006](../../source/src/shell.html#L3006) `.job-fly .jf-list .jf-row { align-items: flex-start; } .job-fly .jf-list .jf-row > :first-`
- ready for you: the quiet place work waits, beside Agents — [L3010](../../source/src/shell.html#L3010) `.nav-ready { display: inline-flex; align-items: center; gap: 5px; margin-left: auto; heigh`
- counts: just the number, navy, the same for Agents (work ready for you) and Watching (only when something you watch changed). On the rail it sits at the icon's top-right corner, clear of the glyph; in the sidebar, at the row's right edge — [L3015](../../source/src/shell.html#L3015) `.side .nav-ready { margin-left: auto; height: auto; min-width: 0; padding: 0 2px; backgrou`
- a job opened anywhere: the Agents job view over the page — [L3021](../../source/src/shell.html#L3021) `.agx.jm-host .jm-stage.pg { max-width: none; margin: 0; padding: 0; }`
- beside the docked chat: the job takes the page card's frame (the same frame a chart's full view uses) — [L3028](../../source/src/shell.html#L3028) `.agx.jm-host .cd.jm-card.jm-beside { max-height: none; border-radius: 16px; }`
- the chat beside it is where you talk: one field on screen — [L3029](../../source/src/shell.html#L3029) `.agx.jm-host .cd.jm-card.jm-beside .cd-talk, .agx.jm-host .cd.jm-card.jm-pair .cd-talk { d`
- a job's header, everywhere: who and where it stands on the left; share, full screen, more and close on the right, as navy icons — [L3032](../../source/src/shell.html#L3032) `.cd-h .cd-acts { margin: 0 -4px 0 auto !important; flex: none; display: inline-flex; align`
- one subject, one surface: a question asked while work is open beside the chat builds on that work — [L3051](../../source/src/shell.html#L3051) `.cd-adds { display: flex; flex-direction: column; }`
- the chat as a job's thread: its header names who owns the work and the work — [L3067](../../source/src/shell.html#L3067) `.chat-head .ch-jt { display: flex; align-items: center; gap: 8px; min-width: 0; }`
- quiet by default: the Watch offer is only made in full screen, where there's room beside the chart; never over a chart in the pop-out or dock — [L3072](../../source/src/shell.html#L3072) `.chat-shell:not(.is-full) .ob-tip { display: none !important; }`
- ready list: each row says what was done and what came out of it, so you know what to look at before opening it — [L3075](../../source/src/shell.html#L3075) `.job-fly .jf-row > .jf-rt b { display: block; padding: 0; font-size: 13px; line-height: 18`
- the two counts line up: same box, same right edge, same baseline — [L3081](../../source/src/shell.html#L3081) `.side:not(.x) .nav-ready, .side:not(.x) .nav-watch-n { display: inline-flex; justify-conte`
- the work at the top of its own conversation: title, where it stands, the chart, what came out. Quiet frame, no card chrome — [L3086](../../source/src/shell.html#L3086) `.chat-shell .ch-work { padding: 4px 0 18px; margin-bottom: 6px; border-bottom: 1px solid r`
- a job's running-total ticks, in a thread on any page (the Agents page's own sheet only reaches its own page) — [L3095](../../source/src/shell.html#L3095) `.chat-shell .jw { --trk: #e2e7ec; }`
- the legend's keys, drawn like the marks they stand for — [L3105](../../source/src/shell.html#L3105) `.jv-sw { display: inline-block; flex: none; }`
- the job card's menu is North's menu (same as the chat's): white, hairline edge, soft drop, navy type, left aligned — [L3113](../../source/src/shell.html#L3113) `.agx.jm-host .cd-menu { top: 44px; right: 16px; min-width: 190px; padding: 4px !important;`
- no stroke to show a button is open or focused: open is a soft fill — [L3118](../../source/src/shell.html#L3118) `.agx.jm-host .cd-ib:focus, .agx.jm-host .cd-ib:focus-visible { outline: none; box-shadow: `
- the job card's header (and its menu) sits above the card's content: the menu is never drawn under the chart — [L3127](../../source/src/shell.html#L3127) `.agx.jm-host .cd.jm-card .cd-h { position: relative; z-index: 7; }`
- one window at a time: while a conversation is open, Home's greeting steps back with its field — [L3129](../../source/src/shell.html#L3129) `.chat-open:not(.chat-talking) .home-page .hello h1 { opacity: 0; filter: blur(4px); transi`
- the work's tray sits under its findings, like every answer's — [L3137](../../source/src/shell.html#L3137) `.chat-shell .ch-msg.ch-work { display: block; }`
- who's in this conversation: their faces beside the title, overlapping like a group thread's — [L3141](../../source/src/shell.html#L3141) `.chat-head .ch-crew { display: inline-flex; align-items: center; margin-left: 8px; }`

### Sam's Home as a board (field.jsx): the score in the band, North's one move, then his month in four zones

- Sam's Home as a board (field.jsx): the score in the band, North's one move, then his month in four zones — [L3146](../../source/src/shell.html#L3146) `.fd { display: flex; flex-direction: column; min-width: 0; }`

### game mode (game.jsx): the close, played on a target. One deliberate look: deep navy, light type

- game mode (game.jsx): the close, played on a target. One deliberate look: deep navy, light type — [L3244](../../source/src/shell.html#L3244) `.fd-head-r { display: flex; align-items: center; gap: 10px; }`

### game mode, Sam's street (street.jsx): the Agents board's paper and line, as a neighbourhood

- game mode, Sam's street (street.jsx): the Agents board's paper and line, as a neighbourhood — [L3319](../../source/src/shell.html#L3319) `.strt { position: fixed; inset: 0; z-index: 2147482000; display: flex; flex-direction: col`

### game mode: Sam's world (world.jsx). Mixed media: photo miniatures, our puppets, grainy flat signs, white hand line, frosted glass

- game mode: Sam's world (world.jsx). Mixed media: photo miniatures, our puppets, grainy flat signs, white hand line, frosted glass — [L3378](../../source/src/shell.html#L3378) `.wd { --g: #c9d8e4; --g2: #dfe8ef; position: fixed; inset: 0; z-index: 2147482000; overflo`

### game mode: Sam's block (realworld.jsx). A real photograph; our crew, coral signs, white line and frosted glass on top

- game mode: Sam's block (realworld.jsx). A real photograph; our crew, coral signs, white line and frosted glass on top — [L3441](../../source/src/shell.html#L3441) `.rw { position: fixed; inset: 0; z-index: 2147482000; overflow: hidden; background: #2b3a4`

### Sam's board v2: columns are where a job is; priority sits on each piece. System cards, buttons, toggle.

- Sam's board v2: columns are where a job is; priority sits on each piece. System cards, buttons, toggle. — [L3509](../../source/src/shell.html#L3509) `.fd-head .seg { flex: none; }`
- clipped top to bottom only: a file opened beside widens the card to the right, past the stage — [L3514](../../source/src/shell.html#L3514) `.fd-stage.is-open { overflow-x: visible; overflow-y: clip; overflow-clip-margin: 24px; } /`
- the opened piece: grows from its slot to fill the board or table — [L3541](../../source/src/shell.html#L3541) `.fd-open { position: absolute; z-index: 6; }`
- the running-total ticks at reading size (job threads, job cards, Sam's score): same as the chat's Booked ARR card — [L3604](../../source/src/shell.html#L3604) `.bt { --trk: #ededed; position: relative; width: 100%; }`

### Sam's board, audit pass: system sizes everywhere

- Sam's board, audit pass: system sizes everywhere — [L3618](../../source/src/shell.html#L3618) `.fd-play.btn-sec { height: 32px; padding: 0 14px; font-size: 13px; }`
- an opened row fills exactly the table, so the picture tightens to fit it — [L3670](../../source/src/shell.html#L3670) `.fd-o-in.is-tight .fd-o-l { padding: 16px 28px 10px; }`

### Sam's board, pass 3

- the note bar in an opened job is Home's ask bar at its docked size — [L3736](../../source/src/shell.html#L3736) `.fd-o-r .composer.fd-o-ask { flex: none; margin: 0 14px 0 24px; max-width: none; height: 4`
- your call sits at the lower left of an opened job, under its picture; the right side is the conversation — [L3744](../../source/src/shell.html#L3744) `.fd-o-calls { display: flex; gap: 8px; margin-top: auto; padding-top: 20px; }`
- rows you can point at and open (deals, prospects): sidebar hover, details open under the row — [L3748](../../source/src/shell.html#L3748) `.fd-hr-t { display: flex; flex-direction: column; font-size: 13px; line-height: 18px; colo`
- an opened row and what it opens are one piece: the row's tint carries on into the detail (no second grey box under it) — [L3765](../../source/src/shell.html#L3765) `.fd-hr.is-open .chs-hover { border-radius: 6px 6px 0 0; }`
- list prospects: the last column ("why") wraps; deals: ARR right aligned (last column) — [L3775](../../source/src/shell.html#L3775) `.fd-hr-t .fd-hr > .fd-hc.is-last { white-space: normal; }`

### Messages: conversation attached to the work (talk.jsx)

- Messages: conversation attached to the work (talk.jsx) — [L3794](../../source/src/shell.html#L3794) `.ms-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; background: var(`
- composer: who and what above the field — [L3861](../../source/src/shell.html#L3861) `.ms-comp { padding: 10px 24px 18px; }`

### a hand-off lives on its piece: people in the piece's conversation

- a hand-off lives on its piece: people in the piece's conversation — [L3911](../../source/src/shell.html#L3911) `.fd-ppl { display: inline-flex; flex: none; } .fd-ppl > * + * { margin-left: -4px; }`
- opened piece, per Seth's Figma (Opened job 5:2): priority alone above the title; the figures lead, one sentence a line; the right side on its own soft ground; steps fold to the live one with a toggle — [L3930](../../source/src/shell.html#L3930) `.fd-o-desc.is-lead { max-width: none; margin-top: 10px; font-size: 14px; line-height: 23px`
- Sam's Home as the loop: Needs you, Talking, Moving, Landed. Chats are cards like pieces; a chat opens as the same shape as an opened piece (the talk on the right, the work it made on the left) — [L3957](../../source/src/shell.html#L3957) `.fd-board { grid-template-columns: repeat(4, minmax(0, 1fr)); }`
- one chat: conversations listed flat (waiting on you first), each with who's in it and the last word; teammates in a conversation read like the agents do — [L4002](../../source/src/shell.html#L4002) `.chs-flat { margin: 0 !important; }`
- Home as the loop, for a lot going on: Needs you is the one list (the top four; the rest fold); talk, work in motion and what landed are a quiet line each that opens in place — [L4022](../../source/src/shell.html#L4022) `.fd-loop { display: flex; flex-direction: column; gap: 22px; }`
- conversations grouped by who's in them: names lead (that's what you look for), each subject under them with its last word — [L4044](../../source/src/shell.html#L4044) `.chs-who { display: flex; flex-direction: column; }`
- Home as a list in priority order: who you're in it with, what it's about, where it stands, what's yours to do — [L4053](../../source/src/shell.html#L4053) `.fd-rows { display: flex; flex-direction: column; border-top: 0.5px solid var(--line); }`
- Sam's Home, craft pass: what's going on (quiet, under the ask), then the short list of what needs you. No dividers; faces carry who — [L4072](../../source/src/shell.html#L4072) `.fd-since { max-width: 837px; margin: 22px 0 0 5px; }`
- New business as a space: a title with who's here, North's one sentence, then the numbers (all pointable; ⌘K asks anywhere) — [L4118](../../source/src/shell.html#L4118) `.nb { padding-top: 4px; }`
- voice: the bar that listens, wherever you are — [L4148](../../source/src/shell.html#L4148) `.voice.is-v .bars i { display: inline-block; }`
- the chat opens on what's waiting on you (Sam's seat): the same rows as Home, each with its one move — [L4173](../../source/src/shell.html#L4173) `/* the rail: people by name, then (after a real gap) what you asked North, by topic */`
- the rail: people by name, then (after a real gap) what you asked North, by topic — [L4174](../../source/src/shell.html#L4174) `.chs-l { gap: 0; }`
- the open conversation runs the full width of the list: faces in the faces' column, the reply as wide as the rows — [L4194](../../source/src/shell.html#L4194) `.fd-ti-in { padding: 4px 10px 16px 8px; max-width: none; }`
- focus: Home becomes the work. The list folds to a column; the item takes the rest — [L4199](../../source/src/shell.html#L4199) `.fx-h { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;`
- the list itself: dividers between rows only — [L4233](../../source/src/shell.html#L4233) `.fd-rows { border-top: 0; }`
- the chat's list, Slack-shaped: sections that fold, one line per person or topic, bold + count only when someone waits on you — [L4240](../../source/src/shell.html#L4240) `.chs-l.sl { gap: 14px; margin-top: 12px; }`
- what you could ask is the full screen's; the pop-out is just the field — [L4248](../../source/src/shell.html#L4248) `.chat-shell.is-float .chat-moving { display: none; } /* what you could ask is the full scr`
- files: a file in a conversation, and the file itself in the panel — [L4271](../../source/src/shell.html#L4271) `.fcard { display: flex; align-items: center; gap: 10px; width: 100%; max-width: 360px; mar`
- in the open file the slide fits the space left above the strip, so every slide is in view without scrolling — [L4284](../../source/src/shell.html#L4284) `.fm .fm-b.is-deck { overflow: hidden; display: flex; flex-direction: column; }`
- a slide, drawn at 960 × 540: two sizes of type a slide, the deck's own colours — [L4296](../../source/src/shell.html#L4296) `.sd { position: relative; width: 960px; height: 540px; padding: 56px 64px; box-sizing: bor`
- a slide changed by voice says so, quietly, top right (inside the 960×540 slide's 56px padding) — [L4301](../../source/src/shell.html#L4301) `.sd-rev { position: absolute; top: 24px; right: 28px; font-size: 15px; line-height: 20px; `
- opened in place: the item grows out of its row to fill your work (the chart-tile opening), and folds back into it — [L4324](../../source/src/shell.html#L4324) `.fd-grow .mt-body { background: var(--paper); }`
- the row it lands as: above the content as that fades — [L4325](../../source/src/shell.html#L4325) `.gw-land { position: absolute; top: 0; z-index: 3; pointer-events: none; } /* the row it l`
- the header is the row it grew from: same face column (52), same text start (x of the row's name) — [L4330](../../source/src/shell.html#L4330) `.gw-item .fx-h { display: grid; grid-template-columns: var(--face-col) minmax(0, 1fr) auto`
- the face stays exactly where the row had it — [L4331](../../source/src/shell.html#L4331) `.gw-item .fx-face { display: inline-flex; align-items: center; justify-content: flex-start`
- everything under the header starts where the row's text starts, and keeps a reading width — [L4344](../../source/src/shell.html#L4344) `.gw-item .fx-rel, .gw-item .fx-msgs, .gw-item .fx-b, .gw-item .fx-f { padding-left: calc(8`
- never past the talk column when a doc is open — [L4347](../../source/src/shell.html#L4347) `.gw-item .fx-msgs > *, .gw-item .fx-rel > *, .gw-item .fx-f > * { max-width: min(760px, 10`
- a new conversation with work waiting: the field rides higher so the list fits under it (the heading sits where Home's greeting does) — [L4361](../../source/src/shell.html#L4361) `/* ---------------------------------------------------------------- substance: things have`

### substance: things have bodies, type has weight

- substance: things have bodies, type has weight — [L4362](../../source/src/shell.html#L4362) `:root { --bubble: #f1eeea; } /* a warm grey on North's warm paper: people's words sit in i`
- a warm grey on North's warm paper: people's words sit in it — [L4362](../../source/src/shell.html#L4362) `:root { --bubble: #f1eeea; } /* a warm grey on North's warm paper: people's words sit in i`
- the open item: a real headline, the row's own face (36), messages you can read from a step back — [L4364](../../source/src/shell.html#L4364) `.gw-item .fx-h { padding-top: 20px; padding-bottom: 18px; }`
- the reply field: a body you'd want to type into — [L4371](../../source/src/shell.html#L4371) `.gw-item .composer.fx-ask { height: 52px; border-radius: 14px; padding: 0 8px 0 18px; }`
- what it's about: a tile, not a tag — [L4376](../../source/src/shell.html#L4376) `.fx-rel button { padding: 8px 12px; border-radius: 10px; background: var(--bubble); font-s`
- a file is a thing: a tile with an icon chip — [L4379](../../source/src/shell.html#L4379) `.fcard { max-width: 380px; gap: 12px; padding: 12px 16px 12px 12px; border: 0; border-radi`
- Home: rows you can read at a glance, the face the open item will keep — [L4384](../../source/src/shell.html#L4384) `.fd-row { grid-template-columns: var(--face-col) minmax(0, 1fr) auto; min-height: 76px; pa`
- life: an agent at work is visibly working — [L4392](../../source/src/shell.html#L4392) `.fd-dots { display: inline-flex; gap: 2px; margin: 0 2px 0 4px; vertical-align: middle; }`
- the chat speaks the same language: people in bubbles, you in navy, North plain — [L4397](../../source/src/shell.html#L4397) `.gw-item .fx-who b { font-size: 15px; } /* the row's name, unchanged, as it becomes the he`
- the row's name, unchanged, as it becomes the header — [L4397](../../source/src/shell.html#L4397) `.gw-item .fx-who b { font-size: 15px; } /* the row's name, unchanged, as it becomes the he`
- a long conversation scrolls under a soft edge, never a hard cut at the line — [L4399](../../source/src/shell.html#L4399) `.gw-item .fx-msgs { -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 22p`
- conversations as they were: face, name, the words as plain text (people and North alike); your own words the same way — [L4401](../../source/src/shell.html#L4401) `.fx-m { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; }`

### a department's home

- a tile: North's chart material (the well frame, the paper body), no shadow, no outline — [L4413](../../source/src/shell.html#L4413) `.dh-fi { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 10p`
- no metrics: the header keeps the height the status bars give every other department, so the page below lands in the same place — [L4425](../../source/src/shell.html#L4425) `/* a department's header grows with its lead line and who's here; the band follows it (mea`
- a department's header grows with its lead line and who's here; the band follows it (measured), the home starts 28px under it — [L4426](../../source/src/shell.html#L4426) `.content.ch-page:has(.dh)::before { height: var(--band-h, 277px); }`
- a department's home, built from Home's parts: the greeting's type, Home's graph tiles, Home's rows — [L4428](../../source/src/shell.html#L4428) `.dhp-head { margin: 46px 0 0; }`
- band ends 16px under the header; the tiles start 40px under the band, the gap every page uses — [L4434](../../source/src/shell.html#L4434) `.dhp .top.is-dept { margin-top: 56px; } /* band ends 16px under the header; the tiles star`
- the open item: the row's face and name stay put; one medium title; messages that read like a page, not a feed — [L4461](../../source/src/shell.html#L4461) `.gw-item .fx-h { grid-template-columns: var(--face-col) minmax(0, 1fr) auto; gap: 12px; pa`
- the name never wraps; only the status line truncates — [L4469](../../source/src/shell.html#L4469) `.fx-rel span, .fx-rel b { white-space: nowrap; flex-shrink: 0; } /* the name never wraps; `
- a department: one medium title, quiet meta, room between the groups — [L4483](../../source/src/shell.html#L4483) `.dhp-head .hello h1 { font-size: 30px; line-height: 36px; font-weight: 500; letter-spacing`
- faces in a group: overlapped, five at most, then +N (stack.jsx). No ring or outline; the overlap is the separation — [L4495](../../source/src/shell.html#L4495) `.stk { display: inline-flex; align-items: center; flex: none; }`
- the count sits in front, so it reads whole — [L4498](../../source/src/shell.html#L4498) `.stk-more { position: relative; z-index: 9; /* the count sits in front, so it reads whole `
- other decks' slides (cover / statement / list), and a report's figures as a quiet table — [L4501](../../source/src/shell.html#L4501) `.sd-g .sd-st { margin: auto 0 60px; max-width: 30ch; font-size: 34px; line-height: 44px; c`
- voice stays on top of an open file: you're talking to it — [L4513](../../source/src/shell.html#L4513) `.vx { z-index: 3100 !important; } /* voice stays on top of an open file: you're talking to`
- the sunk tray, used more: the stage a deck sits on, a file attached to a message — [L4516](../../source/src/shell.html#L4516) `.gw-item .fx-f { margin-top: auto; } /* the reply stays plain: the sunk tray didn't read o`
- the reply stays plain: the sunk tray didn't read on a conversation — [L4516](../../source/src/shell.html#L4516) `.gw-item .fx-f { margin-top: auto; } /* the reply stays plain: the sunk tray didn't read o`
- Sam's seat · Figma 17:217 / 27:2032: the page takes one linear wash (cool at the top left, warm at the bottom right), and the ask bar sits in a sunk well that carries the same wash a touch warmer. The field stays white inside it, 6px in. — [L4523](../../source/src/shell.html#L4523) `.main.seat-sam { background: linear-gradient(162.2deg, #ebf0f5 5.54%, #f9f1ef 102.51%); }`
- the wash is the page now; the band keeps only its seat shadow — [L4524](../../source/src/shell.html#L4524) `.main.seat-sam .content::before { background: none; } /* the wash is the page now; the ban`
- a file beside a conversation (artifact-style): it takes the right 58% of the pane, the conversation re-flows into the rest. Same ease as the grow (.32,.72,0,1 · 500ms) so the two move as one. Full view takes the whole pane; Esc steps back. — [L4531](../../source/src/shell.html#L4531) `.gw-in[data-dochost] { position: relative; } /* the chat shell is already positioned (fixe`
- the chat shell is already positioned (fixed); never override it — [L4531](../../source/src/shell.html#L4531) `.gw-in[data-dochost] { position: relative; } /* the chat shell is already positioned (fixe`
- its left edge is the talk's edge — [L4532](../../source/src/shell.html#L4532) `.sdoc { position: absolute; z-index: 20; overflow: hidden; background: var(--paper); borde`
- the file stays put, anchored right, while the edge moves over it — [L4533](../../source/src/shell.html#L4533) `.sdoc-p { position: absolute; top: 0; right: 0; bottom: 0; } /* the file stays put, anchor`
- on Home, with a file open, the conversation's controls live in the file's set at the top right — [L4537](../../source/src/shell.html#L4537) `.gw-in:is(.has-doc, .doc-out) .gw-item .fx-h-r .fx-i { visibility: hidden; } /* until the `
- until the file has gone, the controls are its set — [L4537](../../source/src/shell.html#L4537) `.gw-in:is(.has-doc, .doc-out) .gw-item .fx-h-r .fx-i { visibility: hidden; } /* until the `
- with a file open the talk's room follows the file's edge frame by frame (set from script), so no CSS easing on top of it — [L4539](../../source/src/shell.html#L4539) `.gw-in.has-doc .gw-item :is(.fx-h, .fx-rel, .fx-msgs, .fx-b, .fx-f), .chat-shell.has-doc :`
- the divider drags. It shows itself only as a short soft grip on hover, never a stroke along the file — [L4542](../../source/src/shell.html#L4542) `.sdoc-grip { position: absolute; z-index: 5; top: 0; bottom: 0; left: 0; width: 12px; curs`
- "3 of 10" waits until the conversation has its width back — [L4551](../../source/src/shell.html#L4551) `.gw-in:is(.has-doc, .doc-out) .gw-item .fx-pos { display: none; } /* "3 of 10" waits until`
- the padding eases only while a file leaves (doc-out). Any other width change (the sidebar folding, the window) moves the field with its card in the same frame: an ease here made the field trail the card by half a second and stretch on the way — [L4554](../../source/src/shell.html#L4554) `.chat-shell.is-full.doc-out .chat-list { transition: padding .5s cubic-bezier(.32,.72,0,1)`
- a conversation's top is just its title, beside everyone in it — [L4559](../../source/src/shell.html#L4559) `.gw-item .fx-h.is-bare { align-items: center; }`
- @ in a reply on Home: the same picker as the chat's, sat on the field — [L4562](../../source/src/shell.html#L4562) `.gw-item .composer.fx-ask { position: relative; overflow: visible; }`
- voice, in glass: the page's own wash, frosted, so it floats over anything without a slab of navy. Depth from the sunk inner shadow (no drop shadow). The wave is the one colourful thing; the words read navy as they're heard. — [L4566](../../source/src/shell.html#L4566) `.vx { gap: 16px; min-width: 460px; max-width: min(680px, calc(100vw - 32px)); min-height: `

### routine card: a banner, the way a skill is offered — what it is, one description, the buttons; the example opens on ask

- routine card: a banner, the way a skill is offered — what it is, one description, the buttons; the example opens on ask — [L4585](../../source/src/shell.html#L4585) `/* a routine, as Sam drew it (Figma 44:3247): a paper surface sitting in a grey tray. What`
- a routine, as Sam drew it (Figma 44:3247): a paper surface sitting in a grey tray. What it is lives on the paper; what you can do sits in the tray below. Tray: 0.5 hairline, r8, 2px rim; surface r7 with 14/16/13 inside; actions 10 below, 14 to the edge. — [L4587](../../source/src/shell.html#L4587) `.rt { display: flex; flex-direction: column; margin-top: 12px; max-width: 600px; padding: `
- scrollbars: a 4px hairline that's barely there until you need it (darker under the pointer). WebKit/Blink draw it from these rules; Firefox gets its thin bar in the same ink. Nothing sets scrollbar-width elsewhere, or Chrome would ignore these. — [L4617](../../source/src/shell.html#L4617) `::-webkit-scrollbar { width: 10px; height: 10px; background: transparent; }`
- voice, second pass: real glass (thin, heavily blurred, a hairline edge and a soft lifted shadow, no inner shadow), and its content centred in the room it has. The Stop/Done button rides the right edge. — [L4625](../../source/src/shell.html#L4625) `.vx { justify-content: center; padding: 10px 92px; /* 92 = Stop (≈62) + its 10px inset + 2`
- 92 = Stop (≈62) + its 10px inset + 20px air, both sides so the middle stays centred — [L4625](../../source/src/shell.html#L4625) `.vx { justify-content: center; padding: 10px 92px; /* 92 = Stop (≈62) + its 10px inset + 2`
- the bar the voice opened in hands over its contents; the ask bar at the top steps away while you talk in a conversation — [L4635](../../source/src/shell.html#L4635) `[data-vx-under] > * { opacity: 0; transition: opacity .15s; }`
- frosted glass you can't read through: a strong blur and enough milk that the page under it goes soft, a hairline edge and the faintest lift. In a reply bar it's the same glass, in the bar's own box — [L4640](../../source/src/shell.html#L4640) `.vx { background: linear-gradient(162deg, rgba(244,247,250,.8), rgba(251,246,244,.84)) !im`
- every tile's picture sits on the same baseline, so the three footers line up — [L4658](../../source/src/shell.html#L4658) `.ar-t-viz { margin-top: auto; height: 36px; display: flex; flex-direction: column; justify`
- a deal's file: which deal, where it stands, and where this file is in its own review — [L4694](../../source/src/shell.html#L4694) `.ar-strip { display: flex; flex-direction: column; gap: 12px; margin: 0 0 22px; padding: 0`
- a narrow file (beside a conversation on a small screen): the name and its status share a line, what it is goes under — [L4705](../../source/src/shell.html#L4705) `.doc { container-type: inline-size; }`
- K: comments on a file. In pick mode the file takes a crosshair; a note pins where you clicked (face + words on paper, a hairline and a soft real shadow, the one place a shadow is allowed: it floats over the file) — [L4710](../../source/src/shell.html#L4710) `.cm-wrap { position: relative; }`
- voice, final: a small glass pill (40px tall, 440px wide), fixed under the page card's centre; it never moves or resizes while it's up. Inside: the wave (56×24 canvas), the line, a quiet ×. 14px type, one weight. The words flow left under a 20px fade once the line is full. Glass = thin wash + heavy blur + a hairline + one soft shadow. — [L4722](../../source/src/shell.html#L4722) `.vx { position: fixed; left: 50%; bottom: 24px; translate: -50% 0; z-index: 400; display: `
- "Play example" sits on the line, never under it — [L4737](../../source/src/shell.html#L4737) `.vx-f { display: flex !important; flex-direction: row !important; align-items: center; gap`
- account room, third pass: answer → what's left → folds. Rows share fixed columns (face 24 · step · who 88 · when 64), so every name and every Now/Next sits on one line down the card. — [L4747](../../source/src/shell.html#L4747) `.ar { gap: 20px; }`
- stages: one line, four stops. Reached = navy, now = coral, ahead = well; the line between fills as it goes — [L4770](../../source/src/shell.html#L4770) `.ar-stages { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); margi`
- Files: the department page's header and rows; one row of kind filters beside "All files" (text tabs, the active one navy and medium, a count after each; no pills, no strokes) — [L4791](../../source/src/shell.html#L4791) `.fl .fl-body { margin-top: 40px; }`
- Files as pictures: each tile is the file itself (first slide, or first page at real size, scaled) in the graph tiles' well frame, then its name and one line. 16px between tiles, 20px between rows. Hover: the picture eases forward a hair. — [L4801](../../source/src/shell.html#L4801) `.fl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(232px, 1fr)); ga`
- the team pages’ own section gap (64) is the gap — [L4819](../../source/src/shell.html#L4819) `.fl .dh-s + .dh-s { margin-top: 0; } /* the team pages’ own section gap (64) is the gap */`
- one callout everywhere, Home's own: a status reads in ink at 400 under a navy title ("Asked you" on Home's rows); where it sits (Waiting on you, the row that's now) carries the emphasis. No coloured text, no dots: coral is a chart mark only — [L4822](../../source/src/shell.html#L4822) `.fl-t em, .fl-t em.is-st { display: block; color: var(--ink); }`
- no coral dots or pills for "needs you" (Nov 10): Home's "7 need you" is ink after the title; in the chat a conversation waiting on you shows its name in navy 500 and a plain count, the way a mail client shows unread — [L4828](../../source/src/shell.html#L4828) `.fd-head h2 .fd-needn { margin-left: 10px; color: var(--mute); font-weight: 400; }`
- a file, in the Practice card's language (Figma 44:3311) but sized for a conversation: paper in a tray with a 1px rim, the icon beside what it is on the paper, where it stands on the tray. Hugs its title, 220–320 wide. — [L4861](../../source/src/shell.html#L4861) `.fcard { position: relative; display: flex; flex-direction: column; align-items: stretch; `
- ACTIVE / FOCUS RULE (always): no state is ever shown with a stroke, ring or outline. Focus and active read as a fill: a soft navy tint on light things, a soft light on navy things. This wins over every earlier focus rule. — [L4893](../../source/src/shell.html#L4893) `:focus, :focus-visible { outline: none !important; }`
- Files: tiles ⇄ list, as on Agents. The view switch sits after the kinds, the same height (28) and frame as that control; the chosen view is a navy fill, never a stroke. The list's rows rise in one by one (4px, .45s, 22ms apart). — [L4903](../../source/src/shell.html#L4903) `.fl-bar { align-items: center; }`
- on the page an icon tile is paper (the tray is for on paper) — [L4912](../../source/src/shell.html#L4912) `.fl-r .dh-fi { width: 28px; height: 28px; border-radius: 7px; background: var(--paper); } `
- Files: the kinds and the tiles/list switch set the whole page, so they sit across from the first section's heading. Every section heading row is the controls' height (28), so the tiles start the same distance under each heading; the first heading sits 44px under the header band. — [L4923](../../source/src/shell.html#L4923) `.fl .fl-body { margin-top: 72px; }`
- Account, cleaned up: the name, one line about them, then the one number big (Home's hero size), the chart, and what's next as one row. Everything else (every step, who's on it, files, what's been done) folds, summary at the back. — [L4930](../../source/src/shell.html#L4930) `.sdoc .ar { gap: 28px; }`
- in an open file the line sits under the name, in the header — [L4932](../../source/src/shell.html#L4932) `.fm-b .ar-sub { display: none; } /* in an open file the line sits under the name, in the h`
- a draft an agent wrote for you: it opens under your step, private, and sends as you — [L4952](../../source/src/shell.html#L4952) `.ar-draft { overflow: hidden; }`
- the Secondary button (navy at 7%): reads as a button, not a title — [L4970](../../source/src/shell.html#L4970) `.fd-act { height: 28px; padding: 0 12px; border: 0; border-radius: 6px; background: var(--`
- the card's buttons are outline buttons: the card already frames the work, a filled button would shout over it — [L4972](../../source/src/shell.html#L4972) `.fd-act { background: transparent !important; box-shadow: inset 0 0 0 1px rgba(9,53,85,.22`
- the summary rows ("2 more need you", "In progress") are rows in the same list: same grid, height, divider and hover — [L4975](../../source/src/shell.html#L4975) `.fd-sum { width: 100%; border: 0; border-bottom: 0; background: none; font: inherit; text-`
- one text field on screen: with a Home item open, the top ask steps away (Esc closes the item and it comes back) — [L4980](../../source/src/shell.html#L4980) `.topbar .composer { transition: opacity .25s; }`
- account: plain titles; one Steps list (your step, the rest on ask); dividers run the panel's full width (the fm-b 32px gutter) — [L4984](../../source/src/shell.html#L4984) `.ar-lab-r { display: flex; align-items: baseline; justify-content: space-between; }`
- the agent's face stays visible: the agent button is the light secondary, never navy behind a dark face — [L4996](../../source/src/shell.html#L4996) `.ar-go.is-agent { background: var(--sec); color: var(--navy); padding-left: 8px; }`
- an open file's top: the controls share the first line with the small "who · kind · status" line, so the name below runs the full width (no two-line title squeezed beside the icons) — [L5002](../../source/src/shell.html#L5002) `.fm-h { display: block; position: relative; padding: 18px 32px 16px; }`
- the eyebrow and the controls share the first row (the eyebrow ends where the controls begin, at any width or number of controls); the title and its line under it take the full width below — [L5006](../../source/src/shell.html#L5006) `.fm-h { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 16px; align`
- who's doing what on a file, as rows (face, step, where it stands), dividers the panel's full width — [L5016](../../source/src/shell.html#L5016) `.fm-b .ar-strip { gap: 10px; margin: 0 -32px 22px; padding: 0; border-bottom: 0; }`
- the steps at the end of a file ("Before it goes") sit in the file's own column, on the same edges as the rows above — [L5022](../../source/src/shell.html#L5022) `.fm-b .doc .ar-flow { margin: 4px 0 0; } .fm-b .doc .ar-flow li { padding: 0; } .fm-b .doc`
- the "needs you" count in the sidebar: a plain number like the team scores beside it, never a coral badge — [L5027](../../source/src/shell.html#L5027) `.nav-need { min-width: 0; height: auto; padding: 0 2px; background: none !important; color`
- routine, edited in place: fields inside the card, Save and Cancel in the tray (no swap, no flash) — [L5030](../../source/src/shell.html#L5030) `.rt-form { display: flex; flex-direction: column; gap: 14px; margin-top: 14px; }`
- paper on the tray: selected without competing with Save — [L5039](../../source/src/shell.html#L5039) `.rt-seg-p { position: absolute; inset: 0; border-radius: 6px; background: #fefbf9; } /* pa`
- the number and, once you act, where it's headed beside it: no jump — [L5050](../../source/src/shell.html#L5050) `.ar-odds-n { display: flex; align-items: baseline; gap: 14px; } /* the number and, once yo`
- once you act: where it is now headed, in the line's colour — [L5051](../../source/src/shell.html#L5051) `.ar-odds em { margin: 0; font-style: normal; font-size: 13px; line-height: 18px; color: #0`

### an opened item that's moving, done, or a routine: the work on the left, what the left doesn't show on the right

- an opened item that's moving, done, or a routine: the work on the left, what the left doesn't show on the right · — [L5054](../../source/src/shell.html#L5054) `.gw-item:has(> .fx-b.fx-split), .gw-item:has(.rx-set.is-full) { container: gwi / inline-si`

### Files: the saved-charts board (Beyonce's Home) holding files. The tray carries the file card's texture

- Files: the saved-charts board (Beyonce's Home) holding files. The tray carries the file card's texture · — [L5145](../../source/src/shell.html#L5145) `.fl-board { margin-top: 40px; }`

### covers: a file's art, drawn from what it holds (16:9, on paper, on the textured tray)

- covers: a file's art, drawn from what it holds (16:9, on paper, on the textured tray) · — [L5163](../../source/src/shell.html#L5163) `.cv { position: relative; aspect-ratio: 16 / 9; display: flex; flex-direction: column; jus`
- in the header, under the title; the band ends 24px under it — [L5205](../../source/src/shell.html#L5205) `.wk-head .wk-bar { margin-top: 22px; } /* in the header, under the title; the band ends 24`
- Create's menu drops from under the button and grows out of its footprint (right edge, its width), down and leftward. It never wraps the button the way the Meetings menus wrap their text links: a filled button sitting inside a paper box reads as a glitch — [L5218](../../source/src/shell.html#L5218) `.wk-find .mg-dd-l.is-right .mg-dd-m { top: calc(100% + 6px); right: 0; left: auto; min-wid`
- the canon 15/22 heading, so tiles land 36px under its top as in the frame — [L5222](../../source/src/shell.html#L5222) `.wk-s > .dh-sec { margin: 0 0 14px; } /* the canon 15/22 heading, so tiles land 36px under`
- an agent's job has no picture yet: its working mark stands on its own, no well behind it — [L5252](../../source/src/shell.html#L5252) `.wk-rp.is-job, .wk-rp.is-job .wk-pic, .wk-rp.is-job .wk-task { background: none; }`
- the page never gets too short to keep its controls docked, so searching from the bar can't scroll the bar away — [L5261](../../source/src/shell.html#L5261) `.wk { min-height: calc(100vh + 160px); }`
- In Progress rows: the same columns as Done; the row opens in place to every step and a way to change it — [L5265](../../source/src/shell.html#L5265) `.wk-pi { position: relative; list-style: none; }`
- "N more": the global hover (grows from the cursor) needs a box to grow in, so the link gets the row's own padding — [L5278](../../source/src/shell.html#L5278) `.wk-sub .nd-more { position: relative; display: inline-flex; align-items: center; height: `
- the last row of a section has no rule under it — [L5281](../../source/src/shell.html#L5281) `.wk-list > :last-child::after, .wk-list > .wk-pi:last-child::after { display: none; }`
- the demo buttons stay out of the way: they show only with #demos on the link — [L5306](../../source/src/shell.html#L5306) `:root:not(.show-demos) .demo-land { display: none !important; }`
- an opened item fills the window from under "Your work": the page doesn't scroll under it, so it can't ride up over the bar — [L5308](../../source/src/shell.html#L5308) `html.home-item-open .main .scroll { overflow: hidden !important; }`
- a file open beside the full chat: its own controls (comment, expand, collapse) are the set; the chat's (watching, history, close) step out until it's gone, the same rule as an opened item on Home — [L5312](../../source/src/shell.html#L5312) `.chat-shell.has-doc .chat-head > :is(.wl-wrap, button, .ibtn, .ch-ctl, .chat-ctl) { visibi`
- a run: one line at the end names its routine and opens it — [L5315](../../source/src/shell.html#L5315) `.rx-from { display: flex; align-items: center; gap: 8px; align-self: flex-start; max-width`
- the routine, opened on its own: what it is and its settings on the left, its runs on the right — [L5320](../../source/src/shell.html#L5320) `.rx-set-a { display: flex; flex-direction: column; gap: 22px; }`

### what needs you, by whose it really is

- what needs you, by whose it really is — [L5335](../../source/src/shell.html#L5335) `.nc-h { display: flex; align-items: center; justify-content: space-between; gap: 16px; pad`
- Sam's Home arrives the way Beyonce's does (the intro's own timings): the greeting drops in, then the ask, then the work settles in from a touch larger, then what's moving, then the number — [L5352](../../source/src/shell.html#L5352) `@keyframes nDrop { from { opacity: 0; transform: translateY(-12px); filter: blur(8px); } t`

### Files: one list to find a file by. Each row carries the file's cover, small, on the textured tray

- Files: one list to find a file by. Each row carries the file's cover, small, on the textured tray — [L5363](../../source/src/shell.html#L5363) `.fl2 { margin-top: 40px; }`
- handing work to an agent: the agent's face waits by the button; on Let, a teal sweep runs across the row from the button (the agent taking it), the line says who has it, and the row flies down into In progress — [L5388](../../source/src/shell.html#L5388) `.fd-let { display: inline-flex; align-items: center; gap: 10px; }`
- landed in In progress: a soft teal wash that fades, so you can see where it went — [L5399](../../source/src/shell.html#L5399) `.fd-mv-r.is-fresh { animation: mvFresh 2.6s cubic-bezier(.22,1,.36,1) both; }`
- a routine opened on Agents: the same opened-item box as Home, fixed over the page's card — [L5403](../../source/src/shell.html#L5403) `.fd-open.rt-sheet { position: fixed; z-index: 60; }`
- Sam's Home: the header texture takes the band's height at once (easing it from the last page's height drew the pattern across the card for a moment as the page came in) — [L5411](../../source/src/shell.html#L5411) `.home-page.is-field .hw-wrap { transition: none; }`
- in the card, a row's hover (and the hand-off sweep) runs the card's full width, edge to edge of the paper, and the last row's runs to the paper's bottom; the paper clips it to its own corners — [L5415](../../source/src/shell.html#L5415) `.fd-rows.fd-nc-p { overflow: hidden; }`
- Beyonce's Home: the tiles in one row (her numbers first); opened, the row makes room on the tile's curve — [L5420](../../source/src/shell.html#L5420) `.top.is-lead { display: block; margin-top: 56px; }`
- her Q4 goals: tiles on the number tiles' foundation (they open the same way). Opened, the right panel is the goal's moves — [L5423](../../source/src/shell.html#L5423) `.home-page > .gq-h { margin: 64px 0 0; font-size: 20px; line-height: 26px; font-weight: 50`
- Q4 goals: a header that says where the quarter stands, the goals 2×2 on the left, what needs her on the right — [L5427](../../source/src/shell.html#L5427) `.gq-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 12px; margin-to`
- leadership's ARR movement as the scoreboard's hero: fills its three columns and two rows, Total ARR's number under the title — [L5432](../../source/src/shell.html#L5432) `.k-hero { min-width: 0; display: flex; }`
- the footer keeps its 36px; the plot gives way, never the footer — [L5434](../../source/src/shell.html#L5434) `.k-hero .card-foot { flex: none; } /* the footer keeps its 36px; the plot gives way, never`
- Needs you, in the header under the ask: one line per thing, its action at the end of the line, five then "See more" — [L5441](../../source/src/shell.html#L5441) `.nd-wrap { margin-top: 20px; max-width: 876px; } /* anchor: the ask bar's send button (rig`
- anchor: the ask bar's send button (right edge 1089 at 1440, the column starting at 265). A row keeps 52px right of its button (20 padding + the 32px set-aside x), so 1089 + 52 - 265 = 876: every button ends where the send button ends — [L5441](../../source/src/shell.html#L5441) `.nd-wrap { margin-top: 20px; max-width: 876px; } /* anchor: the ask bar's send button (rig`
- straight under the ask: the lines line up with the field — [L5444](../../source/src/shell.html#L5444) `.chat-open .content:has(.nd-wrap):not(.ch-page)::before { transition: height .45s cubic-be`
- one line a row: the context gives way before the row grows a second line — [L5457](../../source/src/shell.html#L5457) `@media (min-width: 700px) { .nd-w { flex-wrap: nowrap; } .nd-w b { flex: none; } .nd-w > s`
- the brief: the situation, three facts, the two ways to go (each with its button). Two sizes: 13 and 12 — [L5464](../../source/src/shell.html#L5464) `.bf { display: flex; flex-direction: column; }`
- the facts as a ledger: what on the left, the figure on the right — [L5467](../../source/src/shell.html#L5467) `.bf-facts { display: flex; flex-direction: column; gap: 4px; margin: 9px 0 0; }`
- the two ways to go, each its own card with its button under it — [L5472](../../source/src/shell.html#L5472) `.bf-opts { display: flex; flex-direction: column; gap: 9px; margin: 19px 0 0; padding: 0; `
- In progress under Needs you: Sam's rows, lined up with the lines above (face at 20px, title at 54px) — [L5484](../../source/src/shell.html#L5484) `.nd-wrap .nd-mv { margin-top: 20px; padding: 0; --face-col: 22px; }`
- the hand-off reads as one lit line: it holds lit where it was, travels lifted, lands and lets the light go — [L5488](../../source/src/shell.html#L5488) `.nd-row.is-going { background: var(--paper); border-radius: 12px; }`
- an open line is a card: paper, the move larger, the goal above it, the brief under it (Seth's Figma, node 2:21) — [L5499](../../source/src/shell.html#L5499) `.nd-row { transition: background-color .35s, border-radius .35s; }`
- the hover's own colour: hovering into opening is one continuous surface; the white option cards are what stand out — [L5500](../../source/src/shell.html#L5500) `.nd-row.is-on { background: rgba(9,53,85,.05); border-radius: 12px; } /* the hover's own c`
- the brief starts under the title (20 + 22 face + 12) and ends at the buttons' edge — [L5507](../../source/src/shell.html#L5507) `.nd-row.is-on .nd-more-in > div { padding: 14px 52px 24px 54px; } /* the brief starts unde`
- Home's "N more": the same hover as every other row (grows from the cursor), its text on the rows' titles (x319) — [L5514](../../source/src/shell.html#L5514) `.nd-sub .nd-more { position: relative; display: inline-flex; align-items: center; height: `
- the board's documents: the page itself (open it full screen from the corner, or by clicking it) beside what's left on it — [L5518](../../source/src/shell.html#L5518) `.bd-doc { position: relative; height: 300px; } /* at rest the preview fills the card; on h`
- at rest the preview fills the card; on hover it steps aside to 391 (one 16:9 slide at 220) for the breakdown — [L5518](../../source/src/shell.html#L5518) `.bd-doc { position: relative; height: 300px; } /* at rest the preview fills the card; on h`
- the site keeps its desktop composition and scales, like a slide — [L5525](../../source/src/shell.html#L5525) `.bd-fit.is-site { position: relative; height: 220px; border-radius: 8px; overflow: hidden;`
- covers made from what's in the document — [L5530](../../source/src/shell.html#L5530) `.bdc { position: absolute; inset: 0; display: block; overflow: hidden; border-radius: 8px;`
- the site: its page in a browser frame, Felix building a listing on a loop — [L5545](../../source/src/shell.html#L5545) `.bdc-site { background: #f6f4f1; }`
- a long board keeps the Saved Charts container exactly: the list is its own bordered card, as tall as the document beside it (it never sets the height), and the rows past the sixth scroll inside it — [L5585](../../source/src/shell.html#L5585) `.board.is-docs .card.list { height: 0; min-height: 100%; }`
- the Saved Charts height: six rows of the list beside it — [L5586](../../source/src/shell.html#L5586) `.board.is-docs .detail-surface { min-height: 305px; } /* the Saved Charts height: six rows`
- an open goal: the chart left, and on the right one scrolling column, the moves as cards and then North, with the message box at its foot. The line between the sides drags — [L5594](../../source/src/shell.html#L5594) `.mtile.is-goal .mo-r { padding-bottom: 0; min-height: 0; overflow: hidden; }`
- each move is a row of the column, with a line between rows that runs the column's full width — [L5606](../../source/src/shell.html#L5606) `.gq-mv { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 0 12px; padding: `
- North, under the moves: North asks, she says it, North says whose it is — [L5644](../../source/src/shell.html#L5644) `.gq-log { display: flex; flex-direction: column; gap: 12px; padding: 16px 24px 0; border-t`
- board covers: the cover is the whole section, in the board's chart language on paper; title over it, the breakdown rises on hover, a click opens it — [L5663](../../source/src/shell.html#L5663) `.board.is-docs .board-body .detail-surface { height: 440px; min-height: 440px; }`
- a chart on the taller board sits on its floor, like the covers — [L5666](../../source/src/shell.html#L5666) `.board.is-docs .detail-inner:not(.is-cover) > :last-child { margin-top: auto; } /* a chart`
- the art lifts to make room for the breakdown rising under it — [L5669](../../source/src/shell.html#L5669) `.bcv.is-hv .bcv-art { transform: translateY(-34px); } /* the art lifts to make room for th`
- the goal panel as status: who has each move and what's happening now (the tick meter); a move still waiting on her call says so and points to Needs you, where it's decided, once — [L5686](../../source/src/shell.html#L5686) `.gq-mv.is-track { grid-template-columns: 22px minmax(0, 1fr) auto; cursor: pointer; }`
- Needs you: set a decision aside (it stays on its goal, restorable there) — [L5694](../../source/src/shell.html#L5694) `.nd-x { flex: none; width: 24px; height: 24px; margin-left: -4px; color: var(--mute); opac`
- rows without it keep its space, so every button lines up — [L5696](../../source/src/shell.html#L5696) `.nd-x.is-sp { visibility: hidden; pointer-events: none; } /* rows without it keep its spac`
- a dash she asked North for: first on her Home, in the tiles' language; four tiles divided by full-height lines — [L5700](../../source/src/shell.html#L5700) `.cd { overflow: hidden; }`
- the same 44px the ARR card sits below the band — [L5701](../../source/src/shell.html#L5701) `.cd-in { padding: 44px 0 0; } /* the same 44px the ARR card sits below the band */`
- her morning, split like Sam's: what's hers, what an agent can take (teal), and the morning in ticks at the foot — [L5721](../../source/src/shell.html#L5721) `.nd-h { display: flex; align-items: center; justify-content: space-between; gap: 16px; pad`
- right edge: the rows' buttons (20px inset + the 24px set-aside slot + its 8px gap) — [L5721](../../source/src/shell.html#L5721) `.nd-h { display: flex; align-items: center; justify-content: space-between; gap: 16px; pad`
- an agent-take button grows its own teal from the cursor — [L5726](../../source/src/shell.html#L5726) `.rt-b.is-let > .hv-fill { background: rgba(9,132,134,.1); } /* an agent-take button grows `
- the rest, in one line under the top three: more of hers, and what an agent can take (with the one button that hands them over) — [L5731](../../source/src/shell.html#L5731) `.nd-rest { display: flex; align-items: center; gap: 10px; min-height: 30px; padding: 4px 5`
- a file's front page is its board cover: the cover slide carries the same art under its title; a doc opens on it — [L5740](../../source/src/shell.html#L5740) `.sd.has-art .sd-art { position: absolute; inset: 0; width: 100%; height: 100%; }`
- a call that landed: what came of it, and a plain verdict (teal held; dark red where it cost something) — [L5752](../../source/src/shell.html#L5752) `.nd-v { flex: none; font-size: 13px; line-height: 18px; font-weight: 500; color: #098486; `
- the rest of her morning as one strip of stages: each its ticks and a count; the open one reads navy, the rest recede — [L5761](../../source/src/shell.html#L5761) `.nd-strip { display: flex; align-items: center; gap: 6px; min-height: 40px; margin-top: 6p`
- the ways to go: their own band across the card's foot — [L5807](../../source/src/shell.html#L5807) `.nd-row.is-on .bf-opts { margin: 18px -52px -24px -54px; padding: 12px 16px 16px; gap: 8px`
- Figma's glass: radius 4; refraction and dispersion have no CSS twin — [L5837](../../source/src/shell.html#L5837) `-webkit-backdrop-filter: blur(4px) saturate(1.5); backdrop-filter: blur(4px) saturate(1.5)`
- the light from -45°: lit top-left edge, the far edge in shade — [L5838](../../source/src/shell.html#L5838) `box-shadow: inset 1px 1px 0 rgba(255,255,255,.75), inset -1px -1px 0 rgba(9,53,85,.05), 0 `
- stacked: each fact its label over its figure — [L5846](../../source/src/shell.html#L5846) `.nbo-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 24`
- no close button: anywhere on the card that isn't a control closes it, and the pointer says so — [L5851](../../source/src/shell.html#L5851) `.nbo-head, .nbo-tray { cursor: pointer; } .nbo-opt { cursor: default; }`
- the ways on as buttons that say what they do: the recommended one filled, the rest outlined, the last one opens a line — [L5854](../../source/src/shell.html#L5854) `/* the call's tray, as a routine card's: the row of buttons on the tray's grey, 16 in like`
- the call's tray, as a routine card's: the row of buttons on the tray's grey, 16 in like the paper's text — [L5855](../../source/src/shell.html#L5855) `.nbo-tray .nbo-acts { margin-top: 0; padding: 0; }`
- talking it through, in the card: the thread, then a copy of the main ask bar — [L5857](../../source/src/shell.html#L5857) `.nbo-chat { display: flex; flex-direction: column; gap: 10px; overflow: hidden; }`
- Something else: a small copy of the main ask bar (white, its edge, its corner) with the same round navy send and arrow — [L5866](../../source/src/shell.html#L5866) `.nbo-edit { display: flex; align-items: center; gap: 6px; }`
- the button's right edge lines up with every row's button above and below (the row's 20 + its 24 set-aside slot + 8) — [L5882](../../source/src/shell.html#L5882) `.nbo-opt { position: relative; display: flex; align-items: center; gap: 12px; padding: 12p`
- Figma: #f9f9f9 with a grain image on overlay — [L5884](../../source/src/shell.html#L5884) `background-size: 260px 260px; background-blend-mode: overlay; } /* Figma: #f9f9f9 with a g`
- the actions carry the card: the recommended way lifts off the tray, white, so it's the first thing you see; every button wipes in after its card lands — [L5891](../../source/src/shell.html#L5891) `.nbo-opt.is-rec { background-color: #fff; background-image: none; box-shadow: 0 0 0 0.5px `
- px to px: the card grows from the line to the brief — [L5911](../../source/src/shell.html#L5911) `.nd-sz { overflow: hidden; transition: height .5s cubic-bezier(.22,1,.36,1), opacity .35s `
- the × sits where every row's set-aside × sits — [L5913](../../source/src/shell.html#L5913) `.nbo-r { display: inline-flex; align-items: center; gap: 12px; margin: -6px -12px -6px 0; `
- reach for the ticker while a call is open and it comes back to full: its panel must never show the rows through it — [L5921](../../source/src/shell.html#L5921) `.nd.has-open .nd-ip:hover, .nd.has-open .nd-ip:has(.tp-push) { opacity: 1; } /* reach for `
- while a brief is open, its options are the only buttons — [L5922](../../source/src/shell.html#L5922) `.nd.has-open .nd-row:not(.is-on) .nd-a, .nd.has-open .nd-row:not(.is-on) .nd-x, .nd.has-op`
- the block marks the word while it's written, then lets go — [L5926](../../source/src/shell.html#L5926) `.mb-blk { transition: background-color .6s ease, color .6s ease, padding .6s ease; }`
- its hover pad reaches 8px out; the words stay on the titles — [L5930](../../source/src/shell.html#L5930) `.nd-sub .nd-more { margin: 0 0 0 -8px; } /* its hover pad reaches 8px out; the words stay `
- stamped in: a solid block as it lands, then it lets go to plain text (the type reference) — [L5941](../../source/src/shell.html#L5941) `.nd-stamp, .nbo-fig { display: inline-block; border-radius: 2px; animation: ndStamp 1.3s c`
- what an agent can take: a row like the others; its faces overlap — [L5951](../../source/src/shell.html#L5951) `.nd-faces { position: relative; display: inline-block; width: 22px; height: 22px; } /* two`
- two faces inside the one face column, so the title still starts where every title starts — [L5951](../../source/src/shell.html#L5951) `.nd-faces { position: relative; display: inline-block; width: 22px; height: 22px; } /* two`
- In progress: a ticker strip (label, then label: figure in a well, hairlines between); hover holds it — [L5956](../../source/src/shell.html#L5956) `.tk { position: relative; display: flex; align-items: center; height: 36px; padding: 0 32p`
- the header's own bottom edge, card edge to card edge — [L5956](../../source/src/shell.html#L5956) `.tk { position: relative; display: flex; align-items: center; height: 36px; padding: 0 32p`
- its own layer: the panel that grows up out of a ticker item covers the rows, never shows them through — [L5957](../../source/src/shell.html#L5957) `.nd-ip { position: relative; z-index: 2; margin: 26px 0 -24px; } /* its own layer: the pan`
- the one you're on stays; the rest fall back — [L5969](../../source/src/shell.html#L5969) `.tk-run.is-held .tk-c:not(.is-on) { opacity: .3; } /* the one you're on stays; the rest fa`
- the panel the item grows into: the Watching dropdown's surface — [L5972](../../source/src/shell.html#L5972) `.tk-run { position: relative; z-index: 1; }`
- opened, the list above says it all: the strip keeps only its label — [L5976](../../source/src/shell.html#L5976) `.tk.is-open .tk-run { opacity: 0; pointer-events: none; } /* opened, the list above says i`
- a look over the shoulder of one piece of work (the ticker's panel, and a row of the list opened) — [L5980](../../source/src/shell.html#L5980) `.pk { display: flex; flex-direction: column; gap: 10px; white-space: normal; font-size: 13`
- reach for something in progress and the calls on you step back, so the panel reads on its own — [L5992](../../source/src/shell.html#L5992) `.nd .nd-swap { transition: opacity .35s cubic-bezier(.22,1,.36,1); }`
- what it's doing now, thinking: a light passes through the words, the way Claude shows it's working — [L5995](../../source/src/shell.html#L5995) `.pk-think { flex: 1; min-width: 0; color: #5f6d79; } /* the step being worked on; its lett`
- the step being worked on; its letters take a highlight in turn (LetterShine) — [L5995](../../source/src/shell.html#L5995) `.pk-think { flex: 1; min-width: 0; color: #5f6d79; } /* the step being worked on; its lett`
- the steps, folded under the toggle: one row each, the way Claude lists what it did — [L6007](../../source/src/shell.html#L6007) `.pk-st { margin: 0 -8px; padding: 0; list-style: none; overflow: hidden; }`
- In progress, taking over the header's list — [L6026](../../source/src/shell.html#L6026) `.nd-swap.is-swap { transition: height .5s cubic-bezier(.22,1,.36,1); overflow: hidden; }`
- 52: the status ends on the buttons' edge — [L6036](../../source/src/shell.html#L6036) `.pl-in { position: relative; display: flex; align-items: center; gap: 12px; min-height: 44`
- Meetings: the meetings on the left (by kind, cadence and next date); the latest one on the right, read like a short memo: the date as its title, a few plain sentences of what it was about, then Decided, Since then, Next time. Type, hairlines, faces and space, as on Home and Files. Two sizes for everything but the title and the story: 14 and 13 — [L6046](../../source/src/shell.html#L6046) `.mg-grid { display: grid; grid-template-columns: 244px minmax(0, 1fr); gap: 48px; margin: `
- the list: Home's board list, selection grows from where you clicked, hover from the cursor — [L6049](../../source/src/shell.html#L6049) `.mg-nav { display: flex; flex-direction: column; gap: 20px; } /* sticky makes its own laye`
- sticky makes its own layer: lift it, so its hover tip sits over the recap, not under it — [L6049](../../source/src/shell.html#L6049) `.mg-nav { display: flex; flex-direction: column; gap: 20px; } /* sticky makes its own laye`
- a label, not a heading: it sits behind the names — [L6050](../../source/src/shell.html#L6050) `.mg-nav h4 { margin: 0 0 4px; padding-left: 12px; font-size: 11px; line-height: 16px; font`
- title row centred on the toggle (y 381), the line the calendar header sits on — [L6062](../../source/src/shell.html#L6062) `.mg-grid:not(.is-cal) .mg-rc-h { position: sticky; top: 0; z-index: 5; margin: -16px -12px`
- the links' fills sit in the gap; the last one's text ends on the right edge — [L6067](../../source/src/shell.html#L6067) `.mg-rc-acts { display: flex; align-items: center; gap: 16px; flex: none; } /* the links' f`
- the space after the colon, whether the date is a plain line or the week dropdown — [L6070](../../source/src/shell.html#L6070) `.mg-rc-top { display: flex; align-items: center; flex-wrap: wrap; column-gap: 7px; } /* th`
- the hover fill hugs the date; its padding sits inside the gap so the text lands 7px after the colon either way — [L6072](../../source/src/shell.html#L6072) `.mg-rc-top .mg-d.is-btn { margin-left: -8px; padding: 0 8px; } /* the hover fill hugs the `
- who was there · how long · what was said · the ones before: links on the title's second line, each opens in place under it. The hover and open state is a fill, never a stroke; the fill's padding sits in the row gap so the text keeps the 16px rhythm — [L6081](../../source/src/shell.html#L6081) `.mg-rc-l { display: inline-flex; align-items: center; gap: 10px; height: 28px; margin: 0 -`
- a decision with a source: its row opens to the moment it was made; the minute sits on the right edge, like a task's due — [L6085](../../source/src/shell.html#L6085) `.mg ul.mg-dec.has-src { margin: 0 -10px; }`
- the moment: the line it came from in ink, the lines either side quiet; then the one way into the whole transcript — [L6094](../../source/src/shell.html#L6094) `.mg-mo { display: flex; flex-direction: column; gap: 4px; padding: 2px 10px 12px 40px; }`
- the task quote's own padding is the block's here — [L6096](../../source/src/shell.html#L6096) `.mg-q .mg-mo p { padding: 0; } /* the task quote's own padding is the block's here */`
- the transcript inside the meeting: under the title, Back to recap where the links were. The recap stays mounted under it, so coming back it's as you left it, without arriving again — [L6105](../../source/src/shell.html#L6105) `.mg-txin { margin-top: 20px; }`
- nothing pops on: the transcript lifts in like a meeting does, outward from the line you came for; the title, the line under it and the card's bar swap with the same lift; coming back, the recap fades up where it was — [L6108](../../source/src/shell.html#L6108) `@keyframes mgSwap { from { opacity: 0; transform: translateY(4px); } }`
- in the calendar's card, reading the transcript pins the title and Back under the card's bar, as the list does — [L6115](../../source/src/shell.html#L6115) `.mg-full .mg-rc.is-tx .mg-rc-h { position: sticky; top: 70px; z-index: 7; margin: 0 -12px;`
- the transcript file: its parts down the left with search over them, the lines on the right at reading width — [L6122](../../source/src/shell.html#L6122) `.tx { display: grid; grid-template-columns: 188px minmax(0, 64ch); gap: 40px; align-items:`
- your tasks first, under a quiet label — [L6143](../../source/src/shell.html#L6143) `.mg-ts-l { margin: 10px 0 2px; font-size: 13px; line-height: 20px; color: var(--mute); }`
- notes on a task: under the line it came from; @ brings up people and agents — [L6146](../../source/src/shell.html#L6146) `.mg-note { padding: 0 10px 8px 40px; font-size: 13px; line-height: 19px; color: var(--ink)`
- the field's 10px padding puts its text on the quote's edge — [L6148](../../source/src/shell.html#L6148) `.mg-mn { position: relative; display: flex; margin: 0 10px 12px 30px; } /* the field's 10p`
- the same width as everything under it — [L6156](../../source/src/shell.html#L6156) `.mg-story { margin: 14px 0 0; font-size: 16px; line-height: 26px; color: var(--navy); text`
- to confirm: Home's Needs you rows; the line North heard under each, then not needed / confirm on the right edge — [L6164](../../source/src/shell.html#L6164) `.mg-asks { overflow: hidden; }`
- since then: box (yours) or ring (an agent's, it fills itself) · what · who · when; the line it came from opens under it — [L6174](../../source/src/shell.html#L6174) `.mg ul.mg-ts { margin: 0 -10px; }`
- list rules run the full row, from the checkbox, number or face to the far edge: never starting at the text — [L6177](../../source/src/shell.html#L6177) `.mg-t + .mg-t::before { content: ""; position: absolute; left: 10px; right: 10px; top: 0; `
- the @ list hangs below the field; the open animation is long done by the time you type — [L6191](../../source/src/shell.html#L6191) `.mg-q { overflow: hidden; } .mg-q:focus-within { overflow: visible; } /* the @ list hangs `
- next time: numbered; then the doc or the deck — [L6195](../../source/src/shell.html#L6195) `.mg-ag li { position: relative; display: flex; align-items: flex-start; gap: 12px; padding`
- the date menu: grows out of the title it belongs to and holds it, on the menus' dial — [L6205](../../source/src/shell.html#L6205) `.mg-dd { position: relative; z-index: 3; }`
- People and Previous meetings: the same menu, grown out of a link on the title's second line. The link keeps its own negative margin, so the menu (left -8px) starts at the link's fill and covers it, as the date's did — [L6214](../../source/src/shell.html#L6214) `.mg-dd-l { display: inline-flex; }`
- on the right edge the menu grows leftward out of its link — [L6219](../../source/src/shell.html#L6219) `.mg-dd-l.is-right .mg-dd-m { left: auto; right: -8px; animation-name: mgUnitR; } /* on the`
- faces line up with the link's faces — [L6227](../../source/src/shell.html#L6227) `.mg-dd-r { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 10px 0 4`
- a person you can chat with: the row is the button — [L6228](../../source/src/shell.html#L6228) `.mg-dd-s > button.mg-dd-r { gap: 8px; padding: 0 10px 0 4px; } /* a person you can chat wi`
- each person, a rule across the menu, then everyone — [L6229](../../source/src/shell.html#L6229) `.mg-dd-s > .mg-dd-all { gap: 8px; padding: 0 10px 0 4px; margin-top: 4px; } /* each person`
- a meeting arrives in reading order; backwards only, so a step confirmed into Since then travels — [L6235](../../source/src/shell.html#L6235) `.mg-rc :is(.mg-rc-h, .mg-story, .mg-rc-tx, h3, .mg-dec li, .mg-t, .mg-a, .mg-ag li, .mg-ma`
- the panel: the strip's top line pushing up (the Watch dropdown's shape, turned over) — [L6240](../../source/src/shell.html#L6240) `.tp-push { position: absolute; bottom: calc(100% - 0.5px); z-index: 3; --tp-line: rgba(9,5`
- the last 44px is the item itself — [L6243](../../source/src/shell.html#L6243) `.tp-push .pk > * { animation: pkIn .42s cubic-bezier(.32,.72,0,1) both; animation-delay: .`
- quiet: it says what's moving, it doesn't ask for you — [L6244](../../source/src/shell.html#L6244) `.tk-l { font-size: 11px; line-height: 14px; font-weight: 500; letter-spacing: .06em; text-`
- leadership's header holds; the page slides up over it — [L6264](../../source/src/shell.html#L6264) `.content:has(.lead-head)::before { display: none; }`
- Meetings: the left column (List / Calendar on top), and the calendar card. One shape for every mark: a rounded rectangle (8px on dates and meetings, 6px on rows), never a circle beside a square — [L6283](../../source/src/shell.html#L6283) `.mg-left { position: sticky; top: 16px; z-index: 4; display: flex; flex-direction: column;`
- sticky makes its own layer: lifted, so what opens from it sits over the right — [L6283](../../source/src/shell.html#L6283) `.mg-left { position: sticky; top: 16px; z-index: 4; display: flex; flex-direction: column;`
- centred on the calendar's header row: card padding 16 + (row 40 − seg 28) / 2 − the 1px the card sits lower; same in List so the toggle never moves when pressed — [L6284](../../source/src/shell.html#L6284) `.mg-left > .seg { align-self: flex-start; margin: 23px 0 0 12px; } /* centred on the calen`
- pinned: toggle centred on the stuck title row (pad 12 + line 24/2 = 24 from the top; seg 23 + 28/2 = 37, so −13) — [L6285](../../source/src/shell.html#L6285) `.mg-grid:not(.is-cal) .mg-left { top: -13px; } /* pinned: toggle centred on the stuck titl`
- pinned: toggle centred on the calendar's pinned header row (16 + 40/2 = 36; 37 − 36 = −1) — [L6286](../../source/src/shell.html#L6286) `.mg-grid.is-cal .mg-left { top: -1px; gap: 24px; } /* pinned: toggle centred on the calend`
- set apart from the kinds by a full-width rule — [L6293](../../source/src/shell.html#L6293) `.mg-kinds .mg-wkend { margin-top: 12px; padding-top: 12px; border-top: 0.5px solid var(--l`
- hidden: the swatch goes quiet, the name greys — [L6298](../../source/src/shell.html#L6298) `.mg-kinds .is-off i { background: rgba(9,53,85,.07); } /* hidden: the swatch goes quiet, t`
- the calendar runs to the card's edges: the card is its frame — [L6301](../../source/src/shell.html#L6301) `.mg-calc > .surface { border-radius: 8.2px; padding: 16px 0 0; } /* the calendar runs to t`
- the header carries the rule under it, so it stays when the header pins on scroll — [L6303](../../source/src/shell.html#L6303) `.mg-calc-h { position: sticky; top: 0; z-index: 9; box-shadow: 0 0.5px 0 var(--line); just`
- scrolled into a long week or a meeting, the way back and the dates stay — [L6303](../../source/src/shell.html#L6303) `.mg-calc-h { position: sticky; top: 0; z-index: 9; box-shadow: 0 0.5px 0 var(--line); just`
- a way back is an arrow, like Back to recap — [L6309](../../source/src/shell.html#L6309) `.mg-crumb { display: inline-flex; align-items: center; gap: 6px; /* a way back is an arrow`
- the date is the picker: a month grows out of it — [L6312](../../source/src/shell.html#L6312) `.mg-dp { position: relative; }`
- the button sits over this, so the month reads as grown from it — [L6320](../../source/src/shell.html#L6320) `.mg-dp-m::before { content: ""; position: absolute; inset: 0 0 auto; height: 40px; } /* th`
- the grid sits in its own rounded frame, so the calendar has the same corners as the meetings in it — [L6336](../../source/src/shell.html#L6336) `.mg-frame { position: relative; z-index: 0; overflow: clip; border-radius: 0 0 8.2px 8.2px`
- clip, not hidden: the date row can still stick — [L6336](../../source/src/shell.html#L6336) `.mg-frame { position: relative; z-index: 0; overflow: clip; border-radius: 0 0 8.2px 8.2px`
- the weekday a quiet label, the date the thing you read — [L6342](../../source/src/shell.html#L6342) `.mg-cg-dh { height: 40px; display: flex; align-items: center; gap: 5px; padding: 0 12px; b`
- day and date one size, one weight: the wash marks today — [L6344](../../source/src/shell.html#L6344) `.mg-cg-dh b { font: inherit; color: var(--navy); font-variant-numeric: tabular-nums; } /* `
- today: a cool wash down its column, the hour lines still showing — [L6345](../../source/src/shell.html#L6345) `.mg-cg-dh.is-today, .mg-cg-c.is-today { background-color: rgba(74,134,178,.06); } /* today`
- the bars' grain: a surface, not a flat swatch — [L6355](../../source/src/shell.html#L6355) `.mg-ev::after, .mg-chip::after { content: ""; position: absolute; inset: 0; border-radius:`
- month: weekdays, a line around every day; today washed and marked as in the week — [L6365](../../source/src/shell.html#L6365) `.mg-mo-h, .mg-mo-r { display: grid; grid-template-columns: repeat(var(--cols, 5), minmax(0`
- seven across, a day is narrow: the name keeps the room, the time is a click away — [L6372](../../source/src/shell.html#L6372) `@container (max-width: 150px) { .mg-chip span { display: none; } } /* seven across, a day `
- each view's meetings arrive on their own, a short stagger left to right, top to bottom; leaving, they go with their view — [L6378](../../source/src/shell.html#L6378) `@keyframes mgEvIn { from { opacity: var(--ev-op, 0); transform: translateY(-100%); clip-pa`
- each meeting slides down out from behind the line above its slot: it moves, but is only ever seen below its own top edge (the clip moves up exactly as far as the block moves down) — [L6378](../../source/src/shell.html#L6378) `@keyframes mgEvIn { from { opacity: var(--ev-op, 0); transform: translateY(-100%); clip-pa`
- tuned live in DialKit: Meetings · calendar — [L6379](../../source/src/shell.html#L6379) `.mg-calc-v :is(.mg-ev, .mg-chip) { animation: mgEvIn var(--ev-dur, .25s) var(--ev-ease, cu`
- the days outside the month stay out of focus — [L6382](../../source/src/shell.html#L6382) `.mg-mo-c.is-out .mg-chip { opacity: .3; } /* the days outside the month stay out of focus `
- a kind switched off: its meetings close back up the way they came, sliding up behind the line above their slot; a month chip then folds its row away so the ones under it close the gap. Switched back on, they slide down again — [L6387](../../source/src/shell.html#L6387) `@keyframes mgEvOut { from { opacity: var(--ev-from, 1); transform: none; clip-path: inset(`
- they arrive already dimmed: fading up to .3, never to full and back — [L6393](../../source/src/shell.html#L6393) `.mg-calc-v .mg-mo-c.is-out .mg-chip { --ev-from: .3; } /* they arrive already dimmed: fadi`
- a meeting opened: its block, grown to the frame — [L6398](../../source/src/shell.html#L6398) `.mg-ev > .hv-fill, .mg-chip > .hv-fill { border-radius: 4px; } /* meetings are nearly squa`
- meetings are nearly square: their hover too — [L6398](../../source/src/shell.html#L6398) `.mg-ev > .hv-fill, .mg-chip > .hv-fill { border-radius: 4px; } /* meetings are nearly squa`
- clip, so the recap's name bar can still pin inside it — [L6399](../../source/src/shell.html#L6399) `.mg-full { position: absolute; z-index: 11; overflow: clip; } /* clip, so the recap's name`
- the recap arrives in the chart card's stagger: .08s in, 22ms apart, a 6px rise out of a little blur — [L6402](../../source/src/shell.html#L6402) `@keyframes mgOpenIn { from { opacity: 0; transform: translateY(6px); filter: blur(3px); } `
- closing: the body goes first, the title stays to shrink back — [L6405](../../source/src/shell.html#L6405) `.mg-full.is-closing .mg-rc > :not(.mg-rc-h), .mg-full.is-closing .mg-rc-sub, .mg-full.is-c`
- a chat with people is titled by them — [L6409](../../source/src/shell.html#L6409) `.ch-ppl { display: inline-flex; align-items: center; gap: 8px; min-width: 0; } .ch-ppl b {`
- Agents: the teams (Figma 166:950). Title row, the strip of seven teams, then the team's photo (left, with the lead and the three talk buttons under it) and their routines and live work (right, 32px across) · — [L6413](../../source/src/shell.html#L6413) `/* the Agents page is the team on white: no header, no band; the strip of teams starts whe`
- the Agents page is the team on white: no header, no band; the strip of teams starts where a title would (46px down) — [L6414](../../source/src/shell.html#L6414) `.main:has(.agt) { background-color: #fff; background-image: none; }`
- on a short screen the photo gives up height (cropped from the sides, it still covers) so the lead and the buttons stay in view — [L6430](../../source/src/shell.html#L6430) `.agt-stage.is-on { cursor: pointer; }`
- the team, standing on the page: an art space 1400 × 790, scaled into the stage; each character is its own layer — [L6432](../../source/src/shell.html#L6432) `.agt-art { position: absolute; left: 0; top: 0; transform-origin: 0 0; pointer-events: non`
- the one you're on is the one in colour — [L6435](../../source/src/shell.html#L6435) `.agt-fig.is-dim { filter: saturate(.35) brightness(1.05); } /* the one you're on is the on`
- who you're on: grows out of the cursor, above their head — [L6443](../../source/src/shell.html#L6443) `/* glass: navy frosted over the team (they show through, blurred), a hairline of light on `
- glass: navy frosted over the team (they show through, blurred), a hairline of light on its edge; no drop shadow — [L6444](../../source/src/shell.html#L6444) `.agt-card { position: absolute; z-index: 3; padding: 8px 11px 9px; border-radius: 8px; poi`
- Routines and Right now are two cards: a faint navy tint on the white page (no stroke, no shadow), so what repeats and what's running read as two different things at a glance. Rows sit 8px in from the card's edge; their hover pill and dividers too — [L6459](../../source/src/shell.html#L6459) `.agt-sec + .agt-sec { margin-top: 28px; }`
- the section's head: its label, and on the same line the way to add one — [L6461](../../source/src/shell.html#L6461) `.agt-sh { display: flex; align-items: center; justify-content: space-between; gap: 12px; m`
- the title reads like its add button — [L6462](../../source/src/shell.html#L6462) `.agt-sh .agt-lb { margin: 0; font-size: 12px; line-height: 16px; font-weight: 500; color: `
- the North card: a paper face in the warm well; the well shows below it as the card's footer — [L6466](../../source/src/shell.html#L6466) `.agt-card2 { display: flex; flex-direction: column; width: 100%; padding: 1px; border: 0; `
- the ticks say how far; the step says where — [L6481](../../source/src/shell.html#L6481) `.agt-cb .pk-pr b { display: none; } /* the ticks say how far; the step says where */`
- a job card is a column: its head (mark, title, the step it's on), then, open, the job itself across the whole face — [L6484](../../source/src/shell.html#L6484) `.agt-card2[aria-expanded] .agt-cf { flex-direction: column; align-items: stretch; gap: 0; `
- inside the card the chart keeps to the face (the card clips) — [L6491](../../source/src/shell.html#L6491) `.agt-cv .jw-viz { margin: 0; } /* inside the card the chart keeps to the face (the card cl`
- the steps: done ones ticked and quiet, the one it's on in navy with what it's doing inside it, the rest waiting — [L6507](../../source/src/shell.html#L6507) `.agt-steps { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: colum`
- the talk about the job: who said it, then what they said; your lines and theirs read the same, the name tells them apart — [L6517](../../source/src/shell.html#L6517) `.agt-talk { display: flex; flex-direction: column; gap: 8px; margin: 0 -14px; padding: 14p`
- the rest of the lead's work, opened in place: grouped, one line each, where it stands on the right — [L6529](../../source/src/shell.html#L6529) `.agt-all { overflow: hidden; } .agt-all > .agt-tiles { padding-top: 16px; } /* the tiles' `
- the tiles' own gap, above the first — [L6529](../../source/src/shell.html#L6529) `.agt-all { overflow: hidden; } .agt-all > .agt-tiles { padding-top: 16px; } /* the tiles' `
- under the lead: what the team is for, and who does what (each one opens K's bubble to them) — [L6538](../../source/src/shell.html#L6538) `.agt-about { margin: 4px 0 0; max-width: 560px; font-size: 13px; line-height: 19px; color:`
- one across: the column is 341 wide — [L6548](../../source/src/shell.html#L6548) `.agt-tiles { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; } /* one acr`
- a card for work with no picture yet (an agent's job, a routine): its mark beside the title, nothing behind it — [L6554](../../source/src/shell.html#L6554) `.wk-jt { gap: 6px; align-self: start; }`
- under the title, not under the mark — [L6559](../../source/src/shell.html#L6559) `.wk-jt .wk-tt { padding-left: 28px; } /* under the title, not under the mark */`
- hover grows from the cursor, 8px around — [L6560](../../source/src/shell.html#L6560) `.wk-jt { position: relative; margin: -8px; padding: 8px; border-radius: 8px; } .wk-jt > * `
- one of a lead's agents in the chat: their animal as the face (the top of their cutout) — [L6585](../../source/src/shell.html#L6585) `.ag-orb.sub-face { width: 18px; height: 18px; border-radius: 50%; background-color: #f3f1e`
