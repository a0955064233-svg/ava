
import React, { useState, useEffect } from 'react';
import { Expense, Member, MemberGroup } from '../types';
import { CheckIcon, UserGroupIcon } from '@heroicons/react/24/outline';

interface Props {
  members: Member[];
  groups: MemberGroup[];
  onAddExpense: (expense: Expense) => void;
}

const ExpenseForm: React.FC<Props> = ({ members, groups, onAddExpense }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState<string>('');
  const [involvedIds, setInvolvedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (members.length > 0 && !payerId) setPayerId(members[0].id);
    if (members.length > 0 && involvedIds.size === 0) setInvolvedIds(new Set(members.map(m => m.id)));
  }, [members]);

  const toggleInvolved = (id: string) => {
    const newSet = new Set(involvedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setInvolvedIds(newSet);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !payerId || involvedIds.size === 0) {
        alert("請填寫完整");
        return;
    }
    onAddExpense({
      id: crypto.randomUUID(),
      title,
      amount: parseFloat(amount),
      payerId,
      involvedMemberIds: Array.from(involvedIds),
      date: Date.now(),
    });
    setTitle('');
    setAmount('');
    setInvolvedIds(new Set(members.map(m => m.id)));
  };

  if (members.length === 0) return null;

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
      <form onSubmit={handleSubmit}>
        {/* Amount Input */}
        <div className="relative mb-4">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-300 text-3xl font-bold ml-4">$</span>
            <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full pl-10 pr-4 py-5 text-4xl font-bold text-slate-800 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-slate-200 outline-none placeholder-slate-300"
            />
        </div>
        
        {/* Title Input */}
        <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="輸入項目名稱 (例如: 晚餐)"
            className="w-full px-4 py-3 mb-6 text-lg font-bold text-center border-none border-b-2 border-slate-100 focus:border-slate-300 focus:ring-0 outline-none placeholder-slate-300 bg-transparent transition-colors"
        />

        {/* Payer Selection */}
        <div className="mb-6">
            <p className="text-xs font-bold text-slate-400 uppercase mb-2 ml-1">誰付款?</p>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {members.map(m => (
                    <button
                        key={m.id}
                        type="button"
                        onClick={() => setPayerId(m.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${payerId === m.id ? 'bg-slate-800 text-white shadow-lg transform scale-105' : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300'}`}
                    >
                        {m.name}
                    </button>
                ))}
            </div>
        </div>

        {/* Involved Selection */}
        <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
                <p className="text-xs font-bold text-slate-400 uppercase ml-1">誰分攤?</p>
                {/* Quick Group Select */}
                {groups.length > 0 && (
                    <div className="flex gap-1">
                        {groups.map(g => (
                            <button
                                key={g.id}
                                type="button"
                                onClick={() => setInvolvedIds(new Set(g.memberIds.filter(id => members.some(m => m.id === id))))}
                                className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md hover:bg-indigo-100 transition-colors"
                            >
                                {g.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            
            <div className="flex flex-wrap gap-2">
                <button 
                    type="button" 
                    onClick={() => setInvolvedIds(new Set(members.map(m => m.id)))}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
                >
                    全選
                </button>
                {members.map(m => {
                    const isSelected = involvedIds.has(m.id);
                    return (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => toggleInvolved(m.id)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${isSelected ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-100'}`}
                        >
                            {isSelected && <CheckIcon className="w-3.5 h-3.5 stroke-[3]" />}
                            {m.name}
                        </button>
                    );
                })}
            </div>
        </div>

        <button
          type="submit"
          className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-2xl transition-all shadow-xl active:scale-[0.98]"
        >
          加入帳目
        </button>
      </form>
    </div>
  );
};

export default ExpenseForm;
