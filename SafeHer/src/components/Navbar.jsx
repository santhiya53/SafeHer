import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { logoutUser } from '../services/auth'

const Navbar = () => {
  const { user, profile, isAuthenticated } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()
  const [menuOpen,    setMenuOpen]    = useState(false)
  const [loggingOut,  setLoggingOut]  = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    await logoutUser()
    setLoggingOut(false)
    navigate('/login')
  }

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { path: '/journey',   label: 'Journey',   icon: '🗺️' },
    { path: '/contacts',  label: 'Contacts',  icon: '📞' },
    { path: '/history',   label: 'History',   icon: '📋' },
    { path: '/profile',   label: 'Profile',   icon: '👤' },
  ]

  const isActive = (path) => location.pathname === path

  if (!isAuthenticated) return null

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">🛡️</span>
            <span className="text-xl font-bold text-pink-600">SafeHer</span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200
                  ${isActive(link.path)
                    ? 'bg-pink-100 text-pink-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          {/* Desktop User + Logout */}
          <div className="hidden md:flex items-center gap-3">
            <span className="text-sm text-gray-600">
              Hi, <span className="font-semibold text-pink-600">
                {profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}
              </span>
            </span>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="btn-danger text-sm py-1.5 px-3"
            >
              {loggingOut ? 'Logging out…' : 'Logout'}
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 py-3 pb-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${isActive(link.path)
                    ? 'bg-pink-100 text-pink-700'
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            ))}
            <div className="px-4 pt-2 border-t border-gray-100 mt-2 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Hi, <span className="font-semibold text-pink-600">
                  {profile?.full_name?.split(' ')[0] || 'User'}
                </span>
              </span>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="btn-danger text-sm py-1.5 px-3"
              >
                {loggingOut ? '…' : 'Logout'}
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar