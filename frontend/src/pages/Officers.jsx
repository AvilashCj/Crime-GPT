import React, { useState, useEffect } from 'react';
import { Users, Plus, Shield, MapPin, Phone, Edit2, Trash2, Search, Filter } from 'lucide-react';
import { api } from '../utils/api';
import { useTranslation } from 'react-i18next';

export default function Officers() {
  const { t } = useTranslation();
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingOfficer, setEditingOfficer] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    badge: '',
    rank: 'Constable',
    zone: 'Central',
    status: 'available',
    phone: '',
    lat: 12.9716,
    lng: 77.5946
  });

  useEffect(() => {
    loadOfficers();
  }, []);

  async function loadOfficers() {
    setLoading(true);
    try {
      const res = await api.getOfficers();
      setOfficers(res.officers || []);
    } catch (err) {
      console.error('Failed to load officers', err);
    }
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingOfficer) {
        await api.updateOfficer(editingOfficer.id, formData);
      } else {
        await api.addOfficer(formData);
      }
      setShowModal(false);
      setEditingOfficer(null);
      setFormData({
        name: '', badge: '', rank: 'Constable', zone: 'Central', status: 'available', phone: '', lat: 12.9716, lng: 77.5946
      });
      loadOfficers();
    } catch (err) {
      console.error('Failed to save officer', err);
    }
  }

  async function handleDelete(id) {
    if (window.confirm(t('confirm_delete'))) {
      try {
        await api.deleteOfficer(id);
        loadOfficers();
      } catch (err) {
        console.error('Delete failed', err);
      }
    }
  }

  const filteredOfficers = officers.filter(o =>
    o.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.badge?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.zone?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>{t('officer_management')}</h2>
            <p>{t('officer_subtitle')}</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setEditingOfficer(null); setShowModal(true); }}>
            <Plus size={16} />
            {t('add_officer')}
          </button>
        </div>
      </div>

      <div className="card mb-4">
        <div className="flex gap-4 items-center">
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              type="text"
              className="form-input"
              placeholder={t('search_officers')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: 40 }}
            />
            <Search size={18} style={{ position: 'absolute', left: 14, top: 12, color: 'var(--text-muted)' }} />
          </div>
          <select className="form-select" style={{ width: 220 }}>
            <option>{t('all_ranks')}</option>
            <option>Inspector</option>
            <option>Sub-Inspector</option>
            <option>ASI</option>
            <option>Constable</option>
          </select>
          <button className="btn btn-ghost"><Filter size={16} /> {t('filters')}</button>
        </div>
      </div>

      <div className="grid-2">
        {loading ? (
          <div className="loading-spinner" />
        ) : filteredOfficers.map(off => (
          <div key={off.id} className="card">
            <div className="flex justify-between items-start">
              <div className="flex gap-4">
                <div className="sidebar-user-avatar" style={{ width: 54, height: 54, fontSize: '1.2rem' }}>
                  {off.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{off.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-muted mb-2">
                    <Shield size={12} /> {off.rank} • {t('badge')} {off.badge}
                  </div>
                  <div className="flex flex-col gap-1 text-xs text-secondary mt-1">
                    <div className="flex items-center gap-2"><MapPin size={12} /> {t('zone')}: {off.zone}</div>
                    <div className="flex items-center gap-2"><Phone size={12} /> {off.phone}</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`badge badge-${off.status.replace('_', '-')}`}>{off.status.replace('_', ' ')}</span>
                <div className="flex gap-1 mt-2">
                  <button className="btn-icon" onClick={() => { setEditingOfficer(off); setFormData(off); setShowModal(true); }}>
                    <Edit2 size={14} />
                  </button>
                  <button className="btn-icon" onClick={() => handleDelete(off.id)} style={{ color: 'var(--accent-red)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredOfficers.length === 0 && !loading && (
          <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
            <Users size={32} />
            <p>{t('no_officers')}</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingOfficer ? t('edit_personnel') : t('onboard_officer')}</h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}><Plus size={18} style={{ transform: 'rotate(45deg)' }} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">{t('full_name')}</label>
                  <input
                    type="text" className="form-input"
                    value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">{t('badge_number')}</label>
                    <input
                      type="text" className="form-input"
                      value={formData.badge} onChange={(e) => setFormData({...formData, badge: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('rank')}</label>
                    <select className="form-select" value={formData.rank} onChange={(e) => setFormData({...formData, rank: e.target.value})}>
                      <option>Inspector</option>
                      <option>Sub-Inspector</option>
                      <option>ASI</option>
                      <option>Constable</option>
                    </select>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">{t('assigned_zone')}</label>
                    <input
                      type="text" className="form-input"
                      value={formData.zone} onChange={(e) => setFormData({...formData, zone: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('phone')}</label>
                    <input
                      type="text" className="form-input"
                      value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('current_status')}</label>
                  <select className="form-select" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                    <option value="available">{t('available')} / On Standby</option>
                    <option value="on_patrol">{t('on_patrol')}</option>
                    <option value="off_duty">{t('off_duty')}</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>{t('cancel')}</button>
                <button type="submit" className="btn btn-primary">
                  {editingOfficer ? t('update') : t('register')} Personnel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
