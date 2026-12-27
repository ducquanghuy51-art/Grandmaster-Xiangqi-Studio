import React, { useEffect, useRef } from 'react';
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, FileCode2, RotateCcw } from 'lucide-react';
import './StudioHistory.css';

export interface StudioMove { ply: number; label: string; durationMs: number }
function duration(ms: number) {
  if (!ms || ms <= 0) return '—';
  const seconds = ms / 1000;
  return seconds < 60 ? seconds.toFixed(1) + 's' : Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function StudioHistory({ moves, current, sides, canBack, canForward, onJump, onBack, onForward, onUndoTurn, onFile }: {
  moves: StudioMove[]; current: number; sides: [string, string]; canBack: boolean; canForward: boolean;
  onJump: (ply: number) => void; onBack: () => void; onForward: () => void;
  onUndoTurn?: () => void; onFile: () => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const reveal = () => {
      const active = el.querySelector<HTMLElement>('[aria-current="step"]');
      if (!active || !el.clientHeight) return;
      const top = active.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;
      if (top < el.scrollTop) el.scrollTop = top;
      else if (top + active.offsetHeight > el.scrollTop + el.clientHeight) el.scrollTop = top + active.offsetHeight - el.clientHeight;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(el);
    return () => observer.disconnect();
  }, [current, moves.length]);
  const rows = Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => [moves[i * 2], moves[i * 2 + 1]]);
  return <section className="gm-history" aria-label="Biên bản nước đi">
    <div className="gm-history-head">
      <h2>Biên bản <span>({moves.length})</span></h2>
      <div className="gm-history-actions">
        {onUndoTurn && <button type="button" onClick={onUndoTurn} disabled={!canBack} title="Đi lại một lượt"><RotateCcw/><span>Đi lại</span></button>}
        <button type="button" onClick={onFile} aria-label="Nhập hoặc xuất FEN/PGN" title="Nhập hoặc xuất FEN/PGN"><FileCode2/><span>FEN/PGN</span></button>
      </div>
    </div>
    <div className="gm-history-columns"><span>Lượt</span><span>{sides[0]}</span><span>{sides[1]}</span></div>
    <div className="gm-history-list" ref={list}>
      {rows.length === 0 ? <div className="gm-history-placeholder"><strong>Chưa có nước đi nào</strong><span>Nước đi sẽ xuất hiện khi bạn bắt đầu ván đấu.</span></div> :
        rows.map(([first, second], i) => <div className="gm-history-row" key={first.ply}>
          <span>{i + 1}.</span>
          {[first, second].map((move, j) => move ? <button type="button" key={move.ply} aria-current={current === move.ply ? 'step' : undefined}
            aria-label={'Lượt ' + (i + 1) + ' ' + sides[j] + ' ' + move.label} onClick={() => onJump(move.ply)}>
            <strong>{move.label}</strong><small>{duration(move.durationMs)}</small>
          </button> : <span key={'empty' + j}/>)}
        </div>)}
    </div>
    {current < moves.length && <div className="gm-history-review">Đang xem nước {current}/{moves.length}
      <button type="button" onClick={() => onJump(moves.length)}>Về hiện tại</button></div>}
    <div className="gm-history-nav" aria-label="Điều hướng biên bản">
      {([
        [ChevronFirst, 'Về thế cờ ban đầu', !canBack, () => onJump(0)],
        [ChevronLeft, 'Lùi một nước', !canBack, onBack],
        [ChevronRight, 'Tiến một nước', !canForward, onForward],
        [ChevronLast, 'Tới nước mới nhất', !canForward, () => onJump(moves.length)],
      ] as const).map(([Icon, label, disabled, action]) => <button key={label} type="button" disabled={disabled}
        aria-label={label} title={label} onClick={action}><Icon/></button>)}
    </div>
  </section>;
}
