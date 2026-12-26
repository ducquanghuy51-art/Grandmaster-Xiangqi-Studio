import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_FEN,
  applyMove,
  areGeneralsFacing,
  boardToFen,
  createInitialBoard,
  evaluateGameStatus,
  generateLegalMoves,
  getCheckInfo,
  getLegalMovesForSquare,
  getPositionKey,
  mirrorFen,
  oppositeSide,
  parseFen,
  swapSidesFen,
} from './xiangqi';
import { formatVietnameseNotation, iccsToMove, moveToIccs, parseNotationMove } from './notation';
import { exportPgn, importPgn } from './fenPgn';
import { OPENING_CATALOG, detectOpening } from './openings';
import { detectTacticalMotifs } from './tactics';
import { ENDGAME_PRESETS } from './endgames';
import { searchBestMove } from './aiEngine';
import { contrastRatio, resolvePieceColors } from '../utils/colorContrast';

test('initial board setup has 32 pieces and 44 legal opening moves for Red', () => {
  const board = createInitialBoard();
  let count = 0;
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c]) count++;
    }
  }
  assert.equal(count, 32);
  const redMoves = generateLegalMoves(board, 'r');
  // Standard Xiangqi opening has exactly 44 legal moves for Red
  assert.equal(redMoves.length, 44);
  assert.equal(boardToFen(board, 'r'), INITIAL_FEN);
});

test('Flying General rule forbids exposing generals on same file without blocker', () => {
  // Red King at (9,4), Black King at (0,4), only Red Advisor at (8,4) between them
  const parsed = parseFen('4k4/9/9/9/9/9/9/9/4A4/4K4 w - - 0 1');
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(areGeneralsFacing(parsed.data.board), false);
  // Advisor at (8,4) cannot move away because it would expose Flying General!
  const advisorMoves = getLegalMovesForSquare(parsed.data.board, 8, 4);
  assert.equal(advisorMoves.length, 0);
});

test('Horse leg blocking and Elephant eye blocking + river boundary', () => {
  // Horse at (5,4) blocked on top (4,4) and left (5,3)
  const horseFen = parseFen('4k4/9/9/9/4p4/3pN4/9/9/9/3K5 w - - 0 1');
  assert.equal(horseFen.ok, true);
  if (!horseFen.ok) return;
  const horseMoves = getLegalMovesForSquare(horseFen.data.board, 5, 4);
  // Blocked UP (2 moves) and LEFT (2 moves) => only DOWN (2) and RIGHT (2) remain = 4 moves
  assert.equal(horseMoves.length, 4);

  // Red Elephant at (5,2) cannot cross river (row 3) and blocked on (6,3) by piece
  const eleFen = parseFen('4k4/9/9/9/9/2B6/3N5/9/9/3K5 w - - 0 1');
  assert.equal(eleFen.ok, true);
  if (!eleFen.ok) return;
  const eleMoves = getLegalMovesForSquare(eleFen.data.board, 5, 2);
  // Only (7,0) is legal: (3,0) & (3,4) cross river, (7,4) blocked by eye at (6,3)
  assert.equal(eleMoves.length, 1);
  assert.deepEqual(eleMoves[0].to, { row: 7, col: 0 });
});

test('Cannon check accurately identifies Cannon mount (ngòi Pháo)', () => {
  // Black King (0,4), Red Horse (2,4) as mount, Red Cannon (6,4)
  const parsed = parseFen('4k4/9/4N4/9/9/9/4C4/9/9/3K5 b - - 0 1');
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const info = getCheckInfo(parsed.data.board, 'b');
  assert.equal(info.inCheck, true);
  assert.equal(info.attackers.length, 1);
  assert.equal(info.attackers[0].piece.type, 'c');
  assert.deepEqual(info.attackers[0].from, { row: 6, col: 4 });
  assert.deepEqual(info.attackers[0].mount, { row: 2, col: 4 });
});

test('Mã Hậu Pháo endgame checkmate and tactical motif detection', () => {
  const preset = ENDGAME_PRESETS.find((e) => e.id === 'ma-hau-phao-kinh-dien');
  assert.ok(preset);
  const parsed = parseFen(preset.fen);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  // Move Red Horse (4,4) -> (2,3) = M5.6 (ICCS: e5d7)
  const move = parseNotationMove(parsed.data.board, 'r', 'M5.6');
  assert.ok(move, 'M5.6 must be a legal move');
  assert.equal(formatVietnameseNotation(parsed.data.board, move), 'M5.6');

  const { board: next } = applyMove(parsed.data.board, move);
  const status = evaluateGameStatus(next, 'b', [getPositionKey(next, 'b')], 1, []);
  assert.equal(status.over, true);
  assert.equal(status.reason, 'checkmate');
  assert.equal(status.winner, 'r');

  const motifs = detectTacticalMotifs(next, 'r', move);
  assert.ok(
    motifs.some((m) => m.id === 'ma-hau-phao'),
    'Should detect Mã Hậu Pháo motif',
  );
});

