'use client';

import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from '@/components/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { useStockfish } from '@/hooks/useStockfish';
import { useGameStore } from '@/store/gameStore';
import AICoach from '@/components/game/AICoach';
import SettingsPanel from '@/components/game/SettingsPanel';
import Leaderboard from '@/components/Leaderboard';
import AuthModal from '@/components/AuthModal';

const ChessBoard = dynamic(() => import('@/components/game/ChessBoard'), { ssr: false });

export default function Home() {
  const { theme, toggle } = useTheme();
  const { user, profile, loading, signInWithGoogle, signInWithGithub, signOut } = useAuth();
  const {
    difficulty, playerColor, boardTheme, analysisMode, timeMinutes, timeIncrement,
    setDifficulty, setPlayerColor, setBoardTheme, setAnalysisMode, setTimeControl,
    startGame, saveGame,
  } = useGameStore();

  const { getBestMove, evaluation, isReady } = useStockfish(difficulty);
  const [showAuth, setShowAuth] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [currentFen, setCurrentFen] = useState('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'loss' | 'draw' | undefined>();
  const [gameKey, setGameKey] = useState(0);

  const handleMove = useCallback((fen: string, move: { from: string; to: string } | null) => {
    setCurrentFen(fen);
    setLastMove(move);
  }, []);

  const handleGameOver = useCallback(async (result: 'win' | 'loss' | 'draw', pgn: string, moves: number) => {
    setGameOver(true);
    setGameResult(result);
    if (user) {
      await saveGame({ userId: user.id, result, moves, pgn });
    }
  }, [user, saveGame]);

  const startNewGame = () => {
    setGameOver(false);
    setGameResult(undefined);
    setLastMove(null);
    setCurrentFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    setGameKey(k => k + 1);
    startGame();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">♞</span>
            <span className="font-bold text-gray-800 dark:text-white text-lg">Chess AI</span>
            {!isReady && (
              <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full">
                Loading engine...
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowLeaderboard(l => !l)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              🏆 Leaderboard
            </button>
            <button
              onClick={toggle}
              className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            {loading ? null : user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
                  {profile?.username || user.email?.split('@')[0]}
                </span>
                <button
                  onClick={signOut}
                  className="text-sm px-3 py-1.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="text-sm px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main layout */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-6">

          {/* Left panel — Settings */}
          <div className="space-y-4">
            <SettingsPanel
              difficulty={difficulty}
              playerColor={playerColor}
              boardTheme={boardTheme}
              analysisMode={analysisMode}
              timeMinutes={timeMinutes}
              timeIncrement={timeIncrement}
              onDifficultyChange={setDifficulty}
              onColorChange={setPlayerColor}
              onThemeChange={setBoardTheme}
              onAnalysisModeChange={setAnalysisMode}
              onTimeControlChange={setTimeControl}
            />
            <button
              onClick={startNewGame}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors shadow-sm"
            >
              New Game
            </button>
          </div>

          {/* Center — Board */}
          <div className="flex flex-col items-center">
            {gameOver && gameResult && (
              <div className={`w-full max-w-[min(80vw,480px)] mb-4 px-4 py-3 rounded-xl text-center font-semibold
                ${gameResult === 'win' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                  gameResult === 'loss' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' :
                  'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                {gameResult === 'win' ? '🎉 You won!' : gameResult === 'loss' ? '😞 You lost' : '🤝 Draw!'}
                {!user && (
                  <span className="block text-xs font-normal opacity-70 mt-1">
                    <button onClick={() => setShowAuth(true)} className="underline">Sign in</button> to save your result
                  </span>
                )}
              </div>
            )}
            <ChessBoard
              key={gameKey}
              difficulty={difficulty}
              playerColor={playerColor}
              boardTheme={boardTheme}
              analysisMode={analysisMode}
              timeMinutes={timeMinutes}
              timeIncrement={timeIncrement}
              onGameOver={handleGameOver}
              onMove={handleMove}
              isStockfishReady={isReady}
              getBestMove={getBestMove}
              evaluation={evaluation}
            />
          </div>

          {/* Right panel — Coach + Leaderboard */}
          <div className="space-y-4">
            <AICoach
              fen={currentFen}
              lastMove={lastMove}
              isThinking={isAiThinking}
              gameOver={gameOver}
              result={gameResult}
            />
            <div className="sm:hidden">
              <button
                onClick={() => setShowLeaderboard(l => !l)}
                className="w-full py-2 text-sm text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                {showLeaderboard ? 'Hide' : 'Show'} Leaderboard 🏆
              </button>
            </div>
            {(showLeaderboard || true) && <Leaderboard />}
          </div>
        </div>
      </main>

      {/* Auth modal */}
      {showAuth && (
        <AuthModal
          onSignInGoogle={signInWithGoogle}
          onSignInGithub={signInWithGithub}
          onClose={() => setShowAuth(false)}
        />
      )}
    </div>
  );
}
