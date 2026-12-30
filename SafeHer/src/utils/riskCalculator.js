/**
 * SafeHer Risk Calculator
 *
 * Calculates risk score (0–100) based on:
 *  - Time of day  (weight 60%)
 *  - Distance     (weight 40%)
 *
 * Risk levels:
 *  Green  →  0–39
 *  Yellow → 40–69
 *  Red    → 70–100
 */

export const getTimeRiskScore = (date = new Date()) => {
  const hour = date.getHours()
  if (hour >= 6 && hour < 18)  return 10
  if (hour >= 18 && hour < 21) return 50
  if (hour >= 21 && hour < 24) return 80
  return 95
}

export const getDistanceRiskScore = (distanceKm) => {
  if (distanceKm <= 2)  return 10
  if (distanceKm <= 5)  return 25
  if (distanceKm <= 10) return 45
  if (distanceKm <= 20) return 65
  if (distanceKm <= 40) return 80
  return 95
}

export const calculateRisk = (distanceKm, date = new Date()) => {
  const timeScore     = getTimeRiskScore(date)
  const distanceScore = getDistanceRiskScore(distanceKm)
  const score = Math.round(timeScore * 0.6 + distanceScore * 0.4)

  let level, label, description

  if (score < 40) {
    level       = 'green'
    label       = 'Low Risk'
    description = 'Conditions appear safe. Stay aware of your surroundings.'
  } else if (score < 70) {
    level       = 'yellow'
    label       = 'Moderate Risk'
    description = 'Exercise caution. Share your journey with a trusted contact.'
  } else {
    level       = 'red'
    label       = 'High Risk'
    description = 'High risk detected. Inform someone and stay alert.'
  }

  return { score, level, label, description }
}

export const getRiskBadgeClass = (level) => {
  const classes = { green: 'badge-green', yellow: 'badge-yellow', red: 'badge-red' }
  return classes[level] || 'badge-green'
}

export const getRiskColor = (level) => {
  const colors = { green: '#16a34a', yellow: '#ca8a04', red: '#dc2626' }
  return colors[level] || '#16a34a'
}

export const estimateTravelTime = (distanceKm) => {
  return Math.round((distanceKm / 5) * 60)
}

export const haversineDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2))
}

const toRad = (deg) => (deg * Math.PI) / 180

/**
 * Fetch real routes from OSRM (free, no API key)
 * Returns up to 3 alternative routes with real road geometry
 */
export const fetchRoutes = async (originLat, originLng, destLat, destLng) => {
  const url = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson&alternatives=true`

  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error('Routing request failed')
    const data = await res.json()

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error('No routes found')
    }

    const now = new Date()

    const routes = data.routes.map((route, index) => {
      const distanceKm = parseFloat((route.distance / 1000).toFixed(2))
      const durationMin = Math.round(route.duration / 60)

      // Convert GeoJSON [lng, lat] → Leaflet [lat, lng]
      const geometry = route.geometry.coordinates.map(([lng, lat]) => [lat, lng])

      const risk = calculateRisk(distanceKm, now)

      return {
        index,
        distanceKm,
        durationMin,
        geometry,
        riskScore: risk.score,
        riskLevel: risk.level,
        riskLabel: risk.label,
        riskDescription: risk.description,
        isSafest: false,
      }
    })

    // Mark the safest route
    const safestIndex = routes.reduce((minIdx, route, idx, arr) =>
      route.riskScore < arr[minIdx].riskScore ? idx : minIdx, 0
    )
    routes[safestIndex].isSafest = true

    // Sort: safest first
    routes.sort((a, b) => a.riskScore - b.riskScore)

    return { routes, error: null }
  } catch (error) {
    return { routes: [], error: error.message || 'Failed to fetch routes' }
  }
}