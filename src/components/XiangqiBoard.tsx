import React, { useMemo } from 'react';
import type { Board, CheckInfo, Coord, Move, Piece, Side } from '../engine/types';
import { BOARD_COLS, BOARD_ROWS } from '../engine/xiangqi';
import { colToFileNumber } from '../engine/notation';
import type { PieceColorConfig, PieceDisplayStyle, StudioTheme } from '../theme/themes';
import { resolvePieceColors } from '../utils/colorContrast';
import { IconicPieceGlyph, PIECE_FULL_NAME, PIECE_HANZI, PIECE_VIET_LABEL } from './PieceIcon';

interface XiangqiBoardProps {
  board: Board;
  theme: StudioTheme;
  pieceStyle: PieceDisplayStyle;
  redColors: PieceColorConfig;
  blackColors: PieceColorConfig;
  autoContrast: boolean;
  flipped: boolean;
  turn: Side;
  selectedSquare: Coord | null;
  legalMoves: Move[];
  lastMove: Move | null;
  checkInfo: CheckInfo;
  checkBannerKey: number;
  coachBestMove: Move | null;
  showCoachArrow: boolean;
  showCoordinates?: boolean;
  showCheckRay?: boolean;
  disabled?: boolean;
  onSquareClick: (row: number, col: number) => void;
}

const CELL = 64;
const PAD_X = 64;
const PAD_Y = 78;
const VIEW_W = PAD_X * 2 + CELL * (BOARD_COLS - 1); // 640
const VIEW_H = PAD_Y * 2 + CELL * (BOARD_ROWS - 1); // 732
const PIECE_R = 26.5;

function toSvgCoords(row: number, col: number, flipped: boolean): { x: number; y: number } {
  const dr = flipped ? BOARD_ROWS - 1 - row : row;
  const dc = flipped ? BOARD_COLS - 1 - col : col;
  return {
    x: PAD_X + dc * CELL,
    y: PAD_Y + dr * CELL,
  };
}

/** Vẽ dấu chữ thập chuẩn Cờ Tướng tại vị trí Pháo & Tốt */
function CrossMark({
  x,
  y,
  col,
  flipped,
  stroke,
}: {
  x: number;
  y: number;
  col: number;
  flipped: boolean;
  stroke: string;
}) {
  const dc = flipped ? BOARD_COLS - 1 - col : col;
  const showLeft = dc > 0;
  const showRight = dc < BOARD_COLS - 1;
  const g = 5;
  const len = 10;
  const paths: string[] = [];

  if (showLeft) {
    paths.push(`M ${x - g - len} ${y - g} H ${x - g} V ${y - g - len}`);
    paths.push(`M ${x - g - len} ${y + g} H ${x - g} V ${y + g + len}`);
  }
  if (showRight) {
    paths.push(`M ${x + g + len} ${y - g} H ${x + g} V ${y - g - len}`);
    paths.push(`M ${x + g + len} ${y + g} H ${x + g} V ${y + g + len}`);
  }

  return (
    <path
      d={paths.join(' ')}
      fill="none"
      stroke={stroke}
      strokeWidth="1.5"
      strokeLinecap="square"
      opacity="0.88"
    />
  );
}

const CROSS_POSITIONS: [number, number][] = [
  // Cannons
  [2, 1],
  [2, 7],
  [7, 1],
  [7, 7],
  // Black Soldiers
  [3, 0],
  [3, 2],
  [3, 4],
  [3, 6],
  [3, 8],
  // Red Soldiers
  [6, 0],
  [6, 2],
  [6, 4],
  [6, 6],
  [6, 8],
];

