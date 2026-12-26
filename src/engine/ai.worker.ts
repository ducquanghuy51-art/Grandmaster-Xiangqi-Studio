import type { AnalysisResult, Board, DifficultyLevel, Side } from './types';
import { analyzePosition, searchBestMove } from './aiEngine';

export type WorkerRequest =
  | {
      id: number;
      type: 'search';
      board: Board;
      turn: Side;
      difficulty: DifficultyLevel;
      iccsHistory: string[];
      fromInitialStart: boolean;
    }
  | {
      id: number;
      type: 'analyze';
      board: Board;
      turn: Side;
      maxDepth?: number;
      timeBudgetMs?: number;
    };

export interface WorkerResponse {
  id: number;
  type: 'search' | 'analyze';
  result: AnalysisResult;
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  if (req.type === 'search') {
    const result = searchBestMove(
      req.board,
      req.turn,
      req.difficulty,
      req.iccsHistory,
      req.fromInitialStart,
    );
    const response: WorkerResponse = { id: req.id, type: 'search', result };
    self.postMessage(response);
  } else if (req.type === 'analyze') {
    const result = analyzePosition(
      req.board,
      req.turn,
      req.maxDepth ?? 4,
      req.timeBudgetMs ?? 520,
    );
    const response: WorkerResponse = { id: req.id, type: 'analyze', result };
    self.postMessage(response);
  }
};
