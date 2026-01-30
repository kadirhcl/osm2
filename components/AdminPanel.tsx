
import React, { useState, useMemo } from 'react';
import { Match, MatchStatus, User, Bet, LeagueTeam, SquadPlayer, PasswordResetRequest } from '../types';
import { translations } from '../translations';
import SquadEditor from './SquadEditor';

interface AdminPanelProps {
  matches: Match[];
  bets: Bet[];
  users: User[];
  auditLog: any[];
  leagueTeams: LeagueTeam[];
  squads: Record<string, SquadPlayer[]>;
  resetRequests: PasswordResetRequest[];
  onFinalizeWeek: (week: number, scores: Record<string, any>) => void;
  onAddMatch: (match: Match) => void;
  onUpdateLeagueTable: (updatedTeams: LeagueTeam[]) => void;
  onUpdateSquad: (teamId: string, players: SquadPlayer[]) => void;
  onAddLeagueTeam: (team: LeagueTeam) => void;
  onAddUser: (user: Partial<User>) => void;
  onHandleResetRequest: (requestId: string, status: 'approved' | 'rejected') => void;
  onUndoLastAction: () => void;
  onExportDb: () => void;
  onImportDb: (data: any) => void;
  onResetDb: () => void;
  cloudId: string;
  onSetCloudId: (id: string) => void;
  onFetchCloud: () => void;
  canUndo: boolean;
  lang: 'tr' | 'en';
}