export const XiangqiBoard: React.FC<XiangqiBoardProps> = ({
  board,
  theme,
  pieceStyle,
  redColors,
  blackColors,
  autoContrast,
  flipped,
  turn,
  selectedSquare,
  legalMoves,
  lastMove,
  checkInfo,
  checkBannerKey,
  coachBestMove,
  showCoachArrow,
  showCoordinates = true,
  showCheckRay = true,
  disabled = false,
  onSquareClick,
}) => {
  const resolvedRed = useMemo(
    () => resolvePieceColors(redColors.glyph, redColors.surface, theme.boardBgStart, autoContrast),
    [redColors.glyph, redColors.surface, theme.boardBgStart, autoContrast],
  );
  const resolvedBlack = useMemo(
    () =>
      resolvePieceColors(blackColors.glyph, blackColors.surface, theme.boardBgStart, autoContrast),
    [blackColors.glyph, blackColors.surface, theme.boardBgStart, autoContrast],
  );

  const legalMap = useMemo(() => {
    const map = new Map<string, Move>();
    for (const m of legalMoves) {
      map.set(`${m.to.row},${m.to.col}`, m);
    }
    return map;
  }, [legalMoves]);

  const topFiles = useMemo(() => {
    // Top side is Black when not flipped (1..9 left->right), Red when flipped (1..9 left->right for Red's perspective)
    return Array.from({ length: 9 }, (_, i) => (flipped ? 9 - i : i + 1));
  }, [flipped]);

  const bottomFiles = useMemo(() => {
    // Bottom side is Red when not flipped (9..1 left->right), Black when flipped (9..1 left->right)
    return Array.from({ length: 9 }, (_, i) => (flipped ? i + 1 : 9 - i));
  }, [flipped]);

  // Collect all pieces in deterministic render order
  const piecesList = useMemo(() => {
    const list: { row: number; col: number; piece: Piece }[] = [];
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        const p = board[r][c];
        if (p) list.push({ row: r, col: c, piece: p });
      }
    }
    return list;
  }, [board]);

  const checkedGeneralPos = checkInfo.inCheck ? checkInfo.generalPos : null;

  // River band center Y
  const riverY = PAD_Y + 4.5 * CELL;

  // Palace coordinates
  const topPalaceLeft = PAD_X + 3 * CELL;
  const topPalaceRight = PAD_X + 5 * CELL;
  const topPalaceTop = PAD_Y;
  const topPalaceBottom = PAD_Y + 2 * CELL;

  const botPalaceTop = PAD_Y + 7 * CELL;
  const botPalaceBottom = PAD_Y + 9 * CELL;

  // Coach arrow geometry
  const coachArrowGeom = useMemo(() => {
    if (!showCoachArrow || !coachBestMove) return null;
    const start = toSvgCoords(coachBestMove.from.row, coachBestMove.from.col, flipped);
    const end = toSvgCoords(coachBestMove.to.row, coachBestMove.to.col, flipped);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return null;
    const ux = dx / dist;
    const uy = dy / dist;
    return {
      x1: start.x + ux * 16,
      y1: start.y + uy * 16,
      x2: end.x - ux * 18,
      y2: end.y - uy * 18,
    };
  }, [showCoachArrow, coachBestMove, flipped]);

  return (
    <div
      className="relative w-full max-w-[600px] mx-auto select-none"
      data-testid="xiangqi-board-container"
    >
      {/* Calligraphic Check Banner (non-blocking, pinned at top edge of board) */}
      {checkInfo.inCheck && checkBannerKey > 0 && (
        <div
          key={checkBannerKey}
          role="status"
          aria-live="assertive"
          data-testid="check-banner"
          className="animate-check-banner pointer-events-none absolute top-3 left-1/2 z-20 flex items-center gap-3 rounded-lg px-5 py-2 shadow-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(153, 27, 27, 0.96), rgba(92, 14, 14, 0.96))',
            border: '1.5px solid rgba(251, 191, 36, 0.8)',
            color: '#fef3c7',
          }}
        >
          <span className="font-calligraphy text-xl font-bold tracking-wider text-amber-300">
            將軍!
          </span>
          <span className="h-4 w-px bg-amber-300/40" aria-hidden="true" />
          <span className="text-sm font-bold tracking-wide uppercase">CHIẾU TƯỚNG!</span>
        </div>
      )}

      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full h-auto block rounded-xl shadow-2xl"
        role="region"
        aria-label="Bàn cờ Cờ Tướng 9 cột 10 hàng"
        style={{
          boxShadow: '0 18px 36px rgba(0, 0, 0, 0.38)',
        }}
      >
        <defs>
          {/* Main board gradient */}
          <linearGradient id="boardSurfaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.boardBgStart} />
            <stop offset="100%" stopColor={theme.boardBgEnd} />
          </linearGradient>

          {/* Subtle procedural wood grain for Rosewood */}
          <pattern id="woodGrainPattern" width="120" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M0 8 Q30 4, 60 9 T120 7 M0 21 Q35 25, 70 19 T120 22 M0 34 Q40 31, 80 36 T120 33"
              fill="none"
              stroke="rgba(255, 220, 170, 0.045)"
              strokeWidth="1.6"
            />
            <path
              d="M0 14 Q25 17, 55 13 T120 15 M0 28 Q30 24, 65 29 T120 27"
              fill="none"
              stroke="rgba(20, 6, 0, 0.12)"
              strokeWidth="1.2"
            />
          </pattern>

          {/* Subtle marble veining for Jade */}
          <pattern id="jadeMarblePattern" width="160" height="160" patternUnits="userSpaceOnUse">
            <path
              d="M-10 30 C40 15, 70 65, 130 45 C155 37, 170 50, 180 60"
              fill="none"
              stroke="rgba(255, 255, 255, 0.35)"
              strokeWidth="2.2"
            />
            <path
              d="M-10 120 C35 100, 95 140, 170 105"
              fill="none"
              stroke="rgba(24, 82, 62, 0.055)"
              strokeWidth="1.8"
            />
          </pattern>

          {/* Subtle Xuan paper fiber for Ink Wash */}
          <pattern id="inkPaperPattern" width="90" height="90" patternUnits="userSpaceOnUse">
            <circle cx="15" cy="22" r="0.7" fill="rgba(60, 48, 35, 0.08)" />
            <circle cx="52" cy="64" r="0.6" fill="rgba(60, 48, 35, 0.06)" />
            <circle cx="77" cy="18" r="0.8" fill="rgba(60, 48, 35, 0.07)" />
            <path
              d="M10 45 Q45 43, 82 46"
              fill="none"
              stroke="rgba(60, 48, 35, 0.035)"
              strokeWidth="0.9"
            />
          </pattern>

          {/* Subtle brushed metal for Neo-Wuxia */}
          <pattern id="neoWuxiaPattern" width="60" height="60" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="60" y2="60" stroke="rgba(212, 169, 79, 0.03)" strokeWidth="1" />
            <line x1="60" y1="0" x2="0" y2="60" stroke="rgba(255, 255, 255, 0.015)" strokeWidth="0.7" />
          </pattern>

          {/* 3D piece surface gradients */}
          <radialGradient id="redPieceGrad" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor={resolvedRed.surfaceHighlight} />
            <stop offset="68%" stopColor={resolvedRed.surface} />
            <stop offset="100%" stopColor={resolvedRed.surfaceEdge} />
          </radialGradient>

          <radialGradient id="blackPieceGrad" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor={resolvedBlack.surfaceHighlight} />
            <stop offset="68%" stopColor={resolvedBlack.surface} />
            <stop offset="100%" stopColor={resolvedBlack.surfaceEdge} />
          </radialGradient>

          {/* Pulsing check radial aura */}
          <radialGradient id="checkAuraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.85" />
            <stop offset="62%" stopColor="#dc2626" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
          </radialGradient>

          {/* Arrowhead markers */}
          <marker
            id="checkArrowHead"
            markerWidth="9"
            markerHeight="9"
            refX="6"
            refY="4.5"
            orient="auto"
          >
            <path d="M0,1 L8,4.5 L0,8 Z" fill="#ef4444" />
          </marker>

          <marker
            id="coachArrowHead"
            markerWidth="8"
            markerHeight="8"
            refX="5.5"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 Z" fill="#10b981" />
          </marker>

        </defs>

        {/* Outer Decorative Board Frame */}
        <rect
          x="0"
          y="0"
          width={VIEW_W}
          height={VIEW_H}
          rx="14"
          fill={theme.boardFrameOuter}
        />
        <rect
          x="10"
          y="10"
          width={VIEW_W - 20}
          height={VIEW_H - 20}
          rx="9"
          fill="url(#boardSurfaceGrad)"
          stroke={theme.boardFrameInner}
          strokeWidth="1.8"
          strokeOpacity="0.65"
        />

        {/* Procedural surface texture overlay */}
        <rect
          x="10"
          y="10"
          width={VIEW_W - 20}
          height={VIEW_H - 20}
          rx="9"
          fill={
            theme.id === 'rosewood'
              ? 'url(#woodGrainPattern)'
              : theme.id === 'jade'
                ? 'url(#jadeMarblePattern)'
                : theme.id === 'inkwash'
                  ? 'url(#inkPaperPattern)'
                  : 'url(#neoWuxiaPattern)'
          }
        />

        {/* Traditional Ink Wash delicate corner clouds (purely subtle border accent) */}
        {theme.id === 'inkwash' && (
          <g opacity="0.09" fill={theme.boardGrid}>
            <path d="M22 44 Q42 26, 68 38 Q88 22, 112 34 L112 18 L22 18 Z" />
            <path d="M528 674 Q552 658, 578 670 Q598 656, 618 666 L618 690 L528 690 Z" />
          </g>
        )}

        {/* Outer Double Border around Play Grid */}
        <rect
          x={PAD_X - 7}
          y={PAD_Y - 7}
          width={CELL * 8 + 14}
          height={CELL * 9 + 14}
          fill="none"
          stroke={theme.boardGrid}
          strokeWidth="2.4"
        />
        <rect
          x={PAD_X}
          y={PAD_Y}
          width={CELL * 8}
          height={CELL * 9}
          fill="none"
          stroke={theme.boardGrid}
          strokeWidth="1.4"
        />

        {/* Horizontal Lines (10 ranks: 0..9) */}
        {Array.from({ length: BOARD_ROWS }, (_, r) => {
          const y = PAD_Y + r * CELL;
          return (
            <line
              key={`h-${r}`}
              x1={PAD_X}
              y1={y}
              x2={PAD_X + 8 * CELL}
              y2={y}
              stroke={theme.boardGrid}
              strokeWidth={r === 0 || r === 9 || r === 4 || r === 5 ? 1.5 : 1.15}
            />
          );
        })}

        {/* Vertical Lines (9 files: inner 7 broken across the river) */}
        {Array.from({ length: BOARD_COLS }, (_, c) => {
          const x = PAD_X + c * CELL;
          if (c === 0 || c === 8) {
            return (
              <line
                key={`v-${c}`}
                x1={x}
                y1={PAD_Y}
                x2={x}
                y2={PAD_Y + 9 * CELL}
                stroke={theme.boardGrid}
                strokeWidth="1.5"
              />
            );
          }
          return (
            <g key={`v-${c}`}>
              <line
                x1={x}
                y1={PAD_Y}
                x2={x}
                y2={PAD_Y + 4 * CELL}
                stroke={theme.boardGrid}
                strokeWidth="1.15"
              />
              <line
                x1={x}
                y1={PAD_Y + 5 * CELL}
                x2={x}
                y2={PAD_Y + 9 * CELL}
                stroke={theme.boardGrid}
                strokeWidth="1.15"
              />
            </g>
          );
        })}

        {/* Palace Diagonals (Cửu cung hai đầu) */}
        <g stroke={theme.boardGrid} strokeWidth="1.2" opacity="0.92">
          <line x1={topPalaceLeft} y1={topPalaceTop} x2={topPalaceRight} y2={topPalaceBottom} />
          <line x1={topPalaceRight} y1={topPalaceTop} x2={topPalaceLeft} y2={topPalaceBottom} />
          <line x1={topPalaceLeft} y1={botPalaceTop} x2={topPalaceRight} y2={botPalaceBottom} />
          <line x1={topPalaceRight} y1={botPalaceTop} x2={topPalaceLeft} y2={botPalaceBottom} />
        </g>

        {/* Chu River - Han Border Calligraphy (楚河 – 漢界) */}
        <g
          fill={theme.boardRiverText}
          className="font-calligraphy"
          opacity="0.86"
          style={{ pointerEvents: 'none' }}
        >
          <text
            x={PAD_X + 2 * CELL}
            y={riverY + 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="31"
            fontWeight="700"
            letterSpacing="12"
          >
            {flipped ? '漢界' : '楚河'}
          </text>
          <text
            x={PAD_X + 6 * CELL}
            y={riverY + 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="31"
            fontWeight="700"
            letterSpacing="12"
          >
            {flipped ? '楚河' : '漢界'}
          </text>
        </g>

        {/* Standard Crosshair Marks at Cannon & Soldier Positions */}
        {CROSS_POSITIONS.map(([r, c]) => {
          const { x, y } = toSvgCoords(r, c, flipped);
          return (
            <CrossMark
              key={`cross-${r}-${c}`}
              x={x}
              y={y}
              col={c}
              flipped={flipped}
              stroke={theme.boardGrid}
            />
          );
        })}

        {/* File Coordinates (1–9 along Top and Bottom margins, clearly outside piece radius) */}
        {showCoordinates && (
          <g
            fill={theme.boardCoordText}
            className="font-mono-num"
            fontSize="13.5"
            fontWeight="600"
            opacity="0.92"
          >
            {topFiles.map((num, i) => (
              <text
                key={`top-f-${i}`}
                x={PAD_X + i * CELL}
                y={PAD_Y - 46}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {num}
              </text>
            ))}
            {bottomFiles.map((num, i) => (
              <text
                key={`bot-f-${i}`}
                x={PAD_X + i * CELL}
                y={PAD_Y + 9 * CELL + 46}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {num}
              </text>
            ))}
          </g>
        )}

        {/* Last Move Corner Brackets */}
        {lastMove &&
          [lastMove.from, lastMove.to].map((coord, idx) => {
            const { x, y } = toSvgCoords(coord.row, coord.col, flipped);
            const r = 27;
            const l = 9;
            return (
              <g
                key={`last-${idx}`}
                stroke={theme.boardHighlightLast}
                strokeWidth="2.4"
                fill="none"
                strokeLinecap="round"
                opacity={idx === 0 ? 0.55 : 0.92}
              >
                <path d={`M${x - r} ${y - r + l} V${y - r} H${x - r + l}`} />
                <path d={`M${x + r - l} ${y - r} H${x + r} V${y - r + l}`} />
                <path d={`M${x - r} ${y + r - l} V${y + r} H${x - r + l}`} />
                <path d={`M${x + r - l} ${y + r} H${x + r} V${y + r - l}`} />
              </g>
            );
          })}

        {/* Coach Best-Move Suggestion Arrow */}
        {coachArrowGeom && (
          <g style={{ pointerEvents: 'none' }} opacity="0.86">
            <line
              x1={coachArrowGeom.x1}
              y1={coachArrowGeom.y1}
              x2={coachArrowGeom.x2}
              y2={coachArrowGeom.y2}
              stroke="#10b981"
              strokeWidth="6.5"
              strokeLinecap="round"
              markerEnd="url(#coachArrowHead)"
            />
          </g>
        )}

        {/* Check Pulsing Aura beneath the Checked General */}
        {checkedGeneralPos && (() => {
          const { x, y } = toSvgCoords(checkedGeneralPos.row, checkedGeneralPos.col, flipped);
          return (
            <g style={{ pointerEvents: 'none' }}>
              <circle
                cx={x}
                cy={y}
                r={PIECE_R + 14}
                fill="url(#checkAuraGrad)"
                className="animate-check-aura"
              />
              <circle
                cx={x}
                cy={y}
                r={PIECE_R + 5}
                fill="none"
                stroke="#ef4444"
                strokeWidth="2.8"
                strokeDasharray="6 4"
              />
            </g>
          );
        })()}

        {/* Pieces Layer */}
        {piecesList.map(({ row, col, piece }) => {
          const { x, y } = toSvgCoords(row, col, flipped);
          const isSelected =
            selectedSquare !== null &&
            selectedSquare.row === row &&
            selectedSquare.col === col;
          const isCaptureTarget = legalMap.has(`${row},${col}`);
          const isCheckedKing =
            checkedGeneralPos !== null &&
            checkedGeneralPos.row === row &&
            checkedGeneralPos.col === col;
          const colors = piece.side === 'r' ? resolvedRed : resolvedBlack;
          const gradId = piece.side === 'r' ? 'url(#redPieceGrad)' : 'url(#blackPieceGrad)';
          const fileNum = colToFileNumber(col, piece.side);
          const label = `${PIECE_FULL_NAME[piece.side][piece.type]} lộ ${fileNum} (hàng ${row + 1}, cột ${col + 1})`;
          const canInteract =
            !disabled && (piece.side === turn || isCaptureTarget);

          return (
            <g
              key={`piece-${row}-${col}-${piece.side}-${piece.type}`}
              transform={`translate(${x}, ${y})`}
              style={{
                cursor: canInteract ? 'pointer' : 'default',
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              role="button"
              tabIndex={canInteract ? 0 : -1}
              aria-label={label}
              aria-pressed={isSelected}
              onClick={() => !disabled && onSquareClick(row, col)}
              onKeyDown={(e) => {
                if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSquareClick(row, col);
                }
              }}
            >
              <circle r={31} fill="transparent" />
              <g
                className={isCheckedKing ? 'animate-check-shake' : undefined}
                style={{
                  transform: isSelected ? 'scale(1.08) translateY(-2px)' : 'scale(1)',
                  transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {/* Selected golden ring */}
                {isSelected && (
                  <circle
                    cx="0"
                    cy="0"
                    r={PIECE_R + 4.5}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="3"
                  />
                )}

                {/* Lightweight 3D Drop Shadow (zero SVG filter rasterization cost) */}
                <circle
                  cx="0"
                  cy={isSelected ? 6 : 3.4}
                  r={PIECE_R + (isSelected ? 1.5 : 0.6)}
                  fill="rgba(0, 0, 0, 0.22)"
                />
                <circle
                  cx="0"
                  cy={isSelected ? 4.2 : 2.2}
                  r={PIECE_R - 0.3}
                  fill="rgba(0, 0, 0, 0.34)"
                />

                {/* 3D Piece Disc Body */}
                <circle
                  cx="0"
                  cy="0"
                  r={PIECE_R}
                  fill={gradId}
                  stroke={colors.outerHalo}
                  strokeWidth="1.8"
                />

                {/* Top specular crescent rim */}
                <circle
                  cx="0"
                  cy="0"
                  r={PIECE_R - 1.5}
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1"
                />

                {/* Engraved Double Inner Ring */}
                <circle
                  cx="0"
                  cy="0"
                  r={PIECE_R - 4.2}
                  fill="none"
                  stroke={colors.ring}
                  strokeWidth="1.65"
                  opacity="0.88"
                />
                <circle
                  cx="0"
                  cy="0"
                  r={PIECE_R - 6.8}
                  fill="none"
                  stroke={colors.ring}
                  strokeWidth="0.65"
                  opacity="0.45"
                />

                {/* Piece Face Content (Hanzi / Vietnamese / Iconic) */}
                {pieceStyle === 'hanzi' && (
                  <text
                    x="0"
                    y="1.2"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={colors.glyph}
                    className="font-calligraphy"
                    fontSize="28"
                    fontWeight="700"
                    style={{
                      userSelect: 'none',
                      pointerEvents: 'none',
                    }}
                  >
                    {PIECE_HANZI[piece.side][piece.type]}
                  </text>
                )}

                {pieceStyle === 'viet' && (
                  <text
                    x="0"
                    y="0.5"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={colors.glyph}
                    fontSize={PIECE_VIET_LABEL[piece.type].length >= 5 ? '11.5' : '13.5'}
                    fontWeight="700"
                    letterSpacing="-0.2"
                    style={{
                      userSelect: 'none',
                      pointerEvents: 'none',
                    }}
                  >
                    {PIECE_VIET_LABEL[piece.type]}
                  </text>
                )}

                {pieceStyle === 'iconic' && (
                  <g style={{ pointerEvents: 'none' }}>
                    <IconicPieceGlyph type={piece.type} color={colors.glyph} />
                  </g>
                )}

                {/* Capture Target Ring */}
                {isCaptureTarget && (
                  <circle
                    cx="0"
                    cy="0"
                    r={PIECE_R + 3}
                    fill="none"
                    stroke={theme.boardCaptureRing}
                    strokeWidth="3.2"
                    strokeDasharray="7 4"
                  />
                )}
              </g>
            </g>
          );
        })}

        {/* Empty Legal Destination Click Targets & Dots */}
        {legalMoves.map((m) => {
          if (board[m.to.row][m.to.col] !== null) return null; // Capture target handled by piece click
          const { x, y } = toSvgCoords(m.to.row, m.to.col, flipped);
          const targetFile = colToFileNumber(m.to.col, turn);
          return (
            <g
              key={`legal-${m.to.row}-${m.to.col}`}
              transform={`translate(${x}, ${y})`}
              style={{ cursor: disabled ? 'default' : 'pointer' }}
              role="button"
              tabIndex={disabled ? -1 : 0}
              aria-label={`Đi tới lộ ${targetFile} (hàng ${m.to.row + 1}, cột ${m.to.col + 1})`}
              onClick={() => !disabled && onSquareClick(m.to.row, m.to.col)}
              onKeyDown={(e) => {
                if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSquareClick(m.to.row, m.to.col);
                }
              }}
            >
              {/* Generous invisible hit area (>= 48px equivalent) */}
              <circle cx="0" cy="0" r={31} fill="transparent" />
              <circle
                cx="0"
                cy="0"
                r={8.5}
                fill={theme.boardLegalDot}
                fillOpacity="0.88"
                stroke="rgba(0,0,0,0.35)"
                strokeWidth="1.2"
              />
            </g>
          );
        })}

        {/* Check Attack Rays & Cannon Mount Highlights (above pieces, pointer-events: none) */}
        {showCheckRay && checkInfo.inCheck && checkedGeneralPos && (
          <g style={{ pointerEvents: 'none' }}>
            {checkInfo.attackers.map((attacker, idx) => {
              const fromPt = toSvgCoords(attacker.from.row, attacker.from.col, flipped);
              const toPt = toSvgCoords(checkedGeneralPos.row, checkedGeneralPos.col, flipped);
              const dx = toPt.x - fromPt.x;
              const dy = toPt.y - fromPt.y;
              const dist = Math.hypot(dx, dy) || 1;
              const ux = dx / dist;
              const uy = dy / dist;
              const x1 = fromPt.x + ux * (PIECE_R - 2);
              const y1 = fromPt.y + uy * (PIECE_R - 2);
              const x2 = toPt.x - ux * (PIECE_R + 5);
              const y2 = toPt.y - uy * (PIECE_R + 5);

              const mountPt = attacker.mount
                ? toSvgCoords(attacker.mount.row, attacker.mount.col, flipped)
                : null;

              return (
                <g key={`check-ray-${idx}`}>
                  {/* Soft glow beam */}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#ef4444"
                    strokeWidth="7"
                    strokeOpacity="0.28"
                    strokeLinecap="round"
                  />
                  {/* Crisp dashed attack line */}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#ef4444"
                    strokeWidth="3"
                    strokeDasharray="8 5"
                    strokeLinecap="round"
                    markerEnd="url(#checkArrowHead)"
                  />
                  {/* Attacker highlight ring */}
                  <circle
                    cx={fromPt.x}
                    cy={fromPt.y}
                    r={PIECE_R + 3.5}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2.8"
                  />

                  {/* Highlight Cannon Mount (Ngòi Pháo) */}
                  {mountPt && (
                    <g data-testid="cannon-mount-highlight">
                      <circle
                        cx={mountPt.x}
                        cy={mountPt.y}
                        r={PIECE_R + 5}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="3.2"
                        className="animate-mount-ring"
                      />
                      <rect
                        x={mountPt.x - 20}
                        y={mountPt.y - PIECE_R - 22}
                        width="40"
                        height="17"
                        rx="4"
                        fill="rgba(180, 83, 9, 0.94)"
                        stroke="#fde68a"
                        strokeWidth="1"
                      />
                      <text
                        x={mountPt.x}
                        y={mountPt.y - PIECE_R - 13}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#fef3c7"
                        fontSize="10.5"
                        fontWeight="700"
                      >
                        Ngòi
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
};
