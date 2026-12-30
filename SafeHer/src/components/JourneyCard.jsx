import { getRiskBadgeClass } from '../utils/riskCalculator'

const JourneyCard = ({ journey, onDelete }) => {
  const {
    origin,
    destination,
    distance_km,
    estimated_time_min,
    risk_score,
    risk_level,
    completed_at,
  } = journey

  const formattedDate = completed_at
    ? new Date(completed_at).toLocaleDateString('en-US', {
        year:  'numeric',
        month: 'short',
        day:   'numeric',
        hour:  '2-digit',
        minute:'2-digit',
      })
    : 'Unknown date'

  const badgeClass = getRiskBadgeClass(risk_level)

  const riskIcon = {
    green:  '🟢',
    yellow: '🟡',
    red:    '🔴',
  }[risk_level] || '⚪'

  return (
    <div className="card hover:shadow-lg transition-shadow duration-200 fade-in">
      <div className="flex items-start justify-between gap-3">

        {/* Route info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-pink-500">📍</span>
            <p className="text-sm font-medium text-gray-800 truncate">
              {origin || 'Current Location'}
            </p>
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-gray-400">↓</span>
            <span className="text-green-500">🏁</span>
            <p className="text-sm font-medium text-gray-800 truncate">
              {destination || 'Unknown Destination'}
            </p>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              📏 <strong className="text-gray-700">{distance_km} km</strong>
            </span>
            <span className="flex items-center gap-1">
              ⏱️ <strong className="text-gray-700">{estimated_time_min} min</strong>
            </span>
            <span className="flex items-center gap-1">
              {riskIcon}
              <span className={badgeClass}>
                {risk_score}/100
              </span>
            </span>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className={badgeClass}>
            {risk_level?.charAt(0).toUpperCase() + risk_level?.slice(1)} Risk
          </span>
          <p className="text-xs text-gray-400">{formattedDate}</p>
          {onDelete && (
            <button
              onClick={() => onDelete(journey.id)}
              className="text-xs text-red-400 hover:text-red-600 transition-colors mt-1"
              title="Delete journey"
            >
              🗑️ Delete
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default JourneyCard