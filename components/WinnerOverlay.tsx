
import React from 'react';
import { Contestant } from '../types';
import { Trophy, X } from 'lucide-react';

interface WinnerOverlayProps {
  winner: Contestant | null;
  prizeName: string;
  onClose: () => void;
}

const WinnerOverlay: React.FC<WinnerOverlayProps> = ({ winner, prizeName, onClose }) => {
  if (!winner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative bg-[#fe7701] rounded-[32px] p-10 max-w-lg w-full text-center shadow-[0_0_50px_rgba(254,119,1,0.5)] transform animate-in zoom-in slide-in-from-bottom-10 duration-500">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors"
        >
          <X size={32} />
        </button>

        <div className="mb-6 flex justify-center">
          <div className="bg-white p-6 rounded-full shadow-inner animate-bounce">
            <Trophy className="text-[#fe7701]" size={64} />
          </div>
        </div>

        <h3 className="text-white text-2xl font-bold uppercase tracking-widest mb-2">We Have a Winner!</h3>
        <p className="text-navy font-bold text-lg mb-8 bg-white/30 py-2 px-4 rounded-full inline-block">
          PRIZE: {prizeName}
        </p>
        
        <div className="bg-[#1f1a50] p-8 rounded-2xl shadow-2xl mb-8 transform hover:scale-105 transition-transform">
          <h2 className="text-white text-4xl font-extrabold mb-2">{winner.name}</h2>
          <p className="text-[#fe7701] text-xl font-bold">{winner.className}</p>
        </div>

        <p className="text-white/80 italic mb-8">
          Congratulations! Visit the ICES stand to claim your merch.
        </p>

        <button
          onClick={onClose}
          className="w-full bg-white text-[#fe7701] hover:bg-[#1f1a50] hover:text-white transition-all duration-300 py-4 rounded-xl font-extrabold text-xl shadow-lg uppercase"
        >
          Continue Draw
        </button>
      </div>
    </div>
  );
};

export default WinnerOverlay;
