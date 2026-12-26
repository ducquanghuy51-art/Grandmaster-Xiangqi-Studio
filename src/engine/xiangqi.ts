import type {
  Board,
  CheckAttacker,
  CheckInfo,
  Coord,
  GameStatus,
  Move,
  Piece,
  PieceType,
  Side,
} from './types';

export const BOARD_ROWS = 10;
export const BOARD_COLS = 9;

export const INITIAL_FEN =
  'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1';

export function oppositeSide(side: Side): Side {
  return side === 'r' ? 'b' : 'r';
}

export function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS;
}

export function inPalace(row: number, col: number, side: Side): boolean {
  if (col < 3 || col > 5) return false;
  return side === 'r' ? row >= 7 && row <= 9 : row >= 0 && row <= 2;
}

export function isOnOwnSide(row: number, side: Side): boolean {
  return side === 'r' ? row >= 5 : row <= 4;
}

export function hasCrossedRiver(row: number, side: Side): boolean {
  return side === 'r' ? row <= 4 : row >= 5;
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: BOARD_COLS }, () => null),
  );
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export type FenDialect = 'ucci' | 'wxf';

export function pieceToFenChar(piece: Piece, dialect: FenDialect = 'ucci'): string {
  let ch: string = piece.type;
  if (dialect === 'wxf') {
    if (piece.type === 'b') ch = 'e';
    else if (piece.type === 'n') ch = 'h';
  }
  return piece.side === 'r' ? ch.toUpperCase() : ch;
}

/**
 * Hỗ trợ đầy đủ cả chuẩn UCCI/Pikafish (K A B N R C P)
 * lẫn chuẩn WXF/Xiangqi.com (G/K A E H R C P).
 */
export function fenCharToPiece(ch: string): Piece | null {
  const lower = ch.toLowerCase();
  let type: PieceType | null = null;
  if (lower === 'k' || lower === 'g') type = 'k';
  else if (lower === 'a') type = 'a';
  else if (lower === 'b' || lower === 'e') type = 'b';
  else if (lower === 'n' || lower === 'h') type = 'n';
  else if (lower === 'r') type = 'r';
  else if (lower === 'c') type = 'c';
  else if (lower === 'p') type = 'p';
  if (!type) return null;
  const side: Side = ch === ch.toUpperCase() ? 'r' : 'b';
  return { side, type };
}

const VALID_ADVISOR_RED = new Set(['7,3', '7,5', '8,4', '9,3', '9,5']);
const VALID_ADVISOR_BLACK = new Set(['0,3', '0,5', '1,4', '2,3', '2,5']);
const VALID_ELEPHANT_RED = new Set(['5,2', '5,6', '7,0', '7,4', '7,8', '9,2', '9,6']);
const VALID_ELEPHANT_BLACK = new Set(['0,2', '0,6', '2,0', '2,4', '2,8', '4,2', '4,6']);

const MAX_PIECE_COUNT: Record<PieceType, number> = {
  k: 1,
  a: 2,
  b: 2,
  n: 2,
  r: 2,
  c: 2,
  p: 5,
};

const PIECE_VN_NAME: Record<PieceType, string> = {
  k: 'Tướng',
  a: 'Sĩ',
  b: 'Tượng',
  n: 'Mã',
  r: 'Xe',
  c: 'Pháo',
  p: 'Tốt',
};

export interface ParsedFen {
  board: Board;
  turn: Side;
  halfMoveClock: number;
  fullMoveNumber: number;
  /** Các nước đi ICCS nối tiếp nếu chuỗi FEN có phần `moves ...` chuẩn UCCI */
  trailingMoves?: string[];
}

