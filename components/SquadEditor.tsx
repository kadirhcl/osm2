
import React, { useState, useEffect } from 'react';
import { SquadPlayer } from '../types';
import { translations } from '../translations';

interface SquadEditorProps {
  teamId: string;
  teamName: string;
  players: SquadPlayer[];
  onSave: (players: SquadPlayer[]) => void;
  lang: 'tr' | 'en';
}

const SquadEditor: React.FC<SquadEditorProps> = ({ teamId, teamName, players, onSave, lang }) => {
  const t = translations[lang].squad;
  const at = translations[lang].admin;
  const [editablePlayers, setEditablePlayers] = useState<SquadPlayer[]>([]);

  // teamId değiştiğinde (Admin farklı takım seçtiğinde) state'i güncelle
  useEffect(() => {
    setEditablePlayers(players.length > 0 ? [...players] : []);
  }, [players, teamId]);

  const addPlayerRow = () => {
    setEditablePlayers([...editablePlayers, { id: `p-${Date.now()}`, name: '', position: 'FW', rating: 70 }]);
  };

  const removePlayer = (id: string) => {
    setEditablePlayers(prev => prev.filter(p => p.id !== id));
  };

  const updatePlayer = (id: string, field: keyof SquadPlayer, value: any) => {
    setEditablePlayers(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
        <div className="flex items-center gap-6">
           <div className="w-16 h-16 bg-emerald-600/20 rounded-[2rem] flex items-center justify-center text-3xl border border-emerald-500/30">📋</div>
           <div>
              <h2 className="text-3xl font-black italic uppercase text-white tracking-tighter leading-none">{teamName}</h2>
              <p className="text-[10px] font-black tracking-widest text-emerald-500 uppercase mt-2">{t.manageTitle}</p>
           </div>
        </div>
        <div className="flex gap-4">
           <button onClick={addPlayerRow} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-8 py-4 rounded-2xl text-[10px] font-black uppercase transition-all">✚ {at.addPlayer}</button>
           <button onClick={() => onSave(editablePlayers)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-10 py-4 rounded-2xl text-[10px] font-black uppercase shadow-lg transition-all active:scale-95">{at.saveSquad}</button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-3 px-6 mb-4 hidden lg:grid">
         <div className="col-span-1 text-[9px] font-black text-slate-600 uppercase text-center">#</div>
         <div className="col-span-6 text-[9px] font-black text-slate-600 uppercase">OYUNCU ADI</div>
         <div className="col-span-2 text-[9px] font-black text-slate-600 uppercase text-center">POZİSYON</div>
         <div className="col-span-2 text-[9px] font-black text-slate-600 uppercase text-center">GÜÇ (0-100)</div>
         <div className="col-span-1"></div>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
         {editablePlayers.map((player, idx) => (
           <div key={player.id} className="grid grid-cols-12 gap-4 items-center bg-black/40 p-4 rounded-2xl border border-white/5 group hover:border-emerald-500/30 transition-all">
              <span className="col-span-1 text-[11px] font-black text-slate-700 text-center">{idx + 1}</span>
              <div className="col-span-6">
                 <input 
                   type="text" 
                   placeholder={at.playerName} 
                   value={player.name} 
                   onChange={e => updatePlayer(player.id, 'name', e.target.value)}
                   className="w-full bg-slate-900 border border-white/5 rounded-xl p-3 text-[10px] font-black uppercase outline-none focus:border-emerald-500 text-white"
                 />
              </div>
              <div className="col-span-2">
                 <select 
                   value={player.position} 
                   onChange={e => updatePlayer(player.id, 'position', e.target.value)}
                   className="w-full bg-slate-900 border border-white/5 rounded-xl p-3 text-[10px] font-black outline-none appearance-none text-center text-slate-300"
                 >
                   {['GK', 'DF', 'MF', 'FW'].map(pos => <option key={pos} value={pos}>{pos}</option>)}
                 </select>
              </div>
              <div className="col-span-2">
                 <input 
                   type="number" 
                   value={player.rating} 
                   min="1"
                   max="120"
                   onChange={e => updatePlayer(player.id, 'rating', parseInt(e.target.value) || 0)}
                   className="w-full bg-slate-900 border border-white/5 rounded-xl p-3 text-[10px] font-black text-center text-emerald-400 outline-none"
                 />
              </div>
              <div className="col-span-1 text-center">
                 <button onClick={() => removePlayer(player.id)} className="w-8 h-8 flex items-center justify-center text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all">✕</button>
              </div>
           </div>
         ))}
         {editablePlayers.length === 0 && (
           <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-3xl opacity-20">
              <p className="text-[10px] font-black uppercase tracking-widest">{t.noPlayers}</p>
           </div>
         )}
      </div>
    </div>
  );
};

export default SquadEditor;
