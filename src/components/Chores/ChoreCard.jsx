import React from 'react';
import { useApp } from '../../context/AppContext';
import { getChoreIconUrl } from '../../utils/choreIcons';
import {
  isChoreCompleted,
  isChoreSkipped,
  formatShortDate,
} from '../../utils/scheduler';

export const ChoreCard = ({ chore, showDayBadge = false, isGetAhead = false }) => {
  const { toggleChore, toggleSkipChore } = useApp();
  const { id, name, room, target_day, interval, icon_keyword, last_completed } = chore;

  const completed = isChoreCompleted(chore);
  const skipped = isChoreSkipped(chore);
  const iconSrc = getChoreIconUrl(icon_keyword);
  const completedDateLabel = interval === 'monthly' && completed ? formatShortDate(last_completed) : '';

  return (
    <div
      onClick={() => toggleChore(id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleChore(id);
        }
      }}
      aria-pressed={completed}
      className={`group relative flex items-center gap-3.5 px-4 py-3.5 rounded-xl border transition-all duration-150 cursor-pointer select-none ${
        completed
          ? 'bg-emerald-50/40 border-emerald-200/70 text-slate-400'
          : skipped
          ? 'bg-slate-50/70 border-slate-200/70 opacity-60'
          : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-[0_1px_2px_rgba(15,23,42,0.03)] active:scale-[0.995]'
      }`}
    >
      {/* Checkbox Circle */}
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-150 ${
          completed
            ? 'bg-emerald-600 border-2 border-emerald-600 text-white shadow-sm'
            : skipped
            ? 'border-2 border-dashed border-slate-300 bg-white text-slate-400'
            : 'border-2 border-slate-300 bg-white group-hover:border-emerald-500'
        }`}
        aria-hidden="true"
      >
        {completed && (
          <svg className="w-3.5 h-3.5 stroke-[2.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
        {!completed && skipped && (
          <span className="text-[10px] font-semibold leading-none">–</span>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-[15px] leading-snug font-medium transition-colors ${
            completed
              ? 'line-through text-slate-400'
              : skipped
              ? 'line-through text-slate-400'
              : 'text-slate-800'
          }`}
        >
          {name}
        </p>

        {/* Subtle Metadata Pills */}
        <div className="flex flex-wrap items-center gap-1.5 mt-1">
          {room && (
            <span
              className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-md ${
                completed
                  ? 'bg-emerald-100/50 text-emerald-700/70'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {room}
            </span>
          )}

          {showDayBadge && target_day && (
            <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
              {target_day}
            </span>
          )}

          {completed && isGetAhead && (
            <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-100/80 text-emerald-800">
              Done ahead
            </span>
          )}

          {completedDateLabel && (
            <span className="inline-flex items-center text-[11px] font-medium text-emerald-700">
              Done {completedDateLabel}
            </span>
          )}

          {skipped && !completed && (
            <span className="inline-flex items-center text-[11px] font-medium text-slate-500">
              Skipped for now
            </span>
          )}
        </div>
      </div>

      {/* Right Side: Pass/Skip Button + Soft Chore Icon */}
      <div className="flex items-center gap-2 shrink-0">
        {!completed && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleSkipChore(id);
            }}
            className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
              skipped
                ? 'bg-slate-200/80 text-slate-700 hover:bg-slate-300/70'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 opacity-0 group-hover:opacity-100 focus:opacity-100 sm:opacity-100'
            }`}
            title={skipped ? 'Restore task' : 'Skip for this cycle'}
            aria-label={skipped ? `Restore ${name}` : `Skip ${name} for now`}
          >
            {skipped ? 'Undo' : 'Skip'}
          </button>
        )}

        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center p-1.5 transition-opacity ${
            completed
              ? 'bg-emerald-100/40 opacity-40'
              : skipped
              ? 'bg-slate-100 opacity-35'
              : 'bg-slate-100/90 opacity-80 group-hover:opacity-100'
          }`}
          aria-hidden="true"
        >
          <img src={iconSrc} alt="" className="w-full h-full object-contain" />
        </div>
      </div>
    </div>
  );
};