export function parseFen(fen: string): { ok: true; data: ParsedFen } | { ok: false; error: string } {
  let trimmed = fen.trim();
  if (!trimmed) {
    return { ok: false, error: 'Chuỗi FEN không được để trống.' };
  }

  // Cho phép dán nguyên dòng UCCI: "position fen <fen> moves ..." hoặc "fen <fen>"
  trimmed = trimmed.replace(/^position\s+/i, '').replace(/^fen\s+/i, '').trim();

  // Tách phần `moves ...` nếu có (chuẩn UCCI)
  let trailingMoves: string[] | undefined;
  const movesMatch = trimmed.match(/\s+moves\s+(.+)$/i);
  if (movesMatch) {
    trailingMoves = movesMatch[1].trim().split(/\s+/).filter(Boolean);
    trimmed = trimmed.slice(0, movesMatch.index).trim();
  }

  const parts = trimmed.split(/\s+/);
  const rows = parts[0].split('/');
  if (rows.length !== BOARD_ROWS) {
    return {
      ok: false,
      error: `FEN Cờ Tướng phải có đúng 10 hàng (hiện có ${rows.length} hàng).`,
    };
  }

  const board = createEmptyBoard();
  const counts: Record<Side, Record<PieceType, number>> = {
    r: { k: 0, a: 0, b: 0, n: 0, r: 0, c: 0, p: 0 },
    b: { k: 0, a: 0, b: 0, n: 0, r: 0, c: 0, p: 0 },
  };

  for (let r = 0; r < BOARD_ROWS; r++) {
    let col = 0;
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '9') {
        col += Number(ch);
      } else {
        const piece = fenCharToPiece(ch);
        if (!piece) {
          return {
            ok: false,
            error: `Ký tự quân cờ không hợp lệ "${ch}" tại hàng ${r + 1}. Chấp nhận K/G, A, B/E, N/H, R, C, P.`,
          };
        }
        if (col >= BOARD_COLS) {
          return { ok: false, error: `Hàng ${r + 1} vượt quá 9 cột.` };
        }

        const sideLabel = piece.side === 'r' ? 'Đỏ' : 'Đen';
        const posKey = `${r},${col}`;

        // Kiểm tra vị trí hợp lệ tuyệt đối theo luật Cờ Tướng
        if (piece.type === 'k' && !inPalace(r, col, piece.side)) {
          return {
            ok: false,
            error: `Tướng ${sideLabel} tại hàng ${r + 1}, cột ${col + 1} nằm ngoài Cửu cung.`,
          };
        }
        if (piece.type === 'a') {
          const validSet = piece.side === 'r' ? VALID_ADVISOR_RED : VALID_ADVISOR_BLACK;
          if (!validSet.has(posKey)) {
            return {
              ok: false,
              error: `Sĩ ${sideLabel} tại hàng ${r + 1}, cột ${col + 1} không nằm trên điểm chéo hợp lệ trong Cửu cung.`,
            };
          }
        }
        if (piece.type === 'b') {
          const validSet = piece.side === 'r' ? VALID_ELEPHANT_RED : VALID_ELEPHANT_BLACK;
          if (!validSet.has(posKey)) {
            return {
              ok: false,
              error: `Tượng ${sideLabel} tại hàng ${r + 1}, cột ${col + 1} không nằm đúng 7 điểm Tượng hợp lệ bên phần sân nhà.`,
            };
          }
        }
        if (piece.type === 'p') {
          if (piece.side === 'r') {
            if (r > 6) {
              return {
                ok: false,
                error: `Binh Đỏ tại hàng ${r + 1} không thể đứng lùi sau hàng xuất phát (hàng 7).`,
              };
            }
            if (r >= 5 && col % 2 !== 0) {
              return {
                ok: false,
                error: `Binh Đỏ chưa qua sông (hàng ${r + 1}, cột ${col + 1}) chỉ được đứng trên lộ lẻ (1, 3, 5, 7, 9).`,
              };
            }
          } else {
            if (r < 3) {
              return {
                ok: false,
                error: `Tốt Đen tại hàng ${r + 1} không thể đứng lùi sau hàng xuất phát (hàng 4).`,
              };
            }
            if (r <= 4 && col % 2 !== 0) {
              return {
                ok: false,
                error: `Tốt Đen chưa qua sông (hàng ${r + 1}, cột ${col + 1}) chỉ được đứng trên lộ lẻ (1, 3, 5, 7, 9).`,
              };
            }
          }
        }

        counts[piece.side][piece.type]++;
        if (counts[piece.side][piece.type] > MAX_PIECE_COUNT[piece.type]) {
          return {
            ok: false,
            error: `Bên ${sideLabel} vượt quá số lượng quân ${PIECE_VN_NAME[piece.type]} tối đa (${MAX_PIECE_COUNT[piece.type]}).`,
          };
        }

        board[r][col] = piece;
        col++;
      }
    }
    if (col !== BOARD_COLS) {
      return {
        ok: false,
        error: `Hàng ${r + 1} không đủ 9 cột (chỉ có ${col} cột).`,
      };
    }
  }

  if (counts.r.k !== 1 || counts.b.k !== 1) {
    return {
      ok: false,
      error: `Mỗi bên phải có đúng 1 quân Tướng (Đỏ: ${counts.r.k}, Đen: ${counts.b.k}).`,
    };
  }

  const turnRaw = (parts[1] || 'w').toLowerCase();
  let turn: Side = 'r';
  if (turnRaw === 'w' || turnRaw === 'r') {
    turn = 'r';
  } else if (turnRaw === 'b') {
    turn = 'b';
  } else {
    return { ok: false, error: `Lượt đi không hợp lệ "${parts[1]}" (chấp nhận w, r hoặc b).` };
  }

  // Hỗ trợ cả FEN 6 trường (`... w - - 0 1`) và FEN 4 trường rút gọn (`... w 0 1`)
  let halfMoveClock = 0;
  let fullMoveNumber = 1;
  if (parts.length >= 6) {
    const h = Number(parts[4]);
    const f = Number(parts[5]);
    if (Number.isNaN(h) || h < 0 || Number.isNaN(f) || f < 1) {
      return { ok: false, error: 'Bộ đếm nước đi (halfmove/fullmove) trong FEN không hợp lệ.' };
    }
    halfMoveClock = Math.floor(h);
    fullMoveNumber = Math.floor(f);
  } else if (parts.length === 4 && parts[2] !== '-' && parts[3] !== '-') {
    const h = Number(parts[2]);
    const f = Number(parts[3]);
    if (!Number.isNaN(h) && h >= 0) halfMoveClock = Math.floor(h);
    if (!Number.isNaN(f) && f >= 1) fullMoveNumber = Math.floor(f);
  }

  // Kiểm tra Lộ Mặt Tướng (2 Tướng đối mặt trực tiếp không có quân chắn)
  if (areGeneralsFacing(board)) {
    return {
      ok: false,
      error: 'Thế cờ vi phạm luật Lộ Mặt Tướng: hai quân Tướng đang đối mặt trực tiếp không có quân chắn.',
    };
  }

  return {
    ok: true,
    data: { board, turn, halfMoveClock, fullMoveNumber, trailingMoves },
  };
}

