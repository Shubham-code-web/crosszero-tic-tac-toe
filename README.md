# CrossZero — Tic Tac Toe

Polished, single-screen (`100dvh`) Tic-Tac-Toe web game built with React 19, TypeScript, and Tailwind CSS v4. Features a four-screen console-style flow (`splash` → `menu` → `modeSelect` → `playing`), **Classic 3×3** and **Infinite 3-Mark** rule sets, Easy/Medium/Unbeatable Minimax AI with alpha-beta pruning, local Pass & Play with custom player names, optional turn shot clock, three atmospheric themes with zero external images, synthesized Web Audio sound effects, persistent `localStorage` stats, and Step Replay for the last 20 completed matches.

**Live Demo:** [https://ais-pre-ultfd5hazkaxt3zxa6rsy5-944342418756.asia-east1.run.app](https://ais-pre-ultfd5hazkaxt3zxa6rsy5-944342418756.asia-east1.run.app)  
*(Click **Publish** in AI Studio to claim a short public `https://<your-app>.ai.studio` URL and paste it here.)*

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the screen state machine, FIFO queue engine, Minimax solver, theme backdrop layers, and design trade-offs.

---

## Setup

### Prerequisites
- Node.js 18+ (20+ or 22+ recommended)
- npm

### Local Development
```bash
npm install
npm run dev            # Vite dev server on http://localhost:3000
```

### Production Build
```bash
npm run build          # Builds optimized client bundle into dist/
npm run preview        # Previews the production build locally
```

---

## Feature Status

| Area | Status | Notes |
| --- | --- | --- |
| Multi-screen game flow | Live | `splash` (~2.4s 2-beat studio intro with Skip) → `menu` → `modeSelect` → `playing` |
| Branding & exportable icon | Live | Interlocking geometric X/O SVG (`public/favicon.svg`) + in-app **512×512 PNG** & **SVG** download |
| Opponent modes | Live | **vs Computer** (`Easy`, `Medium`, `Unbeatable`) and **2 Players (Pass & Play)** with editable player names |
| Rule variants | Live | **Classic 3×3** (draw detection) & **Infinite 3-Mark** (oldest mark vanishes on 4th placement, pulsing dashed ring warning, no draws) |
| Turn options | Live | Starting mark (`X`, `O`, or `Alternate`) + optional per-turn shot clock (`Off`, `5s`, `10s`, `15s`) with final-2s warning ticks and auto-move |
| AI pacing & lock | Live | Natural 360–490ms thinking delay with `"Thinking..."` indicator and locked board clicks |
| Board craft & animations | Live | Frosted/matte chassis, recessed tile wells, hover lift, `scale(0.97)` press feedback, dimensional SVG marks with draw-in stroke animation, animated strike-through beam, and canvas confetti burst |
| Atmospheric themes (3) | Live | **Midnight Slate**, **Paper Studio**, and **Arcade Neon** — pure CSS + inline SVG `feTurbulence` grain, zero external images |
| Controls & confirmations | Live | `Next Round`, `Undo` (1 move in 2P, 2 moves in vs CPU), and inline two-click `Reset Match` / `Clear Stats` confirmations (no `alert()`/`confirm()`) |
| Persistent stats & history | Live | `localStorage` totals (X Wins, O Wins, Draws, X Win Rate %, Current/Best Streak) broken down by AI difficulty and 2P, plus last 20 completed matches |
| Step Replay | Live | Launch from Stats drawer on any screen; step backward/forward or auto-play any saved Classic or Infinite 3-Mark match on the board |
| Web Audio API synthesizer | Live | Zero external audio files — distinct X tap, O pop, shot-clock tick, rising win chord, neutral draw cadence, UI click, and splash chime |
| Keyboard shortcuts | Live | `1–9` place mark, `U` undo, `R` next round, `M` mute/unmute, `Escape` close drawers / exit replay / cancel confirms |
| Accessibility & motion | Live | ARIA grid/gridcell labels, `aria-live="polite"` status banner, `focus-visible` rings, WCAG AA contrast across all 3 themes, and full `prefers-reduced-motion` support |

---

## Game Modes & AI Logic

### Rule Variants
- **Classic 3×3:** Standard 9-tile grid checking all 8 winning lines (3 rows, 3 columns, 2 diagonals). Immediately detects draws when all 9 tiles fill with no winner.
- **Infinite 3-Mark:** Each player can keep at most **3 marks** on the board simultaneously. Before moving, the active player's oldest mark pulses with a dashed warning ring (`next out`). Placing a 4th mark removes their oldest mark and places the new one—eliminating draws completely.

### AI Difficulties (`vs Computer`)
- **Easy:** Selects a random valid open tile.
- **Medium:** Takes immediate winning moves, blocks immediate opponent wins, then prefers the center (`4`), corners (`0, 2, 6, 8`), and edges.
- **Unbeatable:**
  - *Classic 3×3:* Full exact Minimax search with alpha-beta pruning and depth-weighted scoring (`+10 - depth` / `depth - 10`) so it picks faster wins and slower losses.
  - *Infinite 3-Mark:* Depth-5 alpha-beta Minimax search with tactical threat evaluation and center control heuristic.

---

## Themes

| Theme | Palette & Surface | Atmosphere |
| --- | --- | --- |
| **Midnight Slate** *(default)* | Deep charcoal slate, electric cyan `X`, warm coral-amber `O` | Brushed-slate gradient, overhead studio spotlight, cyan/amber rim lights, SVG `feTurbulence` grain (`0.035`) |
| **Paper Studio** | Warm off-white cotton paper, ink-blue `X`, vermilion `O` | Cotton fiber noise, diagonal daylight window wash, warm edge shading |
| **Arcade Neon** | Obsidian smoked glass, cyan `X`, magenta `O` | Perspective floor grid fading into horizon fog, diffused bounce glow, delicate scanlines (`0.04`) |

All three themes use slow compositor-only ambient light drift (`19s–24s`) that automatically pauses when `prefers-reduced-motion: reduce` is enabled.

---

## Keyboard Shortcuts

| Key | Screen | Action |
| --- | --- | --- |
| `1`–`9` | Playing | Place mark in cell (top-left `1` to bottom-right `9`) |
| `U` | Playing | Undo move (1 move in 2P, 2 moves in vs CPU) |
| `R` | Playing | Next round (preserves match score, applies starter rule) |
| `M` | Any (post-splash) | Toggle sound Mute / Unmute |
| `Enter` / `Space` | Splash | Skip intro directly to Main Menu |
| `Escape` | Any | Close open drawer, cancel reset confirm, exit replay, or go Back from Mode Select |

---

## Local Storage Keys

All state is stored client-side in `localStorage` with runtime schema validation and safe fallbacks (no backend or account required):

| Key | Contents |
| --- | --- |
| `crosszero_prefs_v2` | Theme, sound toggle, mode, difficulty, rule variant, starter rule, shot clock, player names |
| `crosszero_match_v2` | Current session match score (`xWins`, `oWins`, `draws`) |
| `crosszero_stats_v2` | Lifetime totals & per-bucket breakdowns (`easy`, `medium`, `unbeatable`, `pvp`) including streaks |
| `crosszero_history_v2` | Last 20 completed matches including full move lists (`removedIndex` for Infinite 3-Mark replay) |

---

## Verification & Checks

```bash
npm run lint           # TypeScript strict type check (tsc --noEmit)
npm run build          # Vite production bundle check (dist/)
```

---

## Troubleshooting

- **No sound playing on initial load:** Browsers suspend `AudioContext` until the first click/tap/keypress. Sound effects unlock automatically on your first interaction.
- **Port 3000 already in use (`EADDRINUSE`):** Stop the conflicting process or run `npx vite --port=3001 --host=0.0.0.0`.
- **Resetting saved stats or preferences:** Open **Stats** → **Clear Stats** (two-click confirm) inside the app, or clear the `crosszero_*_v2` keys in browser DevTools → Application → Local Storage.

---

## About

**Studio:** `SHUBHAM STUDIO` *(configurable in `src/constants/brand.ts` via `STUDIO_NAME`)*  
**Version:** `v1.0`  
**Stack:** React 19 · TypeScript · Tailwind CSS v4 · Vite · Lucide Icons · Web Audio API
