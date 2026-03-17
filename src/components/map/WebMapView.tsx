import React, { useEffect, useRef } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  CircleMarker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';

// ---------------------------------------------------------------------------
// Inject Leaflet CSS + custom animation styles into document head
// ---------------------------------------------------------------------------
function LeafletCSS() {
  useEffect(() => {
    // Leaflet base CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    // Custom animation CSS for bus markers
    const styleId = 'dz-bus-marker-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes bus-pulse {
          0%   { box-shadow: 0 0 0 0 rgba(6,182,212,0.4); }
          70%  { box-shadow: 0 0 0 12px rgba(6,182,212,0); }
          100% { box-shadow: 0 0 0 0 rgba(6,182,212,0); }
        }
        .bus-marker-active {
          animation: bus-pulse 2s infinite;
        }
        .bus-marker-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #06B6D4;
          border: 2px solid rgba(255,255,255,0.25);
          box-shadow: 0 2px 10px rgba(6,182,212,0.5);
          cursor: pointer;
          position: relative;
          transition: transform 0.2s;
        }
        .bus-marker-wrap:hover { transform: scale(1.15); }
        .bus-marker-emoji {
          font-size: 20px;
          line-height: 1;
          user-select: none;
        }
        .bus-speed-badge {
          position: absolute;
          bottom: -16px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(6,182,212,0.92);
          color: #fff;
          font-size: 9px;
          font-weight: 700;
          padding: 1px 5px;
          border-radius: 6px;
          white-space: nowrap;
          font-family: Inter, sans-serif;
          pointer-events: none;
        }
        .bus-popup { font-family: Inter, sans-serif; min-width: 200px; }
        .bus-popup-plate { font-size: 15px; font-weight: 700; color: #06B6D4; margin-bottom: 2px; }
        .bus-popup-model { font-size: 11px; color: #94a3b8; margin-bottom: 8px; }
        .bus-popup-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          color: #e2e8f0;
          margin-bottom: 6px;
        }
        .occupancy-bar-bg {
          width: 100%;
          height: 6px;
          background: rgba(255,255,255,0.1);
          border-radius: 4px;
          overflow: hidden;
          margin-top: 4px;
          margin-bottom: 8px;
        }
        .occupancy-bar-fill { height: 100%; border-radius: 4px; transition: width 0.3s; }
        .follow-btn {
          display: block;
          width: 100%;
          padding: 6px 0;
          background: #06B6D4;
          color: #fff;
          font-weight: 700;
          font-size: 12px;
          border: none;
          border-radius: 7px;
          cursor: pointer;
          text-align: center;
          font-family: Inter, sans-serif;
          transition: background 0.2s;
        }
        .follow-btn:hover { background: #0891B2; }
        .leaflet-popup-content-wrapper {
          background: #0d1f35 !important;
          color: #e2e8f0 !important;
          border-radius: 12px !important;
          box-shadow: 0 4px 24px rgba(0,0,0,0.6) !important;
          border: 1px solid rgba(6,182,212,0.25) !important;
          padding: 0 !important;
        }
        .leaflet-popup-content { margin: 0 !important; padding: 14px !important; }
        .leaflet-popup-tip { background: #0d1f35 !important; }
        .leaflet-popup-close-button { color: #94a3b8 !important; }
      `;
      document.head.appendChild(style);
    }

    return () => {
      document.head.removeChild(link);
      const el = document.getElementById(styleId);
      if (el) document.head.removeChild(el);
    };
  }, []);

  return null;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Bus {
  id: string;
  license_plate: string;
  model: string;
  current_latitude?: number | null;
  current_longitude?: number | null;
  occupancy_percentage?: number;
  current_speed?: number;
  heading?: number;
}

interface Stop {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

interface Props {
  buses: Bus[];
  onBusPress: (id: string) => void;
  style?: React.CSSProperties;
  userLocation?: { latitude: number; longitude: number } | null;
  routeCoords?: [number, number][];
  stops?: Stop[];
  showUserLocation?: boolean;
}

// ---------------------------------------------------------------------------
// Helper: build a DivIcon for a bus marker
// ---------------------------------------------------------------------------
function createBusIcon(bus: Bus): L.DivIcon {
  const heading = bus.heading ?? 0;
  const speed = bus.current_speed ?? 0;
  const speedBadge =
    speed > 0
      ? `<span class="bus-speed-badge">${Math.round(speed)} km/h</span>`
      : '';

  const html = `
    <div class="bus-marker-wrap bus-marker-active" style="transform: rotate(${heading}deg);">
      <span class="bus-marker-emoji">&#x1F68C;</span>
      ${speedBadge}
    </div>
  `;

  return L.divIcon({
    html,
    className: '',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -24],
  });
}

// ---------------------------------------------------------------------------
// Helper: build a DivIcon for a stop (small amber diamond)
// ---------------------------------------------------------------------------
function createStopIcon(): L.DivIcon {
  const html = `
    <div style="
      width:14px;height:14px;
      background:#F59E0B;
      border:2px solid rgba(255,255,255,0.4);
      border-radius:3px;
      transform:rotate(45deg);
      box-shadow:0 1px 6px rgba(245,158,11,0.5);
    "></div>
  `;
  return L.divIcon({
    html,
    className: '',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  });
}

// ---------------------------------------------------------------------------
// Helper: occupancy color
// ---------------------------------------------------------------------------
function occupancyColor(pct: number): string {
  if (pct < 50) return '#10B981';
  if (pct < 80) return '#F59E0B';
  return '#EF4444';
}

// ---------------------------------------------------------------------------
// Sub-component: auto-fit bounds when buses change
// ---------------------------------------------------------------------------
function BoundsFitter({ buses }: { buses: Bus[] }) {
  const map = useMap();
  const prevCountRef = useRef(0);

  useEffect(() => {
    const located = buses.filter((b) => b.current_latitude && b.current_longitude);
    if (located.length === 0) return;
    if (located.length === prevCountRef.current) return;
    prevCountRef.current = located.length;

    const latlngs = located.map(
      (b) => [b.current_latitude!, b.current_longitude!] as [number, number]
    );
    try {
      map.fitBounds(L.latLngBounds(latlngs), { padding: [40, 40], maxZoom: 15 });
    } catch {
      // ignore invalid bounds edge-cases
    }
  }, [buses, map]);

  return null;
}

// ---------------------------------------------------------------------------
// Sub-component: center map on user location on first fix
// ---------------------------------------------------------------------------
function UserLocationCentering({
  userLocation,
}: {
  userLocation?: { latitude: number; longitude: number } | null;
}) {
  const map = useMap();
  const centeredRef = useRef(false);

  useEffect(() => {
    if (!userLocation || centeredRef.current) return;
    centeredRef.current = true;
    map.setView([userLocation.latitude, userLocation.longitude], 14, { animate: true });
  }, [userLocation, map]);

  return null;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export function WebMapView({
  buses,
  onBusPress,
  style,
  userLocation,
  routeCoords,
  stops,
  showUserLocation = false,
}: Props) {
  const locatedBuses = buses.filter((b) => b.current_latitude && b.current_longitude);

  return (
    <div style={{ width: '100%', height: '100%', ...style }}>
      <LeafletCSS />
      <MapContainer
        center={[36.7538, 3.0588]}
        zoom={12}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        {/* Dark tile layer */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">Carto</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={20}
        />

        {/* Fit bounds when bus count changes */}
        <BoundsFitter buses={locatedBuses} />

        {/* Center on user location when first available */}
        <UserLocationCentering userLocation={userLocation} />

        {/* Route polyline */}
        {routeCoords && routeCoords.length > 1 && (
          <Polyline
            positions={routeCoords}
            pathOptions={{
              color: '#06B6D4',
              weight: 4,
              opacity: 0.8,
              dashArray: '8 4',
            }}
          />
        )}

        {/* Stop markers */}
        {stops &&
          stops.map((stop) => (
            <Marker
              key={stop.id}
              position={[stop.latitude, stop.longitude]}
              icon={createStopIcon()}
            >
              <Popup>
                <div className="bus-popup">
                  <div className="bus-popup-plate" style={{ fontSize: 13 }}>
                    {stop.name}
                  </div>
                  <div className="bus-popup-model">Arr&#234;t de bus</div>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Bus markers with rich popup */}
        {locatedBuses.map((bus) => {
          const occ = bus.occupancy_percentage ?? 0;
          const speed = bus.current_speed ?? 0;
          return (
            <Marker
              key={bus.id}
              position={[bus.current_latitude!, bus.current_longitude!]}
              icon={createBusIcon(bus)}
              eventHandlers={{ click: () => onBusPress(bus.id) }}
            >
              <Popup>
                <div className="bus-popup">
                  <div className="bus-popup-plate">{bus.license_plate}</div>
                  <div className="bus-popup-model">{bus.model}</div>

                  {speed > 0 && (
                    <div className="bus-popup-row">
                      <span>Vitesse</span>
                      <span style={{ color: '#06B6D4', fontWeight: 700 }}>
                        {Math.round(speed)} km/h
                      </span>
                    </div>
                  )}

                  <div className="bus-popup-row">
                    <span>Occupation</span>
                    <span>{Math.round(occ)}%</span>
                  </div>
                  <div className="occupancy-bar-bg">
                    <div
                      className="occupancy-bar-fill"
                      style={{
                        width: `${Math.min(occ, 100)}%`,
                        background: occupancyColor(occ),
                      }}
                    />
                  </div>

                  <button className="follow-btn" onClick={() => onBusPress(bus.id)}>
                    Suivre ce bus
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* User location: accuracy ring + precise dot */}
        {showUserLocation && userLocation && (
          <>
            <CircleMarker
              center={[userLocation.latitude, userLocation.longitude]}
              radius={22}
              pathOptions={{
                color: '#3B82F6',
                fillColor: '#3B82F6',
                fillOpacity: 0.1,
                weight: 1,
                opacity: 0.4,
              }}
            />
            <CircleMarker
              center={[userLocation.latitude, userLocation.longitude]}
              radius={7}
              pathOptions={{
                color: '#ffffff',
                fillColor: '#3B82F6',
                fillOpacity: 1,
                weight: 2,
              }}
            >
              <Popup>
                <div className="bus-popup">
                  <div className="bus-popup-plate" style={{ fontSize: 13 }}>
                    Ma position
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          </>
        )}
      </MapContainer>
    </div>
  );
}