export function createInitialBoard(): Board {
  const parsed = parseFen(INITIAL_FEN);
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.data.board;
}

export function boardToFen(
  board: Board,
  turn: Side,
  halfMoveClock = 0,
  fullMoveNumber = 1,
  dialect: FenDialect = 'ucci',
): string {
  const rowStrings: string[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) {
    let empty = 0;
    let str = '';
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = board[r][c];
      if (!p) {
        empty++;
      } else {
        if (empty > 0) {
          str += String(empty);
          empty = 0;
        }
        str += pieceToFenChar(p, dialect);
      }
    }
    if (empty > 0) str += String(empty);
    rowStrings.push(str);
  }
  const turnChar = turn === 'r' ? (dialect === 'wxf' ? 'r' : 'w') : 'b';
  return `${rowStrings.join('/')} ${turnChar} - - ${halfMoveClock} ${fullMoveNumber}`;
}

/**
 * Đối xứng trái-phải (Horizontal Mirror) một chuỗi Xiangqi FEN.
 * Rất hữu ích khi luyện khai cuộc và tàn cuộc ở cả hai cánh trái/phải.
 */
export function mirrorFen(fen: string, dialect: FenDialect = 'ucci'): string | null {
  const parsed = parseFen(fen);
  if (!parsed.ok) return null;
  const mirrored = parsed.data.board.map((row) => [...row].reverse());
  return boardToFen(
    mirrored,
    parsed.data.turn,
    parsed.data.halfMoveClock,
    parsed.data.fullMoveNumber,
    dialect,
  );
}

