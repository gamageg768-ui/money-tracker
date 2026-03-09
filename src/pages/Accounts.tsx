import { useState } from 'react'
import { Plus, X, Check, CreditCard, Building2, PiggyBank, TrendingUp, Wallet, Banknote } from 'lucide-react'
import { useAccounts, useTransactions, formatCurrency } from '../hooks/useData'
import { db } from '../db/database'
import type { AccountType } from '../types'

const ACCOUNT_ICONS: Record<AccountType, React.ReactNode> = {
  checking: <Building2 size={20} />,
  savings: <PiggyBank size={20} />,
  credit: <CreditCard size={20} />,
  investment: <TrendingUp size={20} />,
  cash: <Banknote size={20} />,
}

const ACCOUNT_COLORS = [
  '#1260A4', '#1A7CC8', '#3A9ED4', '#62BBE8', '#9ED4F5',
  '#2EAD6B', '#E03E3E', '#8B5CF6', '#F59E0B', '#64748B',
]

export default function Accounts() {
  const accounts = useAccounts()
  const transactions = useTransactions()
  const [showModal, setShowModal] = useState(false)
  const [selectedAccount, setSelectedAccount] = useState<number | null>(null)

  const totalAssets = accounts?.filter(a => a.balance > 0).reduce((s, a) => s + a.balance, 0) ?? 0
  const totalDebts = accounts?.filter(a => a.balance < 0).reduce((s, a) => s + Math.abs(a.balance), 0) ?? 0
  const netWorth = totalAssets - totalDebts

  const getAccTransactions = (id: number) =>
    transactions?.filter(t => t.accountId === id).slice(0, 3) ?? []

  return (
    <div className="page">
      <div style={{ padding: '16px 20px 0' }}>
        {/* Net Worth Card */}
        <div className="card hero-gradient" style={{ padding: '20px', marginBottom: 20 }}>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', marginBottom: 8, textTransform: 'uppercase' }}>Net Worth</p>
          <p style={{ color: 'white', fontSize: 32, fontWeight: 700, letterSpacing: -1, marginBottom: 16 }}>
            {formatCurrency(netWorth)}
          </p>
          <div style={{ display: 'flex', gap: 20 }}>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 11, fontWeight: 700, marginBottom: 4, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Assets</p>
              <p style={{ color: '#b8f0d0', fontSize: 16, fontWeight: 700 }}>{formatCurrency(totalAssets)}</p>
            </div>
            <div style={{ width: 1, background: 'rgba(255,255,255,0.15)' }} />
            <div>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 11, fontWeight: 700, marginBottom: 4, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Debts</p>
              <p style={{ color: '#ffc8c8', fontSize: 16, fontWeight: 700 }}>{formatCurrency(totalDebts)}</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <p className="section-title" style={{ margin: 0 }}>My Accounts</p>
          <button onClick={() => setShowModal(true)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: 13 }}>
            <Plus size={14} /> Add Account
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {accounts?.map(acc => (
            <div key={acc.id}>
              <div
                className="card"
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedAccount(selectedAccount === acc.id ? null : acc.id!)}
              >
                <div style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: acc.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', color: acc.color, flexShrink: 0 }}>
                    {ACCOUNT_ICONS[acc.type]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--navy-900)', marginBottom: 2 }}>{acc.name}</p>
                    <p style={{ fontSize: 12, color: 'var(--gray-400)', fontWeight: 500, textTransform: 'capitalize' }}>{acc.type} account</p>
                  </div>
                  <p style={{ fontSize: 18, fontWeight: 800, color: acc.balance < 0 ? 'var(--danger)' : 'var(--navy-900)' }}>
                    {formatCurrency(acc.balance)}
                  </p>
                </div>
                {selectedAccount === acc.id && (
                  <div style={{ borderTop: '1px solid var(--gray-100)', padding: '12px 16px' }}>
                    <p className="section-title" style={{ marginBottom: 8 }}>Recent</p>
                    {getAccTransactions(acc.id!).length === 0 && (
                      <p style={{ fontSize: 13, color: 'var(--gray-400)', textAlign: 'center', padding: '12px 0' }}>No transactions</p>
                    )}
                    {getAccTransactions(acc.id!).map((t, i, arr) => (
                      <div key={t.id}>
                        {i > 0 && <div className="divider" style={{ margin: '0 0' }} />}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0' }}>
                          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--navy-800)' }}>{t.description}</p>
                          <p style={{ fontSize: 13, fontWeight: 700, color: t.type === 'income' ? 'var(--success)' : 'var(--danger)' }}>
                            {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div style={{ height: 16 }} />
      </div>

      {showModal && <AddAccountModal onClose={() => setShowModal(false)} />}
    </div>
  )
}

function AddAccountModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const [type, setType] = useState<AccountType>('checking')
  const [balance, setBalance] = useState('')
  const [color, setColor] = useState(ACCOUNT_COLORS[0])
  const [saving, setSaving] = useState(false)

  async function save() {
    if (!name || balance === '') return
    setSaving(true)
    await db.accounts.add({
      name, type, balance: parseFloat(balance),
      currency: 'USD', color, icon: type, createdAt: new Date(),
    })
    setSaving(false)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="sheet-handle" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px 16px' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>New Account</h2>
          <button onClick={onClose} className="btn btn-icon btn-ghost"><X size={20} color="var(--gray-500)" /></button>
        </div>
        <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label className="section-title">Account Name</label>
            <input className="input" placeholder="e.g. Chase Checking" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <label className="section-title">Account Type</label>
            <select className="input" value={type} onChange={e => setType(e.target.value as AccountType)}>
              <option value="checking">Checking</option>
              <option value="savings">Savings</option>
              <option value="credit">Credit Card</option>
              <option value="investment">Investment</option>
              <option value="cash">Cash</option>
            </select>
          </div>
          <div>
            <label className="section-title">Current Balance</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', fontWeight: 600 }}>$</span>
              <input className="input" type="number" placeholder="0.00" value={balance} onChange={e => setBalance(e.target.value)} style={{ paddingLeft: 30 }} />
            </div>
          </div>
          <div>
            <label className="section-title">Color</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {ACCOUNT_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  style={{
                    width: 32, height: 32, borderRadius: 10, background: c, border: 'none', cursor: 'pointer',
                    outline: color === c ? `3px solid ${c}` : 'none',
                    outlineOffset: 2, transition: 'all 0.15s',
                  }}
                />
              ))}
            </div>
          </div>
          <button className="btn btn-primary" onClick={save} disabled={saving || !name || balance === ''} style={{ width: '100%', padding: '15px', opacity: (!name || balance === '') ? 0.5 : 1, marginBottom: 8 }}>
            <Check size={18} /> Add Account
          </button>
        </div>
      </div>
    </div>
  )
}
