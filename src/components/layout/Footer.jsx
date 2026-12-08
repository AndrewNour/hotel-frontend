import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

const Footer = () => {
  const { t } = useLanguage();
  const { isAdmin } = useAuth();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ marginBottom: '1rem' }}>
              <div className="brand-emblem">A</div>
              <span className="brand-name">{t('brandName')}</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'rgba(248,250,252,0.72)', lineHeight: 1.7 }}>
              {t('footerDesc')}
            </p>
          </div>

          <div>
            <h4 className="footer-title">{t('footerQuickLinks')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
              <Link to="/">{t('navHome')}</Link>
              <Link to="/rooms">{t('navSuites')}</Link>
              <Link to="/services">{t('navAmenities')}</Link>
              {isAdmin ? (
                <Link to="/admin">{t('adminPortalBadge')}</Link>
              ) : (
                <Link to="/my-bookings">{t('navMyBookings')}</Link>
              )}
            </div>
          </div>

          <div>
            <h4 className="footer-title">{t('navAmenities')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem', color: 'rgba(248,250,252,0.75)' }}>
              <span>{t('serviceSpaTitle')}</span>
              <span>{t('serviceDiningTitle')}</span>
              <span>{t('servicePoolTitle')}</span>
              <span>{t('serviceEventsTitle')}</span>
            </div>
          </div>

          <div>
            <h4 className="footer-title">{t('footerContact')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.88rem', color: 'rgba(248,250,252,0.78)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={15} color="var(--gold)" /> Mediterranean Golden Coast, Boulevard 18
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={15} color="var(--gold)" /> +1 (800) 555-0199
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={15} color="var(--gold)" /> reservations@aureliaresort.com
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={15} color="var(--gold)" /> 24/7 Reception & Concierge
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t('footerRights')}</span>
          <span>React + Node.js + MongoDB + Socket.io</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
