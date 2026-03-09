import { useLocation } from 'react-router-dom'

const titles: Record<string, string> = {
  '/dashboard':    'Overview',
  '/transactions': 'Activity',
  '/budget':       'Budget',
  '/analytics':    'Analytics',
  '/accounts':     'Accounts',
}

export default function TopBar() {
  const location = useLocation()
  const title = titles[location.pathname] ?? 'MoneyTrack'
  const isHome = location.pathname === '/dashboard'

  if (isHome) return null

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 140,
      background: 'rgba(242, 242, 247, 0.88)',
      backdropFilter: 'var(--blur-nav)',
      WebkitBackdropFilter: 'var(--blur-nav)',
      borderBottom: '0.5px solid var(--separator-opaque)',
      paddingTop: 'calc(var(--safe-top) - 28px)',
      height: 'var(--header-height)',
      display: 'flex',
      alignItems: 'flex-end',
      paddingBottom: 10,
      paddingLeft: 20,
      paddingRight: 20,
    }}>
      <h1 style={{ fontSize: 30, fontWeight: 700, color: 'var(--label-1)', letterSpacing: -0.5 }}>
        {title}
      </h1>
    </header>
  )
}
