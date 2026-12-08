import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Globe,
  Menu,
  LogOut,
  User as UserIcon,
  Settings,
  LayoutDashboard,
  CalendarClock,
  BarChart3,
  Wallet,
  BedDouble,
  ExternalLink,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import MobileDrawer from './MobileDrawer';

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const { user, isAdmin, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const guestNavItems = [
    { to: '/', label: t('navHome'), end: true },
    { to: '/rooms', label: t('navSuites') },
    { to: '/services', label: t('navAmenities') },
    ...(user ? [{ to: '/my-bookings', label: t('navMyBookings') }] : []),
  ];

  const adminNavItems = [
    { to: '/admin?tab=overview', label: t('navAdminOverview'), icon: LayoutDashboard },
    { to: '/admin?tab=upcoming', label: t('navAdminUpcoming'), icon: CalendarClock },
    { to: '/admin?tab=reports', label: t('navAdminReports'), icon: BarChart3 },
    { to: '/admin?tab=finance', label: t('navAdminFinance'), icon: Wallet },
    { to: '/admin?tab=rooms', label: t('navAdminRooms'), icon: BedDouble },
  ];

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="nav-utility-btn mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            {/* Clean Brand Logo — NO subtitle underneath hotel name */}
            <Link to={isAdmin ? '/admin' : '/'} className="brand-logo" style={{ flexShrink: 0 }}>
              <div className="brand-emblem">A</div>
              <span className="brand-name" style={{ whiteSpace: 'nowrap' }}>
                {t('brandName')}
              </span>
            </Link>

            {isAdmin && <span className="admin-nav-badge">{t('adminPortalBadge')}</span>}
          </div>

          <nav className="nav-links" aria-label="Main navigation">
            {isAdmin
              ? adminNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link key={item.to} to={item.to} className="nav-link">
                      <Icon size={15} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })
              : guestNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    {item.label}
                  </NavLink>
                ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="nav-utility-btn"
              onClick={toggleLanguage}
              title="Switch Language"
            >
              <Globe size={15} />
              <span>{language === 'en' ? 'العربية' : 'EN'}</span>
            </button>

            <button
              type="button"
              className="nav-utility-btn"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {user ? (
              <>
                {isAdmin && (
                  <Link to="/" className="nav-utility-btn nav-book-cta" title={t('navPublicSite')}>
                    <ExternalLink size={14} />
                    <span>{t('navPublicSite')}</span>
                  </Link>
                )}

                <button
                  type="button"
                  className="nav-utility-btn"
                  onClick={() => navigate(isAdmin ? '/admin' : '/my-bookings')}
                  style={{ borderColor: 'var(--gold-border)', paddingInline: '0.55rem' }}
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <UserIcon size={15} color="var(--gold)" />
                  )}
                  <span style={{ maxWidth: '92px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user.username || user.name.split(' ')[0]}
                  </span>
                </button>

                {/* Account Settings Button */}
                <Link
                  to="/account-settings"
                  className="nav-utility-btn"
                  title={t('navAccountSettings')}
                  aria-label={t('navAccountSettings')}
                >
                  <Settings size={15} />
                </Link>

                <button
                  type="button"
                  className="nav-utility-btn"
                  onClick={handleLogout}
                  title={t('navLogout')}
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : (
              <>
                <Link to="/auth" className="nav-utility-btn">
                  {t('navLogin')}
                </Link>
                <Link to="/rooms" className="btn btn-gold btn-sm nav-book-cta">
                  {t('navBookStay')}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <MobileDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        guestNavItems={guestNavItems}
        adminNavItems={adminNavItems}
        onLogout={handleLogout}
      />
    </>
  );
};

export default Navbar;
