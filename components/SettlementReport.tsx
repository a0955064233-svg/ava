
import React, { useMemo } from 'react';
import { Expense, Member, Settlement } from '../types';
import { CheckCircleIcon, ArrowRightIcon } from '@heroicons/react/24/solid';

interface Props {
  expenses: Expense[];
  members: Member[];
  onToggleSettle: (memberId: string) => void;
}

const SettlementReport: React.FC<Props> = ({ expenses, members, onToggleSettle }) => {
  
  const { balances, settlements, totalSpent } = useMemo(() => {
    const balances: Record<string, number> = {};
    let totalSpent = 0;

    members.forEach(m => balances[m.id] = 0);

    expenses.forEach(exp => {
      totalSpent += exp.amount;
      const splitCount = exp.involvedMemberIds.length;
      if (splitCount > 0) {
        // Implement "四捨五入" (Round to nearest integer)
        const share = Math.round(exp.amount / splitCount);
        
        // Recalculate the effective debt total to ensure zero-sum based on rounded values
        // Payer receives exactly what others owe (sum of rounded shares)
        const totalShareDebt = share * splitCount;
        
        // Payer gets positive balance (Credit)
        if (balances[exp.payerId] !== undefined) {
             balances[exp.payerId] += totalShareDebt;
        }
        // Involved members get negative balance (Debit)
        exp.involvedMemberIds.forEach(id => {
            if (balances[id] !== undefined) balances[id] -= share;
        });
      }
    });

    // Calculate settlements
    const settlements: Settlement[] = [];
    // Sort debtors (negative balance) and creditors (positive balance)
    let debtors = Object.entries(balances).filter(([, a]) => a < -0.1).sort(([, a], [, b]) => a - b);
    let creditors = Object.entries(balances).filter(([, a]) => a > 0.1).sort(([, a], [, b]) => b - a);
    
    // Map to mutable objects
    const debtorsObj = debtors.map(([id, amount]) => ({ id, amount }));
    const creditorsObj = creditors.map(([id, amount]) => ({ id, amount }));

    let i = 0;
    let j = 0;
    while (i < debtorsObj.length && j < creditorsObj.length) {
        const debtor = debtorsObj[i];
        const creditor = creditorsObj[j];
        
        // The amount to settle is the minimum of what debtor owes and creditor needs
        // Also round this to ensure transfers are integers
        const amount = Math.round(Math.min(Math.abs(debtor.amount), creditor.amount));
        
        if (amount > 0) {
            settlements.push({ from: debtor.id, to: creditor.id, amount });
        }
        
        debtor.amount += amount;
        creditor.amount -= amount;

        // Move to next if settled (close to 0)
        if (Math.abs(debtor.amount) < 0.5) i++;
        if (creditor.amount < 0.5) j++;
    }

    return { balances, settlements, totalSpent };
  }, [expenses, members]);

  if (members.length === 0) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Summary Card */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl flex justify-between items-center">
           <div>
               <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">總支出</p>
               <p className="text-3xl font-bold">${Math.round(totalSpent).toLocaleString()}</p>
           </div>
           <div className="text-right">
               <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">平均分攤</p>
               <p className="text-xl font-medium text-slate-200">
                   ${members.length > 0 ? Math.round(totalSpent / members.length).toLocaleString() : 0}
               </p>
           </div>
      </div>

      {/* Recommended Transfers */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4 px-2">建議轉帳 (已四捨五入)</h2>
        {settlements.length === 0 ? (
          <div className="p-6 text-center text-slate-500 bg-white rounded-3xl border border-slate-100">
             沒有任何欠款，帳目已平！ ✨
          </div>
        ) : (
          <div className="grid gap-3">
            {settlements.map((s, idx) => {
               const fromName = members.find(m => m.id === s.from)?.name;
               const toName = members.find(m => m.id === s.to)?.name;
               const fromSettled = members.find(m => m.id === s.from)?.isSettled;
               
               return (
                 <div key={idx} className={`flex items-center justify-between p-5 rounded-3xl border transition-all ${fromSettled ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-200 shadow-sm'}`}>
                    <div className="flex items-center gap-4">
                        <span className="font-bold text-slate-700 text-lg">{fromName}</span>
                        <div className="flex flex-col items-center px-2">
                             <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full mb-1">給</span>
                             <ArrowRightIcon className="w-4 h-4 text-slate-300" />
                        </div>
                        <span className="font-bold text-slate-700 text-lg">{toName}</span>
                    </div>
                    <span className="font-bold text-2xl text-slate-800">${s.amount.toLocaleString()}</span>
                 </div>
               );
            })}
          </div>
        )}
      </div>

      {/* Member Balance Status */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4 px-2">個人結餘</h2>
        <div className="grid grid-cols-2 gap-3">
            {members.map(m => {
                const balance = Math.round(balances[m.id] || 0);
                const isReceiving = balance > 0;
                const isPaying = balance < 0;
                const isEven = balance === 0;

                return (
                    <button
                        key={m.id}
                        onClick={() => onToggleSettle(m.id)}
                        className={`relative p-5 rounded-3xl text-left border-2 transition-all group ${
                            m.isSettled 
                            ? 'bg-slate-50 border-slate-100' 
                            : 'bg-white border-slate-100 hover:border-slate-200 shadow-sm'
                        }`}
                    >
                        {m.isSettled && <CheckCircleIcon className="absolute top-3 right-3 w-6 h-6 text-green-500" />}
                        
                        <div className={`font-bold text-lg mb-1 ${m.isSettled ? 'text-slate-400' : 'text-slate-800'}`}>
                            {m.name}
                        </div>

                        <div className={`text-2xl font-bold ${
                            m.isSettled ? 'text-slate-300' : 
                            isReceiving ? 'text-green-500' : 
                            isPaying ? 'text-red-500' : 'text-slate-300'
                        }`}>
                            {isEven ? '-' : (balance > 0 ? '+' : '') + Math.abs(balance).toLocaleString()}
                        </div>
                        
                        <div className="text-xs font-bold text-slate-400 mt-1">
                            {isReceiving ? '應收' : isPaying ? '應付' : '已結清'}
                        </div>
                    </button>
                )
            })}
        </div>
      </div>
    </div>
  );
};

export default SettlementReport;
