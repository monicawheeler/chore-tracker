/**
 * Utility functions to process chore state logic based on completion history.
 */

/**
 * Whether a chore should appear on the active stack (not completed/skipped until next_due).
 * @param {object} chore
 * @returns {boolean}
 */
export function isChoreDue(chore) {
  if (!chore?.next_due) return true;

  const due = new Date(chore.next_due);
  if (Number.isNaN(due.getTime())) return true;

  return new Date() >= due;
}

/**
 * Calculates the next due date for a weekly chore with a 2-day skip cap.
 * @param {string} targetDay - e.g., "Thursday"
 * @param {string} lastSkippedDate - ISO String or null
 * @param {string} lastCompletedDate - ISO String or null
 * @returns {Date} The calculated next due date
 */
export function calculateWeeklyDueDate(targetDay, lastSkippedDate, lastCompletedDate) {
    const today = new Date();
    let target = getNextDayOfWeek(today, targetDay);
  
    // If it was skipped, determine if it falls within the 2-day grace period
    if (lastSkippedDate) {
      const skipped = new Date(lastSkippedDate);
      const daysSinceSkip = Math.floor((today - skipped) / (1000 * 60 * 60 * 24));
  
      if (daysSinceSkip > 0 && daysSinceSkip <= 2) {
        // Roll it over to today
        return today;
      } else if (daysSinceSkip > 2) {
        // Exceeded 2 days: Reset schedule to the next standard weekly cycle occurrence
        return target;
      }
    }
  
    return target;
  }
  
  /**
   * Helper to find the next structural day of the week
   */
  function getNextDayOfWeek(date, dayName) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const resultDate = new Date(date.getTime());
    resultDate.setHours(0, 0, 0, 0);
    
    const targetDayNum = days.indexOf(dayName);
    const currentDayNum = resultDate.getDay();
    
    let daysToAdd = targetDayNum - currentDayNum;
    if (daysToAdd <= 0) daysToAdd += 7;
    
    resultDate.setDate(resultDate.getDate() + daysToAdd);
    return resultDate;
  }