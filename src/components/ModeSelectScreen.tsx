import { ArrowLeft, Bot, Infinity as InfinityIcon, Grid3X3, Play, Users } from 'lucide-react';
import {
  Difficulty,
  GameMode,
  PreferencesState,
  RuleVariant,
  ShotClockOption,
  StarterOption,
} from '../types/game';
import { LogoMark } from './LogoMark';

interface ModeSelectScreenProps {
  preferences: PreferencesState;
  onBack: () => void;
  onChangeMode: (mode: GameMode) => void;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onChangeVariant: (variant: RuleVariant) => void;
  onChangeShotClock: (seconds: ShotClockOption) => void;
  onChangeStarter: (starter: StarterOption) => void;
  onChangePlayerName: (player: 'X' | 'O', name: string) => void;
  onStartMatch: () => void;
}

const DIFFICULTIES: { value: Difficulty; label: string; hint: string }[] = [
  { value: 'easy', label: 'Easy', hint: 'Random moves' },
  { value: 'medium', label: 'Medium', hint: 'Smart & fair' },
  { value: 'unbeatable', label: 'Unbeatable', hint: 'Minimax AI' },
];

const SHOT_CLOCKS: { value: ShotClockOption; label: string }[] = [
  { value: 0, label: 'Off' },
  { value: 5, label: '5s' },
  { value: 10, label: '10s' },
  { value: 15, label: '15s' },
];

const STARTERS: { value: StarterOption; label: string }[] = [
  { value: 'X', label: 'X' },
  { value: 'O', label: 'O' },
  { value: 'alternate', label: 'Alternate' },
];

