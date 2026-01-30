
import React from 'react';
import { ManagerCard } from '../types';
import { translations } from '../translations';

const ALL_CARDS: ManagerCard[] = [
  { id: 'c1', name: 'Derby Expert', description: 'Derbi maçlarda %10 boost verir.', boost: 1.1, type: 'DERBY', rarity: 'RARE' },
  { id: 'c2', name: 'Away Wolf', description: 'Deplasman galibiyetlerinde %5 boost.', boost: 1.05, type: 'AWAY', rarity: 'COMMON' },
  { id: 'c3', name: 'Legendary Streak', description: 'Kombine kuponlarda %20 ekstra puan!', boost: 1.2, type: 'STREAK', rarity: 'LEGENDARY' },
];

interface CardInventoryProps {
  userCardIds: string[];
  lang: 'tr' | 'en';
}

const CardInventory: React.FC<CardInventoryProps> = ({ userCardIds, lang }) => {
  const t = translations[lang].cards;
  const userCards = ALL_CARDS.filter(c => userCardIds.includes(c.id));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-black italic uppercase text-white border-l-4 border-emerald-500 pl-4">{t.title}</h3>
        <button className="bg-amber-600 hover:bg-amber-500 px-4 py-2 rounded-xl text-[9px] font-black uppercase text-white shadow-lg transition-all active:scale-95">
          {t.pull}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {userCards.map(card => (
          <div key={card.id} className={`relative overflow-hidden group p-6 rounded-[2rem] border-2 transition-all hover:scale-105 ${
            card.rarity === 'LEGENDARY' ? 'border-amber-500 bg-amber-500/5 shadow-[0_0_30px_rgba(245,158,11,0.2)]' :
            card.rarity === 'RARE' ? 'border-purple-500 bg-purple-500/5' : 'border-slate-700 bg-slate-800/20'
          }`}>
            <div className={`absolute -top-4 -right-4 w-20 h-20 rotate-12 blur-2xl opacity-20 ${
               card.rarity === 'LEGENDARY' ? 'bg-amber-400' : 'bg-slate-400'
            }`}></div>
            <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-md mb-4 block w-fit ${
              card.rarity === 'LEGENDARY' ? 'bg-amber-500 text-white' : 'bg-slate-700 text-slate-400'
            }`}>{t.rarity[card.rarity.toLowerCase() as keyof typeof t.rarity]}</span>
            <h5 className="font-black text-lg uppercase italic text-white mb-2">{card.name}</h5>
            <p className="text-[10px] font-bold text-slate-500 leading-tight uppercase">{card.description}</p>
            <div className="mt-4 flex items-center justify-between">
               <span className="text-xl font-black text-emerald-400">x{card.boost.toFixed(2)}</span>
               <div className="text-2xl grayscale group-hover:grayscale-0 transition-all">🃏</div>
            </div>
          </div>
        ))}
        {userCards.length === 0 && (
          <div className="col-span-full py-20 bg-slate-900/40 border-2 border-dashed border-slate-800 rounded-[3rem] text-center">
             <span className="text-4xl opacity-20 block mb-4">🗃️</span>
             <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Envanterin Boş Menajer!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CardInventory;
