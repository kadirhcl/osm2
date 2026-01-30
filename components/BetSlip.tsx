
import React, { useState } from 'react';
import { BetSelection } from '../types';
import { translations } from '../translations';

interface BetSlipProps {
  selections: Omit<BetSelection, 'status'>[];
  balance: number;
  onRemove: (matchId: string) => void;
  onPlaceBet: (amount: number) => void;
  lang: 'tr' | 'en';
}

const BetSlip: React.FC<BetSlipProps> = ({ selections, balance, onRemove, onPlaceBet, lang }) => {
  const t = translations[lang].slip;
  const [amount, setAmount] = useState<number>(100);

  const totalOdds = selections.reduce((acc, sel) => acc * sel.odds, 1);
  const isInsufficient = amount > balance;

  if (selections.length === 0) {
    return (
      <div className="bg-[#0f172a]/60 border border-white/5 rounded-[2.5rem] p-8 text-center opacity-40">
        <p className="text-[10px] font-black uppercase tracking-widest">{t.empty}</p>
      </div>
    );
  }

  return (
    <div className="bg-[#0f172a]/80 backdrop-blur-3xl border border-emerald-500/30 rounded-[3rem] p-8 shadow-2xl space-y-6 animate-in slide-in-from-right-10 duration-500 sticky top-10">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-black italic uppercase text-emerald-400">{t.title}</h3>
        <span className="bg-emerald-500 text-white text-[9px] font-black px-2 py-1 rounded-lg uppercase">{selections.length}</span>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
        {selections.map(sel => (
          <div key={sel.matchId} className="bg-black/40 p-4 rounded-2xl border border-white/5 relative group">
            <button onClick={() => onRemove(sel.matchId)} className="absolute -right-2 -top-2 w-6 h-6 bg-rose-600 rounded-full text-white text-[10px] opacity-0 group-hover:opacity-100 transition-all shadow-xl">✕</button>
            <p className="text-[9px] font-bold text-slate-500 uppercase italic mb-1">{sel.homeTeam} - {sel.awayTeam}</p>
            <div className="flex justify-between items-center">
               <span className="text-[10px] font-black text-white uppercase">{sel.choice.replace('_', ' ')}</span>
               <span className="text-sm font-black text-purple-400">@{sel.odds.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-6 border-t border-white/5 space-y-4">
        <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase">
           <span>{t.totalOdds}</span>
           <span className="text-xl text-white italic">@{totalOdds.toFixed(2)}</span>
        </div>

        <div className="space-y-2">
           <div className="flex justify-between items-center">
              <label className="text-[9px] font-black text-slate-500 uppercase">{t.stake}</label>
              {isInsufficient && <span className="text-[8px] text-rose-500 font-bold">{t.insufficient}</span>}
           </div>
           <input 
             type="number" 
             value={amount} 
             onChange={e => setAmount(Math.max(1, parseInt(e.target.value) || 0))}
             className={`w-full bg-slate-900 border ${isInsufficient ? 'border-rose-500/50' : 'border-white/5'} rounded-xl p-3 text-sm font-black text-white outline-none focus:border-emerald-500 transition-all`}
           />
        </div>

        <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20 text-center">
           <p className="text-[9px] font-black text-emerald-500 uppercase mb-1">{t.estWin}</p>
           <p className="text-2xl font-black text-white italic">{(amount * totalOdds).toLocaleString('tr-TR', { maximumFractionDigits: 0 })} PTS</p>
        </div>

        <button 
          onClick={() => onPlaceBet(amount)}
          disabled={isInsufficient || selections.length === 0}
          className={`w-full py-5 rounded-[2rem] font-black text-[11px] uppercase tracking-widest transition-all shadow-2xl active:scale-95 ${
            isInsufficient ? 'bg-slate-800 text-slate-600' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
          }`}
        >
          🚀 {t.placeBet}
        </button>
      </div>
    </div>
  );
};

export default BetSlip;
