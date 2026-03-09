import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import type { Transaction } from '../types'

export function useAccounts() {
  return useLiveQuery(() => db.accounts.toArray(), [])
}

export function useCategories() {
  return useLiveQuery(() => db.categories.toArray(), [])
}

export function useTransactions(limit?: number) {
  return useLiveQuery(async () => {
    const q = db.transactions.orderBy('date').reverse()
    return limit ? q.limit(limit).toArray() : q.toArray()
  }, [limit])
}

export function useBudgets() {
  return useLiveQuery(() => db.budgets.toArray(), [])
}

export function useMonthTransactions(year: number, month: number) {
  return useLiveQuery(async () => {
    const start = new Date(year, month, 1)
    const end = new Date(year, month + 1, 0, 23, 59, 59)
    return db.transactions.where('date').between(start, end).toArray()
  }, [year, month])
}

export function formatCurrency(amount: number, symbol = '$'): string {
  const abs = Math.abs(amount)
  if (abs >= 1_000_000) return `${symbol}${(abs / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `${symbol}${(abs / 1_000).toFixed(1)}K`
  return `${symbol}${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatDate(date: Date): string {
  const d = date instanceof Date ? date : new Date(date)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function groupByDate(transactions: Transaction[]) {
  const groups: Record<string, Transaction[]> = {}
  transactions.forEach(t => {
    const key = formatDate(t.date instanceof Date ? t.date : new Date(t.date))
    if (!groups[key]) groups[key] = []
    groups[key].push(t)
  })
  return groups
}
