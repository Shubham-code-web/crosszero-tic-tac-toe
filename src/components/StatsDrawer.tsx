import { useState } from 'react';
import { Play, Trash2, X } from 'lucide-react';
import {
  MatchRecord,
  PersistentStats,
  StatsBucket,
  StatsBucketKey,
} from '../types/game';

interface StatsDrawerProps {
  open: boolean;
  onClose: () => void;
  stats: PersistentStats;
  history: MatchRecord[];
  onStartReplay: (record: MatchRecord) => void;
  onClearStats: () => void;
}

type FilterKey = 'all' | StatsBucketKey;

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'unbeatable', label: 'Unbeatable' },
  { key: 'pvp', label: '2P' },
];

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getBucketLabel(record: MatchRecord): string {
  if (record.mode === 'pvp') return '2 Players';
  if (record.difficulty === 'easy') return 'vs Easy';
  if (record.difficulty === 'medium') return 'vs Medium';
  return 'vs Unbeatable';
}

function getWinnerLabel(record: MatchRecord): string {
  if (record.winner === 'draw') return 'Draw';
  if (record.mode === 'cpu') {
    return record.winner === 'X' ? 'You won' : 'CPU won';
  }
  const name = record.winner === 'X' ? record.playerXName : record.playerOName;
  return `${name} won`;
}

export function StatsDrawer({
  open,
  onClose,
  stats,
  history,
  onStartReplay,
  onClearStats,
}: StatsDrawerProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  const bucket: StatsBucket = filter === 'all' ? stats.total : stats.byBucket[filter];
  const totalGames = bucket.xWins + bucket.oWins + bucket.draws;
  const xWinRate = totalGames > 0 ? Math.round((bucket.xWins / totalGames) * 100) : 0;

  const filteredHistory =
    filter === 'all'
      ? history
      : history.filter((record) =>
          filter === 'pvp'
            ? record.mode === 'pvp'
            : record.mode === 'cpu' && record.difficulty === filter
        );

  const handleConfirmClear = () => {
    onClearStats();
    setConfirmClear(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Statistics and Match History">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close Stats"
        onClick={() => {
          setConfirmClear(false);
          onClose();
        }}
        className="backdrop-enter fixed inset-0 cursor-default bg-[var(--overlay-bg)]"
      />

      {/* Panel */}
      <aside
        className="glass-drawer drawer-enter relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border-hairline)] text-[var(--text-primary)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <h2 className="font-display text-lg font-bold tracking-tight">Stats &amp; History</h2>
          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              onClose();
            }}
            aria-label="Close Stats"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="border-b border-[var(--border-hairline)] px-5 py-3">
          <div className="grid grid-cols-5 gap-1 rounded-xl bg-[var(--surface-muted)] p-1">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                aria-pressed={filter === tab.key}
                className={`rounded-lg py-1.5 text-[11px] font-semibold transition-all whitespace-nowrap ${
                  filter === tab.key
                    ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-4">
          {/* Metric grid */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--tile-flat)] p-3 text-center">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">X Wins</p>
              <p
                className="mt-1 font-display text-2xl font-bold leading-none tabular-nums"
                style={{ color: 'var(--mark-x)' }}
              >
                {bucket.xWins}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--tile-flat)] p-3 text-center">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">O Wins</p>
              <p
                className="mt-1 font-display text-2xl font-bold leading-none tabular-nums"
                style={{ color: 'var(--mark-o)' }}
              >
                {bucket.oWins}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--tile-flat)] p-3 text-center">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">Draws</p>
              <p className="mt-1 font-display text-2xl font-bold leading-none text-[var(--text-primary)] tabular-nums">
                {bucket.draws}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--tile-flat)] p-3 text-center">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">X Win Rate</p>
              <p className="mt-1 font-display text-xl font-bold leading-none text-[var(--text-primary)] tabular-nums">
                {xWinRate}%
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--tile-flat)] p-3 text-center">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">Streak</p>
              <p className="mt-1 font-display text-xl font-bold leading-none text-[var(--text-primary)] tabular-nums">
                {bucket.currentStreak}
                {bucket.currentStreak > 0 && bucket.currentStreakPlayer && (
                  <span
                    className="ml-1 font-mono text-xs"
                    style={{
                      color:
                        bucket.currentStreakPlayer === 'X'
                          ? 'var(--mark-x)'
                          : 'var(--mark-o)',
                    }}
                  >
                    {bucket.currentStreakPlayer}
                  </span>
                )}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--tile-flat)] p-3 text-center">
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">Best Streak</p>
              <p className="mt-1 font-display text-xl font-bold leading-none text-[var(--text-primary)] tabular-nums">
                {bucket.bestStreak}
              </p>
            </div>
          </div>

          {/* Breakdown overview when viewing All */}
          {filter === 'all' && (
            <div className="flex flex-col gap-2">
              <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                Breakdown by Mode
              </h3>
              <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--tile-flat)] text-xs">
                {([
                  { key: 'easy', label: 'Easy AI' },
                  { key: 'medium', label: 'Medium AI' },
                  { key: 'unbeatable', label: 'Unbeatable AI' },
                  { key: 'pvp', label: '2 Players' },
                ] as { key: StatsBucketKey; label: string }[]).map(({ key, label }) => {
                  const row = stats.byBucket[key];
                  return (
                    <div key={key} className="flex items-center justify-between px-3 py-2">
                      <span className="font-medium text-[var(--text-primary)]">{label}</span>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                        <span style={{ color: 'var(--mark-x)' }}>{row.xWins}W</span>
                        {' · '}
                        <span style={{ color: 'var(--mark-o)' }}>{row.oWins}L</span>
                        {' · '}
                        <span>{row.draws}D</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Match History (last 20) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                Recent Matches ({filteredHistory.length})
              </h3>
              <span className="text-[11px] text-[var(--text-muted)]">Last 20 saved</span>
            </div>

            {filteredHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--tile-flat)]/50 px-4 py-8 text-center text-xs text-[var(--text-muted)]">
                No completed games in this view yet. Finish a round to unlock Step Replay.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredHistory.map((record) => {
                  const winColor =
                    record.winner === 'X'
                      ? 'var(--mark-x)'
                      : record.winner === 'O'
                        ? 'var(--mark-o)'
                        : 'var(--text-secondary)';
                  return (
                    <div
                      key={record.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--tile-flat)] px-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                          <span style={{ color: winColor }}>{getWinnerLabel(record)}</span>
                          <span className="text-[var(--text-muted)]" aria-hidden="true">·</span>
                          <span className="truncate font-medium text-[var(--text-secondary)]">
                            {getBucketLabel(record)}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                          {record.variant === 'infinite' ? 'Infinite 3-Mark' : 'Classic 3×3'}
                          {' · '}
                          <span className="tabular-nums">{record.moveCount} moves</span>
                          {' · '}
                          {formatTime(record.timestamp)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onStartReplay(record)}
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)] whitespace-nowrap"
                      >
                        <Play className="h-3 w-3" />
                        <span>Step Replay</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer: Clear Stats with inline two-click confirmation */}
        <div className="border-t border-[var(--border-hairline)] px-5 py-3.5">
          {confirmClear ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Delete all stats &amp; history?
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-[var(--danger)] px-3 text-xs font-bold text-white transition-opacity hover:opacity-90"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] px-3 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={stats.total.xWins + stats.total.oWins + stats.total.draws === 0 && history.length === 0}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--danger)]/50 hover:text-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Stats</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
