import React from 'react';
import {
  LayoutDashboard,
  CalendarClock,
  BarChart3,
  Wallet,
  BedDouble,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const AdminSidebar = ({ activeTab, onSelectTab, unreadNotifications = 0, upcomingCount = 0 }) => {
  const { t } = useLanguage();

  const items = [
    { id: 'overview', label: t('navAdminOverview'), icon: LayoutDashboard, badge: unreadNotifications > 0 ? unreadNotifications : null },
    { id: 'upcoming', label: t('navAdminUpcoming'), icon: CalendarClock, badge: upcomingCount > 0 ? upcomingCount : null },
    { id: 'reports', label: t('navAdminReports'), icon: BarChart3 },
    { id: 'finance', label: t('navAdminFinance'), icon: Wallet },
    { id: 'rooms', label: t('navAdminRooms'), icon: BedDouble },
    { id: 'guests', label: t('navAdminGuests'), icon: Users },
  ];

  return (
    <aside className="admin-sidebar">
      <div style={{ padding: '0.25rem 0.65rem 0.9rem', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '0.4rem' }}>
        <div style={{ fontSize: '0.7rem', letterSpacing: '0.16em', color: 'var(--gold)', fontWeight: 700 }}>
          {t('adminPortalBadge')}
        </div>
        <div style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '0.2rem' }}>
          {t('brandName')}
        </div>
      </div>

      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`admin-sidebar-btn ${isActive ? 'active' : ''}`}
            onClick={() => onSelectTab(item.id)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
              <Icon size={18} />
              <span>{item.label}</span>
            </span>
            {item.badge !== null && item.badge !== undefined && (
              <span
                style={{
                  minWidth: '22px',
                  height: '22px',
                  padding: '0 6px',
                  borderRadius: '999px',
                  background: isActive ? 'var(--gold)' : 'rgba(200, 162, 83, 0.25)',
                  color: isActive ? '#0d1b2a' : 'var(--gold)',
                  fontSize: '0.73rem',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </aside>
  );
};

export default AdminSidebar;
