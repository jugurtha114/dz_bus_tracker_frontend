import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';

// Inject Leaflet CSS dynamically
function LeafletCSS() {
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);
  return null;
}

interface Bus {
  id: string;
  license_plate: string;
  model: string;
  current_latitude?: number | null;
  current_longitude?: number | null;
  occupancy_percentage?: number;
}

interface Props {
  buses: Bus[];
  onBusPress: (id: string) => void;
  style?: React.CSSProperties;
}

export function WebMapView({ buses, onBusPress, style }: Props) {
  return (
    <div style={{ width: '100%', height: '100%', ...style }}>
      <LeafletCSS />
      <MapContainer
        center={[36.7538, 3.0588]}
        zoom={12}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">Carto</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={20}
        />
        {buses
          .filter((b) => b.current_latitude && b.current_longitude)
          .map((bus) => (
            <CircleMarker
              key={bus.id}
              center={[bus.current_latitude!, bus.current_longitude!]}
              radius={12}
              pathOptions={{
                color: '#00D4AA',
                fillColor: '#00D4AA',
                fillOpacity: 0.9,
                weight: 2,
              }}
              eventHandlers={{ click: () => onBusPress(bus.id) }}
            >
              <Popup>
                <div
                  style={{
                    background: '#0d1f35',
                    color: '#e2e8f0',
                    padding: '8px',
                    borderRadius: '8px',
                    fontFamily: 'Inter, sans-serif',
                    minWidth: '140px',
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#00D4AA' }}>
                    {bus.license_plate}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                    {bus.model}
                  </div>
                  {bus.occupancy_percentage != null && (
                    <div style={{ fontSize: '11px', color: '#e2e8f0', marginTop: '4px' }}>
                      Occupation: {Math.round(bus.occupancy_percentage)}%
                    </div>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          ))}
      </MapContainer>
    </div>
  );
}
