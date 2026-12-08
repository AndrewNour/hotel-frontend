import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../hooks/useSocket';
import { useToast } from '../components/common/Toast';
import AdminSidebar from '../components/admin/AdminSidebar';
import Stats from '../components/admin/Stats';
import LiveBookingsTable from '../components/admin/LiveBookingsTable';
import UpcomingBookings from '../components/admin/UpcomingBookings';
import BookingReports from '../components/admin/BookingReports';
import FinancialSystem from '../components/admin/FinancialSystem';
import AdminRoomsManager from '../components/admin/AdminRoomsManager';
import AdminReviewsGuests from '../components/admin/AdminReviewsGuests';

const VALID_TABS = ['overview', 'upcoming', 'reports', 'finance', 'rooms', 'guests'];

const AdminPanel = () => {
  const { t, isArabic } = useLanguage();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const activeTab = VALID_TABS.includes(tabParam) ? tabParam : 'overview';

  const [bookingSummary, setBookingSummary] = useState(null);
  const [financeKpis, setFinanceKpis] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadDashboardOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const [repRes, finRes, notifRes] = await Promise.all([
        api.get('/bookings/reports'),
        api.get('/finance/summary'),
        api.get('/finance/notifications'),
      ]);
      setBookingSummary(repRes.data?.data?.summary || null);
      setFinanceKpis(finRes.data?.data?.kpis || null);
      setNotifications(notifRes.data?.data || []);
      setUnreadCount(notifRes.data?.unreadCount || 0);
    } catch (err) {
      console.error('Overview load failed:', err);
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardOverview();
  }, [loadDashboardOverview, refreshKey]);

  // Real-time new booking alert in Admin Panel (No Refresh!)
  useSocket(
    'booking:created',
    useCallback(
      ({ booking, notification }) => {
        showToast(
          isArabic
            ? `حجز جديد فوري: ${booking?.bookingCode} — ${booking?.guestName}`
            : `Live New Booking: ${booking?.bookingCode} — ${booking?.guestName}`,
          'success',
          6000
        );
        if (notification) {
          setNotifications((prev) => [notification, ...prev]);
          setUnreadCount((c) => c + 1);
        }
        setRefreshKey((k) => k + 1);
      },
      [isArabic, showToast]
    )
  );

  const handleSelectTab = (tab) => {
    setSearchParams({ tab });
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/finance/notifications/read-all');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  return (
    <div className="admin-layout">
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        unreadNotifications={unreadCount}
        upcomingCount={bookingSummary?.upcomingCount || 0}
      />

      <main className="admin-main">
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="section-header" style={{ marginBottom: 0 }}>
              <div>
                <h1 className="serif-heading" style={{ fontSize: '2rem', fontWeight: 700 }}>
                  {t('adminDashboardTitle')}
                </h1>
              </div>

              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-gold btn-sm" onClick={() => handleSelectTab('upcoming')}>
                  {t('navAdminUpcoming')}
                </button>
                <button type="button" className="btn btn-navy btn-sm" onClick={() => handleSelectTab('finance')}>
                  {t('navAdminFinance')}
                </button>
              </div>
            </div>

            <Stats bookingSummary={bookingSummary} financeKpis={financeKpis} loading={loadingOverview} />

            {/* Live Admin Notifications Bar */}
            {notifications.length > 0 && (
              <div className="card" style={{ padding: '1.15rem 1.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Bell size={17} color="var(--gold)" /> {t('notificationsTitle')}
                  </h3>
                  {unreadCount > 0 && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={handleMarkAllRead}>
                      <CheckCheck size={14} /> {t('markAllRead')}
                    </button>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.65rem' }}>
                  {notifications.slice(0, 4).map((n) => (
                    <div
                      key={n._id}
                      style={{
                        padding: '0.75rem 0.9rem',
                        borderRadius: '12px',
                        background: n.isRead ? 'var(--bg-surface-soft)' : 'var(--gold-soft)',
                        border: `1px solid ${n.isRead ? 'var(--border-subtle)' : 'var(--gold-border)'}`,
                        fontSize: '0.84rem',
                      }}
                    >
                      <div style={{ fontWeight: 700 }}>{isArabic ? n.titleAr || n.title : n.title}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                        {isArabic ? n.messageAr || n.message : n.message}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.85rem' }}>
                {t('allBookingsTable')}
              </h3>
              <LiveBookingsTable
                refreshKey={refreshKey}
                onStatusUpdated={() => setRefreshKey((k) => k + 1)}
              />
            </div>
          </div>
        )}

        {activeTab === 'upcoming' && (
          <UpcomingBookings
            refreshKey={refreshKey}
            onStatusUpdated={() => setRefreshKey((k) => k + 1)}
          />
        )}

        {activeTab === 'reports' && <BookingReports refreshKey={refreshKey} />}

        {activeTab === 'finance' && (
          <FinancialSystem
            refreshKey={refreshKey}
            onFinanceUpdated={() => setRefreshKey((k) => k + 1)}
          />
        )}

        {activeTab === 'rooms' && <AdminRoomsManager />}

        {activeTab === 'guests' && <AdminReviewsGuests />}
      </main>
    </div>
  );
};

export default AdminPanel;
