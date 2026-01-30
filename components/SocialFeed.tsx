
import React, { useState } from 'react';
import { Bet, User } from '../types';
import { translations } from '../translations';

interface SocialFeedProps {
  bets: Bet[];
  users: User[];
  currentUser: User;
  onFollow: (userId: string) => void;
  onCopyBet: (bet: Bet) => void;
  onVote: (betId: string, type: 'up' | 'down') => void;
  onComment: (betId: string, text: string) => void;
  lang: 'tr' | 'en';
}

const SocialFeed: React.FC<SocialFeedProps> = ({ bets, users, currentUser, onFollow, onCopyBet, onVote, onComment, lang }) => {
  const t = translations[lang].social;
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [showComments, setShowComments] = useState<Record<string, boolean>>({});
  
  const publicBets = bets.filter(b => b.isPublic).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const handleCommentSubmit = (betId: string) => {
    if (!commentText[betId]) return;
    onComment(betId, commentText[betId]);
    setCommentText(prev => ({ ...prev, [betId]: '' }));
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-700 pb-20">
      <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white border-l-8 border-purple-500 pl-6">{t.title}</h2>
      
      <div className="grid gap-8">
        {publicBets.length > 0 ? publicBets.map(bet => {
          const user = users.find(u => u.id === bet.userId);
          const isFollowing = currentUser.following.includes(bet.userId);
          const hasVoted = bet.votes?.voters.includes(currentUser.id);
          
          return (
            <div key={bet.id} className="bg-[#0f172a]/70 border border-white/5 rounded-[2.5rem] p-8 hover:border-purple-500/40 transition-all group shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                 <div className="flex items-center gap-4">
                    <div className="relative">
                       <img src={user?.avatar} className={`w-14 h-14 rounded-2xl border-2 ${user?.streak.type === 'win' ? 'border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'border-purple-500/20'}`} alt="av" />
                       {user?.streak.count! >= 3 && (
                         <span className="absolute -top-2 -right-2 text-lg">{user?.streak.type === 'win' ? '🔥' : '💔'}</span>
                       )}
                    </div>
                    <div>
                       <div className="flex items-center gap-2">
                          <h5 className="font-black text-base text-white uppercase italic">{user?.name}</h5>
                          {user?.title && <span className="text-[7px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-white/5 uppercase font-black">{user.title}</span>}
                       </div>
                       <p className="text-[9px] font-bold text-slate-500 uppercase">{bet.selections.length} MAÇLIK KUPON • {new Date(bet.timestamp).toLocaleTimeString()}</p>
                    </div>
                 </div>
                 {bet.userId !== currentUser.id && (
                   <button onClick={() => onFollow(bet.userId)} className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${isFollowing ? 'bg-slate-800 text-slate-400' : 'bg-purple-600 text-white shadow-lg'}`}>
                     {isFollowing ? t.unfollow : t.follow}
                   </button>
                 )}
              </div>

              <div className="space-y-3 mb-8">
                 {bet.selections.map(sel => (
                   <div key={sel.matchId} className="flex justify-between items-center text-[10px] font-black text-slate-400 bg-black/40 p-3 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-2 uppercase italic">
                         <span className="text-slate-600">⚽</span>
                         {sel.homeTeam} - {sel.awayTeam}
                      </div>
                      <span className={`${bet.status === 'won' ? 'text-emerald-400' : 'text-purple-400'} uppercase italic tracking-widest`}>{sel.choice.toUpperCase()} (@{sel.odds.toFixed(2)})</span>
                   </div>
                 ))}
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-white/5">
                 <div className="flex gap-4">
                    <button disabled={hasVoted} onClick={() => onVote(bet.id, 'up')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${hasVoted ? 'bg-emerald-500/20 text-emerald-500' : 'hover:bg-emerald-500/10 text-slate-500'}`}>
                       <span>👍</span> {bet.votes?.up || 0}
                    </button>
                    <button disabled={hasVoted} onClick={() => onVote(bet.id, 'down')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${hasVoted ? 'bg-rose-500/20 text-rose-500' : 'hover:bg-rose-500/10 text-slate-500'}`}>
                       <span>👎</span> {bet.votes?.down || 0}
                    </button>
                    <button onClick={() => setShowComments(prev => ({ ...prev, [bet.id]: !prev[bet.id] }))} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase text-slate-500 hover:bg-slate-800 transition-all">
                       <span>💬</span> {bet.comments?.length || 0}
                    </button>
                 </div>
                 <div className="flex items-center gap-4 text-right">
                    <div>
                       <p className="text-[8px] font-black text-slate-600 uppercase">TOPLAM ORAN</p>
                       <p className={`text-xl font-black italic ${bet.status === 'won' ? 'text-emerald-400' : 'text-purple-400'}`}>@{bet.totalOdds.toFixed(2)}</p>
                    </div>
                    <button onClick={() => onCopyBet(bet)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all active:scale-95">
                      {t.copy}
                    </button>
                 </div>
              </div>

              {showComments[bet.id] && (
                <div className="mt-8 space-y-6 pt-6 border-t border-white/5 animate-in slide-in-from-top-4">
                   <div className="space-y-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                      {bet.comments?.map(comment => (
                        <div key={comment.id} className="bg-black/20 p-4 rounded-2xl border border-white/5">
                           <div className="flex justify-between mb-1">
                              <span className="text-[10px] font-black text-purple-400 italic">{comment.userName}</span>
                              <span className="text-[8px] text-slate-600 font-bold">{comment.timestamp}</span>
                           </div>
                           <p className="text-[11px] text-slate-300 font-medium italic">"{comment.text}"</p>
                        </div>
                      ))}
                      {(!bet.comments || bet.comments.length === 0) && (
                        <p className="text-center text-[10px] font-bold text-slate-600 uppercase italic py-4">Henüz yorum yok. İlk sen yaz!</p>
                      )}
                   </div>

                   <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder={t.writeComment} 
                        value={commentText[bet.id] || ''}
                        onChange={e => setCommentText(prev => ({ ...prev, [bet.id]: e.target.value }))}
                        onKeyDown={e => e.key === 'Enter' && handleCommentSubmit(bet.id)}
                        className="flex-1 bg-slate-900 border border-white/5 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-purple-500 transition-all"
                      />
                      <button 
                        onClick={() => handleCommentSubmit(bet.id)}
                        className="bg-purple-600 hover:bg-purple-500 text-white px-6 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                      >
                        {t.send}
                      </button>
                   </div>
                </div>
              )}
            </div>
          );
        }) : (
          <div className="py-40 text-center opacity-30">
            <span className="text-8xl block mb-6 animate-pulse">🔭</span>
            <p className="font-black uppercase tracking-[0.5em] text-sm">Tribünler Henüz Sessiz...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialFeed;
