import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Users, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import useRoomsLive from '../hooks/useRoomsLive';
import { SERVICES_DATA } from '../data/servicesData';
import RoomCard from '../components/rooms/RoomCard';
import ReviewsFeed from '../components/reviews/ReviewsFeed';
import { SkeletonRoomGrid } from '../components/common/Loader';

const getInitialDates = () => {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  const end = new Date(start);
  end.setDate(end.getDate() + 3);
  return {
    checkIn: start.toISOString().slice(0, 10),
    checkOut: end.toISOString().slice(0, 10),
  };
};

const HomePage = () => {
  const { t, isArabic } = useLanguage();
  const navigate = useNavigate();

  const defaults = useMemo(getInitialDates, []);
  const [checkIn, setCheckIn] = useState(defaults.checkIn);
  const [checkOut, setCheckOut] = useState(defaults.checkOut);
  const [guests, setGuests] = useState(2);

  const { rooms: featuredRooms, loading: loadingFeatured } = useRoomsLive({
    featured: 'true',
    limit: 6,
    page: 1,
  });

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const qs = new URLSearchParams({
      checkIn,
      checkOut,
      capacity: String(guests),
    }).toString();
    navigate(`/rooms?${qs}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-card">
            <img
              src="/images/hero-resort.jpg"
              alt={t('brandFull')}
              className="hero-bg-img"
            />
            <div className="hero-overlay" />

            <div className="hero-content">
              <div className="hero-eyebrow">
                <Sparkles size={14} />
                <span>{t('heroEyebrow')}</span>
              </div>

              <h1 className="hero-title serif-heading">{t('heroTitle')}</h1>
              <p className="hero-subtitle">{t('heroSubtitle')}</p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/rooms" className="btn btn-gold">
                  <span>{t('viewAllSuites')}</span>
                  {isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
                </Link>
                <Link
                  to="/services"
                  className="btn"
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    color: '#ffffff',
                    border: '1px solid rgba(255,255,255,0.28)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  {t('navAmenities')}
                </Link>
              </div>
            </div>
          </div>

          <div className="hero-search-wrapper">
            <form className="hero-search-bar" onSubmit={handleHeroSearch}>
              <div className="search-field">
                <label>
                  <Calendar size={14} color="var(--gold)" /> {t('checkIn')}
                </label>
                <input
                  type="date"
                  value={checkIn}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setCheckIn(e.target.value)}
                  required
                />
              </div>

              <div className="search-field">
                <label>
                  <Calendar size={14} color="var(--gold)" /> {t('checkOut')}
                </label>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                />
              </div>

              <div className="search-field">
                <label>
                  <Users size={14} color="var(--gold)" /> {t('guests')}
                </label>
                <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? t('guestSingle') : t('guestsPlural')}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-gold" style={{ height: '46px', paddingInline: '1.75rem' }}>
                {t('bookNow')}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Featured Suites Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">{t('featuredEyebrow')}</div>
              <h2 className="section-title serif-heading">{t('featuredTitle')}</h2>
              <p className="section-desc">{t('featuredDesc')}</p>
            </div>

            <Link to="/rooms" className="btn btn-outline">
              <span>{t('viewAllSuites')}</span>
              {isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </Link>
          </div>

          {loadingFeatured ? (
            <SkeletonRoomGrid count={3} />
          ) : (
            <div className="rooms-grid">
              {featuredRooms.slice(0, 3).map((room) => (
                <RoomCard key={room._id} room={room} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Curated Amenities Preview — Clicking "View Details" opens that exact Restaurant/Spa/Pool/Ballroom page */}
      <section className="section" style={{ background: 'var(--bg-surface-soft)' }}>
        <div className="container">
          <div className="section-header centered">
            <div className="section-eyebrow">{t('whyEyebrow')}</div>
            <h2 className="section-title serif-heading">{t('whyTitle')}</h2>
            <p className="section-desc">{t('servicesDesc')}</p>
          </div>

          <div className="services-grid">
            {SERVICES_DATA.map((item) => {
              const title = isArabic ? item.titleAr : item.titleEn;
              const desc = isArabic ? item.descAr : item.descEn;
              return (
                <div key={item.slug} className="card card-hover" style={{ overflow: 'hidden' }}>
                  <Link to={`/services/${item.slug}`} style={{ display: 'block' }}>
                    <div className="card-image-frame">
                      <div className="card-image-box">
                        <img src={item.images[0]} alt={title} loading="lazy" />
                        <div className="price-overlay">${item.startingPrice.toLocaleString()}+</div>
                      </div>
                    </div>
                  </Link>
                  <div style={{ padding: '1.2rem 1.35rem 1.35rem' }}>
                    <h3 className="serif-heading" style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                      {title}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                      {desc}
                    </p>
                    <Link to={`/services/${item.slug}`} className="btn btn-outline btn-sm">
                      <span>{t('viewDetails')}</span>
                      {isArabic ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Guest Reviews Feed Section */}
      <ReviewsFeed roomsList={featuredRooms} />
    </div>
  );
};

export default HomePage;
