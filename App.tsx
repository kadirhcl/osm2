
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  User, Match, Bet, LeagueTeam, SquadPlayer, MatchStatus, 
  Notification, PasswordResetRequest, BetSelection 
} from './types';
import { translations } from './translations';
import MatchCard from './components/MatchCard';
import AdminPanel from './components/AdminPanel';
import NotificationToast from './components/NotificationToast';
import PaymentModal from './components/PaymentModal';
import StatsBoard from './components/StatsBoard';
import AIAssistant from './components/AIAssistant';
import CardInventory from './components/CardInventory';
import SocialFeed from './components/SocialFeed';
import BettingDNA from './components/BettingDNA';
import MissionsBoard from './components/MissionsBoard';
import SeasonBook from './components/SeasonBook';
import WheelOfDestiny from './components/WheelOfDestiny';
import BetCemetery from './components/BetCemetery';
import ChaosIndicator from './components/ChaosIndicator';
import LeagueTable from './components/LeagueTable';
import MyBets from './components/MyBets';
import BetSlip from './components/BetSlip';
import ProfileSettings from './components/ProfileSettings';
import Login from './components/Login';

// Cloud Sync Helper (Uses a mock REST pattern or placeholder for JSONBin.io)
const cloud = {
  // Replace with actual API key if using JSONBin.io
  API_KEY: '$2b$10$EXAMPLE_KEY', 
  
  save: async (binId: string, data: any) => {
    if (!binId) return;
    try {
      const response = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Master-Key': cloud.API_KEY
        },
        body: JSON.stringify(data)
      });
      return response.ok;
    } catch (e) {
      console.error("Cloud Save Error:", e);
      return false;
    }
  },
  
  load: async (binId: string) => {
    if (!binId) return null;
    try {
      const response = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, {
        headers: {
          'X-Master-Key': cloud.API_KEY
        }
      });
      const res = await response.json();
      return res.record;
    } catch (e) {
      console.error("Cloud Load Error:", e);
      return null;
    }
  }
};

