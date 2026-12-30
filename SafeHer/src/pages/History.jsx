import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getJourneys, deleteJourney } from '../services/database'
import JourneyCard from '../components/JourneyCard'

const FILTERS = ['All', 'green', 'yellow', 'red']

const History = () => {
  const { user } = useAuth()

  const [journeys,  setJourneys]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')
  const [success,   setSuccess]   = useState('')
  const [filter,    setFilter]    = useState('All')
  const [deleteId,  setDeleteId]  = useState(null)

  useEffect(() => {
    if (!user?.id) return
    fetchJourneys()
  }, [user])

  const fetchJourneys = async () => {
    setLoading(true)
    setError('')
    const { data, error } = await getJourneys(user.id)
    if (error) setError('Failed to load journey history.')
    else setJourneys(data || [])
    setLoading(false)
  }

  const handleDelete = async (id) => {
    const { error } = await deleteJourney(id, user.id)
    if (error) {
      setError('Failed to delete journey.')
      setTimeout(() => setError(''), 4000)
    } else {
      setJourneys((prev) => prev.filter((j) => j.id !== id))
      setSuccess('Journey deleted.')
      setTimeout(() => setSuccess(''), 3000)
    }
    setDeleteId(null)
  }

  const filtered = filter === 'All'
    ? journeys
    : journeys.filter((j) => j.risk_level === filter)

  const stats = {
    total:  journeys.length,
    green:  journeys.filter((j) => j.risk_level === 'green').length,
    yellow: journeys.filter((j) => j.risk_level === 'yellow').length,
    red:    journeys.filter((j) => j.risk_level === 'red').length,
  }

  return (
    <div className="page-container fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📋 Journey History</h1>
        <p className="text-gray-500 text-sm mt-1">All your saved journeys in one place</p>
      </div>

      {/* Stats */}
      {journeys.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatPill label="Total" value={stats.total} color="gray" />
          <StatPill label="Low Risk"      value={stats.green}  color="green" />
          <StatPill label="Moderate Risk" value={stats.yellow} color="yellow" />
          <StatPill label="High Risk"     value={stats.red}    color="red" />
        </div>
      )}

      {/* Feedback */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 mb-4 text-sm">
          ⚠️ {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 rounded-lg px-4 py-3 mb-4 text-sm">
          {success}
        </div>
      )}

      {/* Filter Tabs */}
      {journeys.length > 0 && (
        <div className="flex gap-2 mb-6 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border
                ${filter === f
                  ? 'bg-pink-600 text-white border-pink-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
            >
              {f === 'All' ? 'All' :
               f === 'green'  ? '🟢 Low'      :
               f === 'yellow' ? '🟡 Moderate'  :
               '🔴 High'}
              {f !== 'All' && (
                <span className="ml-1 text-xs opacity-70">
                  ({stats[f]})
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Journey List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-5xl mb-4">📭</p>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            {journeys.length === 0 ? 'No Journeys Yet' : 'No Matching Journeys'}
          </h3>
          <p className="text-gray-400 text-sm">
            {journeys.length === 0
              ? 'Your completed journeys will appear here.'
              : `No ${filter} risk journeys found.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((journey) => (
            <div key={journey.id}>
              {deleteId === journey.id ? (
                <div className="card border-2 border-red-200 bg-red-50 flex items-center justify-between gap-4 flex-wrap">
                  <p className="text-sm text-red-700 font-medium">
                    🗑️ Delete this journey? This cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => handleDelete(journey.id)} className="btn-danger text-sm py-1.5">
                      Yes, Delete
                    </button>
                    <button onClick={() => setDeleteId(null)} className="btn-secondary text-sm py-1.5">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <JourneyCard
                  journey={journey}
                  onDelete={(id) => setDeleteId(id)}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const StatPill = ({ label, value, color }) => {
  const colorMap = {
    gray:   'bg-gray-100   text-gray-700',
    green:  'bg-green-100  text-green-700',
    yellow: 'bg-yellow-100 text-yellow-700',
    red:    'bg-red-100    text-red-700',
  }
  return (
    <div className={`rounded-xl px-4 py-3 text-center ${colorMap[color]}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs mt-0.5 font-medium">{label}</p>
    </div>
  )
}

export default History