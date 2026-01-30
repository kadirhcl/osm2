
import React, { useState } from 'react';
import { translations } from '../translations';

interface WheelOfDestinyProps {
  onSpin: (prize: { type: 'points' | 'loss' | 'freeBet' | 'nothing', value: number }) => void;
  lang: 'tr' | 'en';
  alreadySpun: boolean;
}

const WheelOfDestiny: React.FC<WheelOfDestinyProps> = ({ onSpin, lang, alreadySpun }) => {
  const t = translations[lang].wheel;
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);

  const startSpin = () => {
    if (alreadySpun || spinning) return;
    setSpinning(true);
    const extraRot = 1800 + Math.random() * 360;
    setRotation(prev => prev + extraRot);

    setTimeout(() => {
      setSpinning(false);
      const prizes: any[] = [
        { type: 'points', value: 500 },
        { type: 'loss', value: -200 },
        { type: 'freeBet', value: 1 },
        { type: 'nothing', value: 0 }
      ];
      onSpin(prizes[Math.floor(Math.random() * prizes.length)]);
    }, 4000);
  };

  return (
    <div className="bg-[#0f172a]/60 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-10 flex flex-col items-center text-center space-y-8 animate-in zoom-in-95 duration-500">
      <div className="space-y-2">
        <h2 className="text-3xl font-black italic uppercase text-amber-500 tracking-tighter">{t.title}</h2>
        <p className="text-[10px] font-bold text-slate-500 uppercase max-w-xs">{t.desc}</p>
      </div>

      <div className="relative w-64 h-64">
        <div 
          className="w-full h-full rounded-full border-8 border-slate-800 relative transition-transform duration-[4000ms] cubic-bezier(0.13, 0.99, 0.23, 1)"
          style={{ transform: `rotate(${rotation}deg)`, backgroundImage: 'conic-gradient(#f59e0b 0deg 90deg, #334155 90deg 180deg, #ef4444 180deg 270deg, #10b981 270deg 360deg)' }}
        >
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-12 h-12 bg-white rounded-full shadow-2xl border-4 border-slate-900 z-10"></div>
           </div>
        </div>
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-white clip-path-triangle rotate-180 z-20"></div>
      </div>

      <button 
        disabled={alreadySpun || spinning}
        onClick={startSpin}
        className={`w-full py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] transition-all shadow-xl ${alreadySpun ? 'bg-slate-800 text-slate-600' : 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/20 active:scale-95'}`}
      >
        {spinning ? '🔄 SPINNING...' : alreadySpun ? t.alreadySpun : t.spin}
      </button>

      <style>{`
        .clip-path-triangle { clip-path: polygon(50% 0%, 0% 100%, 100% 100%); }
      `}</style>
    </div>
  );
};

export default WheelOfDestiny;
