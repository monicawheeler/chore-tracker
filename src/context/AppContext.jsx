import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { calculateWeeklyDueDate } from '../utils/scheduler';
import { parseCSV } from '../utils/csvParser';

const AppContext = createContext();

const SAMPLE_CHORES = [
  { id: '1', name: 'Scrub Toilets', description: 'Bleach and wipe down bathrooms', interval: 'weekly', target_day: 'Thursday', room: 'Bathroom', icon_keyword: 'toilet', last_completed: null, last_skipped: null, next_due: null },
  { id: '2', name: 'Vacuum Main Floor', description: 'Run the heavy upright vacuum', interval: 'daily', target_day: '', room: 'Living Room', icon_keyword: 'vacuum', last_completed: null, last_skipped: null, next_due: null },
  { id: '3', name: 'Deep Clean Oven', description: 'Run self-clean and wipe racks', interval: 'monthly', target_day: '', room: 'Kitchen', icon_keyword: 'oven', last_completed: null, last_skipped: null, next_due: null }
];

export const AppProvider = ({ children }) => {
  const [chores, setChores] = useState(() => {
    const saved = localStorage.getItem('radical_chores');
    return saved ? JSON.parse(saved) : SAMPLE_CHORES;
  });
  
  const [currentInterval, setCurrentInterval] = useState('daily'); // daily, weekly, monthly, quarterly
  const skipNextPersist = useRef(true);

  // Persist after user actions only — skip the initial mount write (avoids extra render work in dev)
  useEffect(() => {
    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }
    localStorage.setItem('radical_chores', JSON.stringify(chores));
  }, [chores]);

  // Synchronize CSS body theme class to snap colors instantly on layout view changes
  useEffect(() => {
    const body = document.body;
    body.className = ''; // Reset
    body.classList.add(`theme-${currentInterval}`);
  }, [currentInterval]);

  /**
   * Action: Mark a chore as completed
   */
  const completeChore = (id) => {
    const todayStr = new Date().toISOString();
    
    setChores(prevChores => prevChores.map(chore => {
      // Use loose equality comparison to safeguard against string/number mismatches
      if (chore.id != id) return chore;

      let nextDue = null;
      const today = new Date();

      if (chore.interval === 'daily') {
        // Set explicitly to midnight tonight
        nextDue = new Date(today.setHours(24, 0, 0, 0)).toISOString();
      } else if (chore.interval === 'weekly') {
        // Lock to its structural target day using our scheduler engine
        nextDue = calculateWeeklyDueDate(chore.target_day, null, todayStr).toISOString();
      } else if (chore.interval === 'monthly') {
        nextDue = new Date(today.setDate(today.getDate() + 30)).toISOString();
      } else if (chore.interval === 'quarterly') {
        nextDue = new Date(today.setDate(today.getDate() + 90)).toISOString();
      }

      return {
        ...chore,
        last_completed: todayStr,
        last_skipped: null, // Clear out skipped tracking on a successful complete
        next_due: nextDue
      };
    }));
  };

  /**
   * Action: Skip a chore ("Not feeling it")
   */
  const skipChore = (id) => {
    const todayStr = new Date().toISOString();

    setChores(prevChores => prevChores.map(chore => {
      if (chore.id != id) return chore;

      // Dailies clear for the rest of the calendar day
      if (chore.interval === 'daily') {
        return {
          ...chore,
          last_skipped: todayStr,
          next_due: new Date(new Date().setHours(24, 0, 0, 0)).toISOString()
        };
      }

      // Weekly chores evaluate the 2-day limit cap rules dynamically via our scheduler helper
      if (chore.interval === 'weekly') {
        const nextDue = calculateWeeklyDueDate(chore.target_day, todayStr, chore.last_completed).toISOString();
        return { ...chore, last_skipped: todayStr, next_due: nextDue };
      }

      // Monthly/Quarterly chores roll forward exactly 1 calendar day on skip
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return {
        ...chore,
        last_skipped: todayStr,
        next_due: tomorrow.toISOString()
      };
    }));
  };

  /**
   * Action: Handle CSV Bulk Import Mapping
   */
  const importFromCSV = (csvText) => {
    try {
      const parsed = parseCSV(csvText);
      // Format incoming rows cleanly to match state schema model structural values
      const formatted = parsed.map(item => ({
        id: item.id || crypto.randomUUID(),
        name: item.name,
        description: item.description,
        interval: item.interval.toLowerCase(),
        target_day: item.target_day,
        room: item.room,
        icon_keyword: item.icon_keyword || 'default',
        last_completed: null,
        last_skipped: null,
        next_due: null
      }));
      setChores(formatted);
      return true;
    } catch (err) {
      console.error("Failed to parse your custom imported spreadsheet CSV structure", err);
      return false;
    }
  };

  /**
   * Action: Basic CRUD manipulations for the individual settings view list
   */
  const updateChore = (updatedChore) => {
    setChores(prev => prev.map(c => c.id === updatedChore.id ? updatedChore : c));
  };

  const deleteChore = (id) => {
    setChores(prev => prev.filter(c => c.id !== id));
  };

  const addChore = (newChore) => {
    setChores(prev => [...prev, { ...newChore, id: crypto.randomUUID() }]);
  };

  return (
    <AppContext.Provider value={{
      chores,
      currentInterval,
      setCurrentInterval,
      completeChore,
      skipChore,
      importFromCSV,
      updateChore,
      deleteChore,
      addChore
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);