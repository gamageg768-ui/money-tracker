import { useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { useTransactions, useCategories, formatCurrency } from '../hooks/useData'

export default function Analytics() {
  const [period, setPeriod] = useState<'1m' | '3m' | '6m'>('3m')
  const transactions = useTransactions()
  const categories = useCategories()

  const now = new Date()

  // Build monthly data for line chart
  const months = period === '1m' ? 1 : period === '3m' ? 3 : 6
  const chartData = Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1)
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    const txs = transactions?.filter(t => {
      const td = t.date instanceof Date ? t.date : new Date(t.date)
      return td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear()
    }) ?? []
    const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { month: label, income, expense, net: income - expense }
  })

  // Category spending breakdown (current month)
  const monthTxs = transactions?.filter(t => {
    const d = t.date instanceof Date ? t.date : new Date(t.date)
    return t.type === 'expense' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }) ?? []

  const catSpend: Record<number, number> = {}
  monthTxs.forEach(t => { catSpend[t.categoryId] = (catSpend[t.categoryId] ?? 0) + t.amount })

  const pieData = Object.entries(catSpend).map(([id, amount]) => {
    const cat = categories?.find(c => c.id === Number(id))
    return { name: cat?.name ?? 'Other', value: amount, color: cat?.color ?? '#94a3b8' }
  }).sort((a, b) => b.value - a.value).slice(0, 6)

  const totalMonthSpend = pieData.reduce((s, d) => s + d.value, 0)

  // Savings rate
  const totalIncome = chartData.reduce((s, d) => s + d.income, 0)
  const totalExpense = chartData.reduce((s, d) => s + d.expense, 0)
  const savingsRate = totalIncome > 0 ? Math.max(0, ((totalIncome - totalExpense) / totalIncome) * 100) : 0

  return (
    <div className="page">
      <div style={{ padding: '16px 20px 0' }}>
        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <div className="card" style={{ padding: 16 }}>
            <p style={{ fontSize: 12, color: 'var(--gray-400)', fontWeight: 600, marginBottom: 6, letterSpacing: '0.04em' }}>AVG MONTHLY</p>
            <p style={{ fontSize: 20, fontWeight: 800, color: 'var(--navy-900)' }}>{formatCurrency(totalExpense / Math.max(1, months))}</p>
            <p style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 4 }}>expenses</p>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <p style={{ fontSize: 12, color: 'var(--gray-400)', fontWeight: 600, marginBottom: 6, letterSpacing: '0.04em' }}>SAVINGS RATE</p>
            <p style={{ fontSize: 20, fontWeight: 800, color: savingsRate >= 20 ? 'var(--success)' : savingsRate >= 10 ? 'var(--warning)' : 'var(--danger)' }}>
              {savingsRate.toFixed(1)}%
            </p>
            <p style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 4 }}>of income saved</p>
          </div>
        </div>

        {/* Period toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <p className="section-title" style={{ margin: 0 }}>Cash Flow</p>
          <div className="segment-control" style={{ width: 'auto' }}>
            {(['1m', '3m', '6m'] as const).map(p => (
              <button key={p} className={`segment-btn${period === p ? ' active' : ''}`} onClick={() => setPeriod(p)} style={{ padding: '6px 12px' }}>
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Area Chart */}
        <div className="card" style={{ padding: '16px 8px 8px', marginBottom: 20 }}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fontWeight: 600, fill: 'var(--gray-400)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--gray-400)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-md)', fontSize: 13, fontFamily: 'inherit' }}
                formatter={(v: number) => formatCurrency(v)}
              />
              <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#incomeGrad)" name="Income" />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" name="Expenses" />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981' }} />
              <span style={{ fontSize: 12, color: 'var(--gray-500)', fontWeight: 600 }}>Income</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444' }} />
              <span style={{ fontSize: 12, color: 'var(--gray-500)', fontWeight: 600 }}>Expenses</span>
            </div>
          </div>
        </div>

        {/* Spending breakdown */}
        <p className="section-title" style={{ marginBottom: 12 }}>This Month's Spending</p>
        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          {pieData.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '24px', fontSize: 14 }}>No expense data</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-md)', fontSize: 13 }} formatter={(v: number) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {pieData.map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--navy-800)' }}>{item.name}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ width: 60 }}>
                        <div className="progress-fill" style={{ width: `${(item.value / totalMonthSpend) * 100}%`, background: item.color }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy-900)', minWidth: 60, textAlign: 'right' }}>
                        {formatCurrency(item.value)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
