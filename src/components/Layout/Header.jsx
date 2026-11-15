import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  getCurrentDayName,
  isChoreCompleted,
  isChoreSkipped,
} from '../../utils/scheduler';

export const Header = () => {
  const { chores, activeView, setActiveView, hideCompleted, setHideCompleted } = useApp();

  const now = new Date();
  const dayName = getCurrentDayName(now);
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Counts for tab badges
  const todayChores = chores.filter(
    (c) => c.interval === 'daily' || (c.interval === 'weekly' && c.target_day === dayName)
  );
  const todayRemaining = todayChores.filter(
    (c) => !isChoreCompleted(c, now) && !isChoreSkipped(c, now)
  ).length;

  const weeklyChores = chores.filter((c) => c.interval === 'weekly');
  const weeklyDone = weeklyChores.filter((c) => isChoreCompleted(c, now)).length;

  const monthlyChores = chores.filter((c) => c.interval === 'monthly');
  const monthlyDone = monthlyChores.filter((c) => isChoreCompleted(c, now)).length;

  const tabs = [
    {
      id: 'today',
      label: 'Today',
      badge: todayRemaining === 0 ? '✓' : `${todayRemaining} left`,
      badgeDone: todayRemaining === 0,
    },
    {
      id: 'weekly',
      label: 'Weekly Plan',
      badge: `${weeklyDone}/${weeklyChores.length}`,
      badgeDone: weeklyDone === weeklyChores.length,
    },
    {
      id: 'monthly',
      label: 'Monthly',
      badge: `${monthlyDone}/${monthlyChores.length}`,
      badgeDone: monthlyDone === monthlyChores.length,
    },
  ];

  return (
    <header className="w-full max-w-xl mx-auto pt-6 pb-2 px-4">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {formattedDate}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
            Home Routine
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setHideCompleted(!hideCompleted)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
            hideCompleted
              ? 'bg-slate-800 text-white border-slate-800'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }`}
          aria-pressed={hideCompleted}
        >
          {hideCompleted ? 'Showing remaining' : 'Showing all'}
        </button>
      </div>

      {/* Segmented View Switcher */}
      <div
        className="grid grid-cols-3 gap-1.5 bg-slate-200/75 p-1 rounded-xl"
        role="tablist"
        aria-label="Chore schedule views"
      >
        {tabs.map((tab) => {
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveView(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${
                  tab.badgeDone
                    ? 'bg-emerald-100 text-emerald-800'
                    : isActive
                    ? 'bg-slate-100 text-slate-700'
                    : 'bg-slate-300/60 text-slate-600'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
