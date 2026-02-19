
import React, { useState, useEffect, useCallback } from 'react';
import { Plus, BarChart2, Home } from 'lucide-react';
import { Expense, ViewState, Category } from './types';
import { DEFAULT_CATEGORIES } from './constants';
import Dashboard from './components/Dashboard';
import AddExpenseForm from './components/AddExpenseForm';
import Breakdown from './components/Breakdown';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('dashboard');
  
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('custom_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('custom_categories', JSON.stringify(categories));
  }, [categories]);

  const addExpense = useCallback((newExpense: Omit<Expense, 'id' | 'date'>) => {
    const expense: Expense = {
      ...newExpense,
      id: `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
    };
    setExpenses(prev => [expense, ...prev]);
    setView('dashboard');
  }, []);

  const addCategory = useCallback((cat: string) => {
    if (!categories.includes(cat)) {
      setCategories(prev => [...prev, cat]);
    }
  }, [categories]);

  const deleteExpense = useCallback((id: string) => {
    if (window.confirm('Delete this expense?')) {
      setExpenses(prev => prev.filter(e => e.id !== id));
    }
  }, []);

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard expenses={expenses} onDelete={deleteExpense} onAddClick={() => setView('add')} onBreakdownClick={() => setView('breakdown')} />;
      case 'add':
        return <AddExpenseForm onSave={addExpense} categories={categories} onAddCategory={addCategory} onCancel={() => setView('dashboard')} />;
      case 'breakdown':
        return <Breakdown expenses={expenses} onBack={() => setView('dashboard')} />;
      default:
        return <Dashboard expenses={expenses} onDelete={deleteExpense} onAddClick={() => setView('add')} onBreakdownClick={() => setView('breakdown')} />;
    }
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-white border-x border-slate-200 flex flex-col relative overflow-hidden font-sans selection:bg-slate-900 selection:text-white">
      <main className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {renderView()}
      </main>

      <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-900 px-8 py-4 flex justify-between items-center z-50">
        <button 
          onClick={() => setView('dashboard')}
          className={`p-2 transition-transform active:scale-90 ${view === 'dashboard' ? 'text-slate-900' : 'text-slate-300'}`}
        >
          <Home size={24} strokeWidth={view === 'dashboard' ? 2.5 : 2} />
        </button>
        
        <button 
          onClick={() => setView('add')}
          className="bg-slate-900 text-white p-3 rounded-sm shadow-md active:scale-95 transition-all"
        >
          <Plus size={28} strokeWidth={3} />
        </button>

        <button 
          onClick={() => setView('breakdown')}
          className={`p-2 transition-transform active:scale-90 ${view === 'breakdown' ? 'text-slate-900' : 'text-slate-300'}`}
        >
          <BarChart2 size={24} strokeWidth={view === 'breakdown' ? 2.5 : 2} />
        </button>
      </nav>
    </div>
  );
};

export default App;
