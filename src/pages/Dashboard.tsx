import { useState } from 'react'
import { TrendingUp, TrendingDown, Eye, EyeOff, Plus, ArrowUpRight, ArrowDownLeft, ChevronRight, Building2, PiggyBank, CreditCard, Banknote, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAccounts, useTransactions, useCategories, formatCurrency, formatDate } from '../hooks/useData'
import TransactionModal from '../components/Transactions/TransactionModal'
import type { AccountType } from '../types'

const ACCOUNT_ICONS: Record<AccountType, React.ReactNode> = {
  checking:   <Building2 size={18} />,
  savings:    <PiggyBank size={18} />,
  credit:     <CreditCard size={18} />,
  investment: <TrendingUp size={18} />,
  cash:       <Banknote size={18} />,
}

export default function Dashboard() {
  const navigate = useNavigate()
  const accounts = useAccounts()
  const transactions = useTransactions(8)
  const categories = useCategories()
  const [hideBalance, setHideBalance] = useState(false)
  const [showModal, setShowModal] = useState(false)

  const now = new Date()
  const monthTransactions = transactions?.filter(t => {
    const d = t.date instanceof Date ? t.date : new Date(t.date)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }) ?? []

  const totalBalance = accounts?.reduce((s, a) => s + a.balance, 0) ?? 0
  const monthIncome  = monthTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const monthExpense = monthTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  const getCategoryById = (id: number) => categories?.find(c => c.id === id)
  const getAccountById  = (id: number) => accounts?.find(a => a.id === id)

  const greeting = () => {
    const h = now.getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="page" style={{ background: 'var(--bg-primary)' }}>

      {/* ── Hero ── */}
      <div className="hero-gradient" style={{
        padding: '56px 20px 28px',
        borderRadius: '0 0 28px 28px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* subtle circles */}
        <div style={{ position:'absolute', top:-80, right:-60, width:220, height:220, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }} />
        <div style={{ position:'absolute', bottom:-50, left:-50, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,0.04)' }} />

        {/* Greeting row */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 }}>
          <div>
            <p style={{ color:'rgba(255,255,255,0.55)', fontSize:13, fontWeight:500, marginBottom:3 }}>
              {now.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}
            </p>
            <h2 style={{ color:'white', fontSize:20, fontWeight:700 }}>{greeting()}</h2>
          </div>
          <button
            style={{ width:34, height:34, borderRadius:'50%', background:'rgba(255,255,255,0.15)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}
            onClick={() => setHideBalance(v => !v)}
          >
            {hideBalance
              ? <EyeOff size={16} color="rgba(255,255,255,0.7)" />
              : <Eye    size={16} color="rgba(255,255,255,0.7)" />}
          </button>
        </div>

        {/* Balance */}
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <p style={{ color:'rgba(255,255,255,0.55)', fontSize:12, fontWeight:600, letterSpacing:'0.06em', marginBottom:6, textTransform:'uppercase' }}>
            Total Balance
          </p>
          <h1 style={{ color:'white', fontSize:44, fontWeight:700, letterSpacing:-1.5, lineHeight:1 }}>
            {hideBalance ? '••••••' : formatCurrency(totalBalance)}
          </h1>
        </div>

        {/* Month summary pills */}
        <div style={{ display:'flex', gap:10 }}>
          <div style={{ flex:1, background:'rgba(255,255,255,0.12)', borderRadius:14, padding:'12px 14px', backdropFilter:'blur(8px)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:5 }}>
              <div style={{ width:24, height:24, borderRadius:7, background:'rgba(52,199,89,0.3)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <TrendingUp size={13} color="#6ee7b7" />
              </div>
              <span style={{ color:'rgba(255,255,255,0.55)', fontSize:12, fontWeight:500 }}>Income</span>
            </div>
            <p style={{ color:'white', fontSize:17, fontWeight:700 }}>{formatCurrency(monthIncome)}</p>
          </div>
          <div style={{ flex:1, background:'rgba(255,255,255,0.12)', borderRadius:14, padding:'12px 14px', backdropFilter:'blur(8px)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:5 }}>
              <div style={{ width:24, height:24, borderRadius:7, background:'rgba(255,59,48,0.3)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <TrendingDown size={13} color="#fca5a5" />
              </div>
              <span style={{ color:'rgba(255,255,255,0.55)', fontSize:12, fontWeight:500 }}>Expenses</span>
            </div>
            <p style={{ color:'white', fontSize:17, fontWeight:700 }}>{formatCurrency(monthExpense)}</p>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ padding:'24px 16px 0' }}>

        {/* Accounts */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <p className="section-title" style={{ margin:0 }}>Accounts</p>
          <button onClick={() => navigate('/accounts')} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--ios-blue)', fontSize:14, fontWeight:600, display:'flex', alignItems:'center', gap:2 }}>
            See all <ChevronRight size={14} />
          </button>
        </div>

        {accounts && accounts.length === 0 ? (
          <div className="card" style={{ padding:'28px 20px', textAlign:'center' }}>
            <Wallet size={32} color="var(--separator-opaque)" style={{ marginBottom:10 }} />
            <p style={{ fontWeight:600, color:'var(--label-1)', marginBottom:4 }}>No accounts yet</p>
            <p style={{ fontSize:13, color:'var(--label-3)', marginBottom:16 }}>Add an account to start tracking</p>
            <button className="btn btn-primary" style={{ fontSize:14, padding:'9px 20px' }} onClick={() => navigate('/accounts')}>
              <Plus size={15} /> Add Account
            </button>
          </div>
        ) : (
          <div className="card">
            {accounts?.map((acc, i) => (
              <div key={acc.id}>
                {i > 0 && <div className="divider" style={{ marginLeft:68 }} />}
                <div className="list-row" onClick={() => navigate('/accounts')}>
                  <div className="icon-circle" style={{ background: acc.color + '18', color: acc.color }}>
                    {ACCOUNT_ICONS[acc.type] ?? <Wallet size={18} />}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ fontSize:15, fontWeight:600, color:'var(--label-1)', marginBottom:1 }}>{acc.name}</p>
                    <p style={{ fontSize:12, color:'var(--label-3)', fontWeight:500, textTransform:'capitalize' }}>{acc.type}</p>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <p style={{ fontSize:16, fontWeight:700, color: acc.balance < 0 ? 'var(--ios-red)' : 'var(--label-1)' }}>
                      {hideBalance ? '••••' : formatCurrency(acc.balance)}
                    </p>
                    <ChevronRight size={14} color="var(--label-4)" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recent Transactions */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:28, marginBottom:10 }}>
          <p className="section-title" style={{ margin:0 }}>Recent Activity</p>
          <button onClick={() => navigate('/transactions')} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--ios-blue)', fontSize:14, fontWeight:600, display:'flex', alignItems:'center', gap:2 }}>
            See all <ChevronRight size={14} />
          </button>
        </div>

        {transactions && transactions.length === 0 ? (
          <div className="card" style={{ padding:'28px 20px', textAlign:'center' }}>
            <p style={{ fontSize:32, marginBottom:10 }}>💸</p>
            <p style={{ fontWeight:600, color:'var(--label-1)', marginBottom:4 }}>No transactions yet</p>
            <p style={{ fontSize:13, color:'var(--label-3)', marginBottom:16 }}>Tap + to add your first one</p>
            <button className="btn btn-primary" style={{ fontSize:14, padding:'9px 20px' }} onClick={() => setShowModal(true)}>
              <Plus size={15} /> Add Transaction
            </button>
          </div>
        ) : (
          <div className="card">
            {transactions?.map((t, i) => {
              const cat = getCategoryById(t.categoryId)
              const acc = getAccountById(t.accountId)
              const isIncome = t.type === 'income'
              return (
                <div key={t.id}>
                  {i > 0 && <div className="divider" />}
                  <div className="list-row">
                    <div className="icon-circle" style={{ background: (cat?.color ?? '#8E8E93') + '18' }}>
                      {isIncome
                        ? <ArrowDownLeft size={17} color={cat?.color ?? '#8E8E93'} />
                        : <ArrowUpRight  size={17} color={cat?.color ?? '#8E8E93'} />}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:15, fontWeight:600, color:'var(--label-1)', marginBottom:2, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                        {t.description}
                      </p>
                      <p style={{ fontSize:12, color:'var(--label-3)', fontWeight:500 }}>
                        {cat?.name} · {acc?.name} · {formatDate(t.date instanceof Date ? t.date : new Date(t.date))}
                      </p>
                    </div>
                    <p style={{ fontSize:15, fontWeight:700, color: isIncome ? 'var(--ios-green)' : 'var(--ios-red)', flexShrink:0 }}>
                      {isIncome ? '+' : '−'}{formatCurrency(t.amount)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div style={{ height:16 }} />
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => setShowModal(true)}>
        <Plus size={22} />
      </button>

      {showModal && <TransactionModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
