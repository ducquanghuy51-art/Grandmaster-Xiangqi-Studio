import type { AnalysisResult, Board, DifficultyLevel, Move, PieceType, Side } from './types';
import { getBookIccsMove } from './openings';
import { iccsToMove } from './notation';
import { isMoveLegal } from './xiangqi';

/**
 * High-performance Xiangqi Search Engine (Int8Array(90) representation)
 * Features:
 * - Iterative Deepening
 * - Alpha-Beta Pruning with Principal Variation Search (PVS)
 * - Null Move Pruning
 * - Transposition Table with Zobrist Hashing (dual 32-bit hashes)
 * - Quiescence Search (captures)
 * - Move Ordering (TT Move -> MVV-LVA -> Killer Moves -> History Heuristic)
 * - Tapered Evaluation (Opening/Middlegame & Endgame Piece-Square Tables)
 */

// Piece integer encoding:
// 0 = empty
// Red:   1=K, 2=A, 3=B, 4=N, 5=R, 6=C, 7=P
// Black: -1=k, -2=a, -3=b, -4=n, -5=r, -6=c, -7=p
const EMPTY = 0;
const RK = 1, RA = 2, RB = 3, RN = 4, RR = 5, RC = 6, RP = 7;
const BK = -1, BA = -2, BB = -3, BN = -4, BR = -5, BC = -6, BP = -7;

const INF = 100000;
const MATE_SCORE = 30000;

const PIECE_TYPE_TO_INT: Record<PieceType, number> = {
  k: 1,
  a: 2,
  b: 3,
  n: 4,
  r: 5,
  c: 6,
  p: 7,
};

// Base material values (centipawns): Opening/Mid vs Endgame
const MG_VAL = [0, 10000, 120, 120, 400, 900, 450, 70];
const EG_VAL = [0, 10000, 130, 130, 430, 920, 420, 110];
const PHASE_WEIGHT = [0, 0, 1, 1, 2, 4, 2, 1];
const MAX_PHASE = 32;

// Piece-Square Tables (90 squares, Red perspective: row 0 = Black back rank, row 9 = Red back rank)
// King (General)
const PST_KING = new Int16Array([
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, -4, -2, -4, 0, 0, 0,
  0, 0, 0, -2, 2, -2, 0, 0, 0,
  0, 0, 0, 2, 10, 2, 0, 0, 0,
]);

// Advisor
const PST_ADVISOR = new Int16Array([
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 8, 0, 8, 0, 0, 0,
  0, 0, 0, 0, 16, 0, 0, 0, 0,
  0, 0, 0, 10, 0, 10, 0, 0, 0,
]);

// Elephant
const PST_ELEPHANT = new Int16Array([
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 6, 0, 0, 0, 6, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  -4, 0, 0, 0, 18, 0, 0, 0, -4,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 8, 0, 0, 0, 8, 0, 0,
]);

// Horse (Knight)
const PST_HORSE = new Int16Array([
  4, 8, 16, 12, 4, 12, 16, 8, 4,
  4, 10, 28, 16, 8, 16, 28, 10, 4,
  12, 14, 24, 28, 22, 28, 24, 14, 12,
  8, 24, 22, 26, 24, 26, 22, 24, 8,
  6, 16, 20, 24, 26, 24, 20, 16, 6,
  2, 12, 18, 20, 18, 20, 18, 12, 2,
  4, 8, 16, 14, 18, 14, 16, 8, 4,
  2, 6, 14, 14, 10, 14, 14, 6, 2,
  -4, 4, 8, 10, 4, 10, 8, 4, -4,
  -8, -4, 4, 2, -6, 2, 4, -4, -8,
]);

// Rook (Chariot)
const PST_ROOK = new Int16Array([
  14, 14, 12, 18, 16, 18, 12, 14, 14,
  16, 20, 18, 24, 26, 24, 18, 20, 16,
  12, 14, 14, 20, 22, 20, 14, 14, 12,
  12, 16, 14, 22, 24, 22, 14, 16, 12,
  12, 18, 16, 22, 22, 22, 16, 18, 12,
  12, 16, 14, 20, 20, 20, 14, 16, 12,
  6, 12, 10, 16, 16, 16, 10, 12, 6,
  4, 10, 8, 14, 14, 14, 8, 10, 4,
  8, 14, 10, 18, 12, 18, 10, 14, 8,
  -4, 8, 4, 16, 8, 16, 4, 8, -4,
]);

// Cannon
const PST_CANNON = new Int16Array([
  6, 4, 0, -10, -12, -10, 0, 4, 6,
  2, 2, 0, -4, -14, -4, 0, 2, 2,
  2, 2, 0, -8, -8, -8, 0, 2, 2,
  0, 0, -2, 4, 10, 4, -2, 0, 0,
  0, 0, 0, 2, 12, 2, 0, 0, 0,
  -2, 0, 4, 4, 14, 4, 4, 0, -2,
  0, 0, 2, 4, 14, 4, 2, 0, 0,
  4, 2, 6, 8, 24, 8, 6, 2, 4,
  0, 2, 4, 6, 8, 6, 4, 2, 0,
  0, 0, 2, 6, 6, 6, 2, 0, 0,
]);

