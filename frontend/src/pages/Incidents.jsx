import React, { useState, useEffect } from 'react';
import { AlertTriangle, MapPin, Send, Plus, Filter, RefreshCcw, Search, Eye, Clock } from 'lucide-react';
import { api, timeAgo, severityBadge, BACKEND_URL } from '../utils/api';
import { useTranslation } from 'react-i18next';

export default function Incidents() {
  const { t } = useTranslation();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [formData, setFormData] = useState({
    type: 'Theft',
    severity: '3',
    lat: '12.9716',
    lng: '77.5946',
    description: '',
    reportedBy: 'off-001',
    image: null
  });

  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    loadIncidents();
  }, [filterType]);

  async function loadIncidents() {
    setLoading(true);
    try {
      const filters = filterType !== 'All' ? { type: filterType } : {};
      const res = await api.getIncidents(filters);
      setIncidents(res.incidents || []);
    } catch (err) {
      console.error('Failed to load incidents', err);
    }
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (selectedFile) payload.image = selectedFile;
      
      const res = await api.reportIncident(payload);
      if (res.id) {
        setShowModal(false);
        loadIncidents();
        setFormData({
          type: 'Theft',
          severity: '3',
          lat: '12.9716',
          lng: '77.5946',
          description: '',
          reportedBy: 'off-001',
          image: null
        });
        setSelectedFile(null);
      }
    } catch (err) {
      console.error('Failed to report incident', err);
    }
  }

  const filteredIncidents = incidents.filter(i => {
    const matchesSearch = i.description?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          i.type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'All' || i.type === filterType;
    let matchesSeverity = true;
    if (filterSeverity === 'Critical (5)') matchesSeverity = i.severity >= 5;
    else if (filterSeverity === 'High (4)') matchesSeverity = i.severity === 4;
    else if (filterSeverity === 'Medium (3)') matchesSeverity = i.severity === 3;
    else if (filterSeverity === 'Low (1-2)') matchesSeverity = i.severity < 3;
    
    return matchesSearch && matchesType && matchesSeverity;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>{t('incident_management')}</h2>
            <p>{t('incident_subtitle')}</p>
          </div>
          <div className="flex gap-3">
            <button className="btn btn-ghost" onClick={loadIncidents}>
              <RefreshCcw size={16} />
              {t('refresh')}
            </button>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} />
              {t('report_incident')}
            </button>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="grid-3" style={{ gap: 16 }}>
          <div className="form-group mb-0">
            <label className="form-label">{t('search_incidents')}</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-input"
                placeholder={t('search_incidents')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: 40 }}
              />
              <Search size={18} style={{ position: 'absolute', left: 14, top: 12, color: 'var(--text-muted)' }} />
            </div>
          </div>
          <div className="form-group mb-0">
            <label className="form-label">Crime Type</label>
            <select className="form-select" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option>All</option>
              <option>Theft</option>
              <option>Assault</option>
              <option>Burglary</option>
              <option>Robbery</option>
              <option>Drug_Offense</option>
              <option>Vandalism</option>
            </select>
          </div>
          <div className="form-group mb-0">
            <label className="form-label">Severity Level</label>
            <select 
              className="form-select" 
              value={filterSeverity} 
              onChange={(e) => setFilterSeverity(e.target.value)}
            >
              <option>All Levels</option>
              <option>Critical (5)</option>
              <option>High (4)</option>
              <option>Medium (3)</option>
              <option>Low (1-2)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-spinner" />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Incident Type</th>
                  <th>Description</th>
                  <th>Location</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Reported</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredIncidents.map(inc => (
                  <tr key={inc.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className={`alert-dot ${inc.severity >= 5 ? 'emergency' : inc.severity >= 4 ? 'alert' : 'info'}`} />
                        <span style={{ fontWeight: 600 }}>{inc.type}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-col gap-1">
                        <p style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{inc.description}</p>
                        {inc.image && (
                          <div style={{ width: 40, height: 40, borderRadius: 4, overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                            <img src={`${BACKEND_URL}/uploads/${inc.image}`} alt="Proof" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        )}
                      </div>
                    </td>
                    <td><div className="flex items-center gap-1"><MapPin size={12} /> {inc.lat?.toFixed?.(4) || '0.0000'}, {inc.lng?.toFixed?.(4) || '0.0000'}</div></td>
                    <td><span className={`badge ${severityBadge(inc.severity)}`}>{inc.severity}/5</span></td>
                    <td><span className={`badge badge-${inc.status}`}>{inc.status}</span></td>
                    <td><div className="flex items-center gap-1 text-xs"><Clock size={12} /> {timeAgo(inc.timestamp)}</div></td>
                    <td>
                      <button className="btn-icon"><Eye size={14} /></button>
                    </td>
                  </tr>
                ))}
                {filteredIncidents.length === 0 && (
                  <tr>
                    <td colSpan="7">
                      <div className="empty-state">
                        <AlertTriangle size={32} />
                        <p>No incidents found matching your search</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Report Incident Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Report New Incident</h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}><Plus size={18} style={{ transform: 'rotate(45deg)' }} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Crime Type</label>
                    <select 
                      className="form-select" 
                      value={formData.type} 
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                      <option>Theft</option>
                      <option>Assault</option>
                      <option>Burglary</option>
                      <option>Robbery</option>
                      <option>Drug_Offense</option>
                      <option>Vandalism</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Severity Level (1-5)</label>
                    <input 
                      type="number" min="1" max="5" 
                      className="form-input" 
                      value={formData.severity}
                      onChange={(e) => setFormData({...formData, severity: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Latitude</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={formData.lat}
                      onChange={(e) => setFormData({...formData, lat: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Longitude</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={formData.lng}
                      onChange={(e) => setFormData({...formData, lng: e.target.value})}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea 
                    className="form-textarea" 
                    placeholder="Provide details about the incident..."
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    required
                  ></textarea>
                </div>
                  <div className="form-group">
                    <label className="form-label">Reported By (Officer ID)</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={formData.reportedBy}
                      onChange={(e) => setFormData({...formData, reportedBy: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Evidence Photo</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="file" 
                        accept="image/*" 
                        capture="environment"
                        className="form-input" 
                        onChange={(e) => setSelectedFile(e.target.files[0])}
                      />
                    </div>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>Capture or upload incident evidence photo</p>
                  </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  <Send size={16} />
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
