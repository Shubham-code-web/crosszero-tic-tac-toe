import { Player } from '../types/game';

interface MarkIconProps {
  player: Player;
  variant?: 'placed' | 'ghost' | 'mini' | 'static';
  isWinning?: boolean;
  isVanishing?: boolean;
  className?: string;
}

export function MarkIcon({
  player,
  variant = 'placed',
  isWinning = false,
  isVanishing = false,
  className = '',
}: MarkIconProps) {
  const isGhost = variant === 'ghost';
  const isMini = variant === 'mini';
  const isPlaced = variant === 'placed';
  const showDepth = !isGhost && !isMini && !isVanishing;
  const strokeWidth = isMini ? 11.5 : 10.5;
  const strokeColor = player === 'X' ? 'var(--mark-x)' : 'var(--mark-o)';
  const glowClass = showDepth ? (player === 'X' ? 'neon-x' : 'neon-o') : '';
  const winClass = isWinning ? 'win-mark-pop' : '';
  const vanishClass = isVanishing ? 'vanish-pulse' : '';

  if (player === 'X') {
    return (
      <svg
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
        className={`${glowClass} ${winClass} ${vanishClass} ${className}`}
      >
        {/* Soft contact shadow beneath piece */}
        {showDepth && (
          <g transform="translate(0 3.5)">
            <line
              x1="24"
              y1="24"
              x2="76"
              y2="76"
              stroke="var(--mark-shadow)"
              strokeWidth={strokeWidth + 1.5}
              strokeLinecap="round"
              pathLength={100}
              className={isPlaced ? 'mark-draw' : ''}
            />
            <line
              x1="76"
              y1="24"
              x2="24"
              y2="76"
              stroke="var(--mark-shadow)"
              strokeWidth={strokeWidth + 1.5}
              strokeLinecap="round"
              pathLength={100}
              className={isPlaced ? 'mark-draw-delayed' : ''}
            />
          </g>
        )}

        {/* Primary mark strokes */}
        <line
          x1="24"
          y1="24"
          x2="76"
          y2="76"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength={100}
          className={isPlaced ? 'mark-draw' : ''}
        />
        <line
          x1="76"
          y1="24"
          x2="24"
          y2="76"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength={100}
          className={isPlaced ? 'mark-draw-delayed' : ''}
        />

        {/* Subtle overhead specular highlight stroke */}
        {showDepth && (
          <g transform="translate(-0.7 -1.1)">
            <line
              x1="26"
              y1="26"
              x2="74"
              y2="74"
              stroke="var(--mark-highlight)"
              strokeWidth={2.3}
              strokeLinecap="round"
              pathLength={100}
              className={isPlaced ? 'mark-draw' : ''}
            />
            <line
              x1="74"
              y1="26"
              x2="26"
              y2="74"
              stroke="var(--mark-highlight)"
              strokeWidth={2.3}
              strokeLinecap="round"
              pathLength={100}
              className={isPlaced ? 'mark-draw-delayed' : ''}
            />
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={`${glowClass} ${winClass} ${vanishClass} ${className}`}
    >
      {/* Soft contact shadow beneath piece */}
      {showDepth && (
        <circle
          cx="50"
          cy="53.5"
          r="28"
          stroke="var(--mark-shadow)"
          strokeWidth={strokeWidth + 1.5}
          strokeLinecap="round"
          pathLength={100}
          transform="rotate(-90 50 53.5)"
          className={isPlaced ? 'mark-draw' : ''}
        />
      )}

      {/* Primary ring stroke */}
      <circle
        cx="50"
        cy="50"
        r="28"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        pathLength={100}
        transform="rotate(-90 50 50)"
        className={isPlaced ? 'mark-draw' : ''}
      />

      {/* Subtle overhead specular highlight stroke */}
      {showDepth && (
        <circle
          cx="50"
          cy="48.8"
          r="28"
          stroke="var(--mark-highlight)"
          strokeWidth={2.2}
          strokeLinecap="round"
          pathLength={100}
          transform="rotate(-90 50 48.8)"
          className={isPlaced ? 'mark-draw' : ''}
        />
      )}
    </svg>
  );
}
