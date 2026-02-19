
import { Category } from './types';

export const CURRENCY_SYMBOL = '₹';

export const DEFAULT_CATEGORIES: Category[] = [
  'Groceries',
  'Dining Out',
  'Transport',
  'Shopping',
  'Bills',
  'Health',
  'Entertainment',
  'Other'
];

export const CATEGORY_COLORS: Record<string, string> = {
  'Groceries': '#0f172a', // slate-900
  'Dining Out': '#334155', // slate-700
  'Transport': '#475569', // slate-600
  'Shopping': '#64748b', // slate-500
  'Bills': '#1e293b', // slate-800
  'Health': '#020617', // slate-950
  'Entertainment': '#3f3f46', // zinc-700
  'Other': '#71717a'  // zinc-500
};

// Fallback color for custom categories
export const getCategoryColor = (cat: string) => CATEGORY_COLORS[cat] || '#18181b'; // zinc-900
