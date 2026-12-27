import React, { type CSSProperties, type ReactNode } from 'react';
import { AlertTriangle, Clock, Play, Plus } from 'lucide-react';
import './StudioUI.css';

export interface StudioColors {
  surface: string; elevated: string; border: string; accent: string; accentSoft: string;
  ink: string; text: string; secondary: string; muted: string;
}
function variables(c: StudioColors): CSSProperties {
  return { '--su-surface':c.surface, '--su-elevated':c.elevated, '--su-border':c.border,
    '--su-accent':c.accent, '--su-soft':c.accentSoft, '--su-ink':c.ink, '--su-text':c.text,
    '--su-secondary':c.secondary, '--su-muted':c.muted } as CSSProperties;
}

export function StudioPlayerBar({ colors, badge, name, subtitle, details, active, thinking, clock, increment,
  timeState = 'normal', clockLabel, extra, testId }: {
  colors: StudioColors; badge: ReactNode; name: string; subtitle: string; details: ReactNode;
  active: boolean; thinking?: boolean; clock: string; increment?: number;
  timeState?: 'normal' | 'low' | 'critical'; clockLabel: string; extra?: ReactNode; testId?: string;
}) {
  return <div className="su-player" style={variables(colors)} data-active={active} data-time={timeState} data-testid={testId}>
    <div className="su-player-identity">
      <div className="su-badge" aria-hidden="true">{badge}</div>
      <div className="su-player-info"><div className="su-player-name"><strong>{name}</strong><span>· {subtitle}</span></div>
        <div className="su-player-detail">{details}</div></div>
    </div>
    <div className="su-player-controls">
      {extra}
      <span className="su-turn">{thinking ? 'Đang suy nghĩ…' : active ? 'Đến lượt đi' : 'Đang chờ'}</span>
      <div className="su-clock" aria-label={clockLabel}>
        {timeState === 'critical' ? <AlertTriangle aria-hidden="true"/> : <Clock aria-hidden="true"/>}
        <strong>{clock}</strong>{Boolean(increment && increment > 0) && <small>+{increment}</small>}
      </div>
    </div>
  </div>;
}

export function StudioStartActions({ colors, onResume, onNew }: {
  colors: StudioColors; onResume?: () => void; onNew: () => void;
}) {
  return <div className="su-start-actions" style={variables(colors)}>
    {onResume && <button type="button" className="su-resume" onClick={onResume}><Play aria-hidden="true"/>Tiếp tục</button>}
    <button type="button" className="su-new" data-start="true" onClick={onNew}><Plus aria-hidden="true"/>Ván mới</button>
  </div>;
}

type Choice<T extends string> = { id: T; label: string; detail?: string; swatches?: string[] };
function ChoiceGroup<T extends string>({ label, options, value, onChange, kind }: {
  label: string; options: Choice<T>[]; value: T; onChange: (value: T) => void; kind: 'cards' | 'segment';
}) {
  return <fieldset className={'su-choice-group su-' + kind}>
    <legend>{label}</legend>
    <div className="su-choices">
      {options.map(option => <button key={option.id} type="button" aria-pressed={value === option.id} onClick={() => onChange(option.id)}>
        {option.swatches && <span className="su-swatches" aria-hidden="true">{option.swatches.map((color, i) => <i key={i} style={{ background: color }}/>)}</span>}
        <strong>{option.label}</strong>{option.detail && <small>{option.detail}</small>}
      </button>)}
    </div>
  </fieldset>;
}

export function StudioSetup<T extends string, S extends string, D extends string>({ colors, themes, themeId, onTheme,
  mode, onMode, sides, side, onSide, difficulties, difficulty, onDifficulty }: {
  colors: StudioColors; themes: Choice<T>[]; themeId: T; onTheme: (v: T) => void;
  mode: 'ai' | 'pvp'; onMode: (v: 'ai' | 'pvp') => void; sides: Choice<S>[]; side: S; onSide: (v: S) => void;
  difficulties: Choice<D>[]; difficulty: D; onDifficulty: (v: D) => void;
}) {
  return <div className="su-setup" style={variables(colors)}>
    <ChoiceGroup label="Phong cách bàn cờ" options={themes} value={themeId} onChange={onTheme} kind="cards"/>
    <div className="su-mode-row">
      <ChoiceGroup label="Chế độ đấu" options={[{id:'ai',label:'Đấu AI'},{id:'pvp',label:'Hai người'}]} value={mode} onChange={onMode} kind="segment"/>
      <ChoiceGroup label="Cầm quân" options={sides} value={side} onChange={onSide} kind="segment"/>
    </div>
    <div className="su-difficulty-slot">
      {mode === 'ai' ? <ChoiceGroup label="Cấp độ AI" options={difficulties} value={difficulty} onChange={onDifficulty} kind="cards"/> :
        <div className="su-pvp-note"><strong>Đối kháng trực tiếp</strong><span>Hai người chơi luân phiên trên cùng thiết bị.</span></div>}
    </div>
  </div>;
}

export function StudioRecordSummary({ colors, wins, draws, losses, entries = [] }: {
  colors: StudioColors; wins: number; draws: number; losses: number;
  entries?: Array<{ id: string; label: string; detail: string }>;
}) {
  return <div className="su-records" style={variables(colors)}>
    <div className="su-record-stats"><strong>Đấu AI</strong><span>{wins} thắng</span><span>{draws} hòa</span><span>{losses} thua</span></div>
    {entries.length > 0 && <details><summary>Lịch sử ván đấu</summary><ul>
      {entries.map(e => <li key={e.id}><strong>{e.label}</strong><span>{e.detail}</span></li>)}
    </ul></details>}
  </div>;
}

export function studioTimeState(ms: number | null): 'normal' | 'low' | 'critical' {
  if (ms === null) return 'normal';
  return ms <= 10000 ? 'critical' : ms < 30000 ? 'low' : 'normal';
}