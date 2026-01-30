
import React from 'react';
import { UserMission } from '../types';
import { translations } from '../translations';

interface MissionsBoardProps {
  missions: UserMission[];
  story: string[];
  lang: 'tr' | 'en';
}

const MissionsBoard: React.FC<MissionsBoardProps> = ({ missions, story, lang }) => {
  const t = translations[lang].dna;

  return (
    <div className="space-y-12 animate-in slide-in-from-bottom-12 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-2xl font-black italic uppercase text-white border-l-4 border-emerald-500 pl-4">{t.missions}</h3>
          <div className="grid gap-4">
            {missions.map(m => (
              <div key={m.id} className={`p-6 rounded-3xl border transition-all ${m.status === 'completed' ? 'bg-emerald-500/10 border-emerald-500/30 grayscale' : 'bg-slate-900 border-white/5 hover:border-emerald-500/20'}`}>
                <div className="flex justify-between items-start mb-2">
                   <h5 className="font-black text-sm text-white uppercase">{m.title}</h5>
                   <span className="text-emerald-400 font-black text-[10px]">+{m.reward} PTS</span>
                </div>
                <p className="text-[10px] font-bold text-slate-500 uppercase leading-tight">{m.description}</p>
                {m.status === 'completed' && <span className="text-[8px] font-black text-emerald-500 uppercase mt-4 block">GÖREV TAMAMLANDI ✓</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
           <h3 className="text-2xl font-black italic uppercase text-white border-l-4 border-purple-500 pl-4">{t.story}</h3>
           <div className="bg-[#0f172a] rounded-[2.5rem] border border-white/5 p-8 relative overflow-hidden h-[400px] flex flex-col">
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-gradient-to-t from-[#0f172a] via-transparent to-transparent z-10"></div>
              <div className="space-y-6 overflow-y-auto custom-scrollbar pr-4 relative z-0">
                 {story.map((entry, idx) => (
                   <div key={idx} className="flex gap-4 group">
                      <div className="flex flex-col items-center">
                         <div className="w-2 h-2 rounded-full bg-purple-500 group-last:bg-emerald-500"></div>
                         <div className="flex-1 w-0.5 bg-slate-800 group-last:hidden"></div>
                      </div>
                      <div className="pb-8">
                         <p className="text-[10px] font-bold text-slate-600 uppercase mb-1">HAFTA {idx + 1}</p>
                         <p className="text-[11px] font-black text-slate-200 leading-relaxed uppercase italic">"{entry}"</p>
                      </div>
                   </div>
                 ))}
                 {story.length === 0 && (
                   <p className="text-center py-20 text-slate-600 font-black uppercase text-xs">Macera henüz başlıyor menajer!</p>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MissionsBoard;
