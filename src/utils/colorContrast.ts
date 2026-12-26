/**
 * WCAG 2.1 Color Contrast & HSL Conversion Utilities
 * Ensures custom piece glyphs, surfaces, and borders always maintain crisp legibility
 * against any selected board theme.
 */

export interface HSL {
  h: number; // 0..360
  s: number; // 0..100
  l: number; // 0..100
}

export interface RGB {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToHsl(hex: string): HSL {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex({ h, s, l }: HSL): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;

  let r1 = 0,
    g1 = 0,
    b1 = 0;
  if (hue < 60) {
    r1 = c;
    g1 = x;
  } else if (hue < 120) {
    r1 = x;
    g1 = c;
  } else if (hue < 180) {
    g1 = c;
    b1 = x;
  } else if (hue < 240) {
    g1 = x;
    b1 = c;
  } else if (hue < 300) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }

  return rgbToHex({
    r: (r1 + m) * 255,
    g: (g1 + m) * 255,
    b: (b1 + m) * 255,
  });
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lA = relativeLuminance(hexA);
  const lB = relativeLuminance(hexB);
  const lighter = Math.max(lA, lB);
  const darker = Math.min(lA, lB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function shiftLightness(hex: string, deltaL: number): string {
  const hsl = hexToHsl(hex);
  return hslToHex({
    h: hsl.h,
    s: hsl.s,
    l: Math.max(4, Math.min(97, hsl.l + deltaL)),
  });
}

export interface ResolvedPieceColors {
  glyph: string;
  surface: string;
  surfaceHighlight: string;
  surfaceEdge: string;
  ring: string;
  outerHalo: string;
  contrast: number;
  autoAdjusted: boolean;
}

/**
 * Tự động tối ưu độ tương phản giữa chữ (glyph), mặt quân (surface) và mặt bàn cờ (boardBg)
 * để quân cờ luôn sắc nét, có chiều sâu 3D và không bao giờ bị chìm màu.
 */
export function resolvePieceColors(
  desiredGlyph: string,
  desiredSurface: string,
  boardBg: string,
  autoContrast = true,
): ResolvedPieceColors {
  let glyph = desiredGlyph;
  let surface = desiredSurface;
  let autoAdjusted = false;

  const initialRatio = contrastRatio(glyph, surface);
  if (autoContrast && initialRatio < 4.5) {
    const surfaceLum = relativeLuminance(surface);
    const glyphHsl = hexToHsl(glyph);
    // Shift glyph lightness away from surface luminance until contrast >= 5.2
    const goDarker = surfaceLum > 0.32;
    let bestGlyph = glyph;
    let bestRatio = initialRatio;
    for (let step = 4; step <= 88; step += 4) {
      const nextL = goDarker
        ? Math.max(4, glyphHsl.l - step)
        : Math.min(96, glyphHsl.l + step);
      const candidate = hslToHex({
        h: glyphHsl.h,
        s: Math.min(100, glyphHsl.s + (goDarker ? 6 : -8)),
        l: nextL,
      });
      const r = contrastRatio(candidate, surface);
      if (r > bestRatio) {
        bestRatio = r;
        bestGlyph = candidate;
      }
      if (r >= 5.4) break;
    }
    if (bestRatio < 4.5) {
      bestGlyph = goDarker ? '#14110f' : '#fcfaf5';
      bestRatio = contrastRatio(bestGlyph, surface);
    }
    glyph = bestGlyph;
    autoAdjusted = true;
  }

  // Ensure outer rim stands out crisply against the current board background
  const boardContrast = contrastRatio(surface, boardBg);
  const boardLum = relativeLuminance(boardBg);
  const surfaceLum = relativeLuminance(surface);

  const surfaceHighlight = shiftLightness(surface, surfaceLum > 0.85 ? 5 : 14);
  const surfaceEdge = shiftLightness(surface, surfaceLum < 0.2 ? 12 : -22);
  const outerHalo =
    boardContrast < 2.2
      ? boardLum > 0.35
        ? 'rgba(20, 14, 10, 0.72)'
        : 'rgba(252, 240, 210, 0.65)'
      : 'rgba(0, 0, 0, 0.42)';

  return {
    glyph,
    surface,
    surfaceHighlight,
    surfaceEdge,
    ring: glyph,
    outerHalo,
    contrast: Number(contrastRatio(glyph, surface).toFixed(1)),
    autoAdjusted,
  };
}
