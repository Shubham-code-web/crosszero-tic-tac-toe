# CrossZero — Architecture

This document outlines the client-side architecture, state model, game/AI engines, visual material system, and key engineering trade-offs behind **CrossZero — Tic Tac Toe**.

---

## High-Level Flow

CrossZero runs as a zero-backend React 19 + TypeScript SPA on Vite. All game state, Minimax search, audio synthesis, confetti physics, icon export, and persistence execute entirely in the browser.

```
┌─────────────────────────────────────────────────────────────────────┐
│                          src/App.tsx                                │
│  Screen State Machine:  splash ──► menu ──► modeSelect ──► playing  │
│  Timers: AI delay (360-490ms) · Shot Clock (100ms tick) · Replay    │
│  Drawers: SettingsDrawer · StatsDrawer (accessible from any screen) │
└───────┬──────────────────────────┬──────────────────────────┬───────┘
        │                          │                          │
        ▼                          ▼                          ▼
┌──────────────────┐    ┌─────────────────────┐    ┌──────────────────┐
│  Core Utilities  │    │  UI & Canvas Layer  │    │   Persistence    │
│  gameLogic.ts    │    │  AmbientBackdrop    │    │   localStorage   │
│  sound.ts        │    │  GameBoard & Marks  │    │   prefs / match  │
│  iconExport.ts   │    │  ConfettiCanvas     │    │   stats / hist   │
└──────────────────┘    └─────────────────────┘    └──────────────────┘
```

---

## Directory Structure

```text
public/
  favicon.svg                  # Interlocking X/O geometric SVG favicon & app icon
src/
  constants/
    brand.ts                   # Single-source STUDIO_NAME, APP_NAME, APP_SUBTITLE, APP_VERSION
  types/
    game.ts                    # Shared types, winning lines, defaults, theme metadata
  utils/
    gameLogic.ts               # Classic & Infinite 3-Mark engine, queue replay, Minimax AI
    sound.ts                   # Zero-asset Web Audio API synthesizer
    storage.ts                 # Validated localStorage loaders & savers
    iconExport.ts              # Offscreen canvas 512x512 PNG & SVG icon exporter
  components/
    AmbientBackdrop.tsx        # Zero-image layered atmospheric stages (3 themes)
    SplashScreen.tsx           # 2-beat animated intro with spotlight & specular sweep
    MainMenu.tsx               # Hero logo, floating ambient shapes, vertical menu stack
    ModeSelectScreen.tsx       # Opponent, variant, timer, and starter selection cards
    TopBar.tsx                 # In-game nav (Menu, Mode, Settings, Stats, Mute, Theme)
    Scoreboard.tsx             # Match scores with custom player names & active bar
    ShotClockBar.tsx           # Animated per-turn countdown progress bar
    GameBoard.tsx              # Frosted chassis, recessed tile wells, strike-through beam
    MarkIcon.tsx               # Dimensional X/O SVGs with draw-in & vanishing pulse
    GameControls.tsx           # Undo, Next Round, inline two-click Reset Match
    ReplayBar.tsx              # Prev / Play-Pause / Next / Exit Step Replay controls
    ConfettiCanvas.tsx         # Self-cleaning canvas confetti burst on wins
    SettingsDrawer.tsx         # Slide-over settings + 512x512 icon export
    StatsDrawer.tsx            # Per-mode/difficulty stats + last 20 match history
    LogoMark.tsx               # Shared interlocking X/O geometric mark
  App.tsx                      # Root orchestrator, state machine, timers, hotkeys
  index.css                    # Tailwind v4 @custom-variant dark, theme tokens, keyframes
  main.tsx                     # React root entry point
```

---

## Screen State Machine

```text
[App Load]
    │
    ▼
 splash  (2.4s: Beat 1 Studio Emblem -> Beat 2 CrossZero Draw-In)
    │    (auto-advance or Skip / click / Enter / Space)
    ▼
  menu   ──► PLAY / MODES ──► modeSelect ──► START MATCH ──► playing
    │                             ▲                             │
    ├──► QUICK PLAY ──────────────┼─────────────────────────────┤
    │    (last played, default    │      Menu / Change Mode     │
    │     Classic vs Medium AI)   └─────────────────────────────┘
    │
    └──► STATS & REPLAY ──► "Step Replay" on any match ──► playing (Replay mode)
```

**Timer isolation:** The AI thinking timeout and Shot Clock interval only run while `screen === 'playing'`, `!drawerOpen`, `!isReplaying`, and `!roundEnded`. Opening Settings/Stats, returning to the Menu, or launching Step Replay immediately pauses timers without losing match state.

---

## Game Engine & Infinite 3-Mark Queue Model

Rather than mutating a standalone board array, the **move log (`MoveEntry[]`) is the single source of truth**:

```ts
interface MoveEntry {
  index: number;         // 0..8 grid index
  player: 'X' | 'O';
  removedIndex?: number; // Popped oldest cell index in Infinite 3-Mark mode
}
```