test('Stalemate (Khốn bí) is a loss in Xiangqi', () => {
  // Black King at (0,3) with NO legal moves, NOT in check:
  // Red King at (9,4) controls col 4 via Flying General, Red Rook at (1,8) controls row 1!
  const parsed = parseFen('3k5/8R/9/9/9/9/9/9/9/4K4 b - - 0 1');
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const checkInfo = getCheckInfo(parsed.data.board, 'b');
  assert.equal(checkInfo.inCheck, false);
  const status = evaluateGameStatus(parsed.data.board, 'b', [], 0, []);
  assert.equal(status.over, true);
  assert.equal(status.reason, 'stalemate');
  assert.equal(status.winner, 'r');
});

test('Vietnamese notation formatting & PGN export/import round-trip + Opening detection', () => {
  let board = createInitialBoard();
  const seq = ['P2-5', 'M8.7', 'M2.3', 'M2.3'];
  const iccsSeq: string[] = [];
  const records = [];
  let turn: 'r' | 'b' = 'r';

  for (let i = 0; i < seq.length; i++) {
    const mv = parseNotationMove(board, turn, seq[i]);
    assert.ok(mv, `Failed to parse ${seq[i]}`);
    assert.equal(formatVietnameseNotation(board, mv), seq[i]);
    const iccs = moveToIccs(mv);
    iccsSeq.push(iccs);
    const { board: next, captured } = applyMove(board, mv);
    turn = turn === 'r' ? 'b' : 'r';
    records.push({
      ply: i + 1,
      side: (turn === 'b' ? 'r' : 'b') as 'r' | 'b',
      move: { ...mv, captured },
      notation: seq[i],
      iccs,
      fenAfter: boardToFen(next, turn),
      timestampMs: 1200,
      elapsedTotalMs: (i + 1) * 1200,
      inCheck: false,
      checkAttackers: [],
    });
    board = next;
  }

  const opening = detectOpening(iccsSeq);
  assert.ok(opening, 'Should detect opening');
  assert.equal(opening.name, 'Pháo Đầu đối Bình Phong Mã');

  const pgn = exportPgn(records, { opening: opening.name });
  const imported = importPgn(pgn);
  assert.equal(imported.ok, true);
  if (!imported.ok) return;
  assert.equal(imported.data.records.length, 4);
  assert.equal(imported.data.records[0].notation, 'P2-5');
  assert.equal(imported.data.records[1].notation, 'M8.7');
});

test('All 36 Endgame preset FENs are strictly legal, non-opponent-in-check, and AI finds mate in 1', () => {
  assert.equal(ENDGAME_PRESETS.length, 36);
  for (const preset of ENDGAME_PRESETS) {
    const parsed = parseFen(preset.fen);
    assert.equal(
      parsed.ok,
      true,
      `Preset ${preset.id} has invalid FEN: ${parsed.ok ? '' : parsed.error}`,
    );
    if (!parsed.ok) continue;
    assert.equal(areGeneralsFacing(parsed.data.board), false, `Preset ${preset.id} has facing kings`);
    const oppCheck = getCheckInfo(parsed.data.board, oppositeSide(parsed.data.turn));
    assert.equal(
      oppCheck.inCheck,
      false,
      `Preset ${preset.id} illegally starts with non-moving side already in check`,
    );
    const moves = generateLegalMoves(parsed.data.board, parsed.data.turn);
    assert.ok(moves.length > 0, `Preset ${preset.id} must have legal moves`);
  }

  // Test AI finds forced mate in 1 on Mã Hậu Pháo
  const mhp = ENDGAME_PRESETS[0];
  const parsed = parseFen(mhp.fen);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const aiRes = searchBestMove(parsed.data.board, 'r', 'master', [], false);
  assert.ok(aiRes.bestMove);
  assert.equal(moveToIccs(aiRes.bestMove), 'e5d7');
  assert.equal(aiRes.mateIn, 1);

  // Test AI returns a valid move from opening
  const initBoard = createInitialBoard();
  const afterP25 = applyMove(initBoard, iccsToMove(initBoard, 'h2e2')!).board;
  const reply = searchBestMove(afterP25, 'b', 'grandmaster', ['h2e2'], true);
  assert.ok(reply.bestMove);
});

