import React, { useState, useMemo } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { isChoreDue } from './utils/scheduler';
import { Header } from './components/Layout/Header';
import { Navigation } from './components/Layout/Navigation';
import { ChoreCard } from './components/Chores/ChoreCard';
import { CSVManager } from './components/Settings/CSVManager';

const TrackerStage = ({ showSettings, setShowSettings }) => {
  const { chores, currentInterval } = useApp();

  const activeChores = useMemo(
    () => chores.filter(
      chore => chore.interval === currentInterval && isChoreDue(chore)
    ),
    [chores, currentInterval]
  );

  return (
    <div className="min-h-screen pb-24 flex flex-col">
      {/* Structural Global Header */}
      <Header showSettings={showSettings} setShowSettings={setShowSettings} />

      {/* Main Layout Stage */}
      <main className="flex-1 px-4 max-w-md w-full mx-auto overflow-y-auto">
        {showSettings ? (
          <CSVManager />
        ) : (
          <div className="py-2">
            {activeChores.length > 0 ? (
              activeChores.map(chore => (
                <ChoreCard key={chore.id} chore={chore} />
              ))
            ) : (
              <div className="retro-card p-8 text-center bg-white my-4">
                <p className="text-lg font-black uppercase tracking-tight">🤘 STACK CLEAR!</p>
                <p className="text-xs font-bold text-gray-500 uppercase mt-1">All {currentInterval} chores accounted for.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Fixed Navigation Dock */}
      <Navigation />
    </div>
  );
};

export default function App() {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <AppProvider>
      <TrackerStage showSettings={showSettings} setShowSettings={setShowSettings} />
    </AppProvider>
  );
}