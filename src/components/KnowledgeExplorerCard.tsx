import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Flag, Lightbulb, Search, Sparkles } from 'lucide-react';
import type { EndgamePreset, OpeningInfo, TacticalMotif } from '../engine/types';
import { ENDGAME_PRESETS } from '../engine/endgames';
import { OPENING_CATALOG, type OpeningCatalogItem } from '../engine/openings';
import type { StudioTheme } from '../theme/themes';

export type KnowledgeTabId = 'live' | 'openings' | 'endgames';

interface KnowledgeExplorerCardProps {
  theme: StudioTheme;
  activeTab: KnowledgeTabId;
  onTabChange: (tab: KnowledgeTabId) => void;
  phaseLabel: string;
  phaseTag: string;
  opening: OpeningInfo | null;
  motifs: TacticalMotif[];
  perpetualWarning: string | null;
  activeEndgameId: string | null;
  onLoadOpening: (item: OpeningCatalogItem) => void;
  onSelectEndgame: (preset: EndgamePreset) => void;
}

const OPENING_FILTERS = ['Tất cả', 'Pháo Đầu', 'Thuận Pháo', 'Nghịch Pháo', 'Bình ổn'] as const;
const ENDGAME_FILTERS = ['Tất cả', 'Sát pháp', 'Thực chiến', 'Cờ thế'] as const;