test('All 24 Opening catalog ICCS sequences replay legally from INITIAL_FEN', () => {
  assert.equal(OPENING_CATALOG.length, 24);
  for (const entry of OPENING_CATALOG) {
    let board = createInitialBoard();
    let turn: 'r' | 'b' = 'r';
    for (const iccs of entry.moves) {
      const mv = iccsToMove(board, iccs);
      assert.ok(mv, `Opening ${entry.id} has invalid ICCS ${iccs}`);
      const legal = generateLegalMoves(board, turn);
      const isLegal = legal.some(
        (m) =>
          m.from.row === mv.from.row &&
          m.from.col === mv.from.col &&
          m.to.row === mv.to.row &&
          m.to.col === mv.to.col,
      );
      assert.equal(isLegal, true, `Opening ${entry.id} move ${iccs} is not legal for ${turn}`);
      board = applyMove(board, mv).board;
      turn = oppositeSide(turn);
    }
  }
});

test('Multi-dialect Xiangqi FEN (UCCI & WXF), short FEN, trailing moves, mirror & swap', () => {
  // WXF dialect initial FEN (H=Horse, E=Elephant, G=General, r=Red)
  const wxfInitial = 'rheagaehr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RHEAGAEHR r - - 0 1';
  const parsedWxf = parseFen(wxfInitial);
  assert.equal(parsedWxf.ok, true);
  if (!parsedWxf.ok) return;
  assert.equal(parsedWxf.data.turn, 'r');
  assert.equal(boardToFen(parsedWxf.data.board, 'r', 0, 1, 'ucci'), INITIAL_FEN);
  assert.equal(
    boardToFen(parsedWxf.data.board, 'r', 0, 1, 'wxf'),
    'rheakaehr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RHEAKAEHR r - - 0 1',
  );

  // Short 1-field & 2-field FEN + position fen ... moves ...
  const short1 = parseFen('4k4/9/9/9/9/9/9/9/9/3K5');
  assert.equal(short1.ok, true);
  const withMoves = parseFen(`position fen ${INITIAL_FEN} moves h2e2 h9g7`);
  assert.equal(withMoves.ok, true);
  if (withMoves.ok) {
    assert.deepEqual(withMoves.data.trailingMoves, ['h2e2', 'h9g7']);
  }

  // Horizontal mirror & vertical color swap involutions
  const sampleFen = '3k5/4a4/3a5/9/4N4/9/9/4C4/9/5K3 w - - 0 1';
  const mirrored = mirrorFen(sampleFen);
  assert.equal(mirrored, '5k3/4a4/5a3/9/4N4/9/9/4C4/9/3K5 w - - 0 1');
  if (mirrored) {
    assert.equal(mirrorFen(mirrored), sampleFen);
  }

  const swapped = swapSidesFen(sampleFen);
  assert.equal(swapped, '3k5/9/4c4/9/9/4n4/9/5A3/4A4/5K3 b - - 0 1');
  if (swapped) {
    assert.equal(swapSidesFen(swapped), sampleFen);
  }
});

test('Strict Xiangqi FEN validation rejects illegal piece placements, overflow & Flying General', () => {
  assert.equal(parseFen('invalid-fen').ok, false);
  assert.equal(parseFen('9/9/9/9/9/9/9/9/9/9 w - - 0 1').ok, false); // Missing kings
  assert.equal(parseFen('4k4/9/9/9/9/9/9/9/9/4K4 w - - 0 1').ok, false); // Flying General
  assert.equal(parseFen('4k4/3a5/9/9/9/9/9/9/9/3K5 w - - 0 1').ok, false); // Black Advisor off diagonal (1,3)
  assert.equal(parseFen('4k4/9/9/4b4/9/9/9/9/9/3K5 w - - 0 1').ok, false); // Black Elephant on invalid square (3,4)
  assert.equal(parseFen('4k4/9/9/9/9/9/4B4/9/9/3K5 w - - 0 1').ok, false); // Red Elephant off legal point (6,4)
  assert.equal(parseFen('4k4/4p4/9/9/9/9/9/9/9/3K5 w - - 0 1').ok, false); // Black Pawn behind rank 3
  assert.equal(parseFen('4k4/9/9/1p7/9/9/9/9/9/3K5 w - - 0 1').ok, false); // Black Pawn on odd file before river
  assert.equal(parseFen('4k4/9/9/9/9/9/9/3RRR3/9/3K5 w - - 0 1').ok, false); // 3 Red Rooks (>2)
});

test('Auto-contrast engine raises low-contrast custom piece colors above WCAG AA', () => {
  // Light yellow text on ivory background -> terrible raw contrast
  assert.ok(contrastRatio('#f5e6a8', '#fdf6e3') < 2.0);
  const resolved = resolvePieceColors('#f5e6a8', '#fdf6e3', '#5c2d16', true);
  assert.equal(resolved.autoAdjusted, true);
  assert.ok(resolved.contrast >= 4.5, `Expected >= 4.5, got ${resolved.contrast}`);
});
