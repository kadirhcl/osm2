
import React, { useState } from 'react';
import { User, PasswordResetRequest } from '../types';
import { translations } from '../translations';

interface LoginProps {
  users: User[];
  onLogin: (user: User) => void;
  onRequestReset: (userId: string) => void;
  resetRequests: PasswordResetRequest[];
  onSetNewPassword: (userId: string, newPass: string) => void;
  lang: 'tr' | 'en';
}

const Login: React.FC<LoginProps> = ({ users, onLogin, onRequestReset, resetRequests, onSetNewPassword, lang }) => {
  const t = translations[lang].login;
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');

  const selectedUser = users.find(u => u.id === selectedUserId);
  const resetRequest = resetRequests.find(r => r.userId === selectedUserId);

  const handleLogin = () => {
    if (!selectedUser) return;
    if (selectedUser.password === password) {
      onLogin(selectedUser);
    } else {
      setError(t.invalid);
    }
  };

  const handleNewPasswordSubmit = () => {
    if (!selectedUserId || newPassword.length < 3) return;
    onSetNewPassword(selectedUserId, newPassword);
    setNewPassword('');
    setPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#010408]">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
         <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-purple-600 blur-[150px] rounded-full"></div>
         <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-600 blur-[150px] rounded-full"></div>
      </div>

      <div className="relative z-10 w-full max-w-md space-y-10 animate-in fade-in zoom-in duration-700">
         <div className="text-center space-y-4">
            <div className="w-24 h-24 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-[2.5rem] flex items-center justify-center text-4xl shadow-2xl mx-auto border-4 border-white/5">🏆</div>
            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-white">{t.title}</h1>
            <p className="text-[10px] font-black tracking-[0.4em] text-slate-500 uppercase italic">{t.subtitle}</p>
         </div>

         <div className="bg-[#0f172a]/80 backdrop-blur-3xl border border-white/5 p-10 rounded-[3rem] shadow-2xl space-y-6">
            <div className="space-y-1">
               <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.selectUser}</label>
               <select 
                 value={selectedUserId} 
                 onChange={e => { setSelectedUserId(e.target.value); setError(''); }}
                 className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-xs font-black uppercase text-white outline-none focus:border-purple-500"
               >
                  <option value="">---</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
               </select>
            </div>

            {selectedUserId && resetRequest?.status === 'approved' ? (
              <div className="space-y-4 animate-in slide-in-from-top-4">
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-[10px] font-black text-emerald-500 uppercase text-center">
                  ✅ {t.approved}
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.newPassword}</label>
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-xs font-black outline-none focus:border-emerald-500"
                    placeholder="••••••"
                  />
                </div>
                <button 
                  onClick={handleNewPasswordSubmit}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-5 rounded-2xl text-[11px] uppercase tracking-widest transition-all shadow-xl"
                >
                  🚀 {t.setNew}
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-1">
                   <div className="flex justify-between items-center px-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase">{t.password}</label>
                      {selectedUserId && (
                        <button 
                          onClick={() => onRequestReset(selectedUserId)}
                          disabled={resetRequest?.status === 'pending'}
                          className={`text-[8px] font-black uppercase italic ${resetRequest?.status === 'pending' ? 'text-amber-500' : 'text-purple-500 hover:text-purple-400'}`}
                        >
                          {resetRequest?.status === 'pending' ? '⏱ ' + t.requestSent : t.forgot}
                        </button>
                      )}
                   </div>
                   <input 
                     type="password" 
                     value={password}
                     onChange={e => { setPassword(e.target.value); setError(''); }}
                     disabled={!selectedUserId}
                     className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-xs font-black outline-none focus:border-purple-500 transition-all placeholder:opacity-20"
                     placeholder="••••••"
                   />
                </div>

                {error && <p className="text-[9px] font-black text-rose-500 uppercase text-center">{error}</p>}

                <button 
                  onClick={handleLogin}
                  disabled={!selectedUserId}
                  className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-black py-5 rounded-2xl text-[11px] uppercase tracking-widest transition-all shadow-xl active:scale-95"
                >
                  🏃 {t.enter}
                </button>
              </>
            )}
         </div>

         <div className="text-center">
            <p className="text-[9px] font-black text-slate-700 uppercase tracking-[0.4em] italic">OSM PREMIER LEAGUE AUTHENTICATION</p>
         </div>
      </div>
    </div>
  );
};

export default Login;
