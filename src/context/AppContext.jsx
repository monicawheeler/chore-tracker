import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_CHORES } from '../data/chores';
import {
  getCycleKeyForInterval,
  isChoreCompleted,
  isChoreSkipped,
} from '../utils/scheduler';

const AppContext = createContext();

const STORAGE_KEY = 'calm_chores_v2';

function loadChoresFromStorage() {
  try {
    const savedRaw = localStorage.getItem(STORAGE_KEY);
    if (savedRaw) {
      const savedMap = JSON.parse(savedRaw);
      if (savedMap && typeof savedMap === 'object') {
        return INITIAL_CHORES.map((chore) => {
          const savedState = savedMap[chore.id];
          if (!savedState) return { ...chore, completed_cycle: null, skipped_cycle: null, last_completed: null };
          return {
            ...chore,
            completed_cycle: savedState.completed_cycle || null,
            skipped_cycle: savedState.skipped_cycle || null,
            last_completed: savedState.last_completed || null,
          };
        });
      }
    }
  } catch (err) {
    console.error('Failed to read chore state from localStorage:', err);
  }
  return INITIAL_CHORES.map((chore) => ({
    ...chore,
    completed_cycle: null,
    skipped_cycle: null,
    last_completed: null,
  }));
}

export const AppProvider = ({ children }) => {
  const [chores, setChores] = useState(loadChoresFromStorage);
  const [activeView, setActiveView] = useState('today'); // 'today' | 'weekly' | 'monthly'
  const [hideCompleted, setHideCompleted] = useState(() => {
    try {
      return localStorage.getItem('calm_chores_hide_completed') === 'true';
    } catch {
      return false;
    }
  });

  // Save compact completion state map keyed by chore ID
  useEffect(() => {
    try {
      const stateMap = {};
      for (const c of chores) {
        if (c.completed_cycle || c.skipped_cycle || c.last_completed) {
          stateMap[c.id] = {
            completed_cycle: c.completed_cycle,
            skipped_cycle: c.skipped_cycle,
            last_completed: c.last_completed,
          };
        }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateMap));
    } catch (err) {
      console.error('Failed to persist chore state:', err);
    }
  }, [chores]);

  useEffect(() => {
    try {
      localStorage.setItem('calm_chores_hide_completed', String(hideCompleted));
    } catch {
      // ignore storage errors
    }
  }, [hideCompleted]);

  /**
   * Toggle completion for a chore in its current cycle (day, week, or month).
   */
  const toggleChore = (id) => {
    const now = new Date();
    const nowIso = now.toISOString();

    setChores((prev) =>
      prev.map((chore) => {
        if (chore.id !== id) return chore;
        const currentlyDone = isChoreCompleted(chore, now);
        const cycleKey = getCycleKeyForInterval(chore.interval, now);

        if (currentlyDone) {
          return {
            ...chore,
            completed_cycle: null,
            last_completed: null,
          };
        }

        return {
          ...chore,
          completed_cycle: cycleKey,
          skipped_cycle: null,
          last_completed: nowIso,
        };
      })
    );
  };

  /**
   * Toggle skip state for a chore in its current cycle ("pass for now").
   */
  const toggleSkipChore = (id) => {
    const now = new Date();
    setChores((prev) =>
      prev.map((chore) => {
        if (chore.id !== id) return chore;
        const currentlySkipped = isChoreSkipped(chore, now);
        const cycleKey = getCycleKeyForInterval(chore.interval, now);

        return {
          ...chore,
          skipped_cycle: currentlySkipped ? null : cycleKey,
          completed_cycle: currentlySkipped ? chore.completed_cycle : null,
        };
      })
    );
  };

  /**
   * Skip multiple chores at once (e.g. "Skip earlier missed tasks for this week").
   */
  const skipChoresBatch = (ids) => {
    const now = new Date();
    const idSet = new Set(ids);
    setChores((prev) =>
      prev.map((chore) => {
        if (!idSet.has(chore.id)) return chore;
        const cycleKey = getCycleKeyForInterval(chore.interval, now);
        return {
          ...chore,
          skipped_cycle: cycleKey,
          completed_cycle: null,
        };
      })
    );
  };

  /**
   * Reset completion/skip state for an interval ('daily', 'weekly', 'monthly')
   */
  const resetIntervalProgress = (interval) => {
    setChores((prev) =>
      prev.map((chore) => {
        if (chore.interval !== interval) return chore;
        return {
          ...chore,
          completed_cycle: null,
          skipped_cycle: null,
          last_completed: null,
        };
      })
    );
  };

  return (
    <AppContext.Provider
      value={{
        chores,
        activeView,
        setActiveView,
        hideCompleted,
        setHideCompleted,
        toggleChore,
        toggleSkipChore,
        skipChoresBatch,
        resetIntervalProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
