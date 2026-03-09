import { useState, useMemo } from 'react'
import { Plus, Search, Filter, ArrowUpRight, ArrowDownLeft, ArrowLeftRight, Trash2 } from 'lucide-react'
import { useTransactions, useCategories, useAccounts, formatCurrency, formatDate, groupByDate } from '../hooks/useData'
import TransactionModal from '../components/Transactions/TransactionModal'
import { db } from '../db/database'

export default function Transactions() {
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')
  const transactions = useTransactions()
  const categories = useCategories()
  const accounts = useAccounts()

  const filtered = useMemo(() => {
    if (!transactions) return []
    return transactions.filter(t => {
      const matchType = filterType === 'all' || t.type === filterType
      const matchSearch = !search || t.description.toLowerCase().includes(search.toLowerCase())
      return matchType && matchSearch
    })
  }, [transactions, filterType, search])

  const grouped = useMemo(() => groupByDate(filtered), [filtered])

  const getCat = (id: number) => categories?.find(c => c.id === id)
  const getAcc = (id: number) => accounts?.find(a => a.id === id)

  async function deleteTransaction(id: number) {
    const t = await db.transactions.get(id)
    if (!t) return
    const acc = await db.accounts.get(t.accountId)
    if (acc) {
      const delta = t.type === 'income' ? -t.amount : t.amount
      await db.accounts.update(t.accountId, { balance: acc.balance + delta })
    }
    await db.transactions.delete(id)
  }

  return (
    <div className="page">
      {/* Search bar */}
      <div style={{ padding: '12px 20px', background: 'white', borderBottom: '1px solid var(--gray-100)', position: 'sticky', top: 'var(--header-height)', zIndex: 100 }}>
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search size={16} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
          <input
            className="input"
            placeholder="Search transactions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 38, background: 'var(--gray-50)' }}
          />
        </div>
        <div className="segment-control">
          {(['all', 'income', 'expense'] as const).map(f => (
            <button key={f} className={`segment-btn${filterType === f ? ' active' : ''}`} onClick={() => setFilterType(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '16px 20px' }}>
        {Object.entries(grouped).length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--gray-400)' }}>
            <p style={{ fontSize: 40, marginBottom: 12 }}>💸</p>
            <p style={{ fontWeight: 600, fontSize: 15 }}>No transactions found</p>
          </div>
        )}
        {Object.entries(grouped).map(([date, txs]) => (
          <div key={date} style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <p className="section-title" style={{ margin: 0 }}>{date}</p>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-400)' }}>
                {txs.length} {txs.length === 1 ? 'item' : 'items'}
              </p>
            </div>
            <div className="card">
              {txs.map((t, i) => {
                const cat = getCat(t.categoryId)
                const acc = getAcc(t.accountId)
                const isIncome = t.type === 'income'
                const isTransfer = t.type === 'transfer'
                return (
                  <div key={t.id}>
                    {i > 0 && <div className="divider" />}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', position: 'relative' }}>
                      <div className="icon-circle" style={{ background: (cat?.color ?? '#94a3b8') + '18' }}>
                        {isTransfer ? <ArrowLeftRight size={17} color={cat?.color ?? '#94a3b8'} />
                          : isIncome ? <ArrowDownLeft size={17} color={cat?.color ?? '#94a3b8'} />
                          : <ArrowUpRight size={17} color={cat?.color ?? '#94a3b8'} />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</p>
                        <p style={{ fontSize: 12, color: 'var(--gray-400)', fontWeight: 500 }}>{cat?.name} · {acc?.name}</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                        <p style={{ fontSize: 15, fontWeight: 700, color: isIncome ? 'var(--success)' : isTransfer ? 'var(--navy-500)' : 'var(--danger)' }}>
                          {isIncome ? '+' : isTransfer ? '' : '-'}{formatCurrency(t.amount)}
                        </p>
                        <button onClick={() => t.id && deleteTransaction(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
                          <Trash2 size={14} color="var(--gray-300)" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <button className="fab" onClick={() => setShowModal(true)}>
        <Plus size={24} />
      </button>

      {showModal && <TransactionModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