// Pawn (Soldier) — middlegame
const PST_PAWN_MG = new Int16Array([
  4, 6, 10, 14, 16, 14, 10, 6, 4,
  12, 18, 26, 36, 42, 36, 26, 18, 12,
  14, 24, 34, 44, 52, 44, 34, 24, 14,
  12, 20, 30, 38, 42, 38, 30, 20, 12,
  8, 14, 22, 28, 30, 28, 22, 14, 8,
  2, 0, 6, 0, 10, 0, 6, 0, 2,
  0, 0, -2, 0, 4, 0, -2, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
]);

// Pawn (Soldier) — endgame (worth much more when close to enemy palace!)
const PST_PAWN_EG = new Int16Array([
  8, 12, 18, 26, 30, 26, 18, 12, 8,
  24, 36, 52, 70, 82, 70, 52, 36, 24,
  26, 44, 62, 78, 90, 78, 62, 44, 26,
  20, 34, 48, 60, 68, 60, 48, 34, 20,
  12, 22, 32, 40, 46, 40, 32, 22, 12,
  2, 0, 8, 0, 12, 0, 8, 0, 2,
  0, 0, 0, 0, 4, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
]);

const PST_MG_BY_TYPE: (Int16Array | null)[] = [
  null,
  PST_KING,
  PST_ADVISOR,
  PST_ELEPHANT,
  PST_HORSE,
  PST_ROOK,
  PST_CANNON,
  PST_PAWN_MG,
];

const PST_EG_BY_TYPE: (Int16Array | null)[] = [
  null,
  PST_KING,
  PST_ADVISOR,
  PST_ELEPHANT,
  PST_HORSE,
  PST_ROOK,
  PST_CANNON,
  PST_PAWN_EG,
];

// Deterministic PRNG (xorshift32) for Zobrist keys
function makeZobristTables() {
  let seed = 0x9e3779b9;
  const nextRand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed >>> 0;
  };
  // 15 piece slots (index = piece + 7, from 0..14) x 90 squares
  const zHi = new Uint32Array(15 * 90);
  const zLo = new Uint32Array(15 * 90);
  for (let i = 0; i < 15 * 90; i++) {
    zHi[i] = nextRand();
    zLo[i] = nextRand();
  }
  const sideHi = nextRand();
  const sideLo = nextRand();
  return { zHi, zLo, sideHi, sideLo };
}

const ZOBRIST = makeZobristTables();

// Transposition Table (fixed size power of 2 = 65536)
const TT_SIZE = 1 << 16;
const TT_MASK = TT_SIZE - 1;
const TT_EXACT = 1;
const TT_LOWER = 2;
const TT_UPPER = 3;

const ttKeyHi = new Uint32Array(TT_SIZE);
const ttKeyLo = new Uint32Array(TT_SIZE);
const ttDepth = new Int8Array(TT_SIZE);
const ttFlag = new Uint8Array(TT_SIZE);
const ttScore = new Int32Array(TT_SIZE);
const ttMove = new Int32Array(TT_SIZE);

function encodeMove(from: number, to: number): number {
  return (from << 7) | to;
}
function moveFrom(m: number): number {
  return (m >> 7) & 0x7f;
}
function moveTo(m: number): number {
  return m & 0x7f;
}

function boardToIntArray(board: Board): Int8Array {
  const arr = new Int8Array(90);
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p) {
        const v = PIECE_TYPE_TO_INT[p.type];
        arr[r * 9 + c] = p.side === 'r' ? v : -v;
      }
    }
  }
  return arr;
}

function computeHash(arr: Int8Array, isRedTurn: boolean): [number, number] {
  let hi = isRedTurn ? 0 : ZOBRIST.sideHi;
  let lo = isRedTurn ? 0 : ZOBRIST.sideLo;
  for (let sq = 0; sq < 90; sq++) {
    const p = arr[sq];
    if (p !== 0) {
      const idx = (p + 7) * 90 + sq;
      hi ^= ZOBRIST.zHi[idx];
      lo ^= ZOBRIST.zLo[idx];
    }
  }
  return [hi >>> 0, lo >>> 0];
}

function findKingSq(arr: Int8Array, isRed: boolean): number {
  const target = isRed ? RK : BK;
  const startR = isRed ? 7 : 0;
  const endR = isRed ? 9 : 2;
  for (let r = startR; r <= endR; r++) {
    const base = r * 9;
    for (let c = 3; c <= 5; c++) {
      if (arr[base + c] === target) return base + c;
    }
  }
  for (let sq = 0; sq < 90; sq++) {
    if (arr[sq] === target) return sq;
  }
  return -1;
}

