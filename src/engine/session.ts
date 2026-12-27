import type { DifficultyLevel, GameMode, GameStatus, MoveRecord, Side, TimeControlConfig } from './types';
import { applyMove, getLegalMovesForSquare, parseFen } from './xiangqi';

export const sessionKey = 'xiangqi.session.1';
export const scoreKey = 'xiangqi.results.1';
export interface Session {
  startFen: string;
  history: MoveRecord[];
  viewIndex: number;
  timeControl: TimeControlConfig;
  redTimeMs: number;
  blackTimeMs: number;
  matchElapsedMs: number;
  gameMode: GameMode;
  playerSide: Side;
  difficulty: DifficultyLevel;
  activeEndgameId: string | null;
  flipped: boolean;
  manualEndStatus: GameStatus | null;
  id: string;
}

export function readSession(raw: string | null): Session | null {
  if (!raw) return null;
  try {
    const s: Session = JSON.parse(raw);
    const initial = parseFen(s.startFen);
    if (!initial.ok || !Array.isArray(s.history) || typeof s.id !== 'string' ||
      !Number.isInteger(s.viewIndex) || s.viewIndex < 0 || s.viewIndex > s.history.length ||
      !['ai','pvp'].includes(s.gameMode) || !['r','b'].includes(s.playerSide) ||
      !['beginner','amateur','master','grandmaster'].includes(s.difficulty) ||
      ![s.redTimeMs,s.blackTimeMs,s.matchElapsedMs,s.timeControl.initialMinutes,
        s.timeControl.incrementSeconds].every(n => Number.isFinite(n) && n >= 0)) return null;
    let {board, turn} = initial.data;
    for (const {move,side} of s.history) {
      if (side !== turn || board[move.from.row]?.[move.from.col]?.side !== turn ||
        !getLegalMovesForSquare(board,move.from.row,move.from.col)
          .some(m => m.to.row === move.to.row && m.to.col === move.to.col)) return null;
      board = applyMove(board,move).board;
      turn = turn === 'r' ? 'b' : 'r';
    }
    return s;
  } catch { return null; }
}

export function readScores() {
  try {
    const {wins, losses, draws, last} = JSON.parse(localStorage.getItem(scoreKey) || '{}');
    if ([wins, losses, draws].every(n => Number.isSafeInteger(n) && n >= 0))
      return {wins: Number(wins), losses: Number(losses), draws: Number(draws), last: String(last)};
  } catch { /* Private browsing */ }
  return {wins: 0, losses: 0, draws: 0, last: ''};
}
