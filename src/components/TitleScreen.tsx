import { StudioSetup, StudioStartActions, StudioRecordSummary } from './StudioUI';
import { studioColors } from '../studioColors';
import React, { useMemo } from 'react';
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

            <StudioSetup<BoardThemeId, Side, DifficultyLevel> colors={studioColors(theme)}
              themes={THEME_ORDER.map(id => ({ id, label: STUDIO_THEMES[id].shortName, swatches: STUDIO_THEMES[id].swatches }))}
              themeId={themeId} onTheme={onThemeChange} mode={gameMode} onMode={onGameModeChange}
              sides={[{ id: 'r', label: 'Đỏ (Tiên)' }, { id: 'b', label: 'Đen (Hậu)' }]}
              side={playerSide} onSide={onPlayerSideChange}
              difficulties={DIFFICULTY_CARDS.map(c => ({ id: c.id, label: c.label, detail: c.elo }))}
              difficulty={difficulty} onDifficulty={onDifficultyChange} />
            <StudioRecordSummary colors={studioColors(theme)} wins={scores.wins} draws={scores.draws} losses={scores.losses} />
            <StudioStartActions colors={studioColors(theme)} onResume={onResume} onNew={onStartMatch} />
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
