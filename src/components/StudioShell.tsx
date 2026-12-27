import React, { type CSSProperties, type ReactNode, useLayoutEffect, useRef } from 'react';
import { Compass, RefreshCw, History, Home, Pause, Play, RotateCcw, RotateCw, SlidersHorizontal, Sparkles, Volume2, VolumeX } from 'lucide-react';
import '../studio-shell.css';

export type StudioPanel = 'settings' | 'coach' | 'history';
type ShellTheme = { surface: string; border: string; accent: string; ink: string; text: string; page: string };
const panels = [
  ['settings', SlidersHorizontal, 'Thiết lập'],
  ['coach', Sparkles, 'Phân tích'],
  ['history', History, 'Biên bản'],
] as const;

export function StudioHeader({ name, theme, paused, finished, sound, onFlip, onSound, onPause, onRestart, onHome }: {
  name: string; theme: ShellTheme; paused: boolean; finished: boolean; sound: boolean;
  onFlip: () => void; onSound: () => void; onPause: () => void; onRestart: () => void; onHome: () => void;
}) {
  const style = { '--gm-surface': theme.surface, '--gm-border': theme.border, '--gm-accent': theme.accent,
    '--gm-ink': theme.ink, '--gm-text': theme.text, '--gm-page': theme.page } as CSSProperties;
  return <header className="gm-header" style={style}>
    <div className="gm-brand"><span>Grandmaster</span><strong>{name} Studio</strong></div>
    <nav aria-label="Điều khiển ván đấu" className="gm-actions">
      <button type="button" onClick={onFlip} aria-label="Xoay bàn" title="Xoay bàn"><RotateCw/><span>Xoay</span></button>
      <button type="button" onClick={onSound} aria-label={sound ? 'Tắt âm thanh' : 'Bật âm thanh'} aria-pressed={sound} title={sound ? 'Tắt âm thanh' : 'Bật âm thanh'}>{sound ? <Volume2/> : <VolumeX/>}<span>Loa</span></button>
      <button type="button" className="gm-pause" aria-pressed={paused} onClick={onPause} disabled={finished} aria-label={paused ? 'Tiếp tục' : 'Tạm dừng'} title={paused ? 'Tiếp tục' : 'Tạm dừng'}>{paused ? <Play/> : <Pause/>}<span>{paused ? 'Tiếp tục' : 'Dừng'}</span></button>
      <button type="button" onClick={onRestart} aria-label="Chơi lại" title="Chơi lại"><RotateCcw/><span>Chơi lại</span></button>
      <button type="button" onClick={onHome} aria-label="Trang chủ" title="Trang chủ"><Home/><span>Trang chủ</span></button>
    </nav>
  </header>;
}

export function StudioShell({ theme, panel, onPanelChange, paused, boardClass, board, settings, analysis, history }: {
  theme: ShellTheme; panel: StudioPanel | null; onPanelChange: (panel: StudioPanel | null) => void;
  paused: boolean; boardClass: string; board: ReactNode; settings: ReactNode; analysis: ReactNode; history: ReactNode;
}) {
  const scroll = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (scroll.current) scroll.current.scrollTop = 0; }, [panel]);
  const style = { '--gm-surface': theme.surface, '--gm-border': theme.border, '--gm-accent': theme.accent,
    '--gm-ink': theme.ink, '--gm-text': theme.text, '--gm-page': theme.page } as CSSProperties;
  return <main className="gm-shell" style={style} inert={paused}>
    <div className={'gm-board ' + boardClass}>{board}</div>
    <div className="gm-tools">
      <nav className="gm-tabs" aria-label="Công cụ ván đấu">
        {panels.map(([id, Icon, label]) => <button type="button" key={id} aria-pressed={panel === id}
          onClick={() => onPanelChange(panel === id && window.matchMedia('(orientation: portrait), (max-width: 599px)').matches ? null : id)}><Icon aria-hidden="true"/><span>{label}</span></button>)}
      </nav>
      <div className="gm-panel" ref={scroll} hidden={panel === null}>
        <div className="gm-pane" hidden={panel !== 'settings'}>{settings}</div>
        <div className="gm-pane" hidden={panel !== 'coach'}>{analysis}</div>
        <div className="gm-pane" hidden={panel !== 'history'}>{history}</div>
      </div>
      {panel === null && <div className="gm-empty">Chọn một công cụ để xem nội dung.</div>}
    </div>
  </main>;
}

export function StudioHintHeader({ title, enabled, busy, disabled = false, onToggle, onRefresh }: {
  title: string; enabled: boolean; busy: boolean; disabled?: boolean; onToggle: () => void; onRefresh: () => void;
}) {
  return <div className="gm-hint-header">
    <div className="gm-hint-title"><Compass aria-hidden="true"/><h2>{title}</h2></div>
    <div className="gm-hint-actions">
      <button type="button" className="gm-refresh" onClick={onRefresh} disabled={!enabled || busy || disabled}
        aria-label="Phân tích lại" title="Phân tích lại"><RefreshCw className={busy ? 'gm-spinning' : ''}/></button>
      <button type="button" className="gm-switch" role="switch" aria-label={title} aria-checked={enabled} onClick={onToggle}>
        <span>{enabled ? 'Bật' : 'Tắt'}</span><i aria-hidden="true"><b/></i>
      </button>
    </div>
  </div>;
}
