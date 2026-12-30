import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix default Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const originIcon = new L.Icon({
  iconUrl:     'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl:   'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize:    [25, 41],
  iconAnchor:  [12, 41],
  popupAnchor: [1, -34],
  shadowSize:  [41, 41],
})

const destIcon = new L.Icon({
  iconUrl:     'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl:   'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize:    [25, 41],
  iconAnchor:  [12, 41],
  popupAnchor: [1, -34],
  shadowSize:  [41, 41],
})

const FitBounds = ({ routes, originCoords, destCoords }) => {
  const map = useMap()

  useEffect(() => {
    if (routes && routes.length > 0) {
      const allPoints = routes.flatMap((r) => r.geometry)
      if (allPoints.length > 0) {
        const bounds = L.latLngBounds(allPoints)
        map.fitBounds(bounds, { padding: [50, 50] })
      }
    } else if (originCoords && destCoords) {
      const bounds = L.latLngBounds([originCoords, destCoords])
      map.fitBounds(bounds, { padding: [50, 50] })
    } else if (originCoords) {
      map.setView(originCoords, 14)
    }
  }, [routes, originCoords, destCoords, map])

  return null
}

const MapView = ({
  originCoords,
  destCoords,
  originLabel = 'Your Location',
  destLabel = 'Destination',
  routes = [],
  selectedRouteIndex = 0,
  onRouteSelect,
  height = '500px',
}) => {
  const defaultCenter = originCoords || [20.5937, 78.9629]

  const routeColors = {
    green: '#16a34a',
    yellow: '#ca8a04',
    red: '#dc2626',
  }

  const defaultColors = ['#db2777', '#6366f1', '#0ea5e9']

  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border border-gray-200 shadow-sm">
      <MapContainer
        center={defaultCenter}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds
          routes={routes}
          originCoords={originCoords}
          destCoords={destCoords}
        />

        {/* Render all routes — non-selected first, selected on top */}
        {routes
          .map((route, idx) => ({ route, idx }))
          .sort((a, b) => {
            if (a.idx === selectedRouteIndex) return 1
            if (b.idx === selectedRouteIndex) return -1
            return 0
          })
          .map(({ route, idx }) => {
            const isSelected = idx === selectedRouteIndex
            const color = route.riskLevel
              ? routeColors[route.riskLevel]
              : defaultColors[idx % defaultColors.length]

            return (
              <Polyline
                key={idx}
                positions={route.geometry}
                pathOptions={{
                  color: color,
                  weight: isSelected ? 6 : 3,
                  opacity: isSelected ? 0.9 : 0.4,
                  dashArray: isSelected ? null : '8, 6',
                }}
                eventHandlers={{
                  click: () => {
                    if (onRouteSelect) onRouteSelect(idx)
                  },
                }}
              />
            )
          })}

        {/* Origin Marker */}
        {originCoords && (
          <Marker position={originCoords} icon={originIcon}>
            <Popup>
              <div className="text-sm font-medium">📍 {originLabel}</div>
            </Popup>
          </Marker>
        )}

        {/* Destination Marker */}
        {destCoords && (
          <Marker position={destCoords} icon={destIcon}>
            <Popup>
              <div className="text-sm font-medium">🏁 {destLabel}</div>
            </Popup>
          </Marker>
          )}
      </MapContainer>
    </div>
  )
}

export default MapView