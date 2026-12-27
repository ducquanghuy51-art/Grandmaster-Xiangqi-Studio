import React, { useMemo } from 'react';
import { Play } from 'lucide-react';
import type { DifficultyLevel, GameMode, Move, Side } from '../engine/types';
import { INITIAL_FEN, applyMove, parseFen } from '../engine/xiangqi';
import { iccsToMove } from '../engine/notation';
import {
  STUDIO_THEMES,
  THEME_ORDER,
  type BoardThemeId,
  type PieceColorConfig,
  type PieceDisplayStyle,
  type StudioTheme,
} from '../theme/themes';
import { XiangqiBoard } from './XiangqiBoard';

interface TitleScreenProps {
  theme: StudioTheme;
  themeId: BoardThemeId;
  pieceStyle: PieceDisplayStyle;
  redColors: PieceColorConfig;
  blackColors: PieceColorConfig;
  autoContrast: boolean;
  gameMode: GameMode;
  playerSide: Side;
  difficulty: DifficultyLevel;
  onThemeChange: (id: BoardThemeId) => void;
  onGameModeChange: (mode: GameMode) => void;
  onPlayerSideChange: (side: Side) => void;
  onDifficultyChange: (diff: DifficultyLevel) => void;
  scores: {wins: number; losses: number; draws: number};
  onResume?: () => void;
  onStartMatch: () => void;
}

