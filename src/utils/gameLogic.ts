import {
  Board,
  Difficulty,
  EMPTY_BOARD,
  MoveEntry,
  Player,
  RuleVariant,
  WINNING_LINES,
  WinResult,
  WinningLine,
} from '../types/game';

export interface DerivedGameState {
  board: Board;
  xQueue: number[];
  oQueue: number[];
  winResult: WinResult | null;
  isDraw: boolean;
  nextToVanish: number | null;
}

export function getOpponent(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

export function getEmptyIndices(board: Board): number[] {
  const indices: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      indices.push(i);
    }
  }
  return indices;
}

export function checkWinner(board: Board): WinResult | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    const cell = board[a];
    if (cell && cell === board[b] && cell === board[c]) {
      return { winner: cell, line };
    }
  }
  return null;
}

export function isBoardFull(board: Board): boolean {
  return board.every((cell) => cell !== null);
}

/**
 * Reconstructs the exact board, FIFO mark queues, winner, draw state, and
 * which mark will vanish next in Infinite 3-Mark mode from a move list.
 */
export function reconstructGameState(
  moves: MoveEntry[],
  variant: RuleVariant,
  activePlayer: Player
): DerivedGameState {
  const board: Board = [...EMPTY_BOARD];
  const xQueue: number[] = [];
  const oQueue: number[] = [];

  for (const move of moves) {
    const queue = move.player === 'X' ? xQueue : oQueue;
    if (variant === 'infinite' && queue.length >= 3) {
      const oldest = queue.shift()!;
      board[oldest] = null;
    }
    board[move.index] = move.player;
    queue.push(move.index);
  }

  const winResult = checkWinner(board);
  const isDraw = variant === 'classic' && !winResult && isBoardFull(board);

  let nextToVanish: number | null = null;
  if (variant === 'infinite' && !winResult) {
    const activeQueue = activePlayer === 'X' ? xQueue : oQueue;
    if (activeQueue.length >= 3) {
      nextToVanish = activeQueue[0];
    }
  }

  return {
    board,
    xQueue,
    oQueue,
    winResult,
    isDraw,
    nextToVanish,
  };
}

/**
 * Computes the move entry (including removedIndex when Infinite 3-Mark pops an oldest mark).
 */
export function buildMoveEntry(
  index: number,
  player: Player,
  variant: RuleVariant,
  xQueue: number[],
  oQueue: number[]
): MoveEntry {
  if (variant === 'infinite') {
    const queue = player === 'X' ? xQueue : oQueue;
    if (queue.length >= 3) {
      return { index, player, removedIndex: queue[0] };
    }
  }
  return { index, player };
}

function simulateInfiniteStep(
  board: Board,
  xQueue: number[],
  oQueue: number[],
  index: number,
  player: Player
): { removed: number | null } {
  const queue = player === 'X' ? xQueue : oQueue;
  let removed: number | null = null;
  if (queue.length >= 3) {
    removed = queue.shift()!;
    board[removed] = null;
  }
  board[index] = player;
  queue.push(index);
  return { removed };
}

function undoInfiniteStep(
  board: Board,
  xQueue: number[],
  oQueue: number[],
  index: number,
  player: Player,
  removed: number | null
): void {
  const queue = player === 'X' ? xQueue : oQueue;
  queue.pop();
  board[index] = null;
  if (removed !== null) {
    queue.unshift(removed);
    board[removed] = player;
  }
}

function findImmediateWinningMove(
  board: Board,
  player: Player,
  variant: RuleVariant,
  xQueue: number[],
  oQueue: number[]
): number | null {
  const empty = getEmptyIndices(board);
  for (const idx of empty) {
    if (variant === 'classic') {
      board[idx] = player;
      const won = checkWinner(board)?.winner === player;
      board[idx] = null;
      if (won) return idx;
    } else {
      const nextX = [...xQueue];
      const nextO = [...oQueue];
      const nextBoard = [...board];
      simulateInfiniteStep(nextBoard, nextX, nextO, idx, player);
      if (checkWinner(nextBoard)?.winner === player) {
        return idx;
      }
    }
  }
  return null;
}

export function getRandomMove(board: Board): number {
  const empty = getEmptyIndices(board);
  if (empty.length === 0) return -1;
  return empty[Math.floor(Math.random() * empty.length)];
}

function getMediumMove(
  board: Board,
  aiPlayer: Player,
  variant: RuleVariant,
  xQueue: number[],
  oQueue: number[]
): number {
  // 1. Take immediate win
  const winMove = findImmediateWinningMove(board, aiPlayer, variant, xQueue, oQueue);
  if (winMove !== null) return winMove;

  // 2. Block immediate opponent win
  const opponent = getOpponent(aiPlayer);
  const blockMove = findImmediateWinningMove(board, opponent, variant, xQueue, oQueue);
  if (blockMove !== null) return blockMove;

  // 3. Prefer center, then corners, then edges
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length > 0) {
    return corners[Math.floor(Math.random() * corners.length)];
  }
  return getRandomMove(board);
}

function minimaxClassic(
  board: Board,
  depth: number,
  isMaximizing: boolean,
  aiPlayer: Player,
  humanPlayer: Player,
  alpha: number,
  beta: number
): number {
  const result = checkWinner(board);
  if (result) {
    return result.winner === aiPlayer ? 10 - depth : depth - 10;
  }
  if (isBoardFull(board)) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = aiPlayer;
        const score = minimaxClassic(board, depth + 1, false, aiPlayer, humanPlayer, alpha, beta);
        board[i] = null;
        if (score > bestScore) bestScore = score;
        if (score > alpha) alpha = score;
        if (beta <= alpha) break;
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = humanPlayer;
        const score = minimaxClassic(board, depth + 1, true, aiPlayer, humanPlayer, alpha, beta);
        board[i] = null;
        if (score < bestScore) bestScore = score;
        if (score < beta) beta = score;
        if (beta <= alpha) break;
      }
    }
    return bestScore;
  }
}

