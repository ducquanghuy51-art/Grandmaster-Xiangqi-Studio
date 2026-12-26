import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpDown,
  Check,
  Copy,
  Download,
  FileUp,
  Play,
} from 'lucide-react';
import {
  boardToFen,
  mirrorFen,
  parseFen,
  swapSidesFen,
  type FenDialect,
} from '../engine/xiangqi';
import type { StudioTheme } from '../theme/themes';

interface FenPgnPanelProps {
  currentFen: string;
  currentPgn: string;
  theme: StudioTheme;
  onImportFen: (fen: string) => { ok: true } | { ok: false; error: string };
  onImportPgn: (pgn: string) => { ok: true } | { ok: false; error: string };
}

export const FenPgnPanel: React.FC<FenPgnPanelProps> = ({
  currentFen,
  currentPgn,
  theme,
  onImportFen,
  onImportPgn,
}) => {
  const [dialect, setDialect] = useState<FenDialect>('ucci');
  const [fenInput, setFenInput] = useState('');
  const [fenFeedback, setFenFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [copiedFen, setCopiedFen] = useState(false);

  const [pgnInput, setPgnInput] = useState('');
  const [pgnFeedback, setPgnFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [copiedPgn, setCopiedPgn] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const displayedFen = useMemo(() => {
    if (dialect === 'ucci') return currentFen;
    const parsed = parseFen(currentFen);
    if (!parsed.ok) return currentFen;
    return boardToFen(
      parsed.data.board,
      parsed.data.turn,
      parsed.data.halfMoveClock,
      parsed.data.fullMoveNumber,
      'wxf',
    );
  }, [currentFen, dialect]);

  const copyText = async (text: string, onSuccess: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onSuccess();
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      onSuccess();
    }
  };

  const handleCopyFen = () => {
    copyText(displayedFen, () => {
      setCopiedFen(true);
      setTimeout(() => setCopiedFen(false), 1800);
    });
  };

  const handleMirrorCurrent = () => {
    const mirrored = mirrorFen(currentFen, 'ucci');
    if (mirrored) {
      onImportFen(mirrored);
    }
  };

  const handleSwapSidesCurrent = () => {
    const swapped = swapSidesFen(currentFen, 'ucci');
    if (swapped) {
      onImportFen(swapped);
    }
  };

  const handleCopyPgn = () => {
    copyText(currentPgn, () => {
      setCopiedPgn(true);
      setTimeout(() => setCopiedPgn(false), 1800);
    });
  };

  const handleDownloadPgn = () => {
    const blob = new Blob([currentPgn], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xiangqi-studio-${new Date().toISOString().slice(0, 10)}.pgn`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLoadFen = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onImportFen(fenInput);
    if (res.ok) {
      setFenFeedback({ type: 'ok', msg: 'Đã dựng thế cờ từ chuỗi Xiangqi FEN thành công.' });
      setFenInput('');
    } else {
      setFenFeedback({ type: 'err', msg: res.error });
    }
  };

  const handleLoadPgn = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onImportPgn(pgnInput);
    if (res.ok) {
      setPgnFeedback({ type: 'ok', msg: 'Đã nạp biên bản PGN thành công.' });
      setPgnInput('');
    } else {
      setPgnFeedback({ type: 'err', msg: res.error });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      setPgnInput(content);
      const res = onImportPgn(content);
      if (res.ok) {
        setPgnFeedback({ type: 'ok', msg: `Đã tải biên bản từ tệp "${file.name}".` });
      } else {
        setPgnFeedback({ type: 'err', msg: res.error });
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  return (
    <div className="space-y-4 text-xs" data-testid="fen-pgn-panel">
      {/* FEN Section */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold" style={{ color: theme.textPrimary }}>
            Thế cờ hiện tại (Xiangqi FEN)
          </span>

          <div className="flex items-center gap-1.5">
            {/* Dialect Switcher: UCCI vs WXF */}
            <div
              className="inline-flex rounded-lg p-0.5"
              style={{
                backgroundColor: theme.panelElevatedBg,
                border: `1px solid ${theme.panelBorder}`,
              }}
              role="group"
              aria-label="Chọn chuẩn xuất Xiangqi FEN"
            >
              <button
                type="button"
                onClick={() => setDialect('ucci')}
                className="rounded-md px-2 py-0.5 text-[10.5px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: dialect === 'ucci' ? theme.accent : 'transparent',
                  color: dialect === 'ucci' ? theme.accentText : theme.textSecondary,
                }}
              >
                UCCI
              </button>
              <button
                type="button"
                onClick={() => setDialect('wxf')}
                className="rounded-md px-2 py-0.5 text-[10.5px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: dialect === 'wxf' ? theme.accent : 'transparent',
                  color: dialect === 'wxf' ? theme.accentText : theme.textSecondary,
                }}
              >
                WXF
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyFen}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium whitespace-nowrap cursor-pointer transition-colors"
              style={{
                backgroundColor: theme.accentSoft,
                color: theme.textPrimary,
                border: `1px solid ${theme.panelBorder}`,
              }}
            >
              {copiedFen ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedFen ? 'Đã sao chép' : 'Sao chép FEN'}
            </button>
          </div>
        </div>

        <div
          className="rounded-xl p-2.5 font-mono-num text-[11px] break-all select-all"
          style={{
            backgroundColor: theme.panelElevatedBg,
            color: theme.textSecondary,
            border: `1px solid ${theme.panelBorder}`,
          }}
          data-testid="current-fen-display"
        >
          {displayedFen}
        </div>

        {/* One-click FEN Transformations */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleMirrorCurrent}
            className="flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: theme.panelElevatedBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Đối xứng ngang (Mirror)
          </button>
          <button
            type="button"
            onClick={handleSwapSidesCurrent}
            className="flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: theme.panelElevatedBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.panelBorder}`,
            }}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            Đảo bên Đỏ / Đen (Swap)
          </button>
        </div>

        {/* Import FEN Form */}
        <form onSubmit={handleLoadFen} className="space-y-1.5">
          <label className="block" style={{ color: theme.textMuted }}>
            Dán chuỗi FEN (hỗ trợ UCCI, WXF, FEN rút gọn và UCCI <code className="font-mono-num">fen ... moves ...</code>)
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={fenInput}
              onChange={(e) => {
                setFenInput(e.target.value);
                if (fenFeedback) setFenFeedback(null);
              }}
              placeholder="VD: 3k1a3/9/5a3/9/4N4/3C5/9/9/r8/5K3 w - - 0 1"
              aria-label="Nhập chuỗi Xiangqi FEN"
              className="flex-1 min-w-0 rounded-lg px-2.5 py-1.5 font-mono-num text-[11px] outline-none"
              style={{
                backgroundColor: theme.panelElevatedBg,
                color: theme.textPrimary,
                border: `1px solid ${theme.panelBorder}`,
              }}
            />
            <button
              type="submit"
              className="flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: theme.accent,
                color: theme.accentText,
              }}
            >
              <Play className="h-3.5 w-3.5" />
              Nạp FEN
            </button>
          </div>
          {fenFeedback && (
            <p
              role="status"
              className="text-[11px] font-medium"
              style={{
                color:
                  fenFeedback.type === 'ok'
                    ? theme.isDark
                      ? '#6ee7b7'
                      : '#047857'
                    : theme.isDark
                      ? '#fca5a5'
                      : '#b91c1c',
              }}
            >
              {fenFeedback.msg}
            </p>
          )}
        </form>

        {/* Xiangqi FEN Quick Specification Reference */}
        <div
          className="rounded-lg px-2.5 py-2 text-[10.5px] leading-relaxed"
          style={{
            backgroundColor: theme.panelElevatedBg,
            color: theme.textMuted,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          <strong style={{ color: theme.textSecondary }}>Quy ước Xiangqi FEN:</strong>{' '}
          <span className="font-mono-num">K/G</span> Tướng ·{' '}
          <span className="font-mono-num">A</span> Sĩ ·{' '}
          <span className="font-mono-num">B/E</span> Tượng ·{' '}
          <span className="font-mono-num">N/H</span> Mã ·{' '}
          <span className="font-mono-num">R</span> Xe ·{' '}
          <span className="font-mono-num">C</span> Pháo ·{' '}
          <span className="font-mono-num">P</span> Tốt (CHỮ HOA: Đỏ, chữ thường: Đen, 10 hàng × 9 cột).
        </div>
      </div>

      {/* PGN Section */}
      <div
        className="pt-3.5 space-y-2"
        style={{ borderTop: `1px solid ${theme.panelBorder}` }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold" style={{ color: theme.textPrimary }}>
            Biên bản ván đấu (PGN)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyPgn}
              className="flex items-center gap-1 rounded-md px-2 py-1 font-medium whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: theme.panelElevatedBg,
                color: theme.textPrimary,
                border: `1px solid ${theme.panelBorder}`,
              }}
            >
              {copiedPgn ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedPgn ? 'Đã chép' : 'Sao chép'}
            </button>
            <button
              type="button"
              onClick={handleDownloadPgn}
              className="flex items-center gap-1 rounded-md px-2 py-1 font-medium whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: theme.accentSoft,
                color: theme.textPrimary,
                border: `1px solid ${theme.panelBorder}`,
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Tải .pgn
            </button>
          </div>
        </div>

        <pre
          className="studio-scroll max-h-28 overflow-auto rounded-lg p-2.5 font-mono-num text-[11px] whitespace-pre-wrap"
          style={{
            backgroundColor: theme.panelElevatedBg,
            color: theme.textSecondary,
            border: `1px solid ${theme.panelBorder}`,
          }}
        >
          {currentPgn}
        </pre>

        <form onSubmit={handleLoadPgn} className="space-y-2">
          <div className="flex items-center justify-between">
            <label style={{ color: theme.textMuted }}>
              Dán biên bản PGN hoặc tải tệp lên
            </label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 text-[11px] font-medium hover:underline cursor-pointer whitespace-nowrap"
              style={{ color: theme.accent }}
            >
              <FileUp className="h-3.5 w-3.5" />
              Chọn tệp .pgn
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pgn,.txt"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Tải lên tệp biên bản PGN"
            />
          </div>

          <textarea
            rows={3}
            value={pgnInput}
            onChange={(e) => {
              setPgnInput(e.target.value);
              if (pgnFeedback) setPgnFeedback(null);
            }}
            placeholder="VD: 1. P2-5 M8.7 2. M2.3 X9-8 3. X1-2 M2.3"
            aria-label="Nhập nội dung biên bản PGN"
            className="w-full rounded-lg p-2 font-mono-num text-[11px] outline-none resize-none"
            style={{
              backgroundColor: theme.panelElevatedBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.panelBorder}`,
            }}
          />

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: theme.accent,
              color: theme.accentText,
            }}
          >
            <Play className="h-3.5 w-3.5" />
            Phát lại biên bản PGN
          </button>

          {pgnFeedback && (
            <p
              role="status"
              className="text-[11px] font-medium"
              style={{
                color:
                  pgnFeedback.type === 'ok'
                    ? theme.isDark
                      ? '#6ee7b7'
                      : '#047857'
                    : theme.isDark
                      ? '#fca5a5'
                      : '#b91c1c',
              }}
            >
              {pgnFeedback.msg}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
