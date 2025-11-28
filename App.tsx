
import React, { useState, useEffect } from 'react';
import { Member, Expense, MemberGroup } from './types';
import MemberManager from './components/MemberManager';
import ExpenseForm from './components/ExpenseForm';
import SettlementReport from './components/SettlementReport';
import { analyzeExpenses } from './services/geminiService';
import { SparklesIcon, TrashIcon, ArrowPathIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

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

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'CLEAR_EXPENSES' | 'RESET_ALL' | null;
    title: string;
    description: string;
  }>({
    isOpen: false,
    type: null,
    title: '',
    description: ''
  });

  useEffect(() => localStorage.setItem('aa_members', JSON.stringify(members)), [members]);
  useEffect(() => localStorage.setItem('aa_groups', JSON.stringify(memberGroups)), [memberGroups]);
  useEffect(() => localStorage.setItem('aa_expenses', JSON.stringify(expenses)), [expenses]);

  const handleAddExpense = (expense: Expense) => {
    setExpenses(prev => [expense, ...prev]);
    setAiAnalysis('');
  };

  const handleDeleteExpense = (id: string) => {
      setExpenses(prev => prev.filter(e => e.id !== id));
      setAiAnalysis('');
  }

  // Trigger Modal for Clear Expenses
  const promptClearExpenses = () => {
    setConfirmModal({
        isOpen: true,
        type: 'CLEAR_EXPENSES',
        title: '準備下一攤？',
        description: '這將清空所有「帳目明細」，但會保留成員名單。所有人的付款狀態將重置為未結清。'
    });
  }

  // Trigger Modal for Reset All
  const promptResetAll = () => {
    setConfirmModal({
        isOpen: true,
        type: 'RESET_ALL',
        title: '清除全部資料',
        description: '⚠️ 警告：這將刪除所有成員、群組與帳目紀錄，App 將回到初始狀態。此動作無法復原。'
    });
  }

  // Execute Action
  const executeConfirmAction = () => {
      if (confirmModal.type === 'CLEAR_EXPENSES') {
          setExpenses([]);
          setAiAnalysis('');
          setMembers(prev => prev.map(m => ({ ...m, isSettled: false })));
      } else if (confirmModal.type === 'RESET_ALL') {
          setMembers([]);
          setMemberGroups([]);
          setExpenses([]);
          setAiAnalysis('');
          localStorage.removeItem('aa_members');
          localStorage.removeItem('aa_groups');
          localStorage.removeItem('aa_expenses');
      }
      setConfirmModal({ ...confirmModal, isOpen: false });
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

        {/* System Management / Reset Area */}
        <div className="mt-12 mb-10 pt-10 border-t border-slate-200">
            <h3 className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">系統管理</h3>
            
            <div className="grid grid-cols-1 gap-4">
                {/* Clear Expenses (Next Round) */}
                <button 
                    onClick={promptClearExpenses}
                    className="w-full flex items-center justify-between p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 group transition-all active:scale-[0.99]"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-110 transition-transform">
                            <ArrowPathIcon className="w-6 h-6" />
                        </div>
                        <div className="text-left">
                            <div className="font-bold text-slate-800 text-lg">清空帳目 (下一攤)</div>
                            <div className="text-xs text-slate-400 font-medium mt-0.5">保留成員，重置金額與結算狀態</div>
                        </div>
                    </div>
                </button>

                {/* Hard Reset */}
                <button 
                    onClick={promptResetAll}
                    className="w-full flex items-center justify-between p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-red-200 group transition-all active:scale-[0.99]"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-50 text-red-500 rounded-xl group-hover:scale-110 transition-transform">
                            <TrashIcon className="w-6 h-6" />
                        </div>
                        <div className="text-left">
                            <div className="font-bold text-slate-800 text-lg">清除全部資料</div>
                            <div className="text-xs text-slate-400 font-medium mt-0.5">刪除所有成員與紀錄，完全重置</div>
                        </div>
                    </div>
                </button>
            </div>
        </div>

      </main>

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <div 
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
                onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
              />
              
              {/* Modal Content */}
              <div className="relative bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl scale-100 animate-fade-in-up">
                  <div className="flex flex-col items-center text-center">
                      <div className={`p-4 rounded-full mb-4 ${confirmModal.type === 'RESET_ALL' ? 'bg-red-50 text-red-500' : 'bg-indigo-50 text-indigo-500'}`}>
                          {confirmModal.type === 'RESET_ALL' ? (
                              <ExclamationTriangleIcon className="w-8 h-8" />
                          ) : (
                              <ArrowPathIcon className="w-8 h-8" />
                          )}
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">{confirmModal.title}</h3>
                      <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                          {confirmModal.description}
                      </p>
                      
                      <div className="flex gap-3 w-full">
                          <button 
                              onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                              className="flex-1 py-3 px-4 rounded-xl font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-colors"
                          >
                              取消
                          </button>
                          <button 
                              onClick={executeConfirmAction}
                              className={`flex-1 py-3 px-4 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${
                                  confirmModal.type === 'RESET_ALL' 
                                  ? 'bg-red-500 hover:bg-red-600 shadow-red-200' 
                                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
                              }`}
                          >
                              確認執行
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
