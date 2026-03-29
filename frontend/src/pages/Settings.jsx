import React, { useState } from 'react';
import { 
  Shield, 
  Map as MapIcon, 
  Bell, 
  Terminal, 
  Globe, 
  Cpu, 
  Eye, 
  Lock,
  ChevronRight,
  Check,
  RotateCcw
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

const SettingGroup = ({ title, description, children }) => (
  <div className="card" style={{ marginBottom: '24px', padding: '24px' }}>
    <div style={{ marginBottom: '20px' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {title}
      </h3>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{description}</p>
    </div>
    <div className="flex flex-col gap-2">
      {children}
    </div>
  </div>
);

const SettingItem = ({ icon: Icon, title, description, children }) => (
  <div className="flex items-center justify-between p-3 rounded-lg hover:bg-black-[0.02] transition-all">
    <div className="flex items-center gap-4">
      <div style={{ 
        width: '40px', 
        height: '40px', 
        borderRadius: '8px', 
        background: 'rgba(0,0,0,0.03)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: 'var(--text-primary)'
      }}>
        <Icon size={20} />
      </div>
      <div>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h4>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{description}</p>
      </div>
    </div>
    <div className="flex items-center gap-3">
      {children}
    </div>
  </div>
);

const Settings = () => {
  const { t, i18n } = useTranslation();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Configuration State
  const [config, setConfig] = useState({
    mapEngine: 'voyager',
    autoZoom: true,
    heatmapDensity: 800,
    riskThreshold: 8,
    optFreq: 5,
    language: i18n.language || 'en',
    privacy: true
  });

  const handleChange = (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    if (key === 'language') {
      i18n.changeLanguage(value);
    }
  };

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 800);
  };

  const handleReset = () => {
    if (window.confirm("Reset all tactical configurations to factory defaults?")) {
      setConfig({
        mapEngine: 'voyager',
        autoZoom: true,
        heatmapDensity: 800,
        riskThreshold: 8,
        optFreq: 5,
        language: 'en',
        privacy: true
      });
      i18n.changeLanguage('en');
    }
  };

  return (
    <div className="page-container p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter" style={{ color: 'var(--text-primary)' }}>
            System <span style={{ color: 'var(--accent-orange)' }}>Settings</span>
          </h1>
          <p className="text-secondary text-sm">Real-time tactical configuration engine.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-secondary" onClick={handleReset} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <RotateCcw size={16} /> Reset
          </button>
          <button 
            className={`btn-primary ${saved ? 'bg-green-600' : ''}`} 
            onClick={handleSave} 
            disabled={saving}
            style={{ display: 'flex', gap: '8px', alignItems: 'center', minWidth: '140px', justifyContent: 'center' }}
          >
            {saving ? (
              <div className="animate-spin" style={{ width: '16px', height: '16px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
            ) : saved ? (
              <><Check size={16} /> Saved</>
            ) : (
              <><Lock size={16} /> Save Changes</>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col gap-6">
          <SettingGroup 
            title="Tactical Visualization" 
            description="Manage map behavior and field asset rendering standards."
          >
            <SettingItem 
              icon={MapIcon} 
              title="Map Engine Standard" 
              description="Switch between Voyager Light, Dark Matter, and Satellite."
            >
              <select 
                value={config.mapEngine} 
                onChange={(e) => handleChange('mapEngine', e.target.value)}
                className="tactical-select"
              >
                <option value="voyager">VOYAGER LIGHT</option>
                <option value="dark">DARK MATTER</option>
                <option value="satellite">SATELLITE HQ</option>
              </select>
            </SettingItem>

            <SettingItem 
              icon={Eye} 
              title="Tactical Auto-Zoom" 
              description="Automatically frame active missions at optimal levels."
            >
              <div 
                onClick={() => handleChange('autoZoom', !config.autoZoom)}
                style={{ 
                  width: '44px', height: '22px', 
                  background: config.autoZoom ? 'var(--accent-orange)' : '#ddd', 
                  borderRadius: '20px', position: 'relative', cursor: 'pointer',
                  transition: 'background 0.3s'
                }}
              >
                <div style={{ 
                  position: 'absolute', 
                  left: config.autoZoom ? '24px' : '4px', 
                  top: '3px', width: '16px', height: '16px', 
                  background: '#fff', borderRadius: '50%',
                  transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                }}></div>
              </div>
            </SettingItem>

            <SettingItem 
              icon={Shield} 
              title="Heatmap Density" 
              description="Adjust the visual radius of forensic hotspot clusters."
            >
              <div className="flex items-center gap-3">
                <input 
                  type="range" min="100" max="2000" step="100"
                  value={config.heatmapDensity}
                  onChange={(e) => handleChange('heatmapDensity', parseInt(e.target.value))}
                  style={{ width: '80px', accentColor: 'var(--accent-orange)' }}
                />
                <span style={{ fontWeight: 800, fontSize: '0.75rem', width: '45px' }}>{config.heatmapDensity}m</span>
              </div>
            </SettingItem>
          </SettingGroup>

          <SettingGroup 
            title="Notification Engine" 
            description="Configure automated tactical alerts and threshold triggers."
          >
            <SettingItem 
              icon={Bell} 
              title="Risk Severity Alert" 
              description="Trigger desktop notifications for high-risk fluctuations."
            >
              <div className="flex items-center gap-2">
                <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>&gt;</span>
                <input 
                  type="number" min="1" max="10"
                  value={config.riskThreshold}
                  onChange={(e) => handleChange('riskThreshold', e.target.value)}
                  className="tactical-input"
                  style={{ width: '50px' }}
                />
              </div>
            </SettingItem>

            <SettingItem 
              icon={Cpu} 
              title="AI Route Optimization" 
              description="Frequency (minutes) of autonomous recalculated paths."
            >
              <select 
                value={config.optFreq} 
                onChange={(e) => handleChange('optFreq', e.target.value)}
                className="tactical-select"
              >
                <option value="1">EVERY 1M</option>
                <option value="5">EVERY 5M</option>
                <option value="15">EVERY 15M</option>
              </select>
            </SettingItem>
          </SettingGroup>
        </div>

        <div className="flex flex-col gap-6">
          <SettingGroup 
            title="Regional & Localization" 
            description="Manage jurisdictional focus and display language."
          >
            <SettingItem 
              icon={Globe} 
              title="System Language" 
              description="Set primary interface language for command staff."
            >
              <select 
                value={config.language} 
                onChange={(e) => handleChange('language', e.target.value)}
                className="tactical-select"
              >
                <option value="en">ENGLISH (EN)</option>
                <option value="hi">HINDI (HI)</option>
                <option value="te">TELUGU (TE)</option>
              </select>
            </SettingItem>

            <SettingItem 
              icon={Lock} 
              title="Jurisdiction Privacy" 
              description="Secure data access protocols for district commanders."
            >
              <div 
                onClick={() => handleChange('privacy', !config.privacy)}
                style={{ 
                  width: '44px', height: '22px', 
                  background: config.privacy ? '#22c55e' : '#ddd', 
                  borderRadius: '20px', position: 'relative', cursor: 'pointer',
                  transition: 'background 0.3s'
                }}
              >
                <div style={{ 
                  position: 'absolute', 
                  left: config.privacy ? '24px' : '4px', 
                  top: '3px', width: '16px', height: '16px', 
                  background: '#fff', borderRadius: '50%',
                  transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                }}></div>
              </div>
            </SettingItem>
          </SettingGroup>

          <div className="card shadow-soft" style={{ padding: '24px', background: 'linear-gradient(135deg, #111, #000)', border: '1px solid #333' }}>
            <h3 style={{ color: '#fff', fontWeight: 900, marginBottom: '12px', letterSpacing: '0.1em' }}>TACTICAL SYSTEM CORE</h3>
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center text-xs">
                <span style={{ color: '#888', fontWeight: 600 }}>BACKEND VERSION</span>
                <span style={{ color: '#fff', fontFamily: 'monospace' }}>v2.4.1-FORENSIC</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span style={{ color: '#888', fontWeight: 600 }}>AI ENGINE CORE</span>
                <span style={{ color: 'var(--accent-orange)', fontFamily: 'monospace' }}>G-FORCE ALPHA-9</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span style={{ color: '#888', fontWeight: 600 }}>DATABASE STATUS</span>
                <span style={{ color: '#22c55e', fontWeight: 800 }}>● ONLINE (SYNCED)</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span style={{ color: '#888', fontWeight: 600 }}>ENCRYPTION CORE</span>
                <span style={{ color: '#fff' }}>AES-256-TACTICAL</span>
              </div>
            </div>
            <hr style={{ borderColor: '#222', margin: '20px 0' }} />
            <button className="btn-primary" style={{ width: '100%', background: '#fff', color: '#000', fontWeight: 900, fontSize: '0.7rem' }}>
              FORCE SYSTEM UPDATE
            </button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .tactical-select {
          background: #f4f0e6;
          border: 1px solid #ddd;
          border-radius: 6px;
          padding: 4px 8px;
          font-size: 0.7rem;
          font-weight: 800;
          color: var(--text-primary);
          outline: none;
          cursor: pointer;
          transition: all 0.2s;
        }
        .tactical-select:hover {
          border-color: var(--accent-orange);
        }
        .tactical-input {
          background: #f4f0e6;
          border: 1px solid #ddd;
          border-radius: 6px;
          padding: 4px 8px;
          font-size: 0.75rem;
          font-weight: 800;
          color: var(--text-primary);
          outline: none;
          text-align: center;
        }
        .tactical-input:focus {
          border-color: var(--accent-orange);
        }
      `}} />
    </div>
  );
};

export default Settings;
