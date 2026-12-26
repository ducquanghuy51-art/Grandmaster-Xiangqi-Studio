import type { Board, Move, PieceType, Side } from './types';
import { BOARD_ROWS, generateLegalMoves } from './xiangqi';

const PIECE_VIET_PREFIX: Record<PieceType, string> = {
  k: 'Tg',
  a: 'S',
  b: 'T',
  n: 'M',
  r: 'X',
  c: 'P',
  p: 'B',
};

const VIET_PREFIX_TO_TYPE: Record<string, PieceType> = {
  TG: 'k',
  S: 'a',
  T: 'b',
  M: 'n',
  X: 'r',
  P: 'c',
  B: 'p',
  C: 'p', // Chốt alias
};

const FILE_LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];

/**
 * Đổi tọa độ sang ICCS chuẩn Cờ Tướng:
 * Cột 0..8 -> a..i, Hàng 9..0 -> 0..9 (Đỏ ở dưới là rank 0, Đen ở trên là rank 9).
 */
export function moveToIccs(move: Move): string {
  const fFile = FILE_LETTERS[move.from.col];
  const fRank = 9 - move.from.row;
  const tFile = FILE_LETTERS[move.to.col];
  const tRank = 9 - move.to.row;
  return `${fFile}${fRank}${tFile}${tRank}`;
}

export function iccsToMove(board: Board, iccs: string): Move | null {
  const clean = iccs.trim().toLowerCase();
  if (!/^[a-i][0-9][a-i][0-9]$/.test(clean)) return null;
  const fromCol = FILE_LETTERS.indexOf(clean[0]);
  const fromRow = 9 - Number(clean[1]);
  const toCol = FILE_LETTERS.indexOf(clean[2]);
  const toRow = 9 - Number(clean[3]);
  const piece = board[fromRow]?.[fromCol];
  if (!piece) return null;
  return {
    from: { row: fromRow, col: fromCol },
    to: { row: toRow, col: toCol },
    captured: board[toRow]?.[toCol] ?? null,
  };
}

/**
 * Chuyển cột (0..8) sang số lộ chuẩn Cờ Tướng (1..9) theo góc nhìn của bên `side`:
 * - Bên Tiên (Đỏ, ở dưới): cột 8 là lộ 1, cột 0 là lộ 9 => 9 - col
 * - Bên Hậu (Đen, ở trên): cột 0 là lộ 1, cột 8 là lộ 9 => col + 1
 */
export function colToFileNumber(col: number, side: Side): number {
  return side === 'r' ? 9 - col : col + 1;
}

export function fileNumberToCol(fileNum: number, side: Side): number {
  return side === 'r' ? 9 - fileNum : fileNum - 1;
}

/**
 * Định dạng nước đi sang ký hiệu Cờ Tướng chuẩn Việt Nam:
 * VD: P2-5 (Pháo 2 bình 5), M8.7 (Mã 8 tấn 7), X9.1 (Xe 9 tấn 1),
 * B7.1 (Binh 7 tấn 1), T3.5 (Tượng 3 tấn 5), S4.5 (Sĩ 4 tấn 5),
 * Xt.2 (Xe trước tấn 2), Bs-5 (Binh sau bình 5).
 */