// Helper for local storage
const storage = {
  get: <T,>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(`osm_bet_${key}`);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error(`Error reading ${key} from storage:`, e);
      return defaultValue;
    }
  },
  set: (key: string, value: any) => {
    localStorage.setItem(`osm_bet_${key}`, JSON.stringify(value));
  },
  clearAll: () => {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('osm_bet_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  }
};

const INITIAL_USERS: User[] = [
  {
    id: 'u1', name: 'Manager Zeki', balance: 5000, totalBets: 12, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zeki', 
    password: '123', strategy: 'BALANCED', following: [], cards: ['c1'], activeMissions: [], seasonHistory: [], 
    streak: { count: 0, type: 'neutral' }, shameRecords: [], isAdmin: true 
  },
  {
    id: 'u2', name: 'Risk Taker', balance: 1500, totalBets: 45, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Risk', 
    password: '123', strategy: 'AGGRESSIVE', following: ['u1'], cards: ['c2'], activeMissions: [], seasonHistory: [], 
    streak: { count: 3, type: 'win' }, shameRecords: []
  }
];

const INITIAL_TEAMS: LeagueTeam[] = [
  { id: 't1', name: 'Galatasaray', played: 10, won: 8, drawn: 1, lost: 1, gf: 25, ga: 10, gd: 15, points: 25 },
  { id: 't2', name: 'Fenerbahçe', played: 10, won: 7, drawn: 2, lost: 1, gf: 22, ga: 12, gd: 10, points: 23 },
  { id: 't3', name: 'Beşiktaş', played: 10, won: 6, drawn: 1, lost: 3, gf: 18, ga: 15, gd: 3, points: 19 },
];

const INITIAL_MATCHES: Match[] = [
  { 
    id: 'm1', week: 11, homeTeam: 'Galatasaray', awayTeam: 'Fenerbahçe', date: '2024-10-20T20:00:00Z', 
    odds: { home: 1.85, draw: 3.40, away: 3.20, over25: 1.70, under25: 1.90 }, status: MatchStatus.UPCOMING 
  }
];

const App: React.FC = () => {
  // Initialize state from storage or defaults
  const [users, setUsers] = useState<User[]>(() => storage.get('users', INITIAL_USERS));
  const [user, setUser] = useState<User | null>(() => storage.get('current_user', null));
  const [lang, setLang] = useState<'tr' | 'en'>(() => storage.get('lang', 'tr'));
  const [matches, setMatches] = useState<Match[]>(() => storage.get('matches', INITIAL_MATCHES));
  const [leagueTeams, setLeagueTeams] = useState<LeagueTeam[]>(() => storage.get('league_teams', INITIAL_TEAMS));
  const [squads, setSquads] = useState<Record<string, SquadPlayer[]>>(() => storage.get('squads', {}));
  const [bets, setBets] = useState<Bet[]>(() => storage.get('bets', []));
  const [resetRequests, setResetRequests] = useState<PasswordResetRequest[]>(() => storage.get('reset_requests', []));
  
  // Cloud State
  const [cloudId, setCloudId] = useState<string>(() => storage.get('cloud_id', ''));
  const [cloudStatus, setCloudStatus] = useState<'synced' | 'syncing' | 'offline' | 'error'>('offline');

  // Transient state (not persisted)
  const [activeTab, setActiveTab] = useState('fixtures');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [betSlip, setBetSlip] = useState<Omit<BetSelection, 'status'>[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [showSeasonBook, setShowSeasonBook] = useState(false);

  const t = translations[lang];

  const pushNotification = useCallback((message: string, type: Notification['type']) => {
    setNotifications(prev => [...prev, { id: Math.random().toString(), message, type }]);
  }, []);

  // Persistence effects (Local)
  useEffect(() => storage.set('users', users), [users]);
  useEffect(() => storage.set('current_user', user), [user]);
  useEffect(() => storage.set('lang', lang), [lang]);
  useEffect(() => storage.set('matches', matches), [matches]);
  useEffect(() => storage.set('league_teams', leagueTeams), [leagueTeams]);
  useEffect(() => storage.set('squads', squads), [squads]);
  useEffect(() => storage.set('bets', bets), [bets]);
  useEffect(() => storage.set('reset_requests', resetRequests), [resetRequests]);
  useEffect(() => storage.set('cloud_id', cloudId), [cloudId]);

  // Cloud Sync Effect
  useEffect(() => {
    if (!cloudId) {
      setCloudStatus('offline');
      return;
    }

    const syncToCloud = async () => {
      setCloudStatus('syncing');
      const data = { users, matches, leagueTeams, squads, bets, resetRequests };
      const success = await cloud.save(cloudId, data);
      setCloudStatus(success ? 'synced' : 'error');
    };

    // Debounce cloud sync to avoid hitting API limits
    const timer = setTimeout(syncToCloud, 2000);
    return () => clearTimeout(timer);
  }, [cloudId, users, matches, leagueTeams, squads, bets, resetRequests]);

  const handleFetchCloud = async () => {
    if (!cloudId) return;
    setCloudStatus('syncing');
    const data = await cloud.load(cloudId);
    if (data) {
      if (data.users) setUsers(data.users);
      if (data.matches) setMatches(data.matches);
      if (data.leagueTeams) setLeagueTeams(data.leagueTeams);
      if (data.squads) setSquads(data.squads);
      if (data.bets) setBets(data.bets);
      if (data.resetRequests) setResetRequests(data.resetRequests);
      setCloudStatus('synced');
      pushNotification(t.cloud.connected, 'success');
    } else {
      setCloudStatus('error');
    }
  };

  const handleExportDb = () => {
    const dbDump = { users, matches, leagueTeams, squads, bets, resetRequests };
    const blob = new Blob([JSON.stringify(dbDump, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `osm-bet-hub-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushNotification(lang === 'tr' ? 'Veritabanı yedeği indirildi!' : 'Database backup downloaded!', 'success');
  };

  const handleImportDb = (data: any) => {
    try {
      if (data.users) setUsers(data.users);
      if (data.matches) setMatches(data.matches);
      if (data.leagueTeams) setLeagueTeams(data.leagueTeams);
      if (data.squads) setSquads(data.squads);
      if (data.bets) setBets(data.bets);
      if (data.resetRequests) setResetRequests(data.resetRequests);
      pushNotification(lang === 'tr' ? 'Veriler başarıyla yüklendi!' : 'Data restored successfully!', 'success');
    } catch (e) {
      pushNotification(lang === 'tr' ? 'Yükleme sırasında hata oluştu!' : 'Error during restoration!', 'error');
    }
  };

  const handleResetDb = () => {
    storage.clearAll();
    window.location.reload();
  };

  const handleAddUser = (newUserData: Partial<User>) => {
    if (!newUserData.name) {
      pushNotification(lang === 'tr' ? 'Kullanıcı adı boş olamaz!' : 'Username cannot be empty!', 'error');
      return;
    }

    const newUser: User = {
      id: 'u' + Date.now(),
      name: newUserData.name,
      balance: newUserData.balance || 1000,
      password: newUserData.password || '123',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newUserData.name}`,
      strategy: 'BALANCED',
      totalBets: 0,
      cards: [],
      activeMissions: [],
      seasonHistory: [],
      streak: { count: 0, type: 'neutral' },
      shameRecords: [],
      following: [],
      isAdmin: false
    };

    setUsers(prev => [...prev, newUser]);
    pushNotification(lang === 'tr' ? 'Kullanıcı başarıyla oluşturuldu!' : 'User created successfully!', 'success');
  };

  const onAddToSlip = (selection: Omit<BetSelection, 'status'>) => {
    if (betSlip.some(s => s.matchId === selection.matchId)) {
      setBetSlip(prev => prev.filter(s => s.matchId !== selection.matchId));
    } else {
      setBetSlip(prev => [...prev, selection]);
    }
  };

  const handlePlaceBet = (amount: number) => {
    if (!user) return;
    if (amount > user.balance) {
      pushNotification(t.slip.insufficient, 'error');
      return;
    }

    const newBet: Bet = {
      id: 'b' + Date.now(),
      userId: user.id,
      userName: user.name,
      selections: betSlip.map(s => ({ ...s, status: 'pending' })),
      amount,
      totalOdds: betSlip.reduce((acc, s) => acc * s.odds, 1),
      status: 'pending',
      timestamp: new Date().toISOString(),
      hash: 'sha256-' + Math.random().toString(36).substring(2),
      isPublic: false,
    };

    setBets(prev => [newBet, ...prev]);
    
    // Update local user and main users list
    const updatedUser = { ...user, balance: user.balance - amount, totalBets: user.totalBets + 1 };
    setUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    
    setBetSlip([]);
    pushNotification(lang === 'tr' ? 'Bahis başarıyla yapıldı!' : 'Bet placed successfully!', 'success');
  };

  const getNavIcon = (key: string) => {
    switch (key) {
      case 'fixtures': return '🏟️';
      case 'history': return '📑';
      case 'admin': return '⚙️';
      case 'stats': return '📊';
      case 'social': return '🌍';
      case 'cards': return '🃏';
      case 'dna': return '🧬';
      case 'book': return '📖';
      case 'wheel': return '🎡';
      case 'cemetery': return '💀';
      case 'table': return '📈';
      case 'settings': return '👤';
      case 'logout': return '🚪';
      default: return '🔘';
    }
  };

  const navItems = ['fixtures', 'table', 'history', 'social', 'stats', 'cards', 'dna', 'wheel', 'cemetery'];
  const bottomNavItems = ['settings', 'book', 'admin'];

  if (!user) {
    return (
      <Login 
        users={users} 
        onLogin={setUser} 
        lang={lang} 
        resetRequests={resetRequests}
        onRequestReset={(uid) => {
          const u = users.find(x => x.id === uid);
          if (u) setResetRequests(prev => [...prev, { id: 'r'+Date.now(), userId: uid, userName: u.name, status: 'pending', timestamp: new Date().toISOString() }]);
        }}
        onSetNewPassword={(uid, pass) => {
          const updatedUsers = users.map(u => u.id === uid ? { ...u, password: pass } : u);
          setUsers(updatedUsers);
          setResetRequests(prev => prev.filter(r => r.userId !== uid));
          pushNotification(lang === 'tr' ? 'Şifre sıfırlandı!' : 'Password reset!', 'success');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#010408] text-slate-200 font-sans selection:bg-purple-500/30">
      <ChaosIndicator level="NORMAL" lang={lang} />
      <NotificationToast notifications={notifications} onDismiss={(id) => setNotifications(prev => prev.filter(n => n.id !== id))} />
      
      {showPayment && (
        <PaymentModal 
          lang={lang} 
          onClose={() => setShowPayment(false)} 
          onSuccess={(amt) => {
             const updated = { ...user, balance: user.balance + amt };
             setUser(updated);
             setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
          }} 
        />
      )}
      {showSeasonBook && <SeasonBook user={user} bets={bets} lang={lang} onClose={() => setShowSeasonBook(false)} />}

      <nav className="fixed left-0 top-0 h-full w-20 bg-slate-900/50 backdrop-blur-xl border-r border-white/5 flex flex-col items-center py-6 z-50">
         <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center text-2xl shadow-2xl mb-8 shadow-purple-900/20">🏆</div>
         
         <div className="flex-1 flex flex-col gap-3 overflow-y-auto no-scrollbar py-2">
            {navItems.map(key => (
               <button 
                 key={key} 
                 onClick={() => setActiveTab(key)}
                 className={`p-3 rounded-xl transition-all ${activeTab === key ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                 title={t.nav[key as keyof typeof t.nav]}
               >
                 <span className="text-xl">{getNavIcon(key)}</span>
               </button>
            ))}
         </div>

         <div className="flex flex-col gap-3 pt-4 border-t border-white/5 pb-4 w-full items-center">
            {bottomNavItems.map(key => {
              if (key === 'admin' && !user.isAdmin) return null;
              return (
                <button 
                  key={key} 
                  onClick={() => {
                    if (key === 'book') setShowSeasonBook(true);
                    else setActiveTab(key);
                  }}
                  className={`p-3 rounded-xl transition-all ${activeTab === key ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                  title={t.nav[key as keyof typeof t.nav]}
                >
                  <span className="text-xl">{getNavIcon(key)}</span>
                </button>
              );
            })}
            
            <button onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')} className="text-[10px] font-black uppercase text-slate-500 hover:text-white transition-colors mb-2">{lang}</button>
            
            <button 
              onClick={() => setUser(null)}
              className="p-3 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-all"
              title={t.nav.logout}
            >
              <span className="text-xl">{getNavIcon('logout')}</span>
            </button>
         </div>
      </nav>

      <main className="pl-20 min-h-screen">
         <header className="p-10 flex justify-between items-center bg-gradient-to-b from-slate-900/20 to-transparent">
            <div className="flex items-center gap-10">
               <div>
                  <h1 className="text-sm font-black text-slate-500 uppercase tracking-[0.4em] mb-2">{t.nav[activeTab as keyof typeof t.nav] || 'DASHBOARD'}</h1>
                  <div className="flex items-center gap-4">
                     <img src={user.avatar} className="w-12 h-12 rounded-2xl border-2 border-purple-500/20" alt="av" />
                     <div>
                        <p className="font-black text-white italic uppercase">{user.name}</p>
                        <p className="text-[10px] font-bold text-emerald-500">{user.balance.toLocaleString()} PTS</p>
                     </div>
                  </div>
               </div>
               
               {/* Cloud Status Badge */}
               <div className="bg-slate-900/80 border border-white/5 px-4 py-3 rounded-2xl flex items-center gap-4 shadow-xl">
                  <div className="relative">
                    <span className={`text-xl ${cloudStatus === 'synced' ? 'text-emerald-500' : cloudStatus === 'syncing' ? 'text-amber-500' : 'text-slate-600'}`}>☁️</span>
                    {cloudStatus === 'syncing' && <span className="absolute inset-0 bg-amber-500/20 rounded-full animate-ping"></span>}
                  </div>
                  <div className="hidden lg:block">
                     <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{t.cloud.status}</p>
                     <p className={`text-[9px] font-black uppercase italic ${cloudStatus === 'synced' ? 'text-emerald-500' : cloudStatus === 'error' ? 'text-rose-500' : 'text-slate-400'}`}>
                        {t.cloud[cloudStatus as keyof typeof t.cloud]}
                     </p>
                  </div>
               </div>
            </div>

            <button onClick={() => setShowPayment(true)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all">
               {t.payment.title}
            </button>
         </header>

         <div className="px-10 pb-20 grid grid-cols-1 xl:grid-cols-3 gap-10">
            {activeTab === 'fixtures' && (
              <>
                <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-10">
                   {matches.map(m => (
                     <MatchCard 
                       key={m.id} 
                       match={m} 
                       lang={lang} 
                       teamsData={squads} 
                       leagueTeams={leagueTeams}
                       isInSlip={(mid) => betSlip.some(s => s.matchId === mid)} 
                       onAddToSlip={onAddToSlip} 
                       onComment={() => {}} 
                     />
                   ))}
                </div>
                <div className="space-y-10">
                   <AIAssistant user={user} bets={bets} lang={lang} />
                   <BetSlip 
                     selections={betSlip} 
                     balance={user.balance} 
                     lang={lang} 
                     onRemove={(mid) => setBetSlip(prev => prev.filter(s => s.matchId !== mid))} 
                     onPlaceBet={handlePlaceBet}
                   />
                </div>
              </>
            )}

            {activeTab === 'table' && (
              <div className="xl:col-span-3">
                 <LeagueTable teams={leagueTeams} lang={lang} />
              </div>
            )}

            {activeTab === 'history' && (
              <div className="xl:col-span-3">
                 <MyBets bets={bets.filter(b => b.userId === user.id)} lang={lang} onShare={(bid) => setBets(prev => prev.map(b => b.id === bid ? { ...b, isPublic: true } : b))} />
              </div>
            )}

            {activeTab === 'social' && (
              <div className="xl:col-span-3">
                 <SocialFeed 
                    bets={bets} 
                    users={users} 
                    currentUser={user} 
                    lang={lang} 
                    onFollow={(uid) => {
                      const updated = { ...user, following: [...user.following, uid] };
                      setUser(updated);
                      setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
                    }}
                    onCopyBet={(b) => setBetSlip(b.selections.map(s => ({ ...s })))}
                    onVote={() => {}}
                    onComment={() => {}}
                 />
              </div>
            )}

            {activeTab === 'admin' && user.isAdmin && (
              <div className="xl:col-span-3">
                 <AdminPanel 
                    matches={matches} 
                    bets={bets} 
                    users={users} 
                    leagueTeams={leagueTeams} 
                    squads={squads} 
                    lang={lang}
                    cloudId={cloudId}
                    onSetCloudId={setCloudId}
                    onFetchCloud={handleFetchCloud}
                    resetRequests={resetRequests}
                    onHandleResetRequest={(rid, stat) => setResetRequests(prev => prev.map(r => r.id === rid ? { ...r, status: stat } : r))}
                    onAddMatch={(m) => setMatches(prev => [...prev, m])}
                    onUpdateSquad={(tid, p) => setSquads(prev => ({ ...prev, [tid]: p }))}
                    onFinalizeWeek={() => {}}
                    onAddLeagueTeam={() => {}}
                    onAddUser={handleAddUser}
                    onUndoLastAction={() => {}}
                    onUpdateLeagueTable={() => {}}
                    onExportDb={handleExportDb}
                    onImportDb={handleImportDb}
                    onResetDb={handleResetDb}
                    auditLog={[]}
                    canUndo={false}
                 />
              </div>
            )}
            
            {activeTab === 'stats' && (
              <div className="xl:col-span-3">
                 <StatsBoard users={users} bets={bets} lang={lang} />
              </div>
            )}

            {activeTab === 'cards' && (
              <div className="xl:col-span-3">
                 <CardInventory userCardIds={user.cards} lang={lang} />
              </div>
            )}

            {activeTab === 'dna' && (
              <div className="xl:col-span-3 space-y-20">
                 <BettingDNA user={user} bets={bets} lang={lang} />
                 <MissionsBoard missions={user.activeMissions} story={user.seasonHistory} lang={lang} />
              </div>
            )}

            {activeTab === 'wheel' && (
              <div className="xl:col-span-3 flex justify-center">
                 <WheelOfDestiny lang={lang} alreadySpun={!!user.lastWheelSpin && new Date(user.lastWheelSpin).toDateString() === new Date().toDateString()} onSpin={(prize) => {
                   const updated = { ...user, balance: user.balance + (prize.type === 'points' ? prize.value : 0), lastWheelSpin: new Date().toISOString() };
                   setUser(updated);
                   setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
                   pushNotification(lang === 'tr' ? `Çarktan ödül kazandın!` : `Won prize from wheel!`, 'info');
                 }} />
              </div>
            )}

            {activeTab === 'cemetery' && (
              <div className="xl:col-span-3">
                 <BetCemetery bets={bets} users={users} lang={lang} />
              </div>
            )}

            {activeTab === 'settings' && (
               <div className="xl:col-span-3">
                  <ProfileSettings 
                    user={user} 
                    lang={lang} 
                    onUpdatePassword={(p) => {
                      const updated = { ...user, password: p };
                      setUser(updated);
                      setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
                    }}
                    pushNotification={pushNotification}
                  />
               </div>
            )}
         </div>
      </main>
    </div>
  );
};

export default App;
