
import React, { useState, useEffect, useMemo } from 'react';
import { User, Bet } from '../types';
import { translations } from '../translations';
import { GoogleGenAI } from "@google/genai";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface SeasonBookProps {
  user: User;
  bets: Bet[];
  lang: 'tr' | 'en';
  onClose: () => void;
}

const SeasonBook: React.FC<SeasonBookProps> = ({ user, bets, lang, onClose }) => {
  const t = translations[lang].book;
  const [aiSummary, setAiSummary] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const userBets = useMemo(() => bets.filter(b => b.userId === user.id && b.status !== 'pending'), [bets, user.id]);

  const stats = useMemo(() => {
    const wins = userBets.filter(b => b.status === 'won');
    const lost90Plus = userBets.filter(b => b.status === 'lost' && b.deathReason?.includes('90+'));
    const bestWin = [...wins].sort((a, b) => (b.amount * b.totalOdds) - (a.amount * a.totalOdds))[0];
    const worstLoss = [...userBets.filter(b => b.status === 'lost')].sort((a, b) => b.amount - a.amount)[0];
    
    let currentBalance = 1000;
    const chartData = userBets.map((b, i) => {
      if (b.status === 'won') currentBalance += (b.amount * b.totalOdds) - b.amount;
      else currentBalance -= b.amount;
      return { index: i + 1, balance: currentBalance };
    });

    return { bestWin, worstLoss, chartData, totalWins: wins.length, lost90Plus: lost90Plus.length };
  }, [userBets]);

  useEffect(() => {
    const fetchSeasonSummary = async () => {
      setLoading(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `
          Write an epic, witty, and slightly mocking season summary for OSM manager ${user.name}.
          Stats: ${userBets.length} bets, ${stats.totalWins} wins, ${stats.lost90Plus} times lost in last minute. 
          Context: Sezon sonu hesaplaşması.
          Language: ${lang === 'tr' ? 'Turkish' : 'English'}.
          Rule: Focus on the drama. Mention 90+ losses if any.
        `;
        const res = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
        setAiSummary(res.text || '');
      } catch (e) {
        setAiSummary('AI şu an çok gülmekten konuşamıyor.');
      }
      setLoading(false);
    };
    fetchSeasonSummary();
  }, [user.id]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-3xl overflow-y-auto pb-20 print:bg-white print:p-0">
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-20 print:space-y-10">
        
        <div className="flex justify-between items-center print:hidden">
          <button onClick={onClose} className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase transition-all">
            ← {t.back}
          </button>
          <button onClick={() => window.print()} className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-2xl text-xs font-black uppercase shadow-xl transition-all">
            📥 {t.downloadPdf}
          </button>
        </div>

        <section className="text-center space-y-8 min-h-[70vh] flex flex-col justify-center border-b-2 border-dashed border-white/10 pb-20 print:border-none">
          <div className="w-32 h-32 bg-rose-600 rounded-[2.5rem] mx-auto flex items-center justify-center text-6xl shadow-[0_0_60px_rgba(225,29,72,0.3)] animate-pulse">🎬</div>
          <h1 className="text-6xl font-black italic tracking-tighter uppercase leading-none text-white print:text-black">{t.title}</h1>
          <p className="text-xl font-bold text-rose-400 tracking-[0.4em] uppercase">{t.subtitle}</p>
          <div className="pt-10">
             <img src={user.avatar} className="w-24 h-24 rounded-full border-4 border-rose-500/30 mx-auto grayscale" />
             <h2 className="text-2xl font-black mt-4 uppercase text-white print:text-black">{user.name}</h2>
          </div>
        </section>

        {/* Utanç Bölümü */}
        <section className="bg-rose-950/20 p-12 rounded-[4rem] border-2 border-rose-500/20">
           <h3 className="text-3xl font-black italic uppercase text-rose-500 mb-8">{t.shameSection}</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-black/40 p-8 rounded-3xl border border-white/5">
                 <p className="text-[10px] font-black text-slate-500 uppercase mb-2">90+ HAYAL KIRIKLIĞI</p>
                 <p className="text-4xl font-black text-rose-500">{stats.lost90Plus} KEZ</p>
                 <p className="text-[9px] font-bold text-slate-600 uppercase mt-2">DÜNYANIN EN ŞANSSIZ ADAMI</p>
              </div>
              <div className="bg-black/40 p-8 rounded-3xl border border-white/5">
                 <p className="text-[10px] font-black text-slate-500 uppercase mb-2">EN BÜYÜK FACİA</p>
                 <p className="text-4xl font-black text-rose-600">-{stats.worstLoss?.amount || 0} PTS</p>
                 <p className="text-[9px] font-bold text-slate-600 uppercase mt-2">SERVETİNİ SAHADA BIRAKTI</p>
              </div>
           </div>
        </section>

        <section className="bg-slate-900/40 p-12 rounded-[4rem] border border-white/5">
           <div className="flex items-center gap-6 mb-8">
              <span className="text-5xl">🧠</span>
              <h3 className="text-3xl font-black italic uppercase text-emerald-400">{t.aiSummary}</h3>
           </div>
           
           <div className="relative">
              {loading ? (
                <div className="h-20 bg-white/5 animate-pulse rounded-2xl w-full"></div>
              ) : (
                <div className="text-xl font-medium text-slate-300 leading-relaxed italic print:text-black">
                   "{aiSummary}"
                </div>
              )}
           </div>
        </section>

        <footer className="text-center py-20 border-t border-white/5">
           <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em]">{t.footer}</p>
        </footer>
      </div>
    </div>
  );
};

export default SeasonBook;
