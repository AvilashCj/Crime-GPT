import React from 'react';
import { Newspaper, BellRing, Target, Activity, Users, AlertTriangle, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BACKEND_URL } from '../utils/api';

// ───────────────────────── TOAST NOTIFICATION SYSTEM ─────────────────────────

const ToastContext = React.createContext(null);

const useToast = () => {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be inside ToastProvider');
  return ctx;
};

const TOAST_COLORS = {
  success: { bg: '#f0fdf4', border: '#86efac', icon: '✅', text: '#15803d' },
  error:   { bg: '#fef2f2', border: '#fca5a5', icon: '❌', text: '#dc2626' },
  warning: { bg: '#fff7ed', border: '#fdba74', icon: '⚠️', text: '#ea580c' },
  info:    { bg: '#eff6ff', border: '#93c5fd', icon: 'ℹ️', text: '#2563eb' },
};

const ToastContainer = ({ toasts, dismiss }) => (
  <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '360px' }}>
    {toasts.map(t => {
      const colors = TOAST_COLORS[t.type] || TOAST_COLORS.info;
      return (
        <div
          key={t.id}
          className="animate-fade-in"
          style={{
            display: 'flex', alignItems: 'flex-start', gap: '10px',
            padding: '14px 16px',
            background: colors.bg,
            border: `1px solid ${colors.border}`,
            borderLeft: `4px solid ${colors.border}`,
            borderRadius: '10px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
            animation: 'slideInRight 0.3s ease-out'
          }}
        >
          <span style={{ fontSize: '1rem', flexShrink: 0, marginTop: '1px' }}>{colors.icon}</span>
          <div style={{ flex: 1 }}>
            {t.title && <div style={{ fontWeight: 900, fontSize: '0.73rem', color: colors.text, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>{t.title}</div>}
            <div style={{ fontSize: '0.72rem', color: '#374151', lineHeight: 1.4 }}>{t.message}</div>
          </div>
          <button onClick={() => dismiss(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '0', flexShrink: 0, marginTop: '-2px' }}>
            <X size={14} />
          </button>
        </div>
      );
    })}
  </div>
);

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = React.useState([]);

  const showToast = React.useCallback((message, type = 'info', title = '') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type, title }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  const dismiss = React.useCallback((id) => setToasts(prev => prev.filter(t => t.id !== id)), []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  );
};

export default function News() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = React.useState('crowd');


  return (
    <ToastProvider>
      <div className="page-container p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter" style={{ color: 'var(--text-primary)' }}>
              {t('tactical_news')}
            </h1>
            <p className="text-secondary text-sm">{t('tactical_news_subtitle')}</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {['crowd', 'network', 'allocation', 'evidence'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 18px',
                borderRadius: '6px',
                fontWeight: 900,
                fontSize: '0.7rem',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                border: activeTab === tab ? 'none' : '1px solid #e5e7eb',
                background: activeTab === tab ? 'var(--accent-orange)' : 'transparent',
                color: activeTab === tab ? '#fff' : 'var(--text-primary)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {tab === 'crowd' ? `📡 ${t('crowd_tension')}` : tab === 'network' ? `🕸️ ${t('criminal_network')}` : tab === 'allocation' ? `🗂️ ${t('work_allocation')}` : `📷 ${t('evidence_collector')}`}
            </button>
          ))}
        </div>

        <div style={{ maxWidth: activeTab === 'crowd' ? '672px' : '100%' }}>
          {activeTab === 'crowd' ? <CrowdTensionAnalyzer /> : activeTab === 'network' ? <CriminalNetworkGraph /> : activeTab === 'allocation' ? <WorkAllocationSystem /> : <AutoEvidenceCollector />}
        </div>

        <style dangerouslySetInnerHTML={{ __html: `
          .animate-fade-in { animation: fadeIn 0.4s ease-out; }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes slideInRight { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: translateX(0); } }
        `}} />
      </div>
    </ToastProvider>
  );
}

const LOCATIONS = [
  { name: 'Koramangala Mall Dropoff', lat: 12.9716, lng: 77.5946 },
  { name: 'Majestic Bus Stand', lat: 12.9766, lng: 77.5713 },
  { name: 'Indiranagar 100ft Road', lat: 12.9786, lng: 77.6416 }
];

