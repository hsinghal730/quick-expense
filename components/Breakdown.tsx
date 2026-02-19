
import React, { useMemo } from 'react';
import { ChevronLeft } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Expense } from '../types';
import { CURRENCY_SYMBOL, getCategoryColor } from '../constants';

interface BreakdownProps {
  expenses: Expense[];
  onBack: () => void;
}

const Breakdown: React.FC<BreakdownProps> = ({ expenses, onBack }) => {
  const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

  const chartData = useMemo(() => {
    const now = new Date();
    const monthlyExpenses = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    // Fix: Explicitly type categories as string[] to ensure that the 'cat' variable in the map function below is recognized as a string by the TypeScript compiler, avoiding 'unknown' assignment errors.
    const categories: string[] = Array.from(new Set(monthlyExpenses.map(e => e.category)));

    const totals = categories.map(cat => {
      const total = monthlyExpenses
        .filter(e => e.category === cat)
        .reduce((sum, e) => sum + e.amount, 0);
      return {
        name: cat,
        total,
        color: getCategoryColor(cat)
      };
    }).filter(item => item.total > 0)
      .sort((a, b) => b.total - a.total);

    const grandTotal = totals.reduce((sum, item) => sum + item.total, 0);

    return totals.map(item => ({
      ...item,
      percentage: grandTotal > 0 ? (item.total / grandTotal) * 100 : 0
    }));
  }, [expenses]);

  const totalSpent = chartData.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="p-6 space-y-12">
      <header className="flex items-center justify-between">
        <button onClick={onBack} className="p-1 text-slate-900">
          <ChevronLeft size={24} strokeWidth={2.5} />
        </button>
        <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em]">Insights</h2>
        <div className="w-8" />
      </header>

      <section className="space-y-8">
        <div className="text-center space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{currentMonth}</p>
          <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{CURRENCY_SYMBOL}{totalSpent.toLocaleString()}</h3>
        </div>

        <div className="h-64 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="total"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => `${CURRENCY_SYMBOL}${value.toLocaleString()}`}
                  contentStyle={{ 
                    borderRadius: '0px', 
                    border: '2px solid #000', 
                    fontWeight: '900',
                    textTransform: 'uppercase',
                    fontSize: '10px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-100 rounded-sm">
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">No data available</span>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-6">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Volume by Category</h4>
        <div className="space-y-6 pb-12">
          {chartData.map(item => (
            <div key={item.name} className="space-y-2">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{item.name}</span>
                <div className="text-right">
                  <p className="font-black text-slate-900 text-xs">{CURRENCY_SYMBOL}{item.total.toLocaleString()}</p>
                  <p className="text-[9px] text-slate-400 font-black">{item.percentage.toFixed(0)}%</p>
                </div>
              </div>
              <div className="w-full h-1 bg-slate-100 rounded-none overflow-hidden">
                <div 
                  className="h-full transition-all duration-1000" 
                  style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Breakdown;
