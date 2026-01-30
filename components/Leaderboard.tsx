
import React from 'react';
import { User } from '../types';
import { translations } from '../translations';

interface LeaderboardProps {
  users: User[];
  lang: 'tr' | 'en';
}

const Leaderboard: React.FC<LeaderboardProps> = ({ users, lang }) => {
  const sortedUsers = [...users].sort((a, b) => b.balance - a.balance);
  const t = translations[lang].leaderboard;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative">
      <div className="p-6 bg-slate-800/30 border-b border-slate-800">
        <h3 className="font-black text-sm flex items-center gap-3 tracking-[0.2em] uppercase italic">
          <span className="text-xl">🏆</span> {t.title}
        </h3>
      </div>
      <div className="divide-y divide-slate-800/50">
        {sortedUsers.map((user, index) => {
          const isTop3 = index < 3;
          const rankColor = index === 0 ? 'text-yellow-400' : index === 1 ? 'text-slate-300' : index === 2 ? 'text-amber-600' : 'text-slate-600';
          const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null;
          
          return (
            <div key={user.id} className={`p-5 flex items-center gap-4 hover:bg-slate-800/40 transition-all group ${user.isBankrupt ? 'opacity-60 grayscale' : ''}`}>
              <span className={`font-black w-6 text-xs text-center ${rankColor}`}>{medal || index + 1}</span>
              <div className="relative">
                <img src={user.avatar} alt={user.name} className={`w-12 h-12 rounded-2xl border-2 object-cover shadow-lg ${isTop3 ? 'border-emerald-500/50' : 'border-slate-800'} ${user.isBankrupt ? 'border-rose-500/40' : ''}`} />
                {user.isBankrupt && <span className="absolute -bottom-1 -right-1 bg-rose-600 text-white text-[7px] font-black px-1 rounded-sm shadow-xl">İFLAS</span>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-black text-sm truncate uppercase tracking-tighter">{user.name}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{user.totalBets} {t.coupons}</p>
              </div>
              <div className="text-right shrink-0">
                <p className={`${user.isBankrupt ? 'text-rose-500' : 'text-emerald-400'} font-black text-sm tracking-tight`}>
                  {user.balance.toLocaleString()} <span className="text-[9px] text-emerald-600">PTS</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="p-4 bg-slate-950/50 text-center">
        <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.3em]">{t.footer}</p>
      </div>
    </div>
  );
};

export default Leaderboard;
