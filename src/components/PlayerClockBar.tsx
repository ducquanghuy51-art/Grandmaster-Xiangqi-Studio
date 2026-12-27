import React from 'react';
import type { Piece, Side } from '../engine/types';
import type { PieceDisplayStyle, StudioTheme } from '../theme/themes';
import { PIECE_HANZI, PIECE_VIET_LABEL } from './PieceIcon';
import { StudioPlayerBar, studioTimeState } from './StudioUI';
import { studioColors } from '../studioColors';

interface PlayerClockBarProps {
  side: Side; playerName: string; subtitle: string; isActiveTurn: boolean; isThinking?: boolean;
  isUnlimited: boolean; remainingMs: number; incrementSeconds?: number; lastMoveThinkMs?: number;
  capturedPieces: Piece[]; materialAdvantage: number; pieceStyle: PieceDisplayStyle; theme: StudioTheme;
  pieceGlyphColor: string; pieceSurfaceColor: string; rightExtra?: React.ReactNode;
}
export function formatClockMs(ms: number): string {
  const safe = Math.max(0, ms);
  const totalSeconds = Math.floor(safe / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((safe % 1000) / 100);
  if (hours > 0) return hours + ':' + String(minutes).padStart(2,'0') + ':' + String(seconds).padStart(2,'0');
  return String(minutes).padStart(2,'0') + ':' + String(seconds).padStart(2,'0') + (safe < 10000 && safe > 0 ? '.' + tenths : '');
}
export function PlayerClockBar({ side, playerName, subtitle, isActiveTurn, isThinking, isUnlimited, remainingMs,
  incrementSeconds, lastMoveThinkMs, capturedPieces, materialAdvantage, pieceStyle, theme, pieceGlyphColor,
  pieceSurfaceColor, rightExtra }: PlayerClockBarProps) {
  const clock = isUnlimited ? '∞' : formatClockMs(remainingMs);
  return <StudioPlayerBar colors={studioColors(theme)} name={playerName} subtitle={subtitle} active={isActiveTurn} thinking={isThinking}
    testId={'player-bar-' + side} clock={clock} increment={isUnlimited ? 0 : incrementSeconds}
    timeState={studioTimeState(isUnlimited ? null : remainingMs)} clockLabel={'Đồng hồ ' + (side === 'r' ? 'Đỏ' : 'Đen') + ': ' + clock}
    extra={rightExtra}
    badge={<span className="su-xiangqi-badge" style={{background:pieceSurfaceColor,color:pieceGlyphColor,borderColor:pieceGlyphColor}}>{side === 'r' ? '帥' : '將'}</span>}
    details={capturedPieces.length ? <>
      <span className="su-xiangqi-captured">{capturedPieces.slice(0,10).map(p => pieceStyle === 'viet' ? PIECE_VIET_LABEL[p.type] : PIECE_HANZI[p.side][p.type]).join(' ')}</span>
      {capturedPieces.length > 10 && <span>+{capturedPieces.length - 10}</span>}
      {materialAdvantage > 0 && <b>+{materialAdvantage}</b>}
    </> : <span>{isUnlimited && lastMoveThinkMs && lastMoveThinkMs > 0 ? 'Nước trước ' + (lastMoveThinkMs / 1000).toFixed(1) + 's' : side === 'r' ? 'Quân Tiên' : 'Quân Hậu'}</span>}/>;
}
