/**
 * MapView — Leaflet map for EYE ON.
 *
 * Renders either:
 *   - a single incident location (legacy `location` prop), or
 *   - every incident passed via `incidents` (multi-marker operational map).
 *
 * Markers open a popup with incident details and offer a "View details"
 * action wired to `onSelect`, connecting map pins to incident records.
 * All coordinates are simulated demo locations — clearly labelled.
 */
import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet bundler icon issue (Vite) using CDN assets.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const SEV_COLOR = {
  CRITICAL: '#f87171',
  HIGH:     '#fb923c',
  MEDIUM:   '#fbbf24',
  LOW:      '#60a5fa',
};

function IncidentPopup({ incident, onSelect }) {
  return (
    <div style={{ minWidth: 180 }}>
      <strong>{incident.title}</strong>
      <br />
      <span style={{ fontSize: 12 }}>
        Severity: {incident.severity} · Status: {incident.status}
      </span>
      <br />
      <span style={{ fontSize: 12, color: '#64748b' }}>
        {incident.location?.label || 'Unknown location'} (Simulated)
      </span>
      <br />
      {onSelect && (
        <button
          onClick={() => onSelect(incident)}
          style={{
            marginTop: 6,
            padding: '3px 8px',
            fontSize: 12,
            borderRadius: 6,
            border: '1px solid #22d3ee',
            background: 'rgba(34,211,238,0.12)',
            color: '#22d3ee',
            cursor: 'pointer',
          }}
        >
          View details
        </button>
      )}
    </div>
  );
}

export default function MapView({ location, incidents, onSelect, center: centerProp }) {
  // Build the marker list: multi-incident mode when provided, else single location.
  let markers = [];
  if (Array.isArray(incidents) && incidents.length > 0) {
    markers = incidents.filter(i => i?.location?.lat && i?.location?.lng);
  } else if (location?.lat && location?.lng) {
    markers = [{ id: 'single', title: location.label || 'Incident', severity: 'MEDIUM', status: 'OPEN', location }];
  }

  if (markers.length === 0) {
    return (
      <div className="map-container flex items-center justify-center bg-sg-panel border border-sg-border text-sg-muted text-sm">
        No location data available
      </div>
    );
  }

  const center = centerProp
    ?? [Number(markers[0].location.lat), Number(markers[0].location.lng)];
  const zoom = markers.length > 1 ? 14 : 15;

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className="map-container"
      key={`${center[0]}-${center[1]}-${markers.length}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {markers.map(inc => {
        const pos = [Number(inc.location.lat), Number(inc.location.lng)];
        const color = SEV_COLOR[inc.severity] ?? '#60a5fa';
        return (
          <React.Fragment key={inc.id}>
            {/* Severity-tinted halo so density/urgency reads at a glance */}
            <CircleMarker
              center={pos}
              radius={12}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.18, weight: 1 }}
            />
            <Marker position={pos}>
              <Popup>
                <IncidentPopup incident={inc} onSelect={onSelect} />
              </Popup>
            </Marker>
          </React.Fragment>
        );
      })}
    </MapContainer>
  );
}