function evaluateInfiniteBoard(board: Board, aiPlayer: Player, humanPlayer: Player): number {
  let score = 0;
  for (const [a, b, c] of WINNING_LINES) {
    const line = [board[a], board[b], board[c]];
    const aiCount = line.filter((v) => v === aiPlayer).length;
    const huCount = line.filter((v) => v === humanPlayer).length;
    if (aiCount > 0 && huCount === 0) {
      score += aiCount === 2 ? 3 : 1;
    } else if (huCount > 0 && aiCount === 0) {
      score -= huCount === 2 ? 3 : 1;
    }
  }
  if (board[4] === aiPlayer) score += 1.5;
  if (board[4] === humanPlayer) score -= 1.5;
  return score;
}

function minimaxInfinite(
  board: Board,
  xQueue: number[],
  oQueue: number[],
  depth: number,
  maxDepth: number,
  isMaximizing: boolean,
  aiPlayer: Player,
  humanPlayer: Player,
  alpha: number,
  beta: number
): number {
  const result = checkWinner(board);
  if (result) {
    return result.winner === aiPlayer ? 100 - depth * 5 : depth * 5 - 100;
  }
  if (depth >= maxDepth) {
    return evaluateInfiniteBoard(board, aiPlayer, humanPlayer);
  }

  const activePlayer = isMaximizing ? aiPlayer : humanPlayer;
  const empty = getEmptyIndices(board);

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (const idx of empty) {
      const { removed } = simulateInfiniteStep(board, xQueue, oQueue, idx, activePlayer);
      const score = minimaxInfinite(
        board,
        xQueue,
        oQueue,
        depth + 1,
        maxDepth,
        false,
        aiPlayer,
        humanPlayer,
        alpha,
        beta
      );
      undoInfiniteStep(board, xQueue, oQueue, idx, activePlayer, removed);
      if (score > bestScore) bestScore = score;
      if (score > alpha) alpha = score;
      if (beta <= alpha) break;
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (const idx of empty) {
      const { removed } = simulateInfiniteStep(board, xQueue, oQueue, idx, activePlayer);
      const score = minimaxInfinite(
        board,
        xQueue,
        oQueue,
        depth + 1,
        maxDepth,
        true,
        aiPlayer,
        humanPlayer,
        alpha,
        beta
      );
      undoInfiniteStep(board, xQueue, oQueue, idx, activePlayer, removed);
      if (score < bestScore) bestScore = score;
      if (score < beta) beta = score;
      if (beta <= alpha) break;
    }
    return bestScore;
  }
}

export function getComputerMove(
  board: Board,
  aiPlayer: Player,
  difficulty: Difficulty,
  variant: RuleVariant,
  xQueue: number[],
  oQueue: number[]
): number {
  const empty = getEmptyIndices(board);
  if (empty.length === 0) return -1;

  if (difficulty === 'easy') {
    return getRandomMove(board);
  }

  if (difficulty === 'medium') {
    return getMediumMove(board, aiPlayer, variant, xQueue, oQueue);
  }

  // Unbeatable Minimax
  if (empty.length === 9) {
    const openings = [0, 2, 4, 6, 8];
    return openings[Math.floor(Math.random() * openings.length)];
  }

  const humanPlayer = getOpponent(aiPlayer);
  let bestScore = -Infinity;
  let bestMoves: number[] = [];

  if (variant === 'classic') {
    const workingBoard = [...board];
    for (const idx of empty) {
      workingBoard[idx] = aiPlayer;
      const score = minimaxClassic(workingBoard, 0, false, aiPlayer, humanPlayer, -Infinity, Infinity);
      workingBoard[idx] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMoves = [idx];
      } else if (score === bestScore) {
        bestMoves.push(idx);
      }
    }
  } else {
    const workingBoard = [...board];
    const workX = [...xQueue];
    const workO = [...oQueue];
    // Depth 5 ahead gives sharp, instant tactical play in Infinite 3-Mark without freezing mobile CPUs
    const maxDepth = 5;
    for (const idx of empty) {
      const { removed } = simulateInfiniteStep(workingBoard, workX, workO, idx, aiPlayer);
      const score = minimaxInfinite(
        workingBoard,
        workX,
        workO,
        0,
        maxDepth,
        false,
        aiPlayer,
        humanPlayer,
        -Infinity,
        Infinity
      );
      undoInfiniteStep(workingBoard, workX, workO, idx, aiPlayer, removed);

      if (score > bestScore) {
        bestScore = score;
        bestMoves = [idx];
      } else if (score === bestScore) {
        bestMoves.push(idx);
      }
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export interface LineCoordinates {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * Returns exact SVG strike-through coordinates inside a 0..300 viewBox
 * mapped to a gapless 3x3 grid with evenly padded rounded tiles.
 */
export function getStrikeCoordinates(line: WinningLine): LineCoordinates {
  const cellCenter = (index: number) => ({
    x: (index % 3) * 100 + 50,
    y: Math.floor(index / 3) * 100 + 50,
  });

  const start = cellCenter(line[0]);
  const end = cellCenter(line[2]);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;
  const overhang = 26;

  return {
    x1: start.x - (dx / length) * overhang,
    y1: start.y - (dy / length) * overhang,
    x2: end.x + (dx / length) * overhang,
    y2: end.y + (dy / length) * overhang,
  };
}
