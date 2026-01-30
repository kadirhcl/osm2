
import React, { useMemo } from 'react';
import { User, Bet } from '../types';
import { translations } from '../translations';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface BettingDNAProps {
  user: User;
  bets: Bet[];
  lang: 'tr' | 'en';
}

const BettingDNA: React.FC<BettingDNAProps> = ({ user, bets, lang }) => {
  const t = translations[lang].dna;
  const userBets = bets.filter(b => b.userId === user.id && b.status !== 'pending');

  const dnaMetrics = useMemo(() => {
    const hoursCount: Record<number, { count: number, losses: number }> = {};
    const choicesCount: Record<string, { count: number, losses: number }> = { home: { count: 0, losses: 0 }, draw: { count: 0, losses: 0 }, away: { count: 0, losses: 0 } };
    
    userBets.forEach(b => {
      const date = new Date(b.timestamp);
      const hour = date.getHours();
      if (!hoursCount[hour]) hoursCount[hour] = { count: 0, losses: 0 };
      hoursCount[hour].count++;
      if (b.status === 'lost') hoursCount[hour].losses++;

      b.selections.forEach(s => {
        choicesCount[s.choice].count++;
        if (s.status === 'lost') choicesCount[s.choice].losses++;
      });
    });

    const tiltData = Object.entries(hoursCount).map(([hour, stats]) => ({
      hour: `${hour}:00`,
      lossRate: stats.count > 0 ? (stats.losses / stats.count) * 100 : 0
    }));

    const radarData = [
      { subject: 'Risk', A: user.strategy === 'AGGRESSIVE' ? 100 : user.strategy === 'BALANCED' ? 60 : 30, fullMark: 100 },
      { subject: 'Home Fav', A: (choicesCount.home.count / (userBets.length || 1)) * 100, fullMark: 100 },
      { subject: 'Draw Hunt', A: (choicesCount.draw.count / (userBets.length || 1)) * 100, fullMark: 100 },
      { subject: 'Away Fox', A: (choicesCount.away.count / (userBets.length || 1)) * 100, fullMark: 100 },
      { subject: 'Consistency', A: (userBets.filter(b => b.status === 'won').length / (userBets.length || 1)) * 100, fullMark: 100 },
    ];

    const worstChoice = Object.entries(choicesCount).sort((a, b) => (b[1].losses / (b[1].count || 1)) - (a[1].losses / (a[1].count || 1)))[0];

    return { tiltData, radarData, worstChoice };
  }, [userBets, user.strategy]);

  return (
    <div className="space-y-12 animate-in fade-in zoom-in duration-700">
      <div className="flex flex-col md:flex-row gap-8 items-center bg-[#0f172a]/40 p-10 rounded-[3rem] border border-purple-500/20 backdrop-blur-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <svg className="w-64 h-64 text-purple-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>
        </div>
        
        <div className="w-full md:w-1/3">
           <h2 className="text-3xl font-black italic uppercase text-purple-400 mb-4">{t.pattern}</h2>
           <p className="text-[11px] font-bold text-slate-500 uppercase leading-relaxed mb-8">{t.dnaDesc}</p>
           
           <div className="space-y-4">
              <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                 <p className="text-[9px] font-black text-slate-500 uppercase mb-1">{t.badChoice}</p>
                 <p className="text-xl font-black text-rose-500 italic uppercase">{dnaMetrics.worstChoice?.[0] || '---'}</p>
              </div>
              <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                 <p className="text-[9px] font-black text-slate-500 uppercase mb-1">STREAK</p>
                 <p className="text-xl font-black text-emerald-500 italic">+{userBets.filter(b => b.status === 'won').length} WINS</p>
              </div>
           </div>
        </div>

        <div className="w-full md:w-2/3 h-[300px]">
           <ResponsiveContainer width="100%" height="100%">
             <RadarChart cx="50%" cy="50%" outerRadius="80%" data={dnaMetrics.radarData}>
               <PolarGrid stroke="#1e293b" />
               <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={10} />
               <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
               <Radar name="DNA" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
             </RadarChart>
           </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900/60 p-8 rounded-[2.5rem] border border-white/5">
           <h3 className="text-lg font-black italic uppercase text-rose-500 mb-6 flex items-center gap-3">
              <span>📉</span> {t.tiltMap}
           </h3>
           <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dnaMetrics.tiltData}>
                  <XAxis dataKey="hour" stroke="#475569" fontSize={8} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '1rem' }} />
                  <Bar dataKey="lossRate" radius={[4, 4, 0, 0]}>
                    {dnaMetrics.tiltData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.lossRate > 60 ? '#f43f5e' : '#334155'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
           </div>
           <p className="text-[9px] font-bold text-slate-600 mt-4 uppercase tracking-widest">{t.tiltDesc}</p>
        </div>

        <div className="bg-slate-900/60 p-8 rounded-[2.5rem] border border-white/5 flex flex-col justify-center">
           <h3 className="text-lg font-black italic uppercase text-amber-500 mb-6 flex items-center gap-3">
              <span>🎲</span> {t.destiny}
           </h3>
           <div className="p-6 bg-amber-500/5 border border-amber-500/20 rounded-3xl text-center">
              <span className="text-4xl block mb-4 animate-spin-slow">🎡</span>
              <p className="text-[10px] font-black text-amber-400 uppercase mb-2">BU HAFTA KADERİN:</p>
              <p className="text-sm font-black text-white italic">"ŞANSLI PAZARTESİ - İlk kuponun yatarsa %50 iade!"</p>
           </div>
        </div>
      </div>
    </div>
  );
};

const Cell = (props: any) => {
  const { fill, x, y, width, height } = props;
  return <rect x={x} y={y} width={width} height={height} fill={fill} />;
};

export default BettingDNA;
