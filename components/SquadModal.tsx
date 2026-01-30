
import React from 'react';
import { SquadPlayer } from '../types';
import { translations } from '../translations';

interface SquadModalProps {
  teamName: string;
  players: SquadPlayer[];
  logo?: string;
  onClose: () => void;
  lang: 'tr' | 'en';
}

const SquadModal: React.FC<SquadModalProps> = ({ teamName, players, logo, onClose, lang }) => {
  const t = translations[lang].squad;
  
  const avgRating = players.length > 0 
    ? Math.round(players.reduce((sum, p) => sum + p.rating, 0) / players.length)
    : 0;

  const positions = ['GK', 'DF', 'MF', 'FW'];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative overflow-hidden animate-in zoom-in-95">
        <div className="flex justify-between items-start mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl border border-slate-700 p-1 overflow-hidden shadow-xl">
               <img src={logo || `https://api.dicebear.com/7.x/initials/svg?seed=${teamName}`} className="w-full h-full object-cover rounded-xl" alt="L" />
            </div>
            <div>
              <h3 className="text-2xl font-black italic tracking-tighter uppercase leading-none text-white">{teamName}</h3>
              <div className="flex items-center gap-2 mt-2">
                 <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.overall}:</span>
                 <span className="text-emerald-400 font-black text-sm">{avgRating}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-500">✕</button>
        </div>

        <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          {positions.map(pos => {
            const posPlayers = players.filter(p => p.position === pos);
            if (posPlayers.length === 0) return null;
            return (
              <div key={pos} className="space-y-2">
                <h4 className="text-[10px] font-black text-slate-600 bg-slate-950 px-3 py-1 rounded-md w-fit tracking-[0.2em]">{pos}</h4>
                <div className="space-y-1">
                  {posPlayers.map(player => (
                    <div key={player.id} className="flex items-center justify-between p-3 bg-slate-800/40 rounded-xl border border-slate-800">
                      <span className="text-xs font-bold text-slate-200 uppercase">{player.name}</span>
                      <span className="text-xs font-black text-emerald-500">{player.rating}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {players.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-3xl">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">{t.noPlayers}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SquadModal;
