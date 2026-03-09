import Dexie, { type Table } from 'dexie';
import type { Account, Category, Transaction, Budget, RecurringTransaction } from '../types';

export class MoneyTrackerDB extends Dexie {
  accounts!: Table<Account>;
  categories!: Table<Category>;
  transactions!: Table<Transaction>;
  budgets!: Table<Budget>;
  recurring!: Table<RecurringTransaction>;

  constructor() {
    super('MoneyTrackerDB');
    this.version(1).stores({
      accounts: '++id, type, name',
      categories: '++id, type, name',
      transactions: '++id, accountId, categoryId, type, date, createdAt',
      budgets: '++id, categoryId, period',
      recurring: '++id, accountId, categoryId, nextDate, isActive',
    });
    // v2: wipe all dummy-seeded data, keep only categories
    this.version(2).stores({
      accounts: '++id, type, name',
      categories: '++id, type, name',
      transactions: '++id, accountId, categoryId, type, date, createdAt',
      budgets: '++id, categoryId, period',
      recurring: '++id, accountId, categoryId, nextDate, isActive',
    }).upgrade(tx => {
      tx.table('accounts').clear();
      tx.table('transactions').clear();
      tx.table('budgets').clear();
      tx.table('recurring').clear();
      tx.table('categories').clear();
    });
  }
}

export const db = new MoneyTrackerDB();

// Seed default categories only — no dummy accounts, transactions, or budgets
export async function seedDefaultData() {
  const count = await db.categories.count();
  if (count > 0) return;

  await db.categories.bulkAdd([
    { name: 'Salary', icon: 'briefcase', color: '#27AE60', type: 'income', isDefault: true },
    { name: 'Freelance', icon: 'laptop', color: '#2ECC71', type: 'income', isDefault: true },
    { name: 'Investment', icon: 'trending-up', color: '#1ABC9C', type: 'income', isDefault: true },
    { name: 'Food & Dining', icon: 'utensils', color: '#E67E22', type: 'expense', isDefault: true },
    { name: 'Transport', icon: 'car', color: '#3498DB', type: 'expense', isDefault: true },
    { name: 'Shopping', icon: 'shopping-bag', color: '#9B59B6', type: 'expense', isDefault: true },
    { name: 'Entertainment', icon: 'film', color: '#E74C3C', type: 'expense', isDefault: true },
    { name: 'Health', icon: 'heart-pulse', color: '#1ABC9C', type: 'expense', isDefault: true },
    { name: 'Housing', icon: 'home', color: '#34495E', type: 'expense', isDefault: true },
    { name: 'Utilities', icon: 'zap', color: '#F39C12', type: 'expense', isDefault: true },
    { name: 'Education', icon: 'graduation-cap', color: '#2980B9', type: 'expense', isDefault: true },
    { name: 'Transfer', icon: 'arrow-left-right', color: '#7F8C8D', type: 'transfer', isDefault: true },
  ]);
}
