import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { GameBoard } from './components/GameBoard';
import { GameControls } from './components/GameControls';
import { MainMenu } from './components/MainMenu';
import { MarkIcon } from './components/MarkIcon';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { ReplayBar } from './components/ReplayBar';
import { Scoreboard } from './components/Scoreboard';
import { SettingsDrawer } from './components/SettingsDrawer';
import { ShotClockBar } from './components/ShotClockBar';
import { SplashScreen } from './components/SplashScreen';
import { StatsDrawer } from './components/StatsDrawer';
import { TopBar } from './components/TopBar';
import {
  Difficulty,
  GameMode,
  INITIAL_MATCH_SCORES,
  MAX_HISTORY_RECORDS,
  MatchRecord,
  MatchScoreState,
  MoveEntry,
  PersistentStats,
  Player,
  PreferencesState,
  RuleVariant,
  ScreenId,
  ShotClockOption,
  StarterOption,
  StatsBucket,
  StatsBucketKey,
  ThemeMode,
  createInitialStats,
} from './types/game';
import {
  buildMoveEntry,
  getComputerMove,
  getOpponent,
  getRandomMove,
  reconstructGameState,
} from './utils/gameLogic';
import {
  playDrawCadence,
  playMarkSound,
  playTimerTick,
  playUiClick,
  playWinChord,
  unlockAudio,
} from './utils/sound';
import {
  loadHistory,
  loadMatchScores,
  loadPreferences,
  loadStats,
  saveHistory,
  saveMatchScores,
  savePreferences,
  saveStats,
} from './utils/storage';

const HUMAN_PLAYER: Player = 'X';
const CPU_PLAYER: Player = 'O';

function getBucketKey(mode: GameMode, difficulty: Difficulty): StatsBucketKey {
  return mode === 'pvp' ? 'pvp' : difficulty;
}

function updateBucket(bucket: StatsBucket, outcome: Player | 'draw'): StatsBucket {
  if (outcome === 'draw') {
    return {
      ...bucket,
      draws: bucket.draws + 1,
      currentStreak: 0,
      currentStreakPlayer: null,
    };
  }
  const samePlayer = bucket.currentStreakPlayer === outcome;
  const nextStreak = samePlayer ? bucket.currentStreak + 1 : 1;
  return {
    xWins: outcome === 'X' ? bucket.xWins + 1 : bucket.xWins,
    oWins: outcome === 'O' ? bucket.oWins + 1 : bucket.oWins,
    draws: bucket.draws,
    currentStreak: nextStreak,
    currentStreakPlayer: outcome,
    bestStreak: Math.max(bucket.bestStreak, nextStreak),
  };
}

function resolveInitialStarter(option: StarterOption): Player {
  return option === 'O' ? 'O' : 'X';
}

function resolveNextStarter(option: StarterOption, currentStarter: Player): Player {
  if (option === 'X') return 'X';
  if (option === 'O') return 'O';
  return getOpponent(currentStarter);
}

function getUndoStepCount(
  moves: MoveEntry[],
  mode: GameMode,
  isAiThinking: boolean,
  roundEnded: boolean,
  isReplaying: boolean
): number {
  if (isReplaying || isAiThinking || roundEnded || moves.length === 0) return 0;
  if (mode === 'pvp') return 1;
  return moves.length >= 2 ? 2 : 0;
}

