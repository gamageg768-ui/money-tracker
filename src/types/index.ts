export type TransactionType = 'income' | 'expense' | 'transfer';
export type AccountType = 'checking' | 'savings' | 'credit' | 'investment' | 'cash';
export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';

export interface Account {
  id?: number;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  color: string;
  icon: string;
  createdAt: Date;
}

export interface Category {
  id?: number;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  isDefault: boolean;
}

export interface Transaction {
  id?: number;
  accountId: number;
  toAccountId?: number;
  categoryId: number;
  type: TransactionType;
  amount: number;
  description: string;
  date: Date;
  tags: string[];
  note?: string;
  createdAt: Date;
}

export interface Budget {
  id?: number;
  categoryId: number;
  amount: number;
  period: BudgetPeriod;
  startDate: Date;
  endDate?: Date;
  color: string;
}

export interface RecurringTransaction {
  id?: number;
  accountId: number;
  categoryId: number;
  type: TransactionType;
  amount: number;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  nextDate: Date;
  isActive: boolean;
}
