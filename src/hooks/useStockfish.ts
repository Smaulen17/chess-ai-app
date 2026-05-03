'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

interface StockfishHook {
  getBestMove: (fen: string, depth: number) => Promise<string | null>;
  evaluation: number;
  isReady: boolean;
}

const DIFFICULTY_TO_DEPTH: Record<number, number> = {
  1: 1,
  2: 3,
  3: 5,
  4: 8,
  5: 12,
};

const DIFFICULTY_TO_SKILL: Record<number, number> = {
  1: 0,
  2: 5,
  3: 10,
  4: 15,
  5: 20,
};

export function useStockfish(difficulty: number): StockfishHook {
  const workerRef = useRef<Worker | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [evaluation, setEvaluation] = useState(0);
  const resolverRef = useRef<((move: string | null) => void) | null>(null);

  useEffect(() => {
    try {
      const worker = new Worker('/stockfish/stockfish.js');
      workerRef.current = worker;

      worker.onmessage = (e: MessageEvent) => {
        const msg: string = e.data;

        if (msg === 'uciok') {
          worker.postMessage('isready');
        }
        if (msg === 'readyok') {
          setIsReady(true);
          worker.postMessage(`setoption name Skill Level value ${DIFFICULTY_TO_SKILL[difficulty]}`);
        }
        if (msg.startsWith('info') && msg.includes('score cp')) {
          const match = msg.match(/score cp (-?\d+)/);
          if (match) {
            const cp = parseInt(match[1]);
            setEvaluation(Math.max(-10, Math.min(10, cp / 100)));
          }
        }
        if (msg.startsWith('bestmove')) {
          const parts = msg.split(' ');
          const move = parts[1] !== '(none)' ? parts[1] : null;
          if (resolverRef.current) {
            resolverRef.current(move);
            resolverRef.current = null;
          }
        }
      };

      worker.onerror = () => {
        setIsReady(false);
      };

      worker.postMessage('uci');
    } catch {
      setIsReady(false);
    }

    return () => {
      workerRef.current?.terminate();
    };
  }, [difficulty]);

  useEffect(() => {
    if (isReady && workerRef.current) {
      workerRef.current.postMessage(`setoption name Skill Level value ${DIFFICULTY_TO_SKILL[difficulty]}`);
    }
  }, [difficulty, isReady]);

  const getBestMove = useCallback((fen: string, depth: number): Promise<string | null> => {
    return new Promise((resolve) => {
      if (!workerRef.current || !isReady) {
        resolve(null);
        return;
      }
      resolverRef.current = resolve;
      const searchDepth = DIFFICULTY_TO_DEPTH[depth] || 3;
      workerRef.current.postMessage(`position fen ${fen}`);
      workerRef.current.postMessage(`go depth ${searchDepth}`);
    });
  }, [isReady]);

  return { getBestMove, evaluation, isReady };
}
