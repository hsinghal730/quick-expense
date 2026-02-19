
export type Category = string;

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  note: string;
  date: string; // ISO string
}

export interface CategoryData {
  name: Category;
  total: number;
  percentage: number;
  color: string;
}

export type ViewState = 'dashboard' | 'add' | 'breakdown';
