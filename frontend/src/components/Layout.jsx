import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LiveClock from './LiveClock'

export default function Layout({ children, tvMode = false }) {
  const { user, logout, canEdit, canUpload } = useAuth()
  const location = useLocation()

  if (tvMode) {
    return <div className="min-h-screen bg-board-bg p-6">{children}</div>
  }

  const navLink = (to, label) => (
    <Link
      to={to}
      className={`px-3 py-1 rounded font-display text-sm uppercase tracking-wider transition-colors ${
        location.pathname === to
          ? 'bg-board-accent text-board-bg'
          : 'text-board-text/70 hover:text-board-accent'
      }`}
    >
      {label}
    </Link>
  )

  return (
    <div className="min-h-screen bg-board-bg">
      <header className="border-b border-board-border bg-board-panel/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="font-display text-xl text-board-accent tracking-widest">
              ✈ SHOWROOM BOARD
            </Link>
            <nav className="hidden md:flex items-center gap-2">
              {navLink('/', 'Dashboard')}
              {navLink('/tv', 'TV Mode')}
              {canUpload && navLink('/upload', 'Upload')}
              {canEdit && navLink('/manage', 'Manage')}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <LiveClock />
            {user && (
              <div className="text-right hidden sm:block">
                <div className="text-sm font-board text-board-text">{user.username}</div>
                <div className="text-xs text-board-text/50 uppercase">{user.role?.replace(/_/g, ' ')}</div>
              </div>
            )}
            <button className="btn-secondary text-sm" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-[1800px] mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
