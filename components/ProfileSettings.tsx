
import React, { useState } from 'react';
import { User } from '../types';
import { translations } from '../translations';

interface ProfileSettingsProps {
  user: User;
  onUpdatePassword: (newPass: string) => void;
  pushNotification: (msg: string, type: 'success' | 'error' | 'info') => void;
  lang: 'tr' | 'en';
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ user, onUpdatePassword, pushNotification, lang }) => {
  const t = translations[lang].settings;
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [bio, setBio] = useState(user.bio || '');

  const handleUpdate = () => {
    if (currentPass !== user.password) {
      pushNotification(t.errorWrong, 'error');
      return;
    }
    if (newPass !== confirmPass) {
      pushNotification(t.errorMatch, 'error');
      return;
    }
    if (newPass.length < 4) {
      pushNotification(lang === 'tr' ? 'Şifre en az 4 karakter olmalıdır.' : 'Password must be at least 4 characters.', 'error');
      return;
    }

    onUpdatePassword(newPass);
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-10 animate-in slide-in-from-bottom-10 duration-700 pb-20">
      <div className="flex items-center gap-6">
         <div className="w-16 h-16 bg-slate-800 rounded-[2rem] flex items-center justify-center text-3xl shadow-2xl">⚙️</div>
         <div>
            <h2 className="text-4xl font-black italic uppercase text-white tracking-tighter leading-none">{t.title}</h2>
            <p className="text-[10px] font-black tracking-widest text-slate-500 uppercase mt-2">MANAGE YOUR ACCOUNT & SECURITY</p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         {/* Profile Card */}
         <div className="bg-[#0f172a]/60 border border-white/5 rounded-[3rem] p-8 flex flex-col items-center text-center">
            <div className="relative mb-6">
               <img src={user.avatar} className="w-32 h-32 rounded-[2.5rem] border-4 border-purple-500/20 shadow-2xl" alt="av" />
               <div className="absolute -bottom-2 -right-2 bg-purple-600 w-10 h-10 rounded-2xl flex items-center justify-center border-4 border-slate-900 shadow-xl">👑</div>
            </div>
            <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">{user.name}</h3>
            <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest mt-1">{user.title || 'MENAJER'}</p>
            
            <div className="w-full mt-8 space-y-3">
               <div className="flex justify-between items-center bg-black/40 p-3 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-black text-slate-500 uppercase">CÜZDAN</span>
                  <span className="text-sm font-black text-emerald-400 italic">{user.balance.toLocaleString()} PTS</span>
               </div>
               <div className="flex justify-between items-center bg-black/40 p-3 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-black text-slate-500 uppercase">TOPLAM BAHİS</span>
                  <span className="text-sm font-black text-white italic">{user.totalBets}</span>
               </div>
            </div>
         </div>

         {/* Security Form */}
         <div className="bg-[#0f172a]/80 backdrop-blur-3xl border border-purple-500/20 rounded-[3rem] p-10 shadow-2xl space-y-6">
            <h4 className="text-sm font-black italic uppercase text-purple-400 border-b border-white/5 pb-4 mb-4">{t.security}</h4>
            
            <div className="space-y-4">
               <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.currentPassword}</label>
                  <input 
                    type="password" 
                    value={currentPass}
                    onChange={e => setCurrentPass(e.target.value)}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-xs font-black outline-none focus:border-purple-500 transition-all"
                    placeholder="••••••"
                  />
               </div>
               <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.newPassword}</label>
                  <input 
                    type="password" 
                    value={newPass}
                    onChange={e => setNewPass(e.target.value)}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-xs font-black outline-none focus:border-purple-500 transition-all"
                    placeholder="••••••"
                  />
               </div>
               <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.confirmPassword}</label>
                  <input 
                    type="password" 
                    value={confirmPass}
                    onChange={e => setConfirmPass(e.target.value)}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 text-xs font-black outline-none focus:border-purple-500 transition-all"
                    placeholder="••••••"
                  />
               </div>

               <button 
                 onClick={handleUpdate}
                 className="w-full bg-purple-600 hover:bg-purple-500 text-white font-black py-5 rounded-2xl text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95"
               >
                 💾 {t.updateBtn}
               </button>
            </div>
         </div>
      </div>

      {/* Bio Section */}
      <div className="bg-[#0f172a]/60 border border-white/5 rounded-[3rem] p-10">
         <h4 className="text-sm font-black italic uppercase text-slate-400 mb-6">{t.bio}</h4>
         <textarea 
            value={bio}
            onChange={e => setBio(e.target.value)}
            className="w-full h-32 bg-slate-900 border border-white/5 rounded-3xl p-6 text-[11px] font-bold text-slate-300 outline-none focus:border-purple-500 transition-all resize-none"
            placeholder={lang === 'tr' ? 'Kendinden bahset...' : 'Tell us about yourself...'}
         />
         <button className="mt-4 bg-slate-800 hover:bg-slate-700 text-white px-8 py-3 rounded-2xl text-[9px] font-black uppercase transition-all">
            {t.saveBio}
         </button>
      </div>
    </div>
  );
};

export default ProfileSettings;
