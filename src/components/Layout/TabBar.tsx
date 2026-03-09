import { useLocation, useNavigate } from 'react-router-dom'
import { Home, ArrowUpDown, Target, PieChart, Wallet } from 'lucide-react'

const tabs = [
  { path: '/dashboard',    icon: Home,      label: 'Home' },
  { path: '/transactions', icon: ArrowUpDown, label: 'Activity' },
  { path: '/budget',       icon: Target,      label: 'Budget' },
  { path: '/analytics',    icon: PieChart,    label: 'Analytics' },
  { path: '/accounts',     icon: Wallet,      label: 'Accounts' },
]

export default function TabBar() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0, left: 0, right: 0,
      height: 'var(--tab-height)',
      background: 'rgba(242, 242, 247, 0.88)',
      backdropFilter: 'var(--blur-nav)',
      WebkitBackdropFilter: 'var(--blur-nav)',
      borderTop: '0.5px solid var(--separator-opaque)',
      display: 'flex',
      alignItems: 'flex-start',
      paddingTop: 8,
      paddingBottom: 'var(--safe-bottom)',
      zIndex: 150,
    }}>
      {tabs.map(({ path, icon: Icon, label }) => {
        const active = location.pathname === path
        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              padding: '4px 0',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <Icon
              size={22}
              strokeWidth={active ? 2.4 : 1.8}
              color={active ? 'var(--ios-blue)' : 'var(--label-3)'}
            />
            <span style={{
              fontSize: 10,
              fontWeight: active ? 700 : 500,
              color: active ? 'var(--ios-blue)' : 'var(--label-3)',
              letterSpacing: 0,
            }}>
              {label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
