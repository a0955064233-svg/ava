
import React, { useState, useEffect } from 'react';
import { Member, Expense, MemberGroup } from './types';
import MemberManager from './components/MemberManager';
import ExpenseForm from './components/ExpenseForm';
import SettlementReport from './components/SettlementReport';
import { analyzeExpenses } from './services/geminiService';
import { SparklesIcon, TrashIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [members, setMembers] = useState<Member[]>(() => {
      const saved = localStorage.getItem('aa_members');
      return saved ? JSON.parse(saved) : [];
  });
  const [memberGroups, setMemberGroups] = useState<MemberGroup[]>(() => {
      const saved = localStorage.getItem('aa_groups');
      return saved ? JSON.parse(saved) : [];
  });
  const [expenses, setExpenses] = useState<Expense[]>(() => {
      const saved = localStorage.getItem('aa_expenses');
      return saved ? JSON.parse(saved) : [];
  });
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => localStorage.setItem('aa_members', JSON.stringify(members)), [members]);
  useEffect(() => localStorage.setItem('aa_groups', JSON.stringify(memberGroups)), [memberGroups]);
  useEffect(() => localStorage.setItem('aa_expenses', JSON.stringify(expenses)), [expenses]);

  const handleAddExpense = (expense: Expense) => {
    setExpenses(prev => [expense, ...prev]);
    setAiAnalysis('');
  };

  const handleDeleteExpense = (id: string) => {
      // 直接刪除不需確認，確保操作流暢有效
      setExpenses(prev => prev.filter(e => e.id !== id));
      setAiAnalysis('');
  }

  const handleClearExpenses = () => {
      if(confirm("確定要清空所有帳目嗎？(成員將被保留)")) {
          setExpenses([]);
          setAiAnalysis('');
      }
  }

  const handleToggleSettle = (memberId: string) => {
    setMembers(members.map(m => m.id === memberId ? { ...m, isSettled: !m.isSettled } : m));
  };

  const handleSmartAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeExpenses(expenses, members);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const resetAll = () => {
      if(confirm("確定要重置所有資料嗎？這將無法復原。")) {
          setMembers([]);
          setMemberGroups([]);
          setExpenses([]);
          setAiAnalysis('');
          localStorage.clear();
      }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-32">
      
      {/* Header */}
      <div className="pt-10 pb-6 px-6 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">AA Master</h1>
        <p className="text-slate-400 text-sm mt-1">簡單、快速的智能分帳</p>
      </div>

      <main className="max-w-xl mx-auto px-4 space-y-8">
        
        <MemberManager 
            members={members} 
            setMembers={setMembers} 
            groups={memberGroups}
            setGroups={setMemberGroups}
        />

        {members.length > 0 && (
            <ExpenseForm 
              members={members} 
              groups={memberGroups}
              onAddExpense={handleAddExpense} 
            />
        )}

        {/* Expense List */}
        {expenses.length > 0 && (
            <div className="animate-fade-in">
                <div className="flex justify-between items-end px-2 mb-3">
                    <h2 className="text-xl font-bold text-slate-800">帳目明細</h2>
                    <div className="flex gap-2">
                         {/* Clear Expenses Button */}
                         <button onClick={handleClearExpenses} className="text-xs text-slate-400 hover:text-red-500 transition-colors bg-white px-2 py-1 rounded-md border border-slate-100">
                            清空帳目
                         </button>
                        {aiAnalysis ? (
                           <button onClick={() => setAiAnalysis('')} className="text-xs text-slate-400">關閉分析</button>
                        ) : (
                           <button onClick={handleSmartAnalyze} disabled={isAnalyzing} className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-full flex items-center gap-1 hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200">
                               <SparklesIcon className="w-3 h-3" /> {isAnalyzing ? '分析中...' : 'AI 分析'}
                           </button>
                        )}
                    </div>
                </div>

                {aiAnalysis && (
                    <div className="bg-indigo-50 p-5 rounded-2xl mb-4 text-indigo-900 text-sm leading-relaxed whitespace-pre-line border border-indigo-100">
                        <span className="font-bold block mb-2">💡 AI 觀察：</span>
                        {aiAnalysis}
                    </div>
                )}

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    {expenses.map(expense => {
                        const payer = members.find(m => m.id === expense.payerId)?.name || '未知';
                        return (
                            <div key={expense.id} className="group flex justify-between items-center p-5 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                                <div>
                                    <div className="font-bold text-lg text-slate-800">{expense.title}</div>
                                    <div className="text-sm text-slate-400 mt-1">
                                        <span className="font-medium text-slate-600">{payer}</span> 先付了
                                    </div>
                                </div>
                                <div className="flex items-center gap-5">
                                    <span className="font-bold text-xl text-slate-900">${expense.amount}</span>
                                    <button 
                                        onClick={() => handleDeleteExpense(expense.id)} 
                                        className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                                        title="刪除"
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        )}

        {members.length > 0 && expenses.length > 0 && (
            <SettlementReport 
                expenses={expenses} 
                members={members} 
                onToggleSettle={handleToggleSettle}
            />
        )}

        {/* Reset All Data Button */}
        <div className="pt-8 text-center">
            <button 
                onClick={resetAll}
                className="text-xs text-slate-300 hover:text-red-400 transition-colors flex items-center gap-1 mx-auto"
            >
                <ArrowPathIcon className="w-3 h-3" /> 重置所有資料 (含成員)
            </button>
        </div>

      </main>
    </div>
  );
};

export default App;
