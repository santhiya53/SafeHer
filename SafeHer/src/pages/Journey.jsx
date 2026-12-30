import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { saveJourney } from '../services/database'
import {
  fetchRoutes,
  getRiskColor,
  getRiskBadgeClass,
} from '../utils/riskCalculator'
import MapView from '../components/MapView'

const Journey = () => {
  const { user } = useAuth()

  const [currentPos,   setCurrentPos]   = useState(null)
  const [currentLabel, setCurrentLabel] = useState('')
  const [locError,     setLocError]     = useState('')
  const [locLoading,   setLocLoading]   = useState(false)

  const [searchQuery,   setSearchQuery]   = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError,   setSearchError]   = useState('')
  const [destPos,       setDestPos]       = useState(null)
  const [destLabel,     setDestLabel]     = useState('')

  const [routes,             setRoutes]             = useState([])
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0)
  const [routeLoading,      setRouteLoading]       = useState(false)
  const [routeError,        setRouteError]         = useState('')

  const [saving,    setSaving]    = useState(false)
  const [saved,     setSaved]     = useState(false)
  const [saveError, setSaveError] = useState('')

  // ─── Get current location ──────────────────────────────────
  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported by your browser.')
      return
    }
    setLocLoading(true)
    setLocError('')
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        setCurrentPos([lat, lng])
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
            { headers: { 'Accept-Language': 'en' } }
          )
          const data = await res.json()
          setCurrentLabel(data.display_name?.split(',').slice(0, 3).join(', ') || 'Current Location')
        } catch {
          setCurrentLabel('Current Location')
        }
        setLocLoading(false)
      },
      (err) => {
        setLocError(
          err.code === 1 ? 'Location permission denied. Please allow location access.' :
          err.code === 2 ? 'Location unavailable.' :
          'Location request timed out.'
        )
        setLocLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [])

  useEffect(() => {
    getCurrentLocation()
  }, [getCurrentLocation])

  // ─── Fetch real routes when both points are set ─────────────
  useEffect(() => {
    if (!currentPos || !destPos) return

    const loadRoutes = async () => {
      setRouteLoading(true)
      setRouteError('')
      setRoutes([])
      setSelectedRouteIndex(0)
      setSaved(false)
      setSaveError('')

      const { routes: fetchedRoutes, error } = await fetchRoutes(
        currentPos[0], currentPos[1],
        destPos[0], destPos[1]
      )

      if (error) {
        setRouteError(error)
      } else {
        setRoutes(fetchedRoutes)
        // Auto-select safest (already sorted safest first)
        setSelectedRouteIndex(0)
      }
      setRouteLoading(false)
    }

    loadRoutes()
  }, [currentPos, destPos])

  // ─── Search destination ────────────────────────────────────
  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setSearchLoading(true)
    setSearchError('')
    setSearchResults([])

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=5&addressdetails=1`,
        { headers: { 'Accept-Language': 'en' } }
      )
      const data = await res.json()
      if (!data || data.length === 0) {
        setSearchError('No results found. Try a different search.')
      } else {
        setSearchResults(data)
      }
    } catch {
      setSearchError('Search failed. Check your internet connection.')
    } finally {
      setSearchLoading(false)
    }
  }

  const selectDestination = (result) => {
    setDestPos([parseFloat(result.lat), parseFloat(result.lon)])
    const label = result.display_name?.split(',').slice(0, 3).join(', ') || result.display_name
    setDestLabel(label)
    setSearchResults([])
    setSearchQuery(label)
  }

  // ─── Save selected journey ─────────────────────────────────
  const handleSave = async () => {
    if (!currentPos || !destPos || routes.length === 0) return
    const route = routes[selectedRouteIndex]
    if (!route) return

    setSaving(true)
    setSaveError('')

    const { error } = await saveJourney(user.id, {
      origin:             currentLabel || 'Current Location',
      destination:        destLabel,
      distance_km:        route.distanceKm,
      estimated_time_min: route.durationMin,
      risk_score:         route.riskScore,
      risk_level:         route.riskLevel,
      start_lat:          currentPos[0],
      start_lng:          currentPos[1],
      end_lat:            destPos[0],
      end_lng:            destPos[1],
    })

    if (error) {
      setSaveError('Failed to save journey.')
    } else {
      setSaved(true)
    }
    setSaving(false)
  }

  const resetJourney = () => {
    setDestPos(null)
    setDestLabel('')
    setSearchQuery('')
    setSearchResults([])
    setRoutes([])
    setSelectedRouteIndex(0)
    setRouteError('')
    setSaved(false)
    setSaveError('')
  }

  const selectedRoute = routes[selectedRouteIndex] || null
  const selectedRiskColor = selectedRoute ? getRiskColor(selectedRoute.riskLevel) : '#db2777'

  return (
    <div className="page-container fade-in">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">🗺️ Plan Your Journey</h1>
      <p className="text-gray-500 text-sm mb-6">
        Get real road routes with safety scores. We'll suggest the safest option.
      </p>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* ── Left Panel ── */}
        <div className="space-y-5">

          {/* Current Location */}
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
              📍 Your Current Location
            </h3>
            {locLoading ? (
              <div className="flex items-center gap-3 text-gray-500 text-sm">
                <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                Detecting your location…
              </div>
            ) : locError ? (
              <div className="space-y-2">
                <p className="text-red-500 text-sm">⚠️ {locError}</p>
                <button onClick={getCurrentLocation} className="btn-secondary text-sm py-1.5">
                  Retry
                </button>
              </div>
            ) : currentPos ? (
              <div>
                <p className="text-sm text-green-600 font-medium">✅ Location detected</p>
                <p className="text-xs text-gray-500 mt-1">{currentLabel}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {currentPos[0].toFixed(5)}, {currentPos[1].toFixed(5)}
                </p>
              </div>
            ) : (
              <button onClick={getCurrentLocation} className="btn-primary text-sm">
                📍 Detect Location
              </button>
            )}
          </div>

          {/* Search Destination */}
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-3">🏁 Search Destination</h3>
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setSearchResults([]) }}
                placeholder="Search a place…"
                className="input-field"
                disabled={searchLoading}
              />
              <button
                type="submit"
                disabled={searchLoading || !searchQuery.trim()}
                className="btn-primary px-4 shrink-0"
              >
                {searchLoading ? '…' : '🔍'}
              </button>
            </form>

            {searchError && <p className="error-text mt-2">{searchError}</p>}

            {searchResults.length > 0 && (
              <ul className="mt-3 border border-gray-100 rounded-lg overflow-hidden divide-y divide-gray-100 shadow-sm max-h-48 overflow-y-auto">
                {searchResults.map((result) => (
                  <li key={result.place_id}>
                    <button
                      onClick={() => selectDestination(result)}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-pink-50 text-gray-700 transition-colors"
                    >
                      <span className="font-medium">
                        {result.display_name?.split(',').slice(0, 2).join(', ')}
                      </span>
                      <span className="block text-xs text-gray-400 mt-0.5 truncate">
                        {result.display_name}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {destPos && (
              <div className="mt-3 p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-700 font-medium">✅ Destination set</p>
                <p className="text-xs text-green-600 mt-0.5">{destLabel}</p>
              </div>
            )}
          </div>

          {/* Route Loading */}
          {routeLoading && (
            <div className="card flex items-center justify-center py-8">
              <div className="text-center">
                <div className="spinner mx-auto mb-3" />
                <p className="text-sm text-gray-500">Finding real road routes…</p>
              </div>
            </div>
          )}

          {routeError && (
            <div className="card bg-red-50 border border-red-200 text-red-600 text-sm">
              ⚠️ {routeError}
            </div>
          )}

          {/* Route Options */}
          {routes.length > 0 && !routeLoading && (
            <div className="card fade-in">
              <h3 className="font-semibold text-gray-700 mb-1">
                🛤️ Available Routes ({routes.length})
              </h3>
              <p className="text-xs text-gray-400 mb-4">
                Click a route to select it. Safest route is recommended.
              </p>

              <div className="space-y-3">
                {routes.map((route, idx) => {
                  const isSelected = idx === selectedRouteIndex
                  const color = getRiskColor(route.riskLevel)
                  const badge = getRiskBadgeClass(route.riskLevel)

                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedRouteIndex(idx)}
                      className={`w-full text-left rounded-xl p-4 border-2 transition-all duration-200
                        ${isSelected
                          ? 'shadow-md'
                          : 'border-gray-100 hover:border-gray-200 bg-gray-50 hover:bg-white'
                        }`}
                      style={isSelected ? {
                        borderColor: color,
                        backgroundColor: color + '08',
                      } : {}}
                    >
                      <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          {route.isSafest && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
                              ⭐ Safest
                            </span>
                          )}
                          <span className="font-semibold text-gray-700 text-sm">
                            Route {idx + 1}
                          </span>
                        </div>
                        <span className={badge}>
                          {route.riskLabel} · {route.riskScore}/100
                        </span>
                      </div>

                      <div className="flex gap-4 text-xs text-gray-500">
                        <span>📏 <strong className="text-gray-700">{route.distanceKm} km</strong></span>
                        <span>⏱️ <strong className="text-gray-700">{route.durationMin} min</strong></span>
                      </div>

                      {isSelected && (
                        <p className="text-xs mt-2 text-gray-500 italic">
                          {route.riskDescription}
                        </p>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Selected Route Summary */}
              {selectedRoute && (
                <div className="mt-4">
                  <div
                    className="rounded-xl p-4 mb-4"
                    style={{
                      backgroundColor: selectedRiskColor + '10',
                      borderLeft: `4px solid ${selectedRiskColor}`,
                    }}
                  >
                    <p className="text-sm font-semibold text-gray-700 mb-1">
                      Selected: Route {selectedRouteIndex + 1}
                      {selectedRoute.isSafest ? ' ⭐ (Safest)' : ''}
                    </p>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      <div className="text-center p-2 bg-white rounded-lg">
                        <p className="text-lg font-bold text-blue-700">{selectedRoute.distanceKm}</p>
                        <p className="text-xs text-gray-400">km</p>
                      </div>
                      <div className="text-center p-2 bg-white rounded-lg">
                        <p className="text-lg font-bold text-purple-700">{selectedRoute.durationMin}</p>
                        <p className="text-xs text-gray-400">min</p>
                      </div>
                      <div className="text-center p-2 bg-white rounded-lg">
                        <p className="text-lg font-bold" style={{ color: selectedRiskColor }}>
                          {selectedRoute.riskScore}
                        </p>
                        <p className="text-xs text-gray-400">risk</p>
                      </div>
                    </div>
                  </div>

                  {saveError && <p className="error-text mb-3">{saveError}</p>}

                  {saved ? (
                    <div className="space-y-2">
                      <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm text-center">
                        ✅ Journey saved to history!
                      </div>
                      <button onClick={resetJourney} className="btn-secondary w-full text-sm">
                        Plan Another Journey
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-3">
                      <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                        {saving ? (
                          <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Saving…
                          </span>
                        ) : '💾 Save Journey'}
                      </button>
                      <button onClick={resetJourney} className="btn-secondary">
                        🔄 Reset
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Right Panel: Map ── */}
        <div className="space-y-4">
          <div className="card p-0 overflow-hidden" style={{ height: '560px' }}>
            {currentPos || destPos ? (
              <MapView
                originCoords={currentPos}
                destCoords={destPos}
                originLabel={currentLabel || 'Your Location'}
                destLabel={destLabel || 'Destination'}
                routes={routes}
                selectedRouteIndex={selectedRouteIndex}
                onRouteSelect={(idx) => setSelectedRouteIndex(idx)}
                height="560px"
              />
            ) : (
              <div className="h-full flex items-center justify-center bg-gray-50 rounded-xl">
                <div className="text-center text-gray-400">
                  <p className="text-5xl mb-3">🗺️</p>
                  <p className="text-sm">Map will appear once location is detected</p>
                </div>
              </div>
            )}
          </div>

          {/* Map Legend */}
          {routes.length > 0 && (
            <div className="card py-3 px-4">
              <p className="text-xs font-semibold text-gray-600 mb-2">Map Legend</p>
              <div className="flex items-center gap-4 flex-wrap text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500" /> Origin
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-green-500" /> Destination
                </span>
                {routes.map((r, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    <span
                      className="w-5 border-t-2 inline-block"
                      style={{
                        borderColor: getRiskColor(r.riskLevel),
                        borderStyle: i === selectedRouteIndex ? 'solid' : 'dashed',
                      }}
                    />
                    Route {i + 1} ({r.riskLabel})
                    {r.isSafest && ' ⭐'}
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                💡 Click on any route line on the map to select it
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Journey