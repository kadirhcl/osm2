
import React from 'react';
import { Bet } from '../types';
import { translations } from '../translations';

interface MyBetsProps {
  bets: Bet[];
  onShare: (betId: string) => void;
  lang: 'tr' | 'en';
}

const MyBets: React.FC<MyBetsProps> = ({ bets, onShare, lang }) => {
  const t = translations[lang].social;
  const h = translations[lang].nav;

  const sortedBets = [...bets].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-6">
         <div className="w-16 h-16 bg-slate-800 rounded-[2rem] flex items-center justify-center text-3xl shadow-2xl">📑</div>
         <div>
            <h2 className="text-4xl font-black italic uppercase text-white tracking-tighter leading-none">{h.history}</h2>
            <p className="text-[10px] font-black tracking-widest text-slate-500 uppercase mt-2">ACTIVE & PAST SLIPS</p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {sortedBets.map(bet => (
          <div key={bet.id} className={`relative bg-[#0f172a]/60 border-2 rounded-[3rem] p-8 transition-all overflow-hidden ${
            bet.status === 'won' ? 'border-emerald-500/30' : 
            bet.status === 'lost' ? 'border-rose-500/30' : 'border-white/5'
          }`}>
             <div className="flex justify-between items-center mb-6">
                <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase italic tracking-widest ${
                  bet.status === 'won' ? 'bg-emerald-500/20 text-emerald-400' : 
                  bet.status === 'lost' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-500'
                }`}>
                  {bet.status.toUpperCase()}
                </span>
                <span className="text-[9px] font-black text-slate-600 uppercase italic">W{bet.selections[0].matchId.substring(0,2)} • {new Date(bet.timestamp).toLocaleDateString()}</span>
             </div>

             <div className="space-y-3 mb-8">
                {bet.selections.map((sel, idx) => (
                   <div key={idx} className="bg-black/40 p-3 rounded-2xl border border-white/5">
                      <p className="text-[10px] font-bold text-slate-500 uppercase mb-1 italic">{sel.homeTeam} - {sel.awayTeam}</p>
                      <div className="flex justify-between items-center font-black italic">
                         <span className="text-[11px] text-white uppercase">{sel.choice.replace('_', ' ')}</span>
                         <span className="text-[11px] text-purple-400">@{sel.odds.toFixed(2)}</span>
                      </div>
                   </div>
                ))}
             </div>

             <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <div>
                   <p className="text-[9px] font-black text-slate-600 uppercase mb-1">TOTAL ODDS</p>
                   <p className="text-xl font-black text-purple-400 italic">@{bet.totalOdds.toFixed(2)}</p>
                </div>
                <div className="text-right">
                   <p className="text-[9px] font-black text-slate-600 uppercase mb-1">STAKE</p>
                   <p className="text-xl font-black text-emerald-400 italic">{bet.amount} PTS</p>
                </div>
             </div>

             <div className="mt-6">
                {!bet.isPublic ? (
                  <button 
                    onClick={() => onShare(bet.id)}
                    className="w-full bg-slate-800 hover:bg-purple-600 hover:text-white text-slate-400 font-black py-4 rounded-2xl text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95"
                  >
                    🚀 {t.shareBtn}
                  </button>
                ) : (
                  <div className="w-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-center py-4 rounded-2xl text-[10px] font-black uppercase italic tracking-widest">
                    ✓ {lang === 'tr' ? 'TRİBÜNDE PAYLAŞILDI' : 'SHARED ON TRIBUNE'}
                  </div>
                )}
             </div>
          </div>
        ))}

        {sortedBets.length === 0 && (
          <div className="col-span-full py-40 text-center opacity-20 border-2 border-dashed border-white/5 rounded-[4rem]">
             <span className="text-6xl block mb-6">📝</span>
             <p className="font-black uppercase tracking-[0.5em] text-sm">Cebinde Kupon Yok Menajer!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBets;
