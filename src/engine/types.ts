export type Side = 'r' | 'b';

export type PieceType = 'k' | 'a' | 'b' | 'n' | 'r' | 'c' | 'p';

export interface Piece {
  side: Side;
  type: PieceType;
}

export type Board = (Piece | null)[][]; // 10 rows (0..9) x 9 cols (0..8). Row 0 is Black top, Row 9 is Red bottom.

export interface Coord {
  row: number;
  col: number;
}

export interface Move {
  from: Coord;
  to: Coord;
  captured?: Piece | null;
}

export interface CheckAttacker {
  from: Coord;
  piece: Piece;
  mount?: Coord; // Ngòi Pháo khi chiếu bằng Pháo
}

export interface CheckInfo {
  inCheck: boolean;
  generalPos: Coord | null;
  attackers: CheckAttacker[];
}

export type GameResultReason =
  | 'ongoing'
  | 'checkmate'
  | 'stalemate'
  | 'timeout'
  | 'resign'
  | 'draw_insufficient'
  | 'draw_repetition'
  | 'draw_sixty_move'
  | 'draw_agreement';

export interface GameStatus {
  over: boolean;
  winner: Side | 'draw' | null;
  reason: GameResultReason;
  perpetualCheckWarning: Side | null;
  message: string;
}

export interface MoveRecord {
  ply: number; // 1-based ply count
  side: Side;
  move: Move;
  notation: string; // Ký hiệu chuẩn Việt Nam (vd: P2-5, M8.7)
  iccs: string; // vd: h2e2
  fenAfter: string;
  timestampMs: number; // Thời gian suy nghĩ cho nước đi này (ms)
  elapsedTotalMs: number; // Tổng thời gian trận đấu tại thời điểm đi (ms)
  inCheck: boolean;
  checkAttackers: CheckAttacker[];
  tacticTag?: string;
}

export type DifficultyLevel = 'beginner' | 'amateur' | 'master' | 'grandmaster';

export type GameMode = 'ai' | 'pvp';

export type TimeControlPresetId =
  | 'free'
  | 'blitz_3_2'
  | 'blitz_5_3'
  | 'rapid_10_5'
  | 'rapid_15_10'
  | 'classical_30_15'
  | 'custom';

export interface TimeControlConfig {
  id: TimeControlPresetId;
  label: string;
  category: string;
  initialMinutes: number; // 0 means unlimited (Free Play)
  incrementSeconds: number;
}

export interface AnalysisResult {
  scoreCp: number; // Centipawns from Red's perspective (+ = Red advantage, - = Black advantage)
  depth: number;
  nodes: number;
  bestMove: Move | null;
  pv: Move[];
  mateIn?: number;
}

export interface OpeningInfo {
  id: string;
  name: string;
  englishName: string;
  category: string;
  summary: string;
  moves: string[]; // ICCS sequence
}

export interface TacticalMotif {
  id: string;
  name: string;
  hanzi: string;
  description: string;
  severity: 'checkmate' | 'tactic' | 'positional';
}

export interface EndgamePreset {
  id: string;
  title: string;
  hanzi: string;
  difficulty: 'Cơ bản' | 'Trung cấp' | 'Cao cấp' | 'Kinh điển';
  category: string;
  description: string;
  hint: string;
  fen: string;
}
