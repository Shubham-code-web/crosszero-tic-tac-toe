import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Home,
  Layers,
  Palette,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { APP_NAME } from '../constants/brand';
import {
  Difficulty,
  GameMode,
  RuleVariant,
  THEME_OPTIONS,
  ThemeMode,
} from '../types/game';
import { LogoMark } from './LogoMark';

interface TopBarProps {
  mode: GameMode;
  difficulty: Difficulty;
  variant: RuleVariant;
  theme: ThemeMode;
  soundEnabled: boolean;
  onGoMenu: () => void;
  onGoModeSelect: () => void;
  onSelectTheme: (theme: ThemeMode) => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenStats: () => void;
}

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  unbeatable: 'Unbeatable',
};

export function TopBar({
  mode,
  difficulty,
  variant,
  theme,
  soundEnabled,
  onGoMenu,
  onGoModeSelect,
  onSelectTheme,
  onToggleSound,
  onOpenSettings,
  onOpenStats,
}: TopBarProps) {
  const [themeOpen, setThemeOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!themeOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setThemeOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [themeOpen]);

  const modeSummary =
    mode === 'cpu'
      ? `vs CPU · ${DIFFICULTY_LABEL[difficulty]}`
      : '2 Players';
  const variantSummary = variant === 'infinite' ? ' · Infinite' : '';

  return (
    <header className="glass-bar w-full shrink-0">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        {/* Left: Menu button + Logo/Brand + Change Mode badge */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onGoMenu}
            aria-label="Return to Main Menu"
            title="Main Menu"
            className="sheen-top inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.97] whitespace-nowrap shrink-0"
          >
            <Home className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <button
            type="button"
            onClick={onGoMenu}
            title={APP_NAME}
            className="hidden items-center gap-2 shrink-0 md:flex"
          >
            <LogoMark className="h-7 w-7 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
              {APP_NAME}
            </span>
          </button>

          <button
            type="button"
            onClick={onGoModeSelect}
            title="Change game mode or rules"
            className="sheen-top inline-flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.97] whitespace-nowrap"
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden truncate sm:inline">
              {modeSummary}
              {variantSummary}
            </span>
            <span className="sm:hidden">Mode</span>
          </button>
        </div>

        {/* Right utility controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            title="Settings"
            className="sheen-top inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.97] whitespace-nowrap"
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline">Settings</span>
          </button>

          <button
            type="button"
            onClick={onOpenStats}
            aria-label="Open Stats and Match History"
            title="Stats & History"
            className="sheen-top inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.97] whitespace-nowrap"
          >
            <BarChart3 className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline">Stats</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound (M)' : 'Unmute sound (M)'}
            title={soundEnabled ? 'Mute (M)' : 'Unmute (M)'}
            className="sheen-top inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] text-[var(--text-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.97]"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {/* Theme Switcher Popover */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setThemeOpen((prev) => !prev)}
              aria-label="Switch visual theme"
              aria-expanded={themeOpen}
              aria-haspopup="menu"
              title="Theme"
              className="sheen-top inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-bg)] text-[var(--text-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-[0.97]"
            >
              <Palette className="h-4 w-4" />
            </button>

            {themeOpen && (
              <div
                role="menu"
                aria-label="Select theme"
                className="glass-panel status-enter absolute right-0 top-11 z-40 w-48 rounded-xl border border-[var(--border-strong)] p-1.5"
              >
                {THEME_OPTIONS.map((option) => {
                  const selected = theme === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        onSelectTheme(option.id);
                        setThemeOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-[var(--surface-muted)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]/60 hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="whitespace-nowrap">{option.label}</span>
                      <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/20"
                          style={{ backgroundColor: option.bgSwatch }}
                        />
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: option.xSwatch }}
                        />
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: option.oSwatch }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