export const KnowledgeExplorerCard: React.FC<KnowledgeExplorerCardProps> = ({
  theme,
  activeTab,
  onTabChange,
  phaseLabel,
  phaseTag,
  opening,
  motifs,
  perpetualWarning,
  activeEndgameId,
  onLoadOpening,
  onSelectEndgame,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<(typeof OPENING_FILTERS)[number]>('Tất cả');
  const [endgameSearch, setEndgameSearch] = useState('');
  const [endgameFilter, setEndgameFilter] = useState<(typeof ENDGAME_FILTERS)[number]>('Tất cả');
  const [openHintId, setOpenHintId] = useState<string | null>(null);
  const [copiedEndgameId, setCopiedEndgameId] = useState<string | null>(null);

  const filteredOpenings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return OPENING_CATALOG.filter((item) => {
      if (
        categoryFilter === 'Pháo Đầu' &&
        item.category !== 'Pháo Đầu' &&
        item.category !== 'Phản Cung Mã' &&
        item.category !== 'Đơn Đề Mã'
      ) {
        return false;
      }
      if (categoryFilter === 'Thuận Pháo' && item.category !== 'Thuận Pháo') return false;
      if (categoryFilter === 'Nghịch Pháo' && item.category !== 'Nghịch Pháo') return false;
      if (
        categoryFilter === 'Bình ổn' &&
        !['Phi Tượng', 'Tiên Nhân Chỉ Lộ', 'Quá Cung Pháo', 'Khởi Mã', 'Sĩ Giác Pháo'].includes(
          item.category,
        )
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.vietPreview.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, categoryFilter]);

  const filteredEndgames = useMemo(() => {
    const q = endgameSearch.trim().toLowerCase();
    return ENDGAME_PRESETS.filter((preset) => {
      if (endgameFilter !== 'Tất cả' && preset.category !== endgameFilter) return false;
      if (!q) return true;
      return (
        preset.title.toLowerCase().includes(q) ||
        preset.hanzi.includes(q) ||
        preset.category.toLowerCase().includes(q) ||
        preset.difficulty.toLowerCase().includes(q) ||
        preset.description.toLowerCase().includes(q)
      );
    });
  }, [endgameSearch, endgameFilter]);

  const handleCopyPresetFen = async (preset: EndgamePreset) => {
    try {
      await navigator.clipboard.writeText(preset.fen);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = preset.fen;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedEndgameId(preset.id);
    window.setTimeout(() => setCopiedEndgameId((cur) => (cur === preset.id ? null : cur)), 1500);
  };

  return (
    <section
      className="rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
      style={{
        backgroundColor: theme.panelBg,
        border: `1px solid ${theme.panelBorder}`,
      }}
      data-testid="knowledge-explorer-card"
      aria-label="Khai cuộc, tàn cuộc và trạng thái trận đấu"
    >
      {/* Top 3-Tab Segmented Switcher */}
      <div
        className="grid grid-cols-3 gap-1 p-1.5"
        style={{
          backgroundColor: theme.panelElevatedBg,
          borderBottom: `1px solid ${theme.panelBorder}`,
        }}
        role="tablist"
        aria-label="Chế độ học tập và theo dõi"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'live'}
          onClick={() => onTabChange('live')}
          className="rounded-lg py-1.5 px-1.5 text-[11.5px] font-semibold whitespace-nowrap transition-all cursor-pointer"
          style={{
            backgroundColor: activeTab === 'live' ? theme.panelBg : 'transparent',
            color: activeTab === 'live' ? theme.textPrimary : theme.textSecondary,
            boxShadow: activeTab === 'live' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
          }}
        >
          Trực tiếp
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'openings'}
          onClick={() => onTabChange('openings')}
          className="flex items-center justify-center gap-1 rounded-lg py-1.5 px-1.5 text-[11.5px] font-semibold whitespace-nowrap transition-all cursor-pointer"
          style={{
            backgroundColor: activeTab === 'openings' ? theme.panelBg : 'transparent',
            color: activeTab === 'openings' ? theme.textPrimary : theme.textSecondary,
            boxShadow: activeTab === 'openings' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
          }}
        >
          <BookOpen className="h-3 w-3 shrink-0" />
          <span>Khai cuộc ({OPENING_CATALOG.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'endgames'}
          onClick={() => onTabChange('endgames')}
          className="flex items-center justify-center gap-1 rounded-lg py-1.5 px-1.5 text-[11.5px] font-semibold whitespace-nowrap transition-all cursor-pointer"
          style={{
            backgroundColor: activeTab === 'endgames' ? theme.panelBg : 'transparent',
            color: activeTab === 'endgames' ? theme.textPrimary : theme.textSecondary,
            boxShadow: activeTab === 'endgames' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
          }}
        >
          <Flag className="h-3 w-3 shrink-0" />
          <span>Tàn cuộc ({ENDGAME_PRESETS.length})</span>
        </button>
      </div>

      {/* Tab Body */}
      <div key={activeTab} className="knowledge-page p-3.5 text-xs">
        {activeTab === 'live' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold" style={{ color: theme.textPrimary }}>
                <BookOpen className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
                <span>{opening ? opening.name : phaseLabel}</span>
              </div>
              <span
                className="font-mono-num text-[11px] font-semibold whitespace-nowrap shrink-0"
                style={{ color: theme.accent }}
              >
                {opening ? opening.category : phaseTag}
              </span>
            </div>

            {motifs.length > 0 && (
              <div
                className="rounded-xl px-3 py-2 space-y-0.5"
                style={{
                  backgroundColor: theme.accentSoft,
                  border: `1px solid ${theme.accent}`,
                }}
              >
                <div className="flex items-center gap-1.5 font-bold" style={{ color: theme.textPrimary }}>
                  <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
                  <span>{motifs[0].name}</span>
                  <span className="font-calligraphy text-sm" style={{ color: theme.accent }}>
                    {motifs[0].hanzi}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: theme.textSecondary }}>
                  {motifs[0].description}
                </p>
              </div>
            )}

            {motifs.length === 0 && (
              <p className="leading-relaxed text-[12px]" style={{ color: theme.textSecondary }}>
                {opening
                  ? opening.summary
                  : `Tự động nhận diện ${OPENING_CATALOG.length} hệ thống khai cuộc chuẩn và thư viện ${ENDGAME_PRESETS.length} thế tàn cuộc & sát pháp Xiangqi FEN kinh điển. Chuyển sang tab Khai cuộc hoặc Tàn cuộc ngay bên trên để luyện tập.`}
              </p>
            )}

            {perpetualWarning && (
              <div
                className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
                style={{
                  backgroundColor: 'rgba(217, 119, 6, 0.14)',
                  border: '1px solid rgba(217, 119, 6, 0.4)',
                  color: theme.isDark ? '#fcd34d' : '#92400e',
                }}
              >
                {perpetualWarning}
              </div>
            )}
          </div>
        )}

        {activeTab === 'openings' && (
          <div className="space-y-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: theme.textMuted }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm Pháo Đầu, Bình Phong Mã, Thuận Pháo..."
                aria-label="Tìm kiếm khai cuộc Cờ Tướng"
                className="w-full rounded-xl pl-8 pr-3 py-1.5 text-xs outline-none"
                style={{
                  backgroundColor: theme.panelElevatedBg,
                  color: theme.textPrimary,
                  border: `1px solid ${theme.panelBorder}`,
                }}
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {OPENING_FILTERS.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className="rounded-lg px-2 py-1 text-[11px] font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? theme.accent : theme.panelElevatedBg,
                      color: active ? theme.accentText : theme.textSecondary,
                      border: `1px solid ${active ? theme.accent : theme.panelBorder}`,
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="studio-scroll max-h-[210px] overflow-y-auto space-y-1.5 pr-0.5">
              {filteredOpenings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onLoadOpening(item)}
                  className="w-full rounded-xl px-3 py-2 text-left transition-all cursor-pointer"
                  style={{
                    backgroundColor: theme.panelElevatedBg,
                    border: `1px solid ${theme.panelBorder}`,
                    color: theme.textPrimary,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold leading-snug">{item.name}</span>
                    <span
                      className="font-mono-num text-[10px] font-semibold shrink-0"
                      style={{ color: theme.textMuted }}
                    >
                      {item.code}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="truncate" style={{ color: theme.textSecondary }}>
                      {item.category}
                    </span>
                    <span
                      className="font-mono-num truncate max-w-[140px]"
                      style={{ color: theme.textMuted }}
                    >
                      {item.vietPreview}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'endgames' && (
          <div className="space-y-2.5" data-testid="endgame-library-panel">
            {/* Endgame Search Input */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: theme.textMuted }}
              />
              <input
                type="text"
                value={endgameSearch}
                onChange={(e) => setEndgameSearch(e.target.value)}
                placeholder="Tìm Mã Hậu Pháo, Thiết Môn Thuyên, Thất Tinh..."
                aria-label="Tìm kiếm thế cờ tàn cuộc FEN"
                className="w-full rounded-xl pl-8 pr-3 py-1.5 text-xs outline-none"
                style={{
                  backgroundColor: theme.panelElevatedBg,
                  color: theme.textPrimary,
                  border: `1px solid ${theme.panelBorder}`,
                }}
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {ENDGAME_FILTERS.map((cat) => {
                const active = endgameFilter === cat;
                const count =
                  cat === 'Tất cả'
                    ? ENDGAME_PRESETS.length
                    : ENDGAME_PRESETS.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setEndgameFilter(cat)}
                    className="rounded-lg px-2 py-1 text-[11px] font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? theme.accent : theme.panelElevatedBg,
                      color: active ? theme.accentText : theme.textSecondary,
                      border: `1px solid ${active ? theme.accent : theme.panelBorder}`,
                    }}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            {/* Scrollable 36-FEN Endgame Library */}
            <div className="studio-scroll max-h-[210px] overflow-y-auto space-y-2 pr-0.5">
              {filteredEndgames.map((preset) => {
                const isActive = activeEndgameId === preset.id;
                const showHint = openHintId === preset.id;
                const isCopied = copiedEndgameId === preset.id;
                return (
                  <div
                    key={preset.id}
                    className="rounded-xl p-2.5 space-y-1.5 transition-colors"
                    style={{
                      backgroundColor: isActive ? theme.accentSoft : theme.panelElevatedBg,
                      border: `1px solid ${isActive ? theme.accent : theme.panelBorder}`,
                    }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span
                          className="font-semibold truncate"
                          style={{ color: theme.textPrimary }}
                        >
                          {preset.title}
                        </span>
                        <span
                          className="font-calligraphy text-sm shrink-0"
                          style={{ color: theme.accent }}
                        >
                          {preset.hanzi}
                        </span>
                      </div>
                      <span
                        className="text-[10px] shrink-0"
                        style={{ color: theme.textMuted }}
                      >
                        {preset.difficulty}
                      </span>
                    </div>

                    <p className="text-[11px] leading-snug" style={{ color: theme.textSecondary }}>
                      {preset.description}
                    </p>

                    {showHint && (
                      <div
                        className="rounded-lg p-2 text-[11px] leading-snug"
                        style={{
                          backgroundColor: theme.panelBg,
                          color: theme.textPrimary,
                          border: `1px solid ${theme.panelBorder}`,
                        }}
                      >
                        <strong style={{ color: theme.accent }}>Gợi ý:</strong> {preset.hint}
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => onSelectEndgame(preset)}
                        className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                        style={{
                          backgroundColor: theme.accent,
                          color: theme.accentText,
                        }}
                      >
                        Luyện thế này
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenHintId(showHint ? null : preset.id)}
                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium cursor-pointer whitespace-nowrap"
                        style={{
                          backgroundColor: theme.panelBg,
                          color: theme.textSecondary,
                          border: `1px solid ${theme.panelBorder}`,
                        }}
                      >
                        <Lightbulb className="h-3 w-3" />
                        {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyPresetFen(preset)}
                        title={preset.fen}
                        aria-label={`Sao chép chuỗi FEN của ${preset.title}`}
                        className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-mono-num font-medium cursor-pointer whitespace-nowrap"
                        style={{
                          backgroundColor: theme.panelBg,
                          color: theme.textMuted,
                          border: `1px solid ${theme.panelBorder}`,
                        }}
                      >
                        {isCopied ? (
                          <Check className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {isCopied ? 'Đã chép' : 'FEN'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
