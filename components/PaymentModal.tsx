
import React, { useState } from 'react';
import { translations } from '../translations';

interface PaymentModalProps {
  onClose: () => void;
  onSuccess: (amount: number) => void;
  lang: 'tr' | 'en';
}

const PaymentModal: React.FC<PaymentModalProps> = ({ onClose, onSuccess, lang }) => {
  const t = translations[lang].payment;
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [amount, setAmount] = useState(500);
  const [isProcessing, setIsProcessing] = useState(false);

  const formatCardNumber = (value: string) => value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim().substring(0, 19);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl relative overflow-hidden animate-in zoom-in-95">
        <div className="flex justify-between items-center mb-8">
          <div><h3 className="text-2xl font-black italic tracking-tighter uppercase leading-none">{t.title}</h3><p className="text-[10px] text-slate-500 font-bold uppercase mt-2">{t.sub}</p></div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-500">✕</button>
        </div>

        <div className="relative h-44 w-full bg-gradient-to-br from-slate-800 to-slate-950 rounded-3xl p-6 shadow-2xl mb-8 border border-white/5 flex flex-col justify-between">
            <span className="text-[10px] font-black italic text-slate-500 tracking-widest uppercase">BET CARD PREMIUM</span>
            <div className="text-xl font-black tracking-[0.25em] text-white drop-shadow-md">{cardNumber || '**** **** **** ****'}</div>
            <div className="flex justify-between items-end">
              <div><p className="text-[8px] text-slate-500 font-bold uppercase mb-1">{t.cardHolder}</p><p className="text-xs font-black text-white uppercase truncate w-40">{cardHolder || 'AD SOYAD'}</p></div>
              <div className="text-right"><p className="text-[8px] text-slate-500 font-bold uppercase mb-1">{t.expiry}</p><p className="text-xs font-black text-white">{expiry || '00/00'}</p></div>
            </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); setIsProcessing(true); setTimeout(() => { setIsProcessing(false); onSuccess(amount); onClose(); }, 2000); }} className="space-y-4">
          <div className="space-y-4 bg-slate-950/50 p-6 rounded-3xl border border-slate-800">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.cardNumber}</label>
              <input required value={cardNumber} onChange={(e) => setCardNumber(formatCardNumber(e.target.value))} placeholder="0000 0000 0000 0000" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm font-black outline-none placeholder-slate-800" />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-500 uppercase ml-1">{t.cardHolder}</label>
              <input required value={cardHolder} onChange={(e) => setCardHolder(e.target.value)} placeholder="NAME SURNAME" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm font-black outline-none placeholder-slate-800" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><label className="text-[9px] font-black text-slate-500 uppercase">{t.expiry}</label><input required value={expiry} onChange={(e) => setExpiry(e.target.value.substring(0, 5))} placeholder="MM/YY" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm font-black text-center" /></div>
              <div className="space-y-1"><label className="text-[9px] font-black text-slate-500 uppercase">CVV</label><input required type="password" maxLength={3} value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))} placeholder="***" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm font-black text-center" /></div>
            </div>
          </div>

          <div className="bg-emerald-500/10 p-4 rounded-3xl border border-emerald-500/20">
             <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black text-emerald-500 uppercase">{t.amountLabel}</span>
                <span className="text-xl font-black text-emerald-400 italic">{amount} PTS</span>
             </div>
             <div className="flex gap-2">
                {[100, 500, 1000].map((val) => (
                  <button key={val} type="button" onClick={() => setAmount(val)} className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all ${amount === val ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-900 text-slate-500 hover:text-emerald-400'}`}>{val}</button>
                ))}
             </div>
          </div>

          <button type="submit" disabled={isProcessing} className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black py-5 rounded-3xl transition-all shadow-xl uppercase italic tracking-tighter flex items-center justify-center gap-3">
            {isProcessing ? <span>{t.processing}</span> : <span>{t.complete}</span>}
          </button>
          <p className="text-[8px] text-center text-slate-600 font-bold uppercase tracking-widest">{t.disclaimer}</p>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;
