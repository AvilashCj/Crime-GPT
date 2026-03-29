import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Calendar, Filter, Download, Zap, PieChart as PieChartIcon, Map, Clock } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell, LineChart, Line, CartesianGrid 
} from 'recharts';
import { aiApi } from '../utils/api';

const COLORS = ['#000000', '#f97316', '#333333', '#fb923c', '#666666', '#fdba74'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    setLoading(true);
    try {
      const res = await aiApi.getAnalytics();
      setData(res);
    } catch (err) {
      console.error('Failed to load analytics', err);
    }
    setLoading(false);
  }

  // Fallback if data is missing
  const crimeTypes = data?.crime_types ? Object.entries(data.crime_types).map(([name, value]) => ({ name, value })) : [];
  const districtData = data?.district_breakdown ? Object.entries(data.district_breakdown).map(([name, value]) => ({ name, value })) : [];
  const hourlyData = data?.time_analysis?.hourly || [];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Data Analytics & Intelligence</h2>
            <p>Historical trends and AI-driven forensic insights for strategic planning</p>
          </div>
          <div className="flex gap-3">
            <button className="btn btn-ghost"><Calendar size={16} /> Last 30 Days</button>
            <button className="btn btn-primary"><Download size={16} /> Export Reports</button>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card cyan">
          <div className="stat-info">
            <p className="text-muted text-xs uppercase font-bold">Total Crimes Logged</p>
            <h3>{data?.total_crimes || 0}</h3>
          </div>
          <BarChart3 className="text-cyan pulse" size={32} style={{ marginLeft: 'auto', opacity: 0.5 }} />
        </div>
        <div className="stat-card red">
          <div className="stat-info">
            <p className="text-muted text-xs uppercase font-bold">Risk Level High/Critical</p>
            <h3>{data?.high_risk_count || 0}</h3>
          </div>
          <TrendingUp className="text-red" size={32} style={{ marginLeft: 'auto', opacity: 0.5 }} />
        </div>
        <div className="stat-card purple">
          <div className="stat-info">
            <p className="text-muted text-xs uppercase font-bold">Average Severity</p>
            <h3>{data?.avg_severity || 0}/5</h3>
          </div>
          <PieChartIcon className="text-purple" size={32} style={{ marginLeft: 'auto', opacity: 0.5 }} />
        </div>
        <div className="stat-card yellow">
          <div className="stat-info">
            <p className="text-muted text-xs uppercase font-bold">AI Prediction Confidence</p>
            <h3>92.4%</h3>
          </div>
          <Zap className="text-yellow" size={32} style={{ marginLeft: 'auto', opacity: 0.5 }} />
        </div>
      </div>

      <div className="grid-2 mb-4">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Crime Type Distribution</div>
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={crimeTypes}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {crimeTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid #000000', borderRadius: 12, boxShadow: 'var(--shadow-lg)' }}
                  labelStyle={{ color: '#000000', fontWeight: 700 }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-4 justify-center mt-6">
              {crimeTypes.map((c, i) => (
                <div key={i} className="flex items-center gap-2 text-sm font-semibold tracking-tight text-primary bg-primary/20 px-3 py-1.5 rounded-full border border-subtle">
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length] }} />
                  {c.name}
                  <span style={{ opacity: 0.4, marginLeft: '2px', fontSize: '0.75rem' }}>{c.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Crime Frequency by District</div>
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtData} layout="vertical" margin={{ left: 40 }}>
                <XAxis type="number" stroke="#000000" hide />
                <YAxis dataKey="name" type="category" stroke="#000000" tick={{ fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid #000000', borderRadius: 12, boxShadow: 'var(--shadow-lg)' }}
                  labelStyle={{ color: '#000000', fontWeight: 700 }}
                />
                <Bar dataKey="value" fill="#000000" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card mb-4" style={{ height: 400 }}>
        <div className="card-header">
          <div className="card-title">
            <Clock size={18} />
            Hourly Crime Probability Density
          </div>
        </div>
        <ResponsiveContainer width="100%" height="80%">
          <AreaChart data={hourlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#000000" strokeOpacity={0.1} />
            <XAxis dataKey="hour" stroke="#000000" tick={{ fontSize: 12 }} tickFormatter={h => `${h}:00`} />
            <YAxis stroke="#000000" tick={{ fontSize: 12 }} />
            <Tooltip 
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid #000000', borderRadius: 12, boxShadow: 'var(--shadow-lg)' }}
              labelStyle={{ color: '#000000', fontWeight: 700 }}
              labelFormatter={h => `${h}:00`}
            />
            <Area type="monotone" dataKey="risk_score" stroke="#000000" fillOpacity={1} fill="url(#colorRisk)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
