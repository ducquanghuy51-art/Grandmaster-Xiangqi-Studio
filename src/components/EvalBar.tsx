import React from 'react';
import type { AnalysisResult } from '../engine/types';
import type { StudioTheme } from '../theme/themes';

interface EvalBarProps {
  analysis: AnalysisResult | null;
  flipped: boolean;
  isAnalyzing: boolean;
  winner?: 'r' | 'b' | 'draw' | null;
  theme: StudioTheme;
}

/**
 * Thanh đánh giá ưu thế dọc sát mép trái bàn cờ (phong cách Grandmaster Studio).
 */
export const EvalBar: React.FC<EvalBarProps> = ({
  analysis,
  flipped,
  isAnalyzing,
  winner = null,
  theme,
}) => {
  const scoreCp = analysis?.scoreCp ?? 0;
  const mateIn = analysis?.mateIn;

  // Red win percentage [4..96]
  let redPercent = 50;
  if (winner === 'r') {
    redPercent = 100;
  } else if (winner === 'b') {
    redPercent = 0;
  } else if (winner === 'draw') {
    redPercent = 50;
  } else if (mateIn !== undefined) {
    redPercent = mateIn > 0 ? 96 : 4;
  } else {
    const normalized = 1 / (1 + Math.exp(-scoreCp / 340));
    redPercent = Math.max(5, Math.min(95, Math.round(normalized * 100)));
  }

  // If not flipped: Black is top, Red is bottom.
  const topPercent = flipped ? redPercent : 100 - redPercent;

  const formattedScore = (() => {
    if (winner === 'r') return '1-0';
    if (winner === 'b') return '0-1';
    if (winner === 'draw') return '½-½';
    if (mateIn !== undefined) {
      return `M${Math.abs(mateIn)}`;
    }
    const val = (scoreCp / 100).toFixed(1);
    return scoreCp > 0 ? `+${val}` : val;
  })();

  const redFavored =
    winner !== null
      ? winner === 'r'
      : mateIn !== undefined
        ? mateIn > 0
        : scoreCp >= 0;

  const scoreAtTop = flipped ? redFavored : !redFavored;

  // Harmonized reference split colors (burgundy-crimson vs celadon-sage / obsidian)
  const blackBarColor = theme.isDark ? '#252c3d' : '#6c1f2e';
  const redBarColor = theme.isDark ? '#c98e38' : '#b7cfc6';
  const topColor = flipped ? redBarColor : blackBarColor;
  const bottomColor = flipped ? blackBarColor : redBarColor;
  const topTextColor = flipped
    ? theme.isDark
      ? '#111318'
      : '#1a2e27'
    : '#f8fafc';
  const bottomTextColor = flipped
    ? '#f8fafc'
    : theme.isDark
      ? '#111318'
      : '#1a2e27';

  return (
    <div
      className="hidden sm:flex flex-col self-stretch select-none"
      data-testid="coach-eval-bar"
      aria-label={`Đánh giá thế cờ: ${formattedScore}`}
    >
      <div
        className="relative w-6 flex-1 min-h-[260px] overflow-hidden rounded-lg flex flex-col"
        style={{
          border: `1px solid ${theme.panelBorder}`,
          backgroundColor: bottomColor,
        }}
      >
        {/* Top bar section */}
        <div
          className="w-full transition-all duration-300 ease-out"
          style={{
            height: `${topPercent}%`,
            backgroundColor: topColor,
          }}
        />
        {/* Bottom bar section */}
        <div
          className="w-full flex-1"
          style={{
            backgroundColor: bottomColor,
          }}
        />

        {/* Center equilibrium hairline */}
        <div
          className="absolute left-0 right-0 top-1/2 h-[1.5px] -translate-y-1/2"
          style={{ backgroundColor: 'rgba(0,0,0,0.22)' }}
        />

        {/* Numeric Score Readout pinned cleanly inside top or bottom */}
        <span
          className="pointer-events-none absolute left-0 right-0 text-center font-mono-num text-[9.5px] font-bold leading-none tracking-tighter"
          style={{
            top: scoreAtTop ? '6px' : undefined,
            bottom: scoreAtTop ? undefined : '6px',
            color: scoreAtTop ? topTextColor : bottomTextColor,
          }}
        >
          {isAnalyzing ? '…' : formattedScore}
        </span>
      </div>
    </div>
  );
};
