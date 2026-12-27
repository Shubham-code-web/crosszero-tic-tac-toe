import {
  Difficulty,
  GameMode,
  INITIAL_MATCH_SCORES,
  INITIAL_PREFERENCES,
  MAX_HISTORY_RECORDS,
  MatchRecord,
  MatchScoreState,
  PersistentStats,
  Player,
  PreferencesState,
  RuleVariant,
  ShotClockOption,
  StarterOption,
  StatsBucket,
  ThemeMode,
  createEmptyBucket,
  createInitialStats,
} from '../types/game';

const PREFS_KEY = 'crosszero_prefs_v2';
const MATCH_KEY = 'crosszero_match_v2';
const STATS_KEY = 'crosszero_stats_v2';
const HISTORY_KEY = 'crosszero_history_v2';

const isNonNegInt = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0;

const isPlayer = (v: unknown): v is Player => v === 'X' || v === 'O';
const isDifficulty = (v: unknown): v is Difficulty =>
  v === 'easy' || v === 'medium' || v === 'unbeatable';
const isMode = (v: unknown): v is GameMode => v === 'cpu' || v === 'pvp';
const isVariant = (v: unknown): v is RuleVariant => v === 'classic' || v === 'infinite';
const isTheme = (v: unknown): v is ThemeMode =>
  v === 'midnight' || v === 'paper' || v === 'neon';
const isStarter = (v: unknown): v is StarterOption =>
  v === 'X' || v === 'O' || v === 'alternate';
const isShotClock = (v: unknown): v is ShotClockOption =>
  v === 0 || v === 5 || v === 10 || v === 15;

function parseBucket(raw: unknown): StatsBucket {
  if (!raw || typeof raw !== 'object') return createEmptyBucket();
  const obj = raw as Partial<StatsBucket>;
  return {
    xWins: isNonNegInt(obj.xWins) ? obj.xWins : 0,
    oWins: isNonNegInt(obj.oWins) ? obj.oWins : 0,
    draws: isNonNegInt(obj.draws) ? obj.draws : 0,
    currentStreak: isNonNegInt(obj.currentStreak) ? obj.currentStreak : 0,
    currentStreakPlayer: isPlayer(obj.currentStreakPlayer) ? obj.currentStreakPlayer : null,
    bestStreak: isNonNegInt(obj.bestStreak) ? obj.bestStreak : 0,
  };
}

export function loadPreferences(): PreferencesState {
  if (typeof window === 'undefined') return INITIAL_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return INITIAL_PREFERENCES;
    const p = JSON.parse(raw) as Partial<PreferencesState>;
    return {
      theme: isTheme(p.theme) ? p.theme : INITIAL_PREFERENCES.theme,
      soundEnabled:
        typeof p.soundEnabled === 'boolean' ? p.soundEnabled : INITIAL_PREFERENCES.soundEnabled,
      mode: isMode(p.mode) ? p.mode : INITIAL_PREFERENCES.mode,
      difficulty: isDifficulty(p.difficulty) ? p.difficulty : INITIAL_PREFERENCES.difficulty,
      variant: isVariant(p.variant) ? p.variant : INITIAL_PREFERENCES.variant,
      starterOption: isStarter(p.starterOption)
        ? p.starterOption
        : INITIAL_PREFERENCES.starterOption,
      shotClock: isShotClock(p.shotClock) ? p.shotClock : INITIAL_PREFERENCES.shotClock,
      playerXName:
        typeof p.playerXName === 'string' && p.playerXName.trim()
          ? p.playerXName.trim().slice(0, 18)
          : INITIAL_PREFERENCES.playerXName,
      playerOName:
        typeof p.playerOName === 'string' && p.playerOName.trim()
          ? p.playerOName.trim().slice(0, 18)
          : INITIAL_PREFERENCES.playerOName,
    };
  } catch {
    return INITIAL_PREFERENCES;
  }
}

export function savePreferences(prefs: PreferencesState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors in private browsing.
  }
}

export function loadMatchScores(): MatchScoreState {
  if (typeof window === 'undefined') return INITIAL_MATCH_SCORES;
  try {
    const raw = window.localStorage.getItem(MATCH_KEY);
    if (!raw) return INITIAL_MATCH_SCORES;
    const m = JSON.parse(raw) as Partial<MatchScoreState>;
    return {
      xWins: isNonNegInt(m.xWins) ? m.xWins : 0,
      oWins: isNonNegInt(m.oWins) ? m.oWins : 0,
      draws: isNonNegInt(m.draws) ? m.draws : 0,
    };
  } catch {
    return INITIAL_MATCH_SCORES;
  }
}

export function saveMatchScores(scores: MatchScoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MATCH_KEY, JSON.stringify(scores));
  } catch {
    // Ignore storage errors.
  }
}

export function loadStats(): PersistentStats {
  if (typeof window === 'undefined') return createInitialStats();
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return createInitialStats();
    const s = JSON.parse(raw) as Partial<PersistentStats>;
    const buckets = s.byBucket ?? ({} as Partial<PersistentStats['byBucket']>);
    return {
      total: parseBucket(s.total),
      byBucket: {
        easy: parseBucket(buckets.easy),
        medium: parseBucket(buckets.medium),
        unbeatable: parseBucket(buckets.unbeatable),
        pvp: parseBucket(buckets.pvp),
      },
    };
  } catch {
    return createInitialStats();
  }
}

export function saveStats(stats: PersistentStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors.
  }
}

export function loadHistory(): MatchRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is MatchRecord =>
          item &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          typeof item.timestamp === 'number' &&
          Array.isArray(item.moves) &&
          (item.winner === 'X' || item.winner === 'O' || item.winner === 'draw')
      )
      .slice(0, MAX_HISTORY_RECORDS);
  } catch {
    return [];
  }
}

export function saveHistory(history: MatchRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(history.slice(0, MAX_HISTORY_RECORDS))
    );
  } catch {
    // Ignore storage errors.
  }
}
