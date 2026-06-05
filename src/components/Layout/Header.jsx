import React from 'react';
import { useApp } from '../../context/AppContext';

const INTERVAL_LABELS = {
  daily: 'DAILY',
  weekly: 'WEEKLY',
  monthly: 'MONTHLY',
  quarterly: 'QUARTERLY',
};

export const Header = ({ showSettings, setShowSettings }) => {
  const { currentInterval } = useApp();
  const title = showSettings ? 'SETTINGS' : (INTERVAL_LABELS[currentInterval] ?? currentInterval.toUpperCase());

  return (
    <header className="w-full max-w-md mx-auto pt-6 px-4 mb-2">
      <div className="retro-card p-4 bg-black text-white flex items-center justify-between shadow-[4px_4px_0px_var(--theme-color)] transition-shadow">
        <div>
          <span className="text-[10px] font-black tracking-widest text-gray-400 uppercase block">
            CHORE ENGINE v1.0
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tighter leading-none mt-0.5">
            {title}
          </h1>
        </div>

        {/* Toggle between Core List Stack and CSV Settings Dashboard */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="retro-btn px-3 py-2 text-xs bg-white text-black border-2 border-black active:translate-y-0.5 shadow-[2px_2px_0px_#888888]"
          aria-label={showSettings ? "Go back to chore tracker" : "Open system settings"}
        >
          {showSettings ? '🕹️ TRACKER' : '⚙️ CONFIG'}
        </button>
      </div>
    </header>
  );
};