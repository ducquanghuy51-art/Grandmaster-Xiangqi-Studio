import React from 'react';
import { Compass, RefreshCw } from 'lucide-react';
import type { AnalysisResult, Side, TacticalMotif } from '../engine/types';
import type { StudioTheme } from '../theme/themes';

interface CoachAdviceCardProps {
  theme: StudioTheme;
  coachMode: boolean;
  isAnalyzing: boolean;
  analysis: AnalysisResult | null;
  bestMoveNotation: string | null;
  turn: Side;
  winner: 'r' | 'b' | 'draw' | null;
  motifs: TacticalMotif[];
  disabled?: boolean;
  onToggleCoach: (enabled: boolean) => void;
  onRefreshAnalysis: () => void;
}

export const CoachAdviceCard: React.FC<CoachAdviceCardProps> = ({
  theme,
  coachMode,
  isAnalyzing,
  analysis,
  bestMoveNotation,
  turn,
  winner,
  motifs,
  disabled = false,
  onToggleCoach,
  onRefreshAnalysis,
}) => {
  const advantageHeadline = (() => {
    if (winner === 'r') return 'Bên Tiên (Đỏ) thắng (1-0)';
    if (winner === 'b') return 'Bên Hậu (Đen) thắng (0-1)';
    if (winner === 'draw') return 'Thế cờ Hòa (½-½)';
    if (!analysis) return 'Đánh giá thời gian thực';
    if (analysis.mateIn !== undefined) {
      return analysis.mateIn > 0
        ? `Sát cục Đỏ (M${Math.abs(analysis.mateIn)})`
        : `Sát cục Đen (M${Math.abs(analysis.mateIn)})`;
    }
    const val = (analysis.scoreCp / 100).toFixed(1);
    if (Math.abs(analysis.scoreCp) < 35) return `Cân bằng (${analysis.scoreCp >= 0 ? '+' : ''}${val})`;
    if (analysis.scoreCp > 0) return `Ưu thế Đỏ (+${val})`;
    return `Ưu thế Đen (${val})`;
  })();

  const adviceBody = (() => {
    if (!coachMode) {
      return 'Bật công tắc bên phải để hiển thị mũi tên nước đi tối ưu và đánh giá chiều sâu từ AI.';
    }
    if (winner) {
      return motifs[0]
        ? `${motifs[0].name}: ${motifs[0].description}`
        : 'Ván đấu đã kết thúc. Bạn có thể du hành biên bản hoặc khởi tạo ván mới.';
    }
    if (isAnalyzing) {
      return 'Đang tính toán biến hóa chiến thuật và tìm nước đi tối ưu nhất cho thế cờ hiện tại…';
    }
    if (motifs[0]) {
      return `${motifs[0].name} (${motifs[0].hanzi}): ${motifs[0].description}`;
    }
    if (bestMoveNotation) {
      return turn === 'r'
        ? `Kiểm soát trục lộ trung tâm với nước đi ${bestMoveNotation}, giữ vững liên kết Xe – Pháo – Mã.`
        : `Phản kích chủ động với ${bestMoveNotation}, củng cố trung lộ và khai thông các quân chủ lực.`;
    }
    return 'Nhấn nút làm mới để AI phân tích sâu hơn thế cờ hiện tại.';
  })();

  return (
    <section
      className="rounded-2xl p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-2.5"
      style={{
        backgroundColor: theme.panelBg,
        border: `1px solid ${theme.panelBorder}`,
      }}
      data-testid="coach-advice-card"
      aria-label="Gợi ý Đại Kiện Tướng"
    >
      {/* Header Row: Compass + Title | Refresh button + Toggle Switch */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[13px] font-bold" style={{ color: theme.textPrimary }}>
          <Compass className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
          <span>Gợi ý Đại Kiện Tướng</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefreshAnalysis}
            disabled={disabled}
            aria-label="Phân tích lại nước đi tối ưu"
            title="Phân tích lại"
            className="flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer disabled:opacity-40 transition-colors"
            style={{
              backgroundColor: theme.panelElevatedBg,
              color: theme.textSecondary,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
          </button>

          {/* Pill Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={coachMode}
            aria-label="Bật chế độ Huấn luyện (Coach Mode)"
            onClick={() => onToggleCoach(!coachMode)}
            className="relative inline-flex h-6 w-10 items-center rounded-full transition-colors cursor-pointer"
            style={{
              backgroundColor: coachMode ? theme.accent : theme.panelBorder,
            }}
          >
            <span
              className="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform"
              style={{
                transform: coachMode ? 'translateX(20px)' : 'translateX(4px)',
              }}
            />
          </button>
        </div>
      </div>

      {/* Recessed Inner Advice Box */}
      <div
        className="rounded-xl p-3 space-y-1.5 text-xs"
        style={{
          backgroundColor: theme.panelElevatedBg,
          border: `1px solid ${theme.panelBorder}`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold" style={{ color: theme.textPrimary }}>
            {advantageHeadline}
          </span>
          {coachMode && bestMoveNotation && !winner && (
            <span
              className="font-mono-num font-bold whitespace-nowrap"
              style={{ color: theme.accent }}
            >
              Đề xuất: {bestMoveNotation}
            </span>
          )}
        </div>

        <p className="text-[11.5px] leading-relaxed" style={{ color: theme.textSecondary }}>
          {adviceBody}
        </p>

        <div
          className="pt-0.5 font-mono-num text-[10.5px]"
          style={{ color: theme.textMuted }}
        >
          Xiangqi Alpha-Beta Engine ·{' '}
          {analysis ? `Độ sâu ${analysis.depth || 1} ply` : coachMode ? 'Sẵn sàng' : 'Đang tắt'}
        </div>
      </div>
    </section>
  );
};
