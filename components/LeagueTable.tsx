
import React from 'react';
import { LeagueTeam } from '../types';
import { translations } from '../translations';

interface LeagueTableProps {
  teams: LeagueTeam[];
  lang: 'tr' | 'en';
}

const LeagueTable: React.FC<LeagueTableProps> = ({ teams, lang }) => {
  const t = translations[lang].table;
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return b.gd - a.gd;
  });

  return (
    <div className="bg-[#0f172a]/80 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-8 shadow-2xl animate-in fade-in zoom-in duration-500 overflow-x-auto">
      <div className="flex items-center gap-6 mb-10">
         <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-2xl shadow-lg">📈</div>
         <h2 className="text-3xl font-black italic uppercase text-white tracking-tighter">{t.title}</h2>
      </div>

      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="border-b border-white/5">
            <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">#</th>
            <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.team}</th>
            <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">{t.p}</th>
            <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">{t.w}</th>
            <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">{t.d}</th>
            <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">{t.l}</th>
            <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">{t.gf}</th>
            <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">{t.ga}</th>
            <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">{t.gd}</th>
            <th className="py-4 px-4 text-[10px] font-black text-emerald-500 uppercase tracking-widest text-center">{t.pts}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {sortedTeams.map((team, index) => (
            <tr key={team.id} className="group hover:bg-white/5 transition-all">
              <td className="py-5 px-4 text-center">
                 <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black ${
                   index < 4 ? 'bg-emerald-500/20 text-emerald-400' : 
                   index >= sortedTeams.length - 3 ? 'bg-rose-500/20 text-rose-400' : 
                   'text-slate-500'
                 }`}>
                   {index + 1}
                 </div>
              </td>
              <td className="py-5 px-4">
                 <div className="flex items-center gap-4">
                    <img 
                      src={team.logo || `https://api.dicebear.com/7.x/initials/svg?seed=${team.name}`} 
                      className="w-8 h-8 rounded-lg border border-white/5 p-1 bg-black/20" 
                      alt="logo" 
                    />
                    <span className="font-black text-sm text-slate-200 uppercase tracking-tighter italic">{team.name}</span>
                 </div>
              </td>
              <td className="py-5 px-4 text-center text-sm font-bold text-slate-400">{team.played}</td>
              <td className="py-5 px-4 text-center text-sm font-bold text-slate-200">{team.won}</td>
              <td className="py-5 px-4 text-center text-sm font-bold text-slate-200">{team.drawn}</td>
              <td className="py-5 px-4 text-center text-sm font-bold text-slate-200">{team.lost}</td>
              <td className="py-5 px-4 text-center text-sm font-bold text-slate-400">{team.gf}</td>
              <td className="py-5 px-4 text-center text-sm font-bold text-slate-400">{team.ga}</td>
              <td className="py-5 px-4 text-center text-sm font-black text-slate-400">{team.gd > 0 ? `+${team.gd}` : team.gd}</td>
              <td className="py-5 px-4 text-center">
                 <span className="text-base font-black text-emerald-400 italic">{team.points}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="mt-10 flex gap-6">
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            <span className="text-[9px] font-black text-slate-500 uppercase">UEFA Champions League</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-rose-500 rounded-full"></div>
            <span className="text-[9px] font-black text-slate-500 uppercase">Relegation</span>
         </div>
      </div>
    </div>
  );
};

export default LeagueTable;
