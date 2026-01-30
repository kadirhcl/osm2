
import React from 'react';
import { ChaosLevel } from '../types';
import { translations } from '../translations';

interface ChaosIndicatorProps {
  level: ChaosLevel;
  lang: 'tr' | 'en';
}

const ChaosIndicator: React.FC<ChaosIndicatorProps> = ({ level, lang }) => {
  const t = translations[lang].chaos;
  
  const colors = {
    NORMAL: 'bg-emerald-500 shadow-emerald-500/40',
    TENSE: 'bg-amber-500 shadow-amber-500/40',
    CHAOS: 'bg-orange-600 shadow-orange-600/40',
    APOCALYPSE: 'bg-rose-600 shadow-rose-600/40 animate-pulse'
  };

  const levelWidth = {
    NORMAL: 'w-1/4',
    TENSE: 'w-2/4',
    CHAOS: 'w-3/4',
    APOCALYPSE: 'w-full'
  };

  return (
    <div className="fixed top-8 right-48 z-40 hidden md:block">
      <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 w-48 shadow-2xl">
         <div className="flex justify-between items-center mb-2">
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{t.label}</span>
            <span className={`text-[9px] font-black uppercase italic ${level === 'APOCALYPSE' ? 'text-rose-500' : 'text-slate-300'}`}>{t[level]}</span>
         </div>
         <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className={`h-full ${levelWidth[level]} ${colors[level]} transition-all duration-1000 ease-in-out shadow-[0_0_15px]`}></div>
         </div>
      </div>
    </div>
  );
};

export default ChaosIndicator;
