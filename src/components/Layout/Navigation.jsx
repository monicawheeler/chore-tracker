import React from 'react';
import { useApp } from '../../context/AppContext';

export const Navigation = () => {
  const { currentInterval, setCurrentInterval } = useApp();

  const navItems = [
    { id: 'daily', label: 'DAILY', colorClass: 'bg-[#FF007F]', textClass: 'text-white' },
    { id: 'weekly', label: 'WEEKLY', colorClass: 'bg-[#00F5FF]', textClass: 'text-black' },
    { id: 'monthly', label: 'MONTHLY', colorClass: 'bg-[#39FF14]', textClass: 'text-black' },
    { id: 'quarterly', label: 'QUARTERLY', colorClass: 'bg-[#9D00FF]', textClass: 'text-white' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-black border-t-4 border-black p-2 pb-safe-bottom z-50">
      <div className="max-w-md mx-auto grid grid-cols-4 gap-2">
        {navItems.map((item) => {
          const isActive = currentInterval === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setCurrentInterval(item.id)}
              className={`
                retro-btn py-3 text-xs font-black tracking-tighter text-center transition-all duration-75
                ${isActive 
                  ? `${item.colorClass} ${item.textClass} translate-y-1 shadow-[0px_0px_0px_#000000]` 
                  : 'bg-white text-black shadow-[0px_4px_0px_#000000]'
                }
              `}
              style={{
                // Explicitly overriding standard retro-btn behaviors when clicked/active
                transform: isActive ? 'translateY(4px)' : 'none',
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
};