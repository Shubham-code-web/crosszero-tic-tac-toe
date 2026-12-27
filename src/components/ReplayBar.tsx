import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { MatchRecord } from '../types/game';

interface ReplayBarProps {
  record: MatchRecord;
  step: number;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onExit: () => void;
}

export function ReplayBar({
  record,
  step,
  isPlaying,
  onPrev,
  onNext,
  onTogglePlay,
  onExit,
}: ReplayBarProps) {
  const total = record.moves.length;

  return (
    <div className="glass-panel flex w-full max-w-[360px] flex-col gap-2 rounded-2xl border border-[var(--border-strong)] px-3 py-2.5 sm:max-w-[412px]">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[var(--text-primary)] truncate">
          Replay · {record.variant === 'infinite' ? 'Infinite 3-Mark' : 'Classic 3×3'}
        </span>
        <span className="font-mono font-medium text-[var(--text-secondary)] tabular-nums shrink-0">
          Step {step} / {total}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onPrev}
          disabled={step <= 0}
          aria-label="Previous move"
          className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] text-xs font-semibold text-[var(--text-primary)] transition-all hover:bg-[var(--tile-flat-hover)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause replay' : 'Play replay'}
          className="sheen-top inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-[var(--accent-bg)] text-xs font-semibold text-[var(--accent-fg)] transition-all hover:bg-[var(--accent-hover)] active:scale-[0.97]"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{isPlaying ? 'Pause' : step >= total ? 'Replay' : 'Play'}</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={step >= total}
          aria-label="Next move"
          className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] text-xs font-semibold text-[var(--text-primary)] transition-all hover:bg-[var(--tile-flat-hover)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onExit}
          aria-label="Exit replay"
          title="Exit replay (Esc)"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] text-[var(--text-secondary)] transition-all hover:bg-[var(--tile-flat-hover)] hover:text-[var(--text-primary)] active:scale-[0.97]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
