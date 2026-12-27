import { App as NativeApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { readSession, readScores, sessionKey, scoreKey, type Session } from './engine/session';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock, Home, History, Sparkles,
  Flag,
  Handshake,
  Palette,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AnalysisResult,
  Board,
  Coord,
  DifficultyLevel,
  EndgamePreset,
  GameMode,
  GameStatus,
  Move,
  MoveRecord,
  Piece,
  Side,
  TimeControlConfig,
} from './engine/types';
import {
  INITIAL_FEN,
  applyMove,
  boardToFen,
  evaluateGameStatus,
  getCheckInfo,
  getLegalMovesForSquare,
  getPositionKey,
  oppositeSide,
  parseFen,
} from './engine/xiangqi';
import { formatVietnameseNotation, iccsToMove, moveToIccs } from './engine/notation';
import { exportPgn, importPgn } from './engine/fenPgn';
import { detectOpening, type OpeningCatalogItem } from './engine/openings';
import { detectTacticalMotifs } from './engine/tactics';
import type { WorkerRequest, WorkerResponse } from './engine/ai.worker';
import { soundEngine } from './audio/soundEngine';
import {
  STUDIO_THEMES,
  TIME_CONTROL_PRESETS,
  type BoardThemeId,
  type PieceColorConfig,
  type PieceDisplayStyle,
} from './theme/themes';
import { resolvePieceColors } from './utils/colorContrast';
import { TitleScreen } from './components/TitleScreen';
import { XiangqiBoard } from './components/XiangqiBoard';
import { PlayerClockBar } from './components/PlayerClockBar';
import { EvalBar } from './components/EvalBar';
import { MoveHistoryPanel } from './components/MoveHistoryPanel';
import { PieceColorCustomizer } from './components/PieceColorCustomizer';
import {
  KnowledgeExplorerCard,
  type KnowledgeTabId,
} from './components/KnowledgeExplorerCard';
import { CoachAdviceCard } from './components/CoachAdviceCard';
import { FenPgnModal, GameOverModal } from './components/StudioModals';

type LeftTabId = 'match' | 'style';

const DIFFICULTY_OPTIONS: { id: DifficultyLevel; label: string; elo: string }[] = [
  { id: 'beginner', label: 'Tập sự', elo: '1100 Elo' },
  { id: 'amateur', label: 'Nghiệp dư', elo: '1550 Elo' },
  { id: 'master', label: 'Kiện tướng', elo: '2050 Elo' },
  { id: 'grandmaster', label: 'Đại kiện tướng', elo: '2500+ Elo' },
];

const PIECE_MATERIAL_SCORE: Record<Piece['type'], number> = {
  k: 0,
  a: 2,
  b: 2,
  n: 4,
  r: 9,
  c: 4.5,
  p: 1.5,
};

const STORAGE_KEY = 'grandmaster_xiangqi_prefs_v2';

interface SavedPrefs {
  coachMode: boolean;
  timeControl: TimeControlConfig;
  gameMode: GameMode;
  playerSide: Side;
  themeId: BoardThemeId;
  pieceStyle: PieceDisplayStyle;
  redColors: PieceColorConfig;
  blackColors: PieceColorConfig;
  autoContrast: boolean;
  difficulty: DifficultyLevel;
  muted: boolean;
  volume: number;
  showCoordinates: boolean;
  showCheckRay: boolean;
}

function loadPrefs(): Partial<SavedPrefs> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<SavedPrefs>;
  } catch {
    return {};
  }
}

