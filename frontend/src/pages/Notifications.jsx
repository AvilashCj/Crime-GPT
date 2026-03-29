import React, { useState, useEffect } from 'react';
import { Bell, Check, CheckCircle2, MessageSquare, AlertCircle, Info, Shield, Search } from 'lucide-react';
import { api, timeAgo } from '../utils/api';
import { useTranslation } from 'react-i18next';

export default function Notifications() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    setLoading(true);
    try {
      const res = await api.getNotifications();
      setNotifications(res.notifications || []);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
    setLoading(false);
  }

  async function handleMarkRead(id) {
    try {
      await api.markNotificationRead(id);
      loadNotifications();
    } catch (err) {
      console.error('Mark read failed', err);
    }
  }

  async function handleMarkAllRead() {
    try {
      await api.markAllRead();
      loadNotifications();
    } catch (err) {
      console.error('Mark all read failed', err);
    }
  }

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'emergency') return n.type === 'emergency';
    return true;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>{t('notification_center')}</h2>
            <p>{t('notification_subtitle')}</p>
          </div>
          <div className="flex gap-3">
            <button className="btn btn-ghost" onClick={handleMarkAllRead}>
              <CheckCircle2 size={16} />
              {t('mark_all_read')}
            </button>
          </div>
        </div>
      </div>

      <div className="card mb-4" style={{ padding: '12px 24px' }}>
        <div className="flex gap-4">
          <button
            className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter('all')}
          >{t('all_alerts')}</button>
          <button
            className={`btn btn-sm ${filter === 'unread' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter('unread')}
          >{t('unread')} ({notifications.filter(n => !n.read).length})</button>
          <button
            className={`btn btn-sm ${filter === 'emergency' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter('emergency')}
          >{t('emergency_only')}</button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {loading ? (
          <div className="loading-spinner" />
        ) : filteredNotifications.map(n => (
          <div 
            key={n.id} 
            className={`alert-item ${n.read ? '' : 'unread'} ${n.priority === 'critical' ? 'critical' : ''}`}
            style={{ padding: 20, cursor: 'default' }}
          >
            <div 
              className={`stat-icon ${n.type === 'emergency' ? 'red' : n.type === 'alert' ? 'orange' : 'cyan'}`}
              style={{ width: 44, height: 44 }}
            >
              {n.type === 'emergency' ? <AlertCircle size={22} /> : n.type === 'alert' ? <MessageSquare size={22} /> : <Info size={22} />}
            </div>
            <div className="flex-1" style={{ marginLeft: 16 }}>
              <div className="flex justify-between items-start">
                <div>
                  <h4 style={{ fontSize: '1.05rem', margin: 0, fontWeight: 700 }}>{n.title}</h4>
                  <div className="alert-time">{timeAgo(n.timestamp)} • {t('priority')}: {n.priority?.toUpperCase()}</div>
                </div>
                {!n.read && (
                  <button className="btn-icon" onClick={() => handleMarkRead(n.id)}>
                    <Check size={16} />
                  </button>
                )}
              </div>
              <p className="mt-2 text-secondary" style={{ fontSize: '0.92rem', lineHeight: 1.5 }}>{n.message}</p>
            </div>
          </div>
        ))}

        {filteredNotifications.length === 0 && !loading && (
          <div className="card" style={{ padding: 64, textAlign: 'center' }}>
            <Bell size={48} className="text-muted mb-4 mx-auto" style={{ filter: 'grayscale(1)' }} />
            <h3 className="text-secondary">{t('no_notifications')}</h3>
            <p className="text-muted">{t('caught_up')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
