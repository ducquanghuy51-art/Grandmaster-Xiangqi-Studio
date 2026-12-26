import React, { useEffect, useRef } from 'react';
import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  FileCode2,
  RotateCcw,
} from 'lucide-react';
import type { MoveRecord } from '../engine/types';
import type { StudioTheme } from '../theme/themes';

interface MoveHistoryPanelProps {
  history: MoveRecord[];
  viewIndex: number;
  theme: StudioTheme;
  onJumpTo: (index: number) => void;
  onUndoFullTurn: () => void;
  onOpenFenPgn: () => void;
}

function formatThinkStamp(ms: number): string {
  if (!ms || ms <= 0) return '—';
  const sec = ms / 1000;
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MoveHistoryPanel: React.FC<MoveHistoryPanelProps> = ({
  history,
  viewIndex,
  theme,
  onJumpTo,
  onUndoFullTurn,
  onOpenFenPgn,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current && viewIndex === history.length) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history.length, viewIndex]);

  const pairs: Array<{ moveNum: number; red?: MoveRecord; black?: MoveRecord }> = [];
  for (let i = 0; i < history.length; i += 2) {
    pairs.push({
      moveNum: Math.floor(i / 2) + 1,
      red: history[i],
      black: history[i + 1],
    });
  }

  const canBack = viewIndex > 0;
  const canForward = viewIndex < history.length;

  return (
    <section
      className="rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col"
      style={{
        backgroundColor: theme.panelBg,
        border: `1px solid ${theme.panelBorder}`,
      }}
      data-testid="move-history-panel"
      aria-label="Biên bản nước đi"
    >
      {/* Header Row: Biên bản (N) + Đi lại + FEN/PGN */}
      <div
        className="flex items-center justify-between gap-2 px-3.5 py-2.5"
        style={{ borderBottom: `1px solid ${theme.panelBorder}` }}
      >
        <div className="flex items-baseline gap-1.5">
          <h3 className="text-[13.5px] font-bold" style={{ color: theme.textPrimary }}>
            Biên bản
          </h3>
          <span className="font-mono-num text-xs" style={{ color: theme.textMuted }}>
            ({history.length})
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onUndoFullTurn}
            disabled={!canBack}
            aria-label="Đi lại 1 lượt"
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            style={{
              backgroundColor: theme.panelElevatedBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <RotateCcw className="h-3 w-3" />
            Đi lại
          </button>

          <button
            type="button"
            onClick={onOpenFenPgn}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium whitespace-nowrap cursor-pointer transition-colors"
            style={{
              backgroundColor: theme.panelElevatedBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <FileCode2 className="h-3 w-3" />
            FEN/PGN
          </button>
        </div>
      </div>

      {/* Reviewing past indicator */}
      {viewIndex < history.length && (
        <div
          className="px-3.5 py-1.5 text-[11px]"
          style={{
            backgroundColor: theme.accentSoft,
            color: theme.textPrimary,
            borderBottom: `1px solid ${theme.panelBorder}`,
          }}
        >
          Đang xem nước {viewIndex}/{history.length} · Đi quân mới sẽ tạo nhánh mới
        </div>
      )}

      {/* Table Header */}
      <div
        className="grid grid-cols-[40px_1fr_1fr] px-3.5 py-1.5 text-[11px] font-medium"
        style={{
          color: theme.textMuted,
          borderBottom: `1px solid ${theme.panelBorder}`,
          backgroundColor: theme.panelElevatedBg,
        }}
      >
        <span>Lượt</span>
        <span>Quân Đỏ</span>
        <span>Quân Đen</span>
      </div>

      {/* Scrollable Move Rows */}
      <div
        ref={scrollRef}
        className="studio-scroll overflow-y-auto h-[215px] px-2 py-1"
      >
        {pairs.length === 0 ? (
          <div
            className="h-full flex flex-col items-center justify-center text-center px-4 text-xs"
            style={{ color: theme.textMuted }}
          >
            <span className="font-medium">Chưa có nước đi nào</span>
            <span className="mt-1 text-[11px]">
              Chạm một quân cờ trên bàn để mở màn ván đấu
            </span>
          </div>
        ) : (
          pairs.map((row) => (
            <div
              key={row.moveNum}
              className="grid grid-cols-[36px_1fr_1fr] items-center py-0.5 text-xs"
            >
              <span
                className="font-mono-num pl-1.5 text-[11px]"
                style={{ color: theme.textMuted }}
              >
                {row.moveNum}.
              </span>

              {row.red ? (
                <button
                  type="button"
                  onClick={() => onJumpTo(row.red!.ply)}
                  className="flex items-center justify-between gap-1 rounded-md px-2 py-1 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor:
                      viewIndex === row.red.ply ? theme.accent : 'transparent',
                    color:
                      viewIndex === row.red.ply ? theme.accentText : theme.textPrimary,
                  }}
                >
                  <span className="font-mono-num font-semibold">
                    {row.red.notation}
                    {row.red.inCheck ? '+' : ''}
                  </span>
                  <span
                    className="font-mono-num text-[10px]"
                    style={{
                      color:
                        viewIndex === row.red.ply
                          ? theme.accentText
                          : theme.textMuted,
                      opacity: viewIndex === row.red.ply ? 0.85 : 1,
                    }}
                  >
                    {formatThinkStamp(row.red.timestampMs)}
                  </span>
                </button>
              ) : (
                <span />
              )}

              {row.black ? (
                <button
                  type="button"
                  onClick={() => onJumpTo(row.black!.ply)}
                  className="flex items-center justify-between gap-1 rounded-md px-2 py-1 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor:
                      viewIndex === row.black.ply ? theme.accent : 'transparent',
                    color:
                      viewIndex === row.black.ply ? theme.accentText : theme.textPrimary,
                  }}
                >
                  <span className="font-mono-num font-semibold">
                    {row.black.notation}
                    {row.black.inCheck ? '+' : ''}
                  </span>
                  <span
                    className="font-mono-num text-[10px]"
                    style={{
                      color:
                        viewIndex === row.black.ply
                          ? theme.accentText
                          : theme.textMuted,
                      opacity: viewIndex === row.black.ply ? 0.85 : 1,
                    }}
                  >
                    {formatThinkStamp(row.black.timestampMs)}
                  </span>
                </button>
              ) : (
                <span />
              )}
            </div>
          ))
        )}
      </div>

      {/* Bottom 4-Button Time-Travel Navigation Bar */}
      <div
        className="grid grid-cols-4 gap-1.5 p-2"
        style={{
          borderTop: `1px solid ${theme.panelBorder}`,
          backgroundColor: theme.panelBg,
        }}
      >
        <button
          type="button"
          onClick={() => onJumpTo(0)}
          disabled={!canBack}
          aria-label="Về thế cờ ban đầu"
          className="flex h-8 items-center justify-center rounded-lg transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          style={{
            backgroundColor: theme.panelElevatedBg,
            color: theme.textPrimary,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          <ChevronFirst className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onJumpTo(viewIndex - 1)}
          disabled={!canBack}
          aria-label="Lùi 1 nước (Undo)"
          className="flex h-8 items-center justify-center rounded-lg transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          style={{
            backgroundColor: theme.panelElevatedBg,
            color: theme.textPrimary,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onJumpTo(viewIndex + 1)}
          disabled={!canForward}
          aria-label="Đi tiếp 1 nước (Redo)"
          className="flex h-8 items-center justify-center rounded-lg transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          style={{
            backgroundColor: theme.panelElevatedBg,
            color: theme.textPrimary,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onJumpTo(history.length)}
          disabled={!canForward}
          aria-label="Tới nước mới nhất"
          className="flex h-8 items-center justify-center rounded-lg transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          style={{
            backgroundColor: theme.panelElevatedBg,
            color: theme.textPrimary,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          <ChevronLast className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
