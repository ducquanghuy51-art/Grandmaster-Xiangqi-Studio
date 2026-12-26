import type { TimeControlConfig } from '../engine/types';

export type BoardThemeId = 'jade' | 'rosewood' | 'inkwash' | 'neowuxia';

export type PieceDisplayStyle = 'hanzi' | 'viet' | 'iconic';

export interface PieceColorConfig {
  glyph: string;
  surface: string;
}

export interface PairedPiecePalette {
  id: string;
  name: string;
  redName: string;
  blackName: string;
  red: PieceColorConfig;
  black: PieceColorConfig;
}

export interface StudioTheme {
  id: BoardThemeId;
  name: string;
  shortName: string;
  subtitle: string;
  isDark: boolean;
  /** 3 mini preview swatches shown on theme selector cards */
  swatches: [string, string, string];
  // App surface palette (WCAG AA paired)
  appBg: string;
  panelBg: string;
  panelElevatedBg: string;
  panelBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentText: string;
  accentSoft: string;
  // Board SVG palette
  boardFrameOuter: string;
  boardFrameInner: string;
  boardBgStart: string;
  boardBgEnd: string;
  boardGrid: string;
  boardRiverText: string;
  boardCoordText: string;
  boardHighlightLast: string;
  boardLegalDot: string;
  boardCaptureRing: string;
  // Default piece colors for this theme
  defaultRedPiece: PieceColorConfig;
  defaultBlackPiece: PieceColorConfig;
}

