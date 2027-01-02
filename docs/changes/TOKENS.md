# Every token and every timing, and how each changed

_Written by `tools/review/changes.mjs` from git history (every commit to `source/src/shell.html` read for its `:root` tokens, and every commit to `design-system/project/motion.json`), up to [`805eb76`](https://github.com/Hulewat/north-prototype/commit/805eb760267b983da77a4ae2e29309237c50c8ed). Don't edit by hand: `tools/ds/refresh.sh` rewrites it._

The tokens are the stylesheet's `:root` (`source/src/shell.html`): colours, the hierarchy's words, type and space, surfaces. `lib.js` `C` names the same colours for code (`tools/review/tokens.js` checks they agree). Every timing lives in `source/src/motion-spec.js`, written out as `design-system/project/motion.json`.

## Every token now

| Token | Value | Since | Last changed |
|---|---|---|---|
| `--face-col` | `62px` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--tray` | `#ededed` | Nov 17 | Dec 9 · [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| `--tray-line` | `#d3d3d3` | Nov 17 | Dec 9 · [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| `--sink` | `inset 0 1px 2px rgba(0,0,0,.06), inset 0 4px 4px rgba(0,0,0,…` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--sink-s` | `inset 0 1px 1px rgba(0,0,0,.05), inset 0 2px 3px rgba(0,0,0,…` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--paper` | `#fefbf9` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--well` | `#e8e8e8` | Nov 17 | Dec 9 · [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| `--sec` | `rgba(9,53,85,.1)` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--sel` | `#ededed` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--navy` | `#093555` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--navy-fill` | `#1f5a8c` | Nov 17 | Dec 9 · [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| `--ink` | `#545454` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--mute` | `#7f7f7f` | Nov 17 | Dec 9 · [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| `--axis` | `#7f7f7f` | Nov 17 | Dec 9 · [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| `--line` | `#e8e8e8` | Nov 17 | Dec 9 · [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| `--edge` | `#d3d3d3` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--rule` | `#d3d3d3` | Nov 17 | Dec 9 · [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| `--coral` | `#ff725c` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--purple` | `#6d4fc2` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--purple-t` | `#744ccb` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--teal` | `#098486` | Nov 17 | Dec 15 · [`15ada8d`](https://github.com/Hulewat/north-prototype/commit/15ada8de409c7fd1f5477f077da7496b35f12d57) |
| `--mtd` | `#7395b3` | Dec 15 **new** | Dec 15 · [`15ada8d`](https://github.com/Hulewat/north-prototype/commit/15ada8de409c7fd1f5477f077da7496b35f12d57) |
| `--alert` | `#9b1b5a` | Nov 17 | Dec 10 · [`3e68ea5`](https://github.com/Hulewat/north-prototype/commit/3e68ea5ac9aec2ba8617ba5be1ca0e6e572a383e) |
| `--black` | `#292929` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--slate` | `#5f6b76` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--faint` | `#a9a9a9` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--mist` | `#f9f9f9` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--white` | `#ffffff` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--jet` | `#1c1c1e` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--sky` | `#ebf0f5` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--navy-hover` | `#0f4a73` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--azure` | `#4a86b2` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--pace-light` | `#8db7d8` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--mark-pale` | `#e6f0f8` | Dec 20 **new** | Dec 20 · [`0281c55`](https://github.com/Hulewat/north-prototype/commit/0281c55044a470a4092d6222b67d3302c9db23ae) |
| `--mark-mist` | `#b9d3e8` | Dec 20 **new** | Dec 20 · [`0281c55`](https://github.com/Hulewat/north-prototype/commit/0281c55044a470a4092d6222b67d3302c9db23ae) |
| `--coral-deep` | `#e8664a` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--blush` | `#ffe3de` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--steel` | `#b9c2cb` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--felix` | `#7a5cd0` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--lilac-line` | `#b9a7ee` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--lilac-well` | `#cfc6ee` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--amber` | `#b0742a` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--marketing` | `#257985` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--aurora-coral` | `#ff8a76` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--aurora-violet` | `#8b68d6` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--aurora-teal` | `#2fa3a4` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--orb-pink` | `#ff6aa2` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--orb-violet` | `#9b5cff` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--wood` | `#d6c6b4` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--wood-dark` | `#9c8675` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--walnut` | `#a07b5f` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--note-yellow` | `#ffe27a` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--orin` | `#3d5bd9` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--riley` | `#1f9e5a` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--calvin` | `#b4233c` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--marco` | `#e0479a` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--orb-orin` | `#8ea2f2` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--orb-riley` | `#7fd0a3` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--orb-calvin` | `#e7949f` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--orb-marco` | `#f2a0cc` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--orb-fia` | `#f0cd7a` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--line-orin` | `#6f86e6` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--line-riley` | `#5fbf8a` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--line-calvin` | `#d97786` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--line-marco` | `#ea86bd` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--line-fia` | `#e2b552` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--dawn-fia` | `#ec6b52` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--dawn-orin` | `#6a62e6` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--night-fia` | `#ff8f74` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--night-felix` | `#ff9ff1` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--night` | `#0e1620` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--night-lift` | `#1b2836` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--night-deep` | `#080c11` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--on-dark` | `#e9eef3` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--night-text` | `#cfe0ee` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--meet-night` | `#0a1a29` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--coal` | `#17191d` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--coal-deep` | `#0d0e11` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--coal-lift` | `#1b1d22` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--graphite` | `#232528` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--stage-on` | `#7cc4c9` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--stage-behind` | `#b4a1ff` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--stage-need` | `#c4142f` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--stage-run` | `#d9a441` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--brick` | `#c2412c` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--rail` | `#d3dbe2` | Dec 15 **new** | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--font` | `"Instrument Sans", ui-sans-serif, system-ui, -apple-system, …` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--words` | `var(--graphite)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--detail` | `var(--slate)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--label` | `var(--mute)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--move` | `var(--navy)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--type-page` | `500 28px/34px var(--font)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--type-section` | `600 18px/26px var(--font)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--type-group` | `500 13px/18px var(--font)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--type-row` | `500 14px/20px var(--font)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--type-detail` | `400 14px/21px var(--font)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--type-figure` | `500 28px/34px var(--font)` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--step-on` | `6px` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--step-group` | `48px` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--step-section` | `104px` | Dec 17 **new** | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--noise` | `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000…` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--app-b` | `72px` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--lift` | `0px` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--sx` | `cubic-bezier(.32,.72,0,1)` | Nov 17 | Nov 17 · [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| `--side-d` | `.3s` | Dec 22 **new** | Dec 22 · [`e82db49`](https://github.com/Hulewat/north-prototype/commit/e82db498ae2e8427ecc5bef3f0e556f928878b64) |
| `--bubble` | `var(--tray)` | Nov 17 | Dec 15 · [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| `--sab` | `env(safe-area-inset-bottom, 0px)` | Dec 23 **new** | Dec 23 · [`6681dd9`](https://github.com/Hulewat/north-prototype/commit/6681dd943ea0ad0b717126aaa90c036879122376) |

## Every token change, newest first

| Day | Token | Was | Now | Commit |
|---|---|---|---|---|
| Dec 23 | `--sab` | (new) | `env(safe-area-inset-bottom, 0px)` | [`6681dd9`](https://github.com/Hulewat/north-prototype/commit/6681dd943ea0ad0b717126aaa90c036879122376) Phone: the chat bar sits on the keyboard, and the last line of an answer never rests in the fade; lint 62 |
| Dec 22 | `--side-d` | (new) | `.3s` | [`e82db49`](https://github.com/Hulewat/north-prototype/commit/e82db498ae2e8427ecc5bef3f0e556f928878b64) The sidebar folds lighter; Your Day's list sits on the ask bar's edges, 16 under it, and the hand-off card lights from the cursor (Seth, Dec… |
| Dec 20 | `--mark-mist` | (new) | `#b9d3e8` | [`0281c55`](https://github.com/Hulewat/north-prototype/commit/0281c55044a470a4092d6222b67d3302c9db23ae) The phone's hand-off goes to the chat, as desktop's does: your words, North's line with the plan, Perfect, and where they stand, in one… |
| Dec 20 | `--mark-pale` | (new) | `#e6f0f8` | [`0281c55`](https://github.com/Hulewat/north-prototype/commit/0281c55044a470a4092d6222b67d3302c9db23ae) |
| Dec 17 | `--step-section` | (new) | `104px` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) The hierarchy is the foundation: words, type and space by role (tokens in shell.html :root and the design system), lint 26 (three steps) and… |
| Dec 17 | `--step-group` | (new) | `48px` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--step-on` | (new) | `6px` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--type-figure` | (new) | `500 28px/34px var(--font)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--type-detail` | (new) | `400 14px/21px var(--font)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--type-row` | (new) | `500 14px/20px var(--font)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--type-group` | (new) | `500 13px/18px var(--font)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--type-section` | (new) | `600 18px/26px var(--font)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--type-page` | (new) | `500 28px/34px var(--font)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--move` | (new) | `var(--navy)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--label` | (new) | `var(--mute)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--detail` | (new) | `var(--slate)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 17 | `--words` | (new) | `var(--graphite)` | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Dec 15 | `--graphite-light` | `#2b2f34` | (removed) | [`15ada8d`](https://github.com/Hulewat/north-prototype/commit/15ada8de409c7fd1f5477f077da7496b35f12d57) Colours: Seth's picks from each pair: teal is the sea teal (#098486), month to date is mtd everywhere, slate, graphite |
| Dec 15 | `--mtd-live` | `#7f9bb2` | (removed) | [`15ada8d`](https://github.com/Hulewat/north-prototype/commit/15ada8de409c7fd1f5477f077da7496b35f12d57) |
| Dec 15 | `--sea` | `#098486` | (removed) | [`15ada8d`](https://github.com/Hulewat/north-prototype/commit/15ada8de409c7fd1f5477f077da7496b35f12d57) |
| Dec 15 | `--slate-blue` | `#5b6f86` | (removed) | [`15ada8d`](https://github.com/Hulewat/north-prototype/commit/15ada8de409c7fd1f5477f077da7496b35f12d57) |
| Dec 15 | `--mtd` | (new) | `#7395b3` | [`15ada8d`](https://github.com/Hulewat/north-prototype/commit/15ada8de409c7fd1f5477f077da7496b35f12d57) |
| Dec 15 | `--teal` | `#0b7d6b` | `#098486` | [`15ada8d`](https://github.com/Hulewat/north-prototype/commit/15ada8de409c7fd1f5477f077da7496b35f12d57) |
| Dec 15 | `--bubble` | `#ededed` | `var(--tray)` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) Colours: every repeated colour has a name (64 added, 14 near-twins switched; 19 pages pixel-identical); tokens.js fails on a repeated colour… |
| Dec 15 | `--rail` | (new) | `#d3dbe2` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--brick` | (new) | `#c2412c` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--stage-run` | (new) | `#d9a441` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--stage-need` | (new) | `#c4142f` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--stage-behind` | (new) | `#b4a1ff` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--stage-on` | (new) | `#7cc4c9` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--graphite-light` | (new) | `#2b2f34` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--graphite` | (new) | `#232528` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--coal-lift` | (new) | `#1b1d22` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--coal-deep` | (new) | `#0d0e11` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--coal` | (new) | `#17191d` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--meet-night` | (new) | `#0a1a29` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--night-text` | (new) | `#cfe0ee` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--on-dark` | (new) | `#e9eef3` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--night-deep` | (new) | `#080c11` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--night-lift` | (new) | `#1b2836` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--night` | (new) | `#0e1620` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--night-felix` | (new) | `#ff9ff1` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--night-fia` | (new) | `#ff8f74` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--dawn-orin` | (new) | `#6a62e6` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--dawn-fia` | (new) | `#ec6b52` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--line-fia` | (new) | `#e2b552` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--line-marco` | (new) | `#ea86bd` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--line-calvin` | (new) | `#d97786` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--line-riley` | (new) | `#5fbf8a` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--line-orin` | (new) | `#6f86e6` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--orb-fia` | (new) | `#f0cd7a` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--orb-marco` | (new) | `#f2a0cc` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--orb-calvin` | (new) | `#e7949f` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--orb-riley` | (new) | `#7fd0a3` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--orb-orin` | (new) | `#8ea2f2` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--marco` | (new) | `#e0479a` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--calvin` | (new) | `#b4233c` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--riley` | (new) | `#1f9e5a` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--orin` | (new) | `#3d5bd9` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--note-yellow` | (new) | `#ffe27a` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--walnut` | (new) | `#a07b5f` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--wood-dark` | (new) | `#9c8675` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--wood` | (new) | `#d6c6b4` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--orb-violet` | (new) | `#9b5cff` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--orb-pink` | (new) | `#ff6aa2` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--aurora-teal` | (new) | `#2fa3a4` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--aurora-violet` | (new) | `#8b68d6` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--aurora-coral` | (new) | `#ff8a76` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--marketing` | (new) | `#257985` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--amber` | (new) | `#b0742a` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--lilac-well` | (new) | `#cfc6ee` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--lilac-line` | (new) | `#b9a7ee` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--felix` | (new) | `#7a5cd0` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--steel` | (new) | `#b9c2cb` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--blush` | (new) | `#ffe3de` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--coral-deep` | (new) | `#e8664a` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--pace-light` | (new) | `#8db7d8` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--azure` | (new) | `#4a86b2` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--mtd-live` | (new) | `#7f9bb2` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--sea` | (new) | `#098486` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--navy-hover` | (new) | `#0f4a73` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--sky` | (new) | `#ebf0f5` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--jet` | (new) | `#1c1c1e` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--white` | (new) | `#ffffff` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--mist` | (new) | `#f9f9f9` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--faint` | (new) | `#a9a9a9` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--slate-blue` | (new) | `#5b6f86` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--slate` | (new) | `#5f6b76` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 15 | `--black` | (new) | `#292929` | [`9ae9cce`](https://github.com/Hulewat/north-prototype/commit/9ae9ccec2efbc30f34da78729ab52438d2d78b01) |
| Dec 10 | `--alert` | `#b1042f` | `#9b1b5a` | [`3e68ea5`](https://github.com/Hulewat/north-prototype/commit/3e68ea5ac9aec2ba8617ba5be1ca0e6e572a383e) One red: alert is the berry (#9b1b5a) everywhere; old #b1042f, #c4402f, #c4462c gone |
| Dec 9 | `--teal` | `#098486` | `#0b7d6b` | [`96bae90`](https://github.com/Hulewat/north-prototype/commit/96bae906c2a34a3ba8352014f0616008469e0f56) Positive (ahead, hit, up) is an aqua green #0b7d6b, clearly apart from the blues; text-safe at 4.9:1 |
| Dec 9 | `--bubble` | `#f1eeea` | `#ededed` | [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) Grey ramp, chart palette (navy, aqua, purple, teal, lilac), navy hover |
| Dec 9 | `--rule` | `#d6d6d6` | `#d3d3d3` | [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| Dec 9 | `--line` | `#e2e2e2` | `#e8e8e8` | [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| Dec 9 | `--axis` | `#929292` | `#7f7f7f` | [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| Dec 9 | `--mute` | `#8a8a8a` | `#7f7f7f` | [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| Dec 9 | `--navy-fill` | `#1f4b70` | `#1f5a8c` | [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| Dec 9 | `--well` | `#e6e4e1` | `#e8e8e8` | [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| Dec 9 | `--tray-line` | `#d9d3cb` | `#d3d3d3` | [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| Dec 9 | `--tray` | `#f3f1ef` | `#ededed` | [`45cab36`](https://github.com/Hulewat/north-prototype/commit/45cab369450674fcbcc60e110611d34a97dad121) |
| Nov 17 | `--bubble` | (new) | `#f1eeea` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) Engineering handoff: readable source, design/motion/interaction spec, conformance checklist |
| Nov 17 | `--sx` | (new) | `cubic-bezier(.32,.72,0,1)` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--lift` | (new) | `0px` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--app-b` | (new) | `72px` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--noise` | (new) | `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000…` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--font` | (new) | `"Instrument Sans", ui-sans-serif, system-ui, -apple-system, …` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--alert` | (new) | `#b1042f` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--teal` | (new) | `#098486` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--purple-t` | (new) | `#744ccb` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--purple` | (new) | `#6d4fc2` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--coral` | (new) | `#ff725c` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--rule` | (new) | `#d6d6d6` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--edge` | (new) | `#d3d3d3` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--line` | (new) | `#e2e2e2` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--axis` | (new) | `#929292` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--mute` | (new) | `#8a8a8a` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--ink` | (new) | `#545454` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--navy-fill` | (new) | `#1f4b70` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--navy` | (new) | `#093555` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--sel` | (new) | `#ededed` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--sec` | (new) | `rgba(9,53,85,.1)` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--well` | (new) | `#e6e4e1` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--paper` | (new) | `#fefbf9` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--sink-s` | (new) | `inset 0 1px 1px rgba(0,0,0,.05), inset 0 2px 3px rgba(0,0,0,…` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--sink` | (new) | `inset 0 1px 2px rgba(0,0,0,.06), inset 0 4px 4px rgba(0,0,0,…` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--tray-line` | (new) | `#d9d3cb` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--tray` | (new) | `#f3f1ef` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |
| Nov 17 | `--face-col` | (new) | `62px` | [`57c18ab`](https://github.com/Hulewat/north-prototype/commit/57c18aba74ea869d1b406a4467ddcabca1ee1506) |

## Every timing now

177 timings. motion.json began on Dec 10 ([`b1ae73a`](https://github.com/Hulewat/north-prototype/commit/b1ae73aeb22fdb3c995a31a31c530fc11bfb3b97)); before that each timing was typed in its component, and the day-by-day list says when one changed.

| Timing | What it times | Value |
|---|---|---|
| `data.elementEase` | Ease of each bar / tick | `duration 0.8, ease [0.16,1,0.3,1]` |
| `data.stagger` | Stagger across marks (0 = together) | `value 0.55, min 0, max 0.9, step 0.01` |
| `arrive.chartScale` | Charts start this big (scale) | `value 1.15, min 1, max 1.3, step 0.01` |
| `arrive.typeDrop` | Type drops from (px above) | `value 12, min 0, max 40, step 1` |
| `arrive.typeBlur` | Type starts blurred (px) | `value 8, min 0, max 20, step 0.5` |
| `railStagger` | Metric cards: stagger between them | `value 0.21, min 0, max 0.8, step 0.01` |
| `open.expand` | Card grows open | `duration 0.55, ease [0.32,0.72,0,1]` |
| `open.collapse` | Card closes back into place | `duration 0.4, ease [0.32,0.72,0,1]` |
| `open.contentDelay` | Wait before details appear (s) | `value 0.08, min 0, max 0.8, step 0.01` |
| `open.content` | Details settle in | `duration 0.3, ease [0.22,1,0.36,1]` |
| `open.stagger` | Stagger between detail rows (s) | `value 0.022, min 0, max 0.15, step 0.005` |
| `open.draw` | Chart draw duration (ends as the card lands: expand 0.55 = delay 0.08 + draw 0.47) | `duration 0.47, ease [0,0,1,1]` |
| `open.lens` | Lens switch (chart swap) | `visualDuration 0.45, bounce 0.04` |
| `keys.lift` | How high a key rises (px) | `value 23, min 0, max 40, step 1` |
| `keys.spread` | How many neighbours move (px reach) | `value 7, min 2, max 80, step 1` |
| `keys.stiffness` | Key snap (stiffness) | `value 450, min 50, max 1200, step 10` |
| `keys.damping` | Key settle (damping, low = bouncy) | `value 22, min 4, max 60, step 1` |
| `turn.leave` | What’s on screen fades out | `duration 0.18, ease [0.4,0,1,1]` |
| `turn.arrive` | What’s next fades in | `duration 0.24, ease [0.22,1,0.36,1]` |
| `turn.over` | A page over the conversation rises in | `duration 0.6, ease [0.22,1,0.36,1]` |
| `turn.rise` | ...rises from, and sinks to (px below) | `value 80, min 0, max 200, step 1` |
| `turn.fade` | ...is solid after (s) | `value 0.18, min 0.05, max 0.6, step 0.01` |
| `turn.side` | The sidebar folds and opens | `duration 0.3, ease [0.32,0.72,0,1]` |
| `turn.chart` | ...its chart starts at (share of the rise) | `value 0.3, min 0, max 1, step 0.05` |
| `tip` | Tooltip pop-in | `visualDuration 0.35, bounce 0.1` |
| `tipFollow` | Tooltip follows cursor | `visualDuration 0.22, bounce 0` |
| `menu.open` | Dropdown grows out of its button | `duration 0.62, ease [0.16,1,0.3,1]` |
| `shimmer.on` | Light on | `value true` |
| `shimmer.pass` | Pass: time to cross the text (s) | `value 9.15, min 0.4, max 12, step 0.05` |
| `shimmer.rest` | Rest between passes (s) | `value 0.9, min 0, max 6, step 0.05` |
| `shimmer.ease` | Pass easing | `value "linear", options ["glide","smooth","linear"]` |
| `shimmer.width` | Light: fully lit letters at once | `value 2, min 0, max 20, step 0.5` |
| `shimmer.feather` | Light: letters fading in / out each side | `value 3, min 0, max 20, step 0.5` |
| `shimmer.falloff` | Light: fade curve (1 = even, under 1 = soft glow, over 1 = tight) | `value 0.75, min 0.2, max 3, step 0.05` |
| `shimmer.strength` | Light: strength (0–1) | `value 0.67, min 0, max 1, step 0.01` |
| `shimmer.tone` | Light: colour (−1 navy … +1 light) | `value 1, min -1, max 1, step 0.01` |
| `shimmer.base` | Text darkness (0 = light grey, 1 = navy) | `value 0.81, min 0, max 1, step 0.01` |
| `shimmer.reverse` | Run right to left | `value false` |
| `hover.band` | Chart column highlight slide | `duration 0.32, ease [0.22,1,0.36,1]` |
| `hover.glide` | Highlight grows from cursor (sidebar, menus, lists) | `duration 0.5, ease [0.32,0.72,0,1]` |
| `hover.spring` | Metric card text swap | `visualDuration 0.7, bounce 0.2` |
| `hover.press` | Button press (mic, add) | `visualDuration 0.2, bounce 0.3` |
| `hover.grace` | Charts: keep a bar’s tooltip after leaving it (s) | `value 0.18, min 0, max 0.6, step 0.01` |
| `hover.askShimmer` | Ask North: shimmer cycle (s) | `value 6, min 2, max 12, step 0.1` |
| `hover.nlPush` | North mark: spokes push out on hover (px) | `value 1.2, min 0, max 3, step 0.1` |
| `hover.nlStagger` | North mark: spoke stagger (ms) | `value 40, min 0, max 120, step 5` |
| `hover.nlDur` | North mark: spoke push (ms) | `value 520, min 150, max 1200, step 10` |
| `field.label` | Field name steps up as you click in | `duration 0.2, ease [0.32,0.72,0,1]` |
| `select.glide` | List highlight slide | `visualDuration 0.45, bounce 0.14` |
| `select.list` | List rows reorder | `visualDuration 0.4, bounce 0` |
| `select.pill` | Toggle pill slide (bars / line, lanes) | `visualDuration 0.38, bounce 0.16` |
| `detail.swap` | Old chart out / new chart in | `visualDuration 0.6, bounce 0.06` |
| `detail.slide` | Slide distance (px) | `value 14, min 0, max 48, step 1` |
| `detail.blur` | Blur while swapping (px) | `value 4, min 0, max 12, step 0.5` |
| `detail.draw` | New chart draw duration | `duration 2.1, ease [0,0,1,1]` |
| `detail.drawDelay` | Wait before drawing (s) | `value 0.12, min 0, max 0.6, step 0.01` |
| `chart.morph` | Bars ↔ line morph | `visualDuration 0.85, bounce 0.06` |
| `collapse` | Sidebar sections open / close | `visualDuration 0.32, bounce 0` |
| `chips.gauge` | Score ring fill | `duration 0.9, ease [0.22,1,0.36,1]` |
| `chips.pop` | Attention chip → card | `visualDuration 0.25, bounce 0.1` |
| `composer.cycle` | Seconds per placeholder | `value 3.4, min 1.5, max 8, step 0.1` |
| `composer.cycleSpring` | Placeholder roll | `visualDuration 0.45, bounce 0.05` |
| `composer.focus` | Focus glow | `visualDuration 0.3, bounce 0` |
| `composer.navFade` | Fade into / out of the top bar | `duration 0.42, ease [0.22,1,0.36,1]` |
| `health.intro` | Page build-in length | `duration 2.4, ease [0,0,1,1]` |
| `health.cardStagger` | Scoreboard cards: stagger | `value 0.35, min 0, max 0.9, step 0.01` |
| `health.headLag` | Heatmap categories: lag behind their squares (s) | `value 0, min -0.5, max 0.8, step 0.01` |
| `health.headBar` | Heatmap categories: score bar fills | `duration 0.55, ease [0.16,1,0.3,1]` |
| `health.barWait` | Heatmap categories: score bar starts after its name (s) | `value 0.05, min 0, max 0.8, step 0.01` |
| `health.flowSpread` | Heatmap squares: centre → corners (s) | `value 0.7, min 0, max 3, step 0.05` |
| `health.tileFade` | Heatmap squares: each one fades in | `duration 0.6, ease [0.26,0.22,0.86,0.85]` |
| `health.flowDelay` | Heatmap squares: start after (s) | `value 0.15, min 0, max 1, step 0.01` |
| `health.hoverIntent` | Wait before a tile opens (s) | `value 0.04, min 0, max 0.5, step 0.01` |
| `health.tileOpen` | Tile grows open / closes | `visualDuration 0.26, bounce 0.06` |
| `health.tileIn` | Tile details settle in | `duration 0.32, ease [0.22,1,0.36,1]` |
| `health.tileDelay` | Wait before details (s) | `value 0.04, min 0, max 0.4, step 0.01` |
| `health.tileStagger` | Stagger between details (s) | `value 0.035, min 0, max 0.2, step 0.005` |
| `health.barFill` | Tile pace bar fill | `duration 0.7, ease [0.16,1,0.3,1]` |
| `health.dock` | Filter bar docks under the nav (fade) | `duration 0.28, ease [0.22,1,0.36,1]` |
| `health.wake` | Scoreboard chart wakes on hover (s) | `value 0.4, min 0, max 1.2, step 0.01` |
| `health.navSlide` | Sidebar active row slide | `visualDuration 0.4, bounce 0.1` |
| `health.heatPalette` | Heatmap palette | `value "focus", options ["focus","status","accent","one"]` |
| `health.heat` | Heatmap colour strength (0 = paper, 1 = full) | `value 1, min 0, max 1, step 0.05` |
| `health.squareOpen` | Heatmap square grows open | `duration 0.3, ease [0.32,0.72,0,1]` |
| `health.squareClose` | Heatmap square closes | `duration 0.24, ease [0.32,0.72,0,1]` |
| `health.squareDelay` | Heatmap square: wait before details (s) | `value 0.05, min 0, max 0.5, step 0.01` |
| `health.frame` | Open square: frame thickness (px) | `value 1.09, min 0, max 12, step 0.01` |
| `health.dim` | Heatmap fade behind an open square (0–1) | `value 1, min 0, max 1, step 0.05` |
| `health.dimBlur` | Heatmap blur behind an open square (px) | `value 1.5, min 0, max 8, step 0.5` |
| `health.laneOpen` | Department: lane detail opens / closes | `visualDuration 0.46, bounce 0.04` |
| `health.laneIn` | Department: detail contents settle | `duration 0.36, ease [0.22,1,0.36,1]` |
| `health.laneGap` | Department: space between lanes (px) | `value 128, min 48, max 240, step 4` |
| `health.cardGap` | Department: space between cards (px) | `value 16, min 8, max 32, step 1` |
| `health.pageSwap` | Page swap fade | `duration 0.24, ease [0.22,1,0.36,1]` |
| `agents.teamSwap` | Team photo crossfade | `duration 0.32, ease [0.22,1,0.36,1]` |
| `agents.cardIn` | Hover card grows from the cursor | `visualDuration 0.22, bounce 0.12` |
| `agents.cardMove` | Hover card moves to the next character | `visualDuration 0.3, bounce 0.08` |
| `agents.cardWait` | Hover card: wait before it leaves (ms) | `value 90, min 0, max 400, step 10` |
| `agents.dimOthers` | Team strip: other teams’ opacity | `value 0.55, min 0.2, max 1, step 0.05` |
| `agents.lean` | Front row leans toward the pointer (deg) | `value 1.6, min 0, max 5, step 0.1` |
| `meetings.evIn` | Meetings slide in | `duration 0.25, ease [0,1.05,0.48,0.95]` |
| `meetings.evGap` | Meetings slide in: gap between (ms) | `value 27, min 0, max 80, step 1` |
| `meetings.evDelay` | Meetings slide in: start delay (ms) | `value 0, min 0, max 400, step 10` |
| `meetings.evOp` | Meetings slide in: start opacity | `value 0, min 0, max 1, step 0.05` |
| `meetings.open` | A meeting opens | `duration 0.5, ease [0.32,0.72,0,1]` |
| `meetings.close` | A meeting closes | `duration 0.32, ease [0.45,0,0.15,1]` |
| `say.fold` | The plan: a row opening to say why, or folding shut (as an opened row lifts on its own, under it) (s) | `value 0.26, min 0.12, max 0.6, step 0.02` |
| `say.lift` | The plan: the rows lifting off the list, all at once (s) | `value 0.32, min 0.15, max 1, step 0.02` |
| `say.gather` | The plan: more than one, the lifted rows gathering into one stack where the first was (s) | `value 0.46, min 0.2, max 1.2, step 0.02` |
| `say.travel` | The plan: the stack (or the one row) moving down to In progress as the list closes under it (s) | `value 0.6, min 0.2, max 1.4, step 0.02` |
| `say.set` | The plan: the stack setting into In progress, its shadow going, the face popping into its front card (s) | `value 0.42, min 0.15, max 1, step 0.02` |
| `say.pop` | The plan: the face popping in as the row sets down (s, spring) | `value 0.36, min 0.15, max 0.8, step 0.02` |
| `say.settle` | The plan: says where they went, after the last (s) | `value 0.7, min 0.2, max 1.5, step 0.05` |
| `say.nextGap` | A page closing, then the next one opening (s) | `value 0.38, min 0.1, max 0.8, step 0.02` |
| `say.kbWait` | Phone: opens once the keyboard is down, after (s) | `value 0.36, min 0.1, max 0.8, step 0.02` |
| `say.report` | The report back, after the last hand-off (s; the prototype’s stand-in for the work landing) | `value 8, min 3, max 20, step 0.5` |
| `say.drift` | The hand-off card: its gradient drifting one way and back, slowly (s, one way) | `value 9, min 3, max 30, step 0.5` |
| `say.sweep` | The hand-off card, pointed at or North listening: its clouds drifting, slower is calmer (s for 1400px) | `value 26, min 8, max 60, step 1` |
| `chat.open` | Opens / moves / docks | `duration 0.34, ease [0.2,0.9,0.25,1]` |
| `chat.width` | Bar width (px) | `value 600, min 480, max 820, step 10` |
| `chat.barTop` | Bar from top (share of screen) | `value 0.28, min 0.08, max 0.5, step 0.01` |
| `chat.floatW` | Popped-out width (px) | `value 520, min 380, max 720, step 10` |
| `chat.floatH` | Popped-out height (px) | `value 560, min 300, max 760, step 10` |
| `chat.dockW` | Docked width (px) | `value 420, min 340, max 560, step 10` |
| `chat.glass` | Glass opacity (page card is .59) | `value 0.59, min 0.2, max 0.95, step 0.01` |
| `chat.glassBlur` | Glass blur (px) | `value 28, min 0, max 60, step 1` |
| `chat.veil` | Page behind fades | `duration 0.32, ease [0.22,1,0.36,1]` |
| `chat.blur` | Page blur behind (px) | `value 10, min 0, max 24, step 1` |
| `chat.swap` | Messages and steps settle | `visualDuration 0.32, bounce 0.1` |
| `chat.think` | Each thinking step (s) | `value 0.55, min 0.1, max 1.5, step 0.05` |
| `chat.wordMs` | Answer streams: ms per two words | `value 38, min 10, max 120, step 2` |
| `chat.card` | Chart card arrives | `visualDuration 0.5, bounce 0.08` |
| `chat.draw` | Chart draws in (the sweep; each tick eases on its own) | `duration 1.5, ease [0.45,0,0.55,1]` |
| `chat.holdMs` | Hold Space this long to talk (ms) | `value 220, min 80, max 600, step 10` |
| `chat.voiceWordMs` | Voice: ms per word heard | `value 230, min 80, max 500, step 10` |
| `chat.floatAt` | Drag this far to pop out (px) | `value 70, min 20, max 200, step 5` |
| `chat.watchMs` | Watched topic posts an update after (s) | `value 9, min 2, max 60, step 1` |
| `chat.shift` | Chat moves between full screen, dock and pop-out | `duration 0.4, ease [0.32,0.72,0,1]` |
| `chat.fullCol` | Full-screen chat: reading column (px) | `value 760, min 560, max 1000, step 10` |
| `chat.fullGlass` | Full-screen chat: background opacity | `value 1, min 0.5, max 1, step 0.01` |
| `chat.morph` | Full screen: open / close (card, type and chart together) | `duration 0.45, ease [0.5,0,0.15,1]` |
| `chat.rebuildOn` | Full screen: redraw chart after landing | `value false` |
| `chat.rebuild` | Full screen: redraw speed | `duration 0.9, ease [0.22,1,0.36,1]` |
| `chat.flag` | Trend flag follows the pointer (spring) | `visualDuration 0.26, bounce 0.06` |
| `chat.grow` | Hovered ticks / ring wedges grow to (×) | `value 1.16, min 1, max 1.5, step 0.01` |
| `chat.ripple` | Grow ripples along the run (ms per tick) | `value 4, min 0, max 20, step 1` |
| `chat.tail` | Space under the last message (px) | `value 120, min 0, max 320, step 4` |
| `chat.actOpen` | Answer actions: label pushes out | `duration 0.34, ease [0.32,0.72,0,1]` |
| `chat.agentGapMs` | Agents: time between each (ms) | `value 1300, min 400, max 4000, step 50` |
| `chat.agentTypeMs` | Agents: typing before they speak (ms) | `value 750, min 200, max 3000, step 50` |
| `chat.gcSendMs` | Google Chat: sending beat (ms) | `value 700, min 200, max 2000, step 50` |
| `chat.gcUndoS` | Google Chat: time to undo (s) | `value 5, min 3, max 30, step 1` |
| `chat.gcReplyMs` | Google Chat preview: reply pace (ms) | `value 2200, min 600, max 6000, step 100` |
| `chat.aimIn` | Point at a chart: glass fades on (s) | `value 0.32, min 0.05, max 1, step 0.01` |
| `chat.aimOut` | Point at a chart: glass fades off (s) | `value 0.18, min 0.05, max 1, step 0.01` |
| `chat.aimSpin` | Point at a chart: glass sheen lap (s) | `value 6, min 1.5, max 14, step 0.1` |
| `chat.aimBand` | Point at a chart: glass edge width (px) | `value 3, min 1, max 14, step 0.5` |
| `chat.aimBlur` | Point at a chart: glass blur (px) | `value 3, min 0, max 16, step 0.5` |
| `chat.aimSheen` | Point at a chart: sheen strength | `value 0.8, min 0, max 1, step 0.01` |
| `chat.aimGlint` | Point at a chart: glint at the cursor | `value 0.9, min 0, max 1, step 0.01` |
| `chat.typeAnywhere` | Keys go into the open chat even when its field isn’t focused | `value true` |
| `chat.obOn` | First run: teach as you go | `value true` |
| `chat.obKeep` | First run: remember what’s learned across reloads | `value false` |
| `chat.obDwell` | First run: rest on a chart this long before the ⌥ hint (ms) | `value 650, min 200, max 2000, step 50` |
| `chat.obGap` | First run: quiet time between ⌥ hints (s) | `value 6, min 0, max 30, step 1` |
| `chat.obCap` | First run: ⌥ hint shows at most (times) | `value 1, min 1, max 10, step 1` |
| `chat.obWatchDelay` | First run: offer Watch after the answer settles (s) | `value 1.2, min 0, max 5, step 0.1` |
| `chat.obSpacing` | First run: answers between offers | `value 2, min 1, max 5, step 1` |
| `chat.obPeekMs` | First run: topics strip opens itself for (ms) | `value 3600, min 800, max 8000, step 100` |
| `deck.name` | The name you say fills its slide | `duration 0.5, ease [0.32,0.72,0,1]` |
| `deck.back` | The deck comes back after (s, the prototype’s stand-in for making it) | `value 7, min 2, max 30, step 0.5` |
| `tryIt.count` | The headline counts to its new number (s) | `value 0.5, min 0, max 2, step 0.05` |
| `tryIt.fade` | Words and tooltips fade in (s) | `value 0.24, min 0, max 1, step 0.02` |
| `tryIt.out` | Words and tooltips fade out (s) | `value 0.12, min 0, max 1, step 0.02` |
| `tryIt.slide` | Marks slide and the chart opens wider | `duration 0.6, ease [0.32,0.72,0,1]` |
| `tryIt.open` | A row opens | `duration 0.32, ease [0.32,0.72,0,1]` |
| `compactRow` | Home: compact tile height past 8 (px) | `value 136, min 110, max 189, step 1` |

## Every timing change, newest first

| Day | Timing | Was | Now | Commit |
|---|---|---|---|---|
| Dec 25 | `deck.back` The deck comes back after (s, the prototype’s stand-in for making it) | (new) | `value 7, min 2, max 30, step 0.5` | [`2154f3a`](https://github.com/Hulewat/north-prototype/commit/2154f3a7dcf221d49ad8cc9718d14b5059a14e61) |
| Dec 25 | `deck.name` The name you say fills its slide | (new) | `duration 0.5, ease [0.32,0.72,0,1]` | [`2154f3a`](https://github.com/Hulewat/north-prototype/commit/2154f3a7dcf221d49ad8cc9718d14b5059a14e61) |
| Dec 23 | `tryIt.open` A row opens | (new) | `duration 0.32, ease [0.32,0.72,0,1]` | [`8e96961`](https://github.com/Hulewat/north-prototype/commit/8e96961cd814d5fea217869a84e8e843c21b5393) |
| Dec 23 | `tryIt.slide` Marks slide and the chart opens wider | (new) | `duration 0.6, ease [0.32,0.72,0,1]` | [`8e96961`](https://github.com/Hulewat/north-prototype/commit/8e96961cd814d5fea217869a84e8e843c21b5393) |
| Dec 23 | `tryIt.out` Words and tooltips fade out (s) | (new) | `value 0.12, min 0, max 1, step 0.02` | [`8e96961`](https://github.com/Hulewat/north-prototype/commit/8e96961cd814d5fea217869a84e8e843c21b5393) |
| Dec 23 | `tryIt.fade` Words and tooltips fade in (s) | (new) | `value 0.24, min 0, max 1, step 0.02` | [`8e96961`](https://github.com/Hulewat/north-prototype/commit/8e96961cd814d5fea217869a84e8e843c21b5393) |
| Dec 23 | `tryIt.count` The headline counts to its new number (s) | (new) | `value 0.5, min 0, max 2, step 0.05` | [`8e96961`](https://github.com/Hulewat/north-prototype/commit/8e96961cd814d5fea217869a84e8e843c21b5393) |
| Dec 22 | `say.sweep` The hand-off card, pointed at or North listening: its clouds drifting, slower is calmer (s for 1400px) | `value 10, min 4, max 20, step 0.5` | `value 26, min 8, max 60, step 1` | [`50a22d0`](https://github.com/Hulewat/north-prototype/commit/50a22d0ce0208622ebb7212b4df552926bffdcb0) |
| Dec 22 | `say.sweep` The hand-off card, pointed at or North listening: its shimmer's cycle (s) | (new) | `value 10, min 4, max 20, step 0.5` | [`0690b8b`](https://github.com/Hulewat/north-prototype/commit/0690b8bef632fd29511cef52b09db7a714adfe03) |
| Dec 22 | `say.flow` The hand-off card, pointed at or North listening: its light crossing it (s, one way) | `value 3.4, min 1, max 8, step 0.1` | (removed) | [`36841d2`](https://github.com/Hulewat/north-prototype/commit/36841d282916ab5a018c4d60df3c95cd661f70c3) |
| Dec 22 | `say.flow` The hand-off card, pointed at or North listening: its light crossing it (s, one way) | (new) | `value 3.4, min 1, max 8, step 0.1` | [`33440e1`](https://github.com/Hulewat/north-prototype/commit/33440e1707107896e3995c699628a3e26338bfce) |
| Dec 22 | `turn.side` The sidebar folds and opens | (new) | `duration 0.3, ease [0.32,0.72,0,1]` | [`e82db49`](https://github.com/Hulewat/north-prototype/commit/e82db498ae2e8427ecc5bef3f0e556f928878b64) |
| Dec 22 | `turn.chart` ...its chart starts at (share of the rise) | (new) | `value 0.3, min 0, max 1, step 0.05` | [`cc39ff8`](https://github.com/Hulewat/north-prototype/commit/cc39ff8f778e2897ca4b573ad18d86fc1d048648) |
| Dec 22 | `turn.fade` ...is solid after (s) | (new) | `value 0.18, min 0.05, max 0.6, step 0.01` | [`cc39ff8`](https://github.com/Hulewat/north-prototype/commit/cc39ff8f778e2897ca4b573ad18d86fc1d048648) |
| Dec 22 | `turn.rise` ...rises from, and sinks to (px below) | (new) | `value 80, min 0, max 200, step 1` | [`cc39ff8`](https://github.com/Hulewat/north-prototype/commit/cc39ff8f778e2897ca4b573ad18d86fc1d048648) |
| Dec 22 | `turn.over` A page over the conversation rises in | (new) | `duration 0.6, ease [0.22,1,0.36,1]` | [`cc39ff8`](https://github.com/Hulewat/north-prototype/commit/cc39ff8f778e2897ca4b573ad18d86fc1d048648) |
| Dec 21 | `say.handOff` The plan: one hand-off after the next (s) | `value 0.65, min 0.2, max 1.5, step 0.05` | (removed) | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) |
| Dec 21 | `say.drift` The hand-off card: its gradient drifting one way and back, slowly (s, one way) | (new) | `value 9, min 3, max 30, step 0.5` | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) |
| Dec 21 | `say.report` The report back, after the last hand-off (s; the prototype's stand-in for the work landing) | (new) | `value 8, min 3, max 20, step 0.5` | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) |
| Dec 21 | `say.pop` The plan: the face popping in as the row sets down (s, spring) | (new) | `value 0.36, min 0.15, max 0.8, step 0.02` | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) |
| Dec 21 | `say.set` The plan: the stack setting into In progress, its shadow going, the face popping into its front card (s) | (new) | `value 0.42, min 0.15, max 1, step 0.02` | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) |
| Dec 21 | `say.travel` The plan: the stack (or the one row) moving down to In progress as the list closes under it (s) | (new) | `value 0.6, min 0.2, max 1.4, step 0.02` | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) |
| Dec 21 | `say.gather` The plan: more than one, the lifted rows gathering into one stack where the first was (s) | (new) | `value 0.46, min 0.2, max 1.2, step 0.02` | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) |
| Dec 21 | `say.lift` The plan: the rows lifting off the list, all at once (s) | (new) | `value 0.32, min 0.15, max 1, step 0.02` | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) |
| Dec 21 | `say.fold` The plan: a row opening to say why, or folding shut (as an opened row lifts on its own, under it) (s) | (new) | `value 0.26, min 0.12, max 0.6, step 0.02` | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) |
| Dec 20 | `say.kbWait` Phone: opens once the keyboard is down, after (s) | (new) | `value 0.36, min 0.1, max 0.8, step 0.02` | [`e777635`](https://github.com/Hulewat/north-prototype/commit/e7776357c797eb7a56f1cd39e15a2ddfdd256667) |
| Dec 20 | `say.nextGap` A page closing, then the next one opening (s) | (new) | `value 0.38, min 0.1, max 0.8, step 0.02` | [`e777635`](https://github.com/Hulewat/north-prototype/commit/e7776357c797eb7a56f1cd39e15a2ddfdd256667) |
| Dec 20 | `say.settle` The plan: says where they went, after the last (s) | (new) | `value 0.7, min 0.2, max 1.5, step 0.05` | [`e777635`](https://github.com/Hulewat/north-prototype/commit/e7776357c797eb7a56f1cd39e15a2ddfdd256667) |
| Dec 20 | `say.handOff` The plan: one hand-off after the next (s) | (new) | `value 0.65, min 0.2, max 1.5, step 0.05` | [`e777635`](https://github.com/Hulewat/north-prototype/commit/e7776357c797eb7a56f1cd39e15a2ddfdd256667) |
| Dec 15 | `turn.arrive` What's next fades in | (new) | `duration 0.24, ease [0.22,1,0.36,1]` | [`f391849`](https://github.com/Hulewat/north-prototype/commit/f3918492b03aa1644adfb7c53d8535c8706c61da) |
| Dec 15 | `turn.leave` What's on screen fades out | (new) | `duration 0.18, ease [0.4,0,1,1]` | [`f391849`](https://github.com/Hulewat/north-prototype/commit/f3918492b03aa1644adfb7c53d8535c8706c61da) |
| Dec 14 | `field.label` Field name steps up as you click in | (new) | `duration 0.2, ease [0.32,0.72,0,1]` | [`e94b19f`](https://github.com/Hulewat/north-prototype/commit/e94b19f3eda074bc140dc244ca38f73bd06d1f6b) |
| Dec 14 | `open.draw` Chart draw duration (ends as the card lands: expand 0.55 = delay 0.08 + draw 0.47) | `duration 1.3, ease [0,0,1,1]` | `duration 0.47, ease [0,0,1,1]` | [`7c695a8`](https://github.com/Hulewat/north-prototype/commit/7c695a8bad7757db0b4173cb0afe009eee081315) |
| Dec 10 | `open.draw` Chart draw duration (1.3s, the pace the Components viewer plays; it keeps drawing after the card lands at 0.55) | `duration 0.47, ease [0,0,1,1]` | `duration 1.3, ease [0,0,1,1]` | [`409f464`](https://github.com/Hulewat/north-prototype/commit/409f4643686ce30b7f764c11f8a73e30034aa804) |
