/**
 * Local-timezone-safe date and cycle helpers for Daily, Weekly, and Monthly chores.
 */

const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * Formats a Date into local YYYY-MM-DD (avoids UTC shift from toISOString).
 */
export function getLocalDayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a Date into the local Sunday-start week key (YYYY-MM-DD of that week's Sunday).
 * Using Sunday–Saturday means Sunday acts as the fresh start / prep day for Mon–Sat tasks,
 * and anything checked off early on Sunday stays completed through Saturday.
 */
export function getLocalWeekKey(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayOfWeek = d.getDay(); // 0 = Sunday .. 6 = Saturday
  d.setDate(d.getDate() - dayOfWeek);
  return getLocalDayKey(d);
}

/**
 * Formats a Date into local YYYY-MM for monthly chores.
 */
export function getLocalMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Returns the active cycle key for a given chore interval.
 */
export function getCycleKeyForInterval(interval, date = new Date()) {
  if (interval === 'daily') return getLocalDayKey(date);
  if (interval === 'weekly') return getLocalWeekKey(date);
  if (interval === 'monthly') return getLocalMonthKey(date);
  return getLocalDayKey(date);
}

/**
 * Checks whether a chore is completed for its current active cycle (day, week, or month).
 */
export function isChoreCompleted(chore, now = new Date()) {
  if (!chore) return false;
  const activeKey = getCycleKeyForInterval(chore.interval, now);
  if (chore.completed_cycle === activeKey) return true;

  // Backwards compatibility if last_completed ISO timestamp exists from older state
  if (chore.last_completed) {
    const completedDate = new Date(chore.last_completed);
    if (!Number.isNaN(completedDate.getTime())) {
      return getCycleKeyForInterval(chore.interval, completedDate) === activeKey;
    }
  }
  return false;
}

/**
 * Checks whether a chore was skipped for its current active cycle.
 */
export function isChoreSkipped(chore, now = new Date()) {
  if (!chore) return false;
  const activeKey = getCycleKeyForInterval(chore.interval, now);
  return chore.skipped_cycle === activeKey;
}

/**
 * Returns today's day name (e.g. "Monday").
 */
export function getCurrentDayName(date = new Date()) {
  return DAYS_OF_WEEK[date.getDay()];
}

/**
 * Returns the numeric index (0 = Sunday .. 6 = Saturday) for a day name.
 */
export function getDayIndex(dayName) {
  return DAYS_OF_WEEK.indexOf(dayName);
}

/**
 * Formats a short friendly date like "Nov 15" from an ISO timestamp.
 */
export function formatShortDate(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
