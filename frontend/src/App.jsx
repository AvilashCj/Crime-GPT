import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Navigation, AlertTriangle, Users, BarChart3,
  Bell, Shield, Menu, X, Settings, LogOut, Zap, PlusCircle
} from 'lucide-react';

import './i18n';
import { useTranslation } from 'react-i18next';

import Dashboard from './pages/Dashboard';
import Patrol from './pages/Patrol';
import Incidents from './pages/Incidents';
import Officers from './pages/Officers';
import Analytics from './pages/Analytics';
import Notifications from './pages/Notifications';
import VoiceAssistant from './components/VoiceAssistant';
import AIEngine from './pages/AIEngine';
import SettingsPage from './pages/Settings';
import NewReport from './pages/NewReport';
import News from './pages/News';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t, i18n } = useTranslation();

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: t('dashboard') },
    { path: '/patrol', icon: Navigation, label: t('patrol_routes') },
    { path: '/incidents', icon: AlertTriangle, label: t('incidents') },
    { path: '/officers', icon: Users, label: t('officers') },
    { path: '/analytics', icon: BarChart3, label: t('analytics') },
    { path: '/notifications', icon: Bell, label: t('notifications'), badge: 3 },
  ];

  return (
    <Router>
      <div className="app-layout">
        {/* Mobile Header */}
        <div className="mobile-header">
          <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <img
              src="/assets/logo.png"
              alt="AP Police Logo"
              style={{ height: '40px', width: 'auto', objectFit: 'contain' }}
            />
            <div className="flex flex-col">
              <span style={{ fontWeight: 800, fontSize: '0.8rem', color: 'var(--text-primary)', letterSpacing: '0.08em', lineHeight: 1.1 }}>
                AP POLICE
              </span>
              <span style={{ fontSize: '0.5rem', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
                GOVERNMENT OF AP
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button className="btn-icon">
              <Bell size={18} />
            </button>
          </div>
        </div>

        {/* Global Floating Language Switcher */}
        <div style={{ position: 'fixed', top: '24px', right: '24px', zIndex: 10000 }}>
          <div className="flex items-center gap-1 px-3 py-1 rounded-md border" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-card)', boxShadow: 'var(--shadow-sm)' }}>
            <span>🌐</span>
            <select 
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              value={i18n.resolvedLanguage || 'en'}
              style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 600, cursor: 'pointer' }}
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="te">TE</option>
            </select>
          </div>
        </div>

        {/* Sidebar Overlay */}
        <div
          className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />

        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-brand" style={{ padding: '20px 16px', gap: '10px', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', justifyContent: 'flex-start' }}>
            <img
              src="/assets/logo.png"
              alt="AP Police Logo"
              style={{ height: '45px', width: 'auto', objectFit: 'contain' }}
            />
            <div>
              <h1 style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 800, letterSpacing: '0.15em', margin: 0, lineHeight: 1.2 }}>
                AP POLICE
              </h1>
              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block', fontWeight: 600 }}>
                GOVERNMENT OF AP
              </span>
            </div>
          </div>

          <nav className="sidebar-nav">
            <div className="sidebar-section-title">{t('main_menu')}</div>
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="nav-icon" size={20} />
                {item.label}
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </NavLink>
            ))}
            
            <NavLink
              to="/new-report"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
              style={{ background: 'rgba(249, 115, 22, 0.05)', border: '1px dashed rgba(249, 115, 22, 0.2)' }}
            >
              <PlusCircle className="nav-icon" size={20} style={{ color: 'var(--accent-orange)' }} />
              <span style={{ color: 'var(--accent-orange)', fontWeight: 800 }}>{t('new_report')}</span>
            </NavLink>

            <NavLink
              to="/news"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
              style={{ fontWeight: 800, marginTop: '4px', background: 'transparent' }}
            >
              <div className="nav-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🚨</div>
              <span style={{ color: 'var(--text-primary)' }}>{t('news')}</span>
            </NavLink>

            <div className="sidebar-section-title" style={{ marginTop: 16 }}>{t('system')}</div>
            <NavLink
              to="/ai-engine"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
              style={{ fontWeight: 700 }}
            >
              <Zap className="nav-icon" size={20} style={{ color: 'var(--text-primary)' }} />
              {t('ai_engine')}
              <span className="nav-badge" style={{ background: '#000', color: '#fff', fontSize: '0.65rem', border: 'none' }}>{t('live')}</span>
            </NavLink>
            
            <NavLink
              to="/settings"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Settings className="nav-icon" size={20} />
              {t('settings')}
            </NavLink>

            <VoiceAssistant />
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-user" style={{ flexWrap: 'wrap' }}>
              <div className="sidebar-user-avatar">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
              </div>
              <div className="sidebar-user-info" style={{ flex: 1 }}>
                <h4 style={{ fontWeight: 700 }}>Commissioner Lalu</h4>
                <span>Control Room</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patrol" element={<Patrol />} />
            <Route path="/incidents" element={<Incidents />} />
            <Route path="/officers" element={<Officers />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/ai-engine" element={<AIEngine />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/new-report" element={<NewReport />} />
            <Route path="/news" element={<News />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
