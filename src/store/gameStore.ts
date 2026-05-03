import { create } from 'zustand';
import { supabase } from '@/lib/supabase/supabase';
import { BoardTheme, GameResult, PlayerColor } from '@/types';

interface GameStore {
  // Game settings
  difficulty: number;
  playerColor: PlayerColor;
  boardTheme: BoardTheme;
  analysisMode: boolean;
  timeMinutes: number;
  timeIncrement: number;

  // Game state
  isGameStarted: boolean;
  gameStartTime: number | null;

  // Actions
  setDifficulty: (d: number) => void;
  setPlayerColor: (c: PlayerColor) => void;
  setBoardTheme: (t: BoardTheme) => void;
  setAnalysisMode: (a: boolean) => void;
  setTimeControl: (minutes: number, increment: number) => void;
  startGame: () => void;
  resetGame: () => void;
  saveGame: (params: {
    userId: string;
    result: GameResult;
    moves: number;
    pgn: string;
  }) => Promise<void>;
}

export const useGameStore = create<GameStore>((set, get) => ({
  difficulty: 2,
  playerColor: 'w',
  boardTheme: 'classic',
  analysisMode: false,
  timeMinutes: 10,
  timeIncrement: 0,
  isGameStarted: false,
  gameStartTime: null,

  setDifficulty: (d) => set({ difficulty: d }),
  setPlayerColor: (c) => set({ playerColor: c }),
  setBoardTheme: (t) => set({ boardTheme: t }),
  setAnalysisMode: (a) => set({ analysisMode: a }),
  setTimeControl: (minutes, increment) => set({ timeMinutes: minutes, timeIncrement: increment }),

  startGame: () => set({ isGameStarted: true, gameStartTime: Date.now() }),
  resetGame: () => set({ isGameStarted: false, gameStartTime: null }),

  saveGame: async ({ userId, result, moves, pgn }) => {
    const { gameStartTime, difficulty, playerColor } = get();
    const duration = gameStartTime ? Math.floor((Date.now() - gameStartTime) / 1000) : 0;

    await supabase.from('games').insert({
      player_id: userId,
      result,
      player_color: playerColor,
      difficulty,
      moves,
      duration,
      pgn,
    });
  },
}));