/**
 * Đảo bên Tiên/Hậu (Vertical Color Swap) một chuỗi Xiangqi FEN:
 * Đỏ thành Đen, Đen thành Đỏ, lật bàn cờ 180 độ và đổi lượt đi.
 */
export function swapSidesFen(fen: string, dialect: FenDialect = 'ucci'): string | null {
  const parsed = parseFen(fen);
  if (!parsed.ok) return null;
  const swapped: Board = createEmptyBoard();
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = parsed.data.board[r][c];
      if (p) {
        swapped[BOARD_ROWS - 1 - r][BOARD_COLS - 1 - c] = {
          side: oppositeSide(p.side),
          type: p.type,
        };
      }
    }
  }
  return boardToFen(
    swapped,
    oppositeSide(parsed.data.turn),
    parsed.data.halfMoveClock,
    parsed.data.fullMoveNumber,
    dialect,
  );
}

export function getPositionKey(board: Board, turn: Side): string {
  let key = turn;
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = board[r][c];
      key += p ? pieceToFenChar(p) : '.';
    }
  }
  return key;
}

export function findGeneral(board: Board, side: Side): Coord | null {
  const rowStart = side === 'r' ? 7 : 0;
  const rowEnd = side === 'r' ? 9 : 2;
  for (let r = rowStart; r <= rowEnd; r++) {
    for (let c = 3; c <= 5; c++) {
      const p = board[r][c];
      if (p && p.side === side && p.type === 'k') {
        return { row: r, col: c };
      }
    }
  }
  // Fallback scan whole board just in case
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = board[r][c];
      if (p && p.side === side && p.type === 'k') {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

/**
 * Luật Lộ Mặt Tướng (Flying General):
 * Trả về true nếu 2 Tướng đứng cùng 1 cột dọc và không có quân nào chắn ở giữa.
 */
export function areGeneralsFacing(board: Board): boolean {
  const redK = findGeneral(board, 'r');
  const blackK = findGeneral(board, 'b');
  if (!redK || !blackK) return false;
  if (redK.col !== blackK.col) return false;
  const col = redK.col;
  const minR = Math.min(redK.row, blackK.row);
  const maxR = Math.max(redK.row, blackK.row);
  for (let r = minR + 1; r < maxR; r++) {
    if (board[r][col] !== null) return false;
  }
  return true;
}

/**
 * Kiểm tra chi tiết trạng thái Chiếu Tướng cho bên `side`.
 * Trả về danh sách tất cả quân địch đang chiếu và tọa độ quân làm ngòi Pháo (nếu chiếu bằng Pháo).
 */
export function getCheckInfo(board: Board, side: Side): CheckInfo {
  const generalPos = findGeneral(board, side);
  if (!generalPos) {
    return { inCheck: false, generalPos: null, attackers: [] };
  }

  const enemy = oppositeSide(side);
  const attackers: CheckAttacker[] = [];
  const { row: kr, col: kc } = generalPos;

  // 1. Orthogonal rays: Rook, Cannon (+ mount), and enemy General facing
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (const [dr, dc] of dirs) {
    let r = kr + dr;
    let c = kc + dc;
    let firstBlocker: Coord | null = null;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (!firstBlocker) {
          if (p.side === enemy && (p.type === 'r' || p.type === 'k')) {
            attackers.push({ from: { row: r, col: c }, piece: p });
          }
          firstBlocker = { row: r, col: c };
        } else {
          if (p.side === enemy && p.type === 'c') {
            attackers.push({
              from: { row: r, col: c },
              piece: p,
              mount: firstBlocker,
            });
          }
          break;
        }
      }
      r += dr;
      c += dc;
    }
  }

  // 2. Horse attacks (check from enemy horse to general, ensuring horse's leg is NOT blocked)
  // From general (kr, kc), an enemy horse at (kr + hr, kc + hc) attacks general via leg at (kr + hr - sign/step)
  // Specifically, horse moves (dr, dc) with leg at (hr + legDr, hc + legDc):
  const horseChecks: Array<[number, number, number, number]> = [
    // [horseOffsetR, horseOffsetC, legOffsetFromGeneralR, legOffsetFromGeneralC]
    [-2, -1, -1, -1],
    [-2, 1, -1, 1],
    [2, -1, 1, -1],
    [2, 1, 1, 1],
    [-1, -2, -1, -1],
    [1, -2, 1, -1],
    [-1, 2, -1, 1],
    [1, 2, 1, 1],
  ];

  for (const [hr, hc, lr, lc] of horseChecks) {
    const r = kr + hr;
    const c = kc + hc;
    if (!inBounds(r, c)) continue;
    const p = board[r][c];
    if (p && p.side === enemy && p.type === 'n') {
      // Horse's leg is orthogonal neighbor of horse toward general:
      // Actually: if horse at (r, c) jumps to (kr, kc):
      // dr = kr - r, dc = kc - c.
      // If |dr| == 2, leg is (r + dr/2, c).
      // If |dc| == 2, leg is (r, c + dc/2).
      const legR = Math.abs(hr) === 2 ? r + (kr - r) / 2 : r;
      const legC = Math.abs(hc) === 2 ? c + (kc - c) / 2 : c;
      // Sanity check against lr/lc: let's trust exact formula (legR, legC)
      void lr;
      void lc;
      if (board[legR][legC] === null) {
        attackers.push({ from: { row: r, col: c }, piece: p });
      }
    }
  }

  // 3. Soldier attacks:
  // If side === 'r', enemy is Black ('b'). Black soldiers move DOWN (+1 row), and after crossing river (row >= 5) move left/right.
  // So a Black soldier attacks Red general (kr, kc) from (kr - 1, kc), or from (kr, kc - 1) / (kr, kc + 1) (since Red palace is row 7..9 >= 5, Black soldiers there have already crossed river!).
  // If side === 'b', enemy is Red ('r'). Red soldiers move UP (-1 row), and in Black palace (row 0..2 <= 4) also left/right.
  const pawnForwardSourceRow = side === 'r' ? kr - 1 : kr + 1;
  const pawnPositions: Coord[] = [
    { row: pawnForwardSourceRow, col: kc },
    { row: kr, col: kc - 1 },
    { row: kr, col: kc + 1 },
  ];
  for (const pos of pawnPositions) {
    if (!inBounds(pos.row, pos.col)) continue;
    const p = board[pos.row][pos.col];
    if (p && p.side === enemy && p.type === 'p') {
      // Horizontal attack requires soldier to have crossed river
      if (pos.row === kr && !hasCrossedRiver(pos.row, enemy)) continue;
      attackers.push({ from: pos, piece: p });
    }
  }

  return {
    inCheck: attackers.length > 0,
    generalPos,
    attackers,
  };
}

