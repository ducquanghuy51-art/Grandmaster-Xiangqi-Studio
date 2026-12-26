import type { Board, Move, Side, TacticalMotif } from './types';
import {
  BOARD_COLS,
  BOARD_ROWS,
  findGeneral,
  generateLegalMoves,
  getCheckInfo,
  oppositeSide,
} from './xiangqi';

/**
 * Phát hiện các đòn sát pháp & chiến thuật kinh điển trong Cờ Tướng
 * trên thế cờ ngay sau khi bên `mover` thực hiện nước đi `lastMove`.
 */
export function detectTacticalMotifs(
  board: Board,
  mover: Side,
  lastMove?: Move | null,
): TacticalMotif[] {
  const defender = oppositeSide(mover);
  const checkInfo = getCheckInfo(board, defender);
  const defenderLegal = generateLegalMoves(board, defender);
  const isMate = checkInfo.inCheck && defenderLegal.length === 0;
  const motifs: TacticalMotif[] = [];

  const defKing = checkInfo.generalPos ?? findGeneral(board, defender);
  const movKing = findGeneral(board, mover);
  if (!defKing) return motifs;

  // 1. Mã Hậu Pháo (Cannon checking via a friendly Horse mount, or Horse + Cannon aligned on King)
  const cannonMountHorse = checkInfo.attackers.some(
    (a) =>
      a.piece.type === 'c' &&
      a.mount &&
      board[a.mount.row][a.mount.col]?.side === mover &&
      board[a.mount.row][a.mount.col]?.type === 'n',
  );
  if (cannonMountHorse) {
    motifs.push({
      id: 'ma-hau-phao',
      name: isMate ? 'Sát pháp Mã Hậu Pháo' : 'Đòn Mã Hậu Pháo',
      hanzi: '馬後砲',
      description: 'Mã đứng trước làm ngòi vừa khóa lộ thoát của Tướng, Pháo đứng sau chiếu sát hiểm hóc.',
      severity: isMate ? 'checkmate' : 'tactic',
    });
  }

  // 2. Pháo Trùng (Double Cannon on same line attacking King)
  const cannonMountCannon = checkInfo.attackers.some(
    (a) =>
      a.piece.type === 'c' &&
      a.mount &&
      board[a.mount.row][a.mount.col]?.side === mover &&
      board[a.mount.row][a.mount.col]?.type === 'c',
  );
  if (cannonMountCannon) {
    motifs.push({
      id: 'phao-trung',
      name: isMate ? 'Sát pháp Pháo Trùng' : 'Đòn Pháo Trùng',
      hanzi: '重砲',
      description: 'Hai Pháo xếp thẳng hàng, Pháo trước làm ngòi cho Pháo sau chiếu xuyên tuyến.',
      severity: isMate ? 'checkmate' : 'tactic',
    });
  }

  // 3. Muộn Cung (Smothered Palace Mate: Cannon checkmate while enemy King is blocked by own pieces)
  if (isMate && checkInfo.attackers.some((a) => a.piece.type === 'c')) {
    const palaceRowStart = defender === 'b' ? 0 : 7;
    const palaceRowEnd = defender === 'b' ? 2 : 9;
    let ownBlockers = 0;
    const adj = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    for (const [dr, dc] of adj) {
      const nr = defKing.row + dr;
      const nc = defKing.col + dc;
      if (nr >= palaceRowStart && nr <= palaceRowEnd && nc >= 3 && nc <= 5) {
        if (board[nr][nc]?.side === defender) ownBlockers++;
      }
    }
    if (ownBlockers >= 2) {
      motifs.push({
        id: 'muon-cung',
        name: 'Sát pháp Muộn Cung',
        hanzi: '悶宮',
        description: 'Tướng bị chính quân mình bít hết cửa thoát trong Cửu cung và chịu chiếu bí bằng Pháo.',
        severity: 'checkmate',
      });
    }
  }

  // 4. Song Xe Thố (Double Rook attack around enemy palace)
  const attackingRooks: { row: number; col: number }[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = board[r][c];
      if (p && p.side === mover && p.type === 'r') {
        const nearPalace =
          (defender === 'b' && r <= 3) ||
          (defender === 'r' && r >= 6) ||
          (c >= 3 && c <= 5);
        if (nearPalace) attackingRooks.push({ row: r, col: c });
      }
    }
  }
  if (
    attackingRooks.length >= 2 &&
    checkInfo.attackers.some((a) => a.piece.type === 'r')
  ) {
    motifs.push({
      id: 'song-xe-tho',
      name: isMate ? 'Sát pháp Song Xe Thố' : 'Thế Song Xe Thố',
      hanzi: '雙車錯',
      description: 'Hai Xe phối hợp luân phiên chiếu ngang dọc khiến Tướng đối phương không kịp trở tay.',
      severity: isMate ? 'checkmate' : 'tactic',
    });
  }

  // 5. Thiết Môn Thuyên (Iron Bolt: Central Cannon pinning center + Rook invading bottom/palace)
  const hasCenterCannon = (() => {
    for (let r = 0; r < BOARD_ROWS; r++) {
      const p = board[r][4];
      if (p && p.side === mover && p.type === 'c') return true;
    }
    return false;
  })();
  const hasPalaceRook = attackingRooks.some(
    (rk) =>
      (defender === 'b' && rk.row <= 2 && rk.col >= 3 && rk.col <= 5) ||
      (defender === 'r' && rk.row >= 7 && rk.col >= 3 && rk.col <= 5),
  );
  if (hasCenterCannon && hasPalaceRook && (checkInfo.inCheck || isMate)) {
    motifs.push({
      id: 'thiet-mon-thuyen',
      name: isMate ? 'Sát pháp Thiết Môn Thuyên' : 'Thế Thiết Môn Thuyên',
      hanzi: '鐵門栓',
      description: 'Pháo Đầu ghim chặt trung lộ khiến Sĩ không dám rời vị trí, Xe đột kích thẳng vào Cửu cung.',
      severity: isMate ? 'checkmate' : 'tactic',
    });
  }

  // 6. Thiên Địa Pháo (Heaven & Earth Cannons: 1 Cannon on center file + 1 Cannon on bottom rank)
  const backRank = defender === 'b' ? 0 : 9;
  const hasBottomCannon = (() => {
    for (let c = 0; c < BOARD_COLS; c++) {
      const p = board[backRank][c];
      if (p && p.side === mover && p.type === 'c') return true;
    }
    return false;
  })();
  if (hasCenterCannon && hasBottomCannon) {
    motifs.push({
      id: 'thien-dia-phao',
      name: 'Thế Thiên Địa Pháo',
      hanzi: '天地砲',
      description: 'Một Pháo trấn trung lộ, một Pháo đánh tuyến đáy tạo gọng kìm khống chế toàn bộ Cửu cung.',
      severity: isMate ? 'checkmate' : 'tactic',
    });
  }

  // 7. Ngọa Tào Mã (Crouching Slot Horse: Horse at (2,2)/(2,6) attacking Black or (7,2)/(7,6) attacking Red)
  const horseCheckers = checkInfo.attackers.filter((a) => a.piece.type === 'n');
  for (const hc of horseCheckers) {
    const isNgoaTao =
      (defender === 'b' && hc.from.row === 2 && (hc.from.col === 2 || hc.from.col === 6)) ||
      (defender === 'r' && hc.from.row === 7 && (hc.from.col === 2 || hc.from.col === 6));
    if (isNgoaTao) {
      motifs.push({
        id: 'ngoa-tao-ma',
        name: 'Đòn Ngọa Tào Mã',
        hanzi: '臥槽馬',
        description: 'Mã nhảy vào vị trí ngọa tào sát Cửu cung chiếu tướng, vừa ép Tướng xuất cung vừa mở đường cho Xe.',
        severity: isMate ? 'checkmate' : 'tactic',
      });
      break;
    }

    // 8. Quải Giác Mã (Corner Horse at (2,3)/(2,5) for Black or (7,3)/(7,5) for Red)
    const isQuaiGiac =
      (defender === 'b' && hc.from.row === 2 && (hc.from.col === 3 || hc.from.col === 5)) ||
      (defender === 'r' && hc.from.row === 7 && (hc.from.col === 3 || hc.from.col === 5));
    if (isQuaiGiac) {
      motifs.push({
        id: 'quai-giac-ma',
        name: 'Đòn Quải Giác Mã',
        hanzi: '掛角馬',
        description: 'Mã treo góc Cửu cung khóa chặt đường Tướng và hỗ trợ quân lớn công sát.',
        severity: isMate ? 'checkmate' : 'tactic',
      });
      break;
    }
  }

  // 9. Bạch Kiểm Tướng (King assisting checkmate via Flying General control)
  if (isMate && movKing && Math.abs(movKing.col - defKing.col) <= 1) {
    let clearCol = true;
    const minR = Math.min(movKing.row, defKing.row);
    const maxR = Math.max(movKing.row, defKing.row);
    for (let r = minR + 1; r < maxR; r++) {
      if (board[r][movKing.col] !== null) {
        clearCol = false;
        break;
      }
    }
    if (clearCol && movKing.col !== defKing.col) {
      motifs.push({
        id: 'bach-kiem-tuong',
        name: 'Tướng Trợ Công (Bạch Kiểm Tướng)',
        hanzi: '白臉將',
        description: 'Lợi dụng luật Lộ Mặt Tướng để khóa trục thoát của Tướng địch và hoàn tất sát cuộc.',
        severity: 'checkmate',
      });
    }
  }

  // 10. Chiếu Đôi (Double Check)
  if (checkInfo.attackers.length >= 2) {
    motifs.push({
      id: 'chieu-doi',
      name: 'Chiếu Đôi (Song Chiếu)',
      hanzi: '雙將',
      description: 'Hai quân đồng thời chiếu Tướng, buộc đối phương chỉ có thể di chuyển Tướng để hóa giải.',
      severity: isMate ? 'checkmate' : 'tactic',
    });
  }

  // 11. Phế quân tranh tiên (when last move captured nothing or entered enemy palace with check)
  if (
    lastMove &&
    motifs.length === 0 &&
    checkInfo.inCheck &&
    lastMove.captured &&
    (lastMove.captured.type === 'a' || lastMove.captured.type === 'b')
  ) {
    const movedPiece = board[lastMove.to.row][lastMove.to.col];
    if (movedPiece && (movedPiece.type === 'r' || movedPiece.type === 'c' || movedPiece.type === 'n')) {
      motifs.push({
        id: 'pha-si-tuong',
        name: 'Đột phá Sĩ Tượng tranh tiên',
        hanzi: '破士象',
        description: 'Đánh thẳng vào tuyến phòng thủ Sĩ Tượng kèm nước chiếu để duy trì thế công liên hoàn.',
        severity: 'tactic',
      });
    }
  }

  return motifs;
}
