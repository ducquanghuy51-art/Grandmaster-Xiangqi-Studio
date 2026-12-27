import React from 'react';
import type { MoveRecord } from '../engine/types';
import type { StudioTheme } from '../theme/themes';
import { StudioHistory } from './StudioHistory';

interface MoveHistoryPanelProps {
  history: MoveRecord[]; viewIndex: number; theme: StudioTheme;
  onJumpTo: (index: number) => void; onUndoFullTurn: () => void; onOpenFenPgn: () => void;
}
export function MoveHistoryPanel({ history, viewIndex, onJumpTo, onUndoFullTurn, onOpenFenPgn }: MoveHistoryPanelProps) {
  return <StudioHistory moves={history.map(m => ({ ply: m.ply, label: m.notation + (m.inCheck ? '+' : ''), durationMs: m.timestampMs }))}
    current={viewIndex} sides={['Quân Đỏ', 'Quân Đen']} canBack={viewIndex > 0} canForward={viewIndex < history.length}
    onJump={onJumpTo} onBack={() => onJumpTo(viewIndex - 1)} onForward={() => onJumpTo(viewIndex + 1)}
    onUndoTurn={onUndoFullTurn} onFile={onOpenFenPgn}/>;
}
