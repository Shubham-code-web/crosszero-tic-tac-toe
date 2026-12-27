import { Player } from '../types/game';

interface ShotClockBarProps {
  remainingMs: number;
  totalSeconds: number;
  activePlayer: Player;
  paused: boolean;
}

export function ShotClockBar({
  remainingMs,
  totalSeconds,
  activePlayer,
  paused,
}: ShotClockBarProps) {
  if (totalSeconds <= 0) return null;

  const totalMs = totalSeconds * 1000;
  const fraction = Math.max(0, Math.min(1, remainingMs / totalMs));
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const isUrgent = secondsLeft <= 2 && remainingMs > 0;
  const barColor = isUrgent
    ? 'var(--danger)'
    : activePlayer === 'X'
      ? 'var(--mark-x)'
      : 'var(--mark-o)';

  return (
    <div className="flex w-full max-w-[360px] items-center gap-2.5 sm:max-w-[412px]">
      <div
        role="progressbar"
        aria-label="Turn timer"
        aria-valuemin={0}
        aria-valuemax={totalSeconds}
        aria-valuenow={secondsLeft}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]"
      >
        <div
          className="h-full origin-left rounded-full transition-[transform,background-color] duration-100 ease-linear"
          style={{
            transform: `scaleX(${fraction})`,
            backgroundColor: barColor,
            opacity: paused ? 0.45 : 1,
          }}
        />
      </div>
      <span
        className="w-7 text-right font-mono text-xs font-semibold tabular-nums"
        style={{ color: isUrgent ? 'var(--danger)' : 'var(--text-secondary)' }}
      >
        {secondsLeft}s
      </span>
    </div>
  );
}
