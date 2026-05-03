'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/supabase';
import { LeaderboardEntry } from '@/types';

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const { data } = await supabase
        .from('leaderboard')
        .select('*')
        .limit(20);
      if (data) setEntries(data as LeaderboardEntry[]);
      setLoading(false);
    };
    fetchLeaderboard();
  }, []);

  const winRate = (e: LeaderboardEntry) =>
    e.total_games > 0 ? Math.round((e.wins / e.total_games) * 100) : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🏆</span>
        <h3 className="font-semibold text-gray-800 dark:text-white">Leaderboard</h3>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">
          No games yet. Be the first to play!
        </p>
      ) : (
        <div className="space-y-1">
          {entries.map((entry, i) => (
            <div key={entry.username}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <span className="w-6 text-center text-sm font-bold text-gray-400">
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                  {entry.username}
                </p>
                <p className="text-xs text-gray-400">
                  {entry.wins}W · {entry.losses}L · {entry.draws}D
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                  {winRate(entry)}%
                </p>
                <p className="text-xs text-gray-400">{entry.total_games} games</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
