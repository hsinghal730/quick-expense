
import React, { useMemo } from 'react';
import { Trash2, ChevronRight, Hash, Plus } from 'lucide-react';
import { Expense } from '../types';
import { CURRENCY_SYMBOL, getCategoryColor } from '../constants';

interface DashboardProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
  onAddClick: () => void;
  onBreakdownClick: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ expenses, onDelete, onAddClick, onBreakdownClick }) => {
  const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
  
  const monthlyTotal = useMemo(() => {
    const now = new Date();
    return expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const groupedExpenses = useMemo(() => {
    const groups: Record<string, Expense[]> = {};
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    expenses.slice(0, 30).forEach(e => {
      const dateStr = new Date(e.date).toDateString();
      let label = dateStr;
      if (dateStr === today) label = 'Today';
      else if (dateStr === yesterday) label = 'Yesterday';
      
      if (!groups[label]) groups[label] = [];
      groups[label].push(e);
    });
    return groups;
  }, [expenses]);

  return (
    <div className="p-6 space-y-10">
      <header className="space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{currentMonth}</p>
          <button 
            onClick={onBreakdownClick}
            className="text-[10px] font-black text-slate-900 uppercase tracking-[0.1em] border-b-2 border-slate-900"
          >
            Insights
          </button>
        </div>
        <h1 className="text-5xl font-black text-slate-900 tracking-tighter">
          {CURRENCY_SYMBOL}{monthlyTotal.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          <span className="text-xl text-slate-400">.{((monthlyTotal % 1) * 100).toFixed(0).padStart(2, '0')}</span>
        </h1>
      </header>

      <section className="space-y-8">
        {Object.entries(groupedExpenses).map(([date, items]) => (
          <div key={date} className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-widest border-b border-slate-100 pb-2">{date}</h3>
            <div className="divide-y divide-slate-50">
              {(items as Expense[]).map(expense => (
                <div key={expense.id} className="group flex items-center gap-4 py-4 hover:bg-slate-50 transition-colors">
                  <div 
                    className="w-10 h-10 rounded-sm flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: getCategoryColor(expense.category) }}
                  >
                    <Hash size={16} strokeWidth={3} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate uppercase tracking-tight">{expense.category}</p>
                    {expense.note && <p className="text-xs text-slate-400 truncate">{expense.note}</p>}
                  </div>
                  <div className="text-right flex items-center gap-3">
                    {/* Removed the hardcoded '-' sign to show amounts as positive */}
                    <p className="font-bold text-slate-900 text-sm">{CURRENCY_SYMBOL}{expense.amount.toFixed(2)}</p>
                    <button 
                      onClick={() => onDelete(expense.id)}
                      className="text-slate-200 hover:text-slate-900 transition-colors p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {expenses.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
          <div className="p-6 border-2 border-dashed border-slate-200 rounded-sm">
            <Plus size={32} className="text-slate-200" />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No transactions logged yet.</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