function isKingInCheckFast(arr: Int8Array, isRed: boolean): boolean {
  const kSq = findKingSq(arr, isRed);
  if (kSq < 0) return true;
  const kr = (kSq / 9) | 0;
  const kc = kSq - kr * 9;
  const enemySign = isRed ? -1 : 1;
  const eRook = enemySign * 5;
  const eCannon = enemySign * 6;
  const eKing = enemySign * 1;
  const eHorse = enemySign * 4;
  const ePawn = enemySign * 7;

  // 1. Orthogonal rays (Rook, Cannon, Flying General)
  // Up
  let jumped = false;
  for (let r = kr - 1; r >= 0; r--) {
    const p = arr[r * 9 + kc];
    if (p !== 0) {
      if (!jumped) {
        if (p === eRook || p === eKing) return true;
        jumped = true;
      } else {
        if (p === eCannon) return true;
        break;
      }
    }
  }
  // Down
  jumped = false;
  for (let r = kr + 1; r < 10; r++) {
    const p = arr[r * 9 + kc];
    if (p !== 0) {
      if (!jumped) {
        if (p === eRook || p === eKing) return true;
        jumped = true;
      } else {
        if (p === eCannon) return true;
        break;
      }
    }
  }
  // Left
  jumped = false;
  for (let c = kc - 1; c >= 0; c--) {
    const p = arr[kr * 9 + c];
    if (p !== 0) {
      if (!jumped) {
        if (p === eRook) return true;
        jumped = true;
      } else {
        if (p === eCannon) return true;
        break;
      }
    }
  }
  // Right
  jumped = false;
  for (let c = kc + 1; c < 9; c++) {
    const p = arr[kr * 9 + c];
    if (p !== 0) {
      if (!jumped) {
        if (p === eRook) return true;
        jumped = true;
      } else {
        if (p === eCannon) return true;
        break;
      }
    }
  }

  // 2. Horse attacks (with leg check from horse towards king)
  const hOffsets = [
    [-2, -1, -1, 0],
    [-2, 1, -1, 0],
    [2, -1, 1, 0],
    [2, 1, 1, 0],
    [-1, -2, 0, -1],
    [1, -2, 0, -1],
    [-1, 2, 0, 1],
    [1, 2, 0, 1],
  ];
  for (let i = 0; i < 8; i++) {
    const hr = kr + hOffsets[i][0];
    const hc = kc + hOffsets[i][1];
    if (hr >= 0 && hr < 10 && hc >= 0 && hc < 9) {
      if (arr[hr * 9 + hc] === eHorse) {
        // Leg of horse jumping from (hr, hc) to (kr, kc)
        const dr = kr - hr;
        const dc = kc - hc;
        const legR = dr === 2 ? hr + 1 : dr === -2 ? hr - 1 : hr;
        const legC = dc === 2 ? hc + 1 : dc === -2 ? hc - 1 : hc;
        if (arr[legR * 9 + legC] === EMPTY) return true;
      }
    }
  }

  // 3. Pawn attacks
  const pr = isRed ? kr - 1 : kr + 1;
  if (pr >= 0 && pr < 10 && arr[pr * 9 + kc] === ePawn) return true;
  if (kc > 0 && arr[kr * 9 + kc - 1] === ePawn) return true;
  if (kc < 8 && arr[kr * 9 + kc + 1] === ePawn) return true;

  return false;
}

const HORSE_JUMPS = [
  [-2, -1, -1, 0],
  [-2, 1, -1, 0],
  [2, -1, 1, 0],
  [2, 1, 1, 0],
  [-1, -2, 0, -1],
  [1, -2, 0, -1],
  [-1, 2, 0, 1],
  [1, 2, 0, 1],
];

const ELEPHANT_STEPS = [
  [-2, -2, -1, -1],
  [-2, 2, -1, 1],
  [2, -2, 1, -1],
  [2, 2, 1, 1],
];

const ADVISOR_STEPS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

