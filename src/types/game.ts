export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type Board = CellValue[];
export type GameMode = 'cpu' | 'pvp';
export type Difficulty = 'easy' | 'medium' | 'unbeatable';
export type RuleVariant = 'classic' | 'infinite';
export type ThemeMode = 'midnight' | 'paper' | 'neon';
export type StarterOption = 'X' | 'O' | 'alternate';
export type ShotClockOption = 0 | 5 | 10 | 15;
export type ScreenId = 'splash' | 'menu' | 'modeSelect' | 'playing';

export type WinningLine = [number, number, number];

export interface WinResult {
  winner: Player;
  line: WinningLine;
}

export interface MoveEntry {
  index: number;
  player: Player;
  removedIndex?: number;
}

export interface MatchScoreState {
  xWins: number;
  oWins: number;
  draws: number;
}

export interface StatsBucket {
  xWins: number;
  oWins: number;
  draws: number;
  currentStreak: number;
  currentStreakPlayer: Player | null;
  bestStreak: number;
}

export type StatsBucketKey = 'easy' | 'medium' | 'unbeatable' | 'pvp';

export interface PersistentStats {
  total: StatsBucket;
  byBucket: Record<StatsBucketKey, StatsBucket>;
}

export interface MatchRecord {
  id: string;
  timestamp: number;
  mode: GameMode;
  difficulty?: Difficulty;
  variant: RuleVariant;
  starter: Player;
  winner: Player | 'draw';
  moveCount: number;
  moves: MoveEntry[];
  playerXName: string;
  playerOName: string;
}

export interface PreferencesState {
  theme: ThemeMode;
  soundEnabled: boolean;
  mode: GameMode;
  difficulty: Difficulty;
  variant: RuleVariant;
  starterOption: StarterOption;
  shotClock: ShotClockOption;
  playerXName: string;
  playerOName: string;
}

export const WINNING_LINES: WinningLine[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const EMPTY_BOARD: Board = Array(9).fill(null);

export const INITIAL_MATCH_SCORES: MatchScoreState = {
  xWins: 0,
  oWins: 0,
  draws: 0,
};

export function createEmptyBucket(): StatsBucket {
  return {
    xWins: 0,
    oWins: 0,
    draws: 0,
    currentStreak: 0,
    currentStreakPlayer: null,
    bestStreak: 0,
  };
}

export function createInitialStats(): PersistentStats {
  return {
    total: createEmptyBucket(),
    byBucket: {
      easy: createEmptyBucket(),
      medium: createEmptyBucket(),
      unbeatable: createEmptyBucket(),
      pvp: createEmptyBucket(),
    },
  };
}

export const INITIAL_PREFERENCES: PreferencesState = {
  theme: 'midnight',
  soundEnabled: true,
  mode: 'cpu',
  difficulty: 'medium',
  variant: 'classic',
  starterOption: 'alternate',
  shotClock: 0,
  playerXName: 'Player X',
  playerOName: 'Player O',
};

export const THEME_OPTIONS: { id: ThemeMode; label: string; xSwatch: string; oSwatch: string; bgSwatch: string }[] = [
  { id: 'midnight', label: 'Midnight Slate', xSwatch: '#22d3ee', oSwatch: '#fb923c', bgSwatch: '#0e1218' },
  { id: 'paper', label: 'Paper Studio', xSwatch: '#1e40af', oSwatch: '#dc2626', bgSwatch: '#f3efe8' },
  { id: 'neon', label: 'Arcade Neon', xSwatch: '#00e5ff', oSwatch: '#ff2d95', bgSwatch: '#06070d' },
];

export const MAX_HISTORY_RECORDS = 20;