const CrowdTensionAnalyzer = () => {
  const [data, setData] = React.useState({
    location: LOCATIONS[0],
    density: 20,
    speed: 30,
    noise: 25,
    score: 24.5,
    status: 'Normal',
    alertSent: false
  });
  const [alertLog, setAlertLog] = React.useState([]);
  const [patrolDispatch, setPatrolDispatch] = React.useState([]);
  const [isDispatching, setIsDispatching] = React.useState(false);

  // ── ALERT TRIGGER FUNCTION ────────────────────────────────────────────────
  const triggerAlert = async (location, score, status) => {
    const message = `${status} crowd tension detected at ${location.name}. Score: ${score.toFixed(1)}`;
    const timestamp = new Date().toLocaleTimeString();

    // Push to local alert log UI
    setAlertLog(prev => [{
      id: Date.now(),
      message,
      status,
      time: timestamp,
      location: location.name
    }, ...prev.slice(0, 4)]); // Keep last 5

    // POST to backend notification system (Dashboard bell)
    await fetch(`${BACKEND_URL}/api/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'Crowd Tension',
        severity: status === 'Critical' ? 6 : 4,
        lat: location.lat,
        lng: location.lng,
        description: message,
        reportedBy: 'AI Crowd Analyzer'
      })
    }).catch(console.error);
  };

  // ── PATROL ROUTE UPDATE FUNCTION ──────────────────────────────────────────
  const updatePatrolRoutes = async (location) => {
    setIsDispatching(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/officers`);
      const json = await res.json();
      const available = json.officers.filter(o => o.status === 'available' || o.status === 'on_patrol');

      // Calculate distance and pick 2 nearest
      const withDistance = available.map(o => ({
        ...o,
        dist: Math.sqrt(Math.pow(o.lat - location.lat, 2) + Math.pow(o.lng - location.lng, 2))
      }));
      withDistance.sort((a, b) => a.dist - b.dist);
      const dispatched = withDistance.slice(0, 2);

      setPatrolDispatch(dispatched.map(o => ({
        name: o.name,
        badge: o.badge,
        zone: o.zone,
        eta: `${(o.dist * 111 * 3).toFixed(1)} min` // rough ETA
      })));
    } catch (e) {
      console.error('Patrol route update failed', e);
    } finally {
      setIsDispatching(false);
    }
  };

  React.useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => {
        const newDensity = Math.min(100, Math.max(0, prev.density + (Math.random() * 20 - 10)));
        const newSpeed = Math.min(100, Math.max(0, prev.speed + (Math.random() * 20 - 10)));
        const newNoise = Math.min(100, Math.max(0, prev.noise + (Math.random() * 20 - 10)));

        // G-FORCE LOGIC: tensionScore = (density * 0.4) + (speed * 0.3) + (noise * 0.3)
        const score = (newDensity * 0.4) + (newSpeed * 0.3) + (newNoise * 0.3);

        let status = 'Normal';
        if (score > 80) status = 'Critical';
        else if (score > 60) status = 'High';
        else if (score > 30) status = 'Medium';

        // ── CORE LOGIC: IF tensionScore > 60 → triggerAlert + updatePatrolRoutes ──
        if (score > 60 && !prev.alertSent) {
          triggerAlert(prev.location, score, status);
          updatePatrolRoutes(prev.location);
        }

        const shouldChangeLocation = Math.random() > 0.9;
        let newLocation = prev.location;
        let newAlertSent = prev.alertSent;
        if (shouldChangeLocation) {
          newLocation = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
          newAlertSent = false;
        } else if (score > 60) {
          newAlertSent = true;
        }

        return {
          location: newLocation,
          density: newDensity,
          speed: newSpeed,
          noise: newNoise,
          score,
          status,
          alertSent: newAlertSent
        };
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Critical': return '#ef4444';
      case 'High': return '#f97316';
      case 'Medium': return '#eab308';
      default: return '#22c55e';
    }
  };

  const statusColor = getStatusColor(data.status);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* ── MAIN SCORE CARD ── */}
      <div className="card p-6 shadow-soft" style={{ borderLeft: `4px solid ${statusColor}`, transition: 'all 0.3s' }}>
        <h3 className="font-black text-sm uppercase mb-4 tracking-wider flex justify-between items-center text-gray-900">
          <span className="flex items-center gap-2">
            <Activity size={18} style={{ color: statusColor }} /> Crowd Tension Monitor
          </span>
          <button
            className="px-2 py-1 bg-gray-100 rounded text-[10px] font-bold tracking-wider hover:bg-gray-200"
            onClick={() => {
              const simData = { ...data, density: 95, speed: 85, noise: 90 };
              setData(p => ({ ...p, density: 95, speed: 85, noise: 90, alertSent: false }));
            }}
          >
            SIMULATE
          </button>
        </h3>

        <div className="mb-4 bg-gray-50 rounded-lg p-4 text-center">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">{data.location.name}</div>
          <div className="text-4xl font-black italic tracking-tighter" style={{ color: statusColor }}>
            {data.score.toFixed(1)}
          </div>
          <div className="text-[10px] font-black uppercase tracking-widest text-white px-2 py-1 rounded inline-block mt-2" style={{ backgroundColor: statusColor }}>
            {data.status.toUpperCase()} ZONE
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-bold text-gray-600 uppercase mb-1">
              <span>Density (40%)</span><span>{data.density.toFixed(0)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5"><div className="bg-gray-800 h-1.5 rounded-full transition-all" style={{ width: `${data.density}%` }}></div></div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-bold text-gray-600 uppercase mb-1">
              <span>Movement (30%)</span><span>{data.speed.toFixed(0)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5"><div className="bg-gray-800 h-1.5 rounded-full transition-all" style={{ width: `${data.speed}%` }}></div></div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-bold text-gray-600 uppercase mb-1">
              <span>Noise Level (30%)</span><span>{data.noise.toFixed(0)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5"><div className="bg-gray-800 h-1.5 rounded-full transition-all" style={{ width: `${data.noise}%` }}></div></div>
          </div>
        </div>
      </div>

      {/* ── LIVE ALERT LOG PANEL ── */}
      <div className="card p-5" style={{ borderLeft: '4px solid #ef4444' }}>
        <h4 className="font-black text-xs uppercase mb-3 tracking-wider flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <BellRing size={14} style={{ color: '#ef4444' }} /> Auto-Alert Log
          <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 bg-red-100 text-red-700 rounded">LIVE</span>
        </h4>
        {alertLog.length === 0 ? (
          <div className="text-xs text-gray-400 italic py-2">No alerts triggered yet. System monitoring...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {alertLog.map(alert => (
              <div key={alert.id} className="animate-fade-in" style={{
                padding: '8px 10px',
                background: alert.status === 'Critical' ? '#fef2f2' : '#fff7ed',
                borderRadius: '6px',
                border: `1px solid ${alert.status === 'Critical' ? '#fecaca' : '#fed7aa'}`,
                fontSize: '0.7rem'
              }}>
                <div style={{ fontWeight: 800, color: alert.status === 'Critical' ? '#dc2626' : '#ea580c', marginBottom: '2px' }}>
                  🚨 {alert.status.toUpperCase()} — {alert.location}
                </div>
                <div style={{ color: '#6b7280' }}>{alert.message}</div>
                <div style={{ color: '#9ca3af', fontSize: '0.6rem', marginTop: '2px' }}>{alert.time}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── PATROL DISPATCH PANEL ── */}
      <div className="card p-5" style={{ borderLeft: '4px solid #f97316' }}>
        <h4 className="font-black text-xs uppercase mb-3 tracking-wider flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Target size={14} style={{ color: '#f97316' }} /> Patrol Route Dispatch
          {isDispatching && <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 bg-orange-100 text-orange-700 rounded animate-pulse">ROUTING...</span>}
        </h4>
        {patrolDispatch.length === 0 ? (
          <div className="text-xs text-gray-400 italic py-2">No units dispatched. Awaiting high-tension trigger...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Nearest units auto-assigned:</div>
            {patrolDispatch.map((unit, i) => (
              <div key={unit.badge} style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '8px 10px', background: '#fff7ed',
                borderRadius: '6px', border: '1px solid #fed7aa'
              }}>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  background: '#f97316', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '0.65rem', fontWeight: 900, color: '#fff'
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#1f2937' }}>{unit.name}</div>
                  <div style={{ fontSize: '0.6rem', color: '#6b7280', fontWeight: 600 }}>
                    {unit.badge} · {unit.zone} · ETA ~{unit.eta}
                  </div>
                </div>
                <div style={{ fontSize: '0.6rem', fontWeight: 900, color: '#f97316', textTransform: 'uppercase' }}>
                  DISPATCHED
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// CRIMINAL NETWORK GRAPH — Canvas force-directed visualization
// ─────────────────────────────────────────────────────────────

const CRIMINALS = [
  { id: 'C1', name: 'Rajan Rao', crime: 'Trafficking', location: 'Koramangala', risk: 'high', associates: ['C2','C3','C5'] },
  { id: 'C2', name: 'Suresh Patil', crime: 'Robbery', location: 'Indiranagar', risk: 'high', associates: ['C1','C4','C6'] },
  { id: 'C3', name: 'Amir Khan', crime: 'Extortion', location: 'MG Road', risk: 'medium', associates: ['C1','C7'] },
  { id: 'C4', name: 'Deepak Shetty', crime: 'Assault', location: 'BTM Layout', risk: 'medium', associates: ['C2','C8'] },
  { id: 'C5', name: 'Farida Begum', crime: 'Fraud', location: 'Whitefield', risk: 'low', associates: ['C1','C9'] },
  { id: 'C6', name: 'Vinod Menon', crime: 'Drug Supply', location: 'Basavanagudi', risk: 'high', associates: ['C2','C3','C10'] },
  { id: 'C7', name: 'Lalitha Devi', crime: 'Theft', location: 'Koramangala', risk: 'low', associates: ['C3'] },
  { id: 'C8', name: 'Ravi Gouda', crime: 'Robbery', location: 'Indiranagar', risk: 'medium', associates: ['C4','C10'] },
  { id: 'C9', name: 'Prakash B', crime: 'Vandalism', location: 'BTM Layout', risk: 'low', associates: ['C5'] },
  { id: 'C10', name: 'Dev Anand', crime: 'Trafficking', location: 'MG Road', risk: 'high', associates: ['C6','C8'] },
];

const riskColor = (risk) => risk === 'high' ? '#ef4444' : risk === 'medium' ? '#eab308' : '#22c55e';
const riskBg = (risk) => risk === 'high' ? '#fef2f2' : risk === 'medium' ? '#fefce8' : '#f0fdf4';

const CriminalNetworkGraph = () => {
  const canvasRef = React.useRef(null);
  const animRef = React.useRef(null);
  const nodesRef = React.useRef([]);
  const dragging = React.useRef(null);
  const [selected, setSelected] = React.useState(null);
  const [networkAlert, setNetworkAlert] = React.useState(null);
  const [stats, setStats] = React.useState({ kingpin: null, highRisk: 0, clusters: 0 });

  // Build edges
  const edges = React.useMemo(() => {
    const seen = new Set();
    const result = [];
    CRIMINALS.forEach(c => {
      c.associates.forEach(aid => {
        const key = [c.id, aid].sort().join('-');
        if (!seen.has(key)) { seen.add(key); result.push({ from: c.id, to: aid }); }
      });
    });
    return result;
  }, []);

  // Degree map
  const degreeMap = React.useMemo(() => {
    const map = {};
    CRIMINALS.forEach(c => { map[c.id] = c.associates.length; });
    return map;
  }, []);

  // Init nodes
  React.useEffect(() => {
    const W = 900, H = 500;
    nodesRef.current = CRIMINALS.map((c, i) => ({
      ...c,
      x: W / 2 + (Math.random() - 0.5) * 300,
      y: H / 2 + (Math.random() - 0.5) * 200,
      vx: 0, vy: 0,
      degree: degreeMap[c.id] || 1
    }));

    // Network analysis
    const kingpin = [...CRIMINALS].sort((a,b) => degreeMap[b.id] - degreeMap[a.id])[0];
    const highRisk = CRIMINALS.filter(c => c.risk === 'high').length;
    setStats({ kingpin: kingpin.name, highRisk, clusters: 3 });

    if (highRisk >= 3) {
      const alertMsg = `Active criminal network detected in ${kingpin.location}. ${highRisk} high-risk suspects identified. Kingpin: ${kingpin.name}`;
      setNetworkAlert(alertMsg);
      fetch(`${BACKEND_URL}/api/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'Criminal Network',
          severity: 5,
          lat: 12.9716, lng: 77.5946,
          description: alertMsg,
          reportedBy: 'Network Analyzer'
        })
      }).catch(console.error);
    }
  }, []);

  // Physics + render loop
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    const tick = () => {
      const nodes = nodesRef.current;

      // Forces
      nodes.forEach(n => {
        // Repulsion
        nodes.forEach(m => {
          if (n.id === m.id) return;
          const dx = n.x - m.x, dy = n.y - m.y;
          const dist = Math.max(Math.sqrt(dx*dx + dy*dy), 1);
          const force = 4000 / (dist * dist);
          n.vx += (dx / dist) * force;
          n.vy += (dy / dist) * force;
        });
        // Center gravity
        n.vx += (W/2 - n.x) * 0.003;
        n.vy += (H/2 - n.y) * 0.003;
      });

      // Spring attraction (edges)
      edges.forEach(e => {
        const a = nodes.find(n => n.id === e.from);
        const b = nodes.find(n => n.id === e.to);
        if (!a || !b) return;
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.max(Math.sqrt(dx*dx + dy*dy), 1);
        const force = (dist - 120) * 0.05;
        const fx = (dx/dist)*force, fy = (dy/dist)*force;
        a.vx += fx; a.vy += fy;
        b.vx -= fx; b.vy -= fy;
      });

      // Apply velocity with damping
      nodes.forEach(n => {
        if (dragging.current?.id === n.id) return;
        n.vx *= 0.85; n.vy *= 0.85;
        n.x = Math.max(30, Math.min(W-30, n.x + n.vx));
        n.y = Math.max(30, Math.min(H-30, n.y + n.vy));
      });

      // Draw
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0f0f0f';
      ctx.fillRect(0, 0, W, H);

      // Edges
      edges.forEach(e => {
        const a = nodes.find(n => n.id === e.from);
        const b = nodes.find(n => n.id === e.to);
        if (!a || !b) return;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = 'rgba(249,115,22,0.25)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // Nodes
      nodes.forEach(n => {
        const r = 8 + n.degree * 3.5;
        const isSelected = selected?.id === n.id;

        // Glow for high-risk
        if (n.risk === 'high') {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 6, 0, Math.PI*2);
          ctx.fillStyle = 'rgba(239,68,68,0.15)';
          ctx.fill();
        }

        // Node circle
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI*2);
        ctx.fillStyle = riskColor(n.risk);
        ctx.fill();

        if (isSelected) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        // Label
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${r < 14 ? 9 : 10}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(n.name.split(' ')[0], n.x, n.y + r + 12);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.font = '8px Inter, sans-serif';
        ctx.fillText(n.crime, n.x, n.y + r + 22);
      });

      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [edges, selected]);

  // Mouse interaction
  const getNode = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    return nodesRef.current.find(n => {
      const r = 8 + n.degree * 3.5;
      const dx = n.x - mx, dy = n.y - my;
      return Math.sqrt(dx*dx + dy*dy) < r + 4;
    });
  };

  const onMouseDown = (e) => { const n = getNode(e); if (n) { dragging.current = n; setSelected(n); } };
  const onMouseMove = (e) => {
    if (!dragging.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const node = nodesRef.current.find(n => n.id === dragging.current.id);
    if (node) { node.x = e.clientX - rect.left; node.y = e.clientY - rect.top; node.vx = 0; node.vy = 0; }
  };
  const onMouseUp = () => { dragging.current = null; };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Network Alert */}
      {networkAlert && (
        <div className="animate-fade-in" style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <AlertTriangle size={18} style={{ color: '#dc2626', flexShrink: 0, marginTop: '1px' }} />
          <div>
            <div style={{ fontWeight: 900, fontSize: '0.75rem', color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Criminal Network Alert</div>
            <div style={{ fontSize: '0.72rem', color: '#7f1d1d', marginTop: '2px' }}>{networkAlert}</div>
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px' }}>
        {[
          { label: 'Kingpin', value: stats.kingpin, color: '#ef4444' },
          { label: 'High-Risk Nodes', value: stats.highRisk, color: '#ef4444' },
          { label: 'Detected Clusters', value: stats.clusters, color: '#f97316' }
        ].map(s => (
          <div key={s.label} className="card p-4 text-center">
            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b7280', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Canvas Graph */}
      <div className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: '12px', background: '#0f0f0f' }}>
        <div style={{ padding: '12px 16px', background: '#1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase', color: '#f97316', letterSpacing: '0.1em' }}>
            🕸️ Criminal Network Graph — {CRIMINALS.length} Suspects · {edges.length} Connections
          </span>
          <div style={{ display: 'flex', gap: '10px', fontSize: '0.65rem', fontWeight: 700 }}>
            {['high','medium','low'].map(r => (
              <span key={r} style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#9ca3af' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: riskColor(r), display: 'inline-block' }} />
                {r.charAt(0).toUpperCase()+r.slice(1)} Risk
              </span>
            ))}
          </div>
        </div>
        <canvas
          ref={canvasRef}
          width={980} height={480}
          style={{ width: '100%', height: '320px', display: 'block', cursor: 'grab' }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        />
        <div style={{ padding: '8px 16px', background: '#1a1a1a', fontSize: '0.6rem', color: '#6b7280', fontStyle: 'italic' }}>
          Click and drag nodes to explore the network. Node size = number of connections (degree centrality).
        </div>
      </div>

      {/* Selected Node Detail */}
      {selected && (
        <div className="card p-5 animate-fade-in" style={{ borderLeft: `4px solid ${riskColor(selected.risk)}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontWeight: 900, fontSize: '0.85rem', color: '#111827' }}>{selected.name}</div>
              <div style={{ fontSize: '0.65rem', fontWeight: 700, color: riskColor(selected.risk), textTransform: 'uppercase', marginTop: '2px' }}>
                {selected.risk} risk · {selected.crime}
              </div>
            </div>
            <span style={{ padding: '3px 8px', background: riskBg(selected.risk), color: riskColor(selected.risk), fontSize: '0.6rem', fontWeight: 900, borderRadius: '4px', textTransform: 'uppercase' }}>
              {selected.id}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px', fontSize: '0.7rem' }}>
            <div><span style={{ color: '#9ca3af', fontWeight: 700 }}>LOCATION</span><br/><span style={{ fontWeight: 800 }}>{selected.location}</span></div>
            <div><span style={{ color: '#9ca3af', fontWeight: 700 }}>CONNECTIONS</span><br/><span style={{ fontWeight: 800 }}>{selected.degree} associates</span></div>
            <div style={{ gridColumn: '1/-1' }}>
              <span style={{ color: '#9ca3af', fontWeight: 700 }}>ASSOCIATES · </span>
              <span style={{ fontWeight: 800 }}>
                {selected.associates.map(aid => CRIMINALS.find(c => c.id === aid)?.name || aid).join(', ')}
              </span>
            </div>
          </div>
          <button onClick={() => setSelected(null)} style={{ marginTop: '10px', fontSize: '0.6rem', fontWeight: 800, color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer', textTransform: 'uppercase' }}>
            ✕ Dismiss
          </button>
        </div>
      )}

      {/* Network Table */}
      <div className="card p-5">
        <h4 style={{ fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Users size={15} style={{ color: '#f97316' }} /> Suspect Registry
        </h4>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                {['ID','Name','Crime','Location','Risk','Connections'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 8px', fontWeight: 900, textTransform: 'uppercase', fontSize: '0.6rem', color: '#6b7280', letterSpacing: '0.08em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...CRIMINALS].sort((a,b) => degreeMap[b.id] - degreeMap[a.id]).map((c, i) => (
                <tr key={c.id} onClick={() => setSelected({...c, degree: degreeMap[c.id]})} style={{ borderBottom: '1px solid #f3f4f6', cursor: 'pointer', background: selected?.id === c.id ? '#fff7ed' : 'transparent' }}>
                  <td style={{ padding: '7px 8px', fontWeight: 900, color: '#9ca3af' }}>{c.id}</td>
                  <td style={{ padding: '7px 8px', fontWeight: 800 }}>{c.name}</td>
                  <td style={{ padding: '7px 8px', color: '#4b5563' }}>{c.crime}</td>
                  <td style={{ padding: '7px 8px', color: '#4b5563' }}>{c.location}</td>
                  <td style={{ padding: '7px 8px' }}>
                    <span style={{ padding: '2px 7px', background: riskBg(c.risk), color: riskColor(c.risk), borderRadius: '4px', fontWeight: 900, fontSize: '0.6rem', textTransform: 'uppercase' }}>
                      {c.risk}
                    </span>
                  </td>
                  <td style={{ padding: '7px 8px', fontWeight: 800 }}>{degreeMap[c.id]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// POLICE WORK ALLOCATION SYSTEM
// ─────────────────────────────────────────────────────────────────────────────

const ZONES = [
  { id: 'Z1', name: 'Koramangala', lat: 12.9716, lng: 77.5946, risk: 'high',   hotspots: 4 },
  { id: 'Z2', name: 'Indiranagar', lat: 12.9816, lng: 77.5846, risk: 'high',   hotspots: 3 },
  { id: 'Z3', name: 'MG Road',     lat: 12.9616, lng: 77.6046, risk: 'medium', hotspots: 2 },
  { id: 'Z4', name: 'BTM Layout',  lat: 12.9416, lng: 77.6246, risk: 'medium', hotspots: 2 },
  { id: 'Z5', name: 'Whitefield',  lat: 12.9916, lng: 77.6446, risk: 'high',   hotspots: 5 },
  { id: 'Z6', name: 'Basavanagudi',lat: 12.9516, lng: 77.5746, risk: 'low',    hotspots: 1 },
];

const PRIORITY_OFFICERS = { high: 2, medium: 1, low: 1 };

const calcDist = (a, b) =>
  Math.sqrt(Math.pow(a.lat - b.lat, 2) + Math.pow(a.lng - b.lng, 2));

const riskPriority = r => r === 'high' ? 3 : r === 'medium' ? 2 : 1;

const WorkAllocationSystem = () => {
  const [officers, setOfficers] = React.useState([]);
  const [allocations, setAllocations] = React.useState([]);
  const [summary, setSummary] = React.useState({ total: 0, high: 0, idle: 0, lastRun: null });
  const [loading, setLoading] = React.useState(true);
  const [selected, setSelected] = React.useState(null);

  // ── CORE ALLOCATION ALGORITHM ──────────────────────────────────────────────
  const runAllocation = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/officers`);
      const json = await res.json();
      const liveOfficers = json.officers || [];
      setOfficers(liveOfficers);

      // Sort zones by priority (high first)
      const sortedZones = [...ZONES].sort((a, b) => riskPriority(b.risk) - riskPriority(a.risk));

      // Workload tracker: officer_id -> assigned count
      const workload = {};
      liveOfficers.forEach(o => { workload[o.id] = 0; });

      const result = [];

      sortedZones.forEach(zone => {
        const needed = PRIORITY_OFFICERS[zone.risk] || 1;

        // Score each officer: lower dist + lower workload = better
        const scored = liveOfficers
          .map(o => ({
            ...o,
            dist: calcDist(o, zone),
            score: calcDist(o, zone) * 100 + (workload[o.id] || 0) * 50
          }))
          .sort((a, b) => a.score - b.score);

        const assigned = scored.slice(0, needed);

        // Generate patrol route: officer location → multiple hotspot points
        const route = assigned.length > 0
          ? [zone.name + ' West Gate', zone.name + ' Market', zone.name + ' Central', zone.name + ' Exit']
          : [];

        // Update workload
        assigned.forEach(o => { workload[o.id] = (workload[o.id] || 0) + 1; });

        result.push({
          zone,
          officers: assigned,
          route,
          priority: zone.risk,
          status: assigned.length >= needed ? 'FULLY COVERED' : 'UNDERMANNED'
        });
      });

      setAllocations(result);
      setSummary({
        total: liveOfficers.length,
        high: ZONES.filter(z => z.risk === 'high').length,
        idle: liveOfficers.filter(o => workload[o.id] === 0).length,
        lastRun: new Date().toLocaleTimeString()
      });
    } catch (e) {
      console.error('Allocation failed:', e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    runAllocation();
    const interval = setInterval(runAllocation, 30000); // Auto re-run every 30s
    return () => clearInterval(interval);
  }, []);

  const zRiskColor  = r => r === 'high' ? '#ef4444' : r === 'medium' ? '#eab308' : '#22c55e';
  const zRiskBg     = r => r === 'high' ? '#fef2f2' : r === 'medium' ? '#fefce8' : '#f0fdf4';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>🗂️ Police Work Allocation</div>
          <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>AI-optimized officer deployment by zone priority &amp; proximity</div>
        </div>
        <button
          onClick={runAllocation}
          style={{ padding: '8px 16px', background: 'var(--accent-orange)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 900, fontSize: '0.7rem', textTransform: 'uppercase', cursor: 'pointer', letterSpacing: '0.1em' }}
        >
          ↺ Re-Allocate
        </button>
      </div>

      {/* KPI Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '10px' }}>
        {[
          { label: 'Total Officers', val: summary.total, color: '#111827' },
          { label: 'High-Risk Zones', val: summary.high, color: '#ef4444' },
          { label: 'Unassigned', val: summary.idle, color: '#f97316' },
          { label: 'Last Run', val: summary.lastRun || '—', color: '#6b7280', small: true }
        ].map(k => (
          <div key={k.label} className="card p-4 text-center">
            <div style={{ fontSize: k.small ? '0.75rem' : '1.6rem', fontWeight: 900, color: k.color }}>{k.val}</div>
            <div style={{ fontSize: '0.58rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af', marginTop: '3px' }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Allocation Grid */}
      {loading ? (
        <div className="card p-8 text-center">
          <div style={{ fontSize: '0.8rem', color: '#6b7280', fontStyle: 'italic' }}>⏳ Running allocation algorithm...</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '14px' }}>
          {allocations.map(alloc => (
            <div
              key={alloc.zone.id}
              className="card p-5 animate-fade-in"
              style={{
                borderLeft: `4px solid ${zRiskColor(alloc.priority)}`,
                cursor: 'pointer',
                background: selected?.zone.id === alloc.zone.id ? zRiskBg(alloc.priority) : 'var(--bg-card)'
              }}
              onClick={() => setSelected(selected?.zone.id === alloc.zone.id ? null : alloc)}
            >
              {/* Zone Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <div style={{ fontWeight: 900, fontSize: '0.85rem' }}>{alloc.zone.name}</div>
                  <div style={{ fontSize: '0.6rem', color: '#9ca3af', fontWeight: 700, textTransform: 'uppercase', marginTop: '2px' }}>
                    {alloc.zone.hotspots} hotspot{alloc.zone.hotspots !== 1 ? 's' : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <span style={{ padding: '2px 8px', background: zRiskBg(alloc.priority), color: zRiskColor(alloc.priority), fontSize: '0.58rem', fontWeight: 900, borderRadius: '4px', textTransform: 'uppercase' }}>
                    {alloc.priority} priority
                  </span>
                  <span style={{ padding: '2px 8px', background: alloc.status === 'FULLY COVERED' ? '#f0fdf4' : '#fff7ed', color: alloc.status === 'FULLY COVERED' ? '#16a34a' : '#ea580c', fontSize: '0.58rem', fontWeight: 900, borderRadius: '4px' }}>
                    {alloc.status}
                  </span>
                </div>
              </div>

              {/* Assigned Officers */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                {alloc.officers.length === 0 ? (
                  <div style={{ fontSize: '0.68rem', color: '#ef4444', fontStyle: 'italic' }}>⚠️ No officers available</div>
                ) : alloc.officers.map((o, i) => (
                  <div key={o.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 8px', background: '#f9fafb', borderRadius: '6px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: zRiskColor(alloc.priority), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 900, color: '#fff', flexShrink: 0 }}>
                      {i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 800 }}>{o.name}</div>
                      <div style={{ fontSize: '0.58rem', color: '#9ca3af', fontWeight: 600 }}>{o.badge} · {o.zone}</div>
                    </div>
                    <span style={{
                      fontSize: '0.57rem', fontWeight: 900, padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase',
                      background: o.status === 'available' ? '#f0fdf4' : o.status === 'on_patrol' ? '#eff6ff' : '#fef3c7',
                      color: o.status === 'available' ? '#16a34a' : o.status === 'on_patrol' ? '#2563eb' : '#d97706'
                    }}>
                      {o.status?.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Patrol Route (expand on click) */}
              {selected?.zone.id === alloc.zone.id && (
                <div className="animate-fade-in" style={{ borderTop: '1px dashed #e5e7eb', paddingTop: '10px' }}>
                  <div style={{ fontSize: '0.6rem', fontWeight: 900, textTransform: 'uppercase', color: '#6b7280', marginBottom: '6px', letterSpacing: '0.08em' }}>📍 Patrol Route</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                    {alloc.route.map((point, i) => (
                      <React.Fragment key={point}>
                        <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '3px 8px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '20px' }}>{point}</span>
                        {i < alloc.route.length - 1 && <span style={{ color: '#f97316', fontWeight: 900, fontSize: '0.7rem' }}>→</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Officer Summary Table */}
      <div className="card p-5">
        <h4 style={{ fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Users size={15} style={{ color: '#f97316' }} /> Officer Deployment Status
        </h4>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                {['Officer','Badge','Home Zone','Assigned To','Priority','Status'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 10px', fontWeight: 900, textTransform: 'uppercase', fontSize: '0.58rem', color: '#6b7280', letterSpacing: '0.08em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {officers.map(o => {
                const assigned = allocations.find(a => a.officers.some(x => x.id === o.id));
                return (
                  <tr key={o.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '8px 10px', fontWeight: 800 }}>{o.name}</td>
                    <td style={{ padding: '8px 10px', color: '#9ca3af', fontWeight: 700 }}>{o.badge}</td>
                    <td style={{ padding: '8px 10px' }}>{o.zone}</td>
                    <td style={{ padding: '8px 10px', fontWeight: 800, color: assigned ? '#111827' : '#d1d5db' }}>
                      {assigned ? assigned.zone.name : '— Unassigned'}
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      {assigned ? (
                        <span style={{ padding: '2px 7px', background: zRiskBg(assigned.priority), color: zRiskColor(assigned.priority), borderRadius: '4px', fontWeight: 900, fontSize: '0.58rem', textTransform: 'uppercase' }}>
                          {assigned.priority}
                        </span>
                      ) : '—'}
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      <span style={{
                        fontSize: '0.6rem', fontWeight: 900, padding: '2px 7px', borderRadius: '4px', textTransform: 'uppercase',
                        background: o.status === 'available' ? '#f0fdf4' : o.status === 'on_patrol' ? '#eff6ff' : '#fef3c7',
                        color: o.status === 'available' ? '#16a34a' : o.status === 'on_patrol' ? '#2563eb' : '#d97706'
                      }}>
                        {o.status?.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// AUTO EVIDENCE COLLECTOR
// ─────────────────────────────────────────────────────────────────────────────

const EVENT_TYPES = ['Hotspot Alert', 'Crowd Tension', 'Patrol Incident', 'Manual Capture'];

const AutoEvidenceCollector = () => {
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const streamRef = React.useRef(null);

  const [cameraOn, setCameraOn] = React.useState(false);
  const [cameraError, setCameraError] = React.useState(null);
  const [evidenceLog, setEvidenceLog] = React.useState([]);
  const [capturing, setCapturing] = React.useState(false);
  const [burstMode, setBurstMode] = React.useState(false);
  const [selectedEvidence, setSelectedEvidence] = React.useState(null);
  const [gps, setGps] = React.useState(null);
  const [autoTriggerEnabled, setAutoTriggerEnabled] = React.useState(true);
  const [uploadStatus, setUploadStatus] = React.useState({});

  // ── GPS ──────────────────────────────────────────────────────────────────
  React.useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setGps({ lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5) }),
        () => setGps({ lat: '12.97160', lng: '77.59460' }) // fallback to Bangalore
      );
    }
  }, []);

  // ── CAMERA ───────────────────────────────────────────────────────────────
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraOn(true);
    } catch (err) {
      setCameraError('Camera access denied or unavailable. Please allow camera permission.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    setCameraOn(false);
  };

  React.useEffect(() => () => streamRef.current?.getTracks().forEach(t => t.stop()), []);

  // ── CAPTURE ───────────────────────────────────────────────────────────────
  const captureSnapshot = async (eventType = 'Manual Capture', triggerLocation = null) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return null;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Forensic overlay
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, canvas.height - 36, canvas.width, 36);
    ctx.fillStyle = '#f97316';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`PATROL-AI FORENSIC CAPTURE  |  ${new Date().toLocaleString()}  |  GPS: ${gps?.lat}, ${gps?.lng}`, 10, canvas.height - 14);

    const imageData = canvas.toDataURL('image/jpeg', 0.85);
    const id = `ev-${Date.now()}`;
    const record = {
      id,
      image: imageData,
      time: new Date().toLocaleString(),
      eventType,
      location: triggerLocation || gps || { lat: '12.97160', lng: '77.59460' },
      officer: 'Commissioner Lalu',
      uploaded: false
    };

    setEvidenceLog(prev => [record, ...prev]);
    uploadEvidence(record);
    return record;
  };

  // ── UPLOAD TO BACKEND ──────────────────────────────────────────────────────
  const uploadEvidence = async (record) => {
    setUploadStatus(prev => ({ ...prev, [record.id]: 'uploading' }));
    try {
      await fetch(`${BACKEND_URL}/api/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: record.eventType,
          severity: record.eventType.includes('Tension') || record.eventType.includes('Hotspot') ? 5 : 3,
          lat: parseFloat(record.location?.lat) || 12.9716,
          lng: parseFloat(record.location?.lng) || 77.5946,
          description: `Evidence captured at ${record.location?.lat}, ${record.location?.lng}`,
          reportedBy: record.officer
        })
      });
      setUploadStatus(prev => ({ ...prev, [record.id]: 'done' }));
      setEvidenceLog(prev => prev.map(e => e.id === record.id ? { ...e, uploaded: true } : e));
    } catch {
      setUploadStatus(prev => ({ ...prev, [record.id]: 'error' }));
    }
  };

  // ── MANUAL CAPTURE ─────────────────────────────────────────────────────────
  const handleManualCapture = async () => {
    if (!cameraOn) return;
    setCapturing(true);
    if (burstMode) {
      for (let i = 0; i < 3; i++) {
        await captureSnapshot('Manual Capture');
        await new Promise(r => setTimeout(r, 400));
      }
    } else {
      await captureSnapshot('Manual Capture');
    }
    setCapturing(false);
  };

  // ── AUTO TRIGGER (simulated) ────────────────────────────────────────────────
  React.useEffect(() => {
    if (!autoTriggerEnabled || !cameraOn) return;
    const interval = setInterval(async () => {
      // Simulate a random trigger (in real system this binds to tension/hotspot events)
      const shouldTrigger = Math.random() > 0.75;
      if (shouldTrigger) {
        const types = ['Crowd Tension', 'Hotspot Alert', 'Patrol Incident'];
        const eventType = types[Math.floor(Math.random() * types.length)];
        await captureSnapshot(eventType);
      }
    }, 15000); // Check every 15s
    return () => clearInterval(interval);
  }, [autoTriggerEnabled, cameraOn, gps]);

  const statusStyle = (id) => {
    const s = uploadStatus[id];
    if (s === 'uploading') return { color: '#f97316', label: '⬆ Uploading...' };
    if (s === 'done') return { color: '#16a34a', label: '✓ Uploaded' };
    if (s === 'error') return { color: '#ef4444', label: '✕ Failed' };
    return { color: '#9ca3af', label: '— Pending' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>📷 Auto Evidence Collector</div>
          <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>Forensic-grade capture triggered by crowd tension, hotspots, and incidents</div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem', fontWeight: 800, cursor: 'pointer', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
            <input type="checkbox" checked={autoTriggerEnabled} onChange={e => setAutoTriggerEnabled(e.target.checked)} />
            Auto-Trigger
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem', fontWeight: 800, cursor: 'pointer', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
            <input type="checkbox" checked={burstMode} onChange={e => setBurstMode(e.target.checked)} />
            Burst Mode (×3)
          </label>
        </div>
      </div>

      {/* Camera Panel */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '16px', alignItems: 'start' }}>

        {/* Video Feed */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: '12px', background: '#0f0f0f', position: 'relative' }}>
          {cameraOn ? (
            <>
              <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '320px', objectFit: 'cover', display: 'block' }} />
              {/* Scanning overlay */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', border: '2px solid rgba(249,115,22,0.4)', borderRadius: '12px' }}>
                <div style={{ position: 'absolute', top: '10px', left: '10px', width: '20px', height: '20px', borderTop: '3px solid #f97316', borderLeft: '3px solid #f97316' }} />
                <div style={{ position: 'absolute', top: '10px', right: '10px', width: '20px', height: '20px', borderTop: '3px solid #f97316', borderRight: '3px solid #f97316' }} />
                <div style={{ position: 'absolute', bottom: '10px', left: '10px', width: '20px', height: '20px', borderBottom: '3px solid #f97316', borderLeft: '3px solid #f97316' }} />
                <div style={{ position: 'absolute', bottom: '10px', right: '10px', width: '20px', height: '20px', borderBottom: '3px solid #f97316', borderRight: '3px solid #f97316' }} />
              </div>
              <div style={{ position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.7)', color: '#f97316', fontSize: '0.6rem', fontWeight: 900, padding: '3px 10px', borderRadius: '20px', letterSpacing: '0.15em' }}>
                ● LIVE FORENSIC FEED
              </div>
              {autoTriggerEnabled && (
                <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(239,68,68,0.8)', color: '#fff', fontSize: '0.6rem', fontWeight: 900, padding: '3px 8px', borderRadius: '4px' }}>
                  AUTO
                </div>
              )}
            </>
          ) : (
            <div style={{ height: '320px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
              <div style={{ fontSize: '0.75rem', color: '#6b7280', fontStyle: 'italic' }}>{cameraError || 'Camera inactive. Click START to enable forensic feed.'}</div>
            </div>
          )}
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>

        {/* Controls Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Camera toggle */}
          <button
            onClick={cameraOn ? stopCamera : startCamera}
            style={{ padding: '12px', background: cameraOn ? '#fef2f2' : '#f0fdf4', color: cameraOn ? '#dc2626' : '#16a34a', border: `2px solid ${cameraOn ? '#fecaca' : '#bbf7d0'}`, borderRadius: '8px', fontWeight: 900, fontSize: '0.7rem', textTransform: 'uppercase', cursor: 'pointer', letterSpacing: '0.1em' }}
          >
            {cameraOn ? '⏹ Stop Camera' : '▶ Start Camera'}
          </button>

          {/* Capture button */}
          <button
            onClick={handleManualCapture}
            disabled={!cameraOn || capturing}
            style={{ padding: '14px', background: cameraOn ? '#f97316' : '#e5e7eb', color: cameraOn ? '#fff' : '#9ca3af', border: 'none', borderRadius: '8px', fontWeight: 900, fontSize: '0.8rem', cursor: cameraOn ? 'pointer' : 'not-allowed', letterSpacing: '0.1em', transition: 'all 0.2s', opacity: capturing ? 0.7 : 1 }}
          >
            {capturing ? '⟳ Capturing...' : burstMode ? '📸 Burst Capture (×3)' : '📸 Capture Evidence'}
          </button>

          {/* GPS Info */}
          <div className="card p-3" style={{ fontSize: '0.65rem' }}>
            <div style={{ fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6b7280', marginBottom: '6px' }}>📍 GPS Location</div>
            {gps ? (
              <>
                <div style={{ fontWeight: 800 }}>Lat: {gps.lat}</div>
                <div style={{ fontWeight: 800 }}>Lng: {gps.lng}</div>
              </>
            ) : <div style={{ color: '#9ca3af', fontStyle: 'italic' }}>Acquiring...</div>}
          </div>

          {/* Stats */}
          <div className="card p-3" style={{ fontSize: '0.65rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#f97316' }}>{evidenceLog.length}</div>
                <div style={{ fontSize: '0.58rem', fontWeight: 800, textTransform: 'uppercase', color: '#9ca3af' }}>Captures</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#16a34a' }}>{evidenceLog.filter(e => e.uploaded).length}</div>
                <div style={{ fontSize: '0.58rem', fontWeight: 800, textTransform: 'uppercase', color: '#9ca3af' }}>Uploaded</div>
              </div>
            </div>
          </div>

          {/* Simulate trigger for demo */}
          <button
            onClick={() => captureSnapshot('Crowd Tension', gps)}
            disabled={!cameraOn}
            style={{ padding: '8px', background: cameraOn ? '#fef2f2' : '#f3f4f6', color: cameraOn ? '#dc2626' : '#9ca3af', border: `1px solid ${cameraOn ? '#fecaca' : '#e5e7eb'}`, borderRadius: '6px', fontWeight: 900, fontSize: '0.62rem', textTransform: 'uppercase', cursor: cameraOn ? 'pointer' : 'not-allowed', letterSpacing: '0.08em' }}
          >
            🚨 Simulate Auto-Trigger
          </button>
        </div>
      </div>

      {/* Evidence Log */}
      <div className="card p-5">
        <h4 style={{ fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📂 Evidence Log
          <span style={{ marginLeft: 'auto', fontSize: '0.6rem', fontWeight: 800, color: '#9ca3af' }}>{evidenceLog.length} records</span>
        </h4>

        {evidenceLog.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px', color: '#9ca3af', fontSize: '0.75rem', fontStyle: 'italic' }}>
            No evidence captured yet. Start the camera and capture an event.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
            {evidenceLog.map(ev => {
              const st = statusStyle(ev.id);
              const isSelected = selectedEvidence?.id === ev.id;
              return (
                <div
                  key={ev.id}
                  className="animate-fade-in"
                  onClick={() => setSelectedEvidence(isSelected ? null : ev)}
                  style={{ borderRadius: '10px', overflow: 'hidden', border: isSelected ? '2px solid #f97316' : '1px solid #e5e7eb', cursor: 'pointer', transition: 'all 0.2s' }}
                >
                  <img src={ev.image} alt="evidence" style={{ width: '100%', height: '130px', objectFit: 'cover', display: 'block' }} />
                  <div style={{ padding: '8px 10px', background: '#fff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '4px' }}>
                      <div style={{ fontWeight: 900, fontSize: '0.65rem', color: '#111827' }}>{ev.eventType}</div>
                      <div style={{ fontSize: '0.58rem', fontWeight: 900, color: st.color }}>{st.label}</div>
                    </div>
                    <div style={{ fontSize: '0.58rem', color: '#6b7280', marginTop: '3px' }}>{ev.time}</div>
                    <div style={{ fontSize: '0.58rem', color: '#9ca3af', marginTop: '2px' }}>👮 {ev.officer}</div>
                    <div style={{ fontSize: '0.58rem', color: '#9ca3af' }}>📍 {ev.location?.lat}, {ev.location?.lng}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-size preview */}
      {selectedEvidence && (
        <div className="card p-5 animate-fade-in" style={{ borderLeft: '4px solid #f97316' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>🔍 Evidence Detail — {selectedEvidence.id}</div>
            <button onClick={() => setSelectedEvidence(null)} style={{ background: 'none', border: 'none', fontWeight: 900, color: '#9ca3af', cursor: 'pointer', fontSize: '0.75rem' }}>✕ Close</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '16px', alignItems: 'start' }}>
            <img src={selectedEvidence.image} alt="evidence preview" style={{ width: '100%', borderRadius: '8px', border: '1px solid #e5e7eb' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.72rem' }}>
              {[
                { label: 'Event Type', val: selectedEvidence.eventType },
                { label: 'Timestamp', val: selectedEvidence.time },
                { label: 'Officer', val: selectedEvidence.officer },
                { label: 'GPS Lat', val: selectedEvidence.location?.lat },
                { label: 'GPS Lng', val: selectedEvidence.location?.lng },
                { label: 'Upload Status', val: statusStyle(selectedEvidence.id).label }
              ].map(f => (
                <div key={f.label}>
                  <div style={{ fontSize: '0.58rem', fontWeight: 900, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{f.label}</div>
                  <div style={{ fontWeight: 800, marginTop: '2px' }}>{f.val}</div>
                </div>
              ))}
              <a
                href={selectedEvidence.image}
                download={`evidence-${selectedEvidence.id}.jpg`}
                style={{ marginTop: '8px', padding: '8px', background: '#f97316', color: '#fff', borderRadius: '6px', fontWeight: 900, fontSize: '0.65rem', textAlign: 'center', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.08em' }}
              >
                ⬇ Download Evidence
              </a>
            </div>
          </div>
        </div>
      )}

      <ManualEvidenceCaptureSystem />

    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MANUAL EVIDENCE CAPTURE SYSTEM
// ─────────────────────────────────────────────────────────────────────────────

const HOTSPOTS_MANUAL = [
  { id: 'HS-01', name: 'Koramangala Signal', zone: 'South', risk: 'high' },
  { id: 'HS-02', name: 'Indiranagar Metro Gate', zone: 'East', risk: 'high' },
  { id: 'HS-03', name: 'MG Road Market', zone: 'Central', risk: 'medium' },
  { id: 'HS-04', name: 'BTM Bus Terminal', zone: 'South', risk: 'medium' },
  { id: 'HS-05', name: 'Whitefield Tech Park', zone: 'East', risk: 'high' },
  { id: 'HS-06', name: 'Basavanagudi Temple', zone: 'South', risk: 'low' },
];

const ManualEvidenceCaptureSystem = () => {
  const { showToast } = useToast();
  const videoRef2 = React.useRef(null);
  const canvasRef2 = React.useRef(null);
  const streamRef2 = React.useRef(null);

  const [selectedHotspot, setSelectedHotspot] = React.useState(null);
  const [cameraOn, setCameraOn] = React.useState(false);
  const [cameraError, setCameraError] = React.useState(null);
  const [preview, setPreview] = React.useState(null);        // captured photo (not yet uploaded)
  const [gps, setGps] = React.useState(null);
  const [gpsError, setGpsError] = React.useState(null);
  const [uploading, setUploading] = React.useState(false);
  const [uploadDone, setUploadDone] = React.useState(false);
  const [evidenceLog, setEvidenceLog] = React.useState([]);
  const [viewEvidence, setViewEvidence] = React.useState(null);

  // GPS
  const fetchGPS = () => {
    setGpsError(null);
    if (!navigator.geolocation) { setGpsError('Geolocation not supported.'); return; }
    navigator.geolocation.getCurrentPosition(
      p => setGps({ lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) }),
      () => {
        setGpsError('Cannot get real GPS — using fallback.');
        setGps({ lat: '12.971600', lng: '77.594600' });
      }
    );
  };

  React.useEffect(() => { fetchGPS(); }, []);
  React.useEffect(() => () => streamRef2.current?.getTracks().forEach(t => t.stop()), []);

  // Camera
  const startCamera = async () => {
    setCameraError(null);
    setPreview(null);
    setUploadDone(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef2.current = stream;
      if (videoRef2.current) { videoRef2.current.srcObject = stream; videoRef2.current.play(); }
      setCameraOn(true);
    } catch {
      setCameraError('Camera permission denied. Please allow camera access in your browser.');
    }
  };

  const stopCamera = () => {
    streamRef2.current?.getTracks().forEach(t => t.stop());
    setCameraOn(false);
  };

  // Capture photo (save preview — do NOT auto-upload)
  const handleCapture = () => {
    const canvas = canvasRef2.current;
    const video = videoRef2.current;
    if (!canvas || !video) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Burn in forensic metadata
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, canvas.height - 40, canvas.width, 40);
    ctx.fillStyle = '#f97316';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`EVIDENCE  |  ${selectedHotspot?.id}  |  ${new Date().toLocaleString()}  |  GPS: ${gps?.lat}, ${gps?.lng}`, 8, canvas.height - 14);

    setPreview(canvas.toDataURL('image/jpeg', 0.9));
    stopCamera();
  };

  // Upload
  const handleUpload = async () => {
    if (!preview) return;
    if (!gps) { showToast('GPS location not available. Please wait for signal.', 'warning', 'GPS Required'); return; }
    setUploading(true);
    const record = {
      id: `mev-${Date.now()}`,
      image: preview,
      location: gps,
      time: new Date().toLocaleString(),
      officer_name: 'Commissioner Lalu',
      hotspot_id: selectedHotspot?.id || 'UNKNOWN',
      hotspot_name: selectedHotspot?.name || 'Unknown',
    };

    try {
      await fetch(`${BACKEND_URL}/api/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'Manual Evidence',
          severity: selectedHotspot?.risk === 'high' ? 5 : 3,
          lat: parseFloat(gps.lat), lng: parseFloat(gps.lng),
          description: `Manual evidence captured at ${record.hotspot_name} (${record.hotspot_id}) by ${record.officer_name}`,
          reportedBy: record.officer_name
        })
      });
      setEvidenceLog(prev => [record, ...prev]);
      setUploadDone(true);
      setPreview(null);
      setSelectedHotspot(null);
    } catch {
      showToast('Upload failed. Please check backend connection.', 'error', 'Upload Error');
    } finally {
      setUploading(false);
    }
  };

  const hsRiskColor = r => r === 'high' ? '#ef4444' : r === 'medium' ? '#eab308' : '#22c55e';
  const hsRiskBg    = r => r === 'high' ? '#fef2f2' : r === 'medium' ? '#fefce8' : '#f0fdf4';

  return (
    <div style={{ marginTop: '32px', borderTop: '2px dashed #e5e7eb', paddingTop: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Header */}
      <div>
        <div style={{ fontWeight: 900, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📍 Manual Evidence Capture
          <span style={{ fontSize: '0.58rem', fontWeight: 800, padding: '2px 8px', background: '#f0fdf4', color: '#16a34a', borderRadius: '4px' }}>OFFICER MODE</span>
        </div>
        <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: '3px' }}>Select a hotspot you are visiting, capture photo evidence, then upload.</div>
      </div>

      {/* Step 1: Select hotspot */}
      <div className="card p-5">
        <div style={{ fontWeight: 900, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px', color: '#6b7280' }}>Step 1 — Select Hotspot You Are Visiting</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '8px' }}>
          {HOTSPOTS_MANUAL.map(hs => (
            <div
              key={hs.id}
              onClick={() => { setSelectedHotspot(hs); setPreview(null); setUploadDone(false); stopCamera(); }}
              style={{
                padding: '10px 12px', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s',
                border: selectedHotspot?.id === hs.id ? `2px solid ${hsRiskColor(hs.risk)}` : '1px solid #e5e7eb',
                background: selectedHotspot?.id === hs.id ? hsRiskBg(hs.risk) : '#fff'
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '0.72rem' }}>{hs.name}</div>
              <div style={{ fontSize: '0.6rem', color: '#9ca3af', marginTop: '2px' }}>{hs.id} · {hs.zone}</div>
              <span style={{ fontSize: '0.58rem', fontWeight: 900, padding: '1px 6px', borderRadius: '4px', background: hsRiskBg(hs.risk), color: hsRiskColor(hs.risk), textTransform: 'uppercase', marginTop: '4px', display: 'inline-block' }}>{hs.risk}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step 2: Camera + Capture */}
      {selectedHotspot && (
        <div className="card p-5 animate-fade-in">
          <div style={{ fontWeight: 900, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px', color: '#6b7280' }}>
            Step 2 — Capture Photo at <span style={{ color: hsRiskColor(selectedHotspot.risk) }}>{selectedHotspot.name}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: '16px', alignItems: 'start' }}>

            {/* Video/Preview area */}
            <div style={{ borderRadius: '10px', overflow: 'hidden', background: '#0f0f0f', position: 'relative', minHeight: '240px' }}>
              {preview ? (
                <img src={preview} alt="captured" style={{ width: '100%', display: 'block', borderRadius: '10px' }} />
              ) : cameraOn ? (
                <>
                  <video ref={videoRef2} autoPlay playsInline muted style={{ width: '100%', display: 'block', maxHeight: '300px', objectFit: 'cover' }} />
                  {/* Corner brackets */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
                    <div style={{ position: 'absolute', top: 8, left: 8, width: 18, height: 18, borderTop: '3px solid #f97316', borderLeft: '3px solid #f97316' }} />
                    <div style={{ position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderTop: '3px solid #f97316', borderRight: '3px solid #f97316' }} />
                    <div style={{ position: 'absolute', bottom: 8, left: 8, width: 18, height: 18, borderBottom: '3px solid #f97316', borderLeft: '3px solid #f97316' }} />
                    <div style={{ position: 'absolute', bottom: 8, right: 8, width: 18, height: 18, borderBottom: '3px solid #f97316', borderRight: '3px solid #f97316' }} />
                  </div>
                </>
              ) : (
                <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280', fontSize: '0.72rem', fontStyle: 'italic' }}>
                  {cameraError || 'Camera off. Press START CAMERA.'}
                </div>
              )}
              <canvas ref={canvasRef2} style={{ display: 'none' }} />
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>

              {/* GPS */}
              <div className="card p-3" style={{ fontSize: '0.65rem', background: '#f9fafb' }}>
                <div style={{ fontWeight: 900, textTransform: 'uppercase', color: '#6b7280', marginBottom: '5px', letterSpacing: '0.08em' }}>📍 GPS</div>
                {gpsError && <div style={{ color: '#f97316', fontSize: '0.6rem', marginBottom: '4px' }}>{gpsError}</div>}
                {gps ? (
                  <>
                    <div style={{ fontWeight: 800 }}>Lat: {gps.lat}</div>
                    <div style={{ fontWeight: 800 }}>Lng: {gps.lng}</div>
                    <a
                      href={`https://www.google.com/maps?q=${gps.lat},${gps.lng}`}
                      target="_blank" rel="noopener noreferrer"
                      style={{ marginTop: '6px', display: 'block', fontSize: '0.6rem', fontWeight: 900, color: '#2563eb', textDecoration: 'none' }}
                    >🗺 View on Google Maps</a>
                  </>
                ) : <div style={{ color: '#9ca3af', fontStyle: 'italic' }}>Acquiring GPS...</div>}
                <button onClick={fetchGPS} style={{ marginTop: '6px', fontSize: '0.58rem', fontWeight: 800, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>↻ Refresh GPS</button>
              </div>

              {/* Camera On/Off */}
              {!preview && !cameraOn && (
                <button
                  onClick={startCamera}
                  style={{ padding: '10px', background: '#f0fdf4', color: '#16a34a', border: '2px solid #bbf7d0', borderRadius: '8px', fontWeight: 900, fontSize: '0.7rem', textTransform: 'uppercase', cursor: 'pointer' }}
                >
                  ▶ Start Camera
                </button>
              )}
              {cameraOn && !preview && (
                <>
                  <button
                    onClick={handleCapture}
                    style={{ padding: '12px', background: '#f97316', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 900, fontSize: '0.8rem', cursor: 'pointer', letterSpacing: '0.05em' }}
                  >
                    📸 Capture Evidence
                  </button>
                  <button
                    onClick={stopCamera}
                    style={{ padding: '8px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', fontWeight: 800, fontSize: '0.65rem', cursor: 'pointer' }}
                  >
                    ⏹ Stop Camera
                  </button>
                </>
              )}

              {/* Preview + Upload / Retake */}
              {preview && (
                <>
                  <div style={{ padding: '8px', background: '#f0fdf4', borderRadius: '6px', border: '1px solid #bbf7d0', fontSize: '0.65rem', fontWeight: 800, color: '#16a34a', textAlign: 'center' }}>
                    ✓ Photo captured. Review &amp; Upload.
                  </div>

                  {/* Validation */}
                  {!gps && <div style={{ fontSize: '0.65rem', color: '#ef4444', fontWeight: 800 }}>⚠️ GPS required before upload.</div>}

                  <button
                    onClick={handleUpload}
                    disabled={uploading || !gps}
                    style={{ padding: '12px', background: gps ? '#111827' : '#e5e7eb', color: gps ? '#fff' : '#9ca3af', border: 'none', borderRadius: '8px', fontWeight: 900, fontSize: '0.75rem', cursor: gps ? 'pointer' : 'not-allowed', letterSpacing: '0.05em', opacity: uploading ? 0.7 : 1 }}
                  >
                    {uploading ? '⬆ Uploading...' : '⬆ Upload Evidence'}
                  </button>

                  <button
                    onClick={() => { setPreview(null); startCamera(); }}
                    style={{ padding: '8px', background: 'transparent', color: '#6b7280', border: '1px solid #e5e7eb', borderRadius: '6px', fontWeight: 800, fontSize: '0.65rem', cursor: 'pointer' }}
                  >
                    ↩ Retake Photo
                  </button>
                </>
              )}

              {uploadDone && (
                <div className="animate-fade-in" style={{ padding: '10px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', fontSize: '0.68rem', fontWeight: 900, color: '#16a34a', textAlign: 'center' }}>
                  ✅ Evidence uploaded to system!
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Evidence Log */}
      {evidenceLog.length > 0 && (
        <div className="card p-5">
          <h4 style={{ fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📂 Manual Evidence Log
            <span style={{ marginLeft: 'auto', fontSize: '0.6rem', fontWeight: 800, color: '#9ca3af' }}>{evidenceLog.length} records</span>
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '12px' }}>
            {evidenceLog.map(ev => (
              <div
                key={ev.id}
                onClick={() => setViewEvidence(viewEvidence?.id === ev.id ? null : ev)}
                className="animate-fade-in"
                style={{
                  borderRadius: '10px', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.2s',
                  border: viewEvidence?.id === ev.id ? '2px solid #f97316' : '1px solid #e5e7eb'
                }}
              >
                <img src={ev.image} alt="evidence" style={{ width: '100%', height: '130px', objectFit: 'cover', display: 'block' }} />
                <div style={{ padding: '8px 10px', background: '#fff' }}>
                  <div style={{ fontWeight: 900, fontSize: '0.68rem' }}>{ev.hotspot_name}</div>
                  <div style={{ fontSize: '0.58rem', color: '#6b7280', marginTop: '2px' }}>{ev.hotspot_id} · {ev.time}</div>
                  <div style={{ fontSize: '0.58rem', color: '#9ca3af' }}>👮 {ev.officer_name}</div>
                  <a
                    href={`https://www.google.com/maps?q=${ev.location.lat},${ev.location.lng}`}
                    target="_blank" rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    style={{ fontSize: '0.58rem', fontWeight: 900, color: '#2563eb', textDecoration: 'none', marginTop: '4px', display: 'inline-block' }}
                  >
                    🗺 View on Map
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Full detail */}
          {viewEvidence && (
            <div className="animate-fade-in" style={{ marginTop: '16px', padding: '16px', background: '#f9fafb', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ fontWeight: 900, fontSize: '0.72rem', textTransform: 'uppercase' }}>🔍 {viewEvidence.hotspot_name} — {viewEvidence.hotspot_id}</div>
                <button onClick={() => setViewEvidence(null)} style={{ background: 'none', border: 'none', fontWeight: 900, color: '#9ca3af', cursor: 'pointer' }}>✕</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: '16px', alignItems: 'start' }}>
                <img src={viewEvidence.image} alt="evidence" style={{ width: '100%', borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.7rem' }}>
                  {[
                    ['Hotspot', `${viewEvidence.hotspot_name} (${viewEvidence.hotspot_id})`],
                    ['Officer', viewEvidence.officer_name],
                    ['Time', viewEvidence.time],
                    ['GPS Lat', viewEvidence.location.lat],
                    ['GPS Lng', viewEvidence.location.lng],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <div style={{ fontSize: '0.58rem', fontWeight: 900, color: '#9ca3af', textTransform: 'uppercase' }}>{label}</div>
                      <div style={{ fontWeight: 800, marginTop: '2px' }}>{val}</div>
                    </div>
                  ))}
                  <a
                    href={`https://www.google.com/maps?q=${viewEvidence.location.lat},${viewEvidence.location.lng}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{ padding: '8px', background: '#2563eb', color: '#fff', borderRadius: '6px', fontWeight: 900, fontSize: '0.65rem', textAlign: 'center', textDecoration: 'none' }}
                  >
                    🗺 View on Google Maps
                  </a>
                  <a
                    href={viewEvidence.image}
                    download={`manual-evidence-${viewEvidence.id}.jpg`}
                    style={{ padding: '8px', background: '#f97316', color: '#fff', borderRadius: '6px', fontWeight: 900, fontSize: '0.65rem', textAlign: 'center', textDecoration: 'none' }}
                  >
                    ⬇ Download
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
