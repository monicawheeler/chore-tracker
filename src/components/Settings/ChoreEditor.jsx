import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export const ChoreEditor = () => {
  const { chores, addChore, deleteChore } = useApp();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [interval, setInterval] = useState('daily');
  const [targetDay, setTargetDay] = useState('');
  const [room, setRoom] = useState('');
  const [iconKeyword, setIconKeyword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    addChore({
      name,
      description,
      interval,
      target_day: interval === 'weekly' ? targetDay : '',
      room,
      icon_keyword: iconKeyword || 'default'
    });

    // Reset Form fields
    setName('');
    setDescription('');
    setTargetDay('');
    setRoom('');
    setIconKeyword('');
  };

  return (
    <div className="w-full max-w-md mx-auto my-4 flex flex-col gap-6">
      
      {/* --- ADD ONE-OFF CHORE FORM --- */}
      <div className="retro-card p-6 bg-white">
        <h2 className="text-xl font-black uppercase tracking-tight mb-4">➕ ADD NEW CHORE</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-black uppercase block mb-1">Chore Name *</label>
            <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Clean Baseboards" className="w-full border-2 border-black p-2 font-bold text-sm shadow-[2px_2px_0px_#000000]" />
          </div>

          <div>
            <label className="text-xs font-black uppercase block mb-1">Description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g., Wipe down with damp cloth" className="w-full border-2 border-black p-2 font-bold text-sm shadow-[2px_2px_0px_#000000]" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-black uppercase block mb-1">Interval</label>
              <select value={interval} onChange={e => setInterval(e.target.value)} className="w-full border-2 border-black p-2 font-black text-sm shadow-[2px_2px_0px_#000000] bg-white">
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-black uppercase block mb-1">Room / Area</label>
              <input type="text" value={room} onChange={e => setRoom(e.target.value)} placeholder="e.g., Hallway" className="w-full border-2 border-black p-2 font-bold text-sm shadow-[2px_2px_0px_#000000]" />
            </div>
          </div>

          {interval === 'weekly' && (
            <div>
              <label className="text-xs font-black uppercase block mb-1">Target Day</label>
              <select value={targetDay} onChange={e => setTargetDay(e.target.value)} className="w-full border-2 border-black p-2 font-black text-sm shadow-[2px_2px_0px_#000000] bg-white">
                <option value="">Select Day...</option>
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
                <option value="Saturday">Saturday</option>
                <option value="Sunday">Sunday</option>
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-black uppercase block mb-1">Icon Keyword</label>
            <input type="text" value={iconKeyword} onChange={e => setIconKeyword(e.target.value)} placeholder="e.g., spray, brush" className="w-full border-2 border-black p-2 font-bold text-sm shadow-[2px_2px_0px_#000000]" />
          </div>

          <button type="submit" className="retro-btn w-full py-2 bg-black text-white mt-2 font-black shadow-[4px_4px_0px_#888888]">
            ⚡ DEPLOY CHORE
          </button>
        </form>
      </div>

      {/* --- QUICK REMOVE GRID --- */}
      <div className="retro-card p-6 bg-white">
        <h2 className="text-xl font-black uppercase tracking-tight mb-2">🗑️ CURRENT CHORE REGISTRY</h2>
        <p className="text-[10px] font-bold text-gray-500 uppercase mb-4">Tap the trash icon to instantly remove a task.</p>
        
        <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
          {chores.map(chore => (
            <div key={chore.id} className="border-2 border-black p-2 flex items-center justify-between bg-gray-50 text-xs shadow-[2px_2px_0px_#000000]">
              <div className="truncate pr-2">
                <span className="font-black uppercase tracking-tighter text-[9px] bg-black text-white px-1 mr-1.5">
                  {chore.interval}
                </span>
                <span className="font-bold text-black">{chore.name}</span>
              </div>
              <button 
                onClick={() => deleteChore(chore.id)}
                className="text-red-600 font-black border-2 border-transparent hover:border-red-600 px-1 bg-red-50"
                aria-label={`Delete ${chore.name}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};