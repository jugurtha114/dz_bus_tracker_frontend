import React, { useEffect, useRef, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// ---------------------------------------------------------------------------
// Inject styles
// ---------------------------------------------------------------------------
function LeafletCSS() {
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    const styleId = 'dz-bus-map-styles-v3';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        /* ── Smooth marker transitions ── */
        .bus-icon-wrapper {
          transition: transform 0.85s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        /* ── Bus marker structure ── */
        .bus-pin {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          width: 54px;
          height: 54px;
        }
        .bus-ring {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 2;
          border: 2.5px solid;
          box-shadow: 0 4px 16px rgba(0,0,0,0.45);
          transition: all 0.3s ease;
        }
        .bus-ring:hover { transform: scale(1.12); }
        .bus-inner {
          font-size: 20px;
          line-height: 1;
          user-select: none;
          filter: drop-shadow(0 1px 2px rgba(0,0,0,0.4));
        }

        /* Occupancy variants */
        .occ-low  { background: rgba(6,182,212,0.18); border-color: #06B6D4; box-shadow: 0 4px 20px rgba(6,182,212,0.35); }
        .occ-med  { background: rgba(245,158,11,0.18); border-color: #F59E0B; box-shadow: 0 4px 20px rgba(245,158,11,0.35); }
        .occ-high { background: rgba(239,68,68,0.18);  border-color: #EF4444; box-shadow: 0 4px 20px rgba(239,68,68,0.35); }

        /* Direction arrow */
        .bus-arrow {
          position: absolute;
          top: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 0; height: 0;
          border-left: 5px solid transparent;
          border-right: 5px solid transparent;
          border-bottom: 9px solid;
          z-index: 5;
          filter: drop-shadow(0 -1px 2px rgba(0,0,0,0.4));
        }

        /* Speed badge */
        .bus-spd {
          position: absolute;
          bottom: -20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(3,13,26,0.93);
          border: 1px solid rgba(6,182,212,0.35);
          color: #06B6D4;
          font-size: 9px;
          font-weight: 700;
          padding: 2px 5px;
          border-radius: 4px;
          white-space: nowrap;
          font-family: Inter, sans-serif;
          pointer-events: none;
          z-index: 3;
        }

        /* Line code badge */
        .bus-line-code {
          position: absolute;
          top: 2px;
          right: -2px;
          background: #06B6D4;
          color: #030D1A;
          font-size: 8px;
          font-weight: 900;
          padding: 1px 4px;
          border-radius: 3px;
          z-index: 10;
          min-width: 18px;
          text-align: center;
          font-family: Inter, sans-serif;
          letter-spacing: 0.5px;
        }

        /* Pulse ring */
        @keyframes busRingAnim {
          0%   { transform: scale(1); opacity: 0.7; }
          70%  { transform: scale(1.9); opacity: 0; }
          100% { transform: scale(1.9); opacity: 0; }
        }
        .bus-pulse-ring {
          position: absolute;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          border: 2px solid;
          animation: busRingAnim 2.8s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
          z-index: 1;
          pointer-events: none;
        }

        /* ── User location ── */
        @keyframes userAccPulse {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50%      { opacity: 0.18; transform: scale(1.08); }
        }
        @keyframes userDotPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(59,130,246,0.5); }
          50%      { box-shadow: 0 0 0 8px rgba(59,130,246,0); }
        }
        .user-acc { animation: userAccPulse 3.5s ease-in-out infinite; }
        .user-dot-el {
          width: 14px; height: 14px;
          border-radius: 50%;
          background: #3B82F6;
          border: 3px solid #fff;
          box-shadow: 0 2px 10px rgba(59,130,246,0.6);
          animation: userDotPulse 2s ease-in-out infinite;
          cursor: default;
        }
        .user-heading-cone {
          position: absolute;
          top: -14px;
          left: 50%;
          transform: translateX(-50%);
          width: 0; height: 0;
          border-left: 5px solid transparent;
          border-right: 5px solid transparent;
          border-bottom: 12px solid rgba(59,130,246,0.6);
        }

        /* ── Animated route ── */
        @keyframes routeFlow {
          to { stroke-dashoffset: -20; }
        }
        .route-anim {
          animation: routeFlow 1.2s linear infinite;
        }

        /* ── Stop markers ── */
        .stop-pin {
          width: 22px; height: 22px;
          border-radius: 50%;
          background: rgba(6,15,30,0.92);
          border: 2.5px solid #F59E0B;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.5);
          font-size: 7px; font-weight: 800;
          color: #F59E0B;
          font-family: Inter, sans-serif;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .stop-pin:hover { transform: scale(1.25); }

        /* ── Custom popup ── */
        .leaflet-popup-content-wrapper {
          background: rgba(10,22,40,0.98) !important;
          border: 1px solid rgba(6,182,212,0.3) !important;
          box-shadow: 0 8px 32px rgba(0,0,0,0.7), 0 0 0 1px rgba(6,182,212,0.1) !important;
          border-radius: 14px !important;
          backdrop-filter: blur(20px) !important;
        }
        .leaflet-popup-content { margin: 0 !important; padding: 14px !important; font-family: Inter, sans-serif; }
        .leaflet-popup-tip { background: rgba(10,22,40,0.98) !important; }
        .leaflet-popup-tip-container { filter: drop-shadow(0 4px 4px rgba(0,0,0,0.3)); }
        .leaflet-popup-close-button { color: #475569 !important; font-size: 18px !important; top: 8px !important; right: 10px !important; }
        .leaflet-popup-close-button:hover { color: #94a3b8 !important; }

        /* ── Map UI ── */
        .leaflet-control-attribution { display: none !important; }
        .leaflet-control-zoom { display: none !important; }

        /* ── Map controls ── */
        .map-ctrl {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          flex-direction: column;
          gap: 8px;
          z-index: 900;
        }
        .map-ctrl-btn {
          width: 40px; height: 40px;
          border-radius: 12px;
          background: rgba(6,15,30,0.92);
          border: 1px solid rgba(6,182,212,0.25);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          font-size: 16px;
          color: #94a3b8;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          transition: all 0.2s;
          user-select: none;
        }
        .map-ctrl-btn:hover { background: rgba(6,182,212,0.15); color: #06B6D4; border-color: rgba(6,182,212,0.5); }
        .map-ctrl-btn.active { background: rgba(6,182,212,0.2); color: #06B6D4; border-color: #06B6D4; }
        .map-ctrl-sep { width: 24px; height: 1px; background: rgba(255,255,255,0.08); margin: 0 auto; }

        /* ── Bus info panel ── */
        .bus-panel {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          background: rgba(6,15,30,0.97);
          border-top: 1px solid rgba(6,182,212,0.25);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border-radius: 20px 20px 0 0;
          padding: 0;
          font-family: Inter, sans-serif;
          z-index: 1000;
          transform: translateY(100%);
          transition: transform 0.38s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          box-shadow: 0 -8px 40px rgba(0,0,0,0.5);
        }
        .bus-panel.open { transform: translateY(0); }
        .bus-panel-handle {
          width: 36px; height: 4px;
          background: rgba(255,255,255,0.15);
          border-radius: 2px;
          margin: 12px auto 0;
        }
        .bus-panel-body { padding: 14px 16px 20px; }
        .bp-stat {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 10px;
          padding: 10px 12px;
          flex: 1;
        }
        .bp-label { font-size: 9px; color: #475569; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 4px; }
        .bp-value { font-size: 20px; font-weight: 800; letter-spacing: -0.5px; }
        .bp-unit  { font-size: 11px; font-weight: 500; opacity: 0.7; margin-left: 1px; }
        .bp-occ-bar { width: 100%; height: 5px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden; margin-top: 8px; }
        .bp-occ-fill { height: 100%; border-radius: 3px; transition: width 0.4s ease; }
        .bp-track-btn {
          width: 100%;
          padding: 13px;
          background: linear-gradient(135deg, #06B6D4, #0891B2);
          color: #fff;
          font-weight: 700;
          font-size: 14px;
          border: none;
          border-radius: 14px;
          cursor: pointer;
          text-align: center;
          font-family: Inter, sans-serif;
          margin-top: 12px;
          letter-spacing: 0.3px;
          transition: opacity 0.2s, transform 0.1s;
          box-shadow: 0 4px 20px rgba(6,182,212,0.4);
        }
        .bp-track-btn:hover { opacity: 0.9; transform: translateY(-1px); }
        .bp-track-btn:active { transform: translateY(0); }
        .bp-close {
          position: absolute;
          top: 14px; right: 16px;
          width: 28px; height: 28px;
          border-radius: 8px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          color: #64748b;
          font-size: 14px;
          transition: all 0.2s;
        }
        .bp-close:hover { background: rgba(239,68,68,0.15); color: #EF4444; border-color: rgba(239,68,68,0.3); }

        /* ── Popup rows ── */
        .pop-plate { font-size: 16px; font-weight: 800; color: #06B6D4; letter-spacing: 1.5px; margin-bottom: 2px; }
        .pop-model { font-size: 11px; color: #64748b; margin-bottom: 10px; }
        .pop-row { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #94a3b8; margin-bottom: 6px; }
        .pop-row span:last-child { color: #e2e8f0; font-weight: 600; }
        .pop-bar-bg { width: 100%; height: 5px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden; margin: 8px 0; }
        .pop-bar-fill { height: 100%; border-radius: 3px; }
        .pop-btn {
          width: 100%; padding: 8px;
          background: linear-gradient(135deg, #06B6D4, #0891B2);
          color: #fff; font-weight: 700; font-size: 12px;
          border: none; border-radius: 9px; cursor: pointer;
          font-family: Inter, sans-serif;
          transition: opacity 0.2s;
        }
        .pop-btn:hover { opacity: 0.85; }
      `;
      document.head.appendChild(style);
    }
    return () => {
      document.head.removeChild(link);
      const el = document.getElementById(styleId);
      if (el) el.remove();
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
  passenger_count?: number;
  capacity?: number;
  line_code?: string;
}

interface Stop {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  sequence?: number;
}

interface Props {
  buses: Bus[];
  onBusPress: (id: string) => void;
  style?: React.CSSProperties;
  userLocation?: { latitude: number; longitude: number; heading?: number } | null;
  routeCoords?: [number, number][];
  stops?: Stop[];
  showUserLocation?: boolean;
  followBusId?: string | null;
  selectedBusId?: string | null;
}

// ---------------------------------------------------------------------------
// Icon factories
// ---------------------------------------------------------------------------
function occClass(pct: number) { return pct >= 80 ? 'occ-high' : pct >= 50 ? 'occ-med' : 'occ-low'; }
function occColor(pct: number) { return pct >= 80 ? '#EF4444' : pct >= 50 ? '#F59E0B' : '#06B6D4'; }

function createBusIcon(bus: Bus): L.DivIcon {
  const pct = bus.occupancy_percentage ?? 0;
  const cls = occClass(pct);
  const col = occColor(pct);
  const speed = bus.current_speed ?? 0;
  const heading = bus.heading ?? 0;

  const arrow = heading > 5
    ? `<div class="bus-arrow" style="border-bottom-color:${col}; transform:translateX(-50%) rotate(${heading}deg); transform-origin:bottom center;"></div>`
    : '';

  const spdBadge = speed > 0
    ? `<span class="bus-spd">${Math.round(speed)} km/h</span>`
    : '';

  const lineBadge = bus.line_code
    ? `<span class="bus-line-code">${bus.line_code}</span>`
    : '';

  const html = `
    <div class="bus-pin">
      <div class="bus-pulse-ring" style="border-color:${col}40;"></div>
      ${arrow}
      <div class="bus-ring ${cls}">
        ${lineBadge}
        <span class="bus-inner">🚌</span>
      </div>
      ${spdBadge}
    </div>`;

  return L.divIcon({
    html,
    className: 'bus-icon-wrapper',
    iconSize: [54, 54],
    iconAnchor: [27, 27],
    popupAnchor: [0, -30],
  });
}

function createStopIcon(seq?: number): L.DivIcon {
  return L.divIcon({
    html: `<div class="stop-pin">${seq ?? '·'}</div>`,
    className: '',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -14],
  });
}

function createUserIcon(heading?: number): L.DivIcon {
  const cone = heading != null && heading > 0
    ? `<div class="user-heading-cone" style="transform:translateX(-50%) rotate(${heading - 180}deg); transform-origin: bottom center;"></div>`
    : '';
  return L.divIcon({
    html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:28px;height:28px;">${cone}<div class="user-dot-el"></div></div>`,
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

// ---------------------------------------------------------------------------
// Imperative bus markers manager (smooth position updates)
// ---------------------------------------------------------------------------
interface BusMarkersProps {
  buses: Bus[];
  onSelect: (id: string) => void;
  followBusId?: string | null;
  onMapReady?: (map: L.Map) => void;
}

function BusMarkersLayer({ buses, onSelect, followBusId, onMapReady }: BusMarkersProps) {
  const map = useMap();
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      onMapReady?.(map);
    }
  }, [map, onMapReady]);

  // Follow a specific bus
  useEffect(() => {
    if (!followBusId) return;
    const bus = buses.find((b) => b.id === followBusId);
    if (bus?.current_latitude && bus?.current_longitude) {
      map.panTo([bus.current_latitude, bus.current_longitude], { animate: true, duration: 0.8 });
    }
  }, [followBusId, buses, map]);

  useEffect(() => {
    const seen = new Set<string>();
    buses.forEach((bus) => {
      const lat = bus.current_latitude;
      const lng = bus.current_longitude;
      if (!lat || !lng) return;
      seen.add(bus.id);

      if (markersRef.current.has(bus.id)) {
        const m = markersRef.current.get(bus.id)!;
        m.setLatLng([lat, lng]);
        m.setIcon(createBusIcon(bus));
      } else {
        const m = L.marker([lat, lng], { icon: createBusIcon(bus) })
          .on('click', () => onSelect(bus.id));
        m.addTo(map);
        markersRef.current.set(bus.id, m);
      }
    });

    // Remove stale
    markersRef.current.forEach((m, id) => {
      if (!seen.has(id)) { m.remove(); markersRef.current.delete(id); }
    });
  }, [buses, map, onSelect]);

  useEffect(() => () => { markersRef.current.forEach((m) => m.remove()); markersRef.current.clear(); }, []);

  return null;
}

// ---------------------------------------------------------------------------
// User location marker (separate so it doesn't re-create bus markers)
// ---------------------------------------------------------------------------
function UserLocationLayer({ userLocation }: { userLocation?: { latitude: number; longitude: number; heading?: number } | null }) {
  const map = useMap();
  const markerRef = useRef<L.Marker | null>(null);
  const accCircleRef = useRef<L.Circle | null>(null);
  const centeredRef = useRef(false);

  useEffect(() => {
    if (!userLocation) return;
    const { latitude: lat, longitude: lng, heading } = userLocation;

    // Center once
    if (!centeredRef.current) {
      centeredRef.current = true;
      map.setView([lat, lng], 14, { animate: true });
    }

    // Accuracy circle
    if (!accCircleRef.current) {
      accCircleRef.current = L.circle([lat, lng], {
        radius: 50,
        color: '#3B82F6',
        fillColor: '#3B82F6',
        fillOpacity: 0.12,
        weight: 1,
        opacity: 0.35,
        className: 'user-acc',
      }).addTo(map);
    } else {
      accCircleRef.current.setLatLng([lat, lng]);
    }

    // User dot marker
    if (!markerRef.current) {
      markerRef.current = L.marker([lat, lng], { icon: createUserIcon(heading), zIndexOffset: 500 }).addTo(map);
    } else {
      markerRef.current.setLatLng([lat, lng]);
      markerRef.current.setIcon(createUserIcon(heading));
    }
  }, [userLocation, map]);

  useEffect(() => () => {
    markerRef.current?.remove();
    accCircleRef.current?.remove();
  }, []);

  return null;
}

// ---------------------------------------------------------------------------
// Auto-fit bounds to located buses
// ---------------------------------------------------------------------------
function BoundsFitter({ buses }: { buses: Bus[] }) {
  const map = useMap();
  const prevCount = useRef(0);
  useEffect(() => {
    const located = buses.filter((b) => b.current_latitude && b.current_longitude);
    if (!located.length || located.length === prevCount.current) return;
    prevCount.current = located.length;
    try {
      const container = map.getContainer();
      if (!container || !container.parentNode) return;
      map.fitBounds(L.latLngBounds(located.map((b) => [b.current_latitude!, b.current_longitude!])), {
        padding: [60, 60], maxZoom: 15, animate: false,
      });
    } catch { /* ignore */ }
  }, [buses, map]);
  return null;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export function WebMapView({ buses, onBusPress, style, userLocation, routeCoords, stops, showUserLocation = false, followBusId, selectedBusId: extSelectedId }: Props) {
  const [selectedBusId, setSelectedBusId] = useState<string | null>(extSelectedId ?? null);
  const [followMode, setFollowMode] = useState(false);
  const mapRef = useRef<L.Map | null>(null);
  const locatedBuses = buses.filter((b) => b.current_latitude && b.current_longitude);

  // Sync external selectedBusId
  useEffect(() => { if (extSelectedId !== undefined) setSelectedBusId(extSelectedId ?? null); }, [extSelectedId]);

  const handleBusSelect = useCallback((id: string) => {
    setSelectedBusId(id);
    const bus = buses.find((b) => b.id === id);
    if (bus?.current_latitude && bus?.current_longitude && mapRef.current) {
      mapRef.current.flyTo([bus.current_latitude, bus.current_longitude], 15, { animate: true, duration: 0.7 });
    }
  }, [buses]);

  const handleCenterMe = useCallback(() => {
    if (userLocation && mapRef.current) {
      mapRef.current.flyTo([userLocation.latitude, userLocation.longitude], 15, { animate: true, duration: 0.7 });
    }
  }, [userLocation]);

  const selectedBus = selectedBusId ? buses.find((b) => b.id === selectedBusId) : null;
  const selOcc = selectedBus?.occupancy_percentage ?? 0;
  const selCol = occColor(selOcc);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', ...style }}>
      <LeafletCSS />
      <MapContainer
        center={[36.7538, 3.0588]}
        zoom={12}
        style={{ width: '100%', height: '100%', background: '#030D1A' }}
        zoomControl={false}
      >
        {/* Dark map tiles */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={20}
          attribution=""
        />

        {/* Auto-fit bounds on initial load */}
        {!userLocation && <BoundsFitter buses={locatedBuses} />}

        {/* Bus markers (imperative for smooth updates) */}
        <BusMarkersLayer
          buses={locatedBuses}
          onSelect={handleBusSelect}
          followBusId={followMode ? selectedBusId : null}
          onMapReady={(m) => { mapRef.current = m; }}
        />

        {/* User location */}
        {showUserLocation && userLocation && <UserLocationLayer userLocation={userLocation} />}

        {/* Route polyline with animation */}
        {routeCoords && routeCoords.length > 1 && (
          <>
            {/* Shadow/glow under-line */}
            <Polyline
              positions={routeCoords}
              pathOptions={{ color: '#06B6D4', weight: 8, opacity: 0.15 }}
            />
            {/* Main solid line */}
            <Polyline
              positions={routeCoords}
              pathOptions={{ color: '#06B6D4', weight: 3.5, opacity: 0.9 }}
            />
            {/* Animated dashes */}
            <Polyline
              className="route-anim"
              positions={routeCoords}
              pathOptions={{ color: '#fff', weight: 2, opacity: 0.5, dashArray: '8 12' }}
            />
          </>
        )}

        {/* Stop markers — inside MapContainer to get map context */}
        {stops && stops.length > 0 && <StopMarkersLayer stops={stops} />}
      </MapContainer>

      {/* ── Custom map controls ── */}
      <div className="map-ctrl">
        <button className="map-ctrl-btn" title="Zoom in"
          onClick={() => mapRef.current?.zoomIn()}>＋</button>
        <button className="map-ctrl-btn" title="Zoom out"
          onClick={() => mapRef.current?.zoomOut()}>－</button>
        <div className="map-ctrl-sep" />
        {userLocation && (
          <button className="map-ctrl-btn" title="Centrer sur ma position" onClick={handleCenterMe}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/>
              <line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/>
            </svg>
          </button>
        )}
        {selectedBusId && (
          <button
            className={`map-ctrl-btn ${followMode ? 'active' : ''}`}
            title={followMode ? 'Arrêter de suivre' : 'Suivre le bus'}
            onClick={() => setFollowMode((f) => !f)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={followMode ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4" fill="currentColor"/>
            </svg>
          </button>
        )}
      </div>

      {/* ── Bus info panel (slides up) ── */}
      <div className={`bus-panel ${selectedBus ? 'open' : ''}`} style={{ position: 'absolute' }}>
        <div className="bus-panel-handle" />
        {selectedBus && (
          <div className="bus-panel-body">
            <button className="bp-close" onClick={() => setSelectedBusId(null)}>✕</button>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{
                width: 52, height: 52, borderRadius: 16,
                background: `${selCol}18`, border: `2.5px solid ${selCol}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, boxShadow: `0 4px 16px ${selCol}30`,
              }}>🚌</div>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#06B6D4', fontWeight: 800, fontSize: 19, letterSpacing: 2, fontFamily: 'Inter, sans-serif' }}>
                  {selectedBus.license_plate}
                </div>
                <div style={{ color: '#64748b', fontSize: 12, fontFamily: 'Inter, sans-serif' }}>
                  {selectedBus.model || 'Bus de ligne'}
                  {selectedBus.line_code && <span style={{ marginLeft: 8, background: '#06B6D415', border: '1px solid #06B6D430', color: '#06B6D4', fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 5 }}>L{selectedBus.line_code}</span>}
                </div>
              </div>
            </div>

            {/* Stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="bp-stat">
                <div className="bp-label">Vitesse</div>
                <div className="bp-value" style={{ color: '#06B6D4' }}>
                  {Math.round(selectedBus.current_speed ?? 0)}<span className="bp-unit">km/h</span>
                </div>
              </div>
              <div className="bp-stat">
                <div className="bp-label">Occupation</div>
                <div className="bp-value" style={{ color: selCol }}>
                  {Math.round(selOcc)}<span className="bp-unit">%</span>
                </div>
              </div>
            </div>

            {/* Occupancy bar */}
            <div className="bp-occ-bar" style={{ marginTop: 10 }}>
              <div className="bp-occ-fill" style={{ width: `${Math.min(selOcc, 100)}%`, background: selCol }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontFamily: 'Inter, sans-serif' }}>
              <span style={{ fontSize: 11, color: '#475569' }}>
                {selectedBus.passenger_count ?? 0} passagers
              </span>
              <span style={{ fontSize: 11, color: '#475569' }}>
                Capacité: {selectedBus.capacity ?? '?'}
              </span>
            </div>

            {/* Track button */}
            <button className="bp-track-btn" onClick={() => onBusPress(selectedBus.id)}>
              📍&nbsp; Suivre ce bus en temps réel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stop markers layer (imperative, inside MapContainer via useMap())
// ---------------------------------------------------------------------------
function StopMarkersLayer({ stops }: { stops: Stop[] }) {
  const map = useMap();
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    // Clear existing
    markersRef.current.forEach((mk) => mk.remove());
    markersRef.current = [];

    stops.forEach((stop, idx) => {
      const mk = L.marker([stop.latitude, stop.longitude], {
        icon: createStopIcon(stop.sequence ?? idx + 1),
        zIndexOffset: -100,
      });
      mk.bindTooltip(stop.name, {
        permanent: false,
        direction: 'top',
        offset: [0, -14],
      });
      mk.addTo(map);
      markersRef.current.push(mk);
    });

    return () => { markersRef.current.forEach((mk) => mk.remove()); markersRef.current = []; };
  }, [stops, map]);

  return null;
}
