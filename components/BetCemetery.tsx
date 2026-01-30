
import React, { useState, useMemo } from 'react';
import { Bet, User } from '../types';
import { translations } from '../translations';

interface BetCemeteryProps {
  bets: Bet[];
  users: User[];
  lang: 'tr' | 'en';
}

const BetCemetery: React.FC<BetCemeteryProps> = ({ bets, users, lang }) => {
  const t = translations[lang].cemetery;
  const [selectedBet, setSelectedBet] = useState<Bet | null>(null);
  
  const lostBets = useMemo(() => bets.filter(b => b.status === 'lost'), [bets]);
  
  const gravediggerChief = useMemo(() => {
    const counts: Record<string, number> = {};
    lostBets.forEach(b => { counts[b.userId] = (counts[b.userId] || 0) + 1; });
    const chiefId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    return users.find(u => u.id === chiefId);
  }, [lostBets, users]);

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black italic uppercase tracking-tighter text-slate-700 mb-2">{t.title}</h2>
        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.5em]">{t.subtitle}</p>
      </div>

      {gravediggerChief && (
        <div className="bg-rose-950/20 border-2 border-rose-500/20 rounded-[3rem] p-10 flex flex-col md:flex-row items-center justify-between max-w-3xl mx-auto shadow-[0_0_80px_rgba(244,63,94,0.15)] relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 blur-[100px] pointer-events-none"></div>
           <div className="flex items-center gap-8 relative z-10">
              <div className="relative">
                <img src={gravediggerChief.avatar} className="w-24 h-24 rounded-3xl grayscale border-4 border-rose-500/40 shadow-2xl" />
                <span className="absolute -top-3 -right-3 text-4xl">💀</span>
              </div>
              <div>
                 <p className="text-[12px] font-black text-rose-500 uppercase tracking-[0.3em] mb-2">{t.gravedigger}</p>
                 <h4 className="text-3xl font-black text-white uppercase italic leading-none">{gravediggerChief.name}</h4>
                 <p className="text-[10px] text-slate-500 font-bold uppercase mt-3 tracking-widest">{lostBets.filter(b => b.userId === gravediggerChief.id).length} KUPON GÖMÜLDÜ</p>
              </div>
           </div>
           <span className="text-8xl opacity-20 grayscale group-hover:grayscale-0 transition-all cursor-default">⚰️</span>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-10">
        {lostBets.map(bet => (
          <div 
            key={bet.id} 
            onClick={() => setSelectedBet(bet)}
            className="relative group perspective-1000 cursor-pointer"
          >
             <div className="bg-slate-900 border-x-[12px] border-t-[12px] border-slate-800 rounded-t-[5rem] h-56 w-full p-8 flex flex-col items-center justify-center text-center space-y-4 shadow-2xl transition-all group-hover:-translate-y-4 group-hover:shadow-rose-500/10">
                <span className="text-slate-700 font-black text-[12px] uppercase tracking-widest">R.I.P</span>
                <div className="w-12 h-12 bg-slate-950 rounded-2xl flex items-center justify-center border border-white/5 overflow-hidden">
                   <img src={users.find(u => u.id === bet.userId)?.avatar} className="w-full h-full object-cover opacity-50" />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase leading-none tracking-tighter">{bet.userName}</p>
                <div className="w-10 h-0.5 bg-slate-800"></div>
                <p className="text-[9px] font-bold text-rose-600 uppercase italic line-clamp-2">"{bet.deathReason || t.deathReasons[Math.floor(Math.random() * t.deathReasons.length)]}"</p>
             </div>
             <div className="h-5 bg-slate-950 rounded-b-2xl border-x-[12px] border-slate-900 mx-auto w-[92%] shadow-2xl"></div>
          </div>
        ))}
      </div>

      {/* Death Certificate Modal */}
      {selectedBet && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-2xl animate-in fade-in duration-300">
           <div className="bg-slate-900 border-4 border-rose-500/20 p-12 rounded-[4rem] max-w-xl w-full shadow-[0_0_100px_rgba(244,63,94,0.2)] relative animate-in zoom-in-95">
              <button onClick={() => setSelectedBet(null)} className="absolute top-8 right-8 text-slate-500 hover:text-white text-2xl font-black">✕</button>
              
              <div className="text-center space-y-2 mb-10">
                 <h3 className="text-4xl font-black italic uppercase text-rose-500 tracking-tighter">{t.deathCertificate}</h3>
                 <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.4em]">HAŞMETLİ MEZARCI BAŞI ONAYLI</p>
              </div>

              <div className="space-y-6 border-y border-white/5 py-8 my-8">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">MERHUM:</span>
                    <span className="text-xl font-black text-white italic uppercase">{selectedBet.userName}</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">KAYIP TUTARI:</span>
                    <span className="text-xl font-black text-rose-500 italic">-{selectedBet.amount} PTS</span>
                 </div>
                 <div className="bg-black/40 p-6 rounded-3xl border border-white/5">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">{t.buriedBy}</p>
                    <div className="flex flex-col gap-2">
                       {selectedBet.selections.map((sel, i) => (
                          <div key={i} className={`flex justify-between text-[11px] font-black ${sel.status === 'lost' ? 'text-rose-500' : 'text-slate-500 opacity-50'}`}>
                             <span>{sel.homeTeam} - {sel.awayTeam}</span>
                             <span>{sel.choice.toUpperCase()} (@{sel.odds.toFixed(2)})</span>
                          </div>
                       ))}
                    </div>
                 </div>
                 <div className="bg-rose-500/5 p-6 rounded-3xl border border-rose-500/20 italic">
                    <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-2">{t.lastWords}</p>
                    <p className="text-xs font-medium text-slate-300 leading-relaxed">"Bazı riskler vardır, bedeli sadece PTS değil, gece uykusudur. Bu kuponu yapan arkadaşın OSM'yi silip dama oynamasını tavsiye ediyoruz."</p>
                 </div>
              </div>

              <button 
                onClick={() => setSelectedBet(null)}
                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-black py-5 rounded-[2rem] text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95"
              >
                TOPRAĞI BOL OLSUN
              </button>
           </div>
        </div>
      )}

      {lostBets.length === 0 && (
        <div className="py-20 text-center opacity-20">
           <span className="text-8xl block mb-6 animate-bounce">👻</span>
           <p className="font-black uppercase tracking-[0.5em]">Henüz Kimse Gömülmedi...</p>
        </div>
      )}
    </div>
  );
};

export default BetCemetery;
