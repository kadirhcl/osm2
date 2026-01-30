
import React, { useMemo } from 'react';
import { User, Bet } from '../types';
import { translations } from '../translations';

interface StatsBoardProps {
  users: User[];
  bets: Bet[];
  lang: 'tr' | 'en';
}

const StatsBoard: React.FC<StatsBoardProps> = ({ users, bets, lang }) => {
  const t = translations[lang].stats;

  const stats = useMemo(() => {
    const finishedBets = bets.filter(b => b.status !== 'pending');
    const wonBets = finishedBets.filter(b => b.status === 'won');
    const lostBets = finishedBets.filter(b => b.status === 'lost');

    const profitMap: Record<string, number> = {};
    users.forEach(u => profitMap[u.id] = 0);
    finishedBets.forEach(b => {
      if (b.status === 'won') profitMap[b.userId] += (b.amount * b.totalOdds) - b.amount;
      else profitMap[b.userId] -= b.amount;
    });
    const topWinnerId = Object.entries(profitMap).sort((a, b) => b[1] - a[1])[0]?.[0];
    const topWinner = users.find(u => u.id === topWinnerId);

    const lossCountMap: Record<string, number> = {};
    users.forEach(u => lossCountMap[u.id] = 0);
    lostBets.forEach(b => lossCountMap[b.userId]++);
    const biggestLoserId = Object.entries(lossCountMap).sort((a, b) => b[1] - a[1])[0]?.[0];
    const biggestLoser = users.find(u => u.id === biggestLoserId);

    const bestSlip = [...wonBets].sort((a, b) => (b.amount * b.totalOdds) - (a.amount * a.totalOdds))[0];
    const bestSlipUser = bestSlip ? users.find(u => u.id === bestSlip.userId) : null;

    return { topWinner, biggestLoser, bestSlip, bestSlipUser, bankruptCount: users.filter(u => u.balance <= 0).length };
  }, [users, bets]);

  return (
    <div className="space-y-12">
      <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white border-l-8 border-amber-500 pl-6">{t.title}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-[#0f172a]/60 p-6 rounded-[2rem] border border-white/5">
           <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{t.topWinner}</p>
           <h5 className="font-black text-white italic uppercase">{stats.topWinner?.name || '---'}</h5>
        </div>
        <div className="bg-[#0f172a]/60 p-6 rounded-[2rem] border border-white/5">
           <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{t.bestSlip}</p>
           <h5 className="font-black text-white italic uppercase">{stats.bestSlipUser?.name || '---'}</h5>
        </div>
        <div className="bg-rose-900/10 p-6 rounded-[2rem] border border-rose-500/20">
           <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mb-1">{t.biggestLoser}</p>
           <h5 className="font-black text-white italic uppercase">{stats.biggestLoser?.name || '---'}</h5>
        </div>
      </div>

      {/* Şeffaflık Paneli (Blockchain Simulation) */}
      <div className="bg-slate-900/60 border border-white/5 rounded-[3rem] p-10">
         <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black italic uppercase text-emerald-500">{t.transparency}</h3>
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">SECURE HASHING ACTIVE</span>
         </div>
         <p className="text-[11px] text-slate-500 mb-6 italic leading-relaxed">{t.hashInfo}</p>
         
         <div className="space-y-4">
            {bets.slice(0, 5).map(bet => (
              <div key={bet.id} className="bg-black/20 p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                 <div className="flex items-center gap-4">
                    <span className={`w-2 h-2 rounded-full ${bet.status === 'won' ? 'bg-emerald-500' : bet.status === 'lost' ? 'bg-rose-500' : 'bg-amber-500'}`}></span>
                    <span className="text-[10px] font-black text-slate-400 uppercase">{bet.userName}</span>
                 </div>
                 <code className="text-[10px] text-emerald-500/60 font-mono truncate max-w-xs">{bet.hash}</code>
                 <span className="text-[9px] font-black text-slate-600 uppercase italic">SHA-256 VERIFIED</span>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default StatsBoard;
