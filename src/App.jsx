import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Layout/Header';
import { Navigation } from './components/Layout/Navigation';
import { ChoreCard } from './components/Chores/ChoreCard';
import { CSVManager } from './components/Settings/CSVManager';

const TrackerStage = ({ showSettings, setShowSettings }) => {
  const { chores, currentInterval } = useApp();

  // 1. Get the current day of the week (e.g., "Monday", "Tuesday")
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDayName = daysOfWeek[new Date().getDay()];

  // 2. Filter chores for the active interval tab
  const intervalChores = chores.filter(chore => chore.interval === currentInterval);

  // 3. Apply the special "Today vs. Future" split logic ONLY for the weekly view
  const todayWeeklyChores = intervalChores.filter(chore => 
    currentInterval === 'weekly' && chore.target_day === currentDayName
  );
  
  const futureWeeklyChores = intervalChores.filter(chore => 
    currentInterval === 'weekly' && chore.target_day !== currentDayName
  );

  return (
    <div className="min-h-screen pb-24 flex flex-col">
      <Header showSettings={showSettings} setShowSettings={setShowSettings} />

      <main className="flex-1 px-4 max-w-md w-full mx-auto overflow-y-auto">
        {showSettings ? (
          <CSVManager />
        ) : (
          <div className="py-2">
            
            {/* --- WEEKLY INTERVAL VIEW WITH TODAY/FUTURE SPLIT --- */}
            {currentInterval === 'weekly' && (
              <>
                {/* Today's Target Block */}
                <div className="mb-6">
                  <h2 className="text-sm font-black uppercase bg-black text-white px-2 py-1 inline-block border-2 border-black mb-2">
                    🎯 TARGETING TODAY ({currentDayName.toUpperCase()})
                  </h2>
                  {todayWeeklyChores.length > 0 ? (
                    todayWeeklyChores.map(chore => <ChoreCard key={chore.id} chore={chore} />)
                  ) : (
                    <div className="retro-card p-4 text-center bg-white my-2">
                      <p className="text-xs font-black uppercase text-gray-500">No weekly targets locked for today!</p>
                    </div>
                  )}
                </div>

                {/* Future / Get Ahead Bucket */}
                <div className="mt-8 opacity-75 focus-within:opacity-100 hover:opacity-100 transition-opacity">
                  <h2 className="text-sm font-black uppercase bg-white text-black px-2 py-1 inline-block border-4 border-black mb-2 shadow-[2px_2px_0px_#000000]">
                    ⚡ GET AHEAD / FUTURE BUCKET
                  </h2>
                  {futureWeeklyChores.length > 0 ? (
                    futureWeeklyChores.map(chore => <ChoreCard key={chore.id} chore={chore} />)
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
                intervalChores.map(chore => <ChoreCard key={chore.id} chore={chore} />)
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