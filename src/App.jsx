import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Layout/Header';
import { Navigation } from './components/Layout/Navigation';
import { ChoreCard } from './components/Chores/ChoreCard';
import { WEEK_DAYS } from './data/chores';
import {
  getCurrentDayName,
  getDayIndex,
  isChoreCompleted,
  isChoreSkipped,
} from './utils/scheduler';

const ProgressBar = ({ completed, total, sublabel }) => {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 100;
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] mb-6">
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <div>
          <span className="text-2xl font-bold text-slate-900">{completed}</span>
          <span className="text-sm font-medium text-slate-500"> of {total} completed</span>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
          {pct}%
        </span>
      </div>
      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-600 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      {sublabel && <p className="text-xs text-slate-500 mt-2.5">{sublabel}</p>}
    </div>
  );
};

const TodayView = () => {
  const { chores, hideCompleted, skipChoresBatch } = useApp();
  const now = new Date();
  const currentDayName = getCurrentDayName(now);
  const currentDayIdx = getDayIndex(currentDayName);

  // Default "Get Ahead" tab to the next upcoming weekday (or Monthly on Saturday)
  const defaultAheadBucket = (() => {
    const nextDay = WEEK_DAYS.find((d) => getDayIndex(d) > currentDayIdx);
    return nextDay || 'Monthly';
  })();

  const [aheadTab, setAheadTab] = useState(defaultAheadBucket);

  const dailyChores = chores.filter((c) => c.interval === 'daily');
  const todayWeeklyChores = chores.filter(
    (c) => c.interval === 'weekly' && c.target_day === currentDayName
  );

  // Earlier days in the current week (Mon..yesterday) that are still unfinished & unskipped
  const catchUpWeeklyChores = chores.filter((c) => {
    if (c.interval !== 'weekly') return false;
    const dayIdx = getDayIndex(c.target_day);
    return (
      dayIdx > 0 &&
      dayIdx < currentDayIdx &&
      !isChoreCompleted(c, now) &&
      !isChoreSkipped(c, now)
    );
  });

  // Calculate today's scheduled totals
  const scheduledToday = [...dailyChores, ...todayWeeklyChores];
  const scheduledTodayDone = scheduledToday.filter((c) => isChoreCompleted(c, now)).length;
  const dailyDone = dailyChores.filter((c) => isChoreCompleted(c, now)).length;
  const todayWeeklyDone = todayWeeklyChores.filter((c) => isChoreCompleted(c, now)).length;

  // Count how many future weekly or monthly chores have been completed ahead
  const aheadCompletedCount = chores.filter((c) => {
    if (!isChoreCompleted(c, now)) return false;
    if (c.interval === 'monthly') return true;
    if (c.interval === 'weekly' && getDayIndex(c.target_day) > currentDayIdx) return true;
    return false;
  }).length;

  const filterVisible = (list) =>
    hideCompleted
      ? list.filter((c) => !isChoreCompleted(c, now) && !isChoreSkipped(c, now))
      : list;

  const visibleDaily = filterVisible(dailyChores);
  const visibleTodayWeekly = filterVisible(todayWeeklyChores);

  // Get Ahead buckets: upcoming days this week (or all Mon-Sat if needed) + Monthly
  const upcomingWeekDays = WEEK_DAYS.filter((d) => getDayIndex(d) !== currentDayIdx);
  const aheadBuckets = [...upcomingWeekDays, 'Monthly'];
  const activeAheadBucket = aheadBuckets.includes(aheadTab) ? aheadTab : aheadBuckets[0];

  const aheadChores =
    activeAheadBucket === 'Monthly'
      ? chores.filter((c) => c.interval === 'monthly')
      : chores.filter((c) => c.interval === 'weekly' && c.target_day === activeAheadBucket);

  const visibleAheadChores = filterVisible(aheadChores);

  const summarySublabel =
    scheduledTodayDone === scheduledToday.length
      ? 'You have finished everything scheduled for today! Feel free to relax or get ahead below.'
      : aheadCompletedCount > 0
      ? `Plus ${aheadCompletedCount} bonus task${aheadCompletedCount === 1 ? '' : 's'} completed ahead of schedule.`
      : 'Tap any task to check it off—or use Get Ahead below when you have extra energy.';

  return (
    <div className="space-y-6">
      <ProgressBar
        completed={scheduledTodayDone}
        total={scheduledToday.length}
        sublabel={summarySublabel}
      />

      {/* 1. DAILY ROUTINE */}
      <section aria-labelledby="daily-routine-heading">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <div className="flex items-center gap-2">
            <h2 id="daily-routine-heading" className="text-sm font-bold text-slate-800">
              Daily Reset
            </h2>
            <span className="text-xs font-medium text-slate-500">Every day</span>
          </div>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              dailyDone === dailyChores.length
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-slate-200/70 text-slate-700'
            }`}
          >
            {dailyDone}/{dailyChores.length} done
          </span>
        </div>

        {visibleDaily.length > 0 ? (
          <div className="space-y-2">
            {visibleDaily.map((chore) => (
              <ChoreCard key={chore.id} chore={chore} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-emerald-200/80 p-4 text-center">
            <p className="text-sm font-semibold text-emerald-800">
              All {dailyChores.length} daily tasks are taken care of today!
            </p>
          </div>
        )}
      </section>

      {/* 2. TODAY'S WEEKLY FOCUS */}
      <section aria-labelledby="today-weekly-heading">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <div className="flex items-center gap-2">
            <h2 id="today-weekly-heading" className="text-sm font-bold text-slate-800">
              {currentDayName} Tasks
            </h2>
            <span className="text-xs font-medium text-slate-500">Weekly schedule</span>
          </div>
          {todayWeeklyChores.length > 0 && (
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                todayWeeklyDone === todayWeeklyChores.length
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200/70 text-slate-700'
              }`}
            >
              {todayWeeklyDone}/{todayWeeklyChores.length} done
            </span>
          )}
        </div>

        {todayWeeklyChores.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200/90 p-4 text-slate-600 text-sm">
            No weekly tasks are scheduled for <span className="font-semibold text-slate-800">{currentDayName}</span>. Enjoy the breather, or pick a task from <span className="font-semibold text-emerald-700">Get Ahead</span> below!
          </div>
        ) : visibleTodayWeekly.length > 0 ? (
          <div className="space-y-2">
            {visibleTodayWeekly.map((chore) => (
              <ChoreCard key={chore.id} chore={chore} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-emerald-200/80 p-4 text-center">
            <p className="text-sm font-semibold text-emerald-800">
              All {currentDayName} tasks are complete!
            </p>
          </div>
        )}
      </section>

      {/* 3. CATCH UP FROM EARLIER THIS WEEK (only if unfinished tasks exist from earlier days this week) */}
      {catchUpWeeklyChores.length > 0 && (
        <section
          aria-labelledby="catch-up-heading"
          className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-4"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 id="catch-up-heading" className="text-sm font-bold text-slate-800">
                Catch Up from Earlier This Week
              </h2>
              <p className="text-xs text-slate-500">
                Unfinished tasks from earlier this week—check them off or pass for the week.
              </p>
            </div>
            <button
              type="button"
              onClick={() => skipChoresBatch(catchUpWeeklyChores.map((c) => c.id))}
              className="shrink-0 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              Skip all for week
            </button>
          </div>
          <div className="space-y-2">
            {catchUpWeeklyChores.map((chore) => (
              <ChoreCard key={chore.id} chore={chore} showDayBadge />
            ))}
          </div>
        </section>
      )}

      {/* 4. GET AHEAD SECTION */}
      <section
        aria-labelledby="get-ahead-heading"
        className="pt-2 border-t border-slate-200/80"
      >
        <div className="mb-3 px-1">
          <div className="flex items-center justify-between">
            <h2 id="get-ahead-heading" className="text-base font-bold text-slate-900">
              Get Ahead
            </h2>
            {aheadCompletedCount > 0 && (
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                {aheadCompletedCount} done early
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Have a few extra minutes? Knock out upcoming weekly or monthly tasks early.
          </p>
        </div>

        {/* Day / Monthly Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-2.5">
          {aheadBuckets.map((bucket) => {
            const bucketItems =
              bucket === 'Monthly'
                ? chores.filter((c) => c.interval === 'monthly')
                : chores.filter((c) => c.interval === 'weekly' && c.target_day === bucket);
            const doneCount = bucketItems.filter((c) => isChoreCompleted(c, now)).length;
            const isSelected = activeAheadBucket === bucket;
            const shortLabel = bucket === 'Monthly' ? 'Monthly' : bucket.slice(0, 3);

            return (
              <button
                key={bucket}
                type="button"
                onClick={() => setAheadTab(bucket)}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span>{shortLabel}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                    doneCount === bucketItems.length
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {doneCount}/{bucketItems.length}
                </span>
              </button>
            );
          })}
        </div>

        {visibleAheadChores.length > 0 ? (
          <div className="space-y-2">
            {visibleAheadChores.map((chore) => (
              <ChoreCard
                key={chore.id}
                chore={chore}
                showDayBadge={activeAheadBucket !== 'Monthly'}
                isGetAhead
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-emerald-200/80 p-4 text-center">
            <p className="text-sm font-semibold text-emerald-800">
              All {activeAheadBucket} tasks are already complete!
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

const WeeklyView = () => {
  const { chores, hideCompleted, resetIntervalProgress } = useApp();
  const now = new Date();
  const currentDayName = getCurrentDayName(now);

  const weeklyChores = chores.filter((c) => c.interval === 'weekly');
  const weeklyDone = weeklyChores.filter((c) => isChoreCompleted(c, now)).length;

  return (
    <div className="space-y-5">
      <ProgressBar
        completed={weeklyDone}
        total={weeklyChores.length}
        sublabel="Check off tasks on any day to get ahead or catch up for the week."
      />

      {WEEK_DAYS.map((day) => {
        const dayChores = weeklyChores.filter((c) => c.target_day === day);
        const dayDone = dayChores.filter((c) => isChoreCompleted(c, now)).length;
        const isToday = day === currentDayName;
        const visibleChores = hideCompleted
          ? dayChores.filter((c) => !isChoreCompleted(c, now) && !isChoreSkipped(c, now))
          : dayChores;

        return (
          <section
            key={day}
            className={`rounded-2xl border p-4 transition-colors ${
              isToday
                ? 'bg-emerald-50/30 border-emerald-300/80 shadow-sm'
                : 'bg-white/60 border-slate-200/80'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">{day}</h2>
                {isToday && (
                  <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                    Today
                  </span>
                )}
              </div>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  dayDone === dayChores.length
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200/75 text-slate-700'
                }`}
              >
                {dayDone}/{dayChores.length} done
              </span>
            </div>

            {visibleChores.length > 0 ? (
              <div className="space-y-2">
                {visibleChores.map((chore) => (
                  <ChoreCard key={chore.id} chore={chore} />
                ))}
              </div>
            ) : (
              <p className="text-xs font-medium text-emerald-700 py-1">
                All {day} tasks completed for this week!
              </p>
            )}
          </section>
        );
      })}

      {weeklyDone > 0 && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => resetIntervalProgress('weekly')}
            className="text-xs font-medium text-slate-400 hover:text-slate-600 underline underline-offset-2"
          >
            Reset weekly checkmarks
          </button>
        </div>
      )}
    </div>
  );
};

const MonthlyView = () => {
  const { chores, hideCompleted, resetIntervalProgress } = useApp();
  const now = new Date();
  const monthName = now.toLocaleDateString('en-US', { month: 'long' });

  const monthlyChores = chores.filter((c) => c.interval === 'monthly');
  const monthlyDone = monthlyChores.filter((c) => isChoreCompleted(c, now)).length;
  const visibleMonthly = hideCompleted
    ? monthlyChores.filter((c) => !isChoreCompleted(c, now) && !isChoreSkipped(c, now))
    : monthlyChores;

  return (
    <div className="space-y-5">
      <ProgressBar
        completed={monthlyDone}
        total={monthlyChores.length}
        sublabel={`${monthName} deep-clean tasks — chip away at one or two whenever you have time.`}
      />

      <section aria-labelledby="monthly-heading">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <h2 id="monthly-heading" className="text-sm font-bold text-slate-800">
            {monthName} Maintenance ({monthlyChores.length})
          </h2>
          <span className="text-xs text-slate-500">Resets monthly</span>
        </div>

        {visibleMonthly.length > 0 ? (
          <div className="space-y-2">
            {visibleMonthly.map((chore) => (
              <ChoreCard key={chore.id} chore={chore} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-emerald-200/80 p-6 text-center">
            <p className="text-base font-semibold text-emerald-800">
              All {monthlyChores.length} monthly tasks are finished for {monthName}!
            </p>
          </div>
        )}
      </section>

      {monthlyDone > 0 && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => resetIntervalProgress('monthly')}
            className="text-xs font-medium text-slate-400 hover:text-slate-600 underline underline-offset-2"
          >
            Reset monthly checkmarks
          </button>
        </div>
      )}
    </div>
  );
};

const TrackerStage = () => {
  const { activeView } = useApp();

  return (
    <div className="min-h-screen pb-24 sm:pb-12 flex flex-col">
      <Header />
      <main className="flex-1 px-4 max-w-xl w-full mx-auto pt-2">
        {activeView === 'today' && <TodayView />}
        {activeView === 'weekly' && <WeeklyView />}
        {activeView === 'monthly' && <MonthlyView />}
      </main>
      <Navigation />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <TrackerStage />
    </AppProvider>
  );
}