export default function App() {
  const initialPrefsRef = useRef<PreferencesState | null>(null);
  if (initialPrefsRef.current === null) {
    initialPrefsRef.current = loadPreferences();
  }

  const [screen, setScreen] = useState<ScreenId>('splash');
  const [preferences, setPreferences] = useState<PreferencesState>(initialPrefsRef.current);
  const [matchScores, setMatchScores] = useState<MatchScoreState>(() => loadMatchScores());
  const [stats, setStats] = useState<PersistentStats>(() => loadStats());
  const [history, setHistory] = useState<MatchRecord[]>(() => loadHistory());

  const [roundStarter, setRoundStarter] = useState<Player>(() =>
    resolveInitialStarter(initialPrefsRef.current!.starterOption)
  );
  const [moves, setMoves] = useState<MoveEntry[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Player>(() =>
    resolveInitialStarter(initialPrefsRef.current!.starterOption)
  );
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Drawers & inline confirmation
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Confetti burst state
  const [confettiKey, setConfettiKey] = useState<string | null>(null);
  const [confettiWinner, setConfettiWinner] = useState<Player | null>(null);

  // Shot clock state
  const [remainingMs, setRemainingMs] = useState<number>(
    () => initialPrefsRef.current!.shotClock * 1000
  );
  const lastWarningSecondRef = useRef<number | null>(null);

  // Step Replay state
  const [replayRecord, setReplayRecord] = useState<MatchRecord | null>(null);
  const [replayStep, setReplayStep] = useState<number>(0);
  const [replayPlaying, setReplayPlaying] = useState<boolean>(false);

  const aiTimerRef = useRef<number | null>(null);
  const chimeTimerRef = useRef<number | null>(null);

  // Live refs for timers & callbacks
  const movesRef = useRef(moves);
  const prefsRef = useRef(preferences);
  const starterRef = useRef(roundStarter);
  movesRef.current = moves;
  prefsRef.current = preferences;
  starterRef.current = roundStarter;

  // Derived active board state (handles both Classic 3x3 & Infinite 3-Mark)
  const liveDerived = useMemo(
    () => reconstructGameState(moves, preferences.variant, currentPlayer),
    [moves, preferences.variant, currentPlayer]
  );

  // Derived replay board state when stepping through a saved game
  const replayDerived = useMemo(() => {
    if (!replayRecord) return null;
    const sliced = replayRecord.moves.slice(0, replayStep);
    const active: Player =
      sliced.length === 0
        ? replayRecord.starter
        : getOpponent(sliced[sliced.length - 1].player);
    return {
      ...reconstructGameState(sliced, replayRecord.variant, active),
      activePlayer: active,
    };
  }, [replayRecord, replayStep]);

  const isReplaying = replayRecord !== null;
  const roundEnded = liveDerived.winResult !== null || liveDerived.isDraw;
  const drawerOpen = settingsOpen || statsOpen;
  const isPlayingScreen = screen === 'playing';

  const clearTimers = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (chimeTimerRef.current !== null) {
      window.clearTimeout(chimeTimerRef.current);
      chimeTimerRef.current = null;
    }
    setIsAiThinking(false);
  }, []);

  // Sync theme attribute and dark mode class
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', preferences.theme);
    root.classList.toggle('dark', preferences.theme !== 'paper');
  }, [preferences.theme]);

  // Persist to localStorage
  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    saveMatchScores(matchScores);
  }, [matchScores]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
      if (chimeTimerRef.current !== null) window.clearTimeout(chimeTimerRef.current);
    };
  }, []);

  // Safe AudioContext unlock on first user interaction
  useEffect(() => {
    const handleFirstGesture = () => {
      unlockAudio();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true, passive: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const resetShotClock = useCallback((seconds: ShotClockOption) => {
    setRemainingMs(seconds * 1000);
    lastWarningSecondRef.current = null;
  }, []);

  const startFreshRound = useCallback(
    (starter: Player, clockSeconds?: ShotClockOption) => {
      clearTimers();
      setMoves([]);
      setCurrentPlayer(starter);
      setRoundStarter(starter);
      setConfirmingReset(false);
      setConfettiKey(null);
      setConfettiWinner(null);
      resetShotClock(clockSeconds ?? prefsRef.current.shotClock);
    },
    [clearTimers, resetShotClock]
  );

  const commitMove = useCallback(
    (index: number, player: Player) => {
      const prefs = prefsRef.current;
      const currentMoves = movesRef.current;
      const currentState = reconstructGameState(currentMoves, prefs.variant, player);

      if (currentState.winResult || currentState.isDraw) return;
      if (currentState.board[index] !== null) return;

      const entry = buildMoveEntry(
        index,
        player,
        prefs.variant,
        currentState.xQueue,
        currentState.oQueue
      );
      const nextMoves = [...currentMoves, entry];
      const nextPlayer = getOpponent(player);
      const nextState = reconstructGameState(nextMoves, prefs.variant, nextPlayer);

      setMoves(nextMoves);
      setConfirmingReset(false);

      if (prefs.soundEnabled) {
        playMarkSound(player);
      }

      if (nextState.winResult || nextState.isDraw) {
        const outcome: Player | 'draw' = nextState.winResult
          ? nextState.winResult.winner
          : 'draw';
        const bucketKey = getBucketKey(prefs.mode, prefs.difficulty);

        setMatchScores((prev) => ({
          xWins: outcome === 'X' ? prev.xWins + 1 : prev.xWins,
          oWins: outcome === 'O' ? prev.oWins + 1 : prev.oWins,
          draws: outcome === 'draw' ? prev.draws + 1 : prev.draws,
        }));

        setStats((prev) => ({
          total: updateBucket(prev.total, outcome),
          byBucket: {
            ...prev.byBucket,
            [bucketKey]: updateBucket(prev.byBucket[bucketKey], outcome),
          },
        }));

        const record: MatchRecord = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: Date.now(),
          mode: prefs.mode,
          difficulty: prefs.mode === 'cpu' ? prefs.difficulty : undefined,
          variant: prefs.variant,
          starter: starterRef.current,
          winner: outcome,
          moveCount: nextMoves.length,
          moves: nextMoves,
          playerXName: prefs.playerXName || 'Player X',
          playerOName: prefs.playerOName || 'Player O',
        };

        setHistory((prev) => [record, ...prev].slice(0, MAX_HISTORY_RECORDS));

        if (outcome !== 'draw') {
          setConfettiWinner(outcome);
          setConfettiKey(record.id);
          if (prefs.soundEnabled) {
            chimeTimerRef.current = window.setTimeout(() => {
              chimeTimerRef.current = null;
              playWinChord();
            }, 95);
          }
        } else if (prefs.soundEnabled) {
          chimeTimerRef.current = window.setTimeout(() => {
            chimeTimerRef.current = null;
            playDrawCadence();
          }, 95);
        }
        return;
      }

      setCurrentPlayer(nextPlayer);
      resetShotClock(prefs.shotClock);
    },
    [resetShotClock]
  );

  // Computer thinking delay (350ms–500ms) with strict click lock
  useEffect(() => {
    if (
      !isPlayingScreen ||
      isReplaying ||
      drawerOpen ||
      preferences.mode !== 'cpu' ||
      roundEnded ||
      currentPlayer !== CPU_PLAYER
    ) {
      return;
    }

    setIsAiThinking(true);
    const delay = 360 + Math.floor(Math.random() * 130);

    const timerId = window.setTimeout(() => {
      aiTimerRef.current = null;
      const prefs = prefsRef.current;
      const state = reconstructGameState(movesRef.current, prefs.variant, CPU_PLAYER);
      if (state.winResult || state.isDraw) {
        setIsAiThinking(false);
        return;
      }
      const moveIndex = getComputerMove(
        state.board,
        CPU_PLAYER,
        prefs.difficulty,
        prefs.variant,
        state.xQueue,
        state.oQueue
      );
      setIsAiThinking(false);
      if (moveIndex >= 0 && moveIndex < 9) {
        commitMove(moveIndex, CPU_PLAYER);
      }
    }, delay);

    aiTimerRef.current = timerId;
    return () => {
      window.clearTimeout(timerId);
      if (aiTimerRef.current === timerId) {
        aiTimerRef.current = null;
      }
      setIsAiThinking(false);
    };
  }, [isPlayingScreen, isReplaying, drawerOpen, preferences.mode, roundEnded, currentPlayer, commitMove]);

  // Turn Shot Clock countdown (pauses outside playing, on drawers, replay, round end, or AI turn)
  const clockPaused = !isPlayingScreen || drawerOpen || isReplaying || roundEnded || isAiThinking;
  useEffect(() => {
    if (preferences.shotClock <= 0 || clockPaused) {
      return;
    }
    if (preferences.mode === 'cpu' && currentPlayer === CPU_PLAYER) {
      return;
    }
    if (remainingMs <= 0) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setRemainingMs((prev) => {
        const next = Math.max(0, prev - 100);
        const secondsLeft = Math.ceil(next / 1000);

        if (
          (secondsLeft === 2 || secondsLeft === 1) &&
          next > 0 &&
          lastWarningSecondRef.current !== secondsLeft
        ) {
          lastWarningSecondRef.current = secondsLeft;
          if (prefsRef.current.soundEnabled) {
            playTimerTick(secondsLeft === 1);
          }
        }

        return next;
      });
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [preferences.shotClock, preferences.mode, clockPaused, currentPlayer, remainingMs > 0]);

  // Automatically place a random valid move when the shot clock reaches 0
  useEffect(() => {
    if (preferences.shotClock <= 0 || clockPaused || remainingMs > 0) {
      return;
    }
    if (preferences.mode === 'cpu' && currentPlayer === CPU_PLAYER) {
      return;
    }
    const prefs = prefsRef.current;
    const state = reconstructGameState(movesRef.current, prefs.variant, currentPlayer);
    if (!state.winResult && !state.isDraw) {
      const randomIdx = getRandomMove(state.board);
      if (randomIdx >= 0) {
        commitMove(randomIdx, currentPlayer);
      }
    }
  }, [preferences.shotClock, preferences.mode, clockPaused, remainingMs, currentPlayer, commitMove]);

  // Auto-play interval for Step Replay
  useEffect(() => {
    if (!replayRecord || !replayPlaying) return;
    if (replayStep >= replayRecord.moves.length) {
      setReplayPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setReplayStep((prev) => {
        const next = prev + 1;
        if (next >= replayRecord.moves.length) {
          setReplayPlaying(false);
        }
        return next;
      });
    }, 750);
    return () => window.clearTimeout(timer);
  }, [replayRecord, replayPlaying, replayStep]);

  const handleCellClick = useCallback(
    (index: number) => {
      if (isReplaying || drawerOpen || roundEnded || isAiThinking) return;
      if (preferences.mode === 'cpu' && currentPlayer !== HUMAN_PLAYER) return;
      commitMove(index, currentPlayer);
    },
    [isReplaying, drawerOpen, roundEnded, isAiThinking, preferences.mode, currentPlayer, commitMove]
  );

  const handleNextRound = useCallback(() => {
    if (isReplaying) {
      setReplayRecord(null);
      setReplayPlaying(false);
      setReplayStep(0);
    }
    const nextStarter = resolveNextStarter(preferences.starterOption, roundStarter);
    startFreshRound(nextStarter);
    if (prefsRef.current.soundEnabled) playUiClick();
  }, [isReplaying, preferences.starterOption, roundStarter, startFreshRound]);

  const handleUndo = useCallback(() => {
    const steps = getUndoStepCount(
      moves,
      preferences.mode,
      isAiThinking,
      roundEnded,
      isReplaying
    );
    if (steps === 0) return;
    clearTimers();
    const nextMoves = moves.slice(0, moves.length - steps);
    const nextPlayer: Player =
      nextMoves.length === 0
        ? roundStarter
        : getOpponent(nextMoves[nextMoves.length - 1].player);
    setMoves(nextMoves);
    setCurrentPlayer(nextPlayer);
    resetShotClock(preferences.shotClock);
    if (prefsRef.current.soundEnabled) playUiClick();
  }, [
    moves,
    preferences.mode,
    preferences.shotClock,
    isAiThinking,
    roundEnded,
    isReplaying,
    clearTimers,
    roundStarter,
    resetShotClock,
  ]);

  const handleConfirmResetMatch = useCallback(() => {
    setMatchScores(INITIAL_MATCH_SCORES);
    startFreshRound(resolveInitialStarter(preferences.starterOption));
    if (prefsRef.current.soundEnabled) playUiClick();
  }, [preferences.starterOption, startFreshRound]);

  const handleToggleSound = useCallback(() => {
    setPreferences((prev) => {
      const next = !prev.soundEnabled;
      if (next) playUiClick();
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const handleSelectTheme = useCallback((theme: ThemeMode) => {
    setPreferences((prev) => ({ ...prev, theme }));
    if (prefsRef.current.soundEnabled) playUiClick();
  }, []);

  const handleChangeMode = useCallback(
    (mode: GameMode) => {
      if (mode === preferences.mode) return;
      setPreferences((prev) => ({ ...prev, mode }));
      setReplayRecord(null);
      setReplayPlaying(false);
      startFreshRound(resolveInitialStarter(preferences.starterOption));
      if (prefsRef.current.soundEnabled) playUiClick();
    },
    [preferences.mode, preferences.starterOption, startFreshRound]
  );

  const handleChangeDifficulty = useCallback((difficulty: Difficulty) => {
    setPreferences((prev) => ({ ...prev, difficulty }));
    if (prefsRef.current.soundEnabled) playUiClick();
  }, []);

  const handleChangeVariant = useCallback(
    (variant: RuleVariant) => {
      if (variant === preferences.variant) return;
      setPreferences((prev) => ({ ...prev, variant }));
      setReplayRecord(null);
      setReplayPlaying(false);
      startFreshRound(resolveInitialStarter(preferences.starterOption));
      if (prefsRef.current.soundEnabled) playUiClick();
    },
    [preferences.variant, preferences.starterOption, startFreshRound]
  );

  const handleChangeStarter = useCallback(
    (starterOption: StarterOption) => {
      setPreferences((prev) => ({ ...prev, starterOption }));
      const nextStarter = resolveInitialStarter(starterOption);
      startFreshRound(nextStarter);
      if (prefsRef.current.soundEnabled) playUiClick();
    },
    [startFreshRound]
  );

  const handleChangeShotClock = useCallback(
    (shotClock: ShotClockOption) => {
      setPreferences((prev) => ({ ...prev, shotClock }));
      resetShotClock(shotClock);
      if (prefsRef.current.soundEnabled) playUiClick();
    },
    [resetShotClock]
  );

  const handleChangePlayerName = useCallback((player: 'X' | 'O', name: string) => {
    const clean = name.slice(0, 18);
    setPreferences((prev) =>
      player === 'X' ? { ...prev, playerXName: clean } : { ...prev, playerOName: clean }
    );
  }, []);

  const handleSplashComplete = useCallback(() => {
    setScreen((prev) => (prev === 'splash' ? 'menu' : prev));
  }, []);

  const handleGoMenu = useCallback(() => {
    clearTimers();
    setReplayRecord(null);
    setReplayPlaying(false);
    setConfirmingReset(false);
    setScreen('menu');
    if (prefsRef.current.soundEnabled) playUiClick();
  }, [clearTimers]);

  const handleGoModeSelect = useCallback(() => {
    clearTimers();
    setReplayRecord(null);
    setReplayPlaying(false);
    setConfirmingReset(false);
    setScreen('modeSelect');
    if (prefsRef.current.soundEnabled) playUiClick();
  }, [clearTimers]);

  const handleQuickPlay = useCallback(() => {
    setReplayRecord(null);
    setReplayPlaying(false);
    startFreshRound(resolveInitialStarter(prefsRef.current.starterOption));
    setScreen('playing');
    if (prefsRef.current.soundEnabled) playUiClick();
  }, [startFreshRound]);

  const handleStartMatch = useCallback(() => {
    setReplayRecord(null);
    setReplayPlaying(false);
    startFreshRound(resolveInitialStarter(prefsRef.current.starterOption));
    setScreen('playing');
    if (prefsRef.current.soundEnabled) playUiClick();
  }, [startFreshRound]);

  const handleStartReplay = useCallback(
    (record: MatchRecord) => {
      clearTimers();
      setStatsOpen(false);
      setSettingsOpen(false);
      setReplayRecord(record);
      setReplayStep(0);
      setReplayPlaying(false);
      setConfettiKey(null);
      setScreen('playing');
      if (prefsRef.current.soundEnabled) playUiClick();
    },
    [clearTimers]
  );

  const handleToggleReplayPlay = useCallback(() => {
    if (!replayRecord) return;
    if (replayStep >= replayRecord.moves.length) {
      setReplayStep(0);
      setReplayPlaying(true);
    } else {
      setReplayPlaying((prev) => !prev);
    }
    if (prefsRef.current.soundEnabled) playUiClick();
  }, [replayRecord, replayStep]);

  const handleClearStats = useCallback(() => {
    setStats(createInitialStats());
    setHistory([]);
    setReplayRecord(null);
    setReplayPlaying(false);
    if (prefsRef.current.soundEnabled) playUiClick();
  }, []);

  // Global keyboard shortcuts: 1-9, U, R, M, Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (screen === 'splash') return;

      if (e.key === 'Escape') {
        if (settingsOpen) {
          setSettingsOpen(false);
        } else if (statsOpen) {
          setStatsOpen(false);
        } else if (confirmingReset) {
          setConfirmingReset(false);
        } else if (isReplaying) {
          setReplayRecord(null);
          setReplayPlaying(false);
        } else if (screen === 'modeSelect') {
          setScreen('menu');
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 'm') {
        e.preventDefault();
        handleToggleSound();
        return;
      }
      if (drawerOpen || screen !== 'playing') return;

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleCellClick(parseInt(e.key, 10) - 1);
      } else if (lower === 'u') {
        e.preventDefault();
        handleUndo();
      } else if (lower === 'r') {
        e.preventDefault();
        handleNextRound();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    settingsOpen,
    statsOpen,
    confirmingReset,
    isReplaying,
    drawerOpen,
    handleToggleSound,
    handleCellClick,
    handleUndo,
    handleNextRound,
  ]);

  const canUndo =
    getUndoStepCount(moves, preferences.mode, isAiThinking, roundEnded, isReplaying) > 0;
  const hasAnyMatchScore =
    matchScores.xWins > 0 || matchScores.oWins > 0 || matchScores.draws > 0;
  const boardLocked =
    isAiThinking || (preferences.mode === 'cpu' && currentPlayer === CPU_PLAYER);

  // Active board display (switches seamlessly between Live game & Step Replay)
  const displayBoard = replayDerived ? replayDerived.board : liveDerived.board;
  const displayWin = replayDerived ? replayDerived.winResult : liveDerived.winResult;
  const displayDraw = replayDerived ? replayDerived.isDraw : liveDerived.isDraw;
  const displayVanish = replayDerived ? replayDerived.nextToVanish : liveDerived.nextToVanish;
  const displayPlayer = replayDerived ? replayDerived.activePlayer : currentPlayer;

  const getPlayerLabel = (p: Player) => {
    if (preferences.mode === 'cpu') return p === 'X' ? 'You' : 'CPU';
    return p === 'X' ? preferences.playerXName || 'Player X' : preferences.playerOName || 'Player O';
  };

  // Status banner content
  let statusText: string;
  let statusMark: Player | null = null;

  if (replayRecord && replayDerived) {
    if (replayDerived.winResult) {
      statusMark = replayDerived.winResult.winner;
      const wName =
        replayRecord.mode === 'cpu'
          ? replayDerived.winResult.winner === 'X'
            ? 'You won'
            : 'CPU won'
          : `${
              replayDerived.winResult.winner === 'X'
                ? replayRecord.playerXName
                : replayRecord.playerOName
            } won`;
      statusText = wName;
    } else if (replayDerived.isDraw) {
      statusText = 'Ended in a draw';
    } else {
      statusMark = replayDerived.activePlayer;
      statusText =
        replayStep === 0
          ? 'Starting board'
          : `${replayDerived.activePlayer}'s turn next`;
    }
  } else if (liveDerived.winResult) {
    statusMark = liveDerived.winResult.winner;
    statusText =
      preferences.mode === 'cpu'
        ? liveDerived.winResult.winner === HUMAN_PLAYER
          ? 'You win!'
          : 'Computer wins!'
        : `${getPlayerLabel(liveDerived.winResult.winner)} wins!`;
  } else if (liveDerived.isDraw) {
    statusText = "It's a draw";
  } else if (isAiThinking) {
    statusMark = CPU_PLAYER;
    statusText = 'Thinking...';
  } else if (preferences.mode === 'cpu') {
    statusMark = currentPlayer;
    statusText = currentPlayer === HUMAN_PLAYER ? 'Your turn' : 'CPU turn';
  } else {
    statusMark = currentPlayer;
    statusText = `${getPlayerLabel(currentPlayer)}'s turn`;
  }

  if (screen === 'splash') {
    return (
      <SplashScreen
        soundEnabled={preferences.soundEnabled}
        onComplete={handleSplashComplete}
      />
    );
  }

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-transparent text-[var(--text-primary)]">
      <AmbientBackdrop theme={preferences.theme} />
      {screen === 'menu' && (
        <MainMenu
          mode={preferences.mode}
          difficulty={preferences.difficulty}
          variant={preferences.variant}
          onPlay={handleGoModeSelect}
          onQuickPlay={handleQuickPlay}
          onOpenModes={handleGoModeSelect}
          onOpenStats={() => {
            setSettingsOpen(false);
            setStatsOpen(true);
            if (prefsRef.current.soundEnabled) playUiClick();
          }}
          onOpenSettings={() => {
            setStatsOpen(false);
            setSettingsOpen(true);
            if (prefsRef.current.soundEnabled) playUiClick();
          }}
        />
      )}

      {screen === 'modeSelect' && (
        <ModeSelectScreen
          preferences={preferences}
          onBack={handleGoMenu}
          onChangeMode={handleChangeMode}
          onChangeDifficulty={handleChangeDifficulty}
          onChangeVariant={handleChangeVariant}
          onChangeShotClock={handleChangeShotClock}
          onChangeStarter={handleChangeStarter}
          onChangePlayerName={handleChangePlayerName}
          onStartMatch={handleStartMatch}
        />
      )}

      {screen === 'playing' && (
        <div className="screen-enter flex min-h-[100dvh] w-full flex-col overflow-x-hidden lg:h-[100dvh] lg:overflow-hidden">
          <ConfettiCanvas
            triggerKey={confettiKey}
            winner={confettiWinner}
            theme={preferences.theme}
          />

          <TopBar
            mode={preferences.mode}
            difficulty={preferences.difficulty}
            variant={preferences.variant}
            theme={preferences.theme}
            soundEnabled={preferences.soundEnabled}
            onGoMenu={handleGoMenu}
            onGoModeSelect={handleGoModeSelect}
            onSelectTheme={handleSelectTheme}
            onToggleSound={handleToggleSound}
            onOpenSettings={() => {
              setStatsOpen(false);
              setSettingsOpen(true);
              if (prefsRef.current.soundEnabled) playUiClick();
            }}
            onOpenStats={() => {
              setSettingsOpen(false);
              setStatsOpen(true);
              if (prefsRef.current.soundEnabled) playUiClick();
            }}
          />

          <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-3 px-4 py-3 sm:gap-3.5 sm:px-6 sm:py-4">
            <Scoreboard
              matchScores={matchScores}
              mode={preferences.mode}
              variant={preferences.variant}
              playerXName={preferences.playerXName || 'Player X'}
              playerOName={preferences.playerOName || 'Player O'}
              activePlayer={displayPlayer}
              roundOver={displayWin !== null || displayDraw}
              winner={displayWin?.winner ?? null}
            />

            {/* Status pill above board */}
            <div
              role="status"
              aria-live="polite"
              className="glass-panel inline-flex h-8 items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] px-4"
            >
              {statusMark && (
                <MarkIcon
                  player={statusMark}
                  variant="mini"
                  className={`h-4 w-4 shrink-0 ${isAiThinking && !isReplaying ? 'animate-pulse' : ''}`}
                />
              )}
              <span
                key={statusText}
                className="status-enter text-sm font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap"
              >
                {statusText}
              </span>
              {!isReplaying && preferences.variant === 'infinite' && !roundEnded && (
                <span className="hidden text-[11px] font-medium text-[var(--text-muted)] sm:inline whitespace-nowrap">
                  · 3-mark limit
                </span>
              )}
            </div>

            {/* Slim shot clock bar */}
            {!isReplaying && preferences.shotClock > 0 && (
              <ShotClockBar
                remainingMs={remainingMs}
                totalSeconds={preferences.shotClock}
                activePlayer={currentPlayer}
                paused={clockPaused}
              />
            )}

            <GameBoard
              board={displayBoard}
              currentPlayer={displayPlayer}
              winResult={displayWin}
              isDraw={displayDraw}
              isLocked={boardLocked}
              nextToVanish={displayVanish}
              isReplayMode={isReplaying}
              onCellClick={handleCellClick}
            />

            {replayRecord ? (
              <ReplayBar
                record={replayRecord}
                step={replayStep}
                isPlaying={replayPlaying}
                onPrev={() => {
                  setReplayPlaying(false);
                  setReplayStep((s) => Math.max(0, s - 1));
                }}
                onNext={() => {
                  setReplayPlaying(false);
                  setReplayStep((s) => Math.min(replayRecord.moves.length, s + 1));
                }}
                onTogglePlay={handleToggleReplayPlay}
                onExit={() => {
                  setReplayRecord(null);
                  setReplayPlaying(false);
                  setReplayStep(0);
                }}
              />
            ) : (
              <GameControls
                canUndo={canUndo}
                onUndo={handleUndo}
                onNextRound={handleNextRound}
                confirmingReset={confirmingReset}
                onRequestReset={() => setConfirmingReset(true)}
                onConfirmReset={handleConfirmResetMatch}
                onCancelReset={() => setConfirmingReset(false)}
                hasAnyMatchScore={hasAnyMatchScore}
                roundEnded={roundEnded}
              />
            )}
          </main>
        </div>
      )}

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        preferences={preferences}
        onChangeMode={handleChangeMode}
        onChangeDifficulty={handleChangeDifficulty}
        onChangeVariant={handleChangeVariant}
        onChangeStarter={handleChangeStarter}
        onChangeShotClock={handleChangeShotClock}
        onChangeTheme={handleSelectTheme}
        onChangePlayerName={handleChangePlayerName}
      />

      <StatsDrawer
        open={statsOpen}
        onClose={() => setStatsOpen(false)}
        stats={stats}
        history={history}
        onStartReplay={handleStartReplay}
        onClearStats={handleClearStats}
      />
    </div>
  );
}
