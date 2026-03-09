import { useState } from 'react'
import { Plus, Target, X, Check, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useBudgets, useCategories, useMonthTransactions, formatCurrency } from '../hooks/useData'
import { db } from '../db/database'

export default function Budget() {
  const budgets = useBudgets()
  const categories = useCategories()
  const now = new Date()
  const monthTx = useMonthTransactions(now.getFullYear(), now.getMonth())
  const [showModal, setShowModal] = useState(false)

  // Calculate spent per category this month
  const spentByCategory: Record<number, number> = {}
  monthTx?.forEach(t => {
    if (t.type === 'expense') {
      spentByCategory[t.categoryId] = (spentByCategory[t.categoryId] ?? 0) + t.amount
    }
  })

  const getCat = (id: number) => categories?.find(c => c.id === id)

  const totalBudget = budgets?.reduce((s, b) => s + b.amount, 0) ?? 0
  const totalSpent = budgets?.reduce((s, b) => s + (spentByCategory[b.categoryId] ?? 0), 0) ?? 0
  const overallPct = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0

  return (
    <div className="page">
      {/* Overview card */}
      <div style={{ padding: '16px 20px 0' }}>
        <div className="card hero-gradient" style={{ padding: 20, marginBottom: 20 }}>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 700, marginBottom: 4, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            {now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} Budget
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 }}>
            <div>
              <p style={{ color: 'white', fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }}>{formatCurrency(totalSpent)}</p>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: 500 }}>of {formatCurrency(totalBudget)} budgeted</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ color: overallPct > 90 ? '#fca5a5' : '#b8f0d0', fontSize: 24, fontWeight: 700 }}>{overallPct.toFixed(0)}%</p>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>used</p>
            </div>
          </div>
          <div className="progress-bar" style={{ background: 'rgba(255,255,255,0.2)' }}>
            <div className="progress-fill" style={{ width: `${overallPct}%`, background: overallPct > 90 ? 'var(--danger)' : overallPct > 75 ? 'var(--warning)' : '#b8f0d0' }} />
          </div>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 8 }}>
            {formatCurrency(totalBudget - totalSpent)} remaining
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <p className="section-title" style={{ margin: 0 }}>Category Budgets</p>
          <button onClick={() => setShowModal(true)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: 13 }}>
            <Plus size={14} /> Add Budget
          </button>
        </div>

        {budgets?.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--gray-400)' }}>
            <Target size={40} color="var(--gray-200)" style={{ marginBottom: 12 }} />
            <p style={{ fontWeight: 600, fontSize: 15 }}>No budgets yet</p>
            <p style={{ fontSize: 13, marginTop: 6 }}>Set spending limits for each category</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {budgets?.map(budget => {
            const cat = getCat(budget.categoryId)
            const spent = spentByCategory[budget.categoryId] ?? 0
            const pct = Math.min(100, (spent / budget.amount) * 100)
            const remaining = budget.amount - spent
            const isOver = spent > budget.amount
            const isWarning = pct > 75

            return (
              <div key={budget.id} className="card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: (cat?.color ?? '#94a3b8') + '18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {isOver
                        ? <AlertTriangle size={16} color="var(--danger)" />
                        : <CheckCircle2 size={16} color={cat?.color ?? '#94a3b8'} />
                      }
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--navy-900)' }}>{cat?.name}</p>
                      <p style={{ fontSize: 12, color: 'var(--gray-400)', fontWeight: 500 }}>{budget.period}</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: isOver ? 'var(--danger)' : 'var(--navy-900)' }}>
                      {formatCurrency(spent)}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--gray-400)' }}>/ {formatCurrency(budget.amount)}</p>
                  </div>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{
                    width: `${pct}%`,
                    background: isOver ? 'var(--danger)' : isWarning ? 'var(--warning)' : cat?.color ?? '#94a3b8',
                  }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: isOver ? 'var(--danger)' : 'var(--success)' }}>
                    {isOver ? `Over by ${formatCurrency(Math.abs(remaining))}` : `${formatCurrency(remaining)} left`}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--gray-400)' }}>{pct.toFixed(0)}%</span>
                </div>
              </div>
            )
          })}
        </div>
        <div style={{ height: 16 }} />
      </div>

      {showModal && <AddBudgetModal onClose={() => setShowModal(false)} />}
    </div>
  )
}

function AddBudgetModal({ onClose }: { onClose: () => void }) {
  const categories = useCategories()
  const expCats = categories?.filter(c => c.type === 'expense') ?? []
  const [categoryId, setCategoryId] = useState(0)
  const [amount, setAmount] = useState('')
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('monthly')
  const [saving, setSaving] = useState(false)

  async function save() {
    if (!categoryId || !amount) return
    setSaving(true)
    const cat = categories?.find(c => c.id === categoryId)
    await db.budgets.add({
      categoryId, amount: parseFloat(amount), period,
      startDate: new Date(),
      color: cat?.color ?? '#94a3b8',
    })
    setSaving(false)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="sheet-handle" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px 16px' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>New Budget</h2>
          <button onClick={onClose} className="btn btn-icon btn-ghost"><X size={20} color="var(--gray-500)" /></button>
        </div>
        <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label className="section-title">Category</label>
            <select className="input" value={categoryId} onChange={e => setCategoryId(Number(e.target.value))}>
              <option value={0}>Select category</option>
              {expCats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="section-title">Budget Amount</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', fontWeight: 600 }}>$</span>
              <input className="input" type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} style={{ paddingLeft: 30 }} />
            </div>
          </div>
          <div>
            <label className="section-title">Period</label>
            <div className="segment-control">
              {(['weekly', 'monthly', 'yearly'] as const).map(p => (
                <button key={p} className={`segment-btn${period === p ? ' active' : ''}`} onClick={() => setPeriod(p)}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" onClick={save} disabled={saving || !categoryId || !amount} style={{ width: '100%', padding: '15px', opacity: (!categoryId || !amount) ? 0.5 : 1, marginBottom: 8 }}>
            <Check size={18} /> Save Budget
          </button>
        </div>
      </div>
    </div>
  )
}
