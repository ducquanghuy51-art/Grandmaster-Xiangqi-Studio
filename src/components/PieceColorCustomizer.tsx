import React, { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { Side } from '../engine/types';
import {
  CURATED_GLYPH_SWATCHES,
  CURATED_SURFACE_SWATCHES,
  PAIRED_PIECE_PALETTES,
  STUDIO_THEMES,
  THEME_ORDER,
  type BoardThemeId,
  type PieceColorConfig,
  type PieceDisplayStyle,
  type StudioTheme,
} from '../theme/themes';
import { hexToHsl, hslToHex, resolvePieceColors } from '../utils/colorContrast';
import { IconicPieceGlyph } from './PieceIcon';

interface PieceColorCustomizerProps {
  theme: StudioTheme;
  themeId: BoardThemeId;
  pieceStyle: PieceDisplayStyle;
  redColors: PieceColorConfig;
  blackColors: PieceColorConfig;
  autoContrast: boolean;
  onThemeChange: (id: BoardThemeId) => void;
  onPieceStyleChange: (style: PieceDisplayStyle) => void;
  onRedColorsChange: (colors: PieceColorConfig) => void;
  onBlackColorsChange: (colors: PieceColorConfig) => void;
  onAutoContrastChange: (enabled: boolean) => void;
  onResetColorsToTheme: () => void;
}

export const PieceColorCustomizer: React.FC<PieceColorCustomizerProps> = ({
  theme,
  themeId,
  pieceStyle,
  redColors,
  blackColors,
  autoContrast,
  onThemeChange,
  onPieceStyleChange,
  onRedColorsChange,
  onBlackColorsChange,
  onAutoContrastChange,
  onResetColorsToTheme,
}) => {
  const [activeSide, setActiveSide] = useState<Side>('r');
  const [activeTarget, setActiveTarget] = useState<'glyph' | 'surface'>('glyph');
  const [showHsl, setShowHsl] = useState<boolean>(false);

  const currentColors = activeSide === 'r' ? redColors : blackColors;
  const setCurrentColors = activeSide === 'r' ? onRedColorsChange : onBlackColorsChange;

  const activeHex = activeTarget === 'glyph' ? currentColors.glyph : currentColors.surface;
  const hsl = useMemo(() => hexToHsl(activeHex), [activeHex]);

  const resolvedRed = useMemo(
    () => resolvePieceColors(redColors.glyph, redColors.surface, theme.boardBgStart, autoContrast),
    [redColors.glyph, redColors.surface, theme.boardBgStart, autoContrast],
  );
  const resolvedBlack = useMemo(
    () =>
      resolvePieceColors(blackColors.glyph, blackColors.surface, theme.boardBgStart, autoContrast),
    [blackColors.glyph, blackColors.surface, theme.boardBgStart, autoContrast],
  );
  const resolved = activeSide === 'r' ? resolvedRed : resolvedBlack;

  const updateHex = (hex: string) => {
    if (activeTarget === 'glyph') {
      setCurrentColors({ ...currentColors, glyph: hex });
    } else {
      setCurrentColors({ ...currentColors, surface: hex });
    }
  };

  return (
    <div className="space-y-4 text-xs" data-testid="style-customizer-panel">
      {/* 1. Chủ đề bàn cờ (4 stacked horizontal cards with 3 swatches on right) */}
      <div className="space-y-2">
        <div className="font-semibold" style={{ color: theme.textPrimary }}>
          Chủ đề bàn cờ
        </div>
        <div className="space-y-2">
          {THEME_ORDER.map((id) => {
            const t = STUDIO_THEMES[id];
            const active = themeId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onThemeChange(id)}
                className="w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? theme.accentSoft : theme.panelElevatedBg,
                  border: `1.5px solid ${active ? theme.accent : theme.panelBorder}`,
                  color: theme.textPrimary,
                }}
              >
                <div className="min-w-0">
                  <div className="font-semibold leading-tight truncate">{t.name}</div>
                  <div
                    className="mt-0.5 text-[10.5px] truncate"
                    style={{ color: theme.textMuted }}
                  >
                    {t.subtitle}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                  {t.swatches.map((hex, idx) => (
                    <span
                      key={idx}
                      className="h-4 w-4 rounded-[4px]"
                      style={{
                        backgroundColor: hex,
                        border: '1px solid rgba(0,0,0,0.16)',
                      }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Nghệ thuật mặt quân cờ (3 cards with live piece preview) */}
      <div
        className="pt-3.5 space-y-2"
        style={{ borderTop: `1px solid ${theme.panelBorder}` }}
      >
        <div className="font-semibold" style={{ color: theme.textPrimary }}>
          Nghệ thuật mặt quân cờ
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'hanzi', label: 'Chữ Hán' },
              { id: 'viet', label: 'Chữ Việt' },
              { id: 'iconic', label: 'Biểu tượng' },
            ] as const
          ).map((opt) => {
            const active = pieceStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPieceStyleChange(opt.id)}
                className="flex flex-col items-center justify-center gap-1.5 rounded-xl py-2.5 px-1.5 transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? theme.accentSoft : theme.panelElevatedBg,
                  border: `1.5px solid ${active ? theme.accent : theme.panelBorder}`,
                  color: theme.textPrimary,
                }}
              >
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full shadow-sm"
                  style={{
                    backgroundColor: resolvedRed.surface,
                    border: `1.5px solid ${resolvedRed.ring}`,
                    color: resolvedRed.glyph,
                  }}
                  aria-hidden="true"
                >
                  {opt.id === 'hanzi' && (
                    <span className="font-calligraphy text-lg font-bold leading-none">帥</span>
                  )}
                  {opt.id === 'viet' && (
                    <span className="text-[9.5px] font-bold leading-none">Tướng</span>
                  )}
                  {opt.id === 'iconic' && (
                    <svg viewBox="-16 -16 32 32" className="h-6 w-6">
                      <IconicPieceGlyph type="k" color={resolvedRed.glyph} />
                    </svg>
                  )}
                </div>
                <span className="text-[11px] font-semibold whitespace-nowrap">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Bộ phối màu quý phái (2x3 paired palettes with overlapping dots) */}
      <div
        className="pt-3.5 space-y-2"
        style={{ borderTop: `1px solid ${theme.panelBorder}` }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold" style={{ color: theme.textPrimary }}>
            Bộ phối màu quý phái
          </span>
          <button
            type="button"
            onClick={onResetColorsToTheme}
            className="text-[11px] underline-offset-2 hover:underline cursor-pointer whitespace-nowrap"
            style={{ color: theme.textSecondary }}
          >
            Mặc định
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {PAIRED_PIECE_PALETTES.map((pair) => {
            const isSelected =
              redColors.glyph.toLowerCase() === pair.red.glyph.toLowerCase() &&
              blackColors.glyph.toLowerCase() === pair.black.glyph.toLowerCase();
            return (
              <button
                key={pair.id}
                type="button"
                onClick={() => {
                  onRedColorsChange(pair.red);
                  onBlackColorsChange(pair.black);
                }}
                className="flex items-center gap-2 rounded-full px-2.5 py-1.5 text-left transition-all cursor-pointer"
                style={{
                  backgroundColor: isSelected ? theme.accentSoft : theme.panelElevatedBg,
                  border: `1px solid ${isSelected ? theme.accent : theme.panelBorder}`,
                  color: theme.textPrimary,
                }}
              >
                <span className="flex items-center shrink-0" aria-hidden="true">
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{
                      backgroundColor: pair.red.glyph,
                      border: `1.5px solid ${pair.red.surface}`,
                    }}
                  />
                  <span
                    className="-ml-1.5 h-3.5 w-3.5 rounded-full"
                    style={{
                      backgroundColor: pair.black.glyph,
                      border: `1.5px solid ${pair.black.surface}`,
                    }}
                  />
                </span>
                <span className="text-[11px] font-medium truncate">{pair.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Individual Side Color Picker + Full-Spectrum HSL */}
      <div
        className="pt-3.5 space-y-2.5"
        style={{ borderTop: `1px solid ${theme.panelBorder}` }}
      >
        {/* Side selector + Phổ HSL toggle button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSide('r')}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: activeSide === 'r' ? theme.accentSoft : theme.panelElevatedBg,
                border: `1px solid ${activeSide === 'r' ? theme.accent : theme.panelBorder}`,
                color: theme.textPrimary,
              }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: resolvedRed.glyph }}
                aria-hidden="true"
              />
              Quân Đỏ
            </button>
            <button
              type="button"
              onClick={() => setActiveSide('b')}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: activeSide === 'b' ? theme.accentSoft : theme.panelElevatedBg,
                border: `1px solid ${activeSide === 'b' ? theme.accent : theme.panelBorder}`,
                color: theme.textPrimary,
              }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: resolvedBlack.glyph }}
                aria-hidden="true"
              />
              Quân Đen
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHsl((s) => !s)}
            className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: showHsl ? theme.accent : theme.panelElevatedBg,
              color: showHsl ? theme.accentText : theme.textPrimary,
              border: `1px solid ${showHsl ? theme.accent : theme.panelBorder}`,
            }}
          >
            Phổ HSL
          </button>
        </div>

        {/* Glyph vs Surface Target Selector */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTarget('glyph')}
            className="rounded-lg px-2 py-1.5 text-[11px] font-medium cursor-pointer"
            style={{
              backgroundColor: activeTarget === 'glyph' ? theme.accentSoft : 'transparent',
              color: theme.textPrimary,
              border: `1px solid ${activeTarget === 'glyph' ? theme.accent : theme.panelBorder}`,
            }}
          >
            Màu chữ &amp; viền
          </button>
          <button
            type="button"
            onClick={() => setActiveTarget('surface')}
            className="rounded-lg px-2 py-1.5 text-[11px] font-medium cursor-pointer"
            style={{
              backgroundColor: activeTarget === 'surface' ? theme.accentSoft : 'transparent',
              color: theme.textPrimary,
              border: `1px solid ${activeTarget === 'surface' ? theme.accent : theme.panelBorder}`,
            }}
          >
            Màu nền mặt quân
          </button>
        </div>

        {/* Curated 6-col Square Swatch Grid */}
        <div className="grid grid-cols-6 gap-1.5">
          {(activeTarget === 'glyph' ? CURATED_GLYPH_SWATCHES : CURATED_SURFACE_SWATCHES).map(
            (sw) => {
              const selected = activeHex.toLowerCase() === sw.hex.toLowerCase();
              return (
                <button
                  key={`${activeTarget}-${sw.hex}`}
                  type="button"
                  title={sw.name}
                  aria-label={`Chọn màu ${sw.name}`}
                  onClick={() => updateHex(sw.hex)}
                  className="h-7 w-full rounded-md transition-transform hover:scale-105 cursor-pointer"
                  style={{
                    backgroundColor: sw.hex,
                    border: selected
                      ? `2px solid ${theme.accent}`
                      : '1px solid rgba(128,128,128,0.28)',
                    boxShadow: selected ? `0 0 0 2px ${theme.panelBg}` : 'none',
                  }}
                />
              );
            },
          )}
        </div>

        {/* Expandable Full-Spectrum HSL Color Picker */}
        {showHsl && (
          <div
            className="space-y-2 rounded-xl p-2.5"
            style={{
              backgroundColor: theme.panelElevatedBg,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold" style={{ color: theme.textSecondary }}>
                Toàn phổ HSL
              </span>
              <span className="font-mono-num" style={{ color: theme.textMuted }}>
                {activeHex.toUpperCase()}
              </span>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between text-[10.5px]" style={{ color: theme.textMuted }}>
                <span>Sắc độ (H)</span>
                <span className="font-mono-num">{hsl.h}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={hsl.h}
                aria-label="Sắc độ Hue"
                onChange={(e) =>
                  updateHex(hslToHex({ h: Number(e.target.value), s: hsl.s, l: hsl.l }))
                }
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{
                  background:
                    'linear-gradient(to right, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
                }}
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-[10.5px]" style={{ color: theme.textMuted }}>
                <span>Bão hòa (S)</span>
                <span className="font-mono-num">{hsl.s}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={hsl.s}
                aria-label="Độ bão hòa Saturation"
                onChange={(e) =>
                  updateHex(hslToHex({ h: hsl.h, s: Number(e.target.value), l: hsl.l }))
                }
                className="w-full h-1.5 rounded-full cursor-pointer"
                style={{ accentColor: theme.accent }}
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-[10.5px]" style={{ color: theme.textMuted }}>
                <span>Độ sáng (L)</span>
                <span className="font-mono-num">{hsl.l}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={96}
                value={hsl.l}
                aria-label="Độ sáng Lightness"
                onChange={(e) =>
                  updateHex(hslToHex({ h: hsl.h, s: hsl.s, l: Number(e.target.value) }))
                }
                className="w-full h-1.5 rounded-full cursor-pointer"
                style={{ accentColor: theme.accent }}
              />
            </label>
          </div>
        )}

        {/* Auto-Contrast Protection */}
        <div
          className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2"
          style={{
            backgroundColor: theme.panelElevatedBg,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: resolved.contrast >= 4.5 ? '#10b981' : '#f59e0b' }}
            />
            <div className="leading-tight truncate">
              <div className="text-[11px] font-medium truncate" style={{ color: theme.textPrimary }}>
                Tự bảo vệ tương phản
              </div>
              <div className="text-[10px] font-mono-num" style={{ color: theme.textMuted }}>
                {resolved.contrast}:1 · {resolved.autoAdjusted ? 'Đã tối ưu' : 'Sắc nét'}
              </div>
            </div>
          </div>

          <input
            type="checkbox"
            checked={autoContrast}
            aria-label="Bật tự động tối ưu độ tương phản màu quân cờ"
            onChange={(e) => onAutoContrastChange(e.target.checked)}
            className="h-4 w-4 cursor-pointer shrink-0"
            style={{ accentColor: theme.accent }}
          />
        </div>
      </div>
    </div>
  );
};
