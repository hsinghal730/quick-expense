
import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Check, Sparkles, Loader2, Plus, X } from 'lucide-react';
import { Category, Expense } from '../types';
import { CURRENCY_SYMBOL } from '../constants';
import { GoogleGenAI } from "@google/genai";

interface AddExpenseFormProps {
  onSave: (expense: Omit<Expense, 'id' | 'date'>) => void;
  categories: Category[];
  onAddCategory: (cat: string) => void;
  onCancel: () => void;
}

const AddExpenseForm: React.FC<AddExpenseFormProps> = ({ onSave, categories, onAddCategory, onCancel }) => {
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<Category>(categories[0] || 'Groceries');
  const [note, setNote] = useState<string>('');
  const [isAiCategorizing, setIsAiCategorizing] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  const amountRef = useRef<HTMLInputElement>(null);
  const newCatRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    amountRef.current?.focus();
  }, []);

  const handleQuickAdd = (cat: Category) => {
    setCategory(cat);
  };

  const handleAddNewCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      setCategory(newCategoryName.trim());
      setNewCategoryName('');
      setIsAddingCategory(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    // Explicitly check for positive value; val <= 0 already blocks negative/zero.
    if (isNaN(val) || val <= 0) return;
    onSave({ amount: val, category, note });
  };

  const suggestCategory = async () => {
    if (!note || note.length < 3) return;
    setIsAiCategorizing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Categorize this expense note: "${note}". Available categories: ${categories.join(', ')}. Return only the most relevant category name from the list. If none fit, return 'Other'.`,
      });
      const suggested = response.text?.trim() as Category;
      if (categories.includes(suggested)) {
        setCategory(suggested);
      }
    } catch (err) {
      console.error('AI Categorization failed', err);
    } finally {
      setIsAiCategorizing(false);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col space-y-12">
      <header className="flex items-center justify-between">
        <button onClick={onCancel} className="p-1 text-slate-900 hover:bg-slate-100 rounded-sm">
          <ChevronLeft size={24} strokeWidth={2.5} />
        </button>
        <h2 className="text-xs font-black text-slate-900 uppercase tracking-[0.3em]">Quick Entry</h2>
        <div className="w-8" />
      </header>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col space-y-12">
        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block text-center">Amount (INR)</label>
          <div className="flex items-center justify-center gap-2 border-b-2 border-slate-900 pb-4 max-w-[200px] mx-auto">
            <span className="text-3xl font-black text-slate-900">{CURRENCY_SYMBOL}</span>
            <input
              ref={amountRef}
              type="number"
              step="0.01"
              min="0"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full text-5xl font-black text-center bg-transparent focus:outline-none placeholder:text-slate-200 text-slate-900"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</label>
            <button 
              type="button" 
              onClick={() => setIsAddingCategory(true)}
              className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-1 border border-slate-900 px-2 py-1 rounded-sm"
            >
              <Plus size={10} strokeWidth={4} /> New
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => handleQuickAdd(cat)}
                className={`py-3 px-2 border-2 text-[10px] font-black uppercase tracking-widest transition-all text-center rounded-sm ${
                  category === cat 
                    ? 'border-slate-900 bg-slate-900 text-white' 
                    : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Notes</label>
            {note.length > 2 && (
              <button 
                type="button" 
                onClick={suggestCategory}
                disabled={isAiCategorizing}
                className="text-[10px] flex items-center gap-1 font-black text-slate-900 uppercase underline"
              >
                {isAiCategorizing ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />}
                Auto-Cat
              </button>
            )}
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Description..."
            className="w-full p-4 border-2 border-slate-100 rounded-sm focus:border-slate-900 focus:outline-none text-sm font-bold text-slate-900 placeholder:text-slate-200 transition-all uppercase tracking-tighter"
          />
        </div>

        <div className="pt-8">
          <button
            type="submit"
            className="w-full py-5 bg-slate-900 text-white rounded-sm font-black text-lg shadow-lg active:translate-y-1 transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em]"
          >
            <Check size={20} strokeWidth={4} />
            Confirm
          </button>
        </div>
      </form>

      {isAddingCategory && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-white p-6 w-full max-w-xs rounded-sm shadow-2xl space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">New Category</h3>
              <button onClick={() => setIsAddingCategory(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddNewCategory} className="space-y-4">
              <input
                ref={newCatRef}
                autoFocus
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Name..."
                className="w-full p-3 border-2 border-slate-900 rounded-sm font-bold text-sm focus:outline-none"
              />
              <button type="submit" className="w-full py-3 bg-slate-900 text-white font-black uppercase text-xs tracking-widest rounded-sm">
                Add
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddExpenseForm;
