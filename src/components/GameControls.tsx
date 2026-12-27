import { RefreshCw, RotateCcw, Undo2 } from 'lucide-react';

interface GameControlsProps {
  canUndo: boolean;
  onUndo: () => void;
  onNextRound: () => void;
  confirmingReset: boolean;
  onRequestReset: () => void;
  onConfirmReset: () => void;
  onCancelReset: () => void;
  hasAnyMatchScore: boolean;
  roundEnded: boolean;
}

export function GameControls({
  canUndo,
  onUndo,
  onNextRound,
  confirmingReset,
  onRequestReset,
  onConfirmReset,
  onCancelReset,
  hasAnyMatchScore,
  roundEnded,
}: GameControlsProps) {
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-2 sm:max-w-[412px]">
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo move (U)"
          className="glass-panel inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition-all duration-150 hover:border-[var(--border-strong)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap sm:h-11 sm:text-sm"
        >
          <Undo2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span>Undo</span>
        </button>

        <button
          type="button"
          onClick={onNextRound}
          title="Next Round (R)"
          className={`sheen-top inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all duration-150 active:scale-[0.97] whitespace-nowrap sm:h-11 sm:text-sm ${
            roundEnded
              ? 'neon-btn-accent bg-[var(--accent-bg)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]'
              : 'bg-[var(--accent-bg)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]'
          }`}
        >
          <RefreshCw className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span>Next Round</span>
        </button>

        {confirmingReset ? (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={onConfirmReset}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-[var(--danger)] px-1.5 text-[11px] font-bold text-white transition-all hover:opacity-90 active:scale-[0.97] whitespace-nowrap sm:h-11 sm:text-xs"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={onCancelReset}
              aria-label="Cancel reset"
              className="glass-panel inline-flex h-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] px-2 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-[0.97] whitespace-nowrap sm:h-11 sm:text-xs"
            >
              No
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onRequestReset}
            disabled={!hasAnyMatchScore && !roundEnded}
            title="Reset current match score"
            className="glass-panel inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] transition-all duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap sm:h-11 sm:text-sm"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="sm:hidden">Reset</span>
            <span className="hidden sm:inline">Reset Match</span>
          </button>
        )}
      </div>

      {/* Subtle single-line keyboard shortcut hint on wider screens */}
      <p className="hidden text-center text-[11px] text-[var(--text-muted)] sm:block">
        <span className="font-mono text-[var(--text-secondary)]">1–9</span> mark
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span className="font-mono text-[var(--text-secondary)]">U</span> undo
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span className="font-mono text-[var(--text-secondary)]">R</span> next
        <span className="mx-1.5" aria-hidden="true">·</span>
        <span className="font-mono text-[var(--text-secondary)]">M</span> mute
      </p>
    </div>
  );
}
