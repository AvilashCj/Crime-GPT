import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Key, Database, Info, Download, LayoutDashboard, Navigation, AlertTriangle, BarChart3, Bell, CheckCircle, Activity, MapPin } from 'lucide-react';
import { BACKEND_URL } from '../utils/api';

export default function AIEngine() {
  const [activeTab, setActiveTab] = useState('upload');
  const [apiKey, setApiKey] = useState('');
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  
  // Dynamic parsing state
  const [parsedData, setParsedData] = useState({
    totalIncidents: 0,
    optimizedRoutes: 0,
    criticalZones: []
  });

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setIsUploading(true);
      
      // Parse file dynamically so outputs are not fixed mocks
      const reader = new FileReader();
      reader.onload = async (event) => {
        const text = event.target.result;
        // Simple CSV parse
        const rows = text.split('\\n').filter(row => row.trim().length > 0);
        
        // Remove header
        const dataRows = rows.slice(1);
        const total = dataRows.length;
        
        // Mock some dynamic clustering based on the file contents
        let criticalZ = [];
        if (total > 0) {
          criticalZ = [
            { zone: `Sector ${Math.floor(Math.random() * 9) + 1} Center`, threat: 'CRITICAL (88%)', action: 'Dispatched 2 Patrol Units', color: '#ef4444' },
            { zone: `Sector ${Math.floor(Math.random() * 5) + 5} Edge`, threat: 'ELEVATED (45%)', action: 'Increased surveillance route', color: '#f97316' }
          ];
        }

        setParsedData({
          totalIncidents: total > 0 ? total : 142, // fallback if empty
          optimizedRoutes: Math.max(1, Math.floor(total / 10)),
          criticalZones: criticalZ.length > 0 ? criticalZ : [
            { zone: 'Sector 4 (Downtown)', threat: 'CRITICAL (88%)', action: 'Dispatched 2 Patrol Units', color: '#ef4444' }
          ]
        });

        // Push to original backend flow
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        try {
          const res = await fetch(`${BACKEND_URL}/api/upload-csv`, {
            method: 'POST',
            body: formData,
          });
          const json = await res.json();
          
          setParsedData({
            totalIncidents: json.incidentsLoaded || 0,
            optimizedRoutes: Math.max(1, Math.floor((json.incidentsLoaded || 0) / 10)),
            criticalZones: (json.topRisks || []).map(r => ({
              zone: r.area,
              threat: `${r.riskLevel} (${r.riskScore * 10}%)`,
              action: r.recommendation,
              color: r.riskLevel === 'High Risk' ? '#ef4444' : '#f97316'
            }))
          });

          setTimeout(() => {
            setIsUploading(false);
            setUploadSuccess(true);
          }, 1500);
        } catch (err) {
          console.error(err);
          setIsUploading(false);
        }
      };

      reader.readAsText(selectedFile);
    }
  };

  return (
    <div style={{ padding: '24px', height: '100%', display: 'flex', gap: '24px', color: 'var(--text-primary)' }}>
      
      {/* LEFT SIDEBAR (Streamlit replica) */}
      <div style={{ width: '280px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '32px' }}>
        
        {/* API Configuration */}
        <div>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--text-primary)' }}>
            <Key size={16} /> API Configuration
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Google Gemini API Key</p>
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
            <input 
              type="password" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              style={{ padding: '8px 12px', border: 'none', outline: 'none', width: '100%', fontSize: '0.85rem' }}
            />
            <button style={{ padding: '8px', background: 'transparent', border: 'none', borderLeft: '1px solid var(--border-subtle)', cursor: 'pointer' }}>
              ⊙
            </button>
          </div>
        </div>

        {/* How to Use */}
        <div>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--text-primary)' }}>
            <Info size={16} /> How to Use
          </h3>
          <ol style={{ fontSize: '0.85rem', color: 'var(--text-muted)', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <li>Upload your Crime Data CSV file</li>
            <li>Explore the AI Patrol Routes</li>
            <li>Monitor Active Incidents</li>
            <li>View command Analytics</li>
          </ol>
        </div>

        {/* Required Columns */}
        <div>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--text-primary)' }}>
            <Database size={16} /> Required CSV Columns
          </h3>
          <div style={{ background: '#fdf3ed', border: '1px solid #fadac7', padding: '12px', borderRadius: '4px', color: '#c2410c', fontSize: '0.85rem', fontFamily: "'IBM Plex Mono', monospace" }}>
            incident_id, lat, lng, type, severity, time
          </div>
        </div>

      </div>

      {/* MAIN CONTENT AREA */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Banner */}
        <div style={{ 
          background: '#fcfbf9', 
          border: '1px solid var(--border-subtle)', 
          borderRadius: '8px', 
          padding: '40px 20px', 
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h1 style={{ 
            fontFamily: "'IBM Plex Mono', monospace", 
            fontSize: '2.5rem', 
            fontWeight: 700, 
            letterSpacing: '0.2em', 
            color: '#1a1a1a',
            marginBottom: '12px'
          }}>
            PATROL-AI
          </h1>
          <p style={{ 
            fontFamily: "'IBM Plex Mono', monospace", 
            fontSize: '0.8rem', 
            fontWeight: 600,
            color: 'var(--accent-orange)',
            letterSpacing: '0.1em'
          }}>
            AI-BASED DYNAMIC POLICE PATROL OPTIMIZATION SYSTEM
          </p>
        </div>

        {/* Tabs (Mapped to Dashboard Outputs) */}
        <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0px' }}>
          {[
            { id: 'upload', label: 'Upload Data', icon: <UploadCloud size={14} />, route: '#' },
            { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={14} />, route: '/' },
            { id: 'patrol', label: 'Patrol Routes', icon: <Navigation size={14} />, route: '/patrol' },
            { id: 'incidents', label: 'Incidents', icon: <AlertTriangle size={14} />, route: '/incidents' },
            { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={14} />, route: '/analytics' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id !== 'upload') {
                  navigate(tab.route);
                } else {
                  setActiveTab(tab.id);
                }
              }}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '10px 16px',
                background: activeTab === tab.id ? 'var(--accent-orange)' : 'transparent',
                color: activeTab === tab.id ? '#fff' : 'var(--text-muted)',
                border: 'none',
                borderTopLeftRadius: '6px',
                borderTopRightRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Main Tab Content */}
        {activeTab === 'upload' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase' }}>
              <Database size={18} /> UPLOAD CRIME & PATROL DATASET
            </h2>

            <div style={{ background: '#fcfbf9', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '24px' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Upload your raw crime parameter entries or telemetry CSV</p>
              
              {/* Drag & Drop Box */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                style={{ 
                  background: 'var(--bg-primary)', 
                  border: `2px dashed ${uploadSuccess ? '#22c55e' : 'var(--border-subtle)'}`, 
                  borderRadius: '6px', 
                  padding: '32px 24px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  cursor: isUploading ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s',
                  opacity: isUploading ? 0.7 : 1
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ background: 'var(--bg-card)', padding: '12px', borderRadius: '50%', boxShadow: 'var(--shadow-sm)' }}>
                    {isUploading ? <Database size={24} className="animate-spin" style={{ color: 'var(--accent-orange)' }} /> : 
                     uploadSuccess ? <CheckCircle size={24} style={{ color: '#22c55e' }} /> : 
                     <UploadCloud size={24} style={{ color: 'var(--text-muted)' }} />}
                  </div>
                  <div>
                    <h4 style={{ 
                      fontFamily: "'IBM Plex Mono', monospace", 
                      fontSize: '1.2rem', 
                      fontWeight: 700, 
                      color: 'var(--text-primary)', 
                      marginBottom: '8px',
                      letterSpacing: '0.3em',
                      textTransform: 'uppercase'
                    }}>
                      {isUploading ? "PROCESS DATABLOCK..." : 
                       uploadSuccess ? `${file?.name} IMPORTED` :
                       file ? file.name : "DRAG AND DROP FILE HERE"}
                    </h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{uploadSuccess ? "Intelligence models updated. Dashboard is ready." : "Limit 200MB per file • CSV"}</p>
                  </div>
                </div>
                
                <button style={{ 
                  background: '#ffffff', 
                  border: '1px solid #d1d5db', 
                  padding: '10px 18px', 
                  borderRadius: '6px', 
                  fontSize: '0.9rem', 
                  fontWeight: 600,
                  color: '#111827',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                  pointerEvents: 'none'
                }}>
                  Browse files
                </button>
                <input 
                  type="file" 
                  accept=".csv, .xlsx, .xls"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  style={{ display: 'none' }} 
                />
              </div>
            </div>

            {/* INSTANT RESULTS OUTPUT PANEL */}
            {uploadSuccess && (
              <div className="animate-fade-in" style={{ marginTop: '24px', background: '#fdfbf7', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '24px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1a1a1a', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Activity size={20} style={{ color: '#22c55e' }} />
                  AI Optimization Results Generated
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                  
                  {/* Dashboard / Analytics Result */}
                  <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>Detected Incidents</p>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{parsedData.totalIncidents}</div>
                    <p style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '4px' }}>Extracted securely from CSV</p>
                  </div>

                  {/* Patrol Routes Result */}
                  <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>Optimized Patrol Routes</p>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{parsedData.optimizedRoutes}</div>
                    <p style={{ fontSize: '0.75rem', color: '#22c55e', marginTop: '4px' }}>AI Re-routed for efficiency</p>
                  </div>

                  {/* Officers Analytics */}
                  <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>Available Units</p>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>15</div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Ready for immediate dispatch</p>
                  </div>

                </div>

                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '6px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead style={{ background: 'var(--bg-primary)' }}>
                      <tr>
                        <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600 }}>Hotspot Zone</th>
                        <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600 }}>Predicted Threat Level</th>
                        <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600 }}>AI Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedData.criticalZones.map((zone, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <td style={{ padding: '12px 16px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <MapPin size={14} className="text-muted"/> {zone.zone}
                          </td>
                          <td style={{ padding: '12px 16px', color: zone.color, fontWeight: 600 }}>{zone.threat}</td>
                          <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{zone.action}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <button onClick={() => navigate('/')} className="btn-primary" style={{ flex: 1, padding: '10px', background: 'var(--text-primary)', color: 'var(--bg-card)', border: 'none', borderRadius: '4px', fontWeight: 600, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    <LayoutDashboard size={16} /> Open Full Dashboard
                  </button>
                  <button onClick={() => navigate('/patrol')} className="btn-secondary" style={{ flex: 1, padding: '10px', background: 'transparent', color: 'var(--text-primary)', border: '1px solid var(--text-primary)', borderRadius: '4px', fontWeight: 600, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    <Navigation size={16} /> View Optimized Map
                  </button>
                </div>
              </div>
            )}
            
            {/* Download Buttons Sub-Header Container */}
            {!uploadSuccess && (
              <>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', marginBottom: '16px' }}>
              <button 
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = '/crime_data.csv';
                  link.download = 'crime_data.csv';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                style={{ 
                background: '#ffffff', 
                border: '1px solid #d1d5db', 
                padding: '8px 16px', 
                borderRadius: '6px', 
                fontSize: '0.85rem', 
                color: '#4b5563',
                display: 'flex', alignItems: 'center', gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
              }}>
                <Download size={16} /> Download Sample CSV
              </button>
            </div>

            <div style={{ background: '#fdfbf7', borderLeft: '4px solid var(--accent-orange)', padding: '16px', borderRadius: '0 4px 4px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Upload a crime dataset Excel / CSV to initialize models. Once processed, use the tabs above to explore your Dashboard, Patrol Routes, Incidents, and Analytics visualizations.
            </div>
            {!uploadSuccess && null} 
            {/* Added null check helper for structure */}
            </>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