const DIFFICULTY_CARDS: { id: DifficultyLevel; label: string; elo: string }[] = [
  { id: 'beginner', label: 'Tập sự', elo: '1100 Elo' },
  { id: 'amateur', label: 'Nghiệp dư', elo: '1550 Elo' },
  { id: 'master', label: 'Kiện tướng', elo: '2050 Elo' },
  { id: 'grandmaster', label: 'Đại kiện tướng', elo: '2500+ Elo' },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  theme,
  themeId,
  pieceStyle,
  redColors,
  blackColors,
  autoContrast,
  gameMode,
  playerSide,
  difficulty,
  onThemeChange,
  onGameModeChange,
  onPlayerSideChange,
  onDifficultyChange,
  onStartMatch, scores, onResume,
}) => {
  // Decorative live board showing Pháo Đầu đối Bình Phong Mã opening
  const preview = useMemo(() => {
    const parsed = parseFen(INITIAL_FEN);
    if (!parsed.ok) return { board: [], lastMove: null as Move | null };
    let board = parsed.data.board;
    let lastMove: Move | null = null;
    const sampleMoves = ['h2e2', 'h9g7', 'h0g2', 'b9c7'];
    for (const iccs of sampleMoves) {
      const m = iccsToMove(board, iccs);
      if (m) {
        board = applyMove(board, m).board;
        lastMove = m;
      }
    }
    return { board, lastMove };
  }, []);

  return (
    <div
      className="lobby w-full flex flex-col justify-between transition-colors duration-300"
      style={{
        backgroundColor: theme.appBg,
        color: theme.textPrimary,
      }}
      data-testid="title-screen"
    >
      {/* Main Centered Hero Split */}
      <div className="flex-1 flex items-center justify-center px-5 py-8 sm:px-10 lg:px-16">
        <div className="w-full max-w-[1160px] grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-10 lg:gap-14 items-center">
          {/* Left Column: Brand, Description, Setup Controls, Primary CTA */}
          <div className="space-y-6">
            {/* Brand Emblem & Serif Title */}
            <div className="flex items-center gap-4">
              <div
                className="flex h-14 w-12 shrink-0 items-center justify-center"
                aria-hidden="true"
              >
                <svg viewBox="0 0 48 54" className="h-14 w-12">
                  <path
                    d="M24 3 L43 11 V28 C43 40 34 48 24 51 C14 48 5 40 5 28 V11 Z"
                    fill={theme.panelBg}
                    stroke={theme.accent}
                    strokeWidth="2.4"
                  />
                  <text
                    x="24"
                    y="29"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={theme.accent}
                    className="font-calligraphy"
                    fontSize="23"
                    fontWeight="700"
                  >
                    帥
                  </text>
                </svg>
              </div>
              <div className="min-w-0">
                <h1
                  className="font-display text-3xl sm:text-[34px] font-bold tracking-[0.12em] leading-none uppercase"
                  style={{ color: theme.textPrimary }}
                >
                  GRANDMASTER
                </h1>
                <div
                  className="my-1.5 h-px w-full"
                  style={{ backgroundColor: theme.panelBorder }}
                />
                <div
                  className="text-xs sm:text-[13px] font-medium tracking-[0.26em] uppercase"
                  style={{ color: theme.textSecondary }}
                >
                  XIANGQI STUDIO
                </div>
              </div>
            </div>

            {/* Intro Paragraph */}
            <p
              className="text-sm sm:text-[15px] leading-relaxed max-w-[520px]"
              style={{ color: theme.textSecondary }}
            >
              Đấu trường Cờ Tướng chuẩn giải đấu tích hợp trí tuệ nhân tạo Đại Kiện Tướng, nhận diện khai cuộc kinh điển &amp; tàn cuộc sát pháp, phân tích chiến thuật thời gian thực và xưởng tùy biến bàn cờ toàn phổ màu.
            </p>

            {/* Board Theme Selector (4 cards with 3 swatches) */}
            <div className="space-y-2">
              <div
                className="text-xs font-medium"
                style={{ color: theme.textSecondary }}
              >
                Phong cách bàn cờ
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {THEME_ORDER.map((id) => {
                  const t = STUDIO_THEMES[id];
                  const active = themeId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onThemeChange(id)}
                      className="rounded-xl p-2.5 text-left transition-all cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accentSoft : theme.panelBg,
                        border: `1.5px solid ${active ? theme.accent : theme.panelBorder}`,
                        color: theme.textPrimary,
                      }}
                    >
                      <div className="flex items-center gap-1.5 mb-2">
                        {t.swatches.map((hex, idx) => (
                          <span
                            key={idx}
                            className="h-3.5 w-3.5 rounded-[4px]"
                            style={{
                              backgroundColor: hex,
                              border: '1px solid rgba(0,0,0,0.14)',
                            }}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <div className="text-xs font-semibold leading-tight truncate">
                        {t.shortName}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mode & Side Segmented Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <div
                  className="text-xs font-medium"
                  style={{ color: theme.textSecondary }}
                >
                  Chế độ đấu
                </div>
                <div
                  className="grid grid-cols-2 gap-1 p-1 rounded-xl"
                  style={{
                    backgroundColor: theme.panelBg,
                    border: `1px solid ${theme.panelBorder}`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onGameModeChange('ai')}
                    className="rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: gameMode === 'ai' ? theme.accent : 'transparent',
                      color: gameMode === 'ai' ? theme.accentText : theme.textSecondary,
                    }}
                  >
                    Đấu AI
                  </button>
                  <button
                    type="button"
                    onClick={() => onGameModeChange('pvp')}
                    className="rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: gameMode === 'pvp' ? theme.accent : 'transparent',
                      color: gameMode === 'pvp' ? theme.accentText : theme.textSecondary,
                    }}
                  >
                    2 Người
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div
                  className="text-xs font-medium"
                  style={{ color: theme.textSecondary }}
                >
                  Cầm quân
                </div>
                <div
                  className="grid grid-cols-2 gap-1 p-1 rounded-xl"
                  style={{
                    backgroundColor: theme.panelBg,
                    border: `1px solid ${theme.panelBorder}`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onPlayerSideChange('r')}
                    className="rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: playerSide === 'r' ? theme.accent : 'transparent',
                      color: playerSide === 'r' ? theme.accentText : theme.textSecondary,
                    }}
                  >
                    Đỏ (Tiên)
                  </button>
                  <button
                    type="button"
                    onClick={() => onPlayerSideChange('b')}
                    className="rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: playerSide === 'b' ? theme.accent : 'transparent',
                      color: playerSide === 'b' ? theme.accentText : theme.textSecondary,
                    }}
                  >
                    Đen (Hậu)
                  </button>
                </div>
              </div>
            </div>

            {/* AI Difficulty Row (4 Horizontal Cards) */}
            <div className="space-y-1.5">
              <div
                className="text-xs font-medium"
                style={{ color: theme.textSecondary }}
              >
                Cấp độ AI
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DIFFICULTY_CARDS.map((card) => {
                  const active = difficulty === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => onDifficultyChange(card.id)}
                      className="rounded-xl px-3 py-2 text-left transition-all cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accentSoft : theme.panelBg,
                        border: `1.5px solid ${active ? theme.accent : theme.panelBorder}`,
                        color: theme.textPrimary,
                      }}
                    >
                      <div className="text-xs font-semibold leading-tight whitespace-nowrap">
                        {card.label}
                      </div>
                      <div
                        className="mt-0.5 font-mono-num text-[11px]"
                        style={{ color: theme.textMuted }}
                      >
                        {card.elo}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs" style={{color:theme.textSecondary}}>Đấu máy · {scores.wins} thắng · {scores.draws} hòa · {scores.losses} thua</p>
            <div className="flex flex-wrap gap-2 items-center">
              {onResume && <button onClick={onResume} className="rounded-xl px-5 py-3.5 text-sm font-semibold" style={{background:theme.panelBg,border:'1px solid '+theme.panelBorder}}>Tiếp tục</button>}
              <button
                type="button"
                data-start="true"
                onClick={onStartMatch}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-sm font-semibold shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.accentText,
                }}
              >
                <Play className="h-4 w-4 fill-current" />
                {onResume ? "Ván mới" : "Bắt đầu ván đấu"}
              </button>
            </div>
          </div>

          {/* Right Column: Live Decorative Board Preview */}
          <div className="w-full max-w-[440px] mx-auto pointer-events-none">
            <XiangqiBoard
              board={preview.board}
              theme={theme}
              pieceStyle={pieceStyle}
              redColors={redColors}
              blackColors={blackColors}
              autoContrast={autoContrast}
              flipped={playerSide === 'b'}
              turn="r"
              selectedSquare={null}
              legalMoves={[]}
              lastMove={preview.lastMove}
              checkInfo={{ inCheck: false, generalPos: null, attackers: [] }}
              checkBannerKey={0}
              coachBestMove={null}
              showCoachArrow={false}
              showCoordinates={false}
              showCheckRay={false}
              disabled
              onSquareClick={() => {}}
            />
          </div>
        </div>
      </div>

      {/* Subtle Bottom Keyboard Shortcuts & Metadata Strip */}
      <footer
        className="w-full px-6 py-4 text-[11px] flex flex-wrap items-center justify-between gap-2"
        style={{ color: theme.textMuted }}
      >
        <span>
          Enter / Space Bắt đầu · Mũi tên Trái / Phải Du hành lịch sử · F Xoay bàn · M Âm thanh · Esc Tạm dừng
        </span>
        <span>Chuẩn Cờ Tướng · 100% SVG &amp; Web Audio</span>
      </footer>
    </div>
  );
};