`reconstructGameState(moves, variant, activePlayer)` deterministically replays the move list to produce:
- `board`: current 9-cell state
- `xQueue` / `oQueue`: FIFO mark order queues per player
- `winResult`: matching `[a, b, c]` winning line across all 8 lines (or `null`)
- `isDraw`: strictly `false` in Infinite 3-Mark mode; `true` in Classic 3×3 when full with no winner
- `nextToVanish`: `activeQueue[0]` whenever the active player already holds 3 marks in Infinite mode

### Why this matters
1. **Exact Undo:** Reverting 1 move (2P) or 2 moves (vs CPU) automatically brings back any previously vanished marks in their exact FIFO order.
2. **Exact Step Replay:** Stepping backward and forward through any saved match (including Infinite 3-Mark) reproduces the exact board, dashed warning rings, and final winning strike-through beam without extra snapshot storage.

---

## AI Solver Architecture

- **Easy:** Uniform random choice among empty cells.
- **Medium:** Priority order — (1) take immediate win, (2) block immediate opponent win, (3) center (`4`), (4) random available corner (`0, 2, 6, 8`), (5) random edge.
- **Unbeatable:**
  - **Classic 3×3:** Full exact alpha-beta Minimax (`+10 - depth` for AI win, `depth - 10` for human win, `0` for draw). Random tie-break among equal-best optimal moves keeps openings lively while guaranteeing optimal play. Empty-board openings pick randomly from `{0, 2, 4, 6, 8}` immediately.
  - **Infinite 3-Mark:** Alpha-beta Minimax using reversible in-place `simulateInfiniteStep` / `undoInfiniteStep` queue operations to depth `5`, scored with `+100 - 5*depth` / `5*depth - 100` for terminal wins/losses and a tactical two-in-a-row + center control heuristic at depth cutoff. Keeps response time instantaneous on mobile CPUs.

---

## Data Model & Persistence

All client data is stored under versioned `localStorage` keys with strict runtime validation on load (`src/utils/storage.ts`):

- **`crosszero_prefs_v2`** — UI and game setup preferences (`theme`, `soundEnabled`, `mode`, `difficulty`, `variant`, `starterOption`, `shotClock`, `playerXName`, `playerOName`).
- **`crosszero_match_v2`** — Current session scoreboard (`xWins`, `oWins`, `draws`).
- **`crosszero_stats_v2`** — Lifetime `total` bucket plus `byBucket` (`easy`, `medium`, `unbeatable`, `pvp`), each storing `xWins`, `oWins`, `draws`, `currentStreak`, `currentStreakPlayer`, and `bestStreak`.
- **`crosszero_history_v2`** — Ring buffer capped at the most recent **20** `MatchRecord` entries.

---

## Visual Material & Backdrop Architecture

1. **Zero external images:** `AmbientBackdrop` renders behind all post-splash screens (`fixed inset-0 -z-10 pointer-events-none`) using layered CSS gradients, subtle radial rim lights, SVG `<feTurbulence>` noise/fiber filters, perspective CSS floor grid (Arcade Neon), and scanline overlays.
2. **GPU-safe translucency:** Glass panels cap `backdrop-filter: blur(...)` at `12px–16px` (`glass-panel`, `glass-bar`, `glass-drawer`).
3. **Pixel-exact strike-through alignment:** `GameBoard` uses a **gapless** 3×3 CSS grid where each cell wraps a padded recessed well containing a rounded tile button. This gives uniform visual tile spacing while guaranteeing SVG strike-through coordinates `(col * 100 + 50, row * 100 + 50)` inside `viewBox="0 0 300 300"` stay 100% aligned across every screen width.
4. **Reduced motion:** All draw-in strokes, strike beams, confetti bursts, floating shapes, specular sweeps, spotlight reveals, and ambient drift animations pause or disable cleanly under `@media (prefers-reduced-motion: reduce)`.

---

## Web Audio Engine

`src/utils/sound.ts` synthesizes all sounds via browser oscillators and gain envelopes—zero network fetches:
- **Unlocking:** First `pointerdown` or `keydown` resumes the singleton `AudioContext`.
- **Splash chime:** Only plays when `audioContext.state === 'running'` to avoid console autoplay errors.
- **Distinct voices:** Triangle descending tap (`X`), sine rising pop (`O`), high warning ticks at `2s`/`1s` on shot clock, 5-note major-7/octave chord on win, 3-note neutral cadence on draw, and subtle UI click on controls.

---

## Key Design Trade-offs

| Decision | Benefit | Trade-off |
| --- | --- | --- |
| Move-list reconstruction over mutating board snapshots | Bug-free Undo & Step Replay across both Classic and Infinite 3-Mark | Tiny O(n) replay per move (n ≤ 9 classic, typically ≤ 30 infinite) |
| Pure `useEffect` for shot-clock expiry | Immune to React 19 StrictMode double-firing in `setState` updaters | One extra render cycle at `remainingMs === 0` |
| Inline two-click confirmations for Reset Match / Clear Stats | Never blocks the iframe with `window.alert()` / `window.confirm()` | Requires two taps for destructive resets |
| CSS + inline SVG `feTurbulence` backdrops instead of images | Zero load latency, crisp at any DPR, instant theme switching | Subtle blur cap (`12–16px`) required to keep older mobile GPUs smooth |
| `localStorage` persistence with runtime validators | Works offline out of the box with zero login/backend overhead | Stats stay scoped to the user's browser/device |
