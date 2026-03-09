import { useState } from 'react'
import { X, Check } from 'lucide-react'
import { db } from '../../db/database'
import { useAccounts, useCategories } from '../../hooks/useData'
import type { TransactionType } from '../../types'

interface Props { onClose: () => void; }

export default function TransactionModal({ onClose }: Props) {
  const accounts = useAccounts()
  const categories = useCategories()

  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [accountId, setAccountId] = useState<number>(0)
  const [categoryId, setCategoryId] = useState<number>(0)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  const filteredCats = categories?.filter(c => c.type === type) ?? []

  async function handleSave() {
    if (!amount || !description || !accountId || !categoryId) return
    setSaving(true)
    try {
      const amt = parseFloat(amount)
      await db.transactions.add({
        accountId, categoryId, type,
        amount: amt,
        description,
        date: new Date(date),
        tags: [],
        note,
        createdAt: new Date(),
      })
      // Update account balance
      const acc = await db.accounts.get(accountId)
      if (acc) {
        const delta = type === 'income' ? amt : -amt
        await db.accounts.update(accountId, { balance: acc.balance + delta })
      }
      onClose()
    } catch (e) {
      console.error(e)
    }
    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="sheet-handle" />

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px 16px' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--navy-900)' }}>New Transaction</h2>
          <button onClick={onClose} className="btn btn-icon btn-ghost">
            <X size={20} color="var(--gray-500)" />
          </button>
        </div>

        <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Type toggle */}
          <div className="segment-control">
            {(['expense', 'income', 'transfer'] as TransactionType[]).map(t => (
              <button key={t} className={`segment-btn${type === t ? ' active' : ''}`} onClick={() => { setType(t); setCategoryId(0) }}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div>
            <label className="section-title">Amount</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', fontSize: 16, fontWeight: 600 }}>$</span>
              <input
                className="input"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                style={{ paddingLeft: 30, fontSize: 22, fontWeight: 700, color: type === 'income' ? 'var(--success)' : type === 'expense' ? 'var(--danger)' : 'var(--navy-700)' }}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="section-title">Description</label>
            <input className="input" placeholder="What was this for?" value={description} onChange={e => setDescription(e.target.value)} />
          </div>

          {/* Account */}
          <div>
            <label className="section-title">Account</label>
            <select className="input" value={accountId} onChange={e => setAccountId(Number(e.target.value))}>
              <option value={0}>Select account</option>
              {accounts?.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="section-title">Category</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {filteredCats.map(c => (
                <button
                  key={c.id}
                  onClick={() => setCategoryId(c.id!)}
                  style={{
                    padding: '7px 14px', borderRadius: 999, border: 'none', cursor: 'pointer',
                    background: categoryId === c.id ? c.color : c.color + '18',
                    color: categoryId === c.id ? 'white' : c.color,
                    fontSize: 13, fontWeight: 600, transition: 'all 0.15s',
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="section-title">Date</label>
            <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>

          {/* Note */}
          <div>
            <label className="section-title">Note (optional)</label>
            <textarea
              className="input"
              placeholder="Add a note..."
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              style={{ resize: 'none' }}
            />
          </div>

          {/* Save */}
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving || !amount || !description || !accountId || !categoryId}
            style={{ width: '100%', padding: '15px', fontSize: 16, opacity: (!amount || !description || !accountId || !categoryId) ? 0.5 : 1, marginBottom: 8 }}
          >
            {saving ? 'Saving...' : <><Check size={18} /> Save Transaction</>}
          </button>
        </div>
      </div>
    </div>
  )
}