export function ModeSelectScreen({
  preferences,
  onBack,
  onChangeMode,
  onChangeDifficulty,
  onChangeVariant,
  onChangeShotClock,
  onChangeStarter,
  onChangePlayerName,
  onStartMatch,
}: ModeSelectScreenProps) {
  return (
    <div className="screen-enter flex min-h-[100dvh] w-full flex-col overflow-x-hidden bg-transparent text-[var(--text-primary)]">
      {/* Top Bar with Back button */}
      <header className="glass-bar w-full shrink-0">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-3 text-xs font-semibold text-[var(--text-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.97] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <h1 className="font-display text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg">
            Select Mode
          </h1>

          <LogoMark className="h-8 w-8 shrink-0" />
        </div>
      </header>

      {/* Scrollable setup content */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6">
        {/* Opponent Group */}
        <section aria-labelledby="opponent-heading" className="flex flex-col gap-2.5">
          <h2 id="opponent-heading" className="text-xs font-semibold tracking-wider text-[var(--text-secondary)]">
            Opponent
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* vs Computer Card */}
            <div
              className={`glass-panel flex flex-col gap-3 rounded-2xl border p-4 transition-all duration-150 ${
                preferences.mode === 'cpu'
                  ? 'border-[var(--mark-x)]'
                  : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
              style={
                preferences.mode === 'cpu'
                  ? { boxShadow: '0 0 0 1px var(--mark-x), var(--shadow-card)' }
                  : undefined
              }
            >
              <button
                type="button"
                onClick={() => onChangeMode('cpu')}
                aria-pressed={preferences.mode === 'cpu'}
                className="flex w-full items-start gap-3 text-left"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)]"
                  style={{ color: preferences.mode === 'cpu' ? 'var(--mark-x)' : 'var(--text-secondary)' }}
                >
                  <Bot className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
                    vs Computer
                  </span>
                  <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                    Play solo against Easy, Medium, or Unbeatable AI.
                  </span>
                </span>
              </button>

              {/* Inline Difficulty Selector */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--surface-muted)] p-1">
                {DIFFICULTIES.map((item) => {
                  const selected = preferences.difficulty === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        onChangeMode('cpu');
                        onChangeDifficulty(item.value);
                      }}
                      aria-pressed={preferences.mode === 'cpu' && selected}
                      className={`flex flex-col items-center justify-center rounded-lg px-1.5 py-2 text-center transition-all ${
                        preferences.mode === 'cpu' && selected
                          ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-tight whitespace-nowrap">
                        {item.label}
                      </span>
                      <span className="mt-0.5 hidden text-[10px] text-[var(--text-muted)] sm:block">
                        {item.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2 Players Card */}
            <div
              className={`glass-panel flex flex-col gap-3 rounded-2xl border p-4 transition-all duration-150 ${
                preferences.mode === 'pvp'
                  ? 'border-[var(--mark-o)]'
                  : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
              style={
                preferences.mode === 'pvp'
                  ? { boxShadow: '0 0 0 1px var(--mark-o), var(--shadow-card)' }
                  : undefined
              }
            >
              <button
                type="button"
                onClick={() => onChangeMode('pvp')}
                aria-pressed={preferences.mode === 'pvp'}
                className="flex w-full items-start gap-3 text-left"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)]"
                  style={{ color: preferences.mode === 'pvp' ? 'var(--mark-o)' : 'var(--text-secondary)' }}
                >
                  <Users className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
                    2 Players (Pass &amp; Play)
                  </span>
                  <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                    Share one device and customize both player names.
                  </span>
                </span>
              </button>

              {/* Inline Editable Player Names */}
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--mark-x)' }}>
                    X Name
                  </span>
                  <input
                    type="text"
                    maxLength={18}
                    value={preferences.playerXName}
                    onFocus={() => onChangeMode('pvp')}
                    onChange={(e) => {
                      if (preferences.mode !== 'pvp') onChangeMode('pvp');
                      onChangePlayerName('X', e.target.value);
                    }}
                    placeholder="Player X"
                    className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-2.5 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--mark-o)' }}>
                    O Name
                  </span>
                  <input
                    type="text"
                    maxLength={18}
                    value={preferences.playerOName}
                    onFocus={() => onChangeMode('pvp')}
                    onChange={(e) => {
                      if (preferences.mode !== 'pvp') onChangeMode('pvp');
                      onChangePlayerName('O', e.target.value);
                    }}
                    placeholder="Player O"
                    className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-2.5 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Rule Variant Group */}
        <section aria-labelledby="variant-heading" className="flex flex-col gap-2.5">
          <h2 id="variant-heading" className="text-xs font-semibold tracking-wider text-[var(--text-secondary)]">
            Rule Variant
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onChangeVariant('classic')}
              aria-pressed={preferences.variant === 'classic'}
              className={`glass-panel flex items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-150 active:scale-[0.985] ${
                preferences.variant === 'classic'
                  ? 'border-[var(--mark-x)]'
                  : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
              style={
                preferences.variant === 'classic'
                  ? { boxShadow: '0 0 0 1px var(--mark-x), var(--shadow-card)' }
                  : undefined
              }
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)]"
                style={{ color: preferences.variant === 'classic' ? 'var(--mark-x)' : 'var(--text-secondary)' }}
              >
                <Grid3X3 className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
                  Classic 3×3
                </span>
                <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                  Traditional 9-tile match with immediate draw detection.
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChangeVariant('infinite')}
              aria-pressed={preferences.variant === 'infinite'}
              className={`glass-panel flex items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-150 active:scale-[0.985] ${
                preferences.variant === 'infinite'
                  ? 'border-[var(--mark-o)]'
                  : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
              style={
                preferences.variant === 'infinite'
                  ? { boxShadow: '0 0 0 1px var(--mark-o), var(--shadow-card)' }
                  : undefined
              }
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)]"
                style={{ color: preferences.variant === 'infinite' ? 'var(--mark-o)' : 'var(--text-secondary)' }}
              >
                <InfinityIcon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
                  Infinite 3-Mark
                </span>
                <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                  Oldest mark disappears on your 4th move—no draws possible.
                </span>
              </span>
            </button>
          </div>
        </section>

        {/* Turn Timer & Starting Mark Row */}
        <section className="glass-panel grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-hairline)] p-4 sm:grid-cols-2 sm:gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Turn Timer</span>
            <div className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--surface-muted)] p-1">
              {SHOT_CLOCKS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChangeShotClock(item.value)}
                  aria-pressed={preferences.shotClock === item.value}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                    preferences.shotClock === item.value
                      ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Starting Mark</span>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--surface-muted)] p-1">
              {STARTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChangeStarter(item.value)}
                  aria-pressed={preferences.starterOption === item.value}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                    preferences.starterOption === item.value
                      ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Prominent Launch Button */}
        <button
          type="button"
          onClick={onStartMatch}
          className="neon-btn-accent sheen-top flex h-13 w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--accent-bg)] px-6 font-display text-base font-bold tracking-wide text-[var(--accent-fg)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] active:translate-y-0 active:scale-[0.98]"
        >
          <Play className="h-4.5 w-4.5 fill-current" />
          <span>START MATCH</span>
        </button>
      </main>
    </div>
  );
}
