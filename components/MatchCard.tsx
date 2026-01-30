
import React, { useState, useMemo } from 'react';
import { Match, MatchStatus, SquadPlayer, LeagueTeam } from '../types';
import { translations } from '../translations';
import { GoogleGenAI } from "@google/genai";
import SquadModal from './SquadModal';

interface MatchCardProps {
  match: Match;
  onAddToSlip: (selection: { matchId: string, homeTeam: string, awayTeam: string, type: '1x2' | 'over_under' | 'first_scorer', choice: string, odds: number }) => void;
  isInSlip: (matchId: string) => boolean;
  lang: 'tr' | 'en';
  teamsData?: Record<string, SquadPlayer[]>;
  leagueTeams?: LeagueTeam[];
  teamLogos?: Record<string, string>;
  onComment: (matchId: string, comment: string) => void;
}

const MatchCard: React.FC<MatchCardProps> = ({ match, onAddToSlip, isInSlip, lang, teamsData = {}, leagueTeams = [], teamLogos = {}, onComment }) => {
  const t = translations[lang].fixtures;
  const [scenario, setScenario] = useState<string>('');
  const [loadingScenario, setLoadingScenario] = useState(false);
  const [showSquad, setShowSquad] = useState<'home' | 'away' | null>(null);
  const [showExtras, setShowExtras] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  // Kadro Güçlerini Dinamik Hesapla
  const squadStats = useMemo(() => {
    const homeTeamId = leagueTeams.find(lt => lt.name === match.homeTeam)?.id;
    const awayTeamId = leagueTeams.find(lt => lt.name === match.awayTeam)?.id;

    const homePlayers = homeTeamId ? (teamsData[homeTeamId] || []) : [];
    const awayPlayers = awayTeamId ? (teamsData[awayTeamId] || []) : [];

    const homeAvg = homePlayers.length > 0 ? homePlayers.reduce((sum, p) => sum + p.rating, 0) / homePlayers.length : 70;
    const awayAvg = awayPlayers.length > 0 ? awayPlayers.reduce((sum, p) => sum + p.rating, 0) / awayPlayers.length : 70;

    const total = homeAvg + awayAvg;
    const homePercent = (homeAvg / total) * 100;
    const awayPercent = 100 - homePercent;

    return { 
      homeAvg: Math.round(homeAvg), 
      awayAvg: Math.round(awayAvg), 
      homePercent, 
      awayPercent,
      homePlayers,
      awayPlayers
    };
  }, [teamsData, leagueTeams, match]);

  const generateScenario = async () => {
    setLoadingScenario(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Match: ${match.homeTeam} vs ${match.awayTeam}. Odds: MS1 ${match.odds.home}, MSX ${match.odds.draw}, MS2 ${match.odds.away}. Generate a 2-sentence crazy betting scenario. Language: ${lang === 'tr' ? 'Turkish' : 'English'}.`;
      const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
      setScenario(response.text || '');
    } catch (e) { setScenario(t.scenarios.error); }
    setLoadingScenario(false);
  };

  const isLocked = match.isLocked || new Date(match.date) <= new Date();

  return (
    <div className={`group relative bg-[#0f172a]/50 backdrop-blur-3xl border ${isInSlip(match.id) ? 'border-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.15)]' : 'border-white/5'} rounded-[3rem] p-8 transition-all hover:border-purple-500/30 overflow-hidden`}>
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
           <div className={`w-2 h-2 rounded-full animate-pulse ${match.status === MatchStatus.UPCOMING ? (isLocked ? 'bg-rose-500' : 'bg-emerald-500') : 'bg-slate-700'}`}></div>
           <span className="text-[10px] font-black text-slate-500 tracking-widest uppercase italic">WEEK {match.week}</span>
        </div>
        <button onClick={() => setShowDetails(!showDetails)} className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-500 flex items-center gap-2">
           <span className="text-[9px] font-black uppercase tracking-widest">{showDetails ? '✕' : 'ℹ ' + t.matchDetails}</span>
        </button>
      </div>

      <div className="flex items-center justify-between mb-6 px-4">
        <div className="flex flex-col items-center gap-3 cursor-pointer" onClick={() => setShowSquad('home')}>
           <img src={teamLogos?.[match.homeTeam] || `https://api.dicebear.com/7.x/initials/svg?seed=${match.homeTeam}`} className="w-16 h-16 rounded-2xl border-2 border-white/5 p-1" />
           <span className="font-black text-[10px] uppercase text-slate-200">{match.homeTeam}</span>
           <span className="text-[9px] font-black text-emerald-500">{squadStats.homeAvg} PWR</span>
        </div>
        <div className="text-xl font-black text-slate-700 italic">VS</div>
        <div className="flex flex-col items-center gap-3 cursor-pointer" onClick={() => setShowSquad('away')}>
           <img src={teamLogos?.[match.awayTeam] || `https://api.dicebear.com/7.x/initials/svg?seed=${match.awayTeam}`} className="w-16 h-16 rounded-2xl border-2 border-white/5 p-1" />
           <span className="font-black text-[10px] uppercase text-slate-200">{match.awayTeam}</span>
           <span className="text-[9px] font-black text-rose-500">{squadStats.awayAvg} PWR</span>
        </div>
      </div>

      {/* Kadro Gücü Karşılaştırması */}
      <div className="px-6 mb-10">
         <div className="flex justify-between text-[8px] font-black text-slate-600 uppercase mb-1">
            <span>SQUAD POWER</span>
            <span>MATCHUP</span>
         </div>
         <div className="h-1.5 w-full bg-slate-900 rounded-full flex overflow-hidden border border-white/5">
            <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${squadStats.homePercent}%` }}></div>
            <div className="h-full bg-rose-500 transition-all duration-1000" style={{ width: `${squadStats.awayPercent}%` }}></div>
         </div>
      </div>

      {showDetails && (
        <div className="mb-8 p-6 bg-slate-950/50 rounded-3xl border border-white/5 animate-in slide-in-from-top-4 duration-300">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-xl">🏟️</span>
              <div>
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{t.stadium}</p>
                <p className="text-[11px] font-bold text-white uppercase italic">{match.stadium || '---'}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xl">⚖️</span>
              <div>
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{t.referee}</p>
                <p className="text-[11px] font-bold text-white uppercase italic">{match.referee || '---'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {match.status === MatchStatus.FINISHED && (
        <div className="text-center mb-6">
           <div className="inline-block bg-emerald-500/10 border border-emerald-500/20 px-6 py-2 rounded-2xl">
              <span className="text-2xl font-black text-emerald-400 italic">{match.homeScore} : {match.awayScore}</span>
           </div>
           {match.firstScorer && <p className="text-[9px] font-black text-emerald-500 uppercase mt-2 italic">⚽ Goal: {match.firstScorer}</p>}
           {match.lastMinuteEvent && <p className="text-[9px] font-black text-rose-500 uppercase mt-1 animate-pulse">🔥 {match.lastMinuteEvent}</p>}
        </div>
      )}

      {match.status === MatchStatus.UPCOMING && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
             {(['home', 'draw', 'away'] as const).map(choice => (
               <button key={choice} disabled={isLocked} onClick={() => onAddToSlip({ matchId: match.id, homeTeam: match.homeTeam, awayTeam: match.awayTeam, type: '1x2', choice, odds: match.odds[choice] })} className={`py-4 rounded-2xl border transition-all ${isLocked ? 'opacity-20' : 'bg-slate-900/80 border-white/5 hover:border-emerald-500/50 hover:bg-emerald-500/5'}`}>
                  <span className="block text-[8px] font-black text-slate-500 uppercase mb-1">{choice === 'home' ? 'MS 1' : choice === 'draw' ? 'MS X' : 'MS 2'}</span>
                  <span className="text-lg font-black text-white italic">@{match.odds[choice].toFixed(2)}</span>
               </button>
             ))}
          </div>

          <button onClick={() => setShowExtras(!showExtras)} className="w-full py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest border-y border-white/5 hover:text-purple-400 transition-colors">
            {showExtras ? '▼ ' + t.extraBets : '▶ ' + t.extraBets}
          </button>

          {showExtras && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              <div className="grid grid-cols-2 gap-3">
                <button disabled={isLocked} onClick={() => onAddToSlip({ matchId: match.id, homeTeam: match.homeTeam, awayTeam: match.awayTeam, type: 'over_under', choice: 'over', odds: match.odds.over25 || 1.85 })} className="p-3 bg-slate-900 border border-white/5 rounded-2xl flex flex-col items-center hover:border-rose-500/40 transition-all">
                   <span className="text-[8px] font-black text-slate-500 mb-1">{t.over25}</span>
                   <span className="text-sm font-black text-rose-500">@{match.odds.over25 || 1.85}</span>
                </button>
                <button disabled={isLocked} onClick={() => onAddToSlip({ matchId: match.id, homeTeam: match.homeTeam, awayTeam: match.awayTeam, type: 'over_under', choice: 'under', odds: match.odds.under25 || 1.85 })} className="p-3 bg-slate-900 border border-white/5 rounded-2xl flex flex-col items-center hover:border-emerald-500/40 transition-all">
                   <span className="text-[8px] font-black text-slate-500 mb-1">{t.under25}</span>
                   <span className="text-sm font-black text-emerald-500">@{match.odds.under25 || 1.85}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-white/5">
        {!scenario ? (
          <button onClick={generateScenario} disabled={loadingScenario} className="w-full py-4 rounded-2xl bg-purple-600/10 border border-purple-500/20 text-purple-400 text-[10px] font-black uppercase tracking-widest">{loadingScenario ? '🔮 ...' : '🎭 ' + t.aiScenario}</button>
        ) : (
          <div className="bg-purple-950/20 p-5 rounded-2xl border border-purple-500/30">
             <div className="flex justify-between items-center mb-2">
                <span className="text-[9px] font-black text-purple-400 uppercase">KAOS SENARYOSU 🎭</span>
                <button onClick={() => setScenario('')} className="text-slate-500">✕</button>
             </div>
             <p className="text-[11px] text-slate-300 italic">"{scenario}"</p>
          </div>
        )}
      </div>

      {showSquad && (
        <SquadModal 
          lang={lang}
          teamName={showSquad === 'home' ? match.homeTeam : match.awayTeam} 
          players={showSquad === 'home' ? squadStats.homePlayers : squadStats.awayPlayers} 
          logo={teamLogos?.[showSquad === 'home' ? match.homeTeam : match.awayTeam]}
          onClose={() => setShowSquad(null)} 
        />
      )}
    </div>
  );
};

export default MatchCard;
