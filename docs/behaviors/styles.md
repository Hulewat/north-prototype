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

- phones: the North mark (one floating mark, the way around: tap to talk, hold for voice, swipe between North, Work and Agents, the names sliding under it like a camera's mode dial) and the drawer (from the menu button at the top left). Glass, not white: the page shows through, a hairline edges it — [L284](../../source/src/shell.html#L284) `.nm, .nm-scrim, .pn-menu, .pd, .pd-veil { display: none; }`
- under the menu button (10 + 40), with 14 of air — [L287](../../source/src/shell.html#L287) `.content, .content.ch-page { padding-top: calc(64px + env(safe-area-inset-top, 0px)); } /*`
- the drawer: every place, the teams, then your conversations — [L306](../../source/src/shell.html#L306) `.pd-veil { position: fixed; inset: 0; z-index: 79; display: block; background: rgba(9,22,3`
- DialKit spotlight: hovering a control outlines what it moves — [L324](../../source/src/shell.html#L324) `.dial-spot { outline: 1.5px dashed var(--coral) !important; outline-offset: 3px; border-ra`

### key metrics (2×2) + "you" column — 840 / 263 grid, 2 × 189 + 16 = 394 tall

- key metrics (2×2) + "you" column — 840 / 263 grid, 2 × 189 + 16 = 394 tall — [L334](../../source/src/shell.html#L334) `.top { position: relative; margin-top: 56px; display: grid; grid-template-columns: minmax(`

### opened key metric: fills the 1119 × 394 row

- opened key metric: fills the 1119 × 394 row — [L379](../../source/src/shell.html#L379) `.card.mopen { position: absolute; z-index: 6; padding: 0; display: block; background: none`

### one tile per metric (closed in its slot, open across the row)

- one tile per metric (closed in its slot, open across the row) — [L440](../../source/src/shell.html#L440) `.mtile { position: absolute; cursor: pointer; outline: none; }`
- hover cards for dots: sit right on the dot, with a little caret pointing at it — [L458](../../source/src/shell.html#L458) `.mo-seg-bar s { cursor: default; transition: transform .2s; }`
- description: tight to the label it explains, caret pointing down at it — [L468](../../source/src/shell.html#L468) `.mtile .mo-tip { left: 20px; bottom: calc(100% - 14px); width: auto; max-width: 340px; pad`

### Company Health (Figma "Company Health · v8", 721:1043). Card y − 65 = scroll y.

- Company Health (Figma "Company Health · v8", 721:1043). Card y − 65 = scroll y. — [L472](../../source/src/shell.html#L472) `.home-page { display: flex; flex-direction: column; }`
- docked copy: fills the top bar on Company Health, on the same 32 / 43 content edges as the page — [L490](../../source/src/shell.html#L490) `.safe-note { padding: 24px; font-size: 13px; color: var(--ink); } .safe-note button { marg`
- the company score in its ring (the heatmap's ring, drawn big): the number centred in the ring's hole, the title under it — [L495](../../source/src/shell.html#L495) `.ch-96r { width: 176px; height: 176px; margin-left: 11px; line-height: 0; } /* the ring's `
- the ring's outer edge on the title's left edge (h1: 11px) — [L495](../../source/src/shell.html#L495) `.ch-96r { width: 176px; height: 176px; margin-left: 11px; line-height: 0; } /* the ring's `
- sized to sit inside the ticks with room, as in Seth's reference — [L497](../../source/src/shell.html#L497) `.ch-sr-n { font-size: 80px; font-weight: 400; letter-spacing: -0.03em; } /* sized to sit i`
- one weight throughout; the next step is a quiet link with an arrow that steps forward on hover — [L503](../../source/src/shell.html#L503) `.ch-north-go { display: inline-flex; align-items: center; gap: 4px; color: var(--navy); fo`
- agenda ↔ heatmap: hovering one lights its match in the other — [L507](../../source/src/shell.html#L507) `.hm-cell, .hm-cat { transition: opacity .25s cubic-bezier(.22,1,.36,1), background .45s cu`
- the heatmap leads the page, in a thin-line container: title + key on top, a rule, then the lanes and their squares — [L512](../../source/src/shell.html#L512) `.ch-co .ch-hm { margin-top: 40px; border: 1px solid var(--line); border-radius: 12px; padd`
- 40 from the title to the band's edge (355), then 32 to the filters: the same as Home's band to its first card — [L516](../../source/src/shell.html#L516) `.ch-co .ch-filters { margin-top: 72px; } /* 40 from the title to the band's edge (355), th`
- ARR card v2: number on top, chart across the full width, the two stats in a row underneath — [L537](../../source/src/shell.html#L537) `.arrc-s2 { position: relative; flex: 1; border-radius: 8.2px; display: flex; flex-directio`

### North chat

- the same glass card as the page itself (.main): white at --glass-a, blurred, #e8e8e8 hairline — [L585](../../source/src/shell.html#L585) `background: rgba(255,255,255,var(--glass-a, .59)); -webkit-backdrop-filter: blur(var(--gla`
- opacity is the motion's alone: a CSS transition on it made every fade lag and smear — [L588](../../source/src/shell.html#L588) `.chat-shell { transition: background-color .35s, border-color .35s, box-shadow .35s; } /* `
- bar: just the field and suggestions over the blurred page — [L590](../../source/src/shell.html#L590) `.chat-shell.is-bar { background: transparent; border-color: transparent; box-shadow: none;`
- docked: a sibling of the page card, same edge, no lift — [L598](../../source/src/shell.html#L598) `.chat-shell.is-dock { box-shadow: none; }`
- docked: the sidebar folds to its rail and the page steps aside — [L607](../../source/src/shell.html#L607) `.app { transition: grid-template-columns .4s cubic-bezier(.32,.72,0,1); }`
- rail: one 1px icon per section (its items fly out on hover), no dividers, no open lists — [L621](../../source/src/shell.html#L621) `.rail-cat { display: none; position: relative; width: 40px; height: 36px; margin-top: 2px;`
- hover: a soft tint, the mark rises out of its arch (as in the sidebar), and the blues wash across the words — [L640](../../source/src/shell.html#L640) `.tip-ask:hover { background-color: rgba(74,134,178,.07); }`
- chart rules size every svg in the plot to 100% — [L646](../../source/src/shell.html#L646) `.tip-ask .north-logo { flex: none; width: 14px !important; height: 14px !important; } /* c`
- docked: the page steps aside rather than being covered — [L662](../../source/src/shell.html#L662) `.chat-head { flex: none; display: flex; align-items: center; gap: 9px; height: 52px; paddi`
- chart cards in chat (Figma: Fia charts · chat set) — [L763](../../source/src/shell.html#L763) `/* chat chart cards — Figma 733:325166 (card 556 · inset 20 · tray 80) */`
- chat chart cards — Figma 733:325166 (card 556 · inset 20 · tray 80) — [L764](../../source/src/shell.html#L764) `.cc { position: relative; container: cc / inline-size; border: 0.5px solid #d3d3d3; border`
- the tray sits under the chart: hairline, then four stacked inner shadows (Figma Action frame) — [L804](../../source/src/shell.html#L804) `.cc-tray { display: flex; align-items: center; justify-content: space-between; gap: 16px; `
- full screen: the card takes over the page's own card (.main), same edge and radius, no veil — [L826](../../source/src/shell.html#L826) `.cc-full { position: fixed; z-index: 59; overflow: hidden; background: #fefbf9; border: 1p`
- a table answer: the family table in the card; a row opens in the same card, with a way back — [L857](../../source/src/shell.html#L857) `.cc.is-table .cc-more.is-in { margin-top: 8px; }`
- the pop-out chat: resize from any edge or corner — [L874](../../source/src/shell.html#L874) `.chat-fr { position: absolute; z-index: 6; }`
- the chat riding the sidebar as it folds or opens: its left edge and width on the sidebar's own transition (.4s, same curve) — [L883](../../source/src/shell.html#L883) `.chat-shell.side-follow { left: var(--fl) !important; width: var(--fw) !important; transit`
- the crumbs' box spans the bar, over the docked ask field: only what's inside it takes clicks — [L887](../../source/src/shell.html#L887) `.topbar-crumbs { pointer-events: none; } .topbar-crumbs > * { pointer-events: auto; }`
- the build-in drives colour every frame; a CSS lag on top makes each square ease on its own — [L928](../../source/src/shell.html#L928) `.hm.is-building .hm-cell, .hm.is-building .hm-cat { transition: none; } /* the build-in dr`
- transposed: lanes across the top, their metrics down each column — [L931](../../source/src/shell.html#L931) `.hm.hm-t { --hw: 180px; display: grid; grid-template-columns: var(--hw) repeat(5, minmax(0`
- a lane per row: its name and score, then its five metrics across (--hw = HW in health.jsx) — [L931](../../source/src/shell.html#L931) `.hm.hm-t { --hw: 180px; display: grid; grid-template-columns: var(--hw) repeat(5, minmax(0`
- on the values' line in the squares beside it — [L937](../../source/src/shell.html#L937) `.hm-h-bar { position: absolute; left: 0; right: 24px; bottom: 17px; display: flex; align-i`
- hover a category: an arrow slides in after its name (it opens that lane's outcome metric) — [L944](../../source/src/shell.html#L944) `.hm-h-t { justify-content: flex-start; gap: 4px; align-items: center; }`
- while a square is still pale, its (possibly cream) type waits — [L964](../../source/src/shell.html#L964) `.hm-cell > * { opacity: var(--txt-o, 1); } /* while a square is still pale, its (possibly `
- accent heatmap: paper tile, a short status bar on the left edge, % behind in the status ink — [L967](../../source/src/shell.html#L967) `.hm-cell.is-accent::before { content: ""; position: absolute; left: 0; top: 14px; bottom: `
- taller, so the key gets noticed up by the title — [L975](../../source/src/shell.html#L975) `.hm-key-s i { display: block; width: 50px; height: 8px; border-radius: 2px; } /* taller, s`

### scoreboard tiles (home key-metric tile, closed shows the preview chart)

- scoreboard tiles (home key-metric tile, closed shows the preview chart) — [L1000](../../source/src/shell.html#L1000) `.sgrid-wrap { position: relative; margin-top: 9px; }`

### heatmap square opened: the home open card, grown out of the square

- heatmap square opened: the home open card, grown out of the square — [L1004](../../source/src/shell.html#L1004) `.hx { cursor: default; }`
- rest-of-lane rows: name, value and % each in their own column so the numbers line up — [L1022](../../source/src/shell.html#L1022) `.hx .mo-mv { display: grid; grid-template-columns: 7px minmax(0, 1fr) 62px 58px; column-ga`

### what to talk about: one card of rows; hover grows from the cursor, a row opens in place

- what to talk about: one card of rows; hover grows from the cursor, a row opens in place — [L1034](../../source/src/shell.html#L1034) `.talk { margin-top: 64px; }`

### metric page — one agenda item given the whole page

- metric page — one agenda item given the whole page — [L1077](../../source/src/shell.html#L1077) `.mp .ch-head.mp-head { margin-top: 40px; height: 196px; }`

### department page — same header, filters and parts as Company Health

- department page — same header, filters and parts as Company Health — [L1109](../../source/src/shell.html#L1109) `.dp-crumb { position: absolute; left: 11px; top: -36px; display: flex; gap: 8px; align-ite`

### the page beside a docked chat (or any narrow window): sized by the page's own width, not the screen's

- the page beside a docked chat (or any narrow window): sized by the page's own width, not the screen's — [L1152](../../source/src/shell.html#L1152) `@container pg (max-width: 1120px) {`
- heatmap: 7 lanes at ~120px each — smaller type, the % flag only on hover (the colour already says it) — [L1158](../../source/src/shell.html#L1158) `.hm-t .hm-head { padding: 13px 16px 0 0; }`
- Home: the "you" column keeps a readable width; the key metrics give way — [L1169](../../source/src/shell.html#L1169) `.top { grid-template-columns: minmax(0, 1fr) 248px; }`
- the sidebar's Ask North row is where chat lives when it's closed — [L1188](../../source/src/shell.html#L1188) `.chat-open .nav-row.is-ask { background: #fff; box-shadow: 0 1px 2px rgba(9,53,85,.06), 0 `
- North's mark (wordmark + Ask North). Hover on Ask North: the spokes push out one after another and come back; the chevron lifts — [L1191](../../source/src/shell.html#L1191) `.north-logo { display: block; overflow: visible; }`
- Ask North (half mark): on hover the spokes rise a step out of the arch, like the sun clearing the horizon — [L1194](../../source/src/shell.html#L1194) `.nl-sun { transition: transform .45s cubic-bezier(.34, 1.4, .64, 1); }`
- slow and wide: the colour rises through the word like light through glass, rests, and comes round again — never a streak. It lives on a copy of the label laid over the real one, so the real text never changes: on leave the copy just fades out (no snap of the text's own colour, so no blink) — [L1209](../../source/src/shell.html#L1209) `.nav-row.is-ask .nav-label { position: relative; }`
- starts the moment you hover: the colour is already at the word's edge, passes through it, then rests before the next pass — [L1216](../../source/src/shell.html#L1216) `@keyframes nm-text { 0% { background-position: 92% 0; } 45%, 100% { background-position: 8`
- ring hover: each wedge of the part grows outward from its inner edge, in a clockwise ripple; the key row shows share · owner; the rest steps back — [L1222](../../source/src/shell.html#L1222) `.cc-ring-part { transition: opacity .2s; cursor: pointer; }`
- a chat chart outside its card: in a pinned Home tile (open) and as that tile's preview (closed) — [L1232](../../source/src/shell.html#L1232) `.cc-embed { position: relative; width: 100%; }`

### chat card pass: dots only behind the graph, the breakdown is plain; every divider runs edge to edge; the small rows line up

- chat card pass: dots only behind the graph, the breakdown is plain; every divider runs edge to edge; the small rows line up — [L1251](../../source/src/shell.html#L1251) `.cc { --pad: 20px; }`
- Home's ask field is the chat's front door; while the chat is open it folds away (and its scrolled, docked copy hides) — [L1301](../../source/src/shell.html#L1301) `.home-ask { display: grid; grid-template-rows: 1fr; transition: grid-template-rows .45s cu`
- keep the composer's top margin inside its slot (it sat in a flex column before the fold wrapper) — [L1303](../../source/src/shell.html#L1303) `.home-ask .ask-slot { display: flow-root; } /* keep the composer's top margin inside its s`
- the Home's ask gives way only to the bare field it turns into; with a conversation up (popped out, docked, full) the page underneath stays whole: greeting and ask in place — [L1306](../../source/src/shell.html#L1306) `/* In progress takes the header: the ask bar folds away the same way it does for the chat `
- In progress takes the header: the ask bar folds away the same way it does for the chat — [L1307](../../source/src/shell.html#L1307) `.home-page.is-ip .home-ask { grid-template-rows: 0fr; opacity: 0; filter: blur(4px); point`
- the close sits on the buttons' edge (1089 at 1440): 876 is the list column, less its 52 — [L1308](../../source/src/shell.html#L1308) `.hello-ip { display: flex; align-items: center; justify-content: space-between; max-width:`
- the title lands first; the list follows it in, row by row — [L1312](../../source/src/shell.html#L1312) `.home-page.is-ip .nd-stg.is-in .pl-g h5, .home-page.is-ip .nd-stg.is-in .pl-r { animation-`
- asking from Home (K, the bare field): the greeting and the In progress ticker fold away with the ask, so only what needs you stays under the field; they come back when it closes. Folded by their real height (a grid row going 1fr to 0fr), so the move starts the moment the field opens: no max-height dead time — [L1317](../../source/src/shell.html#L1317) `.fold { display: grid; grid-template-rows: 1fr; transition: grid-template-rows .45s cubic-`
- page to page: the band goes with the page. Out with the old page; its new height is set while it can't be seen; in with the new page, over the same .24s as the page's own fade — [L1326](../../source/src/shell.html#L1326) `.content::before { opacity: var(--band-o, 1); }`
- ticks: thin, fixed-pitch, spread edge to edge (count comes from the width). Hover grows a stretch up from the baseline. — [L1332](../../source/src/shell.html#L1332) `.cc-ticks { display: flex !important; justify-content: space-between; align-items: flex-en`
- the 14 small ticks in a row grow with it — [L1343](../../source/src/shell.html#L1343) `.cc-mini { gap: 4px !important; height: 16px; align-items: flex-end; }`
- pinned answer on Home: rows stay one line so a docked chat never pushes the tile's button out — [L1352](../../source/src/shell.html#L1352) `.cc-embed .cc-trow > span:first-child { white-space: nowrap; overflow: hidden; text-overfl`
- the docked-width rule gives tile charts a 260px floor; a pinned answer's tile is a fixed height, so drop it there — [L1355](../../source/src/shell.html#L1355) `.mt-inner .mo-chart { min-height: 0 !important; }`
- the rows under the big chart: 14 medium everywhere (chat, full screen, Home tile) — [L1359](../../source/src/shell.html#L1359) `.cc-trow, .cc-full.is-big .cc-trow { font-size: 14px !important; }`
- ticks = the board's tick chart (723 frame, scales with the card). Hover spreads out from the tick under the cursor. — [L1362](../../source/src/shell.html#L1362) `.cc-ticks { display: block !important; height: auto !important; }`
- row ticks keep the same tick-to-gap ratio as the board (9 : 4.2) — [L1374](../../source/src/shell.html#L1374) `.cc-mini { gap: 3px !important; } .cc-mini i { width: 6px !important; border-radius: 1px !`
- one card, two layouts: inside the flying frame the card eases between its thread size and its page size (type, padding, chart height, ring width, row columns) while the frame moves, so it is one chart changing shape — [L1378](../../source/src/shell.html#L1378) `@property --pad { syntax: "<length>"; inherits: true; initial-value: 20px; }`
- at thread size the frame wears the card's own edge (0.5 #d3d3d3, no lift), so the hand-off to the thread card is invisible — [L1385](../../source/src/shell.html#L1385) `.cc-full { transition: border-color var(--morph-d, .5s), box-shadow var(--morph-d, .5s); }`
- in flight the card is not a size container, so its layout can't flip from narrow to regular halfway (that restarted every transition mid-move). The flight takes the chat card's layout as its fixed end: narrow if the chat card is narrow. — [L1389](../../source/src/shell.html#L1389) `.cc-full .cc { container-type: normal; }`
- full-screen chat: fills the page card's frame, one centred reading column, nothing blurred behind it — [L1413](../../source/src/shell.html#L1413) `.app { transition: grid-template-columns var(--shift-d, .55s) var(--shift-e, cubic-bezier(`
- rich cards in full-screen chat: the numbers and rows behind the chart sit inline — [L1420](../../source/src/shell.html#L1420) `.cc-more .cc-stats > div { min-width: 0; }`
- full-screen chat: the card loses its box and sits in the conversation like the text does. Chart on the left, what's behind it on the right (breakdown rows, then the four numbers 2 × 2), the action underneath — one screen, no scrolling inside an answer. The deal table stays in the card's own full screen. — [L1427](../../source/src/shell.html#L1427) `.cc.is-flat { --pad: 0px; border: 0; border-radius: 0; background: transparent; overflow: `
- the action: a plain line under the answer, not a tray — [L1451](../../source/src/shell.html#L1451) `.cc.is-flat .cc-tray { min-height: 0; margin-top: 18px; padding: 14px 0 0; background: non`
- a chart answer breaks out of the reading column (text stays ~760 wide, the chart gets ~1060) — [L1455](../../source/src/shell.html#L1455) `.chat-shell.is-full { container: shell / inline-size; }`
- calmer: one hero (number + chart) and one supporting element (the breakdown). The four numbers and the table stay in the card's own full screen — progressive disclosure, not everything at once. — [L1462](../../source/src/shell.html#L1462) `.cc.is-flat .cc-more { display: none; }`

### chat formatting from Figma 752:334990 (Chat · docked column)

- chat formatting from Figma 752:334990 (Chat · docked column) — [L1474](../../source/src/shell.html#L1474) `.chat-head { gap: 9px; padding: 0 10px 0 18px; }`
- thread: 20 / 22 inset, 28 between items — [L1479](../../source/src/shell.html#L1479) `.chat-shell.is-dock .chat-list, .chat-shell.is-float .chat-list { padding: 20px 22px 12px;`
- topic header: hairline above, 12 semibold, the topic you're in is coral — [L1482](../../source/src/shell.html#L1482) `.ch-topic { margin: 0 0 -8px; }`
- North's answer: no orb, full width, #3d3d3d 14.5 medium — [L1489](../../source/src/shell.html#L1489) `.ch-text { color: #3d3d3d; font-weight: 500; }`
- composer: 8 / 12 / 12 around a square-cornered 52 field; + · mic · voice on the right — [L1494](../../source/src/shell.html#L1494) `.chat-shell.is-dock .chat-compose, .chat-shell.is-float .chat-compose, .chat-compose { pad`
- context rides on top of the field as a tab (attached, full width) — [L1504](../../source/src/shell.html#L1504) `.chat-ctx { margin: 0; padding: 6px 6px 6px 12px; border: 0.5px solid #d3d3d3; border-bott`
- topics rail: 4px squares, 4 apart; the one you're in is a 10 × 4 navy dash — [L1511](../../source/src/shell.html#L1511) `.ch-index-lines { gap: 4px; padding: 10px 0 10px 5px; }`
- resize handle shows (3 × 40 at the right edge) — [L1516](../../source/src/shell.html#L1516) `.chat-resize::after { opacity: 1; }`
- ring card to Figma 752:335011: ring 267 across (svg column 296 incl. its grow room), legend at x 322, right under the subtitle — [L1518](../../source/src/shell.html#L1518) `.cc:not(.is-flat) .cc-ring:not(.is-mini) { grid-template-columns: minmax(0, 296px) minmax(`
- full screen is solid white, so the white bubble needs a ground of its own there — [L1523](../../source/src/shell.html#L1523) `.chat-shell .ch-bubble, .chat-shell.is-full .ch-bubble { background: rgba(9,53,85,.05); } `
- your words sit in the same soft bubble in every mode — [L1523](../../source/src/shell.html#L1523) `.chat-shell .ch-bubble, .chat-shell.is-full .ch-bubble { background: rgba(9,53,85,.05); } `
- a full view open (a chart, or a job beside the chat): the prototype's demo button steps out of its corner — [L1525](../../source/src/shell.html#L1525) `.view-full .demo-land { opacity: 0; pointer-events: none; }`
- no highlight stroke on the chat field when it's active: it keeps its #d3d3d3 edge — [L1527](../../source/src/shell.html#L1527) `.chat-input:focus-within, .chat-shell.is-voice .chat-input { border-color: #d3d3d3 !import`
- full-screen chat, collapsed answer: in the text column (same left edge as the reply), no box, stacked: title → number + chart → breakdown → the action, tight under it. Expand (⤢) opens the full card with the numbers and the table; it grows out of this card and shrinks back into it. — [L1531](../../source/src/shell.html#L1531) `.chat-shell.is-full .cc.is-flat { width: auto; margin-left: 0; }`
- the full card leaving a flat answer starts with no edge of its own and gains its surface as it grows — [L1546](../../source/src/shell.html#L1546) `.cc-full.is-flatsrc:not(.is-big) { border-color: transparent; background-color: rgba(254,2`
- navy buttons: on hover they lift a touch, go a shade brighter, and a soft light sits where the cursor is (it follows it) — [L1549](../../source/src/shell.html#L1549) `:is(.btn-pri, .cc-btn, .voice, .rt-b.is-pri, .ar-go) { position: relative; isolation: isol`
- loading: the card's own frame, empty, while the data comes in; a light sweeps across the chart area — [L1556](../../source/src/shell.html#L1556) `.cc.is-loading .cc-big > span:first-child { color: transparent; border-radius: 8px; }`
- buttons: no lift, no shadow — just a shade brighter and the light under the cursor — [L1575](../../source/src/shell.html#L1575) `:is(.btn-pri, .cc-btn, .voice, .rt-b.is-pri, .ar-go):hover, :is(.btn-pri, .cc-btn, .voice,`

### loading = a shimmer in the chart's own colours (coral → purple → teal) running over the empty shapes

- loading = a shimmer in the chart's own colours (coral → purple → teal) running over the empty shapes — [L1577](../../source/src/shell.html#L1577) `@keyframes cc-shim { from { background-position: 100% 0; } to { background-position: 0% 0;`
- the empty chart takes the same shimmer: shapes go a soft grey, and a colour band (blend: color) tints them as it passes — [L1585](../../source/src/shell.html#L1585) `.cc.is-loading .cc-ghost, .cc.is-loading .cc-tk, .cc.is-loading .cc-wedge { fill: #e3dfdb `
- status line at the top of a working answer: North + what it's doing (shimmering) + the step — [L1590](../../source/src/shell.html#L1590) `.nr-status { display: flex; align-items: baseline; gap: 8px; overflow: hidden; font-size: `
- open card: title + star + collapse stay pinned while the card scrolls; once scrolled they tighten and a full-width rule appears — [L1596](../../source/src/shell.html#L1596) `.cc-full .cc-head { margin: 0; transition: margin var(--morph-d, .45s) var(--morph-e, ease`
- while the card is moving, no scrollbar can appear and nudge the layout — [L1602](../../source/src/shell.html#L1602) `.cc-full.is-moving .cc-body { overflow: hidden !important; }`
- open / close: only the title, number and chart reshape. Everything below the chart (and the ring's key) never scales — it fades out, snaps to its new size unseen, and fades back in top → bottom as the card arrives. — [L1606](../../source/src/shell.html#L1606) `.cc-full.is-moving :is(.cc-break, .cc-more, .cc-tray, .cc-legend, .cc-break *, .cc-legend `
- the rows themselves step in top → bottom too — [L1612](../../source/src/shell.html#L1612) `.cc-full.is-big:not(.is-closing) .cc-break :is(.cc-h5, .cc-trow), .cc-full.is-big:not(.is-`
- back in the thread: the same parts fade in top → bottom on the card it landed on — [L1617](../../source/src/shell.html#L1617) `.is-return :is(.cc-break .cc-h5, .cc-trow, .cc-tray, .cc-legend li) { animation: cc-fadein`
- the instant a scrolled card resets to the top before collapsing: nothing animates, it just takes its resting layout — [L1622](../../source/src/shell.html#L1622) `.cc-full[data-reset] *, .cc-full[data-reset] { transition: none !important; }`

### the product's own charts inside a chat card

- the product's own charts inside a chat card — [L1624](../../source/src/shell.html#L1624) `.cc-viz { margin-top: 14px; }`
- drawn for a 723-wide board; at chat width the small labels would land ~4px. In a narrow card they're set to ~20 units (≈9px) — [L1628](../../source/src/shell.html#L1628) `@container cc (max-width: 470px) {`
- Home, closed tiles: one navy set. A pinned chat chart's preview goes to the same quiet grey as the other tiles' previews — [L1636](../../source/src/shell.html#L1636) `.mtile:not(.is-open) .cc-embed.is-mini { filter: grayscale(1) contrast(.55) brightness(1.3`
- point at a chart: a glass edge, not a box. Frosted band straddles the chart's edge; a sheen in the chart palette (coral → purple → teal) laps it slowly; a glint leans toward the cursor. All of it is masked to the band. — [L1640](../../source/src/shell.html#L1640) `@property --ar-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }`
- the target, switched on: filled glass in the chart palette. A slow coral → purple → teal sheen turns under a navy wash, a frosted highlight sits on top, a thin light rim holds the edge — the same material as the edge it puts on a chart. — [L1658](../../source/src/shell.html#L1658) `.chat-tool.chat-aim { outline: none; }`
- glass: a bright lip across the top and a soft specular bloom, so it reads as a lens, not a flat disc — [L1664](../../source/src/shell.html#L1664) `.chat-tool.chat-aim.is-on::before { content: ""; position: absolute; inset: 0; z-index: -1`
- the field grows with long questions: buttons stay on the bottom line, like Claude's composer — [L1673](../../source/src/shell.html#L1673) `.chat-input { height: auto !important; min-height: 52px; align-items: flex-end; padding-to`

### Continue in Google Chat: the handoff from North to where people talk

- Continue in Google Chat: the handoff from North to where people talk — [L1682](../../source/src/shell.html#L1682) `.ch-acts { flex-wrap: wrap; row-gap: 2px; }`
- after it's sent: one link back, and how it landed — [L1727](../../source/src/shell.html#L1727) `.gc-sent { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radiu`
- Google Chat handoff, v2: one To field (people and/or a #space), tags in a space, a draft you can talk to — [L1760](../../source/src/shell.html#L1760) `.ch-act:focus-visible { outline: none; background: rgba(9,53,85,.06); color: var(--navy); `
- the Google Chat side, over the page — [L1794](../../source/src/shell.html#L1794) `.gc-modal { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; pa`
- the Google Chat card is a link: a snapshot of the chart, where it lives, and the click opens it in North — [L1808](../../source/src/shell.html#L1808) `.gc-unfurl { display: block; width: min(420px, 100%); margin-top: 8px; padding: 0; text-al`
- answer actions: icons on one line; hover (or keyboard focus, or while it's open) slides the label out of the icon — [L1822](../../source/src/shell.html#L1822) `.ch-acts { flex-wrap: nowrap; gap: 2px; align-items: center; }`
- a question about a chart: the reference sits inside the bubble, one quiet line, no quote bar — [L1829](../../source/src/shell.html#L1829) `.ch-user > .ch-quote { display: none; }`
- handoff v3: centred title, one @ for everyone tagged, the list opens under what you're typing, any space in one click — [L1837](../../source/src/shell.html#L1837) `.gc-sheet { position: relative; }`
- section summary: on a section header, quiet until you hover the section — [L1856](../../source/src/shell.html#L1856) `.ch-topic-gc { margin-left: auto; align-self: center; display: inline-flex; align-items: c`
- handoff as one block: rows stacked like quadrants of a card, full-width rules between them, no floating boxes, no shadows — [L1865](../../source/src/shell.html#L1865) `.gc-sheet { padding: 0; gap: 0; border: 0.5px solid #d3d3d3; border-radius: 8px; backgroun`
- handoff as a tile (same anatomy as the metric tiles): the message on the paper panel, a footer strip in the well under it — [L1892](../../source/src/shell.html#L1892) `.gc-tile { position: relative; background: var(--well); border-radius: 9px; padding: 1px; `
- breathing room: the thread rests above the field instead of sitting on it (like Claude) — [L1931](../../source/src/shell.html#L1931) `.chat-list { padding-bottom: var(--tail, 120px) !important; }`
- a reserved answer never squeezes; its full height counts, so the space under it is real — [L1932](../../source/src/shell.html#L1932) `.chat-list > * { flex-shrink: 0; } /* a reserved answer never squeezes; its full height co`
- a recap reads like a short written note: a title, then paragraphs with room between them — [L1935](../../source/src/shell.html#L1935) `.gc-sumh { display: flex; align-items: baseline; gap: 12px; margin-top: 2px; }`
- Home's target while you're pointing: the same glass as the chat's — [L1941](../../source/src/shell.html#L1941) `.chat-picking .ask-aim { position: relative; isolation: isolate; overflow: hidden; border-`
- crosshair on the glass: ring and ticks go white — [L1951](../../source/src/shell.html#L1951) `.chat-tool.chat-aim.is-on svg circle, .chat-tool.chat-aim.is-on svg path, .chat-picking .a`
- the target's glass grows on (and shrinks off) instead of popping: the glass and its highlight live on two layers behind the icon that scale up from the middle with a little give; the icon crossfades navy ⇄ white — [L1956](../../source/src/shell.html#L1956) `.chat-tool.chat-aim, .ask-aim { position: relative; isolation: isolate; overflow: visible;`
- shrinking off is quicker and has no give — [L1968](../../source/src/shell.html#L1968) `.chat-tool.chat-aim:not(.is-on)::after, .chat-tool.chat-aim:not(.is-on)::before, :root:not`
- link preview in Google Chat: no underline, no lift — the chart eases up a touch inside its frame — [L1974](../../source/src/shell.html#L1974) `.gc-unfurl:hover { border-color: #e2e4e6; box-shadow: none; }`
- once it's sent for good the tile goes quiet: the paper panel dissolves into one cool, flat surface — [L1992](../../source/src/shell.html#L1992) `.gc-tile { transition: background-color .45s ease; }`
- agents: a small coloured mark, the name and lane, a short take and where it looked — [L1999](../../source/src/shell.html#L1999) `.ag-msg { display: flex; gap: 10px; align-items: flex-start; align-self: stretch; }`
- agents as orbs (drawn in SVG in agents.jsx); the wrapper only breathes while they think — [L2023](../../source/src/shell.html#L2023) `.aorb { position: relative; display: inline-block; flex: none; line-height: 0; border-radi`
- the crew: just their heads, alive. Each sways from the neck on its own rhythm (Fia slowest, Calvin quickest); working, it picks up — [L2029](../../source/src/shell.html#L2029) `.aorb-face { overflow: visible; border-radius: 0; }`
- whole characters (the Agents page): standing, they shift their weight from the feet now and then; working, a little more — [L2037](../../source/src/shell.html#L2037) `.aorb-body { overflow: visible; border-radius: 0; }`
- the walkway the crew stands on: a raised plank in the board's own line language (paper top, a shade on the front, hairline seams) — [L2044](../../source/src/shell.html#L2044) `.bd-deck .dk-top { fill: rgba(255,255,255,.66); stroke: rgba(9,53,85,.18); stroke-width: .`
- each one on it: working, planted at its station with its glow up and a busy bubble; idle, strolling the walkway — [L2049](../../source/src/shell.html#L2049) `.bd-walk { position: relative; display: inline-flex; align-items: flex-end; }`
- a real contact shadow at the feet: it travels with them, and tightens on each step — [L2053](../../source/src/shell.html#L2053) `.bd-shadow { position: absolute; left: 50%; bottom: -3px; width: 78%; height: 9px; transla`
- the puppet (puppet.jsx): feet on the box's bottom edge, everything moved by the rig — no CSS motion on the figure — [L2064](../../source/src/shell.html#L2064) `.pp { position: relative; display: block; flex: none; }`
- each one's words arrive in the colour of its chest glow — [L2088](../../source/src/shell.html#L2088) `.ag-orin { --ag-hi: #3d5bd9; } .ag-riley { --ag-hi: #1f9e5a; } .ag-calvin { --ag-hi: #b423`
- each word arrives in the agent's colour, then settles into the body ink — [L2092](../../source/src/shell.html#L2092) `@keyframes ag-word { 0% { opacity: 0; filter: blur(4px); transform: translateY(3px); color`
- an agent's take can come along to Google Chat — [L2107](../../source/src/shell.html#L2107) `.ag-acts { display: flex; margin-top: 6px; animation: ag-fade .5s cubic-bezier(.16, 1, .3,`
- footer controls read as buttons: a soft raised surface at rest, firmer on hover; flat once it's sent — [L2122](../../source/src/shell.html#L2122) `.gc-dest:not(:disabled), .gc-who:not(:disabled) { background: rgba(255,255,255,.6); box-sh`

### first run: the product teaches itself. The light that means "selected" is the light that means "try this".

- first run: the product teaches itself. The light that means "selected" is the light that means "try this". — [L2130](../../source/src/shell.html#L2130) `/* ⌥ hint: the hovered chart gets the glass edge at half strength; holding ⌥ brings the sa`
- ⌥ hint: the hovered chart gets the glass edge at half strength; holding ⌥ brings the same ring to full — [L2131](../../source/src/shell.html#L2131) `.chat-aim-ring > i { transition: opacity .35s cubic-bezier(.16,1,.3,1); }`
- the label sits where the pointing label will be (the cursor), so holding ⌥ swaps the words in place — [L2137](../../source/src/shell.html#L2137) `.chat-aim-label.is-nudge { transform: none; margin: 16px 0 0 16px; transform-origin: 0 0; `
- a keycap that presses itself, slowly: shows the move instead of describing it — [L2140](../../source/src/shell.html#L2140) `.ob-key { grid-row: span 2; align-self: center; display: inline-grid; place-items: center;`
- the button way, first run: the bar points at the shortcut — [L2148](../../source/src/shell.html#L2148) `.chat-pickbar .ob-next { display: inline-flex; align-items: center; gap: 5px; margin-left:`
- Watch, offered once after the first answer: the label is out and the same glass edge runs round it — [L2150](../../source/src/shell.html#L2150) `/* no ring: the button the note points at just fills, softly breathing, like a hover that `
- no ring: the button the note points at just fills, softly breathing, like a hover that waits for you — [L2151](../../source/src/shell.html#L2151) `.ch-act.is-hint { position: relative; color: var(--navy); background: rgba(9,53,85,.07); a`

### docked (narrow) cards: everything fits the column, buttons and labels stay on one line

- docked (narrow) cards: everything fits the column, buttons and labels stay on one line — [L2157](../../source/src/shell.html#L2157) `@container cc (max-width: 470px) {`
- agent suggestion: the line can wrap, the button never does — [L2168](../../source/src/shell.html#L2168) `.ag-sug-t { min-width: 0; flex: 1; text-wrap: pretty; }`
- a pinned answer's ring on a Home tile: just the ring, on the right, beside the number — [L2171](../../source/src/shell.html#L2171) `/* bleeds off the tile's lower-right corner: it's texture for the number, not data to read`
- bleeds off the tile's lower-right corner: it's texture for the number, not data to read, so the card's own edge crops it — [L2172](../../source/src/shell.html#L2172) `.mt-mini .cc-ring.is-mini { display: block; position: absolute; width: 84%; right: calc(-1`
- turns the biggest share (Outbound) into the arc that shows — [L2175](../../source/src/shell.html#L2175) `.mt-mini .cc-ring.is-mini svg { transform: rotate(-60deg); } /* turns the biggest share (O`
- Watch, first run: just the icon in its glass edge; a small note above says what it does. Dismiss it (or use Watch) and it's a plain icon again — [L2179](../../source/src/shell.html#L2179) `.ob-tip { position: absolute; right: -4px; bottom: calc(100% + 8px); z-index: 5; display: `
- the note can sit over any action: anchored by its left edge, caret under the icon it's about — [L2187](../../source/src/shell.html#L2187) `.ob-tip.is-left { right: auto; transform-origin: var(--cx, 20px) 100%; }`

### Watching: the bell in the chat's header, with what's on; the list opens under it

- Watching: the bell in the chat's header, with what's on; the list opens under it — [L2191](../../source/src/shell.html#L2191) `.wl-wrap { position: relative; display: flex; }`
- topics note: beside the rail, caret pointing at it; the rail gets the same glass edge — [L2215](../../source/src/shell.html#L2215) `.ob-tip.is-side { left: 22px; right: auto; bottom: auto; top: 50%; translate: 0 -50%; max-`
- the list hangs from the header's right edge, so it always sits inside the chat — [L2238](../../source/src/shell.html#L2238) `.chat-head { position: relative; }`
- Watching opens on hover; the row opens all the way, so no hover box behind it — [L2243](../../source/src/shell.html#L2243) `.wl-main:hover, .wl li.is-open .wl-main { background: none; }`
- Home: what changed — in the header, under the ask (where the shortcuts sit when there's no news). One quiet line each. Hover: the line lifts in place and its actions appear on it — Open in chat, ×. No popover. — [L2261](../../source/src/shell.html#L2261) `.brief { margin-top: 12px; max-width: 837px; }`
- the header band holds the greeting, the ask and what sits under it, whole — [L2277](../../source/src/shell.html#L2277) `.content:has(.home-ask):not(.ch-page)::before { height: var(--band-h, 232px); }`
- a ticks bar that runs to a target: the target is named at the bar's end; the empty ticks are the gap — [L2283](../../source/src/shell.html#L2283) `.cc-goalwrap { position: relative; padding-top: 18px; }`

### tuning layer (tune.jsx): dials hidden unless switched on with D; panel stops above the timeline; tune-an-element

- tuning layer (tune.jsx): dials hidden unless switched on with D; panel stops above the timeline; tune-an-element — [L2297](../../source/src/shell.html#L2297) `.dials-off .dialkit-root { display: none !important; }`
- sits above the timeline, never over its play controls — [L2298](../../source/src/shell.html#L2298) `.dialkit-panel { bottom: 80px !important; } /* sits above the timeline, never over its pla`
- Home's band: the agents' work as a living texture behind the greeting and the ask — [L2314](../../source/src/shell.html#L2314) `.content:has(.home-ask):not(.ch-page) { padding-top: 132px; }`
- on Home the bar floats over the band, so the band (and its texture) runs to the top edge; it gains its ground once you scroll — [L2316](../../source/src/shell.html#L2316) `.topbar.is-home { position: absolute; left: 0; right: 0; top: 0; z-index: 6; }`
- the same shimmer as Ask North in the sidebar, always on here so it reads as the way in — [L2340](../../source/src/shell.html#L2340) `.hw-ask-t { position: relative; }`
- an agent's answer about its work: the jobs it names, each opening on the Agents page — [L2349](../../source/src/shell.html#L2349) `.ag-jobs { display: flex; flex-direction: column; margin: 8px -8px 0; animation: agIn .4s `
- chats: one per subject. Full screen gets a column inside the chat window; docked, they live on the edge — [L2358](../../source/src/shell.html#L2358) `.chat-shell.has-chats .chat-list, .chat-shell.has-chats .chat-compose { margin-left: 264px`
- starts at the header's line (52px), so its divider meets it; contents stay where they were — [L2360](../../source/src/shell.html#L2360) `.chs-col { position: absolute; z-index: 6; left: 0; top: 52px; bottom: 0; width: 264px; di`
- chats grouped by who you were talking to; each row is just the subject — [L2382](../../source/src/shell.html#L2382) `.chs-l { flex: 1; min-height: 0; overflow-y: auto; margin-top: 8px; display: flex; flex-di`
- a new chat: the field sits in the middle of the window, the ways in underneath it — [L2391](../../source/src/shell.html#L2391) `.chat-shell.is-newchat .chat-list { flex: 1 1 0; justify-content: flex-end; padding-bottom`
- with the chats column, the thread and the field keep their full width in the space that's left — [L2405](../../source/src/shell.html#L2405) `.chat-shell.has-chats .chat-list { padding-left: max(28px, calc((100cqw - 264px - var(--co`
- a new chat: under the field, what's moving right now as quiet lines (no pills); each line changes as things move — [L2409](../../source/src/shell.html#L2409) `.chat-moving { display: flex; flex-direction: column; margin-top: 22px; }`
- chat rows hover like the sidebar: a soft pill grows out of where the cursor came in; the open chat sits filled — [L2422](../../source/src/shell.html#L2422) `.chs-col li, .chs-panel li { position: relative; }`
- one sentence per line: same size, same weight; the glyph says what kind of thing it is — [L2433](../../source/src/shell.html#L2433) `.cm-r { border-radius: 8px; padding: 0 10px !important; margin: 0 -10px; }`
- one dark gray for the words and the glyphs; only what needs you takes colour — [L2436](../../source/src/shell.html#L2436) `.cm-t b, .cm-l { color: #4a4a4a !important; }`
- a decision, answered in the thread: fills only, no outlines — [L2441](../../source/src/shell.html#L2441) `.ag-job { width: 100%; }`
- an agent's update: one quiet line under its name, no tools — [L2448](../../source/src/shell.html#L2448) `.ag-msg:has(.ag-who small) .ag-text { margin-top: 8px; }`
- deliveries: finished work handed back in the thread — [L2450](../../source/src/shell.html#L2450) `.ag-dls { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; animation: a`
- a delivery's foot: who it's for (and the note it was reworked with), then Open and Share — [L2463](../../source/src/shell.html#L2463) `.ag-dl-f { display: flex; align-items: center; gap: 12px; margin: 2px 0 -4px 20px; }`
- agent rows: the sidebar's hover; open in place — [L2470](../../source/src/shell.html#L2470) `.ag-job { position: relative; }`
- an agent's tools stay out of the way until you're on its answer (or using one) — [L2485](../../source/src/shell.html#L2485) `/* they come in at once and leave late, so overshooting the row by a few px (or a label pu`
- they come in at once and leave late, so overshooting the row by a few px (or a label pushing a button out from under the cursor) never blinks them away; the row also carries a little hover margin under itself — [L2487](../../source/src/shell.html#L2487) `.ag-msg .ag-actsrow { position: relative; opacity: 0; transition: opacity .25s ease .6s; a`
- the page card sits evenly in the window: the bottom gap only opens for the dials' timeline. The ask fields keep their height on screen (they ride up by the space the card gained), so nothing ends up hugging the bottom edge — [L2493](../../source/src/shell.html#L2493) `:root { --app-b: 72px; --lift: 0px; }`
- the chat's menus grow out of their button too — [L2499](../../source/src/shell.html#L2499) `@keyframes menuTL { from { clip-path: inset(0 calc(100% - 40px) calc(100% - 28px) 0 round `
- the orb is a lit sphere: a soft contact shadow under it keeps its pale top from melting into a white page — [L2507](../../source/src/shell.html#L2507) `.aorb-gl canvas { filter: drop-shadow(0 1px 1.5px rgba(40,30,90,.16)) drop-shadow(0 0 .5px`
- the orbs never pulse or grow: only the colour moves across them — [L2509](../../source/src/shell.html#L2509) `.aorb-gl, .aorb-gl.is-live { animation: none !important; transform: none !important; }`
- the shared hover (hover.js): a pill that grows sideways out of the pointer, like the sidebar's — [L2513](../../source/src/shell.html#L2513) `.hv-host { position: relative; }`
- React can rewrite a row's class mid-hover and drop hv-host: the fill still has a box to sit in — [L2514](../../source/src/shell.html#L2514) `:where(:has(> .hv-fill)) { position: relative; } :where(:has(> .hv-fill)) > :not(.hv-fill)`
- Files' filters pick, they don't act: the choice is paper on a gray track (as in the routine card), so the page keeps navy for actions — [L2521](../../source/src/shell.html#L2521) `.fl-ctl .seg, .fl-ctl .fl-views { border: 0; background: var(--sec); }`
- Home, two levels. What needs you is one card built like the chart cards: the tray is the frame (1.09px rim), the rows sit on paper inside, a footer line on the tray. In progress sits under it on the page: quieter, no card, no buttons — [L2526](../../source/src/shell.html#L2526) `.fd-nc { margin-top: 4px; padding: 1.09px 1.09px 0; border-radius: 10px; background: var(-`
- an item opened from the card keeps the card's rim — [L2532](../../source/src/shell.html#L2532) `.fd-grow .mt-clip { box-shadow: inset 0 0 0 1.09px var(--well); } /* an item opened from t`
- the card's rim + inner padding, so faces and titles line up with the rows above — [L2533](../../source/src/shell.html#L2533) `.fd-mv { margin-top: 36px; padding: 0 15.1px; } /* the card's rim + inner padding, so face`
- the work moving, in North's tick mark (as on the charts and the Agents floor): 20 fine ticks, lit to how far it's got — [L2544](../../source/src/shell.html#L2544) `.fd-mk { display: inline-flex; align-self: center; align-items: center; gap: 2.5px; height`
- a routine's work: its mark before the title — [L2550](../../source/src/shell.html#L2550) `.rt-mk { display: inline-flex; align-self: center; flex: none; margin-left: -4px; } .rt-mk`
- the routine mark in the face's spot, so the line under it aligns — [L2551](../../source/src/shell.html#L2551) `.rl3-rts .rt-g { width: 12px; height: 12px; flex: none; } /* the routine mark in the face'`
- those rows drop their old instant hover fill, so only the grow shows — [L2554](../../source/src/shell.html#L2554) `.pg .dd-m button.hv-host:hover:not(.is-on), .pg .rc-addm button.hv-host:hover, .ag-dl-m bu`
- dropdown motion from the dials (Menus → "Dropdown grows out of its button") — [L2558](../../source/src/shell.html#L2558) `.dd-m.is-unit { animation-duration: var(--menu-d, .62s) !important; animation-timing-funct`
- Agents has no charts: no target to point with, and no tip about it — [L2561](../../source/src/shell.html#L2561) `html:has(.agx) .ask-aim, html:has(.agx) .chat-aim, html:has(.agx) .chat-tip { display: non`
- K: the bar rises from the bottom, page stays sharp; its questions sit above the field — [L2563](../../source/src/shell.html#L2563) `.chat-shell.is-bar { top: auto !important; bottom: calc(var(--bar-b, 20px) + env(safe-area`
- the bar is one solid card (questions + field), the same card that grows into the answer — [L2568](../../source/src/shell.html#L2568) `.chat-shell.is-bar { background: rgba(255,255,255,.985) !important; -webkit-backdrop-filte`
- the answer floats over the page: solid enough to read, a real lift off what's under it — [L2572](../../source/src/shell.html#L2572) `.chat-shell.is-float { background: rgba(255,255,255,.985) !important; -webkit-backdrop-fil`
- one radius system for the bar and the panel it becomes: field 4px, 10px around it, so the card is 14px — [L2576](../../source/src/shell.html#L2576) `.chat-shell.is-bar, .chat-shell.is-float { border-radius: 14px !important; }`
- the K bar is one surface: the card is the field, so there's no box inside a box — [L2583](../../source/src/shell.html#L2583) `.chat-shell.is-bar { padding: 0 !important; }`
- the answer panel keeps the bar's anatomy: the field is the bottom of the card, set off by a hairline, not a box inside it — [L2587](../../source/src/shell.html#L2587) `.chat-shell.is-float .chat-compose { padding: 0 !important; border-top: 0.5px solid var(--`
- one edge: the shadow's hairline, not a border plus a ring — [L2589](../../source/src/shell.html#L2589) `.chat-shell.is-bar, .chat-shell.is-float { border-color: transparent !important; } /* one `
- what you're asking about rides in as a banner across the top of the bar (or above the field once it's an answer) — part of the card, no outline of its own — [L2591](../../source/src/shell.html#L2591) `.chat-shell.is-bar .chat-ctx, .chat-shell.is-float .chat-ctx { width: auto; margin: 0 !imp`
- Agents already has its field: K lifts that one instead of bringing a second — [L2596](../../source/src/shell.html#L2596) `html body .agx .ask-dock.is-north .composer.is-focus { border-color: transparent !importan`
- new chat: the agents at work, above the question — [L2600](../../source/src/shell.html#L2600) `.nl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: `
- the callouts under the field read at medium weight — [L2610](../../source/src/shell.html#L2610) `.chat-shell .cm-t b, .chat-shell .cm-l { font-weight: 500 !important; }`
- new chat texture: fills the room right of your chats, behind everything, fading out toward the bottom — [L2613](../../source/src/shell.html#L2613) `.nw-tex { position: absolute; left: 264px; right: 0; top: 53px; bottom: 0; z-index: 0; poi`
- the light under the new chat's texture: three pools in the agents' colours, very faint, fading out above the field — [L2617](../../source/src/shell.html#L2617) `.nw-glow { position: absolute; inset: 0; z-index: 0; overflow: hidden; -webkit-mask-image:`
- a chat's topics sit inside it: indented, on a hairline guide, so they never read as chats of their own — [L2625](../../source/src/shell.html#L2625) `.chs-col li.chs-tp, .chs-panel li.chs-tp { position: relative; margin-left: 14px; padding:`
- full screen: the topic squares sit at the thread's own edge, right of the chats column — [L2629](../../source/src/shell.html#L2629) `.chat-shell.is-full.has-chats .ch-index { left: 264px; }`

### one type scale (chat) — body 15 · interface 13 · meta 11.5 · weights 400/500 · navy + grey

- one type scale (chat) — body 15 · interface 13 · meta 11.5 · weights 400/500 · navy + grey · — [L2631](../../source/src/shell.html#L2631) `.chat-shell .ag-who b { font-size: 13px !important; font-weight: 500 !important; }`

### motion pass: nothing switches on/off, everything folds on one curve

- motion pass: nothing switches on/off, everything folds on one curve · — [L2646](../../source/src/shell.html#L2646) `:root { interpolate-size: allow-keywords; --sx: cubic-bezier(.32,.72,0,1); }`
- sidebar sections fold to the rail instead of display:none (which popped) — [L2648](../../source/src/shell.html#L2648) `.is-rail .nav-sec + .nav-sec .sec-head { display: flex !important; height: 0; padding-top:`
- the header: the collapse button is pinned to the sidebar's right edge, so it travels with the width on the same curve; the logo, name and search stay where they are and fade — [L2656](../../source/src/shell.html#L2656) `.side-head { position: relative; padding: 0 44px 0 10px !important; gap: 8px !important; }`
- folding: words go first, icons arrive after; opening: room first, words after — [L2663](../../source/src/shell.html#L2663) `.side-anim.is-rail .side .rail-cat { transition-delay: 0s, 0s, 0s, 0s, 0s, 0s, .18s !impor`
- K's bar and the float are 98% opaque white: blurring what's behind them cost a frame for nothing — [L2667](../../source/src/shell.html#L2667) `.chat-shell.is-bar, .chat-shell.is-float { -webkit-backdrop-filter: none !important; backd`
- chat decisions: "Not now" ends on the same right edge as "Step 3 of 4" — [L2669](../../source/src/shell.html#L2669) `.chat-shell .ag-dec { margin-right: -10px; }`
- K's speech bubble: your message before you send it · the chat's own user bubble (navy 500 on a navy tint, 4px tail corner), its tail corner on the cursor. No buttons: Enter sends, hold Space to talk — [L2673](../../source/src/shell.html#L2673) `.chat-shell.is-bar.is-bub { background: #f3f5f7 !important; border-radius: 14px 14px 14px `
- what you're pointing at: a quiet first line inside the bubble, set off by a hairline — [L2683](../../source/src/shell.html#L2683) `.chat-shell.is-bub .chat-ctx { background: transparent !important; padding: 9px 10px 0 14p`
- dark blue: the bubble is navy with white type — [L2688](../../source/src/shell.html#L2688) `.chat-shell.is-bar.is-bub { background: var(--navy) !important; box-shadow: 0 1px 2px rgba`
- topics: one line each (the subject, then how many questions, quietly), on North's white; the one you're in is a grey fill, nothing else — [L2697](../../source/src/shell.html#L2697) `.ch-index-panel { background: #fff !important; -webkit-backdrop-filter: none !important; b`
- the topic you are in is just navy; coral stays for a topic whose numbers changed (is-update) — [L2707](../../source/src/shell.html#L2707) `.ch-topic.is-cur b { color: var(--navy) !important; }`
- topics: the divider pushing out. One shape: white, a 1px line on its top, right and bottom in the divider's colour, open on the left, its width growing from the line. It sits above the chats column so it covers the divider's own stretch. — [L2711](../../source/src/shell.html#L2711) `.chat-shell { --tp-line: #d3d3d3; } .chat-shell.is-dock, .chat-shell.is-float { --tp-line:`
- raised from opening until it has fully retracted — [L2712](../../source/src/shell.html#L2712) `.chat-shell .ch-index.is-open, .chat-shell .ch-index.is-up { z-index: 8; } /* raised from `
- docked, the divider is the chat's own left edge: drawn inside the chat (not as its border) so the panel can open it — [L2724](../../source/src/shell.html#L2724) `.chat-shell.is-dock { border-left-color: transparent !important; }`
- the squares and the panel are one thing. Opening: each square scales up, moves right and spreads toward its own row while its title rises out of it. Closing: titles gather back, and the squares return while the panel retracts, meeting it at the line. — [L2729](../../source/src/shell.html#L2729) `.ch-index-lines i { transform-origin: 50% 50%; transition: transform .38s cubic-bezier(.32`
- the rows sit centred on the squares (the header doesn't push them down) — [L2732](../../source/src/shell.html#L2732) `.ch-index-panel { margin-top: -14px; }`
- the panel's corners: softer on the right, and where the divider turns into its top and bottom lines it curves (8px fillets), so the line flows out of the divider; the fillets grow with the panel — [L2735](../../source/src/shell.html#L2735) `.ch-index-panel > .tp-shape { border-radius: 0 10px 10px 0 !important; }`
- positioned from the shape's padding box, which sits inside its top and bottom lines: step out by the line's width — [L2746](../../source/src/shell.html#L2746) `.ch-index-panel > .tp-shape > .tp-fil.is-t { top: calc(-14px - var(--tp-w)); }`
- Watching, in the chat's header: the header's line pushing down. No card of its own: a white shape with the line on its sides and bottom (same colour and width as the header's), open on top, curving into its sides at 14px joints, height growing from the line — [L2751](../../source/src/shell.html#L2751) `.wl.is-push { background: transparent !important; border: 0 !important; box-shadow: none !`
- Watching from the sidebar: the page card's left edge pushing out to the right. Open on the left (the white covers the edge's own stretch), the edge's line on its top, right and bottom, 14px curves where the edge turns into them, width growing from the edge — [L2759](../../source/src/shell.html#L2759) `.wl.is-push.is-side { width: 320px !important; }`
- no line between the "Watching" heading and the first row — [L2767](../../source/src/shell.html#L2767) `.wl li:first-child { border-top: 0 !important; }`
- Watching: the header's joints are revealed as the panel grows (clipped to its height) — [L2770](../../source/src/shell.html#L2770) `.wl.is-push > .wp-shape > .wp-fil { position: absolute; top: 0; left: -14px; overflow: hid`
- the count travels: from the bell (or the sidebar row) into the heading, and back — [L2774](../../source/src/shell.html#L2774) `.wl.is-push > .wl-n { position: absolute; z-index: 3; top: 15px; right: 18px; font-size: 1`
- the type moves the way the panel does: heading first, then each row, arriving from the side it grows from, just behind its edge — [L2779](../../source/src/shell.html#L2779) `@keyframes wpInY { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; tra`
- PushShape joints: tiny SVGs anchored at the line's outer edge, drawing (and filling) outside themselves — [L2787](../../source/src/shell.html#L2787) `.ps { --ps-line: var(--tp-line, #d3d3d3); }`
- PushShape: the leading corner grows with the width so it never fights the joint — [L2797](../../source/src/shell.html#L2797) `.ch-index-panel > .ps.tp-shape.is-x, .wl.is-push.is-side > .ps.wp-shape.is-x { border-radi`
- Watching spreads along its line from what you touched: the rows clip to the same span — [L2801](../../source/src/shell.html#L2801) `.wl.is-push.is-side > .wp-in { clip-path: inset(var(--ps-cn, 0px) var(--ps-cm, 0px) var(--`
- flyouts that push out of the line at the rail's edge (EdgeFly): no box of their own, the shape is the surface — [L2805](../../source/src/shell.html#L2805) `.efly.rail-fly { position: fixed; z-index: 70; min-width: 0; width: 236px; padding: 0; bac`
- the K bubble opening into the dock (or full screen): its navy gives way to the surface in the first beat of the morph, not over a third of a second, which left a blue-grey slab over the page while it travelled — [L2814](../../source/src/shell.html#L2814) `.chat-shell.is-full { transition: background-color .12s ease-out, border-color .12s ease-o`
- full screen arriving: the sheet is solid at once; its header, your chats and the middle lift in just after it, in that order — [L2816](../../source/src/shell.html#L2816) `@keyframes chSheetIn { from { opacity: 0; transform: translateY(6px); } }`
- the bubble becomes the dock's surface the moment it starts to open — [L2821](../../source/src/shell.html#L2821) `.chat-shell.is-dock { transition: box-shadow .35s; } /* the bubble becomes the dock's surf`
- the chart you asked about, carried into the conversation above your question (a copy of the card as it was on the page) — [L2824](../../source/src/shell.html#L2824) `.ch-carry-row { display: flex; justify-content: flex-end; margin-bottom: -12px; }`
- the carried chart: the metric's own six months, quiet label above, no tile around it — [L2834](../../source/src/shell.html#L2834) `.ch-carry.is-live { width: 600px; max-width: 100%; }`
- a huddle: one contained row (the agents circling each other · who · how long · caret); opens into the room where they talk — [L2843](../../source/src/shell.html#L2843) `.hd { display: flex; flex-direction: column; gap: 6px; }`
- live: side by side, taking turns, each lifts and leans in as if it's its turn to talk — [L2854](../../source/src/shell.html#L2854) `.hd.is-live .hd-orb { animation: hdTalk 1.5s cubic-bezier(.45,0,.55,1) infinite; animation`
- no fade of its own: the chart draws itself on, like an answer's — [L2868](../../source/src/shell.html#L2868) `.ag-card { margin: 14px 0 4px; } /* no fade of its own: the chart draws itself on, like an`
- a chart arriving in the thread: its parts rise in one after another, the plot drawing as it comes (CardIn) — [L2873](../../source/src/shell.html#L2873) `@keyframes ccRise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; tran`
- expanding: what sits under the chart (stats, table, note) waits until the card has finished growing, then fades in where it belongs; the scrollbar's room is held from the start so nothing re-wraps as it comes and goes — [L2880](../../source/src/shell.html#L2880) `.cc-full .cc-body { scrollbar-gutter: stable; }`
- expanded: what's under the chart comes in as the card lands, the way the agents' list does: each part (the stats band, the header, every row, the note) fades and settles down from just above, top to bottom. Closing fades it out as one. — [L2884](../../source/src/shell.html#L2884) `@keyframes ccDrop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; tra`
- a chart open full size: the chat's own controls (Watching, dock, close) step back, so the only way out is the chart's own — [L2892](../../source/src/shell.html#L2892) `.chat-shell .chat-head :is(.ibtn, .wl-btn, .wl-wrap) { transition: opacity .2s ease; }`
- the ring, opened: bigger, and the ring and its legend sit together in the middle of the card rather than off in a corner — [L2895](../../source/src/shell.html#L2895) `.cc-full.is-big .cc-ring { grid-template-columns: 340px auto; justify-content: center; gap`
- the account row is a button now (the prototype's "view as"): the menu grows up out of it — [L2898](../../source/src/shell.html#L2898) `.acct-wrap { position: relative; }`
- the face never gives way to the name beside it; folded to the rail, the name takes no room and the face sits on the icons' centre line (rows are 40 wide) — [L2900](../../source/src/shell.html#L2900) `.acct .avatar { flex: none; }`
- folded to the rail, the menu keeps its full width and grows out past the rail instead of squeezing into it — [L2909](../../source/src/shell.html#L2909) `.is-rail .side .acct-m { position: fixed; left: 10px; right: auto; bottom: 76px; width: 22`
- the rail scrolls, so it would clip an absolute menu. 76px = the account row's top (70px up from the window's foot, measured) + the same 6px gap the open sidebar uses — [L2909](../../source/src/shell.html#L2909) `.is-rail .side .acct-m { position: fixed; left: 10px; right: auto; bottom: 76px; width: 22`
- ARR movement: a page of its own. The ledger leads, under its filters; Home's own bar chart follows at full width. Nothing is boxed; hairlines (strokes) do the separating. Hover is the sidebar's: soft pills opening out of the cursor, one along the row, one down the month. Two type sizes per block — [L2913](../../source/src/shell.html#L2913) `.card-head-r { display: inline-flex; align-items: center; gap: 8px; }`
- no band: like Company Health, the page opens straight onto its own ground, so the empty top bar reads as nothing — [L2916](../../source/src/shell.html#L2916) `.content.ch-open::before { display: none; }`
- ARR movement over Home: a file opened full screen's frame — [L2920](../../source/src/shell.html#L2920) `.ao { position: fixed; z-index: 3001; overflow: hidden; border-radius: 16px; background: v`
- the frame carries its own, in the corner — [L2923](../../source/src/shell.html#L2923) `.ao .am-back { display: none; } /* the frame carries its own, in the corner */`
- the three numbers: Home's tiles, one row of three. Opened, the row makes room for the open chart (the tile fills the region) — [L2927](../../source/src/shell.html#L2927) `.am .top.is-arr { margin-top: 40px; overflow: visible; }`
- no top bar here: nothing lives in it on this page, so it isn't drawn, and the page scrolls clean to the top edge (its 64px is given back to the page as padding, so the header sits where it did) — [L2931](../../source/src/shell.html#L2931) `.topbar.is-bare { position: absolute; left: 0; right: 0; top: 0; z-index: 6; border-bottom`
- Work: no bar until you scroll (the page starts at the top, as in the frame); then the bar fills in behind its controls — [L2934](../../source/src/shell.html#L2934) `.topbar.is-float { position: absolute; left: 0; right: 0; top: 0; z-index: 6; }`
- the filters: the Agents list's own row. Quiet value-only dropdowns on a hairline, text on the content edge (the button's 10px inset is pulled back), the status on the right — [L2942](../../source/src/shell.html#L2942) `.am-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; margin: 48px 0 0;`
- the menu opens out of its own button: the button's shape grows into the menu, then the options settle in — [L2950](../../source/src/shell.html#L2950) `.am-dd-m { position: absolute; top: 0; left: 0; z-index: 40; min-width: 210px; padding: ca`
- filtering: as on the Agents list, the old view eases out and the new one arrives row by row (each row's delay is its place) — [L2957](../../source/src/shell.html#L2957) `@keyframes amIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transf`
- the title sits on its chart: the plot's own top label is the first thing under it — [L2967](../../source/src/shell.html#L2967) `.am-chart .arr-plot { margin-top: 6px; } /* the title sits on its chart: the plot's own to`
- the names only stay put on phones, where the ledger has to scroll sideways — [L2980](../../source/src/shell.html#L2980) `@media (max-width: 700px) { .am-tbl th[scope="row"], .am-tbl thead tr:last-child th:first-`
- the kind of month is in the numbers themselves, so no labels over them: measured months dark grey at regular, the month still moving salmon at semibold, plan months light grey. The year is already in the filter above — [L2990](../../source/src/shell.html#L2990) `.am-tbl td, .am-tbl tr.is-neg td, .am-tbl tr.is-total td { color: #1f1f1f; }`
- the row and the month you're on read in navy (the pills do the rest) — [L2996](../../source/src/shell.html#L2996) `.am-tbl tr.is-hr th[scope="row"], .am-tbl tr.is-hr td, .am-tbl :is(th, td).is-hi { color: `
- where the ledger turns live, then plan: a hairline, not a shaded column — [L2998](../../source/src/shell.html#L2998) `.am-tbl tr > .is-live, .am-tbl tr > .is-plan:not(.is-plan + .is-plan):not(.is-live + .is-p`
- projected months sit on a slightly different shade than the measured ones, so actual vs plan reads at a glance; the shade lets the figures go a step darker — [L3001](../../source/src/shell.html#L3001) `.am-tbl td.is-plan, .am-tbl thead th.is-plan { background: rgba(9,53,85,.035); }`
- arranging Home by hand: while a tile is carried, nothing selects and the cursor holds it. No shadow: it rides above the others and they make room under it — [L3009](../../source/src/shell.html#L3009) `.is-arranging, .is-arranging * { user-select: none !important; cursor: grabbing !important`
- the "ask about this" hint and its ring stay out of the way while you carry a tile — [L3010](../../source/src/shell.html#L3010) `.is-arranging :is(.chat-aim-label, .chat-aim-ring) { opacity: 0 !important; transition: op`
- a seat's goals: its own first, the team's quieter; one line ties it to the team's number — [L3021](../../source/src/shell.html#L3021) `.goal.is-team .goal-l b { color: #7f7f7f; font-weight: 400; }`
- a pin by name: the way back (or the choices), as quiet pills under North's one line — [L3025](../../source/src/shell.html#L3025) `.ch-opts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }`
- a job you set in motion landed: pushed out of the sidebar's edge beside Agents — [L3031](../../source/src/shell.html#L3031) `.efly.job-fly { width: 320px; }`
- a batch: one row per thing that came in; each opens in place — [L3049](../../source/src/shell.html#L3049) `.job-fly .jf-orbs { display: flex; } .job-fly .jf-orbs > * + * { margin-left: -4px; }`
- the face sits on the title's line, not between the lines — [L3054](../../source/src/shell.html#L3054) `.job-fly .jf-list .jf-row { align-items: flex-start; } .job-fly .jf-list .jf-row > :first-`
- ready for you: the quiet place work waits, beside Agents — [L3058](../../source/src/shell.html#L3058) `.nav-ready { display: inline-flex; align-items: center; gap: 5px; margin-left: auto; heigh`
- counts: just the number, navy, the same for Agents (work ready for you) and Watching (only when something you watch changed). On the rail it sits at the icon's top-right corner, clear of the glyph; in the sidebar, at the row's right edge — [L3063](../../source/src/shell.html#L3063) `.side .nav-ready { margin-left: auto; height: auto; min-width: 0; padding: 0 2px; backgrou`
- a job opened anywhere: the Agents job view over the page — [L3069](../../source/src/shell.html#L3069) `.agx.jm-host .jm-stage.pg { max-width: none; margin: 0; padding: 0; }`
- beside the docked chat: the job takes the page card's frame (the same frame a chart's full view uses) — [L3076](../../source/src/shell.html#L3076) `.agx.jm-host .cd.jm-card.jm-beside { max-height: none; border-radius: 16px; }`
- the chat beside it is where you talk: one field on screen — [L3077](../../source/src/shell.html#L3077) `.agx.jm-host .cd.jm-card.jm-beside .cd-talk, .agx.jm-host .cd.jm-card.jm-pair .cd-talk { d`
- a job's header, everywhere: who and where it stands on the left; share, full screen, more and close on the right, as navy icons — [L3080](../../source/src/shell.html#L3080) `.cd-h .cd-acts { margin: 0 -4px 0 auto !important; flex: none; display: inline-flex; align`
- one subject, one surface: a question asked while work is open beside the chat builds on that work — [L3099](../../source/src/shell.html#L3099) `.cd-adds { display: flex; flex-direction: column; }`
- the chat as a job's thread: its header names who owns the work and the work — [L3115](../../source/src/shell.html#L3115) `.chat-head .ch-jt { display: flex; align-items: center; gap: 8px; min-width: 0; }`
- quiet by default: the Watch offer is only made in full screen, where there's room beside the chart; never over a chart in the pop-out or dock — [L3120](../../source/src/shell.html#L3120) `.chat-shell:not(.is-full) .ob-tip { display: none !important; }`
- ready list: each row says what was done and what came out of it, so you know what to look at before opening it — [L3123](../../source/src/shell.html#L3123) `.job-fly .jf-row > .jf-rt b { display: block; padding: 0; font-size: 13px; line-height: 18`
- the two counts line up: same box, same right edge, same baseline — [L3129](../../source/src/shell.html#L3129) `.side:not(.x) .nav-ready, .side:not(.x) .nav-watch-n { display: inline-flex; justify-conte`
- the work at the top of its own conversation: title, where it stands, the chart, what came out. Quiet frame, no card chrome — [L3134](../../source/src/shell.html#L3134) `.chat-shell .ch-work { padding: 4px 0 18px; margin-bottom: 6px; border-bottom: 1px solid r`
- a job's running-total ticks, in a thread on any page (the Agents page's own sheet only reaches its own page) — [L3143](../../source/src/shell.html#L3143) `.chat-shell .jw { --trk: #e2e7ec; }`
- the legend's keys, drawn like the marks they stand for — [L3153](../../source/src/shell.html#L3153) `.jv-sw { display: inline-block; flex: none; }`
- the job card's menu is North's menu (same as the chat's): white, hairline edge, soft drop, navy type, left aligned — [L3161](../../source/src/shell.html#L3161) `.agx.jm-host .cd-menu { top: 44px; right: 16px; min-width: 190px; padding: 4px !important;`
- no stroke to show a button is open or focused: open is a soft fill — [L3166](../../source/src/shell.html#L3166) `.agx.jm-host .cd-ib:focus, .agx.jm-host .cd-ib:focus-visible { outline: none; box-shadow: `
- the job card's header (and its menu) sits above the card's content: the menu is never drawn under the chart — [L3175](../../source/src/shell.html#L3175) `.agx.jm-host .cd.jm-card .cd-h { position: relative; z-index: 7; }`
- one window at a time: while a conversation is open, Home's greeting steps back with its field — [L3177](../../source/src/shell.html#L3177) `.chat-open:not(.chat-talking) .home-page .hello h1 { opacity: 0; filter: blur(4px); transi`
- Home's greeting a step under the 40px page titles (phones keep their own sizes) — [L3179](../../source/src/shell.html#L3179) `@media (min-width: 700px) { .home-page .hello h1 { font-size: 36px; } } /* Home's greeting`
- the work's tray sits under its findings, like every answer's — [L3186](../../source/src/shell.html#L3186) `.chat-shell .ch-msg.ch-work { display: block; }`
- who's in this conversation: their faces beside the title, overlapping like a group thread's — [L3190](../../source/src/shell.html#L3190) `.chat-head .ch-crew { display: inline-flex; align-items: center; margin-left: 8px; }`

### Sam's Home as a board (field.jsx): the score in the band, North's one move, then his month in four zones

- Sam's Home as a board (field.jsx): the score in the band, North's one move, then his month in four zones — [L3195](../../source/src/shell.html#L3195) `.fd { display: flex; flex-direction: column; min-width: 0; }`

### game mode (game.jsx): the close, played on a target. One deliberate look: deep navy, light type

- game mode (game.jsx): the close, played on a target. One deliberate look: deep navy, light type — [L3293](../../source/src/shell.html#L3293) `.fd-head-r { display: flex; align-items: center; gap: 10px; }`

### game mode, Sam's street (street.jsx): the Agents board's paper and line, as a neighbourhood

- game mode, Sam's street (street.jsx): the Agents board's paper and line, as a neighbourhood — [L3368](../../source/src/shell.html#L3368) `.strt { position: fixed; inset: 0; z-index: 2147482000; display: flex; flex-direction: col`

### game mode: Sam's world (world.jsx). Mixed media: photo miniatures, our puppets, grainy flat signs, white hand line, frosted glass

- game mode: Sam's world (world.jsx). Mixed media: photo miniatures, our puppets, grainy flat signs, white hand line, frosted glass — [L3427](../../source/src/shell.html#L3427) `.wd { --g: #c9d8e4; --g2: #dfe8ef; position: fixed; inset: 0; z-index: 2147482000; overflo`

### game mode: Sam's block (realworld.jsx). A real photograph; our crew, coral signs, white line and frosted glass on top

- game mode: Sam's block (realworld.jsx). A real photograph; our crew, coral signs, white line and frosted glass on top — [L3490](../../source/src/shell.html#L3490) `.rw { position: fixed; inset: 0; z-index: 2147482000; overflow: hidden; background: #2b3a4`

### Sam's board v2: columns are where a job is; priority sits on each piece. System cards, buttons, toggle.

- Sam's board v2: columns are where a job is; priority sits on each piece. System cards, buttons, toggle. — [L3558](../../source/src/shell.html#L3558) `.fd-head .seg { flex: none; }`
- clipped top to bottom only: a file opened beside widens the card to the right, past the stage — [L3563](../../source/src/shell.html#L3563) `.fd-stage.is-open { overflow-x: visible; overflow-y: clip; overflow-clip-margin: 24px; } /`
- the opened piece: grows from its slot to fill the board or table — [L3590](../../source/src/shell.html#L3590) `.fd-open { position: absolute; z-index: 6; }`
- the running-total ticks at reading size (job threads, job cards, Sam's score): same as the chat's Booked ARR card — [L3653](../../source/src/shell.html#L3653) `.bt { --trk: #ededed; position: relative; width: 100%; }`

### Sam's board, audit pass: system sizes everywhere

- Sam's board, audit pass: system sizes everywhere — [L3667](../../source/src/shell.html#L3667) `.fd-play.btn-sec { height: 32px; padding: 0 14px; font-size: 13px; }`
- an opened row fills exactly the table, so the picture tightens to fit it — [L3719](../../source/src/shell.html#L3719) `.fd-o-in.is-tight .fd-o-l { padding: 16px 28px 10px; }`

### Sam's board, pass 3

- the note bar in an opened job is Home's ask bar at its docked size — [L3785](../../source/src/shell.html#L3785) `.fd-o-r .composer.fd-o-ask { flex: none; margin: 0 14px 0 24px; max-width: none; height: 4`
- your call sits at the lower left of an opened job, under its picture; the right side is the conversation — [L3793](../../source/src/shell.html#L3793) `.fd-o-calls { display: flex; gap: 8px; margin-top: auto; padding-top: 20px; }`
- rows you can point at and open (deals, prospects): sidebar hover, details open under the row — [L3797](../../source/src/shell.html#L3797) `.fd-hr-t { display: flex; flex-direction: column; font-size: 13px; line-height: 18px; colo`
- an opened row and what it opens are one piece: the row's tint carries on into the detail (no second grey box under it) — [L3814](../../source/src/shell.html#L3814) `.fd-hr.is-open .chs-hover { border-radius: 6px 6px 0 0; }`
- list prospects: the last column ("why") wraps; deals: ARR right aligned (last column) — [L3824](../../source/src/shell.html#L3824) `.fd-hr-t .fd-hr > .fd-hc.is-last { white-space: normal; }`

### Messages: conversation attached to the work (talk.jsx)

- Messages: conversation attached to the work (talk.jsx) — [L3843](../../source/src/shell.html#L3843) `.ms-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; background: var(`
- composer: who and what above the field — [L3910](../../source/src/shell.html#L3910) `.ms-comp { padding: 10px 24px 18px; }`

### a hand-off lives on its piece: people in the piece's conversation

- a hand-off lives on its piece: people in the piece's conversation — [L3960](../../source/src/shell.html#L3960) `.fd-ppl { display: inline-flex; flex: none; } .fd-ppl > * + * { margin-left: -4px; }`
- opened piece, per Seth's Figma (Opened job 5:2): priority alone above the title; the figures lead, one sentence a line; the right side on its own soft ground; steps fold to the live one with a toggle — [L3979](../../source/src/shell.html#L3979) `.fd-o-desc.is-lead { max-width: none; margin-top: 10px; font-size: 14px; line-height: 23px`
- Sam's Home as the loop: Needs you, Talking, Moving, Landed. Chats are cards like pieces; a chat opens as the same shape as an opened piece (the talk on the right, the work it made on the left) — [L4006](../../source/src/shell.html#L4006) `.fd-board { grid-template-columns: repeat(4, minmax(0, 1fr)); }`
- one chat: conversations listed flat (waiting on you first), each with who's in it and the last word; teammates in a conversation read like the agents do — [L4051](../../source/src/shell.html#L4051) `.chs-flat { margin: 0 !important; }`
- Home as the loop, for a lot going on: Needs you is the one list (the top four; the rest fold); talk, work in motion and what landed are a quiet line each that opens in place — [L4071](../../source/src/shell.html#L4071) `.fd-loop { display: flex; flex-direction: column; gap: 22px; }`
- conversations grouped by who's in them: names lead (that's what you look for), each subject under them with its last word — [L4093](../../source/src/shell.html#L4093) `.chs-who { display: flex; flex-direction: column; }`
- Home as a list in priority order: who you're in it with, what it's about, where it stands, what's yours to do — [L4102](../../source/src/shell.html#L4102) `.fd-rows { display: flex; flex-direction: column; border-top: 0.5px solid var(--line); }`
- Sam's Home, craft pass: what's going on (quiet, under the ask), then the short list of what needs you. No dividers; faces carry who — [L4121](../../source/src/shell.html#L4121) `.fd-since { max-width: 837px; margin: 22px 0 0 5px; }`
- New business as a space: a title with who's here, North's one sentence, then the numbers (all pointable; ⌘K asks anywhere) — [L4167](../../source/src/shell.html#L4167) `.nb { padding-top: 4px; }`
- voice: the bar that listens, wherever you are — [L4197](../../source/src/shell.html#L4197) `.voice.is-v .bars i { display: inline-block; }`
- the chat opens on what's waiting on you (Sam's seat): the same rows as Home, each with its one move — [L4222](../../source/src/shell.html#L4222) `/* the rail: people by name, then (after a real gap) what you asked North, by topic */`
- the rail: people by name, then (after a real gap) what you asked North, by topic — [L4223](../../source/src/shell.html#L4223) `.chs-l { gap: 0; }`
- the open conversation runs the full width of the list: faces in the faces' column, the reply as wide as the rows — [L4243](../../source/src/shell.html#L4243) `.fd-ti-in { padding: 4px 10px 16px 8px; max-width: none; }`
- focus: Home becomes the work. The list folds to a column; the item takes the rest — [L4248](../../source/src/shell.html#L4248) `.fx-h { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;`
- the list itself: dividers between rows only — [L4282](../../source/src/shell.html#L4282) `.fd-rows { border-top: 0; }`
- the chat's list, Slack-shaped: sections that fold, one line per person or topic, bold + count only when someone waits on you — [L4289](../../source/src/shell.html#L4289) `.chs-l.sl { gap: 14px; margin-top: 12px; }`
- what you could ask is the full screen's; the pop-out is just the field — [L4297](../../source/src/shell.html#L4297) `.chat-shell.is-float .chat-moving { display: none; } /* what you could ask is the full scr`
- files: a file in a conversation, and the file itself in the panel — [L4320](../../source/src/shell.html#L4320) `.fcard { display: flex; align-items: center; gap: 10px; width: 100%; max-width: 360px; mar`
- in the open file the slide fits the space left above the strip, so every slide is in view without scrolling — [L4333](../../source/src/shell.html#L4333) `.fm .fm-b.is-deck { overflow: hidden; display: flex; flex-direction: column; }`
- a slide, drawn at 960 × 540: two sizes of type a slide, the deck's own colours — [L4345](../../source/src/shell.html#L4345) `.sd { position: relative; width: 960px; height: 540px; padding: 56px 64px; box-sizing: bor`
- a slide changed by voice says so, quietly, top right (inside the 960×540 slide's 56px padding) — [L4350](../../source/src/shell.html#L4350) `.sd-rev { position: absolute; top: 24px; right: 28px; font-size: 15px; line-height: 20px; `
- opened in place: the item grows out of its row to fill your work (the chart-tile opening), and folds back into it — [L4373](../../source/src/shell.html#L4373) `.fd-grow .mt-body { background: var(--paper); }`
- the row it lands as: above the content as that fades — [L4374](../../source/src/shell.html#L4374) `.gw-land { position: absolute; top: 0; z-index: 3; pointer-events: none; } /* the row it l`
- the header is the row it grew from: same face column (52), same text start (x of the row's name) — [L4379](../../source/src/shell.html#L4379) `.gw-item .fx-h { display: grid; grid-template-columns: var(--face-col) minmax(0, 1fr) auto`
- the face stays exactly where the row had it — [L4380](../../source/src/shell.html#L4380) `.gw-item .fx-face { display: inline-flex; align-items: center; justify-content: flex-start`
- everything under the header starts where the row's text starts, and keeps a reading width — [L4393](../../source/src/shell.html#L4393) `.gw-item .fx-rel, .gw-item .fx-msgs, .gw-item .fx-b, .gw-item .fx-f { padding-left: calc(8`
- never past the talk column when a doc is open — [L4396](../../source/src/shell.html#L4396) `.gw-item .fx-msgs > *, .gw-item .fx-rel > *, .gw-item .fx-f > * { max-width: min(760px, 10`
- a new conversation with work waiting: the field rides higher so the list fits under it (the heading sits where Home's greeting does) — [L4410](../../source/src/shell.html#L4410) `/* ---------------------------------------------------------------- substance: things have`

### substance: things have bodies, type has weight

- substance: things have bodies, type has weight — [L4411](../../source/src/shell.html#L4411) `:root { --bubble: #f1eeea; } /* a warm grey on North's warm paper: people's words sit in i`
- a warm grey on North's warm paper: people's words sit in it — [L4411](../../source/src/shell.html#L4411) `:root { --bubble: #f1eeea; } /* a warm grey on North's warm paper: people's words sit in i`
- the open item: a real headline, the row's own face (36), messages you can read from a step back — [L4413](../../source/src/shell.html#L4413) `.gw-item .fx-h { padding-top: 20px; padding-bottom: 18px; }`
- the reply field: a body you'd want to type into — [L4420](../../source/src/shell.html#L4420) `.gw-item .composer.fx-ask { height: 52px; border-radius: 14px; padding: 0 8px 0 18px; }`
- what it's about: a tile, not a tag — [L4425](../../source/src/shell.html#L4425) `.fx-rel button { padding: 8px 12px; border-radius: 10px; background: var(--bubble); font-s`
- a file is a thing: a tile with an icon chip — [L4428](../../source/src/shell.html#L4428) `.fcard { max-width: 380px; gap: 12px; padding: 12px 16px 12px 12px; border: 0; border-radi`
- Home: rows you can read at a glance, the face the open item will keep — [L4433](../../source/src/shell.html#L4433) `.fd-row { grid-template-columns: var(--face-col) minmax(0, 1fr) auto; min-height: 76px; pa`
- life: an agent at work is visibly working — [L4441](../../source/src/shell.html#L4441) `.fd-dots { display: inline-flex; gap: 2px; margin: 0 2px 0 4px; vertical-align: middle; }`
- the chat speaks the same language: people in bubbles, you in navy, North plain — [L4446](../../source/src/shell.html#L4446) `.gw-item .fx-who b { font-size: 15px; } /* the row's name, unchanged, as it becomes the he`
- the row's name, unchanged, as it becomes the header — [L4446](../../source/src/shell.html#L4446) `.gw-item .fx-who b { font-size: 15px; } /* the row's name, unchanged, as it becomes the he`
- a long conversation scrolls under a soft edge, never a hard cut at the line — [L4448](../../source/src/shell.html#L4448) `.gw-item .fx-msgs { -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 22p`
- conversations as they were: face, name, the words as plain text (people and North alike); your own words the same way — [L4450](../../source/src/shell.html#L4450) `.fx-m { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; }`

### a department's home

- a tile: North's chart material (the well frame, the paper body), no shadow, no outline — [L4462](../../source/src/shell.html#L4462) `.dh-fi { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 10p`
- no metrics: the header keeps the height the status bars give every other department, so the page below lands in the same place — [L4474](../../source/src/shell.html#L4474) `/* a department's header grows with its lead line and who's here; the band follows it (mea`
- a department's header grows with its lead line and who's here; the band follows it (measured), the home starts 28px under it — [L4475](../../source/src/shell.html#L4475) `.content.ch-page:has(.dh)::before { height: var(--band-h, 277px); }`
- a department's home, built from Home's parts: the greeting's type, Home's graph tiles, Home's rows — [L4477](../../source/src/shell.html#L4477) `.dhp-head { margin: 46px 0 0; }`
- band ends 16px under the header; the tiles start 40px under the band, the gap every page uses — [L4483](../../source/src/shell.html#L4483) `.dhp .top.is-dept { margin-top: 56px; } /* band ends 16px under the header; the tiles star`
- the open item: the row's face and name stay put; one medium title; messages that read like a page, not a feed — [L4510](../../source/src/shell.html#L4510) `.gw-item .fx-h { grid-template-columns: var(--face-col) minmax(0, 1fr) auto; gap: 12px; pa`
- the name never wraps; only the status line truncates — [L4518](../../source/src/shell.html#L4518) `.fx-rel span, .fx-rel b { white-space: nowrap; flex-shrink: 0; } /* the name never wraps; `
- a department: one medium title, quiet meta, room between the groups — [L4532](../../source/src/shell.html#L4532) `.dhp-head .hello h1 { font-size: 30px; line-height: 36px; font-weight: 500; letter-spacing`
- faces in a group: overlapped, five at most, then +N (stack.jsx). No ring or outline; the overlap is the separation — [L4544](../../source/src/shell.html#L4544) `.stk { display: inline-flex; align-items: center; flex: none; }`
- the count sits in front, so it reads whole — [L4547](../../source/src/shell.html#L4547) `.stk-more { position: relative; z-index: 9; /* the count sits in front, so it reads whole `
- other decks' slides (cover / statement / list), and a report's figures as a quiet table — [L4550](../../source/src/shell.html#L4550) `.sd-g .sd-st { margin: auto 0 60px; max-width: 30ch; font-size: 34px; line-height: 44px; c`
- voice stays on top of an open file: you're talking to it — [L4562](../../source/src/shell.html#L4562) `.vx { z-index: 3100 !important; } /* voice stays on top of an open file: you're talking to`
- the sunk tray, used more: the stage a deck sits on, a file attached to a message — [L4565](../../source/src/shell.html#L4565) `.gw-item .fx-f { margin-top: auto; } /* the reply stays plain: the sunk tray didn't read o`
- the reply stays plain: the sunk tray didn't read on a conversation — [L4565](../../source/src/shell.html#L4565) `.gw-item .fx-f { margin-top: auto; } /* the reply stays plain: the sunk tray didn't read o`
- Sam's seat · Figma 17:217 / 27:2032: the page takes one linear wash (cool at the top left, warm at the bottom right), and the ask bar sits in a sunk well that carries the same wash a touch warmer. The field stays white inside it, 6px in. — [L4572](../../source/src/shell.html#L4572) `.main.seat-sam { background: linear-gradient(162.2deg, #ebf0f5 5.54%, #f9f1ef 102.51%); }`
- the wash is the page now; the band keeps only its seat shadow — [L4573](../../source/src/shell.html#L4573) `.main.seat-sam .content::before { background: none; } /* the wash is the page now; the ban`
- a file beside a conversation (artifact-style): it takes the right 58% of the pane, the conversation re-flows into the rest. Same ease as the grow (.32,.72,0,1 · 500ms) so the two move as one. Full view takes the whole pane; Esc steps back. — [L4580](../../source/src/shell.html#L4580) `.gw-in[data-dochost] { position: relative; } /* the chat shell is already positioned (fixe`
- the chat shell is already positioned (fixed); never override it — [L4580](../../source/src/shell.html#L4580) `.gw-in[data-dochost] { position: relative; } /* the chat shell is already positioned (fixe`
- its left edge is the talk's edge — [L4581](../../source/src/shell.html#L4581) `.sdoc { position: absolute; z-index: 20; overflow: hidden; background: var(--paper); borde`
- the file stays put, anchored right, while the edge moves over it — [L4582](../../source/src/shell.html#L4582) `.sdoc-p { position: absolute; top: 0; right: 0; bottom: 0; } /* the file stays put, anchor`
- on Home, with a file open, the conversation's controls live in the file's set at the top right — [L4586](../../source/src/shell.html#L4586) `.gw-in:is(.has-doc, .doc-out) .gw-item .fx-h-r .fx-i { visibility: hidden; } /* until the `
- until the file has gone, the controls are its set — [L4586](../../source/src/shell.html#L4586) `.gw-in:is(.has-doc, .doc-out) .gw-item .fx-h-r .fx-i { visibility: hidden; } /* until the `
- with a file open the talk's room follows the file's edge frame by frame (set from script), so no CSS easing on top of it — [L4588](../../source/src/shell.html#L4588) `.gw-in.has-doc .gw-item :is(.fx-h, .fx-rel, .fx-msgs, .fx-b, .fx-f), .chat-shell.has-doc :`
- the divider drags. It shows itself only as a short soft grip on hover, never a stroke along the file — [L4591](../../source/src/shell.html#L4591) `.sdoc-grip { position: absolute; z-index: 5; top: 0; bottom: 0; left: 0; width: 12px; curs`
- "3 of 10" waits until the conversation has its width back — [L4600](../../source/src/shell.html#L4600) `.gw-in:is(.has-doc, .doc-out) .gw-item .fx-pos { display: none; } /* "3 of 10" waits until`
- the padding eases only while a file leaves (doc-out). Any other width change (the sidebar folding, the window) moves the field with its card in the same frame: an ease here made the field trail the card by half a second and stretch on the way — [L4603](../../source/src/shell.html#L4603) `.chat-shell.is-full.doc-out .chat-list { transition: padding .5s cubic-bezier(.32,.72,0,1)`
- a conversation's top is just its title, beside everyone in it — [L4608](../../source/src/shell.html#L4608) `.gw-item .fx-h.is-bare { align-items: center; }`
- @ in a reply on Home: the same picker as the chat's, sat on the field — [L4611](../../source/src/shell.html#L4611) `.gw-item .composer.fx-ask { position: relative; overflow: visible; }`
- voice, in glass: the page's own wash, frosted, so it floats over anything without a slab of navy. Depth from the sunk inner shadow (no drop shadow). The wave is the one colourful thing; the words read navy as they're heard. — [L4615](../../source/src/shell.html#L4615) `.vx { gap: 16px; min-width: 460px; max-width: min(680px, calc(100vw - 32px)); min-height: `

### routine card: a banner, the way a skill is offered — what it is, one description, the buttons; the example opens on ask

- routine card: a banner, the way a skill is offered — what it is, one description, the buttons; the example opens on ask — [L4634](../../source/src/shell.html#L4634) `/* a routine, as Sam drew it (Figma 44:3247): a paper surface sitting in a grey tray. What`
- a routine, as Sam drew it (Figma 44:3247): a paper surface sitting in a grey tray. What it is lives on the paper; what you can do sits in the tray below. Tray: 0.5 hairline, r8, 2px rim; surface r7 with 14/16/13 inside; actions 10 below, 14 to the edge. — [L4636](../../source/src/shell.html#L4636) `.rt { display: flex; flex-direction: column; margin-top: 12px; max-width: 600px; padding: `
- scrollbars: a 4px hairline that's barely there until you need it (darker under the pointer). WebKit/Blink draw it from these rules; Firefox gets its thin bar in the same ink. Nothing sets scrollbar-width elsewhere, or Chrome would ignore these. — [L4666](../../source/src/shell.html#L4666) `::-webkit-scrollbar { width: 10px; height: 10px; background: transparent; }`
- voice, second pass: real glass (thin, heavily blurred, a hairline edge and a soft lifted shadow, no inner shadow), and its content centred in the room it has. The Stop/Done button rides the right edge. — [L4674](../../source/src/shell.html#L4674) `.vx { justify-content: center; padding: 10px 92px; /* 92 = Stop (≈62) + its 10px inset + 2`
- 92 = Stop (≈62) + its 10px inset + 20px air, both sides so the middle stays centred — [L4674](../../source/src/shell.html#L4674) `.vx { justify-content: center; padding: 10px 92px; /* 92 = Stop (≈62) + its 10px inset + 2`
- the bar the voice opened in hands over its contents; the ask bar at the top steps away while you talk in a conversation — [L4684](../../source/src/shell.html#L4684) `[data-vx-under] > * { opacity: 0; transition: opacity .15s; }`
- frosted glass you can't read through: a strong blur and enough milk that the page under it goes soft, a hairline edge and the faintest lift. In a reply bar it's the same glass, in the bar's own box — [L4689](../../source/src/shell.html#L4689) `.vx { background: linear-gradient(162deg, rgba(244,247,250,.8), rgba(251,246,244,.84)) !im`
- every tile's picture sits on the same baseline, so the three footers line up — [L4707](../../source/src/shell.html#L4707) `.ar-t-viz { margin-top: auto; height: 36px; display: flex; flex-direction: column; justify`
- a deal's file: which deal, where it stands, and where this file is in its own review — [L4743](../../source/src/shell.html#L4743) `.ar-strip { display: flex; flex-direction: column; gap: 12px; margin: 0 0 22px; padding: 0`
- a narrow file (beside a conversation on a small screen): the name and its status share a line, what it is goes under — [L4754](../../source/src/shell.html#L4754) `.doc { container-type: inline-size; }`
- K: comments on a file. In pick mode the file takes a crosshair; a note pins where you clicked (face + words on paper, a hairline and a soft real shadow, the one place a shadow is allowed: it floats over the file) — [L4759](../../source/src/shell.html#L4759) `.cm-wrap { position: relative; }`
- voice, final: a small glass pill (40px tall, 440px wide), fixed under the page card's centre; it never moves or resizes while it's up. Inside: the wave (56×24 canvas), the line, a quiet ×. 14px type, one weight. The words flow left under a 20px fade once the line is full. Glass = thin wash + heavy blur + a hairline + one soft shadow. — [L4771](../../source/src/shell.html#L4771) `.vx { position: fixed; left: 50%; bottom: 24px; translate: -50% 0; z-index: 400; display: `
- "Play example" sits on the line, never under it — [L4786](../../source/src/shell.html#L4786) `.vx-f { display: flex !important; flex-direction: row !important; align-items: center; gap`
- account room, third pass: answer → what's left → folds. Rows share fixed columns (face 24 · step · who 88 · when 64), so every name and every Now/Next sits on one line down the card. — [L4796](../../source/src/shell.html#L4796) `.ar { gap: 20px; }`
- stages: one line, four stops. Reached = navy, now = coral, ahead = well; the line between fills as it goes — [L4819](../../source/src/shell.html#L4819) `.ar-stages { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); margi`
- Files: the department page's header and rows; one row of kind filters beside "All files" (text tabs, the active one navy and medium, a count after each; no pills, no strokes) — [L4840](../../source/src/shell.html#L4840) `.fl .fl-body { margin-top: 40px; }`
- Files as pictures: each tile is the file itself (first slide, or first page at real size, scaled) in the graph tiles' well frame, then its name and one line. 16px between tiles, 20px between rows. Hover: the picture eases forward a hair. — [L4850](../../source/src/shell.html#L4850) `.fl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(232px, 1fr)); ga`
- the team pages’ own section gap (64) is the gap — [L4868](../../source/src/shell.html#L4868) `.fl .dh-s + .dh-s { margin-top: 0; } /* the team pages’ own section gap (64) is the gap */`
- one callout everywhere, Home's own: a status reads in ink at 400 under a navy title ("Asked you" on Home's rows); where it sits (Waiting on you, the row that's now) carries the emphasis. No coloured text, no dots: coral is a chart mark only — [L4871](../../source/src/shell.html#L4871) `.fl-t em, .fl-t em.is-st { display: block; color: var(--ink); }`
- no coral dots or pills for "needs you" (Nov 10): Home's "7 need you" is ink after the title; in the chat a conversation waiting on you shows its name in navy 500 and a plain count, the way a mail client shows unread — [L4877](../../source/src/shell.html#L4877) `.fd-head h2 .fd-needn { margin-left: 10px; color: var(--mute); font-weight: 400; }`
- a file, in the Practice card's language (Figma 44:3311) but sized for a conversation: paper in a tray with a 1px rim, the icon beside what it is on the paper, where it stands on the tray. Hugs its title, 220–320 wide. — [L4910](../../source/src/shell.html#L4910) `.fcard { position: relative; display: flex; flex-direction: column; align-items: stretch; `
- ACTIVE / FOCUS RULE (always): no state is ever shown with a stroke, ring or outline. Focus and active read as a fill: a soft navy tint on light things, a soft light on navy things. This wins over every earlier focus rule. — [L4942](../../source/src/shell.html#L4942) `:focus, :focus-visible { outline: none !important; }`
- Files: tiles ⇄ list, as on Agents. The view switch sits after the kinds, the same height (28) and frame as that control; the chosen view is a navy fill, never a stroke. The list's rows rise in one by one (4px, .45s, 22ms apart). — [L4952](../../source/src/shell.html#L4952) `.fl-bar { align-items: center; }`
- on the page an icon tile is paper (the tray is for on paper) — [L4961](../../source/src/shell.html#L4961) `.fl-r .dh-fi { width: 28px; height: 28px; border-radius: 7px; background: var(--paper); } `
- Files: the kinds and the tiles/list switch set the whole page, so they sit across from the first section's heading. Every section heading row is the controls' height (28), so the tiles start the same distance under each heading; the first heading sits 44px under the header band. — [L4972](../../source/src/shell.html#L4972) `.fl .fl-body { margin-top: 72px; }`
- Account, cleaned up: the name, one line about them, then the one number big (Home's hero size), the chart, and what's next as one row. Everything else (every step, who's on it, files, what's been done) folds, summary at the back. — [L4979](../../source/src/shell.html#L4979) `.sdoc .ar { gap: 28px; }`
- in an open file the line sits under the name, in the header — [L4981](../../source/src/shell.html#L4981) `.fm-b .ar-sub { display: none; } /* in an open file the line sits under the name, in the h`
- a draft an agent wrote for you: it opens under your step, private, and sends as you — [L5001](../../source/src/shell.html#L5001) `.ar-draft { overflow: hidden; }`
- the Secondary button (navy at 7%): reads as a button, not a title — [L5019](../../source/src/shell.html#L5019) `.fd-act { height: 28px; padding: 0 12px; border: 0; border-radius: 6px; background: var(--`
- the card's buttons are outline buttons: the card already frames the work, a filled button would shout over it — [L5021](../../source/src/shell.html#L5021) `.fd-act { background: transparent !important; box-shadow: inset 0 0 0 1px rgba(9,53,85,.22`
- the summary rows ("2 more need you", "In progress") are rows in the same list: same grid, height, divider and hover — [L5024](../../source/src/shell.html#L5024) `.fd-sum { width: 100%; border: 0; border-bottom: 0; background: none; font: inherit; text-`
- one text field on screen: with a Home item open, the top ask steps away (Esc closes the item and it comes back) — [L5029](../../source/src/shell.html#L5029) `.topbar .composer { transition: opacity .25s; }`
- account: plain titles; one Steps list (your step, the rest on ask); dividers run the panel's full width (the fm-b 32px gutter) — [L5033](../../source/src/shell.html#L5033) `.ar-lab-r { display: flex; align-items: baseline; justify-content: space-between; }`
- the agent's face stays visible: the agent button is the light secondary, never navy behind a dark face — [L5045](../../source/src/shell.html#L5045) `.ar-go.is-agent { background: var(--sec); color: var(--navy); padding-left: 8px; }`
- an open file's top: the controls share the first line with the small "who · kind · status" line, so the name below runs the full width (no two-line title squeezed beside the icons) — [L5051](../../source/src/shell.html#L5051) `.fm-h { display: block; position: relative; padding: 18px 32px 16px; }`
- the eyebrow and the controls share the first row (the eyebrow ends where the controls begin, at any width or number of controls); the title and its line under it take the full width below — [L5055](../../source/src/shell.html#L5055) `.fm-h { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 16px; align`
- who's doing what on a file, as rows (face, step, where it stands), dividers the panel's full width — [L5065](../../source/src/shell.html#L5065) `.fm-b .ar-strip { gap: 10px; margin: 0 -32px 22px; padding: 0; border-bottom: 0; }`
- the steps at the end of a file ("Before it goes") sit in the file's own column, on the same edges as the rows above — [L5071](../../source/src/shell.html#L5071) `.fm-b .doc .ar-flow { margin: 4px 0 0; } .fm-b .doc .ar-flow li { padding: 0; } .fm-b .doc`
- the "needs you" count in the sidebar: a plain number like the team scores beside it, never a coral badge — [L5076](../../source/src/shell.html#L5076) `.nav-need { min-width: 0; height: auto; padding: 0 2px; background: none !important; color`
- routine, edited in place: fields inside the card, Save and Cancel in the tray (no swap, no flash) — [L5079](../../source/src/shell.html#L5079) `.rt-form { display: flex; flex-direction: column; gap: 14px; margin-top: 14px; }`
- paper on the tray: selected without competing with Save — [L5088](../../source/src/shell.html#L5088) `.rt-seg-p { position: absolute; inset: 0; border-radius: 6px; background: #fefbf9; } /* pa`
- the number and, once you act, where it's headed beside it: no jump — [L5099](../../source/src/shell.html#L5099) `.ar-odds-n { display: flex; align-items: baseline; gap: 14px; } /* the number and, once yo`
- once you act: where it is now headed, in the line's colour — [L5100](../../source/src/shell.html#L5100) `.ar-odds em { margin: 0; font-style: normal; font-size: 13px; line-height: 18px; color: #0`

### an opened item that's moving, done, or a routine: the work on the left, what the left doesn't show on the right

- an opened item that's moving, done, or a routine: the work on the left, what the left doesn't show on the right · — [L5103](../../source/src/shell.html#L5103) `.gw-item:has(> .fx-b.fx-split), .gw-item:has(.rx-set.is-full) { container: gwi / inline-si`

### Files: the saved-charts board (Beyonce's Home) holding files. The tray carries the file card's texture

- Files: the saved-charts board (Beyonce's Home) holding files. The tray carries the file card's texture · — [L5194](../../source/src/shell.html#L5194) `.fl-board { margin-top: 40px; }`

### covers: a file's art, drawn from what it holds (16:9, on paper, on the textured tray)

- covers: a file's art, drawn from what it holds (16:9, on paper, on the textured tray) · — [L5212](../../source/src/shell.html#L5212) `.cv { position: relative; aspect-ratio: 16 / 9; display: flex; flex-direction: column; jus`
- in the header, under the title; the band ends 24px under it — [L5254](../../source/src/shell.html#L5254) `.wk-head .wk-bar { margin-top: 22px; } /* in the header, under the title; the band ends 24`
- Create's menu drops from under the button and grows out of its footprint (right edge, its width), down and leftward. It never wraps the button the way the Meetings menus wrap their text links: a filled button sitting inside a paper box reads as a glitch — [L5267](../../source/src/shell.html#L5267) `.wk-find .mg-dd-l.is-right .mg-dd-m { top: calc(100% + 6px); right: 0; left: auto; min-wid`
- room between In Progress and the library under it — [L5270](../../source/src/shell.html#L5270) `.wk-s + .wk-s { margin-top: 64px; } /* room between In Progress and the library under it *`
- the canon 15/22 heading, so tiles land 36px under its top as in the frame — [L5271](../../source/src/shell.html#L5271) `.wk-s > .dh-sec { margin: 0 0 14px; } /* the canon 15/22 heading, so tiles land 36px under`
- the deck tile: the same frame as every tile; inside, the next pictures stacked like cards, peeking out above — [L5276](../../source/src/shell.html#L5276) `.wk-dthumb { background: var(--well); } .wk-tile.wk-dtile:hover .wk-dthumb { background: #`
- the tile's grey foot: how far along (or when) on the left, whose it is on the right as a face — [L5284](../../source/src/shell.html#L5284) `.wk-tf { display: flex; align-items: center; justify-content: space-between; gap: 10px; he`
- the bar on the left, its percentage in the right corner — [L5286](../../source/src/shell.html#L5286) `.wk-tf .pk-pr { flex: 1; display: flex; align-items: center; justify-content: space-betwee`
- no picture yet: the working mark on paper, in the same frame as a picture — [L5287](../../source/src/shell.html#L5287) `.wk-thumb .wk-task.wk-job { background: var(--paper); } /* no picture yet: the working mar`
- an agent's job has no picture yet: its working mark stands on its own, no well behind it — [L5315](../../source/src/shell.html#L5315) `.wk-rp.is-job, .wk-rp.is-job .wk-pic, .wk-rp.is-job .wk-task { background: none; }`
- the page never gets too short to keep its controls docked, so searching from the bar can't scroll the bar away — [L5324](../../source/src/shell.html#L5324) `.wk { min-height: calc(100vh + 160px); }`
- In Progress rows: the same columns as Done; the row opens in place to every step and a way to change it — [L5328](../../source/src/shell.html#L5328) `.wk-pi { position: relative; list-style: none; }`
- "See 6 more in progress": a row in the list's own grid, a hairline above it like the rows' — [L5341](../../source/src/shell.html#L5341) `.wk-r.wk-more { width: calc(100% + 24px); height: 64px; padding: 0 12px; border: 0; backgr`
- down by half the peek, so the whole deck (cards behind included) sits centred in the row — [L5344](../../source/src/shell.html#L5344) `.wk-deck { position: relative; top: 3px; display: block; width: 64px; height: 40px; } /* d`
- the thumbnail frame (the warm well) at a hairline: a half pixel, a step deeper so it still reads — [L5345](../../source/src/shell.html#L5345) `.wk-deck .wk-dk { position: absolute; left: 0; top: 0; transform-origin: 50% 0; padding: 0`
- a card resting on another shades it; the back card casts nothing — [L5347](../../source/src/shell.html#L5347) `.wk-deck .wk-dk.is-over { box-shadow: 0 -1px 3px rgba(9,53,85,.08); } /* a card resting on`
- "N more": the global hover (grows from the cursor) needs a box to grow in, so the link gets the row's own padding — [L5350](../../source/src/shell.html#L5350) `.wk-sub .nd-more { position: relative; display: inline-flex; align-items: center; height: `
- the last row of a section has no rule under it — [L5353](../../source/src/shell.html#L5353) `.wk-list > :last-child::after, .wk-list > .wk-pi:last-child::after { display: none; }`
- the demo buttons stay out of the way: they show only with #demos on the link — [L5378](../../source/src/shell.html#L5378) `:root:not(.show-demos) .demo-land { display: none !important; }`
- an opened item fills the window from under "Your work": the page doesn't scroll under it, so it can't ride up over the bar — [L5380](../../source/src/shell.html#L5380) `html.home-item-open .main .scroll { overflow: hidden !important; }`
- a file open beside the full chat: its own controls (comment, expand, collapse) are the set; the chat's (watching, history, close) step out until it's gone, the same rule as an opened item on Home — [L5384](../../source/src/shell.html#L5384) `.chat-shell.has-doc .chat-head > :is(.wl-wrap, button, .ibtn, .ch-ctl, .chat-ctl) { visibi`
- a run: one line at the end names its routine and opens it — [L5387](../../source/src/shell.html#L5387) `.rx-from { display: flex; align-items: center; gap: 8px; align-self: flex-start; max-width`
- the routine, opened on its own: what it is and its settings on the left, its runs on the right — [L5392](../../source/src/shell.html#L5392) `.rx-set-a { display: flex; flex-direction: column; gap: 22px; }`

### what needs you, by whose it really is

- what needs you, by whose it really is — [L5407](../../source/src/shell.html#L5407) `.nc-h { display: flex; align-items: center; justify-content: space-between; gap: 16px; pad`
- Sam's Home arrives the way Beyonce's does (the intro's own timings): the greeting drops in, then the ask, then the work settles in from a touch larger, then what's moving, then the number — [L5424](../../source/src/shell.html#L5424) `@keyframes nDrop { from { opacity: 0; transform: translateY(-12px); filter: blur(8px); } t`

### Files: one list to find a file by. Each row carries the file's cover, small, on the textured tray

- Files: one list to find a file by. Each row carries the file's cover, small, on the textured tray — [L5435](../../source/src/shell.html#L5435) `.fl2 { margin-top: 40px; }`
- handing work to an agent: the agent's face waits by the button; on Let, a teal sweep runs across the row from the button (the agent taking it), the line says who has it, and the row flies down into In progress — [L5460](../../source/src/shell.html#L5460) `.fd-let { display: inline-flex; align-items: center; gap: 10px; }`
- landed in In progress: a soft teal wash that fades, so you can see where it went — [L5471](../../source/src/shell.html#L5471) `.fd-mv-r.is-fresh { animation: mvFresh 2.6s cubic-bezier(.22,1,.36,1) both; }`
- a routine opened on Agents: the same opened-item box as Home, fixed over the page's card — [L5475](../../source/src/shell.html#L5475) `.fd-open.rt-sheet { position: fixed; z-index: 60; }`
- Sam's Home: the header texture takes the band's height at once (easing it from the last page's height drew the pattern across the card for a moment as the page came in) — [L5483](../../source/src/shell.html#L5483) `.home-page.is-field .hw-wrap { transition: none; }`
- in the card, a row's hover (and the hand-off sweep) runs the card's full width, edge to edge of the paper, and the last row's runs to the paper's bottom; the paper clips it to its own corners — [L5487](../../source/src/shell.html#L5487) `.fd-rows.fd-nc-p { overflow: hidden; }`
- Beyonce's Home: the tiles in one row (her numbers first); opened, the row makes room on the tile's curve — [L5492](../../source/src/shell.html#L5492) `.top.is-lead { display: block; margin-top: 56px; }`
- her Q4 goals: tiles on the number tiles' foundation (they open the same way). Opened, the right panel is the goal's moves — [L5495](../../source/src/shell.html#L5495) `.home-page > .gq-h { margin: 64px 0 0; font-size: 20px; line-height: 26px; font-weight: 50`
- Q4 goals: a header that says where the quarter stands, the goals 2×2 on the left, what needs her on the right — [L5499](../../source/src/shell.html#L5499) `.gq-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 12px; margin-to`
- leadership's ARR movement as the scoreboard's hero: fills its three columns and two rows, Total ARR's number under the title — [L5504](../../source/src/shell.html#L5504) `.k-hero { min-width: 0; display: flex; }`
- the footer keeps its 36px; the plot gives way, never the footer — [L5506](../../source/src/shell.html#L5506) `.k-hero .card-foot { flex: none; } /* the footer keeps its 36px; the plot gives way, never`
- Needs you, in the header under the ask: one line per thing, its action at the end of the line, five then "See more" — [L5513](../../source/src/shell.html#L5513) `.nd-wrap { margin-top: 20px; max-width: 876px; } /* anchor: the ask bar's send button (rig`
- anchor: the ask bar's send button (right edge 1089 at 1440, the column starting at 265). A row keeps 52px right of its button (20 padding + the 32px set-aside x), so 1089 + 52 - 265 = 876: every button ends where the send button ends — [L5513](../../source/src/shell.html#L5513) `.nd-wrap { margin-top: 20px; max-width: 876px; } /* anchor: the ask bar's send button (rig`
- straight under the ask: the lines line up with the field — [L5516](../../source/src/shell.html#L5516) `.chat-open .content:has(.nd-wrap):not(.ch-page)::before { transition: height .45s cubic-be`
- one line a row: the context gives way before the row grows a second line — [L5529](../../source/src/shell.html#L5529) `@media (min-width: 700px) { .nd-w { flex-wrap: nowrap; } .nd-w b { flex: none; } .nd-w > s`
- the brief: the situation, three facts, the two ways to go (each with its button). Two sizes: 13 and 12 — [L5536](../../source/src/shell.html#L5536) `.bf { display: flex; flex-direction: column; }`
- the facts as a ledger: what on the left, the figure on the right — [L5539](../../source/src/shell.html#L5539) `.bf-facts { display: flex; flex-direction: column; gap: 4px; margin: 9px 0 0; }`
- the two ways to go, each its own card with its button under it — [L5544](../../source/src/shell.html#L5544) `.bf-opts { display: flex; flex-direction: column; gap: 9px; margin: 19px 0 0; padding: 0; `
- In progress under Needs you: Sam's rows, lined up with the lines above (face at 20px, title at 54px) — [L5556](../../source/src/shell.html#L5556) `/* links that open more ("See 2 more", "See more", "See less") read as links: underlined, `
- links that open more ("See 2 more", "See more", "See less") read as links: underlined, always (Home's is a row, below) — [L5557](../../source/src/shell.html#L5557) `html :is(.nd-more, .agt-more, .ag-more, .lv2-more, .mg-more, .mx-more), html :is(.nd-more,`
- the header band 20px deeper than it was (14 here + the See-more row's 6 extra): the band and the page under it follow the header's bottom — [L5558](../../source/src/shell.html#L5558) `@media (min-width: 700px) { .nd-wrap { padding-bottom: 14px; } } /* the header band 20px d`
- the hand-off reads as one lit line: it holds lit where it was, travels lifted, lands and lets the light go — [L5563](../../source/src/shell.html#L5563) `.nd-row.is-going { background: var(--paper); border-radius: 12px; }`
- an open line is a card: paper, the move larger, the goal above it, the brief under it (Seth's Figma, node 2:21) — [L5574](../../source/src/shell.html#L5574) `.nd-row { transition: background-color .35s, border-radius .35s; }`
- the hover's own colour: hovering into opening is one continuous surface; the white option cards are what stand out — [L5575](../../source/src/shell.html#L5575) `.nd-row.is-on { background: rgba(9,53,85,.05); border-radius: 12px; } /* the hover's own c`
- the brief starts under the title (20 + 22 face + 12) and ends at the buttons' edge — [L5582](../../source/src/shell.html#L5582) `.nd-row.is-on .nd-more-in > div { padding: 14px 52px 24px 54px; } /* the brief starts unde`
- Home's "N more": the same hover as every other row (grows from the cursor), its text on the rows' titles (x319) — [L5589](../../source/src/shell.html#L5589) `.nd-sub .nd-more { position: relative; display: inline-flex; align-items: center; height: `
- the board's documents: the page itself (open it full screen from the corner, or by clicking it) beside what's left on it — [L5593](../../source/src/shell.html#L5593) `.bd-doc { position: relative; height: 300px; } /* at rest the preview fills the card; on h`
- at rest the preview fills the card; on hover it steps aside to 391 (one 16:9 slide at 220) for the breakdown — [L5593](../../source/src/shell.html#L5593) `.bd-doc { position: relative; height: 300px; } /* at rest the preview fills the card; on h`
- the site keeps its desktop composition and scales, like a slide — [L5600](../../source/src/shell.html#L5600) `.bd-fit.is-site { position: relative; height: 220px; border-radius: 8px; overflow: hidden;`
- covers made from what's in the document — [L5605](../../source/src/shell.html#L5605) `.bdc { position: absolute; inset: 0; display: block; overflow: hidden; border-radius: 8px;`
- the site: its page in a browser frame, Felix building a listing on a loop — [L5620](../../source/src/shell.html#L5620) `.bdc-site { background: #f6f4f1; }`
- a long board keeps the Saved Charts container exactly: the list is its own bordered card, as tall as the document beside it (it never sets the height), and the rows past the sixth scroll inside it — [L5660](../../source/src/shell.html#L5660) `.board.is-docs .card.list { height: 0; min-height: 100%; }`
- the Saved Charts height: six rows of the list beside it — [L5661](../../source/src/shell.html#L5661) `.board.is-docs .detail-surface { min-height: 305px; } /* the Saved Charts height: six rows`
- an open goal: the chart left, and on the right one scrolling column, the moves as cards and then North, with the message box at its foot. The line between the sides drags — [L5669](../../source/src/shell.html#L5669) `.mtile.is-goal .mo-r { padding-bottom: 0; min-height: 0; overflow: hidden; }`
- each move is a row of the column, with a line between rows that runs the column's full width — [L5681](../../source/src/shell.html#L5681) `.gq-mv { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 0 12px; padding: `
- North, under the moves: North asks, she says it, North says whose it is — [L5719](../../source/src/shell.html#L5719) `.gq-log { display: flex; flex-direction: column; gap: 12px; padding: 16px 24px 0; border-t`
- board covers: the cover is the whole section, in the board's chart language on paper; title over it, the breakdown rises on hover, a click opens it — [L5738](../../source/src/shell.html#L5738) `.board.is-docs .board-body .detail-surface { height: 440px; min-height: 440px; }`
- a chart on the taller board sits on its floor, like the covers — [L5741](../../source/src/shell.html#L5741) `.board.is-docs .detail-inner:not(.is-cover) > :last-child { margin-top: auto; } /* a chart`
- the art lifts to make room for the breakdown rising under it — [L5744](../../source/src/shell.html#L5744) `.bcv.is-hv .bcv-art { transform: translateY(-34px); } /* the art lifts to make room for th`
- the goal panel as status: who has each move and what's happening now (the tick meter); a move still waiting on her call says so and points to Needs you, where it's decided, once — [L5761](../../source/src/shell.html#L5761) `.gq-mv.is-track { grid-template-columns: 22px minmax(0, 1fr) auto; cursor: pointer; }`
- Needs you: set a decision aside (it stays on its goal, restorable there) — [L5769](../../source/src/shell.html#L5769) `.nd-x { flex: none; width: 24px; height: 24px; margin-left: -4px; color: var(--mute); opac`
- rows without it keep its space, so every button lines up — [L5771](../../source/src/shell.html#L5771) `.nd-x.is-sp { visibility: hidden; pointer-events: none; } /* rows without it keep its spac`
- a dash she asked North for: first on her Home, in the tiles' language; four tiles divided by full-height lines — [L5775](../../source/src/shell.html#L5775) `.cd { overflow: hidden; }`
- the same 44px the ARR card sits below the band — [L5776](../../source/src/shell.html#L5776) `.cd-in { padding: 44px 0 0; } /* the same 44px the ARR card sits below the band */`
- her morning, split like Sam's: what's hers, what an agent can take (teal), and the morning in ticks at the foot — [L5796](../../source/src/shell.html#L5796) `.nd-h { display: flex; align-items: center; justify-content: space-between; gap: 16px; pad`
- right edge: the rows' buttons (20px inset + the 24px set-aside slot + its 8px gap) — [L5796](../../source/src/shell.html#L5796) `.nd-h { display: flex; align-items: center; justify-content: space-between; gap: 16px; pad`
- an agent-take button grows its own teal from the cursor — [L5801](../../source/src/shell.html#L5801) `.rt-b.is-let > .hv-fill { background: rgba(9,132,134,.1); } /* an agent-take button grows `
- the rest, in one line under the top three: more of hers, and what an agent can take (with the one button that hands them over) — [L5806](../../source/src/shell.html#L5806) `.nd-rest { display: flex; align-items: center; gap: 10px; min-height: 30px; padding: 4px 5`
- a file's front page is its board cover: the cover slide carries the same art under its title; a doc opens on it — [L5815](../../source/src/shell.html#L5815) `.sd.has-art .sd-art { position: absolute; inset: 0; width: 100%; height: 100%; }`
- a call that landed: what came of it, and a plain verdict (teal held; dark red where it cost something) — [L5827](../../source/src/shell.html#L5827) `.nd-v { flex: none; font-size: 13px; line-height: 18px; font-weight: 500; color: #098486; `
- the rest of her morning as one strip of stages: each its ticks and a count; the open one reads navy, the rest recede — [L5836](../../source/src/shell.html#L5836) `.nd-strip { display: flex; align-items: center; gap: 6px; min-height: 40px; margin-top: 6p`
- the ways to go: their own band across the card's foot — [L5882](../../source/src/shell.html#L5882) `.nd-row.is-on .bf-opts { margin: 18px -52px -24px -54px; padding: 12px 16px 16px; gap: 8px`
- Figma's glass: radius 4; refraction and dispersion have no CSS twin — [L5912](../../source/src/shell.html#L5912) `-webkit-backdrop-filter: blur(4px) saturate(1.5); backdrop-filter: blur(4px) saturate(1.5)`
- the light from -45°: lit top-left edge, the far edge in shade — [L5913](../../source/src/shell.html#L5913) `box-shadow: inset 1px 1px 0 rgba(255,255,255,.75), inset -1px -1px 0 rgba(9,53,85,.05), 0 `
- no underline: it lights navy on hover — [L5917](../../source/src/shell.html#L5917) `.nbo-goal button { padding: 0; border: 0; background: none; font: inherit; color: inherit;`
- each call-out as wide as its words, never wrapped inside; a fifth would start a new line — [L5921](../../source/src/shell.html#L5921) `.nbo-facts { display: flex; flex-wrap: wrap; gap: 12px 40px; margin: 16px 0 0; } .nbo-fact`
- no close button: anywhere on the card that isn't a control closes it, and the pointer says so — [L5926](../../source/src/shell.html#L5926) `.nbo-head, .nbo-tray { cursor: pointer; } .nbo-opt { cursor: default; }`
- the ways on as buttons that say what they do: the recommended one filled, the rest outlined, the last one opens a line — [L5929](../../source/src/shell.html#L5929) `/* the call's tray, as a routine card's: the row of buttons on the tray's grey, 16 in like`
- the call's tray, as a routine card's: the row of buttons on the tray's grey, 16 in like the paper's text — [L5930](../../source/src/shell.html#L5930) `.nbo-tray .nbo-acts { margin-top: 0; padding: 0; }`
- every action on Home is the same outline button: no filled, no paper, no quiet text variants — [L5932](../../source/src/shell.html#L5932) `.nbo-acts .rt-b, .rt-b.nbo-back { height: 30px; padding: 0 12px; background: transparent; `
- the first way on is the main call: filled navy, cream words. The rest stay outlined — [L5935](../../source/src/shell.html#L5935) `.nbo-acts .rt-b:first-child { background: var(--navy); color: var(--paper); box-shadow: no`
- talking it through, in the card: the thread, then a copy of the main ask bar — [L5939](../../source/src/shell.html#L5939) `.nbo-chat { display: flex; flex-direction: column; gap: 10px; overflow: hidden; }`
- Something else: a small copy of the main ask bar (white, its edge, its corner) with the same round navy send and arrow — [L5948](../../source/src/shell.html#L5948) `.nbo-edit { display: flex; align-items: center; gap: 6px; }`
- the button's right edge lines up with every row's button above and below (the row's 20 + its 24 set-aside slot + 8) — [L5964](../../source/src/shell.html#L5964) `.nbo-opt { position: relative; display: flex; align-items: center; gap: 12px; padding: 12p`
- Figma: #f9f9f9 with a grain image on overlay — [L5966](../../source/src/shell.html#L5966) `background-size: 260px 260px; background-blend-mode: overlay; } /* Figma: #f9f9f9 with a g`
- the actions carry the card: the recommended way lifts off the tray, white, so it's the first thing you see; every button wipes in after its card lands — [L5973](../../source/src/shell.html#L5973) `.nbo-opt.is-rec { background-color: #fff; background-image: none; box-shadow: 0 0 0 0.5px `
- px to px: the card grows from the line to the brief — [L5993](../../source/src/shell.html#L5993) `.nd-sz { overflow: hidden; transition: height .5s cubic-bezier(.22,1,.36,1), opacity .35s `
- the × sits where every row's set-aside × sits — [L5995](../../source/src/shell.html#L5995) `.nbo-r { display: inline-flex; align-items: center; gap: 12px; margin: -6px -12px -6px 0; `
- two lines: the call. See more for the evidence — [L5997](../../source/src/shell.html#L5997) `.nbo-sit { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; over`
- reach for the ticker while a call is open and it comes back to full: its panel must never show the rows through it — [L6003](../../source/src/shell.html#L6003) `.nd.has-open .nd-ip:hover, .nd.has-open .nd-ip:has(.tp-push) { opacity: 1; } /* reach for `
- while a brief is open, its options are the only buttons — [L6004](../../source/src/shell.html#L6004) `.nd.has-open .nd-row:not(.is-on) .nd-a, .nd.has-open .nd-row:not(.is-on) .nd-x, .nd.has-op`
- the block marks the word while it's written, then lets go — [L6008](../../source/src/shell.html#L6008) `.mb-blk { transition: background-color .6s ease, color .6s ease, padding .6s ease; }`
- its hover pad reaches 8px out; the words stay on the titles — [L6012](../../source/src/shell.html#L6012) `.nd-sub .nd-more { margin: 0 0 0 -8px; } /* its hover pad reaches 8px out; the words stay `
- Home's "See 2 more": a row like the rows above it. Faces in the face column, words on the titles' edge, lit from the cursor — [L6015](../../source/src/shell.html#L6015) `html .nd-sub .nd-more.nd-more-row, html .nd-sub .nd-more.nd-more-row:hover { position: rel`
- a link: medium, like the other See-more links — [L6015](../../source/src/shell.html#L6015) `html .nd-sub .nd-more.nd-more-row, html .nd-sub .nd-more.nd-more-row:hover { position: rel`
- stamped in: a solid block as it lands, then it lets go to plain text (the type reference) — [L6030](../../source/src/shell.html#L6030) `.nd-stamp, .nbo-fig { display: inline-block; border-radius: 2px; animation: ndStamp 1.3s c`
- what an agent can take: a row like the others; its faces overlap — [L6040](../../source/src/shell.html#L6040) `.nd-faces { position: relative; width: 22px; height: 22px; } /* the faces share the one fa`
- the faces share the one face column, so the title still starts where every title starts — [L6040](../../source/src/shell.html#L6040) `.nd-faces { position: relative; width: 22px; height: 22px; } /* the faces share the one fa`
- overlapped on one line, the last face ending on the face column's edge: the extra faces reach left into the row's padding — [L6042](../../source/src/shell.html#L6042) `.nd-faces { display: inline-flex !important; justify-content: flex-end; align-items: cente`
- eight of each face showing past the next — [L6044](../../source/src/shell.html#L6044) `.nd-faces > * + * { margin-left: -14px; } /* eight of each face showing past the next */`
- In progress: a ticker strip (label, then label: figure in a well, hairlines between); hover holds it — [L6048](../../source/src/shell.html#L6048) `.tk { position: relative; display: flex; align-items: center; height: 36px; padding: 0 32p`
- the header's own bottom edge, card edge to card edge — [L6048](../../source/src/shell.html#L6048) `.tk { position: relative; display: flex; align-items: center; height: 36px; padding: 0 32p`
- its own layer: the panel that grows up out of a ticker item covers the rows, never shows them through — [L6049](../../source/src/shell.html#L6049) `.nd-ip { position: relative; z-index: 2; margin: 26px 0 -24px; } /* its own layer: the pan`
- the one you're on stays; the rest fall back — [L6061](../../source/src/shell.html#L6061) `.tk-run.is-held .tk-c:not(.is-on) { opacity: .3; } /* the one you're on stays; the rest fa`
- the panel the item grows into: the Watching dropdown's surface — [L6064](../../source/src/shell.html#L6064) `.tk-run { position: relative; z-index: 1; }`
- opened, the list above says it all: the strip keeps only its label — [L6068](../../source/src/shell.html#L6068) `.tk.is-open .tk-run { opacity: 0; pointer-events: none; } /* opened, the list above says i`
- a look over the shoulder of one piece of work (the ticker's panel, and a row of the list opened) — [L6072](../../source/src/shell.html#L6072) `.pk { display: flex; flex-direction: column; gap: 10px; white-space: normal; font-size: 13`
- reach for something in progress and the calls on you step back, so the panel reads on its own — [L6084](../../source/src/shell.html#L6084) `.nd .nd-swap { transition: opacity .35s cubic-bezier(.22,1,.36,1); }`
- what it's doing now, thinking: a light passes through the words, the way Claude shows it's working — [L6087](../../source/src/shell.html#L6087) `.pk-think { flex: 1; min-width: 0; color: #5f6d79; } /* the step being worked on; its lett`
- the step being worked on; its letters take a highlight in turn (LetterShine) — [L6087](../../source/src/shell.html#L6087) `.pk-think { flex: 1; min-width: 0; color: #5f6d79; } /* the step being worked on; its lett`
- the steps, folded under the toggle: one row each, the way Claude lists what it did — [L6099](../../source/src/shell.html#L6099) `.pk-st { margin: 0 -8px; padding: 0; list-style: none; overflow: hidden; }`
- In progress, taking over the header's list — [L6118](../../source/src/shell.html#L6118) `.nd-swap.is-swap { transition: height .5s cubic-bezier(.22,1,.36,1); overflow: hidden; }`
- 52: the status ends on the buttons' edge — [L6128](../../source/src/shell.html#L6128) `.pl-in { position: relative; display: flex; align-items: center; gap: 12px; min-height: 44`
- Meetings: the meetings on the left (by kind, cadence and next date); the latest one on the right, read like a short memo: the date as its title, a few plain sentences of what it was about, then Decided, Since then, Next time. Type, hairlines, faces and space, as on Home and Files. Two sizes for everything but the title and the story: 14 and 13 — [L6138](../../source/src/shell.html#L6138) `.mg-grid { display: grid; grid-template-columns: 244px minmax(0, 1fr); gap: 48px; margin: `
- the list: Home's board list, selection grows from where you clicked, hover from the cursor — [L6141](../../source/src/shell.html#L6141) `.mg-nav { display: flex; flex-direction: column; gap: 20px; } /* sticky makes its own laye`
- sticky makes its own layer: lift it, so its hover tip sits over the recap, not under it — [L6141](../../source/src/shell.html#L6141) `.mg-nav { display: flex; flex-direction: column; gap: 20px; } /* sticky makes its own laye`
- a label, not a heading: it sits behind the names — [L6142](../../source/src/shell.html#L6142) `.mg-nav h4 { margin: 0 0 4px; padding-left: 12px; font-size: 11px; line-height: 16px; font`
- title row centred on the toggle (y 381), the line the calendar header sits on — [L6154](../../source/src/shell.html#L6154) `.mg-grid:not(.is-cal) .mg-rc-h { position: sticky; top: 0; z-index: 5; margin: -16px -12px`
- the links' fills sit in the gap; the last one's text ends on the right edge — [L6159](../../source/src/shell.html#L6159) `.mg-rc-acts { display: flex; align-items: center; gap: 16px; flex: none; } /* the links' f`
- the space after the colon, whether the date is a plain line or the week dropdown — [L6162](../../source/src/shell.html#L6162) `.mg-rc-top { display: flex; align-items: center; flex-wrap: wrap; column-gap: 7px; } /* th`
- the hover fill hugs the date; its padding sits inside the gap so the text lands 7px after the colon either way — [L6164](../../source/src/shell.html#L6164) `.mg-rc-top .mg-d.is-btn { margin-left: -8px; padding: 0 8px; } /* the hover fill hugs the `
- who was there · how long · what was said · the ones before: links on the title's second line, each opens in place under it. The hover and open state is a fill, never a stroke; the fill's padding sits in the row gap so the text keeps the 16px rhythm — [L6173](../../source/src/shell.html#L6173) `.mg-rc-l { display: inline-flex; align-items: center; gap: 10px; height: 28px; margin: 0 -`
- a decision with a source: its row opens to the moment it was made; the minute sits on the right edge, like a task's due — [L6177](../../source/src/shell.html#L6177) `.mg ul.mg-dec.has-src { margin: 0 -10px; }`
- the moment: the line it came from in ink, the lines either side quiet; then the one way into the whole transcript — [L6186](../../source/src/shell.html#L6186) `.mg-mo { display: flex; flex-direction: column; gap: 4px; padding: 2px 10px 12px 40px; }`
- the task quote's own padding is the block's here — [L6188](../../source/src/shell.html#L6188) `.mg-q .mg-mo p { padding: 0; } /* the task quote's own padding is the block's here */`
- the transcript inside the meeting: under the title, Back to recap where the links were. The recap stays mounted under it, so coming back it's as you left it, without arriving again — [L6197](../../source/src/shell.html#L6197) `.mg-txin { margin-top: 20px; }`
- nothing pops on: the transcript lifts in like a meeting does, outward from the line you came for; the title, the line under it and the card's bar swap with the same lift; coming back, the recap fades up where it was — [L6200](../../source/src/shell.html#L6200) `@keyframes mgSwap { from { opacity: 0; transform: translateY(4px); } }`
- in the calendar's card, reading the transcript pins the title and Back under the card's bar, as the list does — [L6207](../../source/src/shell.html#L6207) `.mg-full .mg-rc.is-tx .mg-rc-h { position: sticky; top: 70px; z-index: 7; margin: 0 -12px;`
- the transcript file: its parts down the left with search over them, the lines on the right at reading width — [L6214](../../source/src/shell.html#L6214) `.tx { display: grid; grid-template-columns: 188px minmax(0, 64ch); gap: 40px; align-items:`
- your tasks first, under a quiet label — [L6235](../../source/src/shell.html#L6235) `.mg-ts-l { margin: 10px 0 2px; font-size: 13px; line-height: 20px; color: var(--mute); }`
- notes on a task: under the line it came from; @ brings up people and agents — [L6238](../../source/src/shell.html#L6238) `.mg-note { padding: 0 10px 8px 40px; font-size: 13px; line-height: 19px; color: var(--ink)`
- the field's 10px padding puts its text on the quote's edge — [L6240](../../source/src/shell.html#L6240) `.mg-mn { position: relative; display: flex; margin: 0 10px 12px 30px; } /* the field's 10p`
- the same width as everything under it — [L6248](../../source/src/shell.html#L6248) `.mg-story { margin: 14px 0 0; font-size: 16px; line-height: 26px; color: var(--navy); text`
- to confirm: Home's Needs you rows; the line North heard under each, then not needed / confirm on the right edge — [L6256](../../source/src/shell.html#L6256) `.mg-asks { overflow: hidden; }`
- since then: box (yours) or ring (an agent's, it fills itself) · what · who · when; the line it came from opens under it — [L6266](../../source/src/shell.html#L6266) `.mg ul.mg-ts { margin: 0 -10px; }`
- list rules run the full row, from the checkbox, number or face to the far edge: never starting at the text — [L6269](../../source/src/shell.html#L6269) `.mg-t + .mg-t::before { content: ""; position: absolute; left: 10px; right: 10px; top: 0; `
- the @ list hangs below the field; the open animation is long done by the time you type — [L6283](../../source/src/shell.html#L6283) `.mg-q { overflow: hidden; } .mg-q:focus-within { overflow: visible; } /* the @ list hangs `
- next time: numbered; then the doc or the deck — [L6287](../../source/src/shell.html#L6287) `.mg-ag li { position: relative; display: flex; align-items: flex-start; gap: 12px; padding`
- the date menu: grows out of the title it belongs to and holds it, on the menus' dial — [L6297](../../source/src/shell.html#L6297) `.mg-dd { position: relative; z-index: 3; }`
- People and Previous meetings: the same menu, grown out of a link on the title's second line. The link keeps its own negative margin, so the menu (left -8px) starts at the link's fill and covers it, as the date's did — [L6306](../../source/src/shell.html#L6306) `.mg-dd-l { display: inline-flex; }`
- on the right edge the menu grows leftward out of its link — [L6311](../../source/src/shell.html#L6311) `.mg-dd-l.is-right .mg-dd-m { left: auto; right: -8px; animation-name: mgUnitR; } /* on the`
- faces line up with the link's faces — [L6319](../../source/src/shell.html#L6319) `.mg-dd-r { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 10px 0 4`
- a person you can chat with: the row is the button — [L6320](../../source/src/shell.html#L6320) `.mg-dd-s > button.mg-dd-r { gap: 8px; padding: 0 10px 0 4px; } /* a person you can chat wi`
- each person, a rule across the menu, then everyone — [L6321](../../source/src/shell.html#L6321) `.mg-dd-s > .mg-dd-all { gap: 8px; padding: 0 10px 0 4px; margin-top: 4px; } /* each person`
- a meeting arrives in reading order; backwards only, so a step confirmed into Since then travels — [L6327](../../source/src/shell.html#L6327) `.mg-rc :is(.mg-rc-h, .mg-story, .mg-rc-tx, h3, .mg-dec li, .mg-t, .mg-a, .mg-ag li, .mg-ma`
- the panel: the strip's top line pushing up (the Watch dropdown's shape, turned over) — [L6332](../../source/src/shell.html#L6332) `.tp-push { position: absolute; bottom: calc(100% - 0.5px); z-index: 3; --tp-line: rgba(9,5`
- the last 44px is the item itself — [L6335](../../source/src/shell.html#L6335) `.tp-push .pk > * { animation: pkIn .42s cubic-bezier(.32,.72,0,1) both; animation-delay: .`
- quiet: it says what's moving, it doesn't ask for you — [L6336](../../source/src/shell.html#L6336) `.tk-l { font-size: 11px; line-height: 14px; font-weight: 500; letter-spacing: .06em; text-`
- leadership's header holds; the page slides up over it — [L6356](../../source/src/shell.html#L6356) `.content:has(.lead-head)::before { display: none; }`
- Meetings: the left column (List / Calendar on top), and the calendar card. One shape for every mark: a rounded rectangle (8px on dates and meetings, 6px on rows), never a circle beside a square — [L6375](../../source/src/shell.html#L6375) `.mg-left { position: sticky; top: 16px; z-index: 4; display: flex; flex-direction: column;`
- sticky makes its own layer: lifted, so what opens from it sits over the right — [L6375](../../source/src/shell.html#L6375) `.mg-left { position: sticky; top: 16px; z-index: 4; display: flex; flex-direction: column;`
- centred on the calendar's header row: card padding 16 + (row 40 − seg 28) / 2 − the 1px the card sits lower; same in List so the toggle never moves when pressed — [L6376](../../source/src/shell.html#L6376) `.mg-left > .seg { align-self: flex-start; margin: 23px 0 0 12px; } /* centred on the calen`
- pinned: toggle centred on the stuck title row (pad 12 + line 24/2 = 24 from the top; seg 23 + 28/2 = 37, so −13) — [L6377](../../source/src/shell.html#L6377) `.mg-grid:not(.is-cal) .mg-left { top: -13px; } /* pinned: toggle centred on the stuck titl`
- pinned: toggle centred on the calendar's pinned header row (16 + 40/2 = 36; 37 − 36 = −1) — [L6378](../../source/src/shell.html#L6378) `.mg-grid.is-cal .mg-left { top: -1px; gap: 24px; } /* pinned: toggle centred on the calend`
- set apart from the kinds by a full-width rule — [L6385](../../source/src/shell.html#L6385) `.mg-kinds .mg-wkend { margin-top: 12px; padding-top: 12px; border-top: 0.5px solid var(--l`
- hidden: the swatch goes quiet, the name greys — [L6390](../../source/src/shell.html#L6390) `.mg-kinds .is-off i { background: rgba(9,53,85,.07); } /* hidden: the swatch goes quiet, t`
- the calendar runs to the card's edges: the card is its frame — [L6393](../../source/src/shell.html#L6393) `.mg-calc > .surface { border-radius: 8.2px; padding: 16px 0 0; } /* the calendar runs to t`
- the header carries the rule under it, so it stays when the header pins on scroll — [L6395](../../source/src/shell.html#L6395) `.mg-calc-h { position: sticky; top: 0; z-index: 9; box-shadow: 0 0.5px 0 var(--line); just`
- scrolled into a long week or a meeting, the way back and the dates stay — [L6395](../../source/src/shell.html#L6395) `.mg-calc-h { position: sticky; top: 0; z-index: 9; box-shadow: 0 0.5px 0 var(--line); just`
- a way back is an arrow, like Back to recap — [L6401](../../source/src/shell.html#L6401) `.mg-crumb { display: inline-flex; align-items: center; gap: 6px; /* a way back is an arrow`
- the date is the picker: a month grows out of it — [L6404](../../source/src/shell.html#L6404) `.mg-dp { position: relative; }`
- the button sits over this, so the month reads as grown from it — [L6412](../../source/src/shell.html#L6412) `.mg-dp-m::before { content: ""; position: absolute; inset: 0 0 auto; height: 40px; } /* th`
- the grid sits in its own rounded frame, so the calendar has the same corners as the meetings in it — [L6428](../../source/src/shell.html#L6428) `.mg-frame { position: relative; z-index: 0; overflow: clip; border-radius: 0 0 8.2px 8.2px`
- clip, not hidden: the date row can still stick — [L6428](../../source/src/shell.html#L6428) `.mg-frame { position: relative; z-index: 0; overflow: clip; border-radius: 0 0 8.2px 8.2px`
- the weekday a quiet label, the date the thing you read — [L6434](../../source/src/shell.html#L6434) `.mg-cg-dh { height: 40px; display: flex; align-items: center; gap: 5px; padding: 0 12px; b`
- day and date one size, one weight: the wash marks today — [L6436](../../source/src/shell.html#L6436) `.mg-cg-dh b { font: inherit; color: var(--navy); font-variant-numeric: tabular-nums; } /* `
- today: a cool wash down its column, the hour lines still showing — [L6437](../../source/src/shell.html#L6437) `.mg-cg-dh.is-today, .mg-cg-c.is-today { background-color: rgba(74,134,178,.06); } /* today`
- the bars' grain: a surface, not a flat swatch — [L6447](../../source/src/shell.html#L6447) `.mg-ev::after, .mg-chip::after { content: ""; position: absolute; inset: 0; border-radius:`
- month: weekdays, a line around every day; today washed and marked as in the week — [L6457](../../source/src/shell.html#L6457) `.mg-mo-h, .mg-mo-r { display: grid; grid-template-columns: repeat(var(--cols, 5), minmax(0`
- seven across, a day is narrow: the name keeps the room, the time is a click away — [L6464](../../source/src/shell.html#L6464) `@container (max-width: 150px) { .mg-chip span { display: none; } } /* seven across, a day `
- each view's meetings arrive on their own, a short stagger left to right, top to bottom; leaving, they go with their view — [L6470](../../source/src/shell.html#L6470) `@keyframes mgEvIn { from { opacity: var(--ev-op, 0); transform: translateY(-100%); clip-pa`
- each meeting slides down out from behind the line above its slot: it moves, but is only ever seen below its own top edge (the clip moves up exactly as far as the block moves down) — [L6470](../../source/src/shell.html#L6470) `@keyframes mgEvIn { from { opacity: var(--ev-op, 0); transform: translateY(-100%); clip-pa`
- tuned live in DialKit: Meetings · calendar — [L6471](../../source/src/shell.html#L6471) `.mg-calc-v :is(.mg-ev, .mg-chip) { animation: mgEvIn var(--ev-dur, .25s) var(--ev-ease, cu`
- the days outside the month stay out of focus — [L6474](../../source/src/shell.html#L6474) `.mg-mo-c.is-out .mg-chip { opacity: .3; } /* the days outside the month stay out of focus `
- a kind switched off: its meetings close back up the way they came, sliding up behind the line above their slot; a month chip then folds its row away so the ones under it close the gap. Switched back on, they slide down again — [L6479](../../source/src/shell.html#L6479) `@keyframes mgEvOut { from { opacity: var(--ev-from, 1); transform: none; clip-path: inset(`
- they arrive already dimmed: fading up to .3, never to full and back — [L6485](../../source/src/shell.html#L6485) `.mg-calc-v .mg-mo-c.is-out .mg-chip { --ev-from: .3; } /* they arrive already dimmed: fadi`
- a meeting opened: its block, grown to the frame — [L6490](../../source/src/shell.html#L6490) `.mg-ev > .hv-fill, .mg-chip > .hv-fill { border-radius: 4px; } /* meetings are nearly squa`
- meetings are nearly square: their hover too — [L6490](../../source/src/shell.html#L6490) `.mg-ev > .hv-fill, .mg-chip > .hv-fill { border-radius: 4px; } /* meetings are nearly squa`
- clip, so the recap's name bar can still pin inside it — [L6491](../../source/src/shell.html#L6491) `.mg-full { position: absolute; z-index: 11; overflow: clip; } /* clip, so the recap's name`
- the recap arrives in the chart card's stagger: .08s in, 22ms apart, a 6px rise out of a little blur — [L6494](../../source/src/shell.html#L6494) `@keyframes mgOpenIn { from { opacity: 0; transform: translateY(6px); filter: blur(3px); } `
- closing: the body goes first, the title stays to shrink back — [L6497](../../source/src/shell.html#L6497) `.mg-full.is-closing .mg-rc > :not(.mg-rc-h), .mg-full.is-closing .mg-rc-sub, .mg-full.is-c`
- a chat with people is titled by them — [L6501](../../source/src/shell.html#L6501) `.ch-ppl { display: inline-flex; align-items: center; gap: 8px; min-width: 0; } .ch-ppl b {`
- Agents: the teams (Figma 166:950). Title row, the strip of seven teams, then the team's photo (left, with the lead and the three talk buttons under it) and their routines and live work (right, 32px across) · — [L6505](../../source/src/shell.html#L6505) `/* the Agents page is the team on white: no header, no band; the strip of teams starts whe`
- the Agents page is the team on white: no header, no band; the strip of teams starts where a title would (46px down) — [L6506](../../source/src/shell.html#L6506) `.main:has(.agt) { background-color: #fff; background-image: none; }`
- on a short screen the photo gives up height (cropped from the sides, it still covers) so the lead and the buttons stay in view — [L6522](../../source/src/shell.html#L6522) `.agt-stage.is-on { cursor: pointer; }`
- the team, standing on the page: an art space 1400 × 790, scaled into the stage; each character is its own layer — [L6524](../../source/src/shell.html#L6524) `.agt-art { position: absolute; left: 0; top: 0; transform-origin: 0 0; pointer-events: non`
- the one you're on is the one in colour — [L6527](../../source/src/shell.html#L6527) `.agt-fig.is-dim { filter: saturate(.35) brightness(1.05); } /* the one you're on is the on`
- who you're on: grows out of the cursor, above their head — [L6535](../../source/src/shell.html#L6535) `/* glass: navy frosted over the team (they show through, blurred), a hairline of light on `
- glass: navy frosted over the team (they show through, blurred), a hairline of light on its edge; no drop shadow — [L6536](../../source/src/shell.html#L6536) `.agt-card { position: absolute; z-index: 3; padding: 8px 11px 9px; border-radius: 8px; poi`
- Routines and Right now are two cards: a faint navy tint on the white page (no stroke, no shadow), so what repeats and what's running read as two different things at a glance. Rows sit 8px in from the card's edge; their hover pill and dividers too — [L6551](../../source/src/shell.html#L6551) `.agt-sec + .agt-sec { margin-top: 28px; }`
- the section's head: its label, and on the same line the way to add one — [L6553](../../source/src/shell.html#L6553) `.agt-sh { display: flex; align-items: center; justify-content: space-between; gap: 12px; m`
- the title reads like its add button — [L6554](../../source/src/shell.html#L6554) `.agt-sh .agt-lb { margin: 0; font-size: 12px; line-height: 16px; font-weight: 500; color: `
- the North card: a paper face in the warm well; the well shows below it as the card's footer — [L6558](../../source/src/shell.html#L6558) `.agt-card2 { display: flex; flex-direction: column; width: 100%; padding: 1px; border: 0; `
- the ticks say how far; the step says where — [L6573](../../source/src/shell.html#L6573) `.agt-cb .pk-pr b { display: none; } /* the ticks say how far; the step says where */`
- a job card is a column: its head (mark, title, the step it's on), then, open, the job itself across the whole face — [L6576](../../source/src/shell.html#L6576) `.agt-card2[aria-expanded] .agt-cf { flex-direction: column; align-items: stretch; gap: 0; `
- inside the card the chart keeps to the face (the card clips) — [L6583](../../source/src/shell.html#L6583) `.agt-cv .jw-viz { margin: 0; } /* inside the card the chart keeps to the face (the card cl`
- the steps: done ones ticked and quiet, the one it's on in navy with what it's doing inside it, the rest waiting — [L6599](../../source/src/shell.html#L6599) `.agt-steps { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: colum`
- the talk about the job: who said it, then what they said; your lines and theirs read the same, the name tells them apart — [L6609](../../source/src/shell.html#L6609) `.agt-talk { display: flex; flex-direction: column; gap: 8px; margin: 0 -14px; padding: 14p`
- the rest of the lead's work, opened in place: grouped, one line each, where it stands on the right — [L6621](../../source/src/shell.html#L6621) `.agt-all { overflow: hidden; } .agt-all > .agt-tiles { padding-top: 16px; } /* the tiles' `
- the tiles' own gap, above the first — [L6621](../../source/src/shell.html#L6621) `.agt-all { overflow: hidden; } .agt-all > .agt-tiles { padding-top: 16px; } /* the tiles' `
- under the lead: what the team is for, and who does what (each one opens K's bubble to them) — [L6630](../../source/src/shell.html#L6630) `.agt-about { margin: 4px 0 0; max-width: 560px; font-size: 13px; line-height: 19px; color:`
- one across: the column is 341 wide — [L6640](../../source/src/shell.html#L6640) `.agt-tiles { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; } /* one acr`
- a card for work with no picture yet (an agent's job, a routine): its mark beside the title, nothing behind it — [L6646](../../source/src/shell.html#L6646) `.wk-jt { gap: 6px; align-self: start; }`
- under the title, not under the mark — [L6651](../../source/src/shell.html#L6651) `.wk-jt .wk-tt { padding-left: 28px; } /* under the title, not under the mark */`
- hover grows from the cursor, 8px around — [L6652](../../source/src/shell.html#L6652) `.wk-jt { position: relative; margin: -8px; padding: 8px; border-radius: 8px; } .wk-jt > * `
- one of a lead's agents in the chat: their animal as the face (the top of their cutout) — [L6677](../../source/src/shell.html#L6677) `.ag-orb.sub-face { width: 18px; height: 18px; border-radius: 50%; background-color: #f3f1e`
- Phones. One column, nothing wider than the screen, the North mark at the bottom (see .nm). Desktop is untouched: everything here is inside the one query, last in the sheet so it wins without !important — [L6685](../../source/src/shell.html#L6685) `@media (max-width: 960px) {`
- Agents: the teams scroll sideways under your thumb; the photo, the lead and the cards stack — [L6687](../../source/src/shell.html#L6687) `.agt-strip { display: flex; gap: 12px; margin: 24px calc(-1 * max(16px, env(safe-area-inse`
- Work: the kinds of work scroll sideways on their own line; search and Create share the next. Rows keep what you read at a glance (the piece, what it is, when, whose); the lane and the progress bar step out — [L6697](../../source/src/shell.html#L6697) `.wk-bar { display: flex; flex-wrap: wrap; height: auto; gap: 10px; }`
- phones: the chat, open, is the whole screen (over the tab bar; its × brings the bar back). The conversations column becomes a screen of its own behind the list button in the header; the dock/float switch has no meaning here, so it steps out — [L6709](../../source/src/shell.html#L6709) `.ch-mlist { display: none; }`
- phones: the company pages, readable. Charts that need their width (the heatmap, the ARR table) scroll sideways inside their own frame; grids drop to two across; the calendar takes the whole width under its key — [L6725](../../source/src/shell.html#L6725) `@media (max-width: 960px) {`
- the compact grid sets four across inline — [L6732](../../source/src/shell.html#L6732) `.kgrid, .kgrid.is-compact { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }`
- two tiles across: the big number fits its tile (44 on desktop) — [L6735](../../source/src/shell.html#L6735) `.mo-v { font-size: 30px; } /* two tiles across: the big number fits its tile (44 on deskto`
- beside the menu button (12 + 40 + 12), on its centre line (10 + 20 = 30) — [L6736](../../source/src/shell.html#L6736) `.topbar-crumbs { left: 64px; right: 16px; width: auto; top: calc(16px + env(safe-area-inse`
- phones: each place is what you act on, nothing you'd analyse at a desk. Company Health is the score, the line and what to pay attention to (the heatmap and scoreboard stay on desktop, and North brings a chart into the chat when you ask). Agents leads with what they're doing; who they are comes after. Work loses the search (ask North) and keeps Create beside the kinds — [L6742](../../source/src/shell.html#L6742) `@media (max-width: 960px) {`
- the filters' docked copy in the top bar: no room beside the menu button on a phone — [L6744](../../source/src/shell.html#L6744) `.ch-dock { display: none !important; } /* the filters' docked copy in the top bar: no room`
- the pages' own 0 (desktop) comes later in the sheet than the phone block, so it's restated here — [L6752](../../source/src/shell.html#L6752) `@media (max-width: 960px) { .content.ch-page { padding-top: calc(64px + env(safe-area-inse`
- Phones: the type scale and what each place keeps. One title per screen (28), row titles 16, body 15, what supports them 13, nothing under 12. Charts drawn for a desk (the ARR chart, the pinned tiles, the launch chart, the thumbnails on Work) step out: North brings a chart into the chat, full width, when you ask for one — [L6757](../../source/src/shell.html#L6757) `.pg-l { display: none; }`
- North opens on the ask, not a greeting: the field is the first thing under the menu button, what needs you right under it — [L6762](../../source/src/shell.html#L6762) `.home-page .fold-hello { display: none; }`
- on the field's centre line (desktop nudges them) — [L6768](../../source/src/shell.html#L6768) `.home-page .composer > button { align-self: center; margin-top: 0; margin-bottom: 0; } /* `
- what needs you: each one its own card, the way Stripe and Ramp hand you a task — [L6773](../../source/src/shell.html#L6773) `.nd-row { border-radius: 14px; background: var(--paper); box-shadow: inset 0 0 0 .5px rgba`
- the ARR chart stays, drawn at phone size (App.jsx ArrChart: narrow); the pinned tiles, the goal tiles (a list instead) and the launch chart step out. The chart's footer goes: the number above it already says where it stands — [L6778](../../source/src/shell.html#L6778) `.home-page .top.is-lead:not(.is-goals) .kslot, .home-page .top.is-lead:not(.is-goals) > .m`
- the older narrow rule indented it 34px for the flex layout — [L6794](../../source/src/shell.html#L6794) `.nd .nd-a, .nd-a { grid-column: 2; grid-row: 2; justify-self: start; margin-left: 0; } /* `
- under the cards, its words on the cards' text edge (32): the row starts at 70, its own padding is 8 — [L6797](../../source/src/shell.html#L6797) `.nd-sub .nd-more { margin: 6px 0 0 -46px; } /* under the cards, its words on the cards' te`
- sections read the same way down the page: a 20px title, its one line of context under it, then the content in a card — [L6799](../../source/src/shell.html#L6799) `.gq-head { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; margi`
- the rotating examples stop at the buttons — [L6801](../../source/src/shell.html#L6801) `.ask-field .ph { max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: el`
- one view on a phone: the bars — [L6802](../../source/src/shell.html#L6802) `.card.arr .card-head .seg { display: none; } /* one view on a phone: the bars */`
- a file opened on a phone is the whole screen — [L6804](../../source/src/shell.html#L6804) `.fm { left: 0 !important; top: 0 !important; width: 100% !important; height: 100% !importa`
- the ticks: one even rhythm (2px every 5px) drawn by the background, so every tick sits on a whole pixel; the filled run is the same pattern in the goal's colour laid over it to how far it's got — [L6814](../../source/src/shell.html#L6814) `.pg-t { position: relative; display: block; height: 10px; margin-top: 14px; color: rgba(9,`
- Work: no thumbnails (a 48px chart says nothing); each row is what it is, who, and when — [L6820](../../source/src/shell.html#L6820) `.wk-r { grid-template-columns: minmax(0, 1fr) auto auto; height: auto; min-height: 64px; p`
- Company Health: the score, the line, what to pay attention to — [L6834](../../source/src/shell.html#L6834) `.ch-co .ch-score h1 { font-size: 30px; line-height: 36px; }`
- North Mobile (mobile.jsx) Its own app, not the desktop squeezed. A warm ground, paper cards edged by a hairline (no shadows), navy for what you act on. Type: large title 30/36 · section 17/22 · row 16/22 · body 15/21 · meta 13/18. Side gutter 16, sections 32 apart. — [L6845](../../source/src/shell.html#L6845) `html.is-mobile, html.is-mobile body { height: 100%; overflow: hidden; background: #e9ecef;`
- resets at zero specificity (:where), so every component's own padding and colour wins — [L6849](../../source/src/shell.html#L6849) `.mx :where(button) { font: inherit; color: inherit; border: 0; background: none; padding: `
- the stage: on a desktop, the app in a phone — [L6853](../../source/src/shell.html#L6853) `.mx-stage { position: fixed; inset: 0; display: flex; flex-direction: column; align-items:`
- the screen inside is 393 × 852, the Figma phone frame — [L6854](../../source/src/shell.html#L6854) `.mx-phone { position: relative; width: 417px; height: 876px; /* the screen inside is 393 ×`
- no status bar (Figma: the header starts at the top edge, top bar 21px down) — [L6858](../../source/src/shell.html#L6858) `.is-framed .mx-top { margin-top: 20px; } /* no status bar (Figma: the header starts at the`
- the top: you (the drawer), the three places, a new chat — [L6861](../../source/src/shell.html#L6861) `.mx-top { position: relative; z-index: 20; flex: none; display: flex; align-items: center;`
- what needs you: one card each, the person, the ask, the call — [L6892](../../source/src/shell.html#L6892) `.mx-needs { display: flex; flex-direction: column; gap: 10px; }`
- the ask bar, pinned: it opens the chat — [L6955](../../source/src/shell.html#L6955) `.mx-askbar { position: absolute; z-index: 30; left: 12px; right: 12px; bottom: calc(14px +`
- the page fades out under the ask bar, so it never sits on text — [L6959](../../source/src/shell.html#L6959) `.mx-fade { position: absolute; z-index: 29; left: 0; right: 0; bottom: 0; height: 120px; p`
- North Mobile · chat (mchat.jsx), to the Figma phone frames (pcIzcCZq3M7d94DmGATwaL Page 2): 393 wide, 20 gutters, top bar 21 down, Reply bar 34 up from the bottom. Paper under the thread, white with the glow on Home. — [L7040](../../source/src/shell.html#L7040) `.nmc { --paper: #fefbf9; --line: #e6e4e1; --ink: #3d3d3d; --sub: #545454; --grey: #8a8a8a;`
- Figma: 13 on the chat home (244:1384) — [L7044](../../source/src/shell.html#L7044) `.is-framed .nmc-top { top: 13px; transition: top .35s cubic-bezier(.22,1,.36,1); } /* Figm`
- no drop shadow: it sits in the header, it doesn't float over it — [L7049](../../source/src/shell.html#L7049) `border: .5px solid rgba(9,53,85,.1); background: linear-gradient(180deg, #fff, #e5ebf0); }`
- solid behind the menu, eased out above where a new question lands (112) — [L7051](../../source/src/shell.html#L7051) `.nmc-band { position: absolute; z-index: 20; left: 0; right: 0; top: 0; height: 120px; poi`
- Figma: Reply bar at y766 of 852 — [L7057](../../source/src/shell.html#L7057) `.is-framed .nmc-barwrap { bottom: 34px; } /* Figma: Reply bar at y766 of 852 */`
- on the bottom line, 8px in, as at one line — [L7065](../../source/src/shell.html#L7065) `.nmc-bar-b { flex: none; display: flex; align-items: center; gap: 2px; padding-bottom: 8px`
- the card: grey shell, paper surface inset 1px with 7px corners that round over the footer — [L7084](../../source/src/shell.html#L7084) `.nmc-card { border-radius: 8px; padding: 1px; background: var(--shell); overflow: hidden; `
- Figma 244:1384: paper ground; three big glows above the top edge, blended hard-light; a 14px grid of 2px dots over the top 360 — [L7137](../../source/src/shell.html#L7137) `.mh-glow { position: absolute; inset: 0; overflow: hidden; pointer-events: none; mix-blend`
- open, the stack keeps 16px above the Reply bar on a shorter phone — [L7146](../../source/src/shell.html#L7146) `.mh-in.is-open { top: min(calc(50% - 59px), calc(100% - 485px)); } /* open, the stack keep`
- ARR movement (Figma 176:958): title 17/22, number 34/40, plot 18 below the number, the legend under it — [L7186](../../source/src/shell.html#L7186) `.mhm-arr .nmc-head h4 { font-size: 17px; line-height: 22px; }`
- Figma 176:958: the plot 18 into its wrap at y97 → 115 — [L7190](../../source/src/shell.html#L7190) `.nmc-plotwrap.is-arr .nmc-arr { margin-top: 29px; } /* Figma 176:958: the plot 18 into its`
- the North button opening in place: the bar it becomes, and listening — [L7199](../../source/src/shell.html#L7199) `.mhm-veil { position: absolute; inset: 0; z-index: 29; background: rgba(254,251,249,.5); -`
- Home (mhome.jsx): Figma 258:1218 — header band, sections on a 20px gutter, the North button floating at the bottom — [L7211](../../source/src/shell.html#L7211) `.mx-view { position: absolute; inset: 0; }`
- the phone's tokens, for Home, chat, menu alike — [L7215](../../source/src/shell.html#L7215) `.mx { --paper: #fefbf9; --line: #e6e4e1; --ink: #3d3d3d; --sub: #545454; --grey: #8a8a8a; `
- a scrolling column never squeezes its cards — [L7216](../../source/src/shell.html#L7216) `.mhm-s > *, .nmc-list > * { flex: none; } /* a scrolling column never squeezes its cards *`
- the four key numbers, 2 × 2, each a small card in the same build — [L7232](../../source/src/shell.html#L7232) `.mhm-keys { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }`
- the North button (Figma North button 237:1137) — [L7254](../../source/src/shell.html#L7254) `.mhm-north { position: absolute; z-index: 30; left: 50%; bottom: calc(env(safe-area-inset-`
- a decision's two answers, as the question sheet's rows: number key, what you do, what it gets; tap = do it — [L7259](../../source/src/shell.html#L7259) `.nmc-answers { display: flex; flex-direction: column; margin: 4px -20px 0; border-top: 1px`
- the home stack: every card in the front card's style (Figma 244:1384) — [L7271](../../source/src/shell.html#L7271) `.mh-row .l { font-weight: 500; flex: 1; min-width: 0; overflow: hidden; text-overflow: ell`
- the two cards peeking under the front one: tap them to spread the stack — [L7275](../../source/src/shell.html#L7275) `.mh-openhit { position: absolute; z-index: 3; left: 0; right: 0; top: 54px; height: 34px; `
- decision card footer: do it, or not now — [L7279](../../source/src/shell.html#L7279) `.nmc-dcard-f { display: flex; align-items: center; justify-content: space-between; }`
- the home stack: every card in the front card's style (Figma 244:1384) — [L7317](../../source/src/shell.html#L7317) `.mh-row .l { font-weight: 500; flex: 1; min-width: 0; overflow: hidden; text-overflow: ell`
- the two cards peeking under the front one: tap them to spread the stack — [L7321](../../source/src/shell.html#L7321) `.mh-openhit { position: absolute; z-index: 3; left: 0; right: 0; top: 54px; height: 34px; `
- decision card footer: do it, or not now — [L7325](../../source/src/shell.html#L7325) `.nmc-dcard-f { display: flex; align-items: center; justify-content: space-between; }`
- the menu (mobile.jsx): Claude's app's order — the places large, then Pinned, then Chats — on North's paper and glow — [L7363](../../source/src/shell.html#L7363) `.mm-scrim { position: absolute; inset: 0; z-index: 90; background: rgba(9,22,35,.04); } /*`
- the screen behind blurs and steps back itself (.mx-back) — [L7363](../../source/src/shell.html#L7363) `.mm-scrim { position: absolute; inset: 0; z-index: 90; background: rgba(9,22,35,.04); } /*`
- no edge: it melts into the blurred chat — [L7365](../../source/src/shell.html#L7365) `.mm { position: absolute; z-index: 91; margin: 0; top: 0; bottom: 0; left: 0; width: calc(`
- what needs you (Figma 310:1550): the calls as stacked offer cards; the front one is the shell + surface + footer build — [L7390](../../source/src/shell.html#L7390) `.nmc-calls { display: flex; flex-direction: column; gap: 12px; }`
- as tall as the front card; the two under it peek 7px each — [L7391](../../source/src/shell.html#L7391) `.nmc-stack { position: relative; transition: padding .3s cubic-bezier(.22,1,.36,1); } /* a`
- full screen card (Figma 306:1526): × fixed top right over a 76px fade, chart full width, 2 × 2 numbers, the rows, footer pinned — [L7416](../../source/src/shell.html#L7416) `.nmc-full-box { position: absolute; z-index: 50; overflow: hidden; } /* grows out of the c`
- grows out of the card's box and folds back into it — [L7416](../../source/src/shell.html#L7416) `.nmc-full-box { position: absolute; z-index: 50; overflow: hidden; } /* grows out of the c`
- the loader, big, beside the dials while you tune it — [L7455](../../source/src/shell.html#L7455) `.ld-spec { position: fixed; z-index: 2147483000; right: 340px; bottom: 104px; display: fle`
