import {
  BarChart3,
  Layers,
  Play,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { APP_NAME, APP_SUBTITLE, APP_VERSION, STUDIO_NAME } from '../constants/brand';
import { Difficulty, GameMode, RuleVariant } from '../types/game';
import { LogoMark } from './LogoMark';

interface MainMenuProps {
  mode: GameMode;
  difficulty: Difficulty;
  variant: RuleVariant;
  onPlay: () => void;
  onQuickPlay: () => void;
  onOpenModes: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
}

const DIFF_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  unbeatable: 'Unbeatable',
};

export function MainMenu({
  mode,
  difficulty,
  variant,
  onPlay,
  onQuickPlay,
  onOpenModes,
  onOpenStats,
  onOpenSettings,
}: MainMenuProps) {
  const quickSubtitle =
    mode === 'cpu'
      ? `${variant === 'infinite' ? 'Infinite 3-Mark' : 'Classic 3×3'} · vs CPU ${DIFF_LABELS[difficulty]}`
      : `${variant === 'infinite' ? 'Infinite 3-Mark' : 'Classic 3×3'} · 2 Players`;

  return (
    <div className="screen-enter relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-transparent text-[var(--text-primary)]">
      {/* Subtle floating X / O ambient background marks */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 100 100"
          fill="none"
          className="float-a absolute -left-6 top-16 h-36 w-36 opacity-[0.07] sm:left-[6%] sm:h-44 sm:w-44"
        >
          <line x1="22" y1="22" x2="78" y2="78" stroke="var(--mark-x)" strokeWidth="11" strokeLinecap="round" />
          <line x1="78" y1="22" x2="22" y2="78" stroke="var(--mark-x)" strokeWidth="11" strokeLinecap="round" />
        </svg>

        <svg
          viewBox="0 0 100 100"
          fill="none"
          className="float-b absolute -right-8 top-24 h-40 w-40 opacity-[0.07] sm:right-[7%] sm:h-48 sm:w-48"
        >
          <circle cx="50" cy="50" r="31" stroke="var(--mark-o)" strokeWidth="11" />
        </svg>

        <svg
          viewBox="0 0 100 100"
          fill="none"
          className="float-b absolute bottom-20 left-[8%] hidden h-28 w-28 opacity-[0.06] sm:block"
        >
          <circle cx="50" cy="50" r="31" stroke="var(--mark-o)" strokeWidth="11" />
        </svg>

        <svg
          viewBox="0 0 100 100"
          fill="none"
          className="float-a absolute bottom-14 right-[10%] hidden h-32 w-32 opacity-[0.06] sm:block"
        >
          <line x1="22" y1="22" x2="78" y2="78" stroke="var(--mark-x)" strokeWidth="11" strokeLinecap="round" />
          <line x1="78" y1="22" x2="22" y2="78" stroke="var(--mark-x)" strokeWidth="11" strokeLinecap="round" />
        </svg>
      </div>

      {/* Main centered column */}
      <main className="relative z-10 mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-5 py-8 sm:max-w-[380px]">
        {/* Hero Brand Mark */}
        <div className="mb-8 flex flex-col items-center text-center sm:mb-9">
          <div className="mb-4 rounded-[22px] p-1" style={{ boxShadow: 'var(--shadow-board)' }}>
            <LogoMark className="h-20 w-20 sm:h-22 sm:w-22" />
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-[42px]">
            {APP_NAME}
          </h1>
          <p className="mt-1 text-sm font-medium tracking-[0.18em] text-[var(--text-secondary)]">
            {APP_SUBTITLE}
          </p>
        </div>

        {/* Clean vertical menu stack */}
        <nav aria-label="Main Menu" className="flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={onPlay}
            className="neon-btn-accent sheen-top group flex h-13 w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--accent-bg)] px-5 font-display text-base font-bold tracking-wide text-[var(--accent-fg)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] active:translate-y-0 active:scale-[0.98]"
          >
            <Play className="h-4.5 w-4.5 fill-current" />
            <span>PLAY</span>
          </button>

          <button
            type="button"
            onClick={onQuickPlay}
            className="glass-panel flex w-full flex-col items-center justify-center rounded-xl border border-[var(--border-strong)] px-4 py-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--mark-x)]/50 active:translate-y-0 active:scale-[0.98]"
          >
            <span className="flex items-center gap-2 font-display text-sm font-bold tracking-wide text-[var(--text-primary)]">
              <Zap className="h-4 w-4" style={{ color: 'var(--mark-o)' }} />
              <span>QUICK PLAY</span>
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
              {quickSubtitle}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenModes}
            className="glass-panel flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] px-4 text-sm font-semibold tracking-wide text-[var(--text-primary)] transition-all duration-150 hover:border-[var(--border-strong)] active:scale-[0.98]"
          >
            <Layers className="h-4 w-4 text-[var(--text-secondary)]" />
            <span>MODES</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={onOpenStats}
              className="glass-panel flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-3 text-xs font-semibold tracking-wide text-[var(--text-secondary)] transition-all duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.98] whitespace-nowrap sm:text-[13px]"
            >
              <BarChart3 className="h-4 w-4 shrink-0" />
              <span>STATS &amp; REPLAY</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="glass-panel flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-3 text-xs font-semibold tracking-wide text-[var(--text-secondary)] transition-all duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.98] whitespace-nowrap sm:text-[13px]"
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" />
              <span>SETTINGS</span>
            </button>
          </div>
        </nav>
      </main>

      {/* Footer strip */}
      <footer className="relative z-10 w-full shrink-0 border-t border-[var(--border-hairline)]/60 bg-[var(--surface-bg)]/40 py-3 backdrop-blur-[8px]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 text-[11px] font-medium text-[var(--text-muted)]">
          <span className="font-mono">{APP_VERSION}</span>
          <span className="tracking-wider">{STUDIO_NAME}</span>
        </div>
      </footer>
    </div>
  );
}
