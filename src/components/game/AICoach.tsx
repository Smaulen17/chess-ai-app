'use client';

import { useState, useEffect } from 'react';

interface AICoachProps {
  fen: string;
  lastMove: { from: string; to: string } | null;
  isThinking: boolean;
  gameOver: boolean;
  result?: 'win' | 'loss' | 'draw';
}

const OPENING_TIPS: Record<string, string> = {
  default: "Control the center with pawns and develop your knights and bishops early.",
  e4: "You played 1.e4 — the most popular opening move! Develop your pieces and castle early.",
  d4: "1.d4 — solid queen's pawn opening. Control the center and develop your pieces.",
  e5: "The Open Game! Both sides have equal chances. Develop quickly and castle.",
  c5: "The Sicilian Defense — one of the most combative responses to 1.e4.",
  e6: "The French Defense — solid but passive. Fight for space with ...d5.",
  c6: "The Caro-Kann — solid and reliable. Aims for a solid pawn structure.",
};

const GENERIC_TIPS = [
  "Control the center with your pawns and pieces.",
  "Develop your knights before your bishops.",
  "Castle early to keep your king safe.",
  "Connect your rooks by castling and clearing the back rank.",
  "Don't move the same piece twice in the opening unless necessary.",
  "Every move should have a purpose — attack, defend, or improve position.",
  "Look for forks, pins, and skewers before making your move.",
  "Passed pawns in the endgame are very powerful — push them!",
  "Rooks belong on open files and the 7th rank.",
  "Trade pieces when you're ahead; keep pieces when you're behind.",
];

export default function AICoach({ fen, lastMove, isThinking, gameOver, result }: AICoachProps) {
  const [advice, setAdvice] = useState("Welcome! Make your first move and I'll coach you.");
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    if (gameOver) {
      if (result === 'win') setAdvice("Congratulations! You won! 🎉 Review your game to understand what worked.");
      else if (result === 'loss') setAdvice("Good game! Study the position where things went wrong. Every loss is a learning opportunity.");
      else setAdvice("A draw — well played! A solid result against the AI.");
      return;
    }

    if (!lastMove) {
      setAdvice("The board is set! Open with 1.e4 or 1.d4 to control the center.");
      return;
    }

    if (isThinking) {
      setAdvice("The AI is calculating... watch where it moves!");
      return;
    }

    // Rotate through generic tips
    setAdvice(GENERIC_TIPS[tipIndex % GENERIC_TIPS.length]);
    setTipIndex(i => i + 1);
  }, [lastMove, isThinking, gameOver, result]);

  // Move count from FEN
  const moveNum = fen ? parseInt(fen.split(' ')[5] || '1') : 1;
  const turn = fen ? fen.split(' ')[1] : 'w';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 h-full">
      <div className="flex items-center gap-2 mb-3">
        <div className="text-xl">🦉</div>
        <h3 className="font-semibold text-gray-800 dark:text-white text-sm">AI Coach</h3>
        {isThinking && (
          <div className="ml-auto flex gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3">{advice}</p>

      <div className="border-t border-gray-100 dark:border-gray-700 pt-3 mt-auto">
        <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500">
          <span>Move {moveNum}</span>
          <span>{turn === 'w' ? '⬜ White' : '⬛ Black'} to move</span>
        </div>
      </div>
    </div>
  );
}