const ORTHO_STEPS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function generatePseudoMovesFast(
  arr: Int8Array,
  isRed: boolean,
  capturesOnly: boolean,
  outMoves: Int32Array,
): number {
  let count = 0;

  for (let sq = 0; sq < 90; sq++) {
    const p = arr[sq];
    if (p === 0) continue;
    if (isRed ? p < 0 : p > 0) continue;

    const r = (sq / 9) | 0;
    const c = sq - r * 9;
    const absP = p > 0 ? p : -p;

    const pushIfValid = (nr: number, nc: number) => {
      const nsq = nr * 9 + nc;
      const t = arr[nsq];
      if (isRed ? t > 0 : t < 0) return;
      if (capturesOnly && t === 0) return;
      outMoves[count++] = encodeMove(sq, nsq);
    };

    switch (absP) {
      case 1: {
        // King
        const minR = isRed ? 7 : 0;
        const maxR = isRed ? 9 : 2;
        for (let i = 0; i < 4; i++) {
          const nr = r + ORTHO_STEPS[i][0];
          const nc = c + ORTHO_STEPS[i][1];
          if (nr >= minR && nr <= maxR && nc >= 3 && nc <= 5) {
            pushIfValid(nr, nc);
          }
        }
        break;
      }
      case 2: {
        // Advisor
        const minR = isRed ? 7 : 0;
        const maxR = isRed ? 9 : 2;
        for (let i = 0; i < 4; i++) {
          const nr = r + ADVISOR_STEPS[i][0];
          const nc = c + ADVISOR_STEPS[i][1];
          if (nr >= minR && nr <= maxR && nc >= 3 && nc <= 5) {
            pushIfValid(nr, nc);
          }
        }
        break;
      }
      case 3: {
        // Elephant
        const minR = isRed ? 5 : 0;
        const maxR = isRed ? 9 : 4;
        for (let i = 0; i < 4; i++) {
          const nr = r + ELEPHANT_STEPS[i][0];
          const nc = c + ELEPHANT_STEPS[i][1];
          if (nr >= minR && nr <= maxR && nc >= 0 && nc < 9) {
            const eyeSq = (r + ELEPHANT_STEPS[i][2]) * 9 + (c + ELEPHANT_STEPS[i][3]);
            if (arr[eyeSq] === EMPTY) {
              pushIfValid(nr, nc);
            }
          }
        }
        break;
      }
      case 4: {
        // Horse
        for (let i = 0; i < 8; i++) {
          const nr = r + HORSE_JUMPS[i][0];
          const nc = c + HORSE_JUMPS[i][1];
          if (nr >= 0 && nr < 10 && nc >= 0 && nc < 9) {
            const legSq = (r + HORSE_JUMPS[i][2]) * 9 + (c + HORSE_JUMPS[i][3]);
            if (arr[legSq] === EMPTY) {
              pushIfValid(nr, nc);
            }
          }
        }
        break;
      }
      case 5: {
        // Rook
        for (let d = 0; d < 4; d++) {
          const dr = ORTHO_STEPS[d][0];
          const dc = ORTHO_STEPS[d][1];
          let nr = r + dr;
          let nc = c + dc;
          while (nr >= 0 && nr < 10 && nc >= 0 && nc < 9) {
            const nsq = nr * 9 + nc;
            const t = arr[nsq];
            if (t === EMPTY) {
              if (!capturesOnly) outMoves[count++] = encodeMove(sq, nsq);
            } else {
              if (isRed ? t < 0 : t > 0) {
                outMoves[count++] = encodeMove(sq, nsq);
              }
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
        break;
      }
      case 6: {
        // Cannon
        for (let d = 0; d < 4; d++) {
          const dr = ORTHO_STEPS[d][0];
          const dc = ORTHO_STEPS[d][1];
          let nr = r + dr;
          let nc = c + dc;
          let jumped = false;
          while (nr >= 0 && nr < 10 && nc >= 0 && nc < 9) {
            const nsq = nr * 9 + nc;
            const t = arr[nsq];
            if (!jumped) {
              if (t === EMPTY) {
                if (!capturesOnly) outMoves[count++] = encodeMove(sq, nsq);
              } else {
                jumped = true;
              }
            } else {
              if (t !== EMPTY) {
                if (isRed ? t < 0 : t > 0) {
                  outMoves[count++] = encodeMove(sq, nsq);
                }
                break;
              }
            }
            nr += dr;
            nc += dc;
          }
        }
        break;
      }
      case 7: {
        // Pawn
        const nr = isRed ? r - 1 : r + 1;
        if (nr >= 0 && nr < 10) pushIfValid(nr, c);
        const crossed = isRed ? r <= 4 : r >= 5;
        if (crossed) {
          if (c > 0) pushIfValid(r, c - 1);
          if (c < 8) pushIfValid(r, c + 1);
        }
        break;
      }
    }
  }

  return count;
}

function evaluateBoardFast(arr: Int8Array, isRedToMove: boolean): number {
  let mgScore = 0;
  let egScore = 0;
  let phase = 0;
  let redAdvisors = 0;
  let blackAdvisors = 0;
  let redElephants = 0;
  let blackElephants = 0;

  for (let sq = 0; sq < 90; sq++) {
    const p = arr[sq];
    if (p === 0) continue;

    if (p > 0) {
      phase += PHASE_WEIGHT[p];
      mgScore += MG_VAL[p] + PST_MG_BY_TYPE[p]![sq];
      egScore += EG_VAL[p] + PST_EG_BY_TYPE[p]![sq];
      if (p === RA) redAdvisors++;
      else if (p === RB) redElephants++;
    } else {
      const absP = -p;
      // Mirror square vertically for Black: row' = 9 - row, col' = col
      const r = (sq / 9) | 0;
      const c = sq - r * 9;
      const mirrorSq = (9 - r) * 9 + c;
      phase += PHASE_WEIGHT[absP];
      mgScore -= MG_VAL[absP] + PST_MG_BY_TYPE[absP]![mirrorSq];
      egScore -= EG_VAL[absP] + PST_EG_BY_TYPE[absP]![mirrorSq];
      if (absP === 2) blackAdvisors++;
      else if (absP === 3) blackElephants++;
    }
  }

  // Pair synergy bonus for intact defensive structure (Song Sĩ / Song Tượng)
  if (redAdvisors === 2) mgScore += 18;
  if (blackAdvisors === 2) mgScore -= 18;
  if (redElephants === 2) mgScore += 15;
  if (blackElephants === 2) mgScore -= 15;

  const clampedPhase = phase > MAX_PHASE ? MAX_PHASE : phase;
  const redScore = ((mgScore * clampedPhase + egScore * (MAX_PHASE - clampedPhase)) / MAX_PHASE) | 0;

  // Small tempo bonus for side to move
  const tempo = isRedToMove ? 12 : -12;
  const totalFromRed = redScore + tempo;
  return isRedToMove ? totalFromRed : -totalFromRed;
}

class SearchContext {
  arr: Int8Array;
  hashHi: number;
  hashLo: number;
  nodes = 0;
  stopTime = 0;
  aborted = false;
  killers = new Int32Array(64 * 2);
  history = new Int32Array(90 * 90);
  // Pre-allocated move buffers per ply to avoid GC inside search
  moveBufs: Int32Array[] = Array.from({ length: 64 }, () => new Int32Array(128));
  scoreBufs: Int32Array[] = Array.from({ length: 64 }, () => new Int32Array(128));

  constructor(arr: Int8Array, isRedTurn: boolean, timeBudgetMs: number) {
    this.arr = arr;
    const [hi, lo] = computeHash(arr, isRedTurn);
    this.hashHi = hi;
    this.hashLo = lo;
    this.stopTime = Date.now() + timeBudgetMs;
  }

  makeMove(m: number): number {
    const from = moveFrom(m);
    const to = moveTo(m);
    const moved = this.arr[from];
    const captured = this.arr[to];

    const movedIdx = (moved + 7) * 90;
    this.hashHi ^= ZOBRIST.zHi[movedIdx + from] ^ ZOBRIST.zHi[movedIdx + to];
    this.hashLo ^= ZOBRIST.zLo[movedIdx + from] ^ ZOBRIST.zLo[movedIdx + to];

    if (captured !== 0) {
      const capIdx = (captured + 7) * 90 + to;
      this.hashHi ^= ZOBRIST.zHi[capIdx];
      this.hashLo ^= ZOBRIST.zLo[capIdx];
    }

    this.hashHi = (this.hashHi ^ ZOBRIST.sideHi) >>> 0;
    this.hashLo = (this.hashLo ^ ZOBRIST.sideLo) >>> 0;

    this.arr[to] = moved;
    this.arr[from] = EMPTY;
    return captured;
  }

  unmakeMove(m: number, captured: number): void {
    const from = moveFrom(m);
    const to = moveTo(m);
    const moved = this.arr[to];

    this.hashHi = (this.hashHi ^ ZOBRIST.sideHi) >>> 0;
    this.hashLo = (this.hashLo ^ ZOBRIST.sideLo) >>> 0;

    if (captured !== 0) {
      const capIdx = (captured + 7) * 90 + to;
      this.hashHi ^= ZOBRIST.zHi[capIdx];
      this.hashLo ^= ZOBRIST.zLo[capIdx];
    }

    const movedIdx = (moved + 7) * 90;
    this.hashHi = (this.hashHi ^ ZOBRIST.zHi[movedIdx + to] ^ ZOBRIST.zHi[movedIdx + from]) >>> 0;
    this.hashLo = (this.hashLo ^ ZOBRIST.zLo[movedIdx + to] ^ ZOBRIST.zLo[movedIdx + from]) >>> 0;

    this.arr[from] = moved;
    this.arr[to] = captured;
  }

  scoreMoves(count: number, ply: number, ttBest: number): void {
    const moves = this.moveBufs[ply];
    const scores = this.scoreBufs[ply];
    const k1 = this.killers[ply * 2];
    const k2 = this.killers[ply * 2 + 1];

    for (let i = 0; i < count; i++) {
      const m = moves[i];
      if (m === ttBest) {
        scores[i] = 2000000;
        continue;
      }
      const from = moveFrom(m);
      const to = moveTo(m);
      const victim = this.arr[to];
      if (victim !== 0) {
        const attacker = this.arr[from];
        const vVal = MG_VAL[victim > 0 ? victim : -victim];
        const aVal = MG_VAL[attacker > 0 ? attacker : -attacker];
        scores[i] = 1000000 + vVal * 10 - aVal;
      } else if (m === k1) {
        scores[i] = 900000;
      } else if (m === k2) {
        scores[i] = 850000;
      } else {
        scores[i] = this.history[from * 90 + to];
      }
    }
  }

  pickNextMove(startIdx: number, count: number, ply: number): number {
    const moves = this.moveBufs[ply];
    const scores = this.scoreBufs[ply];
    let bestIdx = startIdx;
    let bestScore = scores[startIdx];
    for (let i = startIdx + 1; i < count; i++) {
      if (scores[i] > bestScore) {
        bestScore = scores[i];
        bestIdx = i;
      }
    }
    if (bestIdx !== startIdx) {
      const tmpM = moves[startIdx];
      moves[startIdx] = moves[bestIdx];
      moves[bestIdx] = tmpM;
      const tmpS = scores[startIdx];
      scores[startIdx] = scores[bestIdx];
      scores[bestIdx] = tmpS;
    }
    return moves[startIdx];
  }

  quiescence(alpha: number, beta: number, isRed: boolean, ply: number): number {
    this.nodes++;
    if ((this.nodes & 2047) === 0 && Date.now() >= this.stopTime) {
      this.aborted = true;
      return 0;
    }

    const standPat = evaluateBoardFast(this.arr, isRed);
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;
    if (ply >= 56) return standPat;

    const count = generatePseudoMovesFast(this.arr, isRed, true, this.moveBufs[ply]);
    this.scoreMoves(count, ply, 0);

    for (let i = 0; i < count; i++) {
      const m = this.pickNextMove(i, count, ply);
      const captured = this.makeMove(m);
      if (isKingInCheckFast(this.arr, isRed)) {
        this.unmakeMove(m, captured);
        continue;
      }
      const score = -this.quiescence(-beta, -alpha, !isRed, ply + 1);
      this.unmakeMove(m, captured);
      if (this.aborted) return 0;

      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }

    return alpha;
  }

  negamax(
    depth: number,
    alpha: number,
    beta: number,
    isRed: boolean,
    ply: number,
    allowNull: boolean,
  ): number {
    this.nodes++;
    if ((this.nodes & 2047) === 0 && Date.now() >= this.stopTime) {
      this.aborted = true;
      return 0;
    }

    const origAlpha = alpha;
    const inCheck = isKingInCheckFast(this.arr, isRed);

    // Check extension (limited to prevent runaway recursion)
    if (inCheck && ply < 24) {
      depth++;
    }

    if (depth <= 0 || ply >= 52) {
      return this.quiescence(alpha, beta, isRed, ply);
    }

    // Transposition Table probe
    const ttIdx = this.hashLo & TT_MASK;
    let ttBest = 0;
    if (ttKeyHi[ttIdx] === this.hashHi && ttKeyLo[ttIdx] === this.hashLo) {
      ttBest = ttMove[ttIdx];
      if (ttDepth[ttIdx] >= depth && ply > 0) {
        let score = ttScore[ttIdx];
        if (score > MATE_SCORE - 100) score -= ply;
        else if (score < -MATE_SCORE + 100) score += ply;
        const flag = ttFlag[ttIdx];
        if (flag === TT_EXACT) return score;
        if (flag === TT_LOWER && score > alpha) alpha = score;
        else if (flag === TT_UPPER && score < beta) beta = score;
        if (alpha >= beta) return score;
      }
    }

    // Null Move Pruning (only when not in check, depth >= 3)
    if (allowNull && !inCheck && depth >= 3 && ply > 0) {
      this.hashHi = (this.hashHi ^ ZOBRIST.sideHi) >>> 0;
      this.hashLo = (this.hashLo ^ ZOBRIST.sideLo) >>> 0;
      const nullScore = -this.negamax(depth - 3, -beta, -beta + 1, !isRed, ply + 1, false);
      this.hashHi = (this.hashHi ^ ZOBRIST.sideHi) >>> 0;
      this.hashLo = (this.hashLo ^ ZOBRIST.sideLo) >>> 0;
      if (this.aborted) return 0;
      if (nullScore >= beta && nullScore < MATE_SCORE - 100) {
        return beta;
      }
    }

    const count = generatePseudoMovesFast(this.arr, isRed, false, this.moveBufs[ply]);
    this.scoreMoves(count, ply, ttBest);

    let bestMove = 0;
    let bestScore = -INF;
    let legalMoves = 0;

    for (let i = 0; i < count; i++) {
      const m = this.pickNextMove(i, count, ply);
      const captured = this.makeMove(m);
      if (isKingInCheckFast(this.arr, isRed)) {
        this.unmakeMove(m, captured);
        continue;
      }
      legalMoves++;

      let score: number;
      if (legalMoves === 1) {
        score = -this.negamax(depth - 1, -beta, -alpha, !isRed, ply + 1, true);
      } else {
        // Principal Variation Search (zero-window scout)
        score = -this.negamax(depth - 1, -alpha - 1, -alpha, !isRed, ply + 1, true);
        if (!this.aborted && score > alpha && score < beta) {
          score = -this.negamax(depth - 1, -beta, -alpha, !isRed, ply + 1, true);
        }
      }

      this.unmakeMove(m, captured);
      if (this.aborted) return 0;

      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (score > alpha) {
        alpha = score;
        if (alpha >= beta) {
          // Record killer & history for quiet moves
          if (captured === 0) {
            if (this.killers[ply * 2] !== m) {
              this.killers[ply * 2 + 1] = this.killers[ply * 2];
              this.killers[ply * 2] = m;
            }
            const hIdx = moveFrom(m) * 90 + moveTo(m);
            this.history[hIdx] = Math.min(500000, this.history[hIdx] + depth * depth);
          }
          break;
        }
      }
    }

    if (legalMoves === 0) {
      // Both checkmate AND stalemate are a loss in Xiangqi!
      return -MATE_SCORE + ply;
    }

    // Store in Transposition Table
    let storeScore = bestScore;
    if (storeScore > MATE_SCORE - 100) storeScore += ply;
    else if (storeScore < -MATE_SCORE + 100) storeScore -= ply;

    ttKeyHi[ttIdx] = this.hashHi;
    ttKeyLo[ttIdx] = this.hashLo;
    ttDepth[ttIdx] = depth;
    ttScore[ttIdx] = storeScore;
    ttMove[ttIdx] = bestMove;
    ttFlag[ttIdx] =
      bestScore <= origAlpha ? TT_UPPER : bestScore >= beta ? TT_LOWER : TT_EXACT;

    return bestScore;
  }

  extractPv(isRed: boolean, maxLen = 6): number[] {
    const pv: number[] = [];
    const undoStack: { m: number; cap: number }[] = [];
    const seen = new Set<string>();

    for (let i = 0; i < maxLen; i++) {
      const key = `${this.hashHi}:${this.hashLo}`;
      if (seen.has(key)) break;
      seen.add(key);

      const idx = this.hashLo & TT_MASK;
      if (ttKeyHi[idx] !== this.hashHi || ttKeyLo[idx] !== this.hashLo) break;
      const m = ttMove[idx];
      if (!m) break;

      const from = moveFrom(m);
      const p = this.arr[from];
      if (p === 0 || (isRed ? p < 0 : p > 0)) break;

      const cap = this.makeMove(m);
      if (isKingInCheckFast(this.arr, isRed)) {
        this.unmakeMove(m, cap);
        break;
      }
      pv.push(m);
      undoStack.push({ m, cap });
      isRed = !isRed;
    }

    for (let i = undoStack.length - 1; i >= 0; i--) {
      this.unmakeMove(undoStack[i].m, undoStack[i].cap);
    }
    return pv;
  }
}

function intMoveToMove(board: Board, encoded: number): Move {
  const from = moveFrom(encoded);
  const to = moveTo(encoded);
  const fr = (from / 9) | 0;
  const fc = from - fr * 9;
  const tr = (to / 9) | 0;
  const tc = to - tr * 9;
  return {
    from: { row: fr, col: fc },
    to: { row: tr, col: tc },
    captured: board[tr][tc],
  };
}

export interface SearchConfig {
  maxDepth: number;
  timeBudgetMs: number;
  useOpeningBook: boolean;
  noiseCp: number;
}

export const DIFFICULTY_CONFIG: Record<DifficultyLevel, SearchConfig> = {
  beginner: {
    maxDepth: 2,
    timeBudgetMs: 180,
    useOpeningBook: false,
    noiseCp: 140,
  },
  amateur: {
    maxDepth: 3,
    timeBudgetMs: 420,
    useOpeningBook: true,
    noiseCp: 45,
  },
  master: {
    maxDepth: 5,
    timeBudgetMs: 950,
    useOpeningBook: true,
    noiseCp: 0,
  },
  grandmaster: {
    maxDepth: 7,
    timeBudgetMs: 1750,
    useOpeningBook: true,
    noiseCp: 0,
  },
};

export function searchBestMove(
  board: Board,
  turn: Side,
  difficulty: DifficultyLevel,
  iccsHistory: string[] = [],
  fromInitialStart = true,
): AnalysisResult {
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const isRed = turn === 'r';

  // 1. Opening Book lookup for stronger levels when playing from standard starting position
  if (cfg.useOpeningBook && fromInitialStart && iccsHistory.length < 10) {
    const bookIccs = getBookIccsMove(iccsHistory);
    if (bookIccs) {
      const candidate = iccsToMove(board, bookIccs);
      if (candidate && isMoveLegal(board, candidate)) {
        const arr = boardToIntArray(board);
        const evalSide = evaluateBoardFast(arr, isRed);
        return {
          scoreCp: isRed ? evalSide : -evalSide,
          depth: 0,
          nodes: 1,
          bestMove: candidate,
          pv: [candidate],
        };
      }
    }
  }

  return runSearch(board, turn, cfg.maxDepth, cfg.timeBudgetMs, cfg.noiseCp);
}

export function analyzePosition(
  board: Board,
  turn: Side,
  maxDepth = 4,
  timeBudgetMs = 550,
): AnalysisResult {
  return runSearch(board, turn, maxDepth, timeBudgetMs, 0);
}

function runSearch(
  board: Board,
  turn: Side,
  maxDepth: number,
  timeBudgetMs: number,
  noiseCp: number,
): AnalysisResult {
  const arr = boardToIntArray(board);
  const isRed = turn === 'r';
  const ctx = new SearchContext(arr, isRed, timeBudgetMs);

  // Collect all legal root moves first
  const pseudoCount = generatePseudoMovesFast(arr, isRed, false, ctx.moveBufs[0]);
  const rootMoves: number[] = [];
  for (let i = 0; i < pseudoCount; i++) {
    const m = ctx.moveBufs[0][i];
    const cap = ctx.makeMove(m);
    if (!isKingInCheckFast(arr, isRed)) {
      rootMoves.push(m);
    }
    ctx.unmakeMove(m, cap);
  }

  if (rootMoves.length === 0) {
    const mateFromRed = isRed ? -MATE_SCORE : MATE_SCORE;
    return { scoreCp: mateFromRed, depth: 0, nodes: 1, bestMove: null, pv: [] };
  }

  let bestEncoded = rootMoves[0];
  let bestScoreSide = 0;
  let completedDepth = 1;

  // Iterative Deepening
  for (let depth = 1; depth <= maxDepth; depth++) {
    ctx.aborted = false;
    let iterBestMove = bestEncoded;
    let iterBestScore = -INF;
    let alpha = -INF;
    const beta = INF;

    // Order previous best move first
    rootMoves.sort((a, b) => (a === bestEncoded ? -1 : b === bestEncoded ? 1 : 0));

    // For beginner/amateur with noise, collect scores at final depth to introduce human-like imperfection
    const scoredRoot: { m: number; score: number }[] = [];

    for (let i = 0; i < rootMoves.length; i++) {
      const m = rootMoves[i];
      const cap = ctx.makeMove(m);
      let score: number;
      if (i === 0 || noiseCp > 0) {
        score = -ctx.negamax(depth - 1, -beta, -alpha, !isRed, 1, true);
      } else {
        score = -ctx.negamax(depth - 1, -alpha - 1, -alpha, !isRed, 1, true);
        if (!ctx.aborted && score > alpha) {
          score = -ctx.negamax(depth - 1, -beta, -alpha, !isRed, 1, true);
        }
      }
      ctx.unmakeMove(m, cap);

      if (ctx.aborted) break;

      scoredRoot.push({ m, score });
      if (score > iterBestScore) {
        iterBestScore = score;
        iterBestMove = m;
      }
      if (score > alpha && noiseCp === 0) {
        alpha = score;
      }
    }

    if (!ctx.aborted) {
      if (noiseCp > 0 && depth === maxDepth && scoredRoot.length > 1) {
        // Add controlled Gaussian-like noise without blundering obvious checkmates
        let noisyBest = scoredRoot[0];
        let noisyVal = -INF;
        for (const item of scoredRoot) {
          const jitter =
            item.score > MATE_SCORE - 500 || item.score < -MATE_SCORE + 500
              ? 0
              : Math.round((Math.random() - 0.5) * 2 * noiseCp);
          const v = item.score + jitter;
          if (v > noisyVal) {
            noisyVal = v;
            noisyBest = item;
          }
        }
        bestEncoded = noisyBest.m;
        bestScoreSide = noisyBest.score;
      } else {
        bestEncoded = iterBestMove;
        bestScoreSide = iterBestScore;
      }
      completedDepth = depth;

      // Stop early if forced mate found
      if (Math.abs(bestScoreSide) > MATE_SCORE - 100) {
        break;
      }
    } else {
      break;
    }

    // Don't start next depth if > 65% of time budget already consumed
    if (Date.now() > ctx.stopTime - timeBudgetMs * 0.35) {
      break;
    }
  }

  const pvEncoded = ctx.extractPv(isRed, 6);
  const pvMoves: Move[] = [];
  if (pvEncoded.length === 0 || pvEncoded[0] !== bestEncoded) {
    pvMoves.push(intMoveToMove(board, bestEncoded));
  } else {
    let simBoard = board.map((r) => r.map((c) => (c ? { ...c } : null)));
    for (const enc of pvEncoded) {
      const mv = intMoveToMove(simBoard, enc);
      pvMoves.push(mv);
      simBoard[mv.to.row][mv.to.col] = simBoard[mv.from.row][mv.from.col];
      simBoard[mv.from.row][mv.from.col] = null;
    }
  }

  const scoreFromRed = isRed ? bestScoreSide : -bestScoreSide;
  let mateIn: number | undefined;
  if (Math.abs(scoreFromRed) > MATE_SCORE - 100) {
    const plies = MATE_SCORE - Math.abs(scoreFromRed);
    mateIn = Math.max(1, Math.ceil(plies / 2)) * (scoreFromRed > 0 ? 1 : -1);
  }

  return {
    scoreCp: scoreFromRed,
    depth: completedDepth,
    nodes: ctx.nodes,
    bestMove: intMoveToMove(board, bestEncoded),
    pv: pvMoves,
    mateIn,
  };
}
