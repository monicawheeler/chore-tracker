import React from 'react';
import { useApp } from '../../context/AppContext';
import { getChoreIconUrl } from '../../utils/choreIcons';

export const ChoreCard = ({ chore }) => {
  const { completeChore, skipChore } = useApp();
  const { id, name, description, room, target_day, icon_keyword } = chore;
  const iconSrc = getChoreIconUrl(icon_keyword);

  return (
    <div className="retro-card w-full max-w-md mx-auto p-6 flex flex-col justify-between min-h-[280px] my-4 transition-transform">
      
      {/* Top Meta Area */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          {/* Room & Day Tags */}
          <div className="flex flex-wrap gap-2 mb-2">
            <span className="text-xs font-black uppercase tracking-wider bg-black text-white px-2 py-0.5 border border-black">
              {room || 'HOUSE'}
            </span>
            {target_day && (
              <span className="text-xs font-black uppercase tracking-wider bg-white text-black px-2 py-0.5 border-2 border-black">
                🗓️ {target_day}
              </span>
            )}
          </div>
          
          {/* Chore Main Typography */}
          <h3 className="text-2xl font-black uppercase tracking-tight text-black leading-none mb-1">
            {name}
          </h3>
          <p className="text-sm font-medium text-gray-700 leading-tight">
            {description}
          </p>
        </div>

        <div
          className="w-16 h-16 border-4 border-black bg-white flex items-center justify-center shrink-0 p-2 shadow-[3px_3px_0px_#000000]"
          aria-hidden
        >
          <img
            src={iconSrc}
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* Decorative Divider Line */}
      <hr className="border-t-4 border-black my-4 border-dashed" />

      {/* Action Footprint */}
      <div className="flex gap-4 items-center justify-between">
        
        {/* Skip Trigger */}
        <button 
          onClick={() => skipChore(id)}
          className="retro-btn px-4 py-2 text-xs bg-white text-black hover:bg-gray-100 flex items-center gap-1 active:bg-gray-200"
          aria-label={`Skip ${name} for now`}
        >
          ✕ NOT FEELING IT
        </button>

        {/* Complete Trigger */}
        <button 
          onClick={() => completeChore(id)}
          className="retro-btn px-6 py-2 text-sm bg-black text-white hover:bg-gray-900 shadow-[4px_4px_0px_var(--theme-color)] flex items-center gap-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_var(--theme-color)]"
          aria-label={`Mark ${name} as completed`}
        >
          ✓ DONE
        </button>

      </div>
    </div>
  );
};