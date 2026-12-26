import type { PieceType, Side } from '../engine/types';

export const PIECE_HANZI: Record<Side, Record<PieceType, string>> = {
  r: {
    k: '帥',
    a: '仕',
    b: '相',
    r: '俥',
    c: '炮',
    n: '傌',
    p: '兵',
  },
  b: {
    k: '將',
    a: '士',
    b: '象',
    r: '車',
    c: '砲',
    n: '馬',
    p: '卒',
  },
};

export const PIECE_VIET_LABEL: Record<PieceType, string> = {
  k: 'Tướng',
  a: 'Sĩ',
  b: 'Tượng',
  r: 'Xe',
  c: 'Pháo',
  n: 'Mã',
  p: 'Tốt',
};

export const PIECE_FULL_NAME: Record<Side, Record<PieceType, string>> = {
  r: {
    k: 'Tướng Đỏ',
    a: 'Sĩ Đỏ',
    b: 'Tượng Đỏ',
    r: 'Xe Đỏ',
    c: 'Pháo Đỏ',
    n: 'Mã Đỏ',
    p: 'Binh Đỏ',
  },
  b: {
    k: 'Tướng Đen',
    a: 'Sĩ Đen',
    b: 'Tượng Đen',
    r: 'Xe Đen',
    c: 'Pháo Đen',
    n: 'Mã Đen',
    p: 'Tốt Đen',
  },
};

interface IconicGlyphProps {
  type: PieceType;
  color: string;
}

/**
 * Biểu tượng SVG nội tuyến sắc nét cho chế độ hiển thị Iconic.
 * Vẽ trong tọa độ cục bộ [-16..16] quanh tâm (0,0) của quân cờ.
 */
export function IconicPieceGlyph({ type, color }: IconicGlyphProps) {
  switch (type) {
    case 'k':
      // Vương miện / Ấn soái uy nghiêm
      return (
        <g fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M-11 8 L-12 -4 L-6 1 L0 -10 L6 1 L12 -4 L11 8 Z"
            fill={color}
            fillOpacity="0.16"
          />
          <line x1="-11" y1="11.5" x2="11" y2="11.5" strokeWidth="2.3" />
          <circle cx="0" cy="-11.5" r="1.6" fill={color} stroke="none" />
          <circle cx="-12.5" cy="-5.5" r="1.4" fill={color} stroke="none" />
          <circle cx="12.5" cy="-5.5" r="1.4" fill={color} stroke="none" />
        </g>
      );
    case 'a':
      // Khiên hộ vệ Cửu cung
      return (
        <g fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M0 -12 L10 -8 L9 1 C9 7 4.5 10.5 0 12.5 C-4.5 10.5 -9 7 -9 1 L-10 -8 Z"
            fill={color}
            fillOpacity="0.14"
          />
          <path d="M0 -6.5 L0 6.5 M-4.5 -1.5 L4.5 -1.5" strokeWidth="2" />
        </g>
      );
    case 'b':
      // Tượng chiến (đầu voi cách điệu)
      return (
        <g fill="none" stroke={color} strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M-9 -6 C-12 -2 -12 5 -7 6 L-6 1 C-4 4 -1 6 1 9 C2 11 5 11.5 7 10 C8.5 9 8 7 6.5 7 C5.2 7 4.5 8 4 6.5 C3 3.5 5 1 8 0 C11 -1 12 -5 9 -8 C6 -11 -5 -11 -9 -6 Z"
            fill={color}
            fillOpacity="0.15"
          />
          <circle cx="3.5" cy="-4.5" r="1.35" fill={color} stroke="none" />
          <path d="M-2 3.5 L-7 9.5" strokeWidth="2.1" />
        </g>
      );
    case 'r':
      // Chiến Xa (tháp thành / chiến xa cổ)
      return (
        <g fill="none" stroke={color} strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M-10 -10 H-6 V-6 H-2 V-10 H2 V-6 H6 V-10 H10 V-3 L8 0 V8 H11 V11 H-11 V8 H-8 V0 L-10 -3 Z"
            fill={color}
            fillOpacity="0.15"
          />
          <line x1="-6" y1="3.5" x2="6" y2="3.5" />
          <line x1="-8" y1="8" x2="8" y2="8" />
        </g>
      );
    case 'c':
      // Khẩu Pháo cổ điển trên bánh xe
      return (
        <g fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M-11 1 L6 -8 L9 -3 L-6 6 Z"
            fill={color}
            fillOpacity="0.18"
          />
          <circle cx="-4" cy="6.5" r="4.8" fill={color} fillOpacity="0.1" />
          <circle cx="-4" cy="6.5" r="1.4" fill={color} stroke="none" />
          <circle cx="10.5" cy="-9.5" r="2" fill={color} stroke="none" />
          <line x1="-11" y1="11.5" x2="11" y2="11.5" strokeWidth="2" />
        </g>
      );
    case 'n':
      // Chiến Mã
      return (
        <g fill="none" stroke={color} strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M-8 11 H9 L7 6 C5 2 6 -2 9 -5 C10 -6.5 8 -10 4 -10 L1 -12 L0 -9 C-4 -8 -7 -4 -8 0 L-3 1 L-8 6 Z"
            fill={color}
            fillOpacity="0.16"
          />
          <circle cx="3" cy="-5.5" r="1.3" fill={color} stroke="none" />
          <line x1="-9.5" y1="11" x2="10" y2="11" strokeWidth="2.1" />
        </g>
      );
    case 'p':
      // Thương Tốt / Mũi giáo
      return (
        <g fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M0 -12 L6.5 -1 L0 3.5 L-6.5 -1 Z"
            fill={color}
            fillOpacity="0.18"
          />
          <line x1="0" y1="3.5" x2="0" y2="11.5" strokeWidth="2.2" />
          <line x1="-6" y1="7.5" x2="6" y2="7.5" strokeWidth="2" />
        </g>
      );
  }
}
