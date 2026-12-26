import React from 'react';
import { Pause, Play, RotateCcw, Trophy, X } from 'lucide-react';
import type { GameStatus } from '../engine/types';
import type { StudioTheme } from '../theme/themes';
import { FenPgnPanel } from './FenPgnPanel';

interface PauseModalProps {
  theme: StudioTheme;
  onResume: () => void;
  onRestart: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  theme,
  onResume,
  onRestart,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 8, 6, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div
        className="w-full max-w-sm rounded-2xl p-6 text-center shadow-2xl space-y-5"
        style={{
          backgroundColor: theme.panelBg,
          border: `1px solid ${theme.panelBorder}`,
          color: theme.textPrimary,
        }}
      >
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
        >
          <Pause className="h-6 w-6" />
        </div>

        <div className="space-y-1">
          <h2 id="pause-modal-title" className="font-display text-2xl font-bold">
            Trận đấu đang tạm dừng
          </h2>
          <p className="text-sm" style={{ color: theme.textSecondary }}>
            Đồng hồ thi đấu đã được giữ nguyên. Nhấn Tiếp tục để trở lại bàn cờ.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <Play className="h-4 w-4" />
            Tiếp tục ván đấu
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: theme.panelElevatedBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Chơi ván mới
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  status: GameStatus;
  totalMoves: number;
  openingName?: string | null;
  theme: StudioTheme;
  onPlayAgain: () => void;
  onReviewBoard: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  status,
  totalMoves,
  openingName,
  theme,
  onPlayAgain,
  onReviewBoard,
}) => {
  const headline =
    status.winner === 'draw'
      ? 'Ván đấu Hòa cờ'
      : status.winner === 'r'
        ? 'Bên Tiên (Đỏ) Chiến Thắng!'
        : 'Bên Hậu (Đen) Chiến Thắng!';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 8, 6, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-modal-title"
      data-testid="gameover-modal"
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 text-center shadow-2xl space-y-5"
        style={{
          backgroundColor: theme.panelBg,
          border: `1.5px solid ${theme.accent}`,
          color: theme.textPrimary,
        }}
      >
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
        >
          <Trophy className="h-7 w-7" />
        </div>

        <div className="space-y-1.5">
          <div className="font-calligraphy text-2xl font-bold" style={{ color: theme.accent }}>
            {status.winner === 'draw' ? '和棋' : '絕殺'}
          </div>
          <h2 id="gameover-modal-title" className="font-display text-2xl font-bold">
            {headline}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: theme.textSecondary }}>
            {status.message}
          </p>
        </div>

        <div
          className="grid grid-cols-2 gap-3 rounded-xl p-3 text-left text-xs"
          style={{
            backgroundColor: theme.panelElevatedBg,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          <div>
            <div style={{ color: theme.textMuted }}>Tổng số nước đi</div>
            <div className="mt-0.5 font-mono-num text-base font-semibold">
              {Math.ceil(totalMoves / 2)} hiệp ({totalMoves} nước)
            </div>
          </div>
          <div>
            <div style={{ color: theme.textMuted }}>Khai cuộc</div>
            <div className="mt-0.5 text-sm font-medium truncate">
              {openingName || 'Tự do / Thế cờ'}
            </div>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onReviewBoard}
            className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: theme.panelElevatedBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            Xem lại bàn cờ
          </button>
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <RotateCcw className="h-4 w-4" />
            Ván mới
          </button>
        </div>
      </div>
    </div>
  );
};

interface FenPgnModalProps {
  currentFen: string;
  currentPgn: string;
  theme: StudioTheme;
  onImportFen: (fen: string) => { ok: true } | { ok: false; error: string };
  onImportPgn: (pgn: string) => { ok: true } | { ok: false; error: string };
  onClose: () => void;
}

export const FenPgnModal: React.FC<FenPgnModalProps> = ({
  currentFen,
  currentPgn,
  theme,
  onImportFen,
  onImportPgn,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 8, 6, 0.65)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fenpgn-modal-title"
      data-testid="fenpgn-modal"
    >
      <div
        className="w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
        style={{
          backgroundColor: theme.panelBg,
          border: `1px solid ${theme.panelBorder}`,
          color: theme.textPrimary,
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-3.5"
          style={{ borderBottom: `1px solid ${theme.panelBorder}` }}
        >
          <h2 id="fenpgn-modal-title" className="text-base font-bold">
            Xuất &amp; Nhập Thế Cờ (FEN / PGN)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại FEN/PGN"
            className="flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer"
            style={{
              backgroundColor: theme.panelElevatedBg,
              color: theme.textSecondary,
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 max-h-[80vh] overflow-y-auto studio-scroll">
          <FenPgnPanel
            currentFen={currentFen}
            currentPgn={currentPgn}
            theme={theme}
            onImportFen={(fen) => {
              const res = onImportFen(fen);
              if (res.ok) onClose();
              return res;
            }}
            onImportPgn={(pgn) => {
              const res = onImportPgn(pgn);
              if (res.ok) onClose();
              return res;
            }}
          />
        </div>
      </div>
    </div>
  );
};

