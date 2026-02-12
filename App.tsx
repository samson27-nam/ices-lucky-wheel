import React, { useState, useEffect, useCallback } from 'react';
import { Contestant, PrizeCategory, Winner } from './types';
import { INITIAL_PRIZES, COLORS, GearIcon } from './constants';
import Wheel from './components/Wheel';
import ContestantManager from './components/ContestantManager';
import WinnerOverlay from './components/WinnerOverlay';
import { Settings, Award, Users, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { db } from './firebase';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  query, 
  orderBy,
  getDocs,
  writeBatch
} from 'firebase/firestore';

const App: React.FC = () => {
  const [contestants, setContestants] = useState<Contestant[]>([]);
  const [prizes, setPrizes] = useState<PrizeCategory[]>(INITIAL_PRIZES);
  const [winners, setWinners] = useState<Winner[]>([]);
  const [dbConnected, setDbConnected] = useState(false);

  const [selectedPrizeId, setSelectedPrizeId] = useState<string>('1');
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentWinner, setCurrentWinner] = useState<Contestant | null>(null);
  const [currentWinnerPrize, setCurrentWinnerPrize] = useState<string>("");
  const [activeTab, setActiveTab] = useState<'draw' | 'winners' | 'setup'>('draw');

  // Real-time synchronization
  useEffect(() => {
    const unsubContestants = onSnapshot(collection(db, 'contestants'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Contestant));
      setContestants(data);
      setDbConnected(true);
    });

    const unsubPrizes = onSnapshot(collection(db, 'prizes'), (snapshot) => {
      if (snapshot.empty) {
        // Initialize prizes if they don't exist
        INITIAL_PRIZES.forEach(p => {
          setDoc(doc(db, 'prizes', p.id), p);
        });
      } else {
        const data = snapshot.docs.map(doc => doc.data() as PrizeCategory);
        setPrizes(data.sort((a, b) => a.id.localeCompare(b.id)));
      }
    });

    const unsubWinners = onSnapshot(query(collection(db, 'winners'), orderBy('timestamp', 'desc')), (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as Winner);
      setWinners(data);
    });

    return () => {
      unsubContestants();
      unsubPrizes();
      unsubWinners();
    };
  }, []);

  const addContestant = async (c: Contestant) => {
    if (contestants.length >= 500) return;
    try {
      await addDoc(collection(db, 'contestants'), {
        name: c.name,
        className: c.className
      });
    } catch (e) {
      console.error("Error adding contestant:", e);
    }
  };

  const removeContestant = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contestants', id));
    } catch (e) {
      console.error("Error removing contestant:", e);
    }
  };

  const bulkAddContestants = async (lines: string[]) => {
    const batch = writeBatch(db);
    lines.forEach(line => {
      const parts = line.split(' ');
      let className = "Year 1";
      let name = line;
      
      const lastPart = parts[parts.length - 1];
      if (/\d/.test(lastPart) || lastPart.toLowerCase().startsWith('y') || lastPart.toLowerCase().startsWith('d')) {
        className = lastPart;
        name = parts.slice(0, parts.length - 1).join(' ');
      }

      const newRef = doc(collection(db, 'contestants'));
      batch.set(newRef, { name: name || line, className });
    });
    await batch.commit();
  };

  const handleSpinResult = async (winner: Contestant) => {
    const prize = prizes.find(p => p.id === selectedPrizeId);
    if (!prize) return;

    try {
      // 1. Add to winners
      const newWinner: Winner = {
        contestant: winner,
        prize: prize.name,
        timestamp: Date.now()
      };
      await addDoc(collection(db, 'winners'), newWinner);

      // 2. Update Prize Counter
      await updateDoc(doc(db, 'prizes', selectedPrizeId), {
        remainingSpins: Math.max(0, prize.remainingSpins - 1)
      });

      // 3. Remove winner from pool
      await deleteDoc(doc(db, 'contestants', winner.id));

      // 4. Show Overlay locally with the correct prize name
      setCurrentWinnerPrize(prize.name);
      setCurrentWinner(winner);
    } catch (e) {
      console.error("Error saving winner results:", e);
    }
  };

  const resetAll = async () => {
    if (window.confirm("CRITICAL: This will wipe the LIVE database. Are you sure?")) {
      const batch = writeBatch(db);
      
      // Clear contestants
      const cSnap = await getDocs(collection(db, 'contestants'));
      cSnap.forEach(d => batch.delete(d.ref));

      // Clear winners
      const wSnap = await getDocs(collection(db, 'winners'));
      wSnap.forEach(d => batch.delete(d.ref));

      // Reset prizes
      INITIAL_PRIZES.forEach(p => {
        batch.set(doc(db, 'prizes', p.id), p);
      });

      await batch.commit();
    }
  };

  const activePrize = prizes.find(p => p.id === selectedPrizeId);

  return (
    <div className="min-h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-[#1f1a50] border-b border-[#ffffff1a] py-6 px-4 md:px-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative z-40">
        <div className="flex items-center gap-4">
          <div className="bg-white p-2 rounded-xl shadow-lg rotate-[-5deg] hover:rotate-[0deg] transition-transform">
             {/* Logo Path: Assets in public folder are served at root */}
             <img 
               src="mubasiceslogo.png" 
               alt="ICES logo" 
               className="h-12 w-auto object-contain"
               onError={(e) => {
                 (e.target as HTMLImageElement).src = "https://ui-avatars.com/api/?name=ICES&background=fe7701&color=fff";
               }}
             />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white leading-none tracking-tighter">
              INNOVATION IN CIVIL ENGINEERING SOCIETY
            </h1>
            <p className="text-[#fe7701] font-bold text-sm tracking-widest uppercase flex items-center gap-2">
              Lucky Merch Draw
              {dbConnected ? <Wifi size={14} className="text-green-500" /> : <WifiOff size={14} className="text-red-500 animate-pulse" />}
            </p>
          </div>
        </div>

        <nav className="flex bg-[#2d2770] rounded-full p-1 shadow-inner">
          <button 
            onClick={() => setActiveTab('draw')}
            className={`px-6 py-2 rounded-full font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'draw' ? 'bg-[#fe7701] text-white' : 'text-gray-400 hover:text-white'}`}
          >
            <RefreshCw size={16} /> Draw
          </button>
          <button 
            onClick={() => setActiveTab('winners')}
            className={`px-6 py-2 rounded-full font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'winners' ? 'bg-[#fe7701] text-white' : 'text-gray-400 hover:text-white'}`}
          >
            <Award size={16} /> Winners
          </button>
          <button 
            onClick={() => setActiveTab('setup')}
            className={`px-6 py-2 rounded-full font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'setup' ? 'bg-[#fe7701] text-white' : 'text-gray-400 hover:text-white'}`}
          >
            <Settings size={16} /> Setup
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col relative">
        <GearIcon className="absolute top-20 left-[-100px] w-[300px] h-[300px] text-white opacity-[0.03] animate-spin-slow pointer-events-none" />
        <GearIcon className="absolute bottom-20 right-[-100px] w-[500px] h-[500px] text-white opacity-[0.02] animate-spin-slow-reverse pointer-events-none" />

        <div className="container mx-auto px-4 py-8 h-full flex flex-col md:flex-row gap-8">
          
          {/* Left Panel: Management */}
          <div className={`md:w-1/3 h-full flex flex-col ${activeTab !== 'setup' ? 'hidden md:flex' : 'flex'}`}>
            <ContestantManager
              contestants={contestants}
              onAdd={addContestant}
              onRemove={removeContestant}
              onBulkAdd={bulkAddContestants}
              prizes={prizes}
              selectedPrizeId={selectedPrizeId}
              setSelectedPrizeId={setSelectedPrizeId}
            />
            
            <button 
                onClick={resetAll}
                className="mt-4 p-4 text-xs font-bold text-red-400/30 hover:text-red-400 flex items-center justify-center gap-2 transition-colors uppercase tracking-widest"
            >
                Reset Database
            </button>
          </div>

          {/* Center Panel */}
          <div className="flex-1 flex flex-col items-center justify-center">
            {activeTab === 'winners' ? (
              <div className="w-full max-w-2xl bg-[#2d2770] rounded-[32px] p-8 shadow-2xl overflow-hidden flex flex-col border border-white/10 max-h-[70vh]">
                <h2 className="text-3xl font-black mb-6 text-white text-center flex items-center justify-center gap-4">
                  <Award className="text-[#fe7701]" size={40} />
                  HALL OF FAME
                </h2>
                <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                  {winners.length === 0 ? (
                    <div className="text-center py-20 text-gray-500 italic">No winners announced yet.</div>
                  ) : (
                    winners.map((w, idx) => (
                      <div key={idx} className="bg-[#1f1a50] p-6 rounded-2xl flex justify-between items-center border-l-4 border-[#fe7701] shadow-lg animate-in slide-in-from-right-10 duration-500">
                        <div>
                          <div className="text-xl font-extrabold text-white">{w.contestant.name}</div>
                          <div className="text-sm font-bold text-[#fe7701]">{w.contestant.className}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs uppercase font-bold text-gray-400 tracking-widest mb-1">Won</div>
                          <div className="bg-white/10 px-3 py-1 rounded-full text-sm font-bold">{w.prize}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className={`flex flex-col items-center gap-8 ${activeTab === 'setup' ? 'hidden md:flex' : 'flex'}`}>
                <div className="text-center">
                    <div className="text-gray-400 uppercase font-black tracking-widest text-xs mb-2">Currently Drawing For</div>
                    <div className="text-3xl font-black text-white bg-[#fe7701] px-10 py-3 rounded-full shadow-[0_10px_30px_rgba(254,119,1,0.3)] inline-block">
                        {activePrize?.name || "Select a Prize"}
                    </div>
                </div>

                <Wheel 
                  items={contestants} 
                  spinning={isSpinning} 
                  setSpinning={setIsSpinning} 
                  onFinish={handleSpinResult}
                />

                <div className="flex flex-col items-center gap-4">
                    <button
                        disabled={isSpinning || contestants.length === 0 || !activePrize || activePrize.remainingSpins <= 0}
                        onClick={() => setIsSpinning(true)}
                        className={`
                            px-20 py-6 rounded-[24px] text-3xl font-black uppercase tracking-tighter shadow-2xl transition-all active:scale-95
                            ${isSpinning || contestants.length === 0 || !activePrize || activePrize.remainingSpins <= 0
                                ? 'bg-gray-700 text-gray-500 cursor-not-allowed scale-90'
                                : 'bg-white text-[#1f1a50] hover:bg-[#fe7701] hover:text-white scale-110'
                            }
                        `}
                    >
                        {isSpinning ? "Spinning..." : "Spin Now"}
                    </button>
                    {contestants.length === 0 && (
                        <p className="text-orange-400 font-bold animate-pulse">Add members to begin!</p>
                    )}
                    {activePrize && activePrize.remainingSpins <= 0 && (
                        <p className="text-orange-400 font-bold">Draw for {activePrize.name} is complete.</p>
                    )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-[#1f1a50] border-t border-[#ffffff0a] py-4 px-10 text-center text-[10px] text-gray-500 font-bold uppercase tracking-[0.3em] relative z-40">
        &copy; {new Date().getFullYear()} ICES • Engineering the Future • Real-time Sync Active
      </footer>

      <WinnerOverlay 
        winner={currentWinner} 
        prizeName={currentWinnerPrize} 
        onClose={() => setCurrentWinner(null)} 
      />

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-slow-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 60s linear infinite;
        }
        .animate-spin-slow-reverse {
          animation: spin-slow-reverse 80s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;