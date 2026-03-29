import React, { useState, useEffect } from 'react';
import { Navigation, Zap, MapPin, Clock, AlertCircle, ChevronRight, Play, RefreshCcw } from 'lucide-react';
import CityMap from '../components/CityMap';
import { aiApi, api } from '../utils/api';

export default function Patrol() {
  const [routes, setRoutes] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simulationMode, setSimulationMode] = useState(false);
  const [scenarioHour, setScenarioHour] = useState(new Date().getHours());
  const [mapCenter, setMapCenter] = useState([12.9716, 77.5946]); // Bangalore Default
  const [selectedRouteId, setSelectedRouteId] = useState(null);

  useEffect(() => {
    loadPatrolData();
  }, []);

  async function loadPatrolData() {
    setLoading(true);
    try {
      const [routesRes, hotspotsRes, officersRes, statsRes] = await Promise.all([
        aiApi.getRoutes(),
        aiApi.getHotspots(),
        api.getOfficers(),
        api.getDashboardStats().catch(() => null)
      ]);
      setRoutes(routesRes.routes || []);
      setHotspots(hotspotsRes.hotspots || []);
      setOfficers(officersRes.officers || []);
      
      if (statsRes && statsRes.center) {
        setMapCenter([statsRes.center.lat, statsRes.center.lng]);
      }
    } catch (err) {
      console.error('Failed to load patrol data', err);
    }
    setLoading(false);
  }

  async function handleRefreshRoutes() {
    setLoading(true);
    try {
      const res = simulationMode 
        ? await aiApi.runSimulation(scenarioHour, 2)
        : await aiApi.getRoutes();
      
      if (simulationMode) {
        setRoutes(res.recommended_routes || []);
        setHotspots(res.hotspots || []);
      } else {
        setRoutes(res.routes || []);
      }
    } catch (err) {
      console.error('Refresh failed', err);
    }
    setLoading(false);
  }

  function findNearestOfficer(waypoint) {
    if (!officers || officers.length === 0 || !waypoint) return null;
    let nearest = officers[0];
    let minDist = Infinity;
    
    officers.forEach(off => {
      const dist = Math.sqrt(Math.pow(off.lat - waypoint.lat, 2) + Math.pow(off.lng - waypoint.lng, 2));
      if (dist < minDist) {
        minDist = dist;
        nearest = off;
      }
    });
    return nearest;
  }

  // Derived routes that include the nearest officer as starting point if selected
  const displayedRoutes = routes.map(r => {
    if (r.id === selectedRouteId && r.waypoints && r.waypoints.length > 0) {
      const nearestOff = findNearestOfficer(r.waypoints[0]);
      if (nearestOff && (nearestOff.lat !== r.waypoints[0].lat || nearestOff.lng !== r.waypoints[0].lng)) {
        return {
          ...r,
          waypoints: [
            { lat: nearestOff.lat, lng: nearestOff.lng, name: `Officer ${nearestOff.name} Start`, risk: 'Safe' },
            ...r.waypoints
          ]
        };
      }
    }
    return r;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Patrol Optimization</h2>
            <p>AI-generated dynamic routes based on real-time risk analysis</p>
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-2 bg-card px-3 py-1 rounded-md border border-subtle">
              <span className="text-muted text-xs uppercase font-bold">Scenario Time:</span>
              <input 
                type="number" 
                min="0" max="23" 
                value={scenarioHour} 
                onChange={(e) => setScenarioHour(parseInt(e.target.value))}
                className="form-input" 
                style={{ width: 60, padding: '4px 8px', height: 28 }}
              />
            </div>
            <button 
              className={`btn ${simulationMode ? 'btn-success' : 'btn-ghost'}`}
              onClick={() => setSimulationMode(!simulationMode)}
            >
              <Play size={16} />
              {simulationMode ? 'Simulation Active' : 'Start Simulation'}
            </button>
            <button className="btn btn-primary" onClick={handleRefreshRoutes}>
              <RefreshCcw size={16} />
              Optimize Routes
            </button>
          </div>
        </div>
      </div>

      <div className="grid-main-side">
        <div className="flex flex-col gap-4">
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <CityMap 
              height={550} 
              routes={displayedRoutes} 
              hotspots={hotspots} 
              officers={officers} 
              center={mapCenter}
              selectedRouteId={selectedRouteId}
            />
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <AlertCircle size={18} />
                Risk Coverage Analysis
              </div>
            </div>
            <div className="grid-3">
              <div className="stat-card cyan">
                <div className="stat-info">
                  <h3>{routes.length}</h3>
                  <p>Active Routes</p>
                </div>
              </div>
              <div className="stat-card purple">
                <div className="stat-info">
                  <h3>{hotspots.length}</h3>
                  <p>Hotspots Covered</p>
                </div>
              </div>
              <div className="stat-card green">
                <div className="stat-info">
                  <h3>84%</h3>
                  <p>Efficiency Score</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Navigation size={18} />
                Optimized Route List
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {routes.map((route, i) => (
                <div 
                  key={i} 
                  className={`alert-item transition-all ${selectedRouteId === route.id ? 'active-selection' : ''}`} 
                  onClick={() => {
                    setSelectedRouteId(route.id);
                    if (route.waypoints && route.waypoints.length > 0) {
                      setMapCenter([route.waypoints[0].lat, route.waypoints[0].lng]);
                    }
                  }}
                  style={{ 
                    borderLeftColor: selectedRouteId === route.id ? 'var(--accent-cyan)' : route.color, 
                    borderLeftWidth: 4, 
                    display: 'block',
                    cursor: 'pointer',
                    background: selectedRouteId === route.id ? 'rgba(0, 242, 254, 0.05)' : 'transparent',
                    transform: selectedRouteId === route.id ? 'scale(1.02)' : 'scale(1)',
                    boxShadow: selectedRouteId === route.id ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 style={{ margin: 0 }}>{route.name}</h4>
                    <span className={`badge ${selectedRouteId === route.id ? 'badge-active pulse' : 'badge-active'}`}>Active</span>
                  </div>
                  <div className="flex flex-col gap-1 text-xs text-secondary mt-2">
                    <div className="flex items-center gap-2"><MapPin size={12} /> {route.total_distance_km} km total distance</div>
                    <div className="flex items-center gap-2"><Clock size={12} /> {route.estimated_time_min} min estimated duration</div>
                    <div className="flex items-center gap-2"><Zap size={12} /> High risk coverage: {route.risk_coverage}/10</div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-subtle">
                    <p className="text-muted text-xs font-bold uppercase mb-2">Waypoints</p>
                    <div className="flex flex-col gap-2">
                      {route.waypoints?.map((wp, j) => (
                        <div key={j} className="flex items-center gap-2 text-xs">
                          <span style={{ width: 16, height: 16, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyCenter: 'center', fontSize: 10 }}>{j+1}</span>
                          <span className="text-secondary">{wp.name}</span>
                          <span className="badge badge-low" style={{ marginLeft: 'auto', fontSize: 9, padding: '1px 4px' }}>Risk {wp.risk}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {routes.length === 0 && !loading && (
                <div className="empty-state">
                  <Navigation size={32} />
                  <p>No routes generated. Click Optimize to start.</p>
                </div>
              )}
              {loading && <div className="loading-spinner" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
