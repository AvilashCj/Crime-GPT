import React, { useState, useEffect } from 'react';
import {
  Shield, AlertTriangle, Users, Navigation, Activity, Clock,
  Zap, TrendingUp, Eye, Radio, MapPin, ChevronRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import CityMap from '../components/CityMap';
import PoliceIntelligenceMap from '../components/PoliceIntelligenceMap'; // UC-04 Optimized Map
import AIVoiceDispatch from '../components/AIVoiceDispatch'; // AI Voice Output
import { analyzeCrimeData } from '../utils/crimeAnalyzer';
import { api, aiApi, timeAgo, riskColor, riskLabel, BACKEND_URL } from '../utils/api';

import { io } from 'socket.io-client';
import { useTranslation } from 'react-i18next';

const CHART_COLORS = ['#000000', '#f97316', '#333333', '#fb923c', '#666666', '#fdba74'];

export default function Dashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [hotspots, setHotspots] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [timeData, setTimeData] = useState([]);
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [intelligenceData, setIntelligenceData] = useState([]);
  const [mapCenter, setMapCenter] = useState([12.9716, 77.5946]); // Bangalore Default

  useEffect(() => {
    loadDashboard();
    
    // Rule 6: Real-time working app - WebSocket listener for data updates
    const socket = io(BACKEND_URL);
    socket.on('data_updated', (data) => {
      console.log('🔄 Data synced from CSV:', data);
      if (data.center) {
        setMapCenter([data.center.lat, data.center.lng]);
      }
      loadDashboard();
    });

    const interval = setInterval(loadOfficers, 5000);
    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, []);

  async function loadDashboard() {
    setLoading(true);
    try {
      const [statsRes, hotspotsRes, officersRes, incidentsRes, routesRes, timeRes] = await Promise.all([
        api.getDashboardStats().catch(() => null),
        aiApi.getHotspots().catch(() => ({ hotspots: [] })),
        api.getOfficers().catch(() => ({ officers: [] })),
        api.getIncidents().catch(() => ({ incidents: [] })),
        aiApi.getRoutes().catch(() => ({ routes: [] })),
        aiApi.getTimeAnalysis().catch(() => ({ hourly: [] })),
      ]);

      if (statsRes) {
        setStats(statsRes);
        if (statsRes.center) {
          setMapCenter([statsRes.center.lat, statsRes.center.lng]);
        }
      }
      setHotspots(hotspotsRes.hotspots || []);
      setOfficers(officersRes.officers || []);
      const incidentData = incidentsRes.incidents || [];
      setIncidents(incidentData);
      setRoutes(routesRes.routes || []);
      setTimeData(timeRes.hourly || []);

      // Derive Intelligence for the new Map (Requirement 9 & 10)
      if (incidentData.length > 0) {
        const intel = analyzeCrimeData(incidentData);
        setIntelligenceData(intel);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
    setLoading(false);
  }

  async function loadOfficers() {
    try {
      const res = await api.getOfficers();
      if (res.officers) setOfficers(res.officers);
    } catch (err) {}
  }

  async function handleSmartSuggestion() {
    try {
      const res = await aiApi.getSmartSuggestion();
      setSuggestion(res);
    } catch (err) {
      console.error('Smart suggestion error:', err);
    }
  }

  function simulateLiveIncident() {
    // Requirements: Area Name, Lat/Lng, Crime Type, Date, Time (Rule 2)
    const areas = ['Central Koramangala', 'Indiranagar East', 'Whitefield IT-PL', 'Malleshwaram Hub'];
    const selectedArea = areas[Math.floor(Math.random() * areas.length)];
    const lats = { 'Central Koramangala': 12.9344, 'Indiranagar East': 12.9783, 'Whitefield IT-PL': 12.9698, 'Malleshwaram Hub': 12.9900 };
    const lngs = { 'Central Koramangala': 77.6144, 'Indiranagar East': 77.6408, 'Whitefield IT-PL': 77.7500, 'Malleshwaram Hub': 77.5400 };

    const newIncident = {
      id: `sim-${Date.now()}`,
      area: selectedArea,
      lat: lats[selectedArea] + (Math.random() - 0.5) * 0.01,
      lng: lngs[selectedArea] + (Math.random() - 0.5) * 0.01,
      type: 'Simulated High Risk Event',
      crimeType: 'Robbery',
      date: new Date().toISOString().split('T')[0],
      time: `${new Date().getHours()}:${new Date().getMinutes()}`,
      severity: 5,
      status: 'active',
      timestamp: new Date().toISOString(),
      cctvCount: 0, // Force high risk
      patrolCoverage: 'Low' // Force high risk
    };

    // Rule 6: No page reload required - Append and Recalculate
    setIncidents(prev => {
      const updated = [newIncident, ...prev];
      // Rule 6: Recalculate analysis
      const intel = analyzeCrimeData(updated);
      setIntelligenceData(intel);
      return updated;
    });
  }

  // Fallback stats handling - Show "none" for non-existent data
  const s = stats || {
    activeIncidents: 'none',
    onPatrol: 'none',
    totalOfficers: 'none',
    criticalAlerts: 0,
    resolvedToday: 'none',
    responseTime: 'none',
    coveragePercent: 0,
    availableOfficers: 'none',
  };

  // Crime type breakdown for pie chart
  const crimeTypeData = incidents.reduce((acc, inc) => {
    const found = acc.find(a => a.name === inc.type);
    if (found) found.value++;
    else acc.push({ name: inc.type, value: 1 });
    return acc;
  }, []);

  async function handleAssistantAction(action) {
    if (action.type === 'NAVIGATE_TO_MAP') {
      const mapEl = document.getElementById('tactical-intelligence-map');
      if (mapEl) {
        mapEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }

  return (
    <div>
      {/* Emergency Banner */}
      {emergencyMode && (
        <div className="emergency-banner">
          <AlertTriangle size={20} style={{ color: 'var(--accent-red)' }} />
          <span>🚨 EMERGENCY MODE ACTIVE — All units on high alert. Critical zones highlighted.</span>
          <button className="btn btn-sm btn-ghost" style={{ marginLeft: 'auto' }} onClick={() => setEmergencyMode(false)}>Dismiss</button>
        </div>
      )}

      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '1.1rem' }}>Selamat pagi,</span>
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="avatar" style={{ width: '28px', height: '28px', borderRadius: '50%' }} />
            </div>
            <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Commissioner Lalu 👋</h2>
            <p>Sistem Optimalisasi Patroli & Analisis Kejahatan</p>
          </div>
          <div className="flex gap-3">
            <button className="btn btn-ghost" onClick={() => setEmergencyMode(!emergencyMode)}>
              <Radio size={16} />
              {emergencyMode ? 'Exit Emergency' : t('emergency_mode')}
            </button>
            <button className="btn btn-primary" onClick={handleSmartSuggestion}>
              <Zap size={16} />
              {t('smart_suggestion')}
            </button>
            <button className="btn btn-secondary" onClick={simulateLiveIncident}>
              <Activity size={16} />
              {t('simulate_incident')}
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className={`stat-card ${emergencyMode ? 'emergency-mode' : ''} red`}>
          <div className="stat-icon red"><AlertTriangle size={24} /></div>
          <div className="stat-info">
            <h3>{s.activeIncidents}</h3>
            <p>{t('open_incidents')}</p>
            <div className="stat-trend up">↑ 2 new today</div>
          </div>
        </div>
        <div className="stat-card cyan">
          <div className="stat-icon cyan"><Navigation size={24} /></div>
          <div className="stat-info">
            <h3>{s.onPatrol}</h3>
            <p>{t('active_patrol')}</p>
            <div className="stat-trend down">↓ Good coverage</div>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"><Users size={24} /></div>
          <div className="stat-info">
            <h3>{s.totalOfficers}</h3>
            <p>{t('active_officers')}</p>
            <div className="stat-trend down">{s.availableOfficers} {t('available')}</div>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon purple"><Clock size={24} /></div>
          <div className="stat-info">
            <h3>{s.responseTime}</h3>
            <p>Avg Response Time</p>
            <div className="stat-trend down">↓ 12% faster</div>
          </div>
        </div>
      </div>

      {/* Smart Suggestion Panel */}
      {suggestion && (
        <div className="card mb-4" style={{ borderColor: suggestion.risk_level === 'CRITICAL' ? 'var(--accent-red)' : 'var(--accent-cyan)', borderWidth: 2 }}>
          <div className="card-header">
            <div className="card-title">
              <Zap size={18} style={{ color: 'var(--accent-yellow)' }} />
              AI Smart Suggestion
              <span className={`badge ${suggestion.risk_level === 'CRITICAL' ? 'badge-critical' : suggestion.risk_level === 'HIGH' ? 'badge-high' : 'badge-medium'}`}>
                {suggestion.risk_level}
              </span>
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Confidence: {suggestion.confidence}%</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: '0.9rem' }}>{suggestion.summary}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {suggestion.recommended_actions?.map((action, i) => (
              <div key={i} style={{ flex: '1 1 calc(50% - 10px)', display: 'flex', gap: 8, alignItems: 'flex-start', padding: 12, background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)' }}>
                <ChevronRight size={14} style={{ color: 'var(--accent-cyan)', marginTop: 2, flexShrink: 0 }} />
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{action}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Map + Alerts */}
      <div className="grid-main-side mb-4">
        <div id="tactical-intelligence-map" className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="card-header" style={{ padding: '16px 20px', margin: 0 }}>
            <div className="card-title">
              <MapPin size={18} />
              Live Intelligence Map — Police Patrol Optimization (UC-04)
            </div>
            <div className="flex gap-2">
              <span className="badge badge-critical" style={{ color: '#ef4444' }}>● High Risk Hotspots</span>
              <span className="badge" style={{ color: '#00f2fe' }}>● Optimized Patrol Route</span>
            </div>
          </div>
          <PoliceIntelligenceMap
            analysisData={intelligenceData}
            baseLocation={mapCenter}
            officers={officers}
            height="460px"
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <AIVoiceDispatch 
            analysisData={intelligenceData} 
            latestIncident={incidents[0]} 
            onAction={handleAssistantAction}
          />
          
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <AlertTriangle size={18} />
                Recent Alerts
              </div>
              <span className="badge badge-critical">{s.criticalAlerts} critical</span>
            </div>
            <div style={{ maxHeight: 310, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {incidents.slice(0, 6).map((inc) => (
                <div key={inc.id} className={`alert-item ${inc.severity >= 4 ? 'critical' : ''} unread`}>
                  <div className={`alert-dot ${inc.severity >= 5 ? 'emergency' : inc.severity >= 4 ? 'alert' : 'info'}`} />
                  <div className="alert-content">
                    <h4>{inc.type} — Severity {inc.severity}/5</h4>
                    <p>{inc.description?.slice(0, 80)}...</p>
                    <div className="alert-time">{timeAgo(inc.timestamp)}</div>
                  </div>
                </div>
              ))}
              {incidents.length === 0 && (
                <div className="empty-state">
                  <Shield size={36} />
                  <h3>All Clear</h3>
                  <p>No recent incidents</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-2 mb-4">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Activity size={18} />
              Crime by Hour — AI Prediction
            </div>
          </div>
          <div className="chart-container" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeData.length > 0 ? timeData : []}>
                <defs>
                  <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f2fe" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#00f2fe" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="hour" stroke="#000000" tick={{ fontSize: 11 }} tickFormatter={v => `${v}:00`} />
                <YAxis stroke="#000000" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid #000000', borderRadius: 12, color: '#000000', fontSize: '0.82rem', boxShadow: 'var(--shadow-lg)' }}
                  labelStyle={{ color: '#000000', fontWeight: 700 }}
                  labelFormatter={v => `${v}:00`}
                />
                <Area type="monotone" dataKey="riskScore" stroke="#000000" fill="url(#riskGradient)" strokeWidth={3} />
                <Area type="monotone" dataKey="count" stroke="#a855f7" fill="transparent" strokeWidth={1.5} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
            {timeData.length === 0 && <div className="empty-chart-overlay">Upload CSV to see Hourly Analysis</div>}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Eye size={18} />
              Hotspot Risk Distribution
            </div>
          </div>
          <div className="chart-container" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hotspots}>
                <XAxis dataKey="area" stroke="#000000" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={60} />
                <YAxis stroke="#000000" tick={{ fontSize: 11 }} domain={[0, 10]} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid #000000', borderRadius: 12, color: '#000000', fontSize: '0.82rem', boxShadow: 'var(--shadow-lg)' }}
                  labelStyle={{ color: '#000000', fontWeight: 700 }}
                />
                <Bar dataKey="riskScore" radius={[4, 4, 0, 0]}>
                  {hotspots.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            {hotspots.length === 0 && <div className="empty-chart-overlay">Upload CSV to see Hotspots</div>}
          </div>
        </div>
      </div>

      {/* Patrol Routes Summary */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Navigation size={18} />
            Active Patrol Routes
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{routes.length} routes active</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          {routes.map((route) => (
            <div key={route.patrol_id} style={{
              padding: 16,
              background: 'rgba(255,255,255,0.02)',
              borderRadius: 'var(--radius-md)',
              border: `1px solid ${route.color}30`,
              borderTop: `3px solid ${route.color}`,
            }}>
              <div className="flex items-center justify-between mb-3">
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{route.name}</span>
                <span className="badge badge-active">Active</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <div>📏 {route.total_distance_km} km</div>
                <div>⏱ {route.estimated_time_min} min</div>
                <div>📍 {route.waypoints?.length || 0} waypoints</div>
                <div>⚡ Risk: {route.risk_coverage}/10</div>
              </div>
            </div>
          ))}
          {routes.length === 0 && (
            <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
              Start the AI service to see optimized patrol routes
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function generateFallbackHourly() {
  return Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    count: Math.floor(Math.random() * 8) + 1,
    risk_score: +(Math.random() * 6 + (i >= 20 || i <= 4 ? 3 : 1)).toFixed(1),
  }));
}
