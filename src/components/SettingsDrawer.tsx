import { useState } from 'react';
import { Download, X } from 'lucide-react';
import {
  Difficulty,
  GameMode,
  PreferencesState,
  RuleVariant,
  ShotClockOption,
  StarterOption,
  THEME_OPTIONS,
  ThemeMode,
} from '../types/game';
import { downloadPngIcon512, downloadSvgIcon } from '../utils/iconExport';
import { LogoMark } from './LogoMark';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  preferences: PreferencesState;
  onChangeMode: (mode: GameMode) => void;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onChangeVariant: (variant: RuleVariant) => void;
  onChangeStarter: (starter: StarterOption) => void;
  onChangeShotClock: (seconds: ShotClockOption) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangePlayerName: (player: 'X' | 'O', name: string) => void;
}

const SHOT_CLOCKS: { value: ShotClockOption; label: string }[] = [
  { value: 0, label: 'Off' },
  { value: 5, label: '5s' },
  { value: 10, label: '10s' },
  { value: 15, label: '15s' },
];

export function SettingsDrawer({
  open,
  onClose,
  preferences,
  onChangeMode,
  onChangeDifficulty,
  onChangeVariant,
  onChangeStarter,
  onChangeShotClock,
  onChangeTheme,
  onChangePlayerName,
}: SettingsDrawerProps) {
  const [exporting, setExporting] = useState(false);

  if (!open) return null;

  const handleExportPng = async () => {
    setExporting(true);
    await downloadPngIcon512();
    setExporting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Game Settings">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close Settings"
        onClick={onClose}
        className="backdrop-enter fixed inset-0 cursor-default bg-[var(--overlay-bg)]"
      />

      {/* Drawer Panel */}
      <aside
        className="glass-drawer drawer-enter relative z-10 flex h-full w-full max-w-sm flex-col border-l border-[var(--border-hairline)] text-[var(--text-primary)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <h2 className="font-display text-lg font-bold tracking-tight">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
          {/* Opponent Mode */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Opponent</span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface-muted)] p-1">
              {([
                { value: 'cpu', label: 'vs Computer' },
                { value: 'pvp', label: '2 Players' },
              ] as { value: GameMode; label: string }[]).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChangeMode(item.value)}
                  aria-pressed={preferences.mode === item.value}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    preferences.mode === item.value
                      ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty (vs CPU) OR Editable Player Names (2P) */}
          {preferences.mode === 'cpu' ? (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">AI Difficulty</span>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--surface-muted)] p-1">
                {([
                  { value: 'easy', label: 'Easy' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'unbeatable', label: 'Unbeatable' },
                ] as { value: Difficulty; label: string }[]).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => onChangeDifficulty(item.value)}
                    aria-pressed={preferences.difficulty === item.value}
                    className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                      preferences.difficulty === item.value
                        ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                {preferences.difficulty === 'easy' && 'Picks a random open tile each turn.'}
                {preferences.difficulty === 'medium' &&
                  'Takes immediate wins, blocks threats, and favors center or corners.'}
                {preferences.difficulty === 'unbeatable' &&
                  'Depth-weighted Minimax search with alpha-beta pruning.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Player Names</span>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium" style={{ color: 'var(--mark-x)' }}>
                    X Player
                  </span>
                  <input
                    type="text"
                    maxLength={18}
                    value={preferences.playerXName}
                    onChange={(e) => onChangePlayerName('X', e.target.value)}
                    placeholder="Player X"
                    className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] px-2.5 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium" style={{ color: 'var(--mark-o)' }}>
                    O Player
                  </span>
                  <input
                    type="text"
                    maxLength={18}
                    value={preferences.playerOName}
                    onChange={(e) => onChangePlayerName('O', e.target.value)}
                    placeholder="Player O"
                    className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] px-2.5 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Rule Variant */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Rule Variant</span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface-muted)] p-1">
              {([
                { value: 'classic', label: 'Classic 3×3' },
                { value: 'infinite', label: 'Infinite 3-Mark' },
              ] as { value: RuleVariant; label: string }[]).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChangeVariant(item.value)}
                  aria-pressed={preferences.variant === item.value}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    preferences.variant === item.value
                      ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              {preferences.variant === 'classic'
                ? 'Standard 9-tile game. Draws occur when all tiles fill with no winner.'
                : 'Each player keeps at most 3 marks. Placing a 4th removes their oldest mark—no draws possible.'}
            </p>
          </div>

          {/* Starting Mark */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Starting Mark</span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--surface-muted)] p-1">
              {([
                { value: 'X', label: 'Always X' },
                { value: 'O', label: 'Always O' },
                { value: 'alternate', label: 'Alternate' },
              ] as { value: StarterOption; label: string }[]).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChangeStarter(item.value)}
                  aria-pressed={preferences.starterOption === item.value}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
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

          {/* Turn Shot Clock */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Turn Shot Clock</span>
            <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-[var(--surface-muted)] p-1">
              {SHOT_CLOCKS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChangeShotClock(item.value)}
                  aria-pressed={preferences.shotClock === item.value}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    preferences.shotClock === item.value
                      ? 'bg-[var(--surface-bg)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              Places a random valid mark when time expires. Warns softly in the final 2 seconds.
            </p>
          </div>

          {/* Visual Theme */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Visual Theme</span>
            <div className="flex flex-col gap-1.5">
              {THEME_OPTIONS.map((option) => {
                const active = preferences.theme === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onChangeTheme(option.id)}
                    aria-pressed={active}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--mark-x)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--tile-flat)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{option.label}</span>
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                      <span
                        className="h-3 w-3 rounded-full border border-white/20"
                        style={{ backgroundColor: option.bgSwatch }}
                      />
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: option.xSwatch }}
                      />
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: option.oSwatch }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand Icon Export */}
          <div className="flex flex-col gap-2.5 border-t border-[var(--border-hairline)] pt-4">
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-9 w-9 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)]">CrossZero App Icon</p>
                <p className="text-[11px] text-[var(--text-muted)]">Export as favicon or 512×512 PNG</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportPng}
                disabled={exporting}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--tile-flat-hover)] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{exporting ? 'Exporting...' : '512×512 PNG'}</span>
              </button>
              <button
                type="button"
                onClick={downloadSvgIcon}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--tile-flat)] text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--tile-flat-hover)]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>SVG Favicon</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