function checkAutostart(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const initialPrefs = useMemo(() => loadPrefs(), []);
  const initThemeId: BoardThemeId =
    initialPrefs.themeId && STUDIO_THEMES[initialPrefs.themeId]
      ? initialPrefs.themeId
      : 'jade';

  // --- Screen Mode (Title Screen vs Arena) ---
  const [screen, setScreen] = useState<'title' | 'arena'>(() =>
    checkAutostart() ? 'arena' : 'title',
  );

  // --- Visual & Audio Preferences ---
  const [themeId, setThemeId] = useState<BoardThemeId>(initThemeId);
  const theme = STUDIO_THEMES[themeId];
  const [pieceStyle, setPieceStyle] = useState<PieceDisplayStyle>(
    initialPrefs.pieceStyle ?? 'hanzi',
  );
  const [redColors, setRedColors] = useState<PieceColorConfig>(
    initialPrefs.redColors ?? STUDIO_THEMES[initThemeId].defaultRedPiece,
  );
  const [blackColors, setBlackColors] = useState<PieceColorConfig>(
    initialPrefs.blackColors ?? STUDIO_THEMES[initThemeId].defaultBlackPiece,
  );
  const [autoContrast, setAutoContrast] = useState<boolean>(
    initialPrefs.autoContrast ?? true,
  );
  const [muted, setMuted] = useState<boolean>(initialPrefs.muted ?? false);
  const [volume, setVolume] = useState<number>(initialPrefs.volume ?? 0.67);
  const [showCoordinates, setShowCoordinates] = useState<boolean>(
    initialPrefs.showCoordinates ?? true,
  );
  const [showCheckRay, setShowCheckRay] = useState<boolean>(
    initialPrefs.showCheckRay ?? true,
  );
  const [flipped, setFlipped] = useState<boolean>(false);

  // --- Match Configuration ---
  const [gameMode, setGameMode] = useState<GameMode>(initialPrefs.gameMode ?? 'ai');
  const [playerSide, setPlayerSide] = useState<Side>(initialPrefs.playerSide ?? 'r');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(
    initialPrefs.difficulty ?? 'grandmaster',
  );
  const [timeControl, setTimeControl] = useState<TimeControlConfig>(
    initialPrefs.timeControl ?? TIME_CONTROL_PRESETS[4], // Rapid 15+10 matching reference default
  );
  const [customMinutes, setCustomMinutes] = useState<number>(15);
  const [customIncrement, setCustomIncrement] = useState<number>(10);
  const [showCustomTime, setShowCustomTime] = useState<boolean>(false);

  // --- Navigation & Modals ---
  const [leftTab, setLeftTab] = useState<LeftTabId>('match');
  const [knowledgeTab, setKnowledgeTab] = useState<KnowledgeTabId>('live');
  const [showFenPgnModal, setShowFenPgnModal] = useState<boolean>(false);

  // --- Core Game State (Time-travel capable) ---
  const [startFen, setStartFen] = useState<string>(INITIAL_FEN);
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [viewIndex, setViewIndex] = useState<number>(0);
  const [selectedSquare, setSelectedSquare] = useState<Coord | null>(null);
  const [activeEndgameId, setActiveEndgameId] = useState<string | null>(null);
  const [checkBannerKey, setCheckBannerKey] = useState<number>(0);
  const [manualEndStatus, setManualEndStatus] = useState<GameStatus | null>(null);
  const [showGameOverModal, setShowGameOverModal] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // --- Clocks ---
  const [redTimeMs, setRedTimeMs] = useState<number>(15 * 60 * 1000);
  const [blackTimeMs, setBlackTimeMs] = useState<number>(15 * 60 * 1000);
  const [matchElapsedMs, setMatchElapsedMs] = useState<number>(0);
  const lastMoveAtRef = useRef<number>(Date.now());
  const lastLowTickSecRef = useRef<number>(-1);

  // --- Coach & AI Worker ---
  const [coachMode, setCoachMode] = useState<boolean>(initialPrefs.coachMode ?? true);
  const [coachAnalysis, setCoachAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  const workerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef<number>(0);
  const activeSearchIdRef = useRef<number>(0);
  const activeAnalyzeIdRef = useRef<number>(0);

  // Sync audio engine & persist preferences
  useEffect(() => {
    soundEngine.setMuted(muted);
    soundEngine.setVolume(volume);
  }, [muted, volume]);

  useEffect(() => {
    try {
      const payload: SavedPrefs = {
        themeId,
        pieceStyle,
        redColors,
        blackColors,
        autoContrast,
        difficulty,
        muted,
        volume,
        showCoordinates,
        showCheckRay, coachMode, timeControl, gameMode, playerSide,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    themeId,
    pieceStyle,
    redColors,
    blackColors,
    autoContrast,
    difficulty,
    muted,
    volume,
    showCoordinates,
    showCheckRay, coachMode, timeControl, gameMode, playerSide,
  ]);

  // Reconstruct board snapshots cleanly up to `viewIndex`
  const derivedState = useMemo(() => {
    const parsed = parseFen(startFen);
    const baseBoard: Board = parsed.ok
      ? parsed.data.board
      : parseFen(INITIAL_FEN).ok
        ? (parseFen(INITIAL_FEN) as { ok: true; data: { board: Board } }).data.board
        : [];
    const baseTurn: Side = parsed.ok ? parsed.data.turn : 'r';
    const baseHalf = parsed.ok ? parsed.data.halfMoveClock : 0;
    const baseFull = parsed.ok ? parsed.data.fullMoveNumber : 1;

    let currentBoard = baseBoard;
    let currentTurn = baseTurn;
    let halfMoveClock = baseHalf;
    let fullMoveNumber = baseFull;

    const positionKeys: string[] = [getPositionKey(baseBoard, baseTurn)];
    const recentChecks: { side: Side; gaveCheck: boolean }[] = [];
    const capturedByRed: Piece[] = [];
    const capturedByBlack: Piece[] = [];

    for (let i = 0; i < viewIndex && i < history.length; i++) {
      const rec = history[i];
      const { board: nextB, captured } = applyMove(currentBoard, rec.move);
      if (captured) {
        if (rec.side === 'r') capturedByRed.push(captured);
        else capturedByBlack.push(captured);
      }
      halfMoveClock = captured ? 0 : halfMoveClock + 1;
      if (rec.side === 'b') fullMoveNumber++;
      currentBoard = nextB;
      currentTurn = oppositeSide(rec.side);
      positionKeys.push(getPositionKey(currentBoard, currentTurn));
      recentChecks.push({ side: rec.side, gaveCheck: rec.inCheck });
    }

    const lastRecord = viewIndex > 0 ? history[viewIndex - 1] : null;
    const checkInfo = getCheckInfo(currentBoard, currentTurn);
    const rulesStatus = evaluateGameStatus(
      currentBoard,
      currentTurn,
      positionKeys,
      halfMoveClock,
      recentChecks,
    );

    const fen = boardToFen(currentBoard, currentTurn, halfMoveClock, fullMoveNumber);
    const iccsList = history.slice(0, viewIndex).map((r) => r.iccs);
    const opening = startFen === INITIAL_FEN ? detectOpening(iccsList) : null;
    const motifs = lastRecord
      ? detectTacticalMotifs(currentBoard, lastRecord.side, lastRecord.move)
      : [];

    let redMat = 0;
    let blackMat = 0;
    let pieceCount = 0;
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 9; c++) {
        const p = currentBoard[r][c];
        if (!p) continue;
        pieceCount++;
        if (p.side === 'r') redMat += PIECE_MATERIAL_SCORE[p.type];
        else blackMat += PIECE_MATERIAL_SCORE[p.type];
      }
    }

    const phaseLabel =
      pieceCount <= 14 || activeEndgameId
        ? 'Giai đoạn Tàn cuộc'
        : viewIndex >= 14
          ? 'Giai đoạn Trung cuộc'
          : 'Giai đoạn Khai cuộc';
    const phaseTag =
      pieceCount <= 14 || activeEndgameId
        ? 'Tàn cuộc'
        : viewIndex >= 14
          ? 'Trung cuộc'
          : 'Khai cuộc';

    return {
      board: currentBoard,
      turn: currentTurn,
      halfMoveClock,
      fullMoveNumber,
      fen,
      lastRecord,
      checkInfo,
      rulesStatus,
      opening,
      motifs,
      iccsList,
      capturedByRed,
      capturedByBlack,
      redAdvantage: Math.max(0, Math.round((redMat - blackMat) * 10) / 10),
      blackAdvantage: Math.max(0, Math.round((blackMat - redMat) * 10) / 10),
      phaseLabel,
      phaseTag,
    };
  }, [startFen, history, viewIndex, activeEndgameId]);

  const effectiveStatus: GameStatus =
    manualEndStatus && viewIndex === history.length
      ? manualEndStatus
      : derivedState.rulesStatus;

  const isGameOver = effectiveStatus.over;
  const isReviewingPast = viewIndex < history.length;

  const [dock, setDock] = useState<'settings' | 'coach' | 'history' | null>(() =>
    matchMedia('(orientation: landscape) and (min-width: 600px)').matches ? 'coach' : null);
  const [scores, setScores] = useState(readScores);
  const [saved, setSaved] = useState(() => {
    try { return readSession(localStorage.getItem(sessionKey)); } catch { return null; }
  });
  const gameId = useRef(String(Date.now()));
  const session = useRef<Session | null>(null);
  const snapshot = useMemo(() => ({startFen, history, viewIndex, timeControl, redTimeMs,
    blackTimeMs, matchElapsedMs, gameMode, playerSide, difficulty, activeEndgameId,
    flipped, manualEndStatus, id: gameId.current}),
    [startFen, history, viewIndex, timeControl, redTimeMs, blackTimeMs, matchElapsedMs,
      gameMode, playerSide, difficulty, activeEndgameId, flipped, manualEndStatus]);
  if (screen === 'arena') session.current = snapshot;
  const persist = useCallback(() => {
    try {
      if (session.current) localStorage.setItem(sessionKey, JSON.stringify(session.current));
    } catch { /* Keep the match playable if storage is full. */ }
  }, []);
  useEffect(() => {
    if (screen !== 'arena') return;
    persist();
    const id = window.setInterval(persist, 1000);
    return () => window.clearInterval(id);
  }, [screen, history, viewIndex, manualEndStatus, isPaused, flipped, difficulty, persist]);

  const home = useCallback(() => {
    activeSearchIdRef.current = activeAnalyzeIdRef.current = -1;
    persist();
    setSaved(session.current);
    setScreen('title');
  }, [persist]);

  const resume = () => {
    if (!saved) return;
    gameId.current = saved.id;
    setStartFen(saved.startFen);
    setHistory(saved.history);
    setViewIndex(saved.viewIndex);
    setGameMode(saved.gameMode);
    setDifficulty(saved.difficulty);
    setPlayerSide(saved.playerSide);
    setTimeControl(saved.timeControl);
    setRedTimeMs(saved.redTimeMs);
    setBlackTimeMs(saved.blackTimeMs);
    setMatchElapsedMs(saved.matchElapsedMs);
    setActiveEndgameId(saved.activeEndgameId);
    setManualEndStatus(saved.manualEndStatus);
    setFlipped(saved.flipped);
    setSelectedSquare(null);
    setCoachAnalysis(null);
    setIsPaused(false);
    setScreen('arena');
  };
  useEffect(() => {
    if (screen !== 'arena' || !isGameOver || !showGameOverModal || isReviewingPast ||
      scores.last === gameId.current || !effectiveStatus.winner) return;
    const winner = effectiveStatus.winner;
    const won = gameMode === 'pvp' || winner === playerSide;
    if (Capacitor.isNativePlatform()) void Haptics.notification({
      type: winner === 'draw' ? NotificationType.Warning : won ? NotificationType.Success : NotificationType.Error
    }).catch(() => {});
    if (gameMode !== 'ai') return;
    const key = winner === 'draw' ? 'draws' : won ? 'wins' : 'losses';
    const next = {...scores, last: gameId.current, [key]: scores[key] + 1};
    setScores(next);
    try { localStorage.setItem(scoreKey, JSON.stringify(next)); } catch { /* Storage unavailable */ }
  }, [screen, isGameOver, showGameOverModal, isReviewingPast, effectiveStatus.winner, gameMode, playerSide, scores]);

  useEffect(() => {
    if (screen === 'arena' && !isPaused) lastMoveAtRef.current = Date.now();
  }, [screen, isPaused]);

  useEffect(() => {
    const background = () => {
      if (screen !== 'arena') return;
      persist();
      activeSearchIdRef.current = activeAnalyzeIdRef.current = -1;
      if (!isGameOver) setIsPaused(true);
    };
    const visibility = () => { if (document.hidden) background(); };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', background);
    const handles = Capacitor.isNativePlatform() ? [
      NativeApp.addListener('appStateChange', ({isActive}) => { if (!isActive) background(); }),
      NativeApp.addListener('backButton', () => {
        if (screen === 'title') void NativeApp.minimizeApp();
        else if (showFenPgnModal) setShowFenPgnModal(false);
        else if (showGameOverModal) setShowGameOverModal(false);
        else if (dock && matchMedia('(orientation: portrait), (max-width: 599px)').matches) setDock(null);
        else if (isPaused || isGameOver) home();
        else background();
      })
    ] : [];
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', background);
      handles.forEach(handle => void handle.then(h => h.remove()));
    };
  }, [screen, isGameOver, showGameOverModal, showFenPgnModal, isPaused, dock, home, persist]);

  useEffect(() => {
    const wide = matchMedia('(orientation: landscape) and (min-width: 600px)');
    const resize = () => setDock(wide.matches ? 'coach' : null);
    wide.addEventListener('change', resize);
    return () => wide.removeEventListener('change', resize);
  }, []);

  // Mirror state to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state =
      screen === 'title'
        ? 'title'
        : isGameOver
          ? 'gameover'
          : isPaused
            ? 'paused'
            : 'playing';
  }, [screen, isGameOver, isPaused]);

  const legalMoves = useMemo(() => {
    if (screen !== 'arena' || !selectedSquare || isGameOver || isPaused) return [];
    const p = derivedState.board[selectedSquare.row]?.[selectedSquare.col];
    if (!p || p.side !== derivedState.turn) return [];
    return getLegalMovesForSquare(
      derivedState.board,
      selectedSquare.row,
      selectedSquare.col,
    );
  }, [screen, selectedSquare, derivedState.board, derivedState.turn, isGameOver, isPaused]);

  // Execute a move
  const commitMove = useCallback(
    (move: Move) => {
      const boardBefore = derivedState.board;
      const side = derivedState.turn;
      const notation = formatVietnameseNotation(boardBefore, move);
      const iccs = moveToIccs(move);
      const { board: nextBoard, captured } = applyMove(boardBefore, move);
      const nextTurn = oppositeSide(side);
      const nextCheck = getCheckInfo(nextBoard, nextTurn);
      const nextHalf = captured ? 0 : derivedState.halfMoveClock + 1;
      const nextFull =
        side === 'b' ? derivedState.fullMoveNumber + 1 : derivedState.fullMoveNumber;
      const fenAfter = boardToFen(nextBoard, nextTurn, nextHalf, nextFull);

      const now = Date.now();
      const thinkMs = Math.max(100, now - lastMoveAtRef.current);
      lastMoveAtRef.current = now;
      lastLowTickSecRef.current = -1;

      if (timeControl.initialMinutes > 0 && timeControl.incrementSeconds > 0) {
        const incMs = timeControl.incrementSeconds * 1000;
        if (side === 'r') setRedTimeMs((prev) => prev + incMs);
        else setBlackTimeMs((prev) => prev + incMs);
      }

      const nextMatchElapsed = matchElapsedMs + thinkMs;
      setMatchElapsedMs(nextMatchElapsed);

      const motifsAfter = detectTacticalMotifs(nextBoard, side, move);

      const newRecord: MoveRecord = {
        ply: viewIndex + 1,
        side,
        move: { ...move, captured },
        notation,
        iccs,
        fenAfter,
        timestampMs: thinkMs,
        elapsedTotalMs: nextMatchElapsed,
        inCheck: nextCheck.inCheck,
        checkAttackers: nextCheck.attackers,
        tacticTag: motifsAfter[0]?.name,
      };

      const nextHistory = [...history.slice(0, viewIndex), newRecord];
      if (Capacitor.isNativePlatform()) void Haptics.impact({style: ImpactStyle.Light}).catch(() => {});
      setHistory(nextHistory);
      setViewIndex(nextHistory.length);
      setSelectedSquare(null);
      setManualEndStatus(null);
      setCoachAnalysis(null);

      const nextPosKeys = [getPositionKey(nextBoard, nextTurn)];
      const nextStatus = evaluateGameStatus(nextBoard, nextTurn, nextPosKeys, nextHalf, []);

      if (nextStatus.over) {
        setShowGameOverModal(true);
        if (nextStatus.winner === 'draw') {
          soundEngine.playDraw();
        } else {
          const humanWon = gameMode === 'pvp' || nextStatus.winner === playerSide;
          soundEngine.playGameOver(humanWon);
        }
      } else if (nextCheck.inCheck) {
        setCheckBannerKey((k) => k + 1);
        soundEngine.playCheck();
      } else if (captured) {
        soundEngine.playCapture();
      } else {
        soundEngine.playMove();
      }
    },
    [
      derivedState.board,
      derivedState.turn,
      derivedState.halfMoveClock,
      derivedState.fullMoveNumber,
      history,
      viewIndex,
      timeControl,
      matchElapsedMs,
      gameMode,
      playerSide,
    ],
  );

  const commitMoveRef = useRef(commitMove);
  useEffect(() => {
    commitMoveRef.current = commitMove;
  }, [commitMove]);

  // Initialize AI Web Worker once
  useEffect(() => {
    const worker = new Worker(new URL('./engine/ai.worker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data;
      if (msg.type === 'search') {
        if (msg.id !== activeSearchIdRef.current) return;
        setIsAiThinking(false);
        if (msg.result.bestMove) {
          commitMoveRef.current(msg.result.bestMove);
        }
      } else if (msg.type === 'analyze') {
        if (msg.id !== activeAnalyzeIdRef.current) return;
        setIsAnalyzing(false);
        setCoachAnalysis(msg.result);
      }
    };
    workerRef.current = worker;
    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const isAiTurn =
    screen === 'arena' &&
    gameMode === 'ai' &&
    derivedState.turn !== playerSide &&
    !isGameOver &&
    !isPaused && !showFenPgnModal &&
    !isReviewingPast;

  // Trigger AI move automatically
  useEffect(() => {
    if (!isAiTurn || !workerRef.current) {
      setIsAiThinking(false);
      return;
    }

    setIsAiThinking(true);
    const id = ++reqIdRef.current;
    activeSearchIdRef.current = id;

    const timer = window.setTimeout(() => {
      if (activeSearchIdRef.current !== id || !workerRef.current) return;
      const req: WorkerRequest = {
        id,
        type: 'search',
        board: derivedState.board,
        turn: derivedState.turn,
        difficulty,
        iccsHistory: derivedState.iccsList,
        fromInitialStart: startFen === INITIAL_FEN,
      };
      workerRef.current.postMessage(req);
    }, 260);

    return () => {
      window.clearTimeout(timer);
      if (activeSearchIdRef.current === id) {
        activeSearchIdRef.current = -1;
      }
    };
  }, [
    isAiTurn,
    derivedState.board,
    derivedState.turn,
    derivedState.iccsList,
    difficulty,
    startFen,
  ]);

  // Trigger Coach Analysis when Coach Mode is ON inside Arena
  useEffect(() => {
    if (isPaused || screen !== 'arena' || !coachMode || isGameOver || isAiTurn || !workerRef.current) {
      setIsAnalyzing(false);
      return;
    }

    setIsAnalyzing(true);
    const id = ++reqIdRef.current;
    activeAnalyzeIdRef.current = id;

    const timer = window.setTimeout(() => {
      if (activeAnalyzeIdRef.current !== id || !workerRef.current) return;
      const req: WorkerRequest = {
        id,
        type: 'analyze',
        board: derivedState.board,
        turn: derivedState.turn,
        maxDepth: 4,
        timeBudgetMs: 420,
      };
      workerRef.current.postMessage(req);
    }, 140);

    return () => {
      window.clearTimeout(timer);
      if (activeAnalyzeIdRef.current === id) activeAnalyzeIdRef.current = -1;
    };
  }, [
    screen, isPaused,
    coachMode,
    derivedState.fen,
    derivedState.board,
    derivedState.turn,
    isGameOver,
    isAiTurn,
  ]);

  // Competition Clock Timer
  const isClockRunning =
    screen === 'arena' &&
    !isGameOver &&
    !isPaused && !showFenPgnModal &&
    !isReviewingPast &&
    (history.length > 0 || (gameMode === 'ai' && playerSide === 'b'));

  useEffect(() => {
    if (!isClockRunning) return;

    let lastTick = performance.now();
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      const isUnlimited = timeControl.initialMinutes === 0;
      const now = performance.now();
      const delta = Math.round(now - lastTick);
      lastTick = now;

      if (derivedState.turn === 'r') {
        setRedTimeMs((prev) => {
          if (isUnlimited) return prev + delta;
          const next = Math.max(0, prev - delta);
          const secLeft = Math.ceil(next / 1000);
          if (next > 0 && next < 10000 && secLeft !== lastLowTickSecRef.current) {
            lastLowTickSecRef.current = secLeft;
            soundEngine.playLowTimeTick();
          }
          if (next === 0) {
            setManualEndStatus({
              over: true,
              winner: 'b',
              reason: 'timeout',
              perpetualCheckWarning: null,
              message: 'Bên Tiên (Đỏ) đã hết thời gian thi đấu. Bên Hậu (Đen) chiến thắng!',
            });
            setShowGameOverModal(true);
            soundEngine.playGameOver(gameMode === 'pvp' || playerSide === 'b');
          }
          return next;
        });
      } else {
        setBlackTimeMs((prev) => {
          if (isUnlimited) return prev + delta;
          const next = Math.max(0, prev - delta);
          const secLeft = Math.ceil(next / 1000);
          if (next > 0 && next < 10000 && secLeft !== lastLowTickSecRef.current) {
            lastLowTickSecRef.current = secLeft;
            soundEngine.playLowTimeTick();
          }
          if (next === 0) {
            setManualEndStatus({
              over: true,
              winner: 'r',
              reason: 'timeout',
              perpetualCheckWarning: null,
              message: 'Bên Hậu (Đen) đã hết thời gian thi đấu. Bên Tiên (Đỏ) chiến thắng!',
            });
            setShowGameOverModal(true);
            soundEngine.playGameOver(gameMode === 'pvp' || playerSide === 'r');
          }
          return next;
        });
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [isClockRunning, derivedState.turn, timeControl.initialMinutes, gameMode, playerSide]);

  const beginSession = useCallback(() => {
    gameId.current = String(Date.now());
    if (matchMedia('(orientation: portrait), (max-width: 599px)').matches) setDock(null);
  }, []);

  const resetMatch = useCallback(
    (
      fenToLoad = INITIAL_FEN,
      tc: TimeControlConfig = timeControl,
      endgameId: string | null = null,
    ) => {
      activeSearchIdRef.current = -1;
      setIsAiThinking(false);
      beginSession();
      setStartFen(fenToLoad);
      setHistory([]);
      setViewIndex(0);
      setSelectedSquare(null);
      setManualEndStatus(null);
      setShowGameOverModal(false);
      setIsPaused(false);
      setCoachAnalysis(null);
      setActiveEndgameId(endgameId);
      setCheckBannerKey(0);
      const initMs = tc.initialMinutes > 0 ? tc.initialMinutes * 60 * 1000 : 0;
      setRedTimeMs(initMs);
      setBlackTimeMs(initMs);
      setMatchElapsedMs(0);
      lastMoveAtRef.current = Date.now();
      lastLowTickSecRef.current = -1;
    },
    [timeControl, beginSession],
  );

  const handleStartFromTitle = useCallback(() => {
    setFlipped(playerSide === 'b');
    resetMatch(INITIAL_FEN, timeControl, null);
    setScreen('arena');
  }, [playerSide, resetMatch, timeControl]);

  // Global keyboard shortcuts matching Title Screen footer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (target?.closest('button,[role="button"]') && (e.key === 'Enter' || e.key === ' ')) return;
      if (isPaused && e.key.startsWith('Arrow')) return;
      if (screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartFromTitle();
        }
        return;
      }

      if (showFenPgnModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowFenPgnModal(false);
        }
        return;
      }

      if ((e.key === 'Escape' || e.key.toLowerCase() === 'p') && !isGameOver) {
        e.preventDefault();
        setIsPaused((prev) => !prev);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setMuted((m) => !m);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedSquare(null);
        setViewIndex((v) => Math.max(0, v - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedSquare(null);
        setViewIndex((v) => Math.min(history.length, v + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, isPaused, showFenPgnModal, isGameOver, history.length, handleStartFromTitle]);

  const handleSquareClick = useCallback(
    (row: number, col: number) => {
      if (isGameOver || isPaused) return;
      if (gameMode === 'ai' && isAiThinking) return;
      if (gameMode === 'ai' && derivedState.turn !== playerSide && !isReviewingPast) {
        return;
      }

      const clickedPiece = derivedState.board[row][col];

      if (selectedSquare) {
        const chosen = legalMoves.find((m) => m.to.row === row && m.to.col === col);
        if (chosen) {
          commitMove(chosen);
          return;
        }
        if (selectedSquare.row === row && selectedSquare.col === col) {
          setSelectedSquare(null);
          return;
        }
      }

      if (clickedPiece && clickedPiece.side === derivedState.turn) {
        setSelectedSquare({ row, col });
      } else {
        setSelectedSquare(null);
      }
    },
    [
      isGameOver,
      isPaused,
      gameMode,
      isAiThinking,
      derivedState.turn,
      derivedState.board,
      playerSide,
      isReviewingPast,
      selectedSquare,
      legalMoves,
      commitMove,
    ],
  );

  const handleThemeChange = (id: BoardThemeId) => {
    setThemeId(id);
    setRedColors(STUDIO_THEMES[id].defaultRedPiece);
    setBlackColors(STUDIO_THEMES[id].defaultBlackPiece);
  };

  const handleSelectTimeControl = (tc: TimeControlConfig) => {
    setShowCustomTime(false);
    setTimeControl(tc);
    resetMatch(startFen, tc, activeEndgameId);
  };

  const handleApplyCustomTime = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(1, Math.min(180, Math.round(customMinutes) || 10));
    const inc = Math.max(0, Math.min(60, Math.round(customIncrement) || 0));
    const customTc: TimeControlConfig = {
      id: 'custom',
      label: `${mins}+${inc}`,
      category: 'Tùy chỉnh',
      initialMinutes: mins,
      incrementSeconds: inc,
    };
    setTimeControl(customTc);
    setShowCustomTime(false);
    resetMatch(startFen, customTc, activeEndgameId);
  };

  const handleJumpTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(history.length, idx));
    activeSearchIdRef.current = -1;
    setIsAiThinking(false);
    setSelectedSquare(null);
    setViewIndex(clamped);
  };

  const handleUndoFullTurn = () => {
    if (viewIndex === 0) return;
    activeSearchIdRef.current = -1;
    setIsAiThinking(false);
    setSelectedSquare(null);
    const step = gameMode === 'ai' && viewIndex >= 2 ? 2 : 1;
    setViewIndex((v) => Math.max(0, v - step));
  };

  const handleLoadOpening = (item: OpeningCatalogItem) => {
    const parsed = parseFen(INITIAL_FEN);
    if (!parsed.ok) return;
    let board = parsed.data.board;
    let turn: Side = 'r';
    let half = 0;
    let full = 1;
    const records: MoveRecord[] = [];

    for (let i = 0; i < item.moves.length; i++) {
      const m = iccsToMove(board, item.moves[i]);
      if (!m) break;
      const notation = formatVietnameseNotation(board, m);
      const { board: nextB, captured } = applyMove(board, m);
      const nextTurn = oppositeSide(turn);
      const nextCheck = getCheckInfo(nextB, nextTurn);
      half = captured ? 0 : half + 1;
      if (turn === 'b') full++;
      records.push({
        ply: i + 1,
        side: turn,
        move: { ...m, captured },
        notation,
        iccs: item.moves[i],
        fenAfter: boardToFen(nextB, nextTurn, half, full),
        timestampMs: 800,
        elapsedTotalMs: (i + 1) * 800,
        inCheck: nextCheck.inCheck,
        checkAttackers: nextCheck.attackers,
      });
      board = nextB;
      turn = nextTurn;
    }

    activeSearchIdRef.current = -1;
    setIsAiThinking(false);
    beginSession();
    setStartFen(INITIAL_FEN);
    setHistory(records);
    setViewIndex(records.length);
    setSelectedSquare(null);
    setManualEndStatus(null);
    setShowGameOverModal(false);
    setActiveEndgameId(null);
    setKnowledgeTab('live');
    soundEngine.playMove();
  };

  const handleSelectEndgame = (preset: EndgamePreset) => {
    setPlayerSide('r');
    setFlipped(false);
    resetMatch(preset.fen, timeControl, preset.id);
    setKnowledgeTab('live');
  };

  const handleImportFen = (fen: string): { ok: true } | { ok: false; error: string } => {
    const parsed = parseFen(fen);
    if (!parsed.ok) return { ok: false, error: parsed.error };
    const canonicalFen = boardToFen(
      parsed.data.board,
      parsed.data.turn,
      parsed.data.halfMoveClock,
      parsed.data.fullMoveNumber,
      'ucci',
    );

    if (parsed.data.trailingMoves && parsed.data.trailingMoves.length > 0) {
      let board = parsed.data.board;
      let turn: Side = parsed.data.turn;
      let half = parsed.data.halfMoveClock;
      let full = parsed.data.fullMoveNumber;
      const records: MoveRecord[] = [];

      for (let i = 0; i < parsed.data.trailingMoves.length; i++) {
        const iccs = parsed.data.trailingMoves[i];
        const m = iccsToMove(board, iccs);
        if (!m) {
          return {
            ok: false,
            error: `Nước đi thứ ${i + 1} trong chuỗi FEN ("${iccs}") không hợp lệ.`,
          };
        }
        const legal = getLegalMovesForSquare(board, m.from.row, m.from.col);
        const matched = legal.find((lm) => lm.to.row === m.to.row && lm.to.col === m.to.col);
        if (!matched) {
          return {
            ok: false,
            error: `Nước đi thứ ${i + 1} ("${iccs}") vi phạm luật Cờ Tướng.`,
          };
        }
        const notation = formatVietnameseNotation(board, matched);
        const { board: nextB, captured } = applyMove(board, matched);
        const nextTurn = oppositeSide(turn);
        const nextCheck = getCheckInfo(nextB, nextTurn);
        half = captured ? 0 : half + 1;
        if (turn === 'b') full++;
        records.push({
          ply: i + 1,
          side: turn,
          move: { ...matched, captured },
          notation,
          iccs,
          fenAfter: boardToFen(nextB, nextTurn, half, full),
          timestampMs: 500,
          elapsedTotalMs: (i + 1) * 500,
          inCheck: nextCheck.inCheck,
          checkAttackers: nextCheck.attackers,
        });
        board = nextB;
        turn = nextTurn;
      }

      activeSearchIdRef.current = -1;
      setIsAiThinking(false);
      beginSession();
      setStartFen(canonicalFen);
      setHistory(records);
      setViewIndex(records.length);
      setSelectedSquare(null);
      setManualEndStatus(null);
      setShowGameOverModal(false);
      setActiveEndgameId(null);
      return { ok: true };
    }

    resetMatch(canonicalFen, timeControl, null);
    return { ok: true };
  };

  const handleImportPgn = (pgnText: string): { ok: true } | { ok: false; error: string } => {
    const imported = importPgn(pgnText);
    if (!imported.ok) return { ok: false, error: imported.error };
    activeSearchIdRef.current = -1;
    setIsAiThinking(false);
    beginSession();
    setStartFen(imported.data.startFen);
    setHistory(imported.data.records);
    setViewIndex(imported.data.records.length);
    setSelectedSquare(null);
    setManualEndStatus(null);
    setShowGameOverModal(false);
    setActiveEndgameId(null);
    return { ok: true };
  };

  const handleRefreshAnalysis = () => {
    if (!coachMode) setCoachMode(true);
    if (!workerRef.current || isGameOver || isAiTurn) return;
    setIsAnalyzing(true);
    const id = ++reqIdRef.current;
    activeAnalyzeIdRef.current = id;
    const req: WorkerRequest = {
      id,
      type: 'analyze',
      board: derivedState.board,
      turn: derivedState.turn,
      maxDepth: 5,
      timeBudgetMs: 680,
    };
    workerRef.current.postMessage(req);
  };

  const handleResign = () => {
    if (isGameOver) return;
    const loser = gameMode === 'ai' ? playerSide : derivedState.turn;
    const winner = oppositeSide(loser);
    setManualEndStatus({
      over: true,
      winner,
      reason: 'resign',
      perpetualCheckWarning: null,
      message: `${loser === 'r' ? 'Bên Tiên (Đỏ)' : 'Bên Hậu (Đen)'} xin nhận thua.`,
    });
    setShowGameOverModal(true);
    soundEngine.playGameOver(false);
  };

  const handleOfferDraw = () => {
    if (isGameOver) return;
    setManualEndStatus({
      over: true,
      winner: 'draw',
      reason: 'draw_agreement',
      perpetualCheckWarning: null,
      message: 'Hai bên đồng ý Hòa cờ.',
    });
    setShowGameOverModal(true);
    soundEngine.playDraw();
  };

  const currentPgn = useMemo(() => {
    const resultStr = !effectiveStatus.over
      ? '*'
      : effectiveStatus.winner === 'r'
        ? '1-0'
        : effectiveStatus.winner === 'b'
          ? '0-1'
          : '1/2-1/2';
    const aiLabel = `AI (${DIFFICULTY_OPTIONS.find((d) => d.id === difficulty)?.label ?? 'Đại kiện tướng'})`;
    return exportPgn(history.slice(0, viewIndex), {
      redName: gameMode === 'pvp' ? 'Người chơi Đỏ' : playerSide === 'r' ? 'Bạn' : aiLabel,
      blackName: gameMode === 'pvp' ? 'Người chơi Đen' : playerSide === 'b' ? 'Bạn' : aiLabel,
      result: resultStr,
      opening: derivedState.opening?.name,
      startFen,
    });
  }, [
    history,
    viewIndex,
    effectiveStatus,
    difficulty,
    gameMode,
    playerSide,
    derivedState.opening?.name,
    startFen,
  ]);

  const resolvedRed = useMemo(
    () => resolvePieceColors(redColors.glyph, redColors.surface, theme.boardBgStart, autoContrast),
    [redColors.glyph, redColors.surface, theme.boardBgStart, autoContrast],
  );
  const resolvedBlack = useMemo(
    () =>
      resolvePieceColors(blackColors.glyph, blackColors.surface, theme.boardBgStart, autoContrast),
    [blackColors.glyph, blackColors.surface, theme.boardBgStart, autoContrast],
  );

  const activeDiffInfo = DIFFICULTY_OPTIONS.find((d) => d.id === difficulty)!;

  const topSide: Side = flipped ? 'r' : 'b';
  const bottomSide: Side = flipped ? 'b' : 'r';

  const getPlayerMeta = (side: Side) => {
    const isAi = gameMode === 'ai' && side !== playerSide;
    const lastSideRec = [...history.slice(0, viewIndex)]
      .reverse()
      .find((r) => r.side === side);
    const colors = side === 'r' ? resolvedRed : resolvedBlack;
    return {
      name: isAi
        ? `AI · ${activeDiffInfo.label}`
        : gameMode === 'pvp'
          ? side === 'r'
            ? 'Người chơi Đỏ'
            : 'Người chơi Đen'
          : 'Bạn',
      subtitle: isAi
        ? activeDiffInfo.elo
        : side === 'r'
          ? 'Quân Đỏ'
          : 'Quân Đen',
      isThinking: isAi && isAiThinking,
      remainingMs: side === 'r' ? redTimeMs : blackTimeMs,
      lastMoveThinkMs: lastSideRec?.timestampMs,
      captured: side === 'r' ? derivedState.capturedByRed : derivedState.capturedByBlack,
      advantage: side === 'r' ? derivedState.redAdvantage : derivedState.blackAdvantage,
      pieceGlyphColor: colors.glyph,
      pieceSurfaceColor: colors.surface,
    };
  };

  const topMeta = getPlayerMeta(topSide);
  const bottomMeta = getPlayerMeta(bottomSide);

  const coachHintNotation = useMemo(() => {
    if (!coachAnalysis?.bestMove) return null;
    return formatVietnameseNotation(derivedState.board, coachAnalysis.bestMove);
  }, [coachAnalysis, derivedState.board]);

  // --- Render Title Screen if active ---
  if (screen === 'title') {
    return (
      <TitleScreen
        theme={theme}
        themeId={themeId}
        pieceStyle={pieceStyle}
        redColors={redColors}
        blackColors={blackColors}
        autoContrast={autoContrast}
        gameMode={gameMode}
        playerSide={playerSide}
        difficulty={difficulty}
        onThemeChange={handleThemeChange}
        onGameModeChange={setGameMode}
        onPlayerSideChange={setPlayerSide}
        onDifficultyChange={setDifficulty}
        scores={scores}
        onResume={saved ? resume : undefined}
        onStartMatch={handleStartFromTitle}
      />
    );
  }

  return (
    <div
      className="arena-shell w-full"
      style={{
        backgroundColor: theme.appBg,
        color: theme.textPrimary,
      }}
    >
      <header className="match-bar">
        <strong className="font-display">Grandmaster <span>Xiangqi Studio</span></strong>
        <nav aria-label="Điều khiển ván cờ">
          <button aria-label="Xoay bàn" onClick={() => setFlipped(v => !v)}><RefreshCw/><span>Xoay</span></button>
          <button aria-label="Âm thanh" aria-pressed={!muted} onClick={() => setMuted(v => !v)}>
            {muted ? <VolumeX/> : <Volume2/>}<span>Loa</span>
          </button>
          <button className="pause" disabled={isGameOver}
            style={{background: isPaused ? theme.accent : theme.panelBg, color: isPaused ? theme.accentText : theme.accent, borderColor: theme.panelBorder}}
            onClick={() => setIsPaused(v => !v)}>
            {isPaused ? <Play/> : <Pause/>}{isPaused ? 'Tiếp tục' : 'Dừng'}
          </button>
          <button aria-label="Chơi lại" onClick={() => resetMatch(startFen, timeControl, activeEndgameId)}><RotateCcw/><span>Chơi lại</span></button>
          <button aria-label="Trang chủ" onClick={home}><Home/><span>Trang chủ</span></button>
        </nav>
      </header>
      <main className="arena" inert={isPaused} data-dock={dock ?? 'none'}
        style={{'--surface':theme.panelBg,'--edge':theme.panelBorder,'--accent':theme.accent,'--page':theme.appBg} as React.CSSProperties}>
        <div className="arena-grid">
          <nav className="dock-tabs" aria-label="Công cụ">
            {([['settings',SlidersHorizontal,'Thiết lập'],['coach',Sparkles,'Phân tích'],['history',History,'Biên bản']] as const).map(([id,Icon,label]) =>
              <button key={id} aria-pressed={dock === id} onClick={() => setDock(v => v === id ? null : id)}>
                <Icon/>{label}
              </button>)}
          </nav>
          {/* LEFT PANEL: 2-Tab Card (Trận đấu | Giao diện & Màu) */}
          <aside
            className="order-2 lg:order-1 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
            style={{
              backgroundColor: theme.panelBg,
              border: `1px solid ${theme.panelBorder}`,
            }}
            aria-label="Bảng điều khiển trận đấu và giao diện"
          >
            {/* Segmented Top Switcher */}
            <div
              className="grid grid-cols-2 gap-1 p-1.5"
              style={{
                backgroundColor: theme.panelElevatedBg,
                borderBottom: `1px solid ${theme.panelBorder}`,
              }}
              role="tablist"
              aria-label="Cài đặt trận đấu và màu sắc"
            >
              <button
                type="button"
                role="tab"
                aria-selected={leftTab === 'match'}
                onClick={() => setLeftTab('match')}
                className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer"
                style={{
                  backgroundColor: leftTab === 'match' ? theme.panelBg : 'transparent',
                  color: leftTab === 'match' ? theme.textPrimary : theme.textSecondary,
                  boxShadow: leftTab === 'match' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                Trận đấu
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={leftTab === 'style'}
                onClick={() => setLeftTab('style')}
                className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer"
                style={{
                  backgroundColor: leftTab === 'style' ? theme.panelBg : 'transparent',
                  color: leftTab === 'style' ? theme.textPrimary : theme.textSecondary,
                  boxShadow: leftTab === 'style' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                <Palette className="h-3.5 w-3.5 shrink-0" />
                Giao diện &amp; Màu
              </button>
            </div>

            <div className="p-4">
              {leftTab === 'match' ? (
                <div className="space-y-4 text-xs">
                  {/* Chế độ chơi */}
                  <div className="space-y-2">
                    <div className="font-semibold" style={{ color: theme.textPrimary }}>
                      Chế độ chơi
                    </div>
                    <div
                      className="grid grid-cols-2 gap-1 p-1 rounded-xl"
                      style={{
                        backgroundColor: theme.panelElevatedBg,
                        border: `1px solid ${theme.panelBorder}`,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setGameMode('ai');
                          resetMatch(startFen, timeControl, activeEndgameId);
                        }}
                        className="rounded-lg py-1.5 font-semibold whitespace-nowrap cursor-pointer transition-colors"
                        style={{
                          backgroundColor: gameMode === 'ai' ? theme.accent : 'transparent',
                          color: gameMode === 'ai' ? theme.accentText : theme.textSecondary,
                        }}
                      >
                        Đấu với AI
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setGameMode('pvp');
                          resetMatch(startFen, timeControl, activeEndgameId);
                        }}
                        className="rounded-lg py-1.5 font-semibold whitespace-nowrap cursor-pointer transition-colors"
                        style={{
                          backgroundColor: gameMode === 'pvp' ? theme.accent : 'transparent',
                          color: gameMode === 'pvp' ? theme.accentText : theme.textSecondary,
                        }}
                      >
                        2 Người chơi
                      </button>
                    </div>

                    {/* Ván mới & Xoay bàn row */}
                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <button
                        type="button"
                        data-start="true"
                        onClick={() => resetMatch(INITIAL_FEN, timeControl, null)}
                        className="flex items-center justify-center gap-1.5 rounded-xl py-2 font-semibold whitespace-nowrap cursor-pointer transition-opacity hover:opacity-90"
                        style={{
                          backgroundColor: theme.accent,
                          color: theme.accentText,
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Ván mới
                      </button>
                      <button
                        type="button"
                        onClick={() => setFlipped((f) => !f)}
                        className="flex items-center justify-center gap-1.5 rounded-xl py-2 font-semibold whitespace-nowrap cursor-pointer transition-colors"
                        style={{
                          backgroundColor: theme.panelElevatedBg,
                          color: theme.textPrimary,
                          border: `1px solid ${theme.panelBorder}`,
                        }}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Xoay bàn
                      </button>
                    </div>
                  </div>

                  {/* Đồng hồ thi đấu */}
                  <div
                    className="pt-3.5 space-y-2"
                    style={{ borderTop: `1px solid ${theme.panelBorder}` }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                        Đồng hồ thi đấu
                      </span>
                      <span className="text-[11px]" style={{ color: theme.textMuted }}>
                        {timeControl.category} {timeControl.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {TIME_CONTROL_PRESETS.map((preset) => {
                        const active = timeControl.id === preset.id && !showCustomTime;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleSelectTimeControl(preset)}
                            className="rounded-xl px-1.5 py-2 text-center transition-all cursor-pointer"
                            style={{
                              backgroundColor: active
                                ? theme.accentSoft
                                : theme.panelElevatedBg,
                              color: theme.textPrimary,
                              border: `1.5px solid ${active ? theme.accent : theme.panelBorder}`,
                            }}
                          >
                            <div className="font-mono-num font-bold leading-tight">
                              {preset.label}
                            </div>
                            <div
                              className="mt-0.5 text-[10px] truncate"
                              style={{ color: theme.textMuted }}
                            >
                              {preset.category}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowCustomTime((s) => !s)}
                      className="w-full rounded-xl py-1.5 text-[11px] font-medium cursor-pointer transition-colors"
                      style={{
                        backgroundColor:
                          showCustomTime || timeControl.id === 'custom'
                            ? theme.accentSoft
                            : 'transparent',
                        color: theme.textSecondary,
                        border: `1px solid ${theme.panelBorder}`,
                      }}
                    >
                      {showCustomTime
                        ? 'Đóng tùy chỉnh Fischer'
                        : 'Tùy chỉnh phút & giây cộng (Fischer)'}
                    </button>

                    {showCustomTime && (
                      <form
                        onSubmit={handleApplyCustomTime}
                        className="rounded-xl p-2.5 space-y-2"
                        style={{
                          backgroundColor: theme.panelElevatedBg,
                          border: `1px solid ${theme.panelBorder}`,
                        }}
                      >
                        <div className="grid grid-cols-2 gap-2">
                          <label className="space-y-1">
                            <span className="block text-[10.5px]" style={{ color: theme.textMuted }}>
                              Phút gốc
                            </span>
                            <input
                              type="number"
                              min={1}
                              max={180}
                              value={customMinutes}
                              onChange={(e) => setCustomMinutes(Number(e.target.value))}
                              className="w-full rounded-lg px-2 py-1 font-mono-num text-xs outline-none"
                              style={{
                                backgroundColor: theme.panelBg,
                                color: theme.textPrimary,
                                border: `1px solid ${theme.panelBorder}`,
                              }}
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="block text-[10.5px]" style={{ color: theme.textMuted }}>
                              Cộng (giây)
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={60}
                              value={customIncrement}
                              onChange={(e) => setCustomIncrement(Number(e.target.value))}
                              className="w-full rounded-lg px-2 py-1 font-mono-num text-xs outline-none"
                              style={{
                                backgroundColor: theme.panelBg,
                                color: theme.textPrimary,
                                border: `1px solid ${theme.panelBorder}`,
                              }}
                            />
                          </label>
                        </div>
                        <button
                          type="submit"
                          className="w-full rounded-lg py-1.5 font-semibold cursor-pointer"
                          style={{ backgroundColor: theme.accent, color: theme.accentText }}
                        >
                          Áp dụng đồng hồ
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Âm thanh Web Audio + Slider */}
                  <div
                    className="pt-3.5 space-y-2"
                    style={{ borderTop: `1px solid ${theme.panelBorder}` }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold" style={{ color: theme.textPrimary }}>
                        Âm thanh Web Audio
                      </span>
                      <div className="flex items-center gap-2">
                        {muted ? (
                          <VolumeX className="h-3.5 w-3.5" style={{ color: theme.textMuted }} />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" style={{ color: theme.textSecondary }} />
                        )}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={!muted}
                          aria-label="Bật hoặc tắt âm thanh Web Audio"
                          onClick={() => setMuted((m) => !m)}
                          className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer"
                          style={{
                            backgroundColor: !muted ? theme.accent : theme.panelBorder,
                          }}
                        >
                          <span
                            className="inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform"
                            style={{
                              transform: !muted ? 'translateX(18px)' : 'translateX(3px)',
                            }}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span style={{ color: theme.textMuted }}>Âm lượng</span>
                        <span className="font-mono-num" style={{ color: theme.textSecondary }}>
                          {Math.round(volume * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(volume * 100)}
                        aria-label="Chỉnh âm lượng âm thanh"
                        onChange={(e) => {
                          const v = Number(e.target.value) / 100;
                          setVolume(v);
                          if (muted && v > 0) setMuted(false);
                        }}
                        className="w-full h-1.5 rounded-full cursor-pointer"
                        style={{ accentColor: theme.accent }}
                      />
                    </div>
                  </div>

                  {/* Check Ray & Coordinate Checkboxes */}
                  <div
                    className="pt-3.5 space-y-2"
                    style={{ borderTop: `1px solid ${theme.panelBorder}` }}
                  >
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span style={{ color: theme.textSecondary }}>
                        Tia chiếu tướng (Check Ray)
                      </span>
                      <input
                        type="checkbox"
                        checked={showCheckRay}
                        onChange={(e) => setShowCheckRay(e.target.checked)}
                        className="h-4 w-4 cursor-pointer"
                        style={{ accentColor: theme.accent }}
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span style={{ color: theme.textSecondary }}>
                        Hiển thị tọa độ (1–9)
                      </span>
                      <input
                        type="checkbox"
                        checked={showCoordinates}
                        onChange={(e) => setShowCoordinates(e.target.checked)}
                        className="h-4 w-4 cursor-pointer"
                        style={{ accentColor: theme.accent }}
                      />
                    </label>
                  </div>

                  {/* Trình độ AI & Chọn phe */}
                  {gameMode === 'ai' && (
                    <div
                      className="pt-3.5 space-y-3"
                      style={{ borderTop: `1px solid ${theme.panelBorder}` }}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold" style={{ color: theme.textPrimary }}>
                            Trình độ Xiangqi AI
                          </span>
                          <span className="font-mono-num text-[11px]" style={{ color: theme.textMuted }}>
                            {activeDiffInfo.elo}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {DIFFICULTY_OPTIONS.map((opt) => {
                            const active = difficulty === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setDifficulty(opt.id)}
                                className="rounded-xl px-2.5 py-2 text-left transition-all cursor-pointer"
                                style={{
                                  backgroundColor: active
                                    ? theme.accentSoft
                                    : theme.panelElevatedBg,
                                  border: `1.5px solid ${active ? theme.accent : theme.panelBorder}`,
                                  color: theme.textPrimary,
                                }}
                              >
                                <div className="font-semibold leading-tight whitespace-nowrap">
                                  {opt.label}
                                </div>
                                <div
                                  className="mt-0.5 font-mono-num text-[10.5px]"
                                  style={{ color: theme.textMuted }}
                                >
                                  {opt.elo}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-semibold" style={{ color: theme.textPrimary }}>
                          Chọn phe của bạn
                        </div>
                        <div
                          className="grid grid-cols-2 gap-1 p-1 rounded-xl"
                          style={{
                            backgroundColor: theme.panelElevatedBg,
                            border: `1px solid ${theme.panelBorder}`,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setPlayerSide('r');
                              setFlipped(false);
                              resetMatch(INITIAL_FEN, timeControl, null);
                            }}
                            className="flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-semibold whitespace-nowrap cursor-pointer transition-colors"
                            style={{
                              backgroundColor: playerSide === 'r' ? theme.accent : 'transparent',
                              color: playerSide === 'r' ? theme.accentText : theme.textSecondary,
                            }}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{
                                backgroundColor: '#dc2626',
                                border: '1px solid rgba(255,255,255,0.6)',
                              }}
                              aria-hidden="true"
                            />
                            Quân Đỏ
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPlayerSide('b');
                              setFlipped(true);
                              resetMatch(INITIAL_FEN, timeControl, null);
                            }}
                            className="flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-semibold whitespace-nowrap cursor-pointer transition-colors"
                            style={{
                              backgroundColor: playerSide === 'b' ? theme.accent : 'transparent',
                              color: playerSide === 'b' ? theme.accentText : theme.textSecondary,
                            }}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{
                                backgroundColor: '#1f2937',
                                border: '1px solid rgba(255,255,255,0.45)',
                              }}
                              aria-hidden="true"
                            />
                            Quân Đen
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <PieceColorCustomizer
                  theme={theme}
                  themeId={themeId}
                  pieceStyle={pieceStyle}
                  redColors={redColors}
                  blackColors={blackColors}
                  autoContrast={autoContrast}
                  onThemeChange={handleThemeChange}
                  onPieceStyleChange={setPieceStyle}
                  onRedColorsChange={setRedColors}
                  onBlackColorsChange={setBlackColors}
                  onAutoContrastChange={setAutoContrast}
                  onResetColorsToTheme={() => {
                    setRedColors(theme.defaultRedPiece);
                    setBlackColors(theme.defaultBlackPiece);
                  }}
                />
              )}
            </div>
          </aside>

          {/* CENTER ARENA: Top Player Bar + EvalBar & Xiangqi Board + Bottom Player Bar */}
          <section className="order-1 lg:order-2 flex flex-col gap-2.5 min-w-0">
            <PlayerClockBar
              side={topSide}
              playerName={topMeta.name}
              subtitle={topMeta.subtitle}
              isActiveTurn={!isGameOver && derivedState.turn === topSide}
              isThinking={topMeta.isThinking}
              isUnlimited={timeControl.initialMinutes === 0}
              remainingMs={topMeta.remainingMs}
              incrementSeconds={timeControl.incrementSeconds}
              lastMoveThinkMs={topMeta.lastMoveThinkMs}
              capturedPieces={topMeta.captured}
              materialAdvantage={topMeta.advantage}
              pieceStyle={pieceStyle}
              theme={theme}
              pieceGlyphColor={topMeta.pieceGlyphColor}
              pieceSurfaceColor={topMeta.pieceSurfaceColor}
            />

            {/* Board & Flush Left Evaluation Bar */}
            <div className="flex items-stretch justify-center gap-2.5">
              <EvalBar
                analysis={coachAnalysis}
                flipped={flipped}
                isAnalyzing={isAnalyzing}
                winner={effectiveStatus.over ? effectiveStatus.winner : null}
                theme={theme}
              />

              <div className="flex-1 min-w-0">
                <XiangqiBoard
                  board={derivedState.board}
                  theme={theme}
                  pieceStyle={pieceStyle}
                  redColors={redColors}
                  blackColors={blackColors}
                  autoContrast={autoContrast}
                  flipped={flipped}
                  turn={derivedState.turn}
                  selectedSquare={selectedSquare}
                  legalMoves={legalMoves}
                  lastMove={derivedState.lastRecord?.move ?? null}
                  checkInfo={derivedState.checkInfo}
                  checkBannerKey={checkBannerKey}
                  coachBestMove={coachMode ? coachAnalysis?.bestMove ?? null : null}
                  showCoachArrow={coachMode && !isGameOver}
                  showCoordinates={showCoordinates}
                  showCheckRay={showCheckRay}
                  disabled={isGameOver || isPaused || isAiThinking}
                  onSquareClick={handleSquareClick}
                />
              </div>
            </div>

            <PlayerClockBar
              side={bottomSide}
              playerName={bottomMeta.name}
              subtitle={bottomMeta.subtitle}
              isActiveTurn={!isGameOver && derivedState.turn === bottomSide}
              isThinking={bottomMeta.isThinking}
              isUnlimited={timeControl.initialMinutes === 0}
              remainingMs={bottomMeta.remainingMs}
              incrementSeconds={timeControl.incrementSeconds}
              lastMoveThinkMs={bottomMeta.lastMoveThinkMs}
              capturedPieces={bottomMeta.captured}
              materialAdvantage={bottomMeta.advantage}
              pieceStyle={pieceStyle}
              theme={theme}
              pieceGlyphColor={bottomMeta.pieceGlyphColor}
              pieceSurfaceColor={bottomMeta.pieceSurfaceColor}
              rightExtra={
                !isGameOver ? (
                  <div className="match-actions flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleOfferDraw}
                      title="Cầu hòa"
                      aria-label="Cầu hòa"
                      className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors"
                      style={{
                        backgroundColor: theme.panelElevatedBg,
                        color: theme.textSecondary,
                        border: `1px solid ${theme.panelBorder}`,
                      }}
                    >
                      <Handshake className="h-3 w-3" />
                      Hòa
                    </button>
                    <button
                      type="button"
                      onClick={handleResign}
                      title="Nhận thua"
                      aria-label="Nhận thua"
                      className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors"
                      style={{
                        backgroundColor: theme.panelElevatedBg,
                        color: theme.textSecondary,
                        border: `1px solid ${theme.panelBorder}`,
                      }}
                    >
                      <Flag className="h-3 w-3" />
                      Thua
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowGameOverModal(true)}
                    className="rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    Kết quả
                  </button>
                )
              }
            />
          </section>

          {/* RIGHT COLUMN: 3 Distinct Stacked Cards matching reference screenshots */}
          <aside
            className="order-3 flex flex-col gap-3.5"
            aria-label="Phân tích, khai cuộc, tàn cuộc và biên bản"
          >
            {/* Card 2: Gợi ý Đại Kiện Tướng (Coach Mode) */}
            <CoachAdviceCard
              theme={theme}
              coachMode={coachMode}
              isAnalyzing={isAnalyzing}
              analysis={coachAnalysis}
              bestMoveNotation={coachHintNotation}
              turn={derivedState.turn}
              winner={effectiveStatus.over ? effectiveStatus.winner : null}
              motifs={derivedState.motifs}
              disabled={isGameOver || isAiTurn}
              onToggleCoach={setCoachMode}
              onRefreshAnalysis={handleRefreshAnalysis}
            />

            {/* Card 1: Trực tiếp / Khai cuộc / Tàn cuộc */}
            <KnowledgeExplorerCard
              theme={theme}
              activeTab={knowledgeTab}
              onTabChange={setKnowledgeTab}
              phaseLabel={derivedState.phaseLabel}
              phaseTag={derivedState.phaseTag}
              opening={derivedState.opening}
              motifs={derivedState.motifs}
              perpetualWarning={effectiveStatus.perpetualCheckWarning}
              activeEndgameId={activeEndgameId}
              onLoadOpening={handleLoadOpening}
              onSelectEndgame={handleSelectEndgame}
            />

            {/* Card 3: Biên bản (N) + Đi lại + FEN/PGN + 4-Button Navigation */}
            <MoveHistoryPanel
              history={history}
              viewIndex={viewIndex}
              theme={theme}
              onJumpTo={handleJumpTo}
              onUndoFullTurn={handleUndoFullTurn}
              onOpenFenPgn={() => setShowFenPgnModal(true)}
            />
          </aside>
        </div>
      </main>

      {/* Modals */}
      {showGameOverModal && isGameOver && (
        <GameOverModal
          status={effectiveStatus}
          totalMoves={history.length}
          openingName={derivedState.opening?.name}
          theme={theme}
          onPlayAgain={() => resetMatch(INITIAL_FEN, timeControl, null)}
          onReviewBoard={() => setShowGameOverModal(false)}
        />
      )}

      {showFenPgnModal && (
        <FenPgnModal
          currentFen={derivedState.fen}
          currentPgn={currentPgn}
          theme={theme}
          onImportFen={handleImportFen}
          onImportPgn={handleImportPgn}
          onClose={() => setShowFenPgnModal(false)}
        />
      )}
    </div>
  );
}
