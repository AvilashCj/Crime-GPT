import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Marker, Popup, Tooltip, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Maximize, Minimize } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { BACKEND_URL } from '../utils/api';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';

// Fix leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function riskColor(score) {
  if (score >= 8) return '#ef4444';
  if (score >= 6) return '#f97316';
  if (score >= 4) return '#fbbf24';
  return '#22c55e';
}

function createOfficerIcon(status) {
  const color = status === 'on_patrol' ? '#00f2fe' : status === 'available' ? '#22c55e' : '#f97316';
  return L.divIcon({
    html: `<div style="
      width: 32px; height: 32px; border-radius: 50%;
      background: ${color}; border: 3px solid white;
      box-shadow: 0 0 15px ${color};
      display: flex; align-items: center; justify-content: center;
      font-size: 18px;
      position: relative;
    ">
      🚓
      <div style="position: absolute; top: -18px; left: 50%; transform: translateX(-50%); background: #000; color: #fff; padding: 2px 6px; border-radius: 3px; font-size: 8px; font-weight: 800; white-space: nowrap; border: 1px solid #fff">
        ${status.toUpperCase().replace('_', ' ')}
      </div>
    </div>`,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, 12);
    }
  }, [center, map]);
  return null;
}

/**
 * Tactical focus component that auto-zooms to the selected route mission.
 */
function FocusRoute({ routes, selectedRouteId }) {
  const map = useMap();
  useEffect(() => {
    if (selectedRouteId) {
      const active = routes.find(r => r.id === selectedRouteId || r.patrol_id === selectedRouteId);
      if (active && active.waypoints && active.waypoints.length > 0) {
        const bounds = L.latLngBounds(active.waypoints.map(w => [w.lat, w.lng]));
        map.fitBounds(bounds, { padding: [80, 80], maxZoom: 16 });
      }
    }
  }, [selectedRouteId, routes, map]);
  return null;
}

function RoutingControl({ waypoints, selectedRouteId }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !waypoints || waypoints.length < 2) return;

    // Tactical Routing Engine Configuration
    const routingControl = L.Routing.control({
      waypoints: waypoints.map(w => L.latLng(w.lat, w.lng)),
      routeWhileDragging: false,
      addWaypoints: false,
      draggableWaypoints: false,
      show: false, // Clean UI - Only show the path
      lineOptions: {
        styles: [
          { color: '#000000', weight: 16, opacity: 0.3 }, // Tactical Shadow
          { color: '#000000', weight: 12, opacity: 1.0 }  // Bold Primary Reach Line
        ]
      },
      createMarker: (i, waypoint) => {
        const isStart = i === 0;
        const isEnd = i === waypoints.length - 1;
        
        if (isStart) {
          return L.marker(waypoint.latLng, {
            icon: L.divIcon({
              html: `<div class="tactical-pulse-container">
                <div class="tactical-pulse"></div>
                <div style="font-size: 24px; position: relative; z-index: 10;">🚓</div>
                <div style="position: absolute; top: -22px; left: -10px; background: #000; color: #fff; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 800; border: 1px solid #fff; white-space: nowrap;">
                  POLICE UNIT START
                </div>
              </div>`,
              className: '',
              iconSize: [40, 40],
              iconAnchor: [20, 20]
            })
          });
        }

        if (isEnd) {
          return L.marker(waypoint.latLng, {
            icon: L.divIcon({
              html: `<div class="tactical-pulse-container">
                <div class="tactical-pulse red"></div>
                <div style="font-size: 26px; position: relative; z-index: 10;">🏃‍♂️</div>
                <div style="position: absolute; top: -22px; left: -10px; background: #ef4444; color: #fff; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 800; border: 1px solid #fff; white-space: nowrap;">
                  ACTIVE HOTSPOT REACH
                </div>
              </div>`,
              className: '',
              iconSize: [40, 40],
              iconAnchor: [20, 20]
            })
          });
        }

        return L.marker(waypoint.latLng, {
          icon: L.divIcon({
            html: `<div style="
              width: 14px; height: 14px; border-radius: 50%;
              background: #fbbf24;
              border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);
              position: relative;"
            >
              <div style="position: absolute; top: -20px; left: -15px; background: black; color: white; padding: 2px 6px; border-radius: 4px; font-size: 8px; white-space: nowrap; font-weight: 800;">
                WAYPOINT ${i}
              </div>
            </div>`,
            className: ''
          })
        });
      }
    }).addTo(map);

    // Dynamic arrival time label calculation
    routingControl.on('routesfound', function(e) {
      const routes = e.routes;
      const summary = routes[0].summary;
      const time = Math.round(summary.totalTime / 60);
      const dist = (summary.totalDistance / 1000).toFixed(1);
      
      const centerPoint = routes[0].coordinates[Math.floor(routes[0].coordinates.length / 2)];
      L.popup()
        .setLatLng(centerPoint)
        .setContent(`<div style="text-align: center; color: #000; font-weight: 800; font-size: 0.8rem">🚔 ACTIVE WAY: ${dist} km <br/>⏱ ETA: ${time} MINS</div>`)
        .openOn(map);
    });

    return () => map.removeControl(routingControl);
  }, [map, waypoints, selectedRouteId]);

  return null;
}

