import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          avatar_url?: string | null;
        };
        Update: {
          username?: string;
          avatar_url?: string | null;
        };
      };
      games: {
        Row: {
          id: string;
          player_id: string;
          result: 'win' | 'loss' | 'draw';
          player_color: 'w' | 'b';
          difficulty: number;
          moves: number;
          duration: number;
          pgn: string;
          created_at: string;
        };
        Insert: {
          player_id: string;
          result: 'win' | 'loss' | 'draw';
          player_color: 'w' | 'b';
          difficulty: number;
          moves: number;
          duration: number;
          pgn: string;
        };
      };
    };
    Views: {
      leaderboard: {
        Row: {
          username: string;
          wins: number;
          losses: number;
          draws: number;
          total_games: number;
        };
      };
    };
  };
};
