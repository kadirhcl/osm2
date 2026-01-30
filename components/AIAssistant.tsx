
import React, { useState, useEffect } from 'react';
import { User, Bet, StrategyProfile } from '../types';
import { translations } from '../translations';
import { GoogleGenAI } from "@google/genai";

interface AIAssistantProps {
  user: User;
  bets: Bet[];
  lang: 'tr' | 'en';
}

const AIAssistant: React.FC<AIAssistantProps> = ({ user, bets, lang }) => {
  const [advice, setAdvice] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const t = translations[lang].ai;

  useEffect(() => {
    if (!user) return;

    const fetchAIAdvice = async () => {
      setLoading(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const historySummary = bets
          .filter(b => b.userId === user.id)
          .slice(-10)
          .map(b => `${b.amount} PTS on @${b.totalOdds.toFixed(2)} - ${b.status}`)
          .join(', ');

        const prompt = `
          You are "Zeki", a smart AI betting coach for Online Soccer Manager league.
          User: ${user.name}. Balance: ${user.balance}. Strategy: ${user.strategy}.
          History: ${historySummary || 'No bets yet'}.
          Language: ${lang === 'tr' ? 'Turkish' : 'English'}.
          Rule: 2 sentences. Be witty, encouraging or warning. If 5 losses in a row, warn about TILT.
        `;

        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt,
        });

        setAdvice(response.text || t.welcome);
      } catch (e) {
        setAdvice(t.welcome);
      }
      setLoading(false);
    };

    fetchAIAdvice();
  }, [user?.id, user?.strategy, bets.length, lang, t.welcome]);

  if (!user) return null;

  const strategyColors: Record<StrategyProfile, string> = {
    SAFE: 'text-blue-400 border-blue-500/30 bg-blue-500/5',
    BALANCED: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5',
    AGGRESSIVE: 'text-rose-400 border-rose-500/30 bg-rose-500/5'
  };

  return (
    <div className={`p-6 rounded-[2.5rem] border backdrop-blur-3xl transition-all duration-700 ${strategyColors[user.strategy] || strategyColors['BALANCED']} animate-in slide-in-from-right-8`}>
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl animate-bounce shadow-2xl shadow-current">🧠</div>
        <div>
          <h4 className="font-black text-[12px] uppercase italic tracking-widest">{t.assistantName}</h4>
          <p className="text-[9px] font-bold opacity-60 uppercase">{user.strategy} PROFILE ACTIVE</p>
        </div>
      </div>
      <div className="relative">
        {loading ? (
          <div className="flex gap-1 items-center h-12">
            <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"></div>
            <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:0.2s] text-current"></div>
            <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:0.4s] text-current"></div>
          </div>
        ) : (
          <p className="text-[11px] font-black italic leading-relaxed opacity-90">"{advice}"</p>
        )}
      </div>
      
      {user.isBankrupt && (
        <div className="mt-4 p-3 bg-rose-600/20 border border-rose-500/40 rounded-xl text-[9px] font-black text-rose-400 uppercase text-center animate-pulse">
          ⚠️ {t.tiltWarning}
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
