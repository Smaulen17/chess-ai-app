'use client';

import { BOARD_THEMES, BoardTheme, DIFFICULTY_LABELS, PlayerColor, TIME_CONTROLS } from '@/types';

interface SettingsPanelProps {
  difficulty: number;
  playerColor: PlayerColor;
  boardTheme: BoardTheme;
  analysisMode: boolean;
  timeMinutes: number;
  timeIncrement: number;
  onDifficultyChange: (d: number) => void;
  onColorChange: (c: PlayerColor) => void;
  onThemeChange: (t: BoardTheme) => void;
  onAnalysisModeChange: (a: boolean) => void;
  onTimeControlChange: (minutes: number, increment: number) => void;
}

export default function SettingsPanel({
  difficulty,
  playerColor,
  boardTheme,
  analysisMode,
  timeMinutes,
  timeIncrement,
  onDifficultyChange,
  onColorChange,
  onThemeChange,
  onAnalysisModeChange,
  onTimeControlChange,
}: SettingsPanelProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 space-y-5">
      <h3 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-2">
        ⚙️ Settings
      </h3>

      {/* Difficulty */}
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Difficulty</p>
        <div className="space-y-1">
          {[1, 2, 3, 4, 5].map(d => (
            <button
              key={d}
              onClick={() => onDifficultyChange(d)}
              className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors
                ${difficulty === d
                  ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-medium'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
            >
              <span className="font-mono mr-2">{d}</span>
              {DIFFICULTY_LABELS[d]}
            </button>
          ))}
        </div>
      </div>

      {/* Play as */}
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Play as</p>
        <div className="flex gap-2">
          {(['w', 'b'] as PlayerColor[]).map(c => (
            <button
              key={c}
              onClick={() => onColorChange(c)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors
                ${playerColor === c
                  ? 'bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
            >
              {c === 'w' ? '♔ White' : '♚ Black'}
            </button>
          ))}
        </div>
      </div>

      {/* Time control */}
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Time Control</p>
        <div className="grid grid-cols-3 gap-1.5">
          {TIME_CONTROLS.map(tc => (
            <button
              key={tc.label}
              onClick={() => onTimeControlChange(tc.minutes, tc.increment)}
              className={`py-1.5 rounded-lg text-xs font-medium transition-colors
                ${timeMinutes === tc.minutes && timeIncrement === tc.increment
                  ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
            >
              {tc.label}
            </button>
          ))}
        </div>
      </div>

      {/* Board theme */}
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Board Theme</p>
        <div className="grid grid-cols-5 gap-1.5">
          {(Object.entries(BOARD_THEMES) as [BoardTheme, typeof BOARD_THEMES[BoardTheme]][]).map(([key, t]) => (
            <button
              key={key}
              onClick={() => onThemeChange(key)}
              title={t.name}
              className={`relative h-8 rounded-lg overflow-hidden transition-all
                ${boardTheme === key ? 'ring-2 ring-blue-500 ring-offset-1' : 'hover:scale-105'}`}
            >
              <div className="grid grid-cols-2 h-full">
                <div style={{ background: t.light }} />
                <div style={{ background: t.dark }} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Analysis mode */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Analysis Mode</p>
          <p className="text-xs text-gray-400">Move pieces for both sides</p>
        </div>
        <button
          onClick={() => onAnalysisModeChange(!analysisMode)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors
            ${analysisMode ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`}
        >
          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform
            ${analysisMode ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
      </div>
    </div>
  );
}
