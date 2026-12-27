import { Board, Player, WinResult } from '../types/game';
import { getStrikeCoordinates } from '../utils/gameLogic';
import { MarkIcon } from './MarkIcon';

interface GameBoardProps {
  board: Board;
  currentPlayer: Player;
  winResult: WinResult | null;
  isDraw: boolean;
  isLocked: boolean;
  nextToVanish: number | null;
  isReplayMode?: boolean;
  onCellClick: (index: number) => void;
}

const CELL_LABELS = [
  'Row 1, Column 1',
  'Row 1, Column 2',
  'Row 1, Column 3',
  'Row 2, Column 1',
  'Row 2, Column 2',
  'Row 2, Column 3',
  'Row 3, Column 1',
  'Row 3, Column 2',
  'Row 3, Column 3',
];

export function GameBoard({
  board,
  currentPlayer,
  winResult,
  isDraw,
  isLocked,
  nextToVanish,
  isReplayMode = false,
  onCellClick,
}: GameBoardProps) {
  const winningSet = new Set(winResult?.line ?? []);
  const roundEnded = winResult !== null || isDraw;
  const strikeCoords = winResult ? getStrikeCoordinates(winResult.line) : null;

  return (
    /* Frosted/matte layered chassis with 1px inner specular top highlight */
    <div
      className="relative aspect-square w-full max-w-[360px] select-none rounded-[24px] border border-[var(--border-hairline)] p-2.5 backdrop-blur-[12px] sm:max-w-[412px] sm:p-3"
      style={{
        background: 'var(--board-chassis)',
        boxShadow: 'var(--shadow-board)',
      }}
    >
      {/* Top 1px inner specular light catch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px rounded-full"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--specular-top) 25%, var(--specular-top) 75%, transparent 100%)',
        }}
      />

      {/* Gapless 3x3 grid of recessed tile wells gives crisp spacing AND pixel-exact SVG strike beam alignment */}
      <div
        role="grid"
        aria-label="CrossZero Tic Tac Toe Board"
        aria-busy={isLocked && !roundEnded && !isReplayMode}
        className="relative grid h-full w-full grid-cols-3 grid-rows-3"
      >
        {board.map((value, index) => {
          const isWinningCell = winningSet.has(index);
          const isVanishing = nextToVanish === index && !roundEnded;
          const isDisabled = value !== null || roundEnded || isLocked || isReplayMode;
          const canPreview = value === null && !roundEnded && !isLocked && !isReplayMode;

          const tileBorder = isWinningCell
            ? winResult?.winner === 'X'
              ? 'var(--win-border-x)'
              : 'var(--win-border-o)'
            : isVanishing
              ? value === 'X'
                ? 'var(--mark-x)'
                : 'var(--mark-o)'
              : 'var(--border-hairline)';

          const winOverrideBg = isWinningCell
            ? winResult?.winner === 'X'
              ? 'var(--win-cell-x)'
              : 'var(--win-cell-o)'
            : undefined;

          const ariaStatus = value
            ? isVanishing
              ? `occupied by ${value}, will vanish on next move`
              : `occupied by ${value}`
            : 'empty';

          return (
            /* Recessed well housing each physically pressable tile */
            <div key={index} className="p-[5px] sm:p-1.5">
              <div
                className="h-full w-full rounded-[15px] p-[2px]"
                style={{
                  backgroundColor: 'var(--board-well)',
                  boxShadow: 'var(--shadow-well)',
                }}
              >
                <button
                  type="button"
                  role="gridcell"
                  disabled={isDisabled}
                  aria-label={`Cell ${index + 1}, ${CELL_LABELS[index]}, ${ariaStatus}`}
                  onClick={() => onCellClick(index)}
                  style={{
                    borderColor: tileBorder,
                    background: winOverrideBg,
                  }}
                  className={`board-tile-btn group relative flex h-full w-full items-center justify-center rounded-[13px] border transition-[background,border-color,transform,box-shadow,opacity] duration-150 ease-out focus-visible:z-10 ${
                    isVanishing ? 'border-dashed' : 'border-solid'
                  } ${
                    canPreview
                      ? 'cursor-pointer hover:border-[var(--border-strong)]'
                      : isDisabled && !roundEnded && !isReplayMode && value === null
                        ? 'cursor-wait'
                        : 'cursor-default'
                  }`}
                >
                  {/* Subtle top-edge sheen inside each tile */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 top-0 h-px rounded-full"
                    style={{ backgroundColor: 'var(--tile-top-sheen)' }}
                  />

                  {/* Subtle keyboard shortcut digit */}
                  {value === null && !roundEnded && !isReplayMode && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1.5 left-2 font-mono text-[10px] font-medium text-[var(--text-muted)] opacity-55 transition-opacity duration-150 group-hover:opacity-100 sm:top-2 sm:left-2.5 sm:text-[11px]"
                    >
                      {index + 1}
                    </span>
                  )}

                  {/* Placed animated mark */}
                  {value !== null && (
                    <MarkIcon
                      player={value}
                      variant={isReplayMode ? 'static' : 'placed'}
                      isWinning={isWinningCell}
                      isVanishing={isVanishing}
                      className={`h-[72%] w-[72%] transition-opacity duration-200 ${
                        winResult && !isWinningCell
                          ? 'opacity-30'
                          : isDraw
                            ? 'opacity-65'
                            : 'opacity-100'
                      }`}
                    />
                  )}

                  {/* Next-to-vanish indicator inside Infinite 3-Mark tile */}
                  {isVanishing && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1 text-[9px] font-semibold tracking-wide text-[var(--text-secondary)] sm:text-[10px]"
                    >
                      next out
                    </span>
                  )}

                  {/* Desktop-pointer translucent hover preview */}
                  {canPreview && (
                    <MarkIcon
                      player={currentPlayer}
                      variant="ghost"
                      className="pointer-events-none hidden h-[72%] w-[72%] opacity-0 transition-opacity duration-150 group-hover:opacity-28 [@media(hover:hover)]:block"
                    />
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {/* Animated SVG strike-through beam directly across the winning trio */}
        {winResult && strikeCoords && (
          <svg
            viewBox="0 0 300 300"
            preserveAspectRatio="none"
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full ${
              winResult.winner === 'X' ? 'neon-strike-x' : 'neon-strike-o'
            }`}
          >
            <line
              x1={strikeCoords.x1}
              y1={strikeCoords.y1}
              x2={strikeCoords.x2}
              y2={strikeCoords.y2}
              stroke={winResult.winner === 'X' ? 'var(--strike-x)' : 'var(--strike-o)'}
              strokeWidth={11}
              strokeLinecap="round"
              pathLength={100}
              className={isReplayMode ? '' : 'strike-line-draw'}
            />
          </svg>
        )}
      </div>
    </div>
  );
}
