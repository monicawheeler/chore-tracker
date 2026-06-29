import React, { useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { downloadCSVTemplate } from '../../utils/csvParser';
import { ChoreEditor } from './ChoreEditor';

export const CSVManager = () => {
  const { importFromCSV } = useApp();
  const fileInputRef = useRef(null);
  const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setStatusMessage({ text: 'ERROR: FILE MUST BE A VALID .CSV', isError: true });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const success = importFromCSV(text);

      if (success) {
        setStatusMessage({ text: '⚡ IMPORT SUCCESSFUL! CHORES DEPLOYED.', isError: false });
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        setStatusMessage({ text: 'ERROR: FAILED TO PARSE CSV STRUCTURE.', isError: true });
      }
    };
    reader.readAsText(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // IMPORTANT: Make sure this outer container wraps BOTH cards!
  return (
    <div className="flex flex-col gap-4 pb-12">
      {/* Card 1: CSV Utilities */}
      <div className="retro-card w-full max-w-md mx-auto p-6 my-4 bg-white">
        <h2 className="text-xl font-black uppercase tracking-tight text-black mb-2 flex items-center gap-2">
          💾 DATA MANAGEMENT
        </h2>
        <p className="text-xs font-medium text-gray-700 mb-6 leading-tight">
          Backup or batch-upload your routines. Importing a new file completely refreshes your chore layout schema configurations.
        </p>

        <div className="flex flex-col gap-4">
          <button
            onClick={downloadCSVTemplate}
            className="retro-btn w-full py-3 bg-black text-white hover:bg-gray-900 flex items-center justify-center gap-2 shadow-[4px_4px_0px_#888888]"
          >
            📥 DOWNLOAD TEMPLATE (.CSV)
          </button>

          <div 
            onClick={triggerFileInput}
            className="border-4 border-dashed border-black p-6 text-center cursor-pointer bg-gray-50 hover:bg-gray-100 active:bg-gray-200 transition-colors"
          >
            <span className="text-sm font-black uppercase block text-black">
              📤 UPLOAD CUSTOM SPREADSHEET
            </span>
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv"
              className="hidden"
            />
          </div>
        </div>

        {statusMessage.text && (
          <div className={`mt-4 border-2 p-2 font-black text-xs uppercase text-center ${
            statusMessage.isError ? 'border-red-600 bg-red-100 text-red-600' : 'border-green-600 bg-green-100 text-green-600'
          }`}>
            {statusMessage.text}
          </div>
        )}
      </div>

      {/* Card 2: The Add/Remove Form Panel */}
      <ChoreEditor /> 
    </div>
  );
};