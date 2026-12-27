import { GameMode, MatchScoreState, Player, RuleVariant } from '../types/game';
import { MarkIcon } from './MarkIcon';

interface ScoreboardProps {
  matchScores: MatchScoreState;
  mode: GameMode;
  variant: RuleVariant;
  playerXName: string;
  playerOName: string;
  activePlayer: Player;
  roundOver: boolean;
  winner: Player | null;
}

export function Scoreboard({
  matchScores,
  mode,
  variant,
  playerXName,
  playerOName,
  activePlayer,
  roundOver,
  winner,
}: ScoreboardProps) {
  const xLabel = mode === 'cpu' ? 'You' : playerXName;
  const oLabel = mode === 'cpu' ? 'CPU' : playerOName;
  const xActive = (!roundOver && activePlayer === 'X') || winner === 'X';
  const oActive = (!roundOver && activePlayer === 'O') || winner === 'O';

  return (
    <section
      aria-label="Match Scoreboard"
      className="glass-panel grid w-full max-w-[360px] grid-cols-3 divide-x divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] sm:max-w-[412px]"
    >
      {/* X Score */}
      <div className="relative flex flex-col items-center px-2.5 py-2 sm:py-2.5">
        <span className="flex max-w-full items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
          <MarkIcon player="X" variant="mini" className="h-3 w-3 shrink-0" />
          <span className="truncate">{xLabel}</span>
        </span>
        <span
          className="mt-0.5 font-display text-xl font-bold leading-tight tabular-nums sm:text-2xl"
          style={{ color: xActive ? 'var(--mark-x)' : 'var(--text-primary)' }}
        >
          {matchScores.xWins}
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full transition-opacity duration-200"
          style={{
            backgroundColor: 'var(--mark-x)',
            opacity: xActive ? 1 : 0,
          }}
        />
      </div>

      {/* Draws */}
      <div className="flex flex-col items-center px-2 py-2 sm:py-2.5">
        <span className="text-[11px] font-medium text-[var(--text-secondary)] whitespace-nowrap sm:text-xs">
          Draws
        </span>
        <span className="mt-0.5 font-display text-xl font-bold leading-tight text-[var(--text-primary)] tabular-nums sm:text-2xl">
          {variant === 'infinite' ? '—' : matchScores.draws}
        </span>
      </div>

      {/* O Score */}
      <div className="relative flex flex-col items-center px-2.5 py-2 sm:py-2.5">
        <span className="flex max-w-full items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
          <MarkIcon player="O" variant="mini" className="h-3 w-3 shrink-0" />
          <span className="truncate">{oLabel}</span>
        </span>
        <span
          className="mt-0.5 font-display text-xl font-bold leading-tight tabular-nums sm:text-2xl"
          style={{ color: oActive ? 'var(--mark-o)' : 'var(--text-primary)' }}
        >
          {matchScores.oWins}
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full transition-opacity duration-200"
          style={{
            backgroundColor: 'var(--mark-o)',
            opacity: oActive ? 1 : 0,
          }}
        />
      </div>
    </section>
  );
}