export function isInCheck(board: Board, side: Side): boolean {
  return getCheckInfo(board, side).inCheck;
}

export function generatePseudoLegalMovesForSquare(
  board: Board,
  row: number,
  col: number,
): Move[] {
  const piece = board[row][col];
  if (!piece) return [];

  const moves: Move[] = [];
  const { side, type } = piece;

  const tryAdd = (tr: number, tc: number) => {
    if (!inBounds(tr, tc)) return;
    const target = board[tr][tc];
    if (target && target.side === side) return;
    moves.push({
      from: { row, col },
      to: { row: tr, col: tc },
      captured: target,
    });
  };

  switch (type) {
    case 'k': {
      const steps = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of steps) {
        const nr = row + dr;
        const nc = col + dc;
        if (inPalace(nr, nc, side)) {
          tryAdd(nr, nc);
        }
      }
      break;
    }

    case 'a': {
      const steps = [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ];
      for (const [dr, dc] of steps) {
        const nr = row + dr;
        const nc = col + dc;
        if (inPalace(nr, nc, side)) {
          tryAdd(nr, nc);
        }
      }
      break;
    }

    case 'b': {
      const steps = [
        [-2, -2],
        [-2, 2],
        [2, -2],
        [2, 2],
      ];
      for (const [dr, dc] of steps) {
        const nr = row + dr;
        const nc = col + dc;
        if (!inBounds(nr, nc) || !isOnOwnSide(nr, side)) continue;
        // Cản mắt Tượng
        const eyeR = row + dr / 2;
        const eyeC = col + dc / 2;
        if (board[eyeR][eyeC] !== null) continue;
        tryAdd(nr, nc);
      }
      break;
    }

    case 'n': {
      const jumps: Array<[number, number, number, number]> = [
        [-2, -1, -1, 0],
        [-2, 1, -1, 0],
        [2, -1, 1, 0],
        [2, 1, 1, 0],
        [-1, -2, 0, -1],
        [1, -2, 0, -1],
        [-1, 2, 0, 1],
        [1, 2, 0, 1],
      ];
      for (const [dr, dc, legDr, legDc] of jumps) {
        const nr = row + dr;
        const nc = col + dc;
        if (!inBounds(nr, nc)) continue;
        // Cản chân Mã
        if (board[row + legDr][col + legDc] !== null) continue;
        tryAdd(nr, nc);
      }
      break;
    }

    case 'r': {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        let nr = row + dr;
        let nc = col + dc;
        while (inBounds(nr, nc)) {
          const target = board[nr][nc];
          if (!target) {
            moves.push({ from: { row, col }, to: { row: nr, col: nc }, captured: null });
          } else {
            if (target.side !== side) {
              moves.push({ from: { row, col }, to: { row: nr, col: nc }, captured: target });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }

    case 'c': {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        let nr = row + dr;
        let nc = col + dc;
        let jumped = false;
        while (inBounds(nr, nc)) {
          const target = board[nr][nc];
          if (!jumped) {
            if (!target) {
              moves.push({ from: { row, col }, to: { row: nr, col: nc }, captured: null });
            } else {
              jumped = true;
            }
          } else {
            if (target) {
              if (target.side !== side) {
                moves.push({ from: { row, col }, to: { row: nr, col: nc }, captured: target });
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

    case 'p': {
      const forward = side === 'r' ? -1 : 1;
      tryAdd(row + forward, col);
      if (hasCrossedRiver(row, side)) {
        tryAdd(row, col - 1);
        tryAdd(row, col + 1);
      }
      break;
    }
  }

  return moves;
}

export function applyMove(board: Board, move: Move): { board: Board; captured: Piece | null } {
  const next = cloneBoard(board);
  const piece = next[move.from.row][move.from.col];
  const captured = next[move.to.row][move.to.col];
  next[move.to.row][move.to.col] = piece;
  next[move.from.row][move.from.col] = null;
  return { board: next, captured };
}

export function isMoveLegal(board: Board, move: Move): boolean {
  const piece = board[move.from.row][move.from.col];
  if (!piece) return false;
  const { board: next } = applyMove(board, move);
  if (areGeneralsFacing(next)) return false;
  if (isInCheck(next, piece.side)) return false;
  return true;
}

export function getLegalMovesForSquare(board: Board, row: number, col: number): Move[] {
  const pseudo = generatePseudoLegalMovesForSquare(board, row, col);
  return pseudo.filter((m) => isMoveLegal(board, m));
}

export function generateLegalMoves(board: Board, side: Side): Move[] {
  const legal: Move[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = board[r][c];
      if (p && p.side === side) {
        const pseudo = generatePseudoLegalMovesForSquare(board, r, c);
        for (const m of pseudo) {
          if (isMoveLegal(board, m)) {
            legal.push(m);
          }
        }
      }
    }
  }
  return legal;
}

export function isInsufficientMaterial(board: Board): boolean {
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = board[r][c];
      if (!p) continue;
      if (p.type === 'r' || p.type === 'c' || p.type === 'n' || p.type === 'p') {
        return false;
      }
    }
  }
  return true;
}

export function evaluateGameStatus(
  board: Board,
  turn: Side,
  positionKeys: string[],
  halfMoveClock: number,
  recentChecks: { side: Side; gaveCheck: boolean }[],
): GameStatus {
  const legalMoves = generateLegalMoves(board, turn);
  const inCheck = isInCheck(board, turn);
  const winner = oppositeSide(turn);
  const winnerLabel = winner === 'r' ? 'Bên Tiên (Đỏ)' : 'Bên Hậu (Đen)';

  if (legalMoves.length === 0) {
    if (inCheck) {
      return {
        over: true,
        winner,
        reason: 'checkmate',
        perpetualCheckWarning: null,
        message: `Chiếu bí (Sát cuộc)! ${winnerLabel} giành chiến thắng.`,
      };
    }
    // Trong Cờ Tướng, hết nước đi hợp lệ (Khốn bí) bị xử THUA!
    return {
      over: true,
      winner,
      reason: 'stalemate',
      perpetualCheckWarning: null,
      message: `Khốn bí (Hết nước đi)! Theo luật Cờ Tướng, ${winnerLabel} chiến thắng.`,
    };
  }

  if (isInsufficientMaterial(board)) {
    return {
      over: true,
      winner: 'draw',
      reason: 'draw_insufficient',
      perpetualCheckWarning: null,
      message: 'Hòa cờ do hai bên không còn lực lượng công sát.',
    };
  }

  if (halfMoveClock >= 120) {
    return {
      over: true,
      winner: 'draw',
      reason: 'draw_sixty_move',
      perpetualCheckWarning: null,
      message: 'Hòa cờ theo luật 60 hiệp liên tiếp không ăn quân.',
    };
  }

  // Kiểm tra lặp lại thế cờ & Cảnh báo Trường chiếu (Perpetual Check)
  const currentKey = positionKeys[positionKeys.length - 1];
  let repetitions = 0;
  if (currentKey) {
    for (const k of positionKeys) {
      if (k === currentKey) repetitions++;
    }
  }

  // Kiểm tra xem bên vừa đi có đang chiếu liên tiếp trong 4 nước gần nhất của họ không
  const lastMover = oppositeSide(turn);
  const lastMoverRecent = recentChecks.filter((rc) => rc.side === lastMover).slice(-3);
  const isPerpetualChecking =
    lastMoverRecent.length >= 3 && lastMoverRecent.every((rc) => rc.gaveCheck);

  if (repetitions >= 3 && isPerpetualChecking) {
    return {
      over: false,
      winner: null,
      reason: 'ongoing',
      perpetualCheckWarning: lastMover,
      message: `Cảnh báo luật chống Trường chiếu: ${lastMover === 'r' ? 'Bên Tiên' : 'Bên Hậu'} không được chiếu bất biến, cần đổi nước đi!`,
    };
  }

  if (repetitions >= 3) {
    return {
      over: true,
      winner: 'draw',
      reason: 'draw_repetition',
      perpetualCheckWarning: null,
      message: 'Hòa cờ do lặp lại thế cờ bất biến 3 lần.',
    };
  }

  return {
    over: false,
    winner: null,
    reason: 'ongoing',
    perpetualCheckWarning: isPerpetualChecking && repetitions >= 2 ? lastMover : null,
    message: '',
  };
}