interface QuickMatchRow {
  id: string;
  home: string;
  away: string;
  hOdds: string;
  dOdds: string;
  aOdds: string;
  underOdds: string;
  overOdds: string;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  matches, resetRequests, onFinalizeWeek, onAddMatch, onHandleResetRequest, leagueTeams, squads, onUpdateSquad, onAddUser, lang, onExportDb, onImportDb, onResetDb, cloudId, onSetCloudId, onFetchCloud
}) => {
  const t = translations[lang].admin;
  const tc = translations[lang].cloud;
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [bulkData, setBulkData] = useState<Record<string, any>>({});
  const [selectedTeamForSquad, setSelectedTeamForSquad] = useState<string>('');
  const [oddsSensitivity, setOddsSensitivity] = useState<number>(50); // 0-100
  const [useHomeAdvantage, setUseHomeAdvantage] = useState<boolean>(true);
  
  // User creation form state
  const [newUserForm, setNewUserForm] = useState({ name: '', balance: 1000, password: '123' });

  const [quickMatches, setQuickMatches] = useState<QuickMatchRow[]>([
    { id: 'qm1', home: '', away: '', hOdds: '1.85', dOdds: '3.20', aOdds: '2.10', underOdds: '1.75', overOdds: '1.75' }
  ]);

  const weeks = useMemo<number[]>(() => {
    const weekValues: number[] = matches.map(m => m.week);
    const uniqueWeeks: number[] = Array.from(new Set(weekValues));
    const sortedWeeks: number[] = uniqueWeeks.sort((a, b) => a - b);
    
    if (sortedWeeks.length > 0) {
      if (sortedWeeks.includes(selectedWeek)) {
        return sortedWeeks;
      }
      const maxW: number = Math.max(...sortedWeeks);
      const nextW: number = maxW + 1;
      return [...sortedWeeks, nextW].sort((a, b) => a - b);
    }
    return [1];
  }, [matches, selectedWeek]);

  const currentWeekMatches = matches.filter(m => m.week === selectedWeek);

  const handleScoreUpdate = (matchId: string, field: string, value: string) => {
    setBulkData(prev => ({ ...prev, [matchId]: { ...(prev[matchId] || {}), [field]: value } }));
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        onImportDb(json);
      } catch (err) {
        alert('Invalid JSON file!');
      }
    };
    reader.readAsText(file);
  };

  const calculateAutoOdds = (qmId: string) => {
    const qm = quickMatches.find(x => x.id === qmId);
    if (!qm || !qm.home || !qm.away) return;

    const teamH = leagueTeams.find(t => t.name.toLowerCase() === qm.home.toLowerCase());
    const teamA = leagueTeams.find(t => t.name.toLowerCase() === qm.away.toLowerCase());
    
    if (!teamH || !teamA) return;

    const squadH = squads[teamH.id] || [];
    const squadA = squads[teamA.id] || [];
    
    let avgH = squadH.length > 0 ? squadH.reduce((sum, p) => sum + p.rating, 0) / squadH.length : 70;
    let avgA = squadA.length > 0 ? squadA.reduce((sum, p) => sum + p.rating, 0) / squadA.length : 70;

    if (useHomeAdvantage) avgH += 3;

    const diff = avgH - avgA;
    const factor = oddsSensitivity / 100;

    const homeOdds = Math.max(1.05, 2.5 - (diff * 0.1 * factor * 2));
    const awayOdds = Math.max(1.05, 2.5 + (diff * 0.1 * factor * 2));
    const drawOdds = 3.20 + (Math.abs(diff) * 0.05 * factor);

    setQuickMatches(prev => prev.map(x => x.id === qmId ? {
      ...x,
      hOdds: homeOdds.toFixed(2),
      dOdds: drawOdds.toFixed(2),
      aOdds: awayOdds.toFixed(2),
      underOdds: (1.70 + (Math.random() * 0.15)).toFixed(2),
      overOdds: (1.70 + (Math.random() * 0.15)).toFixed(2),
    } : x));
  };

  const finalize = () => {
    onFinalizeWeek(selectedWeek, bulkData);
    setBulkData({});
  };

  const addQuickRow = () => setQuickMatches([...quickMatches, { id: `qm-${Date.now()}`, home: '', away: '', hOdds: '1.85', dOdds: '3.20', aOdds: '2.10', underOdds: '1.75', overOdds: '1.75' }]);

  const deployMatches = () => {
    quickMatches.filter(m => m.home && m.away).forEach(qm => {
      onAddMatch({
        id: `m-${Math.random().toString(36).substr(2, 9)}`,
        week: selectedWeek,
        homeTeam: qm.home,
        awayTeam: qm.away,
        date: new Date().toISOString(),
        status: MatchStatus.UPCOMING,
        odds: { 
          home: parseFloat(qm.hOdds) || 1.0, 
          draw: parseFloat(qm.dOdds) || 1.0, 
          away: parseFloat(qm.aOdds) || 1.0, 
          under25: parseFloat(qm.underOdds) || 1.0, 
          over25: parseFloat(qm.overOdds) || 1.0, 
          firstScorer: 7.5 
        }
      });
    });
    setQuickMatches([{ id: 'qm1', home: '', away: '', hOdds: '1.85', dOdds: '3.20', aOdds: '2.10', underOdds: '1.75', overOdds: '1.75' }]);
  };

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <h2 className="text-3xl font-black italic uppercase text-white tracking-tighter">{t.commandCenter}</h2>
        <div className="flex flex-wrap gap-2 justify-center bg-slate-900/50 p-2 rounded-2xl border border-white/5">
            {weeks.map(w => (
                <button key={w} onClick={() => setSelectedWeek(w)} className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all ${selectedWeek === w ? 'bg-purple-600 text-white shadow-lg' : 'bg-slate-900 text-slate-500 hover:text-white'}`}>W{w}</button>
            ))}
            <button onClick={() => setSelectedWeek(Math.max(...weeks) + 1)} className="px-4 py-2 rounded-xl text-[10px] font-black bg-slate-800 text-slate-400 hover:bg-slate-700">+</button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        {/* Şifre Talepleri */}
        <div className="bg-[#0f172a]/80 p-8 rounded-[3rem] border border-rose-500/20 shadow-2xl">
          <h3 className="text-xl font-black italic uppercase text-rose-500 mb-6 flex items-center gap-3">
            <span className="w-8 h-8 bg-rose-500/10 rounded-lg flex items-center justify-center text-sm">🔑</span>
            {t.resetRequests}
          </h3>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {resetRequests.filter(r => r.status === 'pending').map(req => (
              <div key={req.id} className="bg-black/40 p-5 rounded-2xl flex justify-between items-center border border-white/5">
                <span className="text-[11px] font-black uppercase text-white italic">{req.userName}</span>
                <div className="flex gap-2">
                  <button onClick={() => onHandleResetRequest(req.id, 'rejected')} className="text-rose-500 text-[9px] font-black px-4 py-2 bg-rose-500/10 rounded-xl hover:bg-rose-500/20 transition-all">{t.reject}</button>
                  <button onClick={() => onHandleResetRequest(req.id, 'approved')} className="text-emerald-500 text-[9px] font-black px-4 py-2 bg-emerald-500/10 rounded-xl hover:bg-emerald-500/20 transition-all">{t.approve}</button>
                </div>
              </div>
            ))}
            {resetRequests.filter(r => r.status === 'pending').length === 0 && <p className="text-[10px] text-slate-600 uppercase italic text-center py-10 opacity-50">{t.noRequests}</p>}
          </div>
        </div>

        {/* Haftalık Skor Girişi */}
        <div className="bg-[#0f172a]/80 p-8 rounded-[3rem] border border-emerald-500/20 shadow-2xl">
          <h3 className="text-xl font-black italic uppercase text-emerald-500 mb-6 flex items-center gap-3">
             <span className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center text-sm">⚽</span>
             {t.bulkEntry} (W{selectedWeek})
          </h3>
          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
            {currentWeekMatches.map(m => {
              const homeId = leagueTeams.find(lt => lt.name === m.homeTeam)?.id;
              const awayId = leagueTeams.find(lt => lt.name === m.awayTeam)?.id;
              const matchPlayers = [
                ...(homeId ? (squads[homeId] || []) : []),
                ...(awayId ? (squads[awayId] || []) : [])
              ];

              return (
                <div key={m.id} className="bg-black/20 p-4 rounded-2xl border border-white/5 flex flex-col gap-4">
                  <div className="grid grid-cols-7 gap-2 items-center">
                    <span className="col-span-2 text-[10px] font-black text-slate-400 uppercase truncate text-right">{m.homeTeam}</span>
                    <input type="number" placeholder="H" value={bulkData[m.id]?.home || ''} onChange={e => handleScoreUpdate(m.id, 'home', e.target.value)} className="bg-slate-900 border border-white/10 p-2 rounded-xl text-xs font-black text-center text-white outline-none focus:border-emerald-500" />
                    <div className="text-center text-slate-700 font-black">-</div>
                    <input type="number" placeholder="A" value={bulkData[m.id]?.away || ''} onChange={e => handleScoreUpdate(m.id, 'away', e.target.value)} className="bg-slate-900 border border-white/10 p-2 rounded-xl text-xs font-black text-center text-white outline-none focus:border-emerald-500" />
                    <span className="col-span-2 text-[10px] font-black text-slate-400 uppercase truncate text-left">{m.awayTeam}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <select 
                      value={bulkData[m.id]?.firstScorer || ''} 
                      onChange={e => handleScoreUpdate(m.id, 'firstScorer', e.target.value)}
                      className="bg-slate-900/50 border border-white/5 p-2 rounded-xl text-[9px] font-black uppercase text-slate-400 outline-none"
                    >
                      <option value="">{t.selectScorer}</option>
                      {matchPlayers.map(p => <option key={p.id} value={p.name}>{p.name} ({p.rating})</option>)}
                    </select>
                    <input 
                      type="text" 
                      placeholder={t.eventPlaceholder} 
                      value={bulkData[m.id]?.event || ''} 
                      onChange={e => handleScoreUpdate(m.id, 'event', e.target.value)} 
                      className="bg-slate-900/50 border border-white/5 p-2 rounded-xl text-[9px] font-black uppercase text-slate-500 outline-none focus:border-purple-500" 
                    />
                  </div>
                </div>
              );
            })}
            {currentWeekMatches.length > 0 ? (
              <button onClick={finalize} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest mt-4 shadow-xl shadow-emerald-900/20 transition-all active:scale-95">
                {t.calculateAndLock}
              </button>
            ) : (
              <p className="text-[10px] text-slate-600 uppercase italic text-center py-10 opacity-50">Seçili haftada maç bulunamadı.</p>
            )}
          </div>
        </div>
      </div>

      {/* Bulut Depolama Ayarları */}
      <div className="bg-[#0f172a]/80 p-10 rounded-[3.5rem] border border-emerald-500/20 shadow-2xl animate-in slide-in-from-bottom-6">
         <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-black italic uppercase text-emerald-500 flex items-center gap-4">
               <span className="w-10 h-10 bg-emerald-600/20 rounded-xl flex items-center justify-center text-sm">☁️</span>
               {tc.setupTitle}
            </h3>
            <span className="bg-emerald-500/10 text-emerald-500 px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">v2.0 CLOUD ACTIVE</span>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div className="md:col-span-2 space-y-2">
               <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{tc.cloudIdLabel}</label>
               <input 
                  type="text" 
                  value={cloudId}
                  onChange={e => onSetCloudId(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-[12px] font-black text-white outline-none focus:border-emerald-500"
                  placeholder="örn: 65123abcd..."
               />
               <p className="text-[8px] text-slate-600 font-bold uppercase mt-1 tracking-widest">{tc.setupDesc}</p>
            </div>
            <button 
               onClick={onFetchCloud}
               disabled={!cloudId}
               className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-black py-4 rounded-xl text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95 h-[56px]"
            >
               🔄 {tc.syncNow}
            </button>
         </div>
      </div>

      {/* Veritabanı Araçları (Yerel) */}
      <div className="bg-[#0f172a]/80 p-10 rounded-[3.5rem] border border-amber-500/20 shadow-2xl animate-in slide-in-from-bottom-6">
         <h3 className="text-2xl font-black italic uppercase text-white mb-8 flex items-center gap-4">
            <span className="w-10 h-10 bg-amber-600/20 rounded-xl flex items-center justify-center text-sm">💾</span>
            {t.dbTools}
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <button onClick={onExportDb} className="bg-slate-800 hover:bg-slate-700 text-white font-black py-4 rounded-xl text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95">
               📂 {t.exportDb}
            </button>
            <div className="relative group">
               <button className="w-full bg-slate-800 hover:bg-slate-700 text-white font-black py-4 rounded-xl text-[10px] uppercase tracking-widest shadow-xl transition-all">
                  📥 {t.importDb}
               </button>
               <input 
                 type="file" 
                 accept=".json" 
                 onChange={handleFileImport}
                 className="absolute inset-0 opacity-0 cursor-pointer" 
               />
            </div>
            <button onClick={() => window.confirm(t.dbResetConfirm) && onResetDb()} className="bg-rose-900/30 hover:bg-rose-900/50 text-rose-500 font-black py-4 rounded-xl text-[10px] uppercase tracking-widest border border-rose-500/20 shadow-xl transition-all active:scale-95">
               ☢️ {t.resetDb}
            </button>
         </div>
      </div>

      {/* Kullanıcı Yönetimi */}
      <div className="bg-[#0f172a]/80 p-10 rounded-[3.5rem] border border-indigo-500/20 shadow-2xl animate-in slide-in-from-bottom-6">
         <h3 className="text-2xl font-black italic uppercase text-white mb-8 flex items-center gap-4">
            <span className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center text-sm">👤</span>
            {t.userManagement}
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="space-y-2">
               <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.userNameLabel}</label>
               <input 
                  type="text" 
                  value={newUserForm.name}
                  onChange={e => setNewUserForm(prev => ({...prev, name: e.target.value}))}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-[11px] font-black uppercase text-white outline-none focus:border-indigo-500"
                  placeholder="MENAJER ADI"
               />
            </div>
            <div className="space-y-2">
               <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.initialBalanceLabel}</label>
               <input 
                  type="number" 
                  value={newUserForm.balance}
                  onChange={e => setNewUserForm(prev => ({...prev, balance: parseInt(e.target.value) || 0}))}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-[11px] font-black text-white outline-none focus:border-indigo-500"
               />
            </div>
            <div className="space-y-2">
               <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.passwordLabel}</label>
               <input 
                  type="text" 
                  value={newUserForm.password}
                  onChange={e => setNewUserForm(prev => ({...prev, password: e.target.value}))}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-[11px] font-black text-white outline-none focus:border-indigo-500"
               />
            </div>
            <button 
               onClick={() => {
                  onAddUser(newUserForm);
                  setNewUserForm({ name: '', balance: 1000, password: '123' });
               }}
               className="bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-xl text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95 h-[52px]"
            >
               {t.addUserBtn}
            </button>
         </div>
      </div>

      {/* Kadro Yönetim Merkezi */}
      <div className="bg-[#0f172a]/80 p-10 rounded-[3.5rem] border border-emerald-500/20 shadow-2xl">
         <div className="flex justify-between items-center mb-10">
            <h3 className="text-2xl font-black italic uppercase text-white flex items-center gap-4">
               <span className="w-10 h-10 bg-emerald-600/20 rounded-xl flex items-center justify-center text-sm">📋</span>
               {t.squadManagement}
            </h3>
            <select 
              value={selectedTeamForSquad} 
              onChange={(e) => setSelectedTeamForSquad(e.target.value)}
              className="bg-slate-900 border border-white/10 rounded-xl p-3 text-[10px] font-black uppercase text-white outline-none focus:border-emerald-500"
            >
               <option value="">{t.selectTeam}</option>
               {leagueTeams.map(team => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
         </div>

         {selectedTeamForSquad ? (
            <SquadEditor 
              lang={lang} 
              teamId={selectedTeamForSquad} 
              teamName={leagueTeams.find(lt => lt.id === selectedTeamForSquad)?.name || ''} 
              players={squads[selectedTeamForSquad] || []} 
              onSave={(newPlayers) => {
                onUpdateSquad(selectedTeamForSquad, newPlayers);
              }} 
            />
         ) : (
           <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-[2.5rem] opacity-20">
              <p className="text-[10px] font-black uppercase tracking-widest">DÜZENLEMEK İÇİN BİR TAKIM SEÇİN</p>
           </div>
         )}
      </div>

      {/* Hızlı Maç Fabrikası */}
      <div className="bg-[#0f172a]/80 p-10 rounded-[3.5rem] border border-white/5 shadow-2xl overflow-hidden">
         <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
            <h3 className="text-2xl font-black italic uppercase text-white flex items-center gap-4">
               <span className="w-10 h-10 bg-purple-600/20 rounded-xl flex items-center justify-center text-sm">🏭</span>
               {t.matchFactory} (W{selectedWeek})
            </h3>
            
            <div className="bg-black/40 p-6 rounded-3xl border border-white/5 space-y-4 w-full md:w-auto min-w-[300px]">
               <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-500">
                  <span>{t.balanced}</span>
                  <span>{t.oddsSensitivity}</span>
                  <span>{t.powerFocused}</span>
               </div>
               <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={oddsSensitivity} 
                  onChange={(e) => setOddsSensitivity(parseInt(e.target.value))}
                  className="w-full accent-purple-600 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
               />
               <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    id="homeAdv"
                    checked={useHomeAdvantage} 
                    onChange={(e) => setUseHomeAdvantage(e.target.checked)}
                    className="w-4 h-4 rounded border-white/10 bg-slate-900 accent-purple-600"
                  />
                  <label htmlFor="homeAdv" className="text-[9px] font-black text-slate-400 uppercase cursor-pointer">{t.homeAdvantage}</label>
               </div>
            </div>
         </div>
         
         <div className="space-y-4">
            <div className="grid grid-cols-12 gap-3 px-2 hidden lg:grid">
               <div className="col-span-3 text-[9px] font-black text-slate-600 uppercase text-center">{t.homeTeam}</div>
               <div className="col-span-3 text-[9px] font-black text-slate-600 uppercase text-center">{t.awayTeam}</div>
               <div className="text-[9px] font-black text-slate-600 uppercase text-center">1</div>
               <div className="text-[9px] font-black text-slate-600 uppercase text-center">X</div>
               <div className="text-[9px] font-black text-slate-600 uppercase text-center">2</div>
               <div className="text-[9px] font-black text-slate-600 uppercase text-center italic text-emerald-500">ALT</div>
               <div className="text-[9px] font-black text-slate-600 uppercase text-center italic text-rose-500">ÜST</div>
               <div></div>
            </div>

            {quickMatches.map((qm) => (
               <div key={qm.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-black/20 p-4 rounded-3xl border border-white/5 hover:border-purple-500/20 transition-all">
                  <div className="md:col-span-3">
                    <input placeholder="Ev Sahibi..." value={qm.home} onChange={e => setQuickMatches(prev => prev.map(x => x.id === qm.id ? {...x, home: e.target.value} : x))} className="w-full bg-slate-900 border border-white/5 p-3 rounded-xl text-[10px] font-black uppercase text-white outline-none focus:border-purple-500" />
                  </div>
                  <div className="md:col-span-3 flex gap-2">
                    <input placeholder="Deplasman..." value={qm.away} onChange={e => setQuickMatches(prev => prev.map(x => x.id === qm.id ? {...x, away: e.target.value} : x))} className="w-full bg-slate-900 border border-white/5 p-3 rounded-xl text-[10px] font-black uppercase text-white outline-none focus:border-purple-500" />
                    <button onClick={() => calculateAutoOdds(qm.id)} title={t.autoOdds} className="p-3 bg-purple-600/20 text-purple-400 rounded-xl hover:bg-purple-600 transition-all">🪄</button>
                  </div>
                  
                  <div className="grid grid-cols-5 md:col-span-5 gap-2">
                    <input type="text" placeholder="1" value={qm.hOdds} onChange={e => setQuickMatches(prev => prev.map(x => x.id === qm.id ? {...x, hOdds: e.target.value} : x))} className="bg-slate-950 p-3 rounded-xl text-[10px] font-black text-center text-amber-500 border border-white/5" />
                    <input type="text" placeholder="X" value={qm.dOdds} onChange={e => setQuickMatches(prev => prev.map(x => x.id === qm.id ? {...x, dOdds: e.target.value} : x))} className="bg-slate-950 p-3 rounded-xl text-[10px] font-black text-center text-amber-500 border border-white/5" />
                    <input type="text" placeholder="2" value={qm.aOdds} onChange={e => setQuickMatches(prev => prev.map(x => x.id === qm.id ? {...x, aOdds: e.target.value} : x))} className="bg-slate-950 p-3 rounded-xl text-[10px] font-black text-center text-amber-500 border border-white/5" />
                    <input type="text" placeholder="ALT" value={qm.underOdds} onChange={e => setQuickMatches(prev => prev.map(x => x.id === qm.id ? {...x, underOdds: e.target.value} : x))} className="bg-slate-950 p-3 rounded-xl text-[10px] font-black text-center text-emerald-500 border border-white/5" />
                    <input type="text" placeholder="ÜST" value={qm.overOdds} onChange={e => setQuickMatches(prev => prev.map(x => x.id === qm.id ? {...x, overOdds: e.target.value} : x))} className="bg-slate-950 p-3 rounded-xl text-[10px] font-black text-center text-rose-500 border border-white/5" />
                  </div>

                  <div className="flex justify-end">
                    <button onClick={() => setQuickMatches(prev => prev.length > 1 ? prev.filter(x => x.id !== qm.id) : prev)} className="w-8 h-8 flex items-center justify-center text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all">✕</button>
                  </div>
               </div>
            ))}

            <div className="flex flex-col md:flex-row gap-4 mt-10">
               <button onClick={addQuickRow} className="px-8 py-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black uppercase tracking-widest transition-all">
                  ➕ {t.addMatch}
               </button>
               <button onClick={deployMatches} className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 text-white px-10 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95">
                  🚀 {t.deployMatch}
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};

export default AdminPanel;
