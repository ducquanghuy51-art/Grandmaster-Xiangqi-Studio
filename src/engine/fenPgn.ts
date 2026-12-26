import type { Board, MoveRecord, Side } from './types';
import {
  INITIAL_FEN,
  applyMove,
  boardToFen,
  getCheckInfo,
  oppositeSide,
  parseFen,
} from './xiangqi';
import { formatVietnameseNotation, moveToIccs, parseNotationMove } from './notation';

export interface PgnExportMeta {
  event?: string;
  date?: string;
  redName?: string;
  blackName?: string;
  result?: string;
  opening?: string;
  startFen?: string;
}

export function exportPgn(records: MoveRecord[], meta: PgnExportMeta = {}): string {
  const today = new Date();
  const dateStr =
    meta.date ??
    `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

  const lines: string[] = [
    `[Game "Chinese Chess"]`,
    `[Event "${meta.event ?? 'Grandmaster Xiangqi Studio'}"]`,
    `[Date "${dateStr}"]`,
    `[Red "${meta.redName ?? 'Bên Tiên'}"]`,
    `[Black "${meta.blackName ?? 'Bên Hậu'}"]`,
    `[Result "${meta.result ?? '*'}"]`,
  ];

  if (meta.opening) {
    lines.push(`[Opening "${meta.opening}"]`);
  }
  if (meta.startFen && meta.startFen !== INITIAL_FEN) {
    lines.push(`[FEN "${meta.startFen}"]`);
  }

  lines.push('');

  const moveTokens: string[] = [];
  for (let i = 0; i < records.length; i += 2) {
    const moveNum = Math.floor(i / 2) + 1;
    const redMove = records[i];
    const blackMove = records[i + 1];
    if (blackMove) {
      moveTokens.push(`${moveNum}. ${redMove.notation} ${blackMove.notation}`);
    } else {
      moveTokens.push(`${moveNum}. ${redMove.notation}`);
    }
  }

  if (meta.result && meta.result !== '*') {
    moveTokens.push(meta.result);
  }

  lines.push(moveTokens.join(' '));
  return lines.join('\n').trim();
}

export interface ImportedPgnResult {
  startFen: string;
  startBoard: Board;
  startTurn: Side;
  records: MoveRecord[];
  headers: Record<string, string>;
}

export function importPgn(
  pgnText: string,
): { ok: true; data: ImportedPgnResult } | { ok: false; error: string } {
  const trimmed = pgnText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Nội dung PGN không được để trống.' };
  }

  const headers: Record<string, string> = {};
  const headerRegex = /^\s*\[([A-Za-z0-9_]+)\s+"([^"]*)"\]\s*$/gm;
  let match: RegExpExecArray | null;
  while ((match = headerRegex.exec(trimmed)) !== null) {
    headers[match[1]] = match[2];
  }

  const startFen = headers.FEN ? headers.FEN.trim() : INITIAL_FEN;
  const parsedStart = parseFen(startFen);
  if (!parsedStart.ok) {
    return { ok: false, error: `FEN trong PGN không hợp lệ: ${parsedStart.error}` };
  }

  // Strip headers, comments {...}, semicolon comments, and parenthetical variations
  const moveSection = trimmed
    .replace(/^\s*\[[^\]]*\]\s*$/gm, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/;[^\n]*/g, ' ')
    .replace(/\([^)]*\)/g, ' ');

  const rawTokens = moveSection
    .split(/\s+/)
    .map((t) => t.replace(/^\d+\.+/, '').trim())
    .filter((t) => t.length > 0 && !['1-0', '0-1', '1/2-1/2', '*'].includes(t));

  let currentBoard = parsedStart.data.board;
  let currentTurn: Side = parsedStart.data.turn;
  let halfMoveClock = parsedStart.data.halfMoveClock;
  let fullMoveNumber = parsedStart.data.fullMoveNumber;
  const records: MoveRecord[] = [];

  for (let i = 0; i < rawTokens.length; i++) {
    const token = rawTokens[i];
    const move = parseNotationMove(currentBoard, currentTurn, token);
    if (!move) {
      return {
        ok: false,
        error: `Không thể đọc hoặc nước đi không hợp lệ "${token}" tại nước thứ ${i + 1}.`,
      };
    }

    const notation = formatVietnameseNotation(currentBoard, move);
    const iccs = moveToIccs(move);
    const { board: nextBoard, captured } = applyMove(currentBoard, move);
    const nextTurn = oppositeSide(currentTurn);
    halfMoveClock = captured ? 0 : halfMoveClock + 1;
    if (currentTurn === 'b') fullMoveNumber++;

    const checkInfo = getCheckInfo(nextBoard, nextTurn);
    const fenAfter = boardToFen(nextBoard, nextTurn, halfMoveClock, fullMoveNumber);

    records.push({
      ply: i + 1,
      side: currentTurn,
      move: { ...move, captured },
      notation,
      iccs,
      fenAfter,
      timestampMs: 0,
      elapsedTotalMs: 0,
      inCheck: checkInfo.inCheck,
      checkAttackers: checkInfo.attackers,
    });

    currentBoard = nextBoard;
    currentTurn = nextTurn;
  }

  return {
    ok: true,
    data: {
      startFen,
      startBoard: parsedStart.data.board,
      startTurn: parsedStart.data.turn,
      records,
      headers,
    },
  };
}
