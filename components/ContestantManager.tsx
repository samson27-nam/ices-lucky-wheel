
import React, { useState } from 'react';
import { Contestant, PrizeCategory } from '../types';
import { Trash2, UserPlus, Upload, HelpCircle } from 'lucide-react';

interface ContestantManagerProps {
  contestants: Contestant[];
  onAdd: (c: Contestant) => void;
  onRemove: (id: string) => void;
  onBulkAdd: (names: string[]) => void;
  prizes: PrizeCategory[];
  selectedPrizeId: string;
  setSelectedPrizeId: (id: string) => void;
}

const ContestantManager: React.FC<ContestantManagerProps> = ({
  contestants,
  onAdd,
  onRemove,
  onBulkAdd,
  prizes,
  selectedPrizeId,
  setSelectedPrizeId,
}) => {
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [showBulk, setShowBulk] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd({
        id: Math.random().toString(36).substr(2, 9),
        name: name.trim(),
        className: className.trim() || 'Year 1',
      });
      setName('');
      setClassName('');
    }
  };

  const handleBulkSubmit = () => {
    const lines = bulkText.split('\n').filter(l => l.trim().length > 0);
    onBulkAdd(lines);
    setBulkText('');
    setShowBulk(false);
  };

  return (
    <div className="bg-[#2d2770] p-6 rounded-2xl shadow-xl border border-[#ffffff1a] h-full flex flex-col overflow-hidden">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <UserPlus className="text-[#fe7701]" size={24} />
        Registration Management
      </h2>

      {/* Prize Selection */}
      <div className="mb-6">
        <label className="block text-sm font-bold text-gray-300 mb-2 uppercase tracking-wider">Select Active Prize Draw</label>
        <div className="grid grid-cols-1 gap-2">
          {prizes.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPrizeId(p.id)}
              className={`p-3 rounded-lg text-left transition-all ${
                selectedPrizeId === p.id
                  ? 'bg-[#fe7701] text-white shadow-lg ring-2 ring-white/20'
                  : 'bg-[#1f1a50] text-gray-400 hover:bg-[#3d3680]'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-bold">{p.name}</span>
                <span className="text-xs bg-black/20 px-2 py-1 rounded">Left: {p.remainingSpins}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Add Single */}
      <form onSubmit={handleSubmit} className="space-y-3 mb-6">
        <div className="flex flex-col gap-2">
          <input
            type="text"
            placeholder="Member Name (e.g. Samson Namanya)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#1f1a50] border border-[#ffffff1a] focus:border-[#fe7701] outline-none transition-colors"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Class (e.g. D4)"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="flex-1 p-3 rounded-lg bg-[#1f1a50] border border-[#ffffff1a] focus:border-[#fe7701] outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={contestants.length >= 300}
              className="bg-[#fe7701] hover:bg-[#e66c01] text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </div>
      </form>

      {/* Bulk Import Toggle */}
      <div className="mb-4">
        <button 
          onClick={() => setShowBulk(!showBulk)}
          className="text-[#fe7701] hover:text-[#ff9133] text-sm font-bold flex items-center gap-1 transition-colors"
        >
          <Upload size={16} />
          {showBulk ? "Cancel Bulk Import" : "Bulk Import Names"}
        </button>
      </div>

      {showBulk && (
        <div className="mb-6 space-y-2">
           <p className="text-xs text-gray-400 italic">Enter names separated by new lines</p>
           <textarea
             value={bulkText}
             onChange={(e) => setBulkText(e.target.value)}
             className="w-full h-32 p-3 rounded-lg bg-[#1f1a50] border border-[#ffffff1a] focus:border-[#fe7701] outline-none transition-colors resize-none"
             placeholder="Samson Namanya Year 4&#10;John Doe D1&#10;Jane Smith Year 2"
           />
           <button
             onClick={handleBulkSubmit}
             className="w-full bg-white text-[#1f1a50] font-bold py-2 rounded-lg hover:bg-gray-200 transition-colors"
           >
             Process Bulk List
           </button>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Members ({contestants.length}/300)</span>
        </div>
        <div className="space-y-2">
          {contestants.length === 0 ? (
            <div className="text-center py-10 text-gray-500 italic">
              No members added yet.
            </div>
          ) : (
            contestants.map((c) => (
              <div key={c.id} className="group flex justify-between items-center bg-[#1f1a50] p-3 rounded-lg hover:border-[#fe7701] border border-transparent transition-all">
                <div>
                  <div className="font-bold text-sm">{c.name}</div>
                  <div className="text-[10px] text-gray-400 uppercase tracking-tighter">{c.className}</div>
                </div>
                <button
                  onClick={() => onRemove(c.id)}
                  className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ContestantManager;
