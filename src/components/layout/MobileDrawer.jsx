import React from 'react';
import { Link } from 'react-router-dom';
import { X, Globe, Sun, Moon, LogOut, ExternalLink, Settings } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

const MobileDrawer = ({ isOpen, onClose, guestNavItems, adminNavItems, onLogout }) => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const { user, isAdmin } = useAuth();

  if (!isOpen) return null;

  return (
    <>
      <div className="mobile-drawer-backdrop" onClick={onClose} />
      <aside className="mobile-drawer" aria-label="Mobile menu">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="brand-logo">
            <div className="brand-emblem">A</div>
            <span className="brand-name">{t('brandName')}</span>
          </div>
          <button type="button" className="nav-utility-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.75rem' }}>
          {isAdmin ? (
            <>
              {adminNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="nav-link"
                    onClick={onClose}
                    style={{ padding: '0.75rem 1rem' }}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <Link to="/" className="nav-link" onClick={onClose} style={{ padding: '0.75rem 1rem' }}>
                <ExternalLink size={17} />
                <span>{t('navPublicSite')}</span>
              </Link>
            </>
          ) : (
            guestNavItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="nav-link"
                onClick={onClose}
                style={{ padding: '0.75rem 1rem' }}
              >
                {item.label}
              </Link>
            ))
          )}

          {user && (
            <Link to="/account-settings" className="nav-link" onClick={onClose} style={{ padding: '0.75rem 1rem' }}>
              <Settings size={17} />
              <span>{t('navAccountSettings')}</span>
            </Link>
          )}
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="nav-utility-btn" style={{ flex: 1 }} onClick={toggleLanguage}>
              <Globe size={15} />
              <span>{language === 'en' ? 'العربية' : 'English'}</span>
            </button>
            <button type="button" className="nav-utility-btn" style={{ flex: 1 }} onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
          </div>

          {user ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              <LogOut size={16} />
              <span>{t('navLogout')}</span>
            </button>
          ) : (
            <Link to="/auth" className="btn btn-gold" onClick={onClose}>
              {t('navLogin')}
            </Link>
          )}
        </div>
      </aside>
    </>
  );
};

export default MobileDrawer;