function FullscreenControl() {
  const map = useMap();
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      map.invalidateSize();
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [map]);

  const toggleFullscreen = () => {
    const mapElement = map.getContainer().parentElement;
    if (!document.fullscreenElement) {
      if (mapElement.requestFullscreen) mapElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  };

  return (
    <div className="leaflet-top leaflet-right" style={{ marginTop: '10px', marginRight: '10px', pointerEvents: 'auto' }}>
      <div className="leaflet-control leaflet-bar" style={{ border: 'none' }}>
        <button
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          style={{
            backgroundColor: 'white',
            width: '34px',
            height: '34px',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
            borderRadius: '4px',
            boxShadow: '0 1px 5px rgba(0,0,0,0.4)',
            color: '#333'
          }}
        >
          {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
        </button>
      </div>
    </div>
  );
}

export default function CityMap({ hotspots = [], officers = [], routes = [], incidents = [], height = 500, center: propCenter, selectedRouteId = null }) {
  const center = propCenter || [12.9716, 77.5946]; // Bangalore default

  return (
    <div className="map-container" style={{ height }}>
      <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={true}>
        <RecenterMap center={center} />
        <FullscreenControl />
        <FocusRoute routes={routes} selectedRouteId={selectedRouteId} />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
        />

        {/* Hotspot heatmap circles - Only show if no route selected, or only show the TARGET hotspot of the active route */}
        {hotspots.filter(h => {
          if (!selectedRouteId) return true;
          const activeRoute = routes.find(r => r.id === selectedRouteId || r.patrol_id === selectedRouteId);
          if (!activeRoute) return false;
          // Show if within 0.005 distance of any waypoint (dest) to include target hotspot
          return activeRoute.waypoints.some(wp => 
            Math.abs(wp.lat - h.latitude) < 0.005 && Math.abs(wp.lng - h.longitude) < 0.005
          );
        }).map((h, i) => (
          <CircleMarker
            key={`hotspot-${i}`}
            center={[h.latitude, h.longitude]}
            radius={Math.max(15, h.risk_score * 4)}
            pathOptions={{
              color: riskColor(h.risk_score),
              fillColor: riskColor(h.risk_score),
              fillOpacity: 0.25,
              weight: 2,
              opacity: 0.7,
            }}
          >
            <Popup>
              <h4>🔥 Hotspot Zone {h.id}</h4>
              <p><strong>District:</strong> {h.district}</p>
              <p><strong>Risk Score:</strong> {h.risk_score}/10</p>
              <p><strong>Crime Count:</strong> {h.crime_count}</p>
              <p><strong>Dominant:</strong> {h.dominant_crime}</p>
              <p><strong>Avg Severity:</strong> {h.avg_severity}/5</p>
            </Popup>
          </CircleMarker>
        ))}

        {/* Officer markers - Hide when a route is active (RoutingControl already handles the active 🚓) */}
        {!selectedRouteId && officers.map((o) => (
          <Marker
            key={o.id}
            position={[o.lat, o.lng]}
            icon={createOfficerIcon(o.status)}
          >
            <Popup>
              <h4>👮 {o.name}</h4>
              <p><strong>Badge:</strong> {o.badge}</p>
              <p><strong>Zone:</strong> {o.zone}</p>
              <p><strong>Status:</strong> {o.status.replace('_', ' ')}</p>
            </Popup>
          </Marker>
        ))}

        {/* Patrol routes */}
        {routes.map((route, i) => {
          if (!route.waypoints || route.waypoints.length < 2) return null;
          const positions = route.waypoints.map(w => [w.lat, w.lng]);
          
          if (selectedRouteId === route.id) {
            return <RoutingControl key={route.id} waypoints={route.waypoints} selectedRouteId={selectedRouteId} />;
          }

          // Hide all other routes if one is already active
          if (selectedRouteId) return null;

          return (
            <Polyline
              key={`route-${i}`}
              positions={positions}
              pathOptions={{
                color: route.color || '#000000',
                weight: 3,
                opacity: 0.15,
                dashArray: '10 8',
              }}
            />
          );
        })}

        {/* Incident markers - Hide when a route is active */}
        {!selectedRouteId && incidents.map((inc) => (
          <CircleMarker
            key={inc.id}
            center={[inc.lat, inc.lng]}
            radius={8}
            pathOptions={{
              color: inc.severity >= 4 ? '#ef4444' : '#fbbf24',
              fillColor: inc.severity >= 4 ? '#ef4444' : '#fbbf24',
              fillOpacity: 0.6,
              weight: 2,
            }}
          >
            <Popup>
              <h4>⚠️ {inc.type}</h4>
              <p><strong>Severity:</strong> {inc.severity}/5</p>
              <p>{inc.description}</p>
              {inc.image && (
                <div style={{ marginTop: '8px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #ddd' }}>
                  <img 
                    src={`${BACKEND_URL}/uploads/${inc.image}`} 
                    alt="Evidence" 
                    style={{ width: '100%', height: 'auto', display: 'block' }} 
                  />
                </div>
              )}
              <p><strong>Status:</strong> {inc.status}</p>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
