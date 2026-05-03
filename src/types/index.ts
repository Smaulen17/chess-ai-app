export type PieceColor = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface ChessPiece {
  type: PieceType;
  color: PieceColor;
}

export interface Square {
  piece: ChessPiece | null;
  file: string;
  rank: number;
}

export type GameResult = 'win' | 'loss' | 'draw';
export type PlayerColor = 'w' | 'b';
export type BoardTheme = 'classic' | 'ocean' | 'forest' | 'sunset' | 'midnight';

export interface GameState {
  fen: string;
  turn: PieceColor;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  isGameOver: boolean;
  winner: PieceColor | null;
  moveCount: number;
  pgn: string;
}

export interface Move {
  from: string;
  to: string;
  promotion?: string;
  san?: string;
  captured?: string;
}

export interface GameRecord {
  id?: string;
  player_id: string;
  result: GameResult;
  player_color: PlayerColor;
  difficulty: number;
  moves: number;
  duration: number;
  pgn: string;
  created_at?: string;
}

export interface Profile {
  id: string;
  username: string;
  avatar_url?: string;
  created_at: string;
}

export interface LeaderboardEntry {
  username: string;
  wins: number;
  losses: number;
  draws: number;
  total_games: number;
}

export interface StockfishMessage {
  type: 'bestmove' | 'info' | 'ready';
  move?: string;
  score?: number;
  depth?: number;
}

export interface TimeControl {
  label: string;
  minutes: number;
  increment: number;
}

export const TIME_CONTROLS: TimeControl[] = [
  { label: '1+0', minutes: 1, increment: 0 },
  { label: '3+0', minutes: 3, increment: 0 },
  { label: '5+0', minutes: 5, increment: 0 },
  { label: '10+0', minutes: 10, increment: 0 },
  { label: '15+10', minutes: 15, increment: 10 },
  { label: '30+0', minutes: 30, increment: 0 },
];

export const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Beginner (~600)',
  2: 'Easy (~900)',
  3: 'Medium (~1200)',
  4: 'Hard (~1600)',
  5: 'Expert (~2000)',
};

export const BOARD_THEMES: Record<BoardTheme, { light: string; dark: string; name: string }> = {
  classic: { light: '#f0d9b5', dark: '#b58863', name: 'Classic' },
  ocean: { light: '#d6e8f0', dark: '#4a90a4', name: 'Ocean' },
  forest: { light: '#e8f0d6', dark: '#5a8a4a', name: 'Forest' },
  sunset: { light: '#f0e0d0', dark: '#c47a4a', name: 'Sunset' },
  midnight: { light: '#d0d4e0', dark: '#4a4e7a', name: 'Midnight' },
};
