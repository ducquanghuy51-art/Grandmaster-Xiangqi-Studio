import type { StudioTheme } from './theme/themes';
import type { StudioColors } from './components/StudioUI';
export function studioColors(t: StudioTheme): StudioColors {
  return { surface:t.panelBg, elevated:t.panelElevatedBg, border:t.panelBorder, accent:t.accent,
    accentSoft:t.accentSoft, ink:t.accentText, text:t.textPrimary, secondary:t.textSecondary, muted:t.textMuted };
}
