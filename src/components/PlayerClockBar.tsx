import React from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import type { Piece, Side } from '../engine/types';
import type { PieceDisplayStyle, StudioTheme } from '../theme/themes';
import { PIECE_HANZI, PIECE_VIET_LABEL } from './PieceIcon';

interface PlayerClockBarProps {
  side: Side;
  playerName: string;
  subtitle: string;
  isActiveTurn: boolean;
  isThinking?: boolean;
  isUnlimited: boolean;
  remainingMs: number;
  incrementSeconds?: number;
  lastMoveThinkMs?: number;
  capturedPieces: Piece[];
  materialAdvantage: number;
  pieceStyle: PieceDisplayStyle;
  theme: StudioTheme;
  pieceGlyphColor: string;
  pieceSurfaceColor: string;
  rightExtra?: React.ReactNode;
}

export function formatClockMs(ms: number): string {
  const safe = Math.max(0, ms);
  const totalSeconds = Math.floor(safe / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((safe % 1000) / 100);

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  if (safe < 10000 && safe > 0) {
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export const PlayerClockBar: React.FC<PlayerClockBarProps> = ({
  side,
  playerName,
  subtitle,
  isActiveTurn,
  isThinking = false,
  isUnlimited,
  remainingMs,
  incrementSeconds = 0,
  lastMoveThinkMs,
  capturedPieces,
  materialAdvantage,
  pieceStyle,
  theme,
  pieceGlyphColor,
  pieceSurfaceColor,
  rightExtra,
}) => {
  const isCritical = !isUnlimited && remainingMs > 0 && remainingMs < 10000;
  const isLow = !isUnlimited && remainingMs >= 10000 && remainingMs < 30000;
  const isFlagged = !isUnlimited && remainingMs <= 0;

  const clockBg =
    isFlagged || isCritical
      ? 'rgba(185, 28, 28, 0.14)'
      : isLow
        ? 'rgba(217, 119, 6, 0.15)'
        : isActiveTurn
          ? theme.accentSoft
          : theme.panelElevatedBg;

  const clockTextColor =
    isFlagged || isCritical
      ? theme.isDark
        ? '#fca5a5'
        : '#b91c1c'
      : isLow
        ? theme.isDark
          ? '#fcd34d'
          : '#b45309'
        : theme.textPrimary;

  const clockBorder =
    isFlagged || isCritical
      ? 'rgba(239, 68, 68, 0.55)'
      : isLow
        ? 'rgba(245, 158, 11, 0.5)'
        : isActiveTurn
          ? theme.accent
          : theme.panelBorder;

  return (
    <div
      className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 transition-colors duration-200 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
      style={{
        backgroundColor: theme.panelBg,
        border: `1.5px solid ${isActiveTurn ? theme.accent : theme.panelBorder}`,
      }}
      data-testid={`player-bar-${side}`}
    >
      {/* Left: Framed Square Piece Badge + Player Name + Captured Pieces */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-inner"
          style={{
            backgroundColor: theme.panelElevatedBg,
            border: `1px solid ${theme.panelBorder}`,
          }}
          aria-hidden="true"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full font-calligraphy text-sm font-bold shadow-sm"
            style={{
              backgroundColor: pieceSurfaceColor,
              color: pieceGlyphColor,
              border: `1.5px solid ${pieceGlyphColor}`,
            }}
          >
            {side === 'r' ? '帥' : '將'}
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="truncate text-[13.5px] font-bold"
              style={{ color: theme.textPrimary }}
            >
              <span className="name-full">{playerName}</span>
              <span className="name-compact">{playerName.startsWith('AI') ? 'AI' : playerName.replace('Người chơi ', '')}</span>
            </span>
            <span
              className="text-xs whitespace-nowrap shrink-0"
              style={{ color: theme.textMuted }}
            >
              · {subtitle}
            </span>
          </div>

          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] min-h-[16px] overflow-hidden">
            {capturedPieces.length > 0 ? (
              <div
                className="flex items-center gap-1 truncate"
                style={{ color: theme.textSecondary }}
              >
                <span className="truncate font-calligraphy">
                  {capturedPieces
                    .slice(0, 10)
                    .map((p) =>
                      pieceStyle === 'viet'
                        ? PIECE_VIET_LABEL[p.type]
                        : PIECE_HANZI[p.side][p.type],
                    )
                    .join(' ')}
                  {capturedPieces.length > 10 ? ` +${capturedPieces.length - 10}` : ''}
                </span>
                {materialAdvantage > 0 && (
                  <span
                    className="font-mono-num font-semibold shrink-0"
                    style={{ color: theme.accent }}
                  >
                    +{materialAdvantage}
                  </span>
                )}
              </div>
            ) : (
              <span style={{ color: theme.textMuted }}>
                {isUnlimited && lastMoveThinkMs !== undefined && lastMoveThinkMs > 0
                  ? `Nước trước ${(lastMoveThinkMs / 1000).toFixed(1)}s`
                  : side === 'r'
                    ? 'Quân Tiên'
                    : 'Quân Hậu'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Optional inline actions + Status Text + Framed Clock Pill */}
      <div className="flex items-center gap-2.5 shrink-0">
        {rightExtra}

        <span
          className="hidden sm:inline text-xs font-medium whitespace-nowrap"
          style={{
            color: isThinking
              ? theme.accent
              : isActiveTurn
                ? theme.textPrimary
                : theme.textMuted,
          }}
        >
          {isThinking ? 'Đang suy nghĩ…' : isActiveTurn ? 'Đến lượt đi' : 'Đang chờ'}
        </span>

        <div
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 shrink-0 transition-colors"
          style={{
            backgroundColor: clockBg,
            border: `1px solid ${clockBorder}`,
            color: clockTextColor,
          }}
          aria-label={`Đồng hồ $<span className="name-full">{playerName}</span>
              <span className="name-compact">{playerName.startsWith('AI') ? 'AI' : playerName.replace('Người chơi ', '')}</span>`}
        >
          {isCritical || isFlagged ? (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Clock className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
          )}
          <span className="font-mono-num text-[15px] font-bold tracking-tight whitespace-nowrap">
            {formatClockMs(remainingMs)}
          </span>
          {!isUnlimited && incrementSeconds > 0 && (
            <span
              className="font-mono-num text-[10px] font-semibold opacity-70 whitespace-nowrap"
              title={`Cộng ${incrementSeconds} giây mỗi nước đi`}
            >
              +{incrementSeconds}
            </span>
          )}
          {isUnlimited && (
            <span className="text-[10px] opacity-70 whitespace-nowrap">∞</span>
          )}
        </div>
      </div>
    </div>
  );
};
