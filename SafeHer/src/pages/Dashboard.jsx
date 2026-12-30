import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getContacts, getRecentJourneys } from '../services/database'
import { getRiskBadgeClass } from '../utils/riskCalculator'
import JourneyCard from '../components/JourneyCard'

const Dashboard = () => {
  const { user, profile } = useAuth()

  const [contacts,        setContacts]        = useState([])
  const [recentJourneys,  setRecentJourneys]  = useState([])
  const [loadingContacts, setLoadingContacts] = useState(true)
  const [loadingJourneys, setLoadingJourneys] = useState(true)
  const [error,           setError]           = useState('')

  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Good morning' :
    hour < 18 ? 'Good afternoon' :
    'Good evening'

  useEffect(() => {
    if (!user?.id) return

    const loadData = async () => {
      // Load contacts
      const { data: cData, error: cErr } = await getContacts(user.id)
      if (cErr) setError('Failed to load contacts.')
      else setContacts(cData || [])
      setLoadingContacts(false)

      // Load journeys
      const { data: jData, error: jErr } = await getRecentJourneys(user.id, 3)
      if (jErr) setError('Failed to load journeys.')
      else setRecentJourneys(jData || [])
      setLoadingJourneys(false)
    }

    loadData()
  }, [user])

  const firstName = profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'there'

  return (
    <div className="page-container fade-in">

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-pink-600 to-rose-500 rounded-2xl p-6 mb-8 text-white shadow-lg">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-pink-100 text-sm font-medium">{greeting} 👋</p>
            <h1 className="text-3xl font-bold mt-1">Hello, {firstName}!</h1>
            <p className="text-pink-100 mt-1 text-sm">Stay safe. We're with you every step.</p>
          </div>
          <div className="text-6xl">🛡️</div>
        </div>

        {/* Quick Start Journey Button */}
        <Link
          to="/journey"
          className="inline-flex items-center gap-2 bg-white text-pink-700 font-semibold
                     py-3 px-6 rounded-xl mt-5 hover:bg-pink-50 transition-colors shadow-md text-sm"
        >
          🗺️ Start a Journey
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 mb-6 text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon="📞" label="Emergency Contacts" value={contacts.length} max={5} color="pink" />
        <StatCard icon="🗺️" label="Recent Journeys"   value={recentJourneys.length} color="blue" />
        <StatCard icon="🛡️" label="Safety Level"       value="Active" color="green" />
        <StatCard icon="📅" label="Today"
          value={new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          color="purple"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-8">

        {/* Emergency Contacts */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title mb-0">📞 Emergency Contacts</h2>
            <Link to="/contacts" className="text-sm text-pink-600 hover:underline font-medium">
              Manage →
            </Link>
          </div>

          {loadingContacts ? (
            <div className="card flex items-center justify-center h-32">
              <div className="spinner" />
            </div>
          ) : contacts.length === 0 ? (
            <div className="card text-center py-8">
              <p className="text-4xl mb-3">📭</p>
              <p className="text-gray-500 text-sm">No emergency contacts yet.</p>
              <Link to="/contacts" className="btn-primary inline-block mt-3 text-sm">
                Add Contact
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {contacts.map((contact) => (
                <div key={contact.id} className="card py-4 px-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-700 font-bold text-sm shrink-0">
                    {contact.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">{contact.name}</p>
                    <p className="text-xs text-gray-500">{contact.phone} · {contact.relationship}</p>
                  </div>
                  <span className="text-xs bg-pink-50 text-pink-600 px-2 py-1 rounded-full font-medium shrink-0">
                    {contact.relationship}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Journeys */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title mb-0">🗺️ Recent Journeys</h2>
            <Link to="/history" className="text-sm text-pink-600 hover:underline font-medium">
              View all →
            </Link>
          </div>

          {loadingJourneys ? (
            <div className="card flex items-center justify-center h-32">
              <div className="spinner" />
            </div>
          ) : recentJourneys.length === 0 ? (
            <div className="card text-center py-8">
              <p className="text-4xl mb-3">🗺️</p>
              <p className="text-gray-500 text-sm">No journeys recorded yet.</p>
              <Link to="/journey" className="btn-primary inline-block mt-3 text-sm">
                Start Journey
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentJourneys.map((journey) => (
                <JourneyCard key={journey.id} journey={journey} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {[
          { to: '/journey',  icon: '🗺️', label: 'New Journey' },
          { to: '/contacts', icon: '📞', label: 'Contacts' },
          { to: '/history',  icon: '📋', label: 'History' },
          { to: '/profile',  icon: '👤', label: 'Profile' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="card text-center py-5 hover:shadow-lg transition-shadow hover:border-pink-200 border border-transparent cursor-pointer"
          >
            <div className="text-3xl mb-2">{item.icon}</div>
            <p className="text-sm font-semibold text-gray-700">{item.label}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

const StatCard = ({ icon, label, value, max, color }) => {
  const colorMap = {
    pink:   'bg-pink-50 text-pink-700',
    blue:   'bg-blue-50 text-blue-700',
    green:  'bg-green-50 text-green-700',
    purple: 'bg-purple-50 text-purple-700',
  }
  return (
    <div className="card py-4 px-5">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl mb-2 ${colorMap[color] || colorMap.pink}`}>
        {icon}
      </div>
      <p className="text-xl font-bold text-gray-800">
        {value}{max ? <span className="text-sm text-gray-400">/{max}</span> : ''}
      </p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  )
}

export default Dashboard