export const STUDIO_THEMES: Record<BoardThemeId, StudioTheme> = {
  jade: {
    id: 'jade',
    name: 'Ngọc Bích Cung Đình',
    shortName: 'Ngọc Bích',
    subtitle: 'Tối giản thanh thoát, cẩm thạch ngọc bích dịu mắt',
    isDark: false,
    swatches: ['#f5f3ee', '#9eb5a8', '#235347'],
    appBg: '#f5f3ee',
    panelBg: '#ffffff',
    panelElevatedBg: '#f4f2ec',
    panelBorder: '#e5e2da',
    textPrimary: '#1a1d1c',
    textSecondary: '#4d5451',
    textMuted: '#78807c',
    accent: '#235347',
    accentText: '#ffffff',
    accentSoft: '#e6efeb',
    boardFrameOuter: '#e7e4dc',
    boardFrameInner: '#c8c3b8',
    boardBgStart: '#e4ede7',
    boardBgEnd: '#d5e4db',
    boardGrid: '#285245',
    boardRiverText: '#235347',
    boardCoordText: '#4c665c',
    boardHighlightLast: '#a3894c',
    boardLegalDot: '#235347',
    boardCaptureRing: '#b91c1c',
    defaultRedPiece: { glyph: '#8f1d2c', surface: '#fcfaf5' },
    defaultBlackPiece: { glyph: '#1c4238', surface: '#e6f0eb' },
  },
  rosewood: {
    id: 'rosewood',
    name: 'Gỗ Hương Hoàng Gia',
    shortName: 'Gỗ Hương',
    subtitle: 'Vân gỗ trầm ấm, đường kẻ khắc vàng ánh kim',
    isDark: false,
    swatches: ['#e8d4b7', '#7b4322', '#c88c32'],
    appBg: '#f6f1e9',
    panelBg: '#fffdf9',
    panelElevatedBg: '#f4ece0',
    panelBorder: '#e5d8c5',
    textPrimary: '#241811',
    textSecondary: '#5b4636',
    textMuted: '#86705d',
    accent: '#8c441e',
    accentText: '#ffffff',
    accentSoft: '#f5e8da',
    boardFrameOuter: '#3b1c0e',
    boardFrameInner: '#c89c4d',
    boardBgStart: '#6c341a',
    boardBgEnd: '#4d2210',
    boardGrid: '#e0b86b',
    boardRiverText: '#e6c37b',
    boardCoordText: '#e0c088',
    boardHighlightLast: '#f0b849',
    boardLegalDot: '#f7d37c',
    boardCaptureRing: '#f43f5e',
    defaultRedPiece: { glyph: '#b91c1c', surface: '#faf0dc' },
    defaultBlackPiece: { glyph: '#1c1917', surface: '#f0e2c6' },
  },
  inkwash: {
    id: 'inkwash',
    name: 'Thủy Mặc Cổ Điển',
    shortName: 'Thủy Mặc',
    subtitle: 'Giấy tuyên chỉ mộc mạc, mực tàu nghệ thuật phương Đông',
    isDark: false,
    swatches: ['#f6f2e8', '#8a8275', '#23201c'],
    appBg: '#f1ece2',
    panelBg: '#fcfaf5',
    panelElevatedBg: '#f2ede3',
    panelBorder: '#dfd8ca',
    textPrimary: '#1a1815',
    textSecondary: '#4a453e',
    textMuted: '#787166',
    accent: '#2c2824',
    accentText: '#faf7f0',
    accentSoft: '#eae4d8',
    boardFrameOuter: '#dfd8c8',
    boardFrameInner: '#9e9586',
    boardBgStart: '#f8f3e8',
    boardBgEnd: '#ede4d3',
    boardGrid: '#2a2621',
    boardRiverText: '#26231e',
    boardCoordText: '#625b50',
    boardHighlightLast: '#a6261f',
    boardLegalDot: '#8a231c',
    boardCaptureRing: '#b91c1c',
    defaultRedPiece: { glyph: '#a81d18', surface: '#fdfaf3' },
    defaultBlackPiece: { glyph: '#171614', surface: '#f0e9db' },
  },
  neowuxia: {
    id: 'neowuxia',
    name: 'Ánh Kim Huyền Vũ',
    shortName: 'Ánh Kim',
    subtitle: 'Nền đá phiến tối cao cấp, lưới vàng đồng sắc sảo',
    isDark: true,
    swatches: ['#141821', '#263042', '#d4a94f'],
    appBg: '#0e1117',
    panelBg: '#161b24',
    panelElevatedBg: '#1e2532',
    panelBorder: 'rgba(212, 169, 79, 0.2)',
    textPrimary: '#f1ede4',
    textSecondary: '#c4bfb4',
    textMuted: '#888b96',
    accent: '#d4a94f',
    accentText: '#111318',
    accentSoft: 'rgba(212, 169, 79, 0.16)',
    boardFrameOuter: '#0b0e14',
    boardFrameInner: '#b58d3d',
    boardBgStart: '#1d222e',
    boardBgEnd: '#131720',
    boardGrid: '#cba352',
    boardRiverText: '#d9b566',
    boardCoordText: '#b5985c',
    boardHighlightLast: '#eab308',
    boardLegalDot: '#f0c869',
    boardCaptureRing: '#f43f5e',
    defaultRedPiece: { glyph: '#dc2626', surface: '#f8f1e4' },
    defaultBlackPiece: { glyph: '#f3d082', surface: '#232938' },
  },
};

export const THEME_ORDER: BoardThemeId[] = ['jade', 'rosewood', 'inkwash', 'neowuxia'];

export const PAIRED_PIECE_PALETTES: PairedPiecePalette[] = [
  {
    id: 'ivory-ebony',
    name: 'Ngà · Hắc Diện',
    redName: 'Đỏ Chu Sa',
    blackName: 'Đen Huyền',
    red: { glyph: '#b91c1c', surface: '#faf4e6' },
    black: { glyph: '#18181b', surface: '#eee4d0' },
  },
  {
    id: 'wine-jade',
    name: 'Rượu Vang · Lục Bảo',
    redName: 'Đỏ Rượu Vang',
    blackName: 'Ngọc Lục Bảo',
    red: { glyph: '#7f1d1d', surface: '#fcf8f2' },
    black: { glyph: '#144536', surface: '#e4f0ea' },
  },
  {
    id: 'gold-royal',
    name: 'Hoàng Kim · Lam Đêm',
    redName: 'Vàng Hoàng Kim',
    blackName: 'Xanh Lam Hoàng Gia',
    red: { glyph: '#b45309', surface: '#fef8e7' },
    black: { glyph: '#1e3a8a', surface: '#e8effc' },
  },
  {
    id: 'cinnabar-obsidian',
    name: 'Chu Sa · Huyền Vũ',
    redName: 'Chu Sa Rực',
    blackName: 'Vàng trên Đen',
    red: { glyph: '#dc2626', surface: '#faf1e4' },
    black: { glyph: '#f3d082', surface: '#1e2433' },
  },
  {
    id: 'peach-titanium',
    name: 'Hồng Đào · Titan',
    redName: 'Hồng Đào',
    blackName: 'Xám Titan',
    red: { glyph: '#be185d', surface: '#fdf2f6' },
    black: { glyph: '#334155', surface: '#edf1f5' },
  },
  {
    id: 'imperial-purple',
    name: 'Tử Cấm · Ngọc Ngà',
    redName: 'Tím Tử Cấm',
    blackName: 'Đen Trầm',
    red: { glyph: '#6d28d9', surface: '#f8f4ff' },
    black: { glyph: '#1c1917', surface: '#ede8df' },
  },
];

export interface ColorSwatch {
  name: string;
  hex: string;
}

export const CURATED_GLYPH_SWATCHES: ColorSwatch[] = [
  { name: 'Đỏ Chu Sa', hex: '#b91c1c' },
  { name: 'Đen Huyền', hex: '#18181b' },
  { name: 'Vàng Hoàng Kim', hex: '#b45309' },
  { name: 'Ngọc Lục Bảo', hex: '#047857' },
  { name: 'Xanh Lam Hoàng Gia', hex: '#1d4ed8' },
  { name: 'Tím Tử Cấm', hex: '#6d28d9' },
  { name: 'Đỏ Rượu Vang', hex: '#7f1d1d' },
  { name: 'Trắng Ngà', hex: '#faf5eb' },
  { name: 'Xám Titan', hex: '#475569' },
  { name: 'Hồng Đào', hex: '#be185d' },
  { name: 'Vàng Kim Sáng', hex: '#f3d082' },
  { name: 'Xanh Ngọc Đậm', hex: '#164e3f' },
];

export const CURATED_SURFACE_SWATCHES: ColorSwatch[] = [
  { name: 'Trắng Ngà Hoàng Gia', hex: '#faf0dc' },
  { name: 'Bạch Ngọc', hex: '#fcfbf8' },
  { name: 'Ngà Cổ Điển', hex: '#efe3cb' },
  { name: 'Ngọc Bích Nhạt', hex: '#e3f1e9' },
  { name: 'Vàng Hoàng Kim', hex: '#f4d998' },
  { name: 'Hồng Phấn Sứ', hex: '#f9e3e8' },
  { name: 'Đen Huyền Vũ', hex: '#1e222b' },
  { name: 'Gỗ Trắc Trầm', hex: '#3b2016' },
  { name: 'Đỏ Rượu Vang', hex: '#541418' },
  { name: 'Xanh Lam Đêm', hex: '#172542' },
  { name: 'Tím Tử Cấm', hex: '#2e1a47' },
  { name: 'Xám Titan', hex: '#334155' },
];

export const TIME_CONTROL_PRESETS: TimeControlConfig[] = [
  {
    id: 'free',
    label: 'Tự do',
    category: 'Tự do',
    initialMinutes: 0,
    incrementSeconds: 0,
  },
  {
    id: 'blitz_3_2',
    label: '3+2',
    category: 'Cờ chớp',
    initialMinutes: 3,
    incrementSeconds: 2,
  },
  {
    id: 'blitz_5_3',
    label: '5+3',
    category: 'Cờ chớp',
    initialMinutes: 5,
    incrementSeconds: 3,
  },
  {
    id: 'rapid_10_5',
    label: '10+5',
    category: 'Cờ nhanh',
    initialMinutes: 10,
    incrementSeconds: 5,
  },
  {
    id: 'rapid_15_10',
    label: '15+10',
    category: 'Cờ nhanh',
    initialMinutes: 15,
    incrementSeconds: 10,
  },
  {
    id: 'classical_30_15',
    label: '30+15',
    category: 'Tiêu chuẩn',
    initialMinutes: 30,
    incrementSeconds: 15,
  },
];
