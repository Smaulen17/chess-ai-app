'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Chess, Square, Move } from 'chess.js';
import { BOARD_THEMES, BoardTheme, PlayerColor } from '@/types';

interface ChessBoardProps {
  difficulty: number;
  playerColor: PlayerColor;
  boardTheme: BoardTheme;
  analysisMode: boolean;
  timeMinutes: number;
  timeIncrement: number;
  onGameOver: (result: 'win' | 'loss' | 'draw', pgn: string, moves: number) => void;
  onMove: (fen: string, lastMove: { from: string; to: string } | null) => void;
  isStockfishReady: boolean;
  getBestMove: (fen: string, depth: number) => Promise<string | null>;
  evaluation: number;
}

const PIECE_UNICODE: Record<string, string> = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export default function ChessBoard({
  difficulty,
  playerColor,
  boardTheme,
  analysisMode,
  timeMinutes,
  timeIncrement,
  onGameOver,
  onMove,
  isStockfishReady,
  getBestMove,
  evaluation,
}: ChessBoardProps) {
  const [chess] = useState(() => new Chess());
  const [board, setBoard] = useState(chess.board());
  const [selected, setSelected] = useState<Square | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<Square[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [flipped, setFlipped] = useState(playerColor === 'b');
  const [whiteTime, setWhiteTime] = useState(timeMinutes * 60);
  const [blackTime, setBlackTime] = useState(timeMinutes * 60);
  const [promotionPending, setPromotionPending] = useState<{ from: Square; to: Square } | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const theme = BOARD_THEMES[boardTheme];

  useEffect(() => {
    setFlipped(playerColor === 'b');
  }, [playerColor]);

  // Timer
  useEffect(() => {
    if (gameOver || isAiThinking) return;
    timerRef.current = setInterval(() => {
      if (chess.turn() === 'w') {
        setWhiteTime(t => {
          if (t <= 0) { handleTimeOut('w'); return 0; }
          return t - 1;
        });
      } else {
        setBlackTime(t => {
          if (t <= 0) { handleTimeOut('b'); return 0; }
          return t - 1;
        });
      }
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [chess.turn(), gameOver, isAiThinking]);

  const handleTimeOut = (color: 'w' | 'b') => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameOver(true);
    const result = color === playerColor ? 'loss' : 'win';
    onGameOver(result, chess.pgn(), chess.history().length);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const checkGameOver = useCallback(() => {
    if (chess.isGameOver()) {
      if (timerRef.current) clearInterval(timerRef.current);
      setGameOver(true);
      let result: 'win' | 'loss' | 'draw';
      if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition() || chess.isInsufficientMaterial()) {
        result = 'draw';
      } else if (chess.isCheckmate()) {
        const loser = chess.turn();
        result = loser === playerColor ? 'loss' : 'win';
      } else {
        result = 'draw';
      }
      onGameOver(result, chess.pgn(), chess.history().length);
    }
  }, [chess, playerColor, onGameOver]);

  const makeAiMove = useCallback(async () => {
    if (gameOver || analysisMode) return;
    setIsAiThinking(true);
    try {
      let moveUci: string | null = null;
      if (isStockfishReady) {
        moveUci = await getBestMove(chess.fen(), difficulty);
      }

      if (moveUci) {
        const from = moveUci.slice(0, 2) as Square;
        const to = moveUci.slice(2, 4) as Square;
        const promotion = moveUci.length > 4 ? moveUci[4] : undefined;
        chess.move({ from, to, promotion });
      } else {
        // Fallback: random legal move
        const moves = chess.moves({ verbose: true });
        if (moves.length > 0) {
          const m = moves[Math.floor(Math.random() * moves.length)] as Move;
          chess.move(m);
          const mv = m as unknown as { from: Square; to: Square };
          setLastMove({ from: mv.from, to: mv.to });
        }
      }

      if (moveUci) {
        setLastMove({ from: moveUci.slice(0, 2) as Square, to: moveUci.slice(2, 4) as Square });
      }

      // Add increment after move
      if (timeIncrement > 0) {
        if (chess.turn() === 'w') setBlackTime(t => t + timeIncrement);
        else setWhiteTime(t => t + timeIncrement);
      }

      setBoard(chess.board());
      onMove(chess.fen(), moveUci ? { from: moveUci.slice(0, 2), to: moveUci.slice(2, 4) } : null);
      checkGameOver();
    } finally {
      setIsAiThinking(false);
    }
  }, [chess, difficulty, gameOver, analysisMode, isStockfishReady, getBestMove, checkGameOver, onMove, timeIncrement]);

  const handleSquareClick = useCallback((square: Square) => {
    if (gameOver) return;
    const isPlayerTurn = analysisMode || chess.turn() === playerColor;
    if (!isPlayerTurn || isAiThinking) return;

    if (selected) {
      if (possibleMoves.includes(square)) {
        // Check promotion
        const piece = chess.get(selected);
        const toRank = square[1];
        if (piece?.type === 'p' && (toRank === '8' || toRank === '1')) {
          setPromotionPending({ from: selected, to: square });
          return;
        }
        try {
          chess.move({ from: selected, to: square });
          setLastMove({ from: selected, to: square });
          if (timeIncrement > 0) {
            if (chess.turn() === 'b') setWhiteTime(t => t + timeIncrement);
            else setBlackTime(t => t + timeIncrement);
          }
          setBoard(chess.board());
          setSelected(null);
          setPossibleMoves([]);
          onMove(chess.fen(), { from: selected, to: square });
          checkGameOver();
          if (!chess.isGameOver() && !analysisMode) {
            setTimeout(makeAiMove, 300);
          }
        } catch {
          setSelected(null);
          setPossibleMoves([]);
        }
        return;
      }
      setSelected(null);
      setPossibleMoves([]);
    }

    const piece = chess.get(square);
    if (piece && (analysisMode || piece.color === playerColor)) {
      setSelected(square);
      const moves = chess.moves({ square, verbose: true }) as Move[];
      setPossibleMoves(moves.map(m => (m as unknown as { to: Square }).to));
    }
  }, [selected, possibleMoves, chess, gameOver, playerColor, analysisMode, isAiThinking, makeAiMove, onMove, checkGameOver, timeIncrement]);

  const handlePromotion = (piece: string) => {
    if (!promotionPending) return;
    try {
      chess.move({ from: promotionPending.from, to: promotionPending.to, promotion: piece });
      setLastMove(promotionPending);
      setBoard(chess.board());
      onMove(chess.fen(), { from: promotionPending.from, to: promotionPending.to });
      checkGameOver();
      if (!chess.isGameOver() && !analysisMode) {
        setTimeout(makeAiMove, 300);
      }
    } catch { /* ignore */ }
    setPromotionPending(null);
    setSelected(null);
    setPossibleMoves([]);
  };

  const resetBoard = () => {
    chess.reset();
    setBoard(chess.board());
    setSelected(null);
    setPossibleMoves([]);
    setLastMove(null);
    setGameOver(false);
    setIsAiThinking(false);
    setWhiteTime(timeMinutes * 60);
    setBlackTime(timeMinutes * 60);
    setPromotionPending(null);
    onMove(chess.fen(), null);
    if (playerColor === 'b' && !analysisMode) {
      setTimeout(makeAiMove, 500);
    }
  };

  useEffect(() => {
    if (playerColor === 'b' && chess.history().length === 0 && !analysisMode) {
      setTimeout(makeAiMove, 500);
    }
  }, [playerColor]);

  const evalPercent = Math.max(5, Math.min(95, 50 + evaluation * 5));

  const renderBoard = () => {
    const ranks = flipped ? [...RANKS].reverse() : RANKS;
    const files = flipped ? [...FILES].reverse() : FILES;

    return ranks.map((rank, ri) =>
      files.map((file, fi) => {
        const square = `${file}${rank}` as Square;
        const { r, c } = { r: RANKS.indexOf(rank), c: FILES.indexOf(file) };
        const isLight = (r + c) % 2 === 0;
        const piece = chess.get(square);
        const isSelected = selected === square;
        const isPossible = possibleMoves.includes(square);
        const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square);
        const isCheck = chess.isCheck() && piece?.type === 'k' && piece.color === chess.turn();

        let bg = isLight ? theme.light : theme.dark;
        if (isSelected) bg = '#f6f669aa';
        else if (isLastMove) bg = isLight ? '#cdd16f' : '#aaa23a';

        return (
          <div
            key={square}
            onClick={() => handleSquareClick(square)}
            style={{ background: bg }}
            className={`
              relative flex items-center justify-center cursor-pointer
              ${isCheck ? 'ring-2 ring-red-500 ring-inset' : ''}
              hover:brightness-110 transition-all
            `}
          >
            {isPossible && (
              piece
                ? <div className="absolute inset-0 ring-4 ring-inset ring-black/30 rounded-sm" />
                : <div className="absolute w-1/3 h-1/3 rounded-full bg-black/25" />
            )}
            {piece && (
              <span
                className="select-none text-[min(6vw,40px)] leading-none"
                style={{
                  zIndex: 1,
                  color: piece.color === 'w' ? '#ffffff' : '#1a1a1a',
                  WebkitTextStroke: piece.color === 'w' ? '1.5px #333' : '1px #000',
                  filter: piece.color === 'w'
                    ? 'drop-shadow(0 1px 3px rgba(0,0,0,0.9))'
                    : 'drop-shadow(0 1px 1px rgba(0,0,0,0.4))',
                }}
              >
                {PIECE_UNICODE[`${piece.color}${piece.type.toUpperCase()}`]}
              </span>
            )}
            {fi === 0 && (
              <span className="absolute top-0.5 left-0.5 text-[9px] font-bold opacity-60"
                style={{ color: isLight ? theme.dark : theme.light }}>
                {rank}
              </span>
            )}
            {ri === 7 && (
              <span className="absolute bottom-0.5 right-1 text-[9px] font-bold opacity-60"
                style={{ color: isLight ? theme.dark : theme.light }}>
                {file}
              </span>
            )}
          </div>
        );
      })
    );
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Top player (opponent) */}
      <div className="flex items-center justify-between w-full max-w-[min(80vw,480px)] px-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-white text-xs font-bold">
            {playerColor === 'w' ? '♛' : '♕'}
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {isAiThinking ? 'AI thinking...' : 'Stockfish AI'}
          </span>
          {isAiThinking && <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />}
        </div>
        <div className={`font-mono text-sm px-3 py-1 rounded-lg font-bold
          ${chess.turn() !== playerColor && !gameOver ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
          {playerColor === 'w' ? formatTime(blackTime) : formatTime(whiteTime)}
        </div>
      </div>

      {/* Eval bar */}
      <div className="w-full max-w-[min(80vw,480px)] h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-white transition-all duration-500"
          style={{ width: `${evalPercent}%` }}
        />
      </div>

      {/* Board */}
      <div
        className="grid grid-cols-8 rounded-sm overflow-hidden shadow-xl"
        style={{ width: 'min(80vw, 480px)', height: 'min(80vw, 480px)' }}
      >
        {renderBoard()}
      </div>

      {/* Bottom player (you) */}
      <div className="flex items-center justify-between w-full max-w-[min(80vw,480px)] px-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
            {playerColor === 'w' ? '♔' : '♚'}
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">You</span>
        </div>
        <div className={`font-mono text-sm px-3 py-1 rounded-lg font-bold
          ${chess.turn() === playerColor && !gameOver ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
          {playerColor === 'w' ? formatTime(whiteTime) : formatTime(blackTime)}
        </div>
      </div>

      {/* Promotion modal */}
      {promotionPending && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-2xl">
            <p className="text-center font-semibold mb-4 text-gray-800 dark:text-white">Promote pawn</p>
            <div className="flex gap-3">
              {['q', 'r', 'b', 'n'].map(p => (
                <button key={p} onClick={() => handlePromotion(p)}
                  className="text-4xl w-16 h-16 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors">
                  {PIECE_UNICODE[`${playerColor}${p.toUpperCase()}`]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-2 mt-1">
        <button onClick={resetBoard}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
          New Game
        </button>
        <button onClick={() => setFlipped(f => !f)}
          className="px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium">
          Flip Board
        </button>
      </div>
    </div>
  );
}
