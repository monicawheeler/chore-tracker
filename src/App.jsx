import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Layout/Header';
import { Navigation } from './components/Layout/Navigation';
import { ChoreCard } from './components/Chores/ChoreCard';
import { CSVManager } from './components/Settings/CSVManager';

const TrackerStage = ({ showSettings, setShowSettings }) => {
  const { chores, currentInterval } = useApp();
  const [clickLog, setClickLog] = useState(null); // Holds our diagnostic snapshot

  // 1. Get the current day name
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDayName = daysOfWeek[new Date().getDay()];

  // 2. Safely capture today's YYYY-MM-DD boundary
  const todayDateString = new Date().toISOString().split('T')[0];

  // 3. Robust filtering loop protecting against undefined fields
  const intervalChores = chores.filter(chore => {
    if (!chore || chore.interval !== currentInterval) return false;
    
    const compDate = chore.last_completed ? chore.last_completed.split('T')[0] : null;
    const skipDate = chore.last_skipped ? chore.last_skipped.split('T')[0] : null;
    
    return compDate !== todayDateString && skipDate !== todayDateString;
  });

  // 4. Weekly view distributions
  const todayWeeklyChores = intervalChores.filter(chore => chore.target_day === currentDayName);
  const futureWeeklyChores = intervalChores.filter(chore => chore.target_day !== currentDayName);

  // Wrapper interceptor to catch and print state information to your screen
  const debugLogClick = (chore, action) => {
    setClickLog({
      action: action.toUpperCase(),
      id: chore.id,
      name: chore.name,
      interval: chore.interval,
      last_completed: chore.last_completed || 'NULL',
      last_skipped: chore.last_skipped || 'NULL'
    });
  };

  return (
    <div className="min-h-screen pb-40 flex flex-col overflow-x-hidden">
      <Header showSettings={showSettings} setShowSettings={setShowSettings} />

      <main className="flex-1 px-4 max-w-md w-full mx-auto overflow-y-auto">
        {showSettings ? (
          <CSVManager />
        ) : (
          <div className="py-2">
            
            {/* --- WEEKLY INTERVAL VIEW WITH TODAY/FUTURE SPLIT --- */}
            {currentInterval === 'weekly' && (
              <>
                <div className="mb-6">
                  <h2 className="text-sm font-black uppercase bg-black text-white px-2 py-1 inline-block border-2 border-black mb-2">
                    🎯 TARGETING TODAY ({currentDayName.toUpperCase()})
                  </h2>
                  {todayWeeklyChores.length > 0 ? (
                    todayWeeklyChores.map(chore => (
                      <div key={chore.id} onClickCapture={() => debugLogClick(chore, 'complete/skip hook')}>
                        <ChoreCard chore={chore} />
                      </div>
                    ))
                  ) : (
                    <div className="retro-card p-4 text-center bg-white my-2">
                      <p className="text-xs font-black uppercase text-gray-500">No weekly targets locked for today!</p>
                    </div>
                  )}
                </div>

                <div className="mt-8 opacity-75 focus-within:opacity-100 hover:opacity-100 transition-opacity">
                  <h2 className="text-sm font-black uppercase bg-white text-black px-2 py-1 inline-block border-4 border-black mb-2 shadow-[2px_2px_0px_#000000]">
                    ⚡ GET AHEAD / FUTURE BUCKET
                  </h2>
                  {futureWeeklyChores.length > 0 ? (
                    futureWeeklyChores.map(chore => (
                      <div key={chore.id} onClickCapture={() => debugLogClick(chore, 'complete/skip hook')}>
                        <ChoreCard chore={chore} />
                      </div>
                    ))
                  ) : (
                    <div className="retro-card p-4 text-center bg-white my-2">
                      <p className="text-xs font-black uppercase text-gray-500">No upcoming weekly chores left.</p>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* --- STANDARD INLINE LAYOUT FOR DAILY, MONTHLY, QUARTERLY --- */}
            {currentInterval !== 'weekly' && (
              intervalChores.length > 0 ? (
                intervalChores.map(chore => (
                  <div key={chore.id} onClickCapture={() => debugLogClick(chore, 'complete/skip hook')}>
                    <ChoreCard chore={chore} />
                  </div>
                ))
              ) : (
                <div className="retro-card p-8 text-center bg-white my-4">
                  <p className="text-lg font-black uppercase tracking-tight">🤘 STACK CLEAR!</p>
                  <p className="text-xs font-bold text-gray-500 uppercase mt-1">
                    All {currentInterval} chores accounted for.
                  </p>
                </div>
              )
            )}

          </div>
        )}
      </main>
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