export function formatVietnameseNotation(board: Board, move: Move): string {
  const piece = board[move.from.row][move.from.col];
  if (!piece) return moveToIccs(move);

  const { side, type } = piece;
  const prefix = PIECE_VIET_PREFIX[type];
  const fromFile = colToFileNumber(move.from.col, side);
  const toFile = colToFileNumber(move.to.col, side);

  // Kiểm tra có nhiều hơn 1 quân cùng loại trên cùng 1 cột dọc hay không
  const sameFileRows: number[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) {
    const p = board[r][move.from.col];
    if (p && p.side === side && p.type === type) {
      sameFileRows.push(r);
    }
  }

  // Sắp xếp theo thứ tự từ "trước" (gần địch hơn) đến "sau" (gần nhà hơn)
  // Đỏ tiến lên (row giảm) => row nhỏ là trước; Đen tiến xuống (row tăng) => row lớn là trước
  sameFileRows.sort((a, b) => (side === 'r' ? a - b : b - a));

  let piecePart = `${prefix}${fromFile}`;
  if (sameFileRows.length === 2 && type !== 'a' && type !== 'b') {
    const idx = sameFileRows.indexOf(move.from.row);
    piecePart = `${prefix}${idx === 0 ? 't' : 's'}`;
  } else if (sameFileRows.length >= 3) {
    const idx = sameFileRows.indexOf(move.from.row);
    const posChar = idx === 0 ? 't' : idx === sameFileRows.length - 1 ? 's' : 'g';
    piecePart = `${prefix}${posChar}`;
  }

  const dr = move.to.row - move.from.row;
  let action: '.' | '/' | '-';
  if (dr === 0) {
    action = '-'; // Bình (ngang)
  } else if ((side === 'r' && dr < 0) || (side === 'b' && dr > 0)) {
    action = '.'; // Tấn (tiến)
  } else {
    action = '/'; // Thoái (lùi)
  }

  // Với quân đi thẳng (k, r, c, p) khi tấn/thoái -> số bước; khi bình hoặc quân đi chéo (a, b, n) -> lộ đích
  const isLinearPiece = type === 'k' || type === 'r' || type === 'c' || type === 'p';
  const targetNum = isLinearPiece && action !== '-' ? Math.abs(dr) : toFile;

  return `${piecePart}${action}${targetNum}`;
}

/**
 * Giải mã 1 nước đi từ ký hiệu chuẩn Việt Nam (vd `P2-5`, `M8.7`, `Xt.2`) HOẶC ICCS (`h2e2`)
 * trên thế cờ hiện tại.
 */
export function parseNotationMove(board: Board, side: Side, token: string): Move | null {
  const clean = token.trim().replace(/[+#!?]+$/g, '');
  if (!clean) return null;

  // 1. Thử ICCS trước (vd h2e2)
  if (/^[a-i][0-9][a-i][0-9]$/i.test(clean)) {
    const candidate = iccsToMove(board, clean);
    if (!candidate) return null;
    const legal = generateLegalMoves(board, side);
    return (
      legal.find(
        (m) =>
          m.from.row === candidate.from.row &&
          m.from.col === candidate.from.col &&
          m.to.row === candidate.to.row &&
          m.to.col === candidate.to.col,
      ) ?? null
    );
  }

  // 2. So khớp trực tiếp với tất cả nước đi hợp lệ đã format theo chuẩn Việt Nam
  const normalized = clean
    .replace(/\+/g, '.')
    .replace(/=/g, '-')
    .replace(/–/g, '-')
    .replace(/—/g, '-');

  const legal = generateLegalMoves(board, side);
  for (const m of legal) {
    const formatted = formatVietnameseNotation(board, m);
    if (formatted.toLowerCase() === normalized.toLowerCase()) {
      return m;
    }
  }

  // 3. Dự phòng: phân tích lỏng (vd B7.1 hoặc C7.1)
  const match = normalized.match(/^(Tg|[STXPMBC])([1-9tsg])([./-])([1-9])$/i);
  if (!match) return null;
  const [, rawPrefix, posToken, action, targetDigit] = match;
  const targetType = VIET_PREFIX_TO_TYPE[rawPrefix.toUpperCase()];
  if (!targetType) return null;

  for (const m of legal) {
    const p = board[m.from.row][m.from.col];
    if (!p || p.type !== targetType) continue;
    const fmt = formatVietnameseNotation(board, m);
    const fmtMatch = fmt.match(/^(Tg|[STXPMB])([1-9tsg])([./-])([1-9])$/i);
    if (!fmtMatch) continue;
    if (
      fmtMatch[2].toLowerCase() === posToken.toLowerCase() &&
      fmtMatch[3] === action &&
      fmtMatch[4] === targetDigit
    ) {
      return m;
    }
  }

  return null;
}
