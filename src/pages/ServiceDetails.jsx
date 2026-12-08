import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  Star,
  CheckCircle2,
  Calendar,
  Users,
  Sparkles,
} from 'lucide-react';
import { SERVICES_DATA, getServiceBySlug } from '../data/servicesData';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';

const ServiceDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { t, isArabic } = useLanguage();
  const { showToast } = useToast();

  const service = getServiceBySlug(slug);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedPkgId, setSelectedPkgId] = useState('');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [time, setTime] = useState('18:30');
  const [guests, setGuests] = useState(2);

  useEffect(() => {
    setActiveImage(0);
    if (service?.packages?.[0]) {
      setSelectedPkgId(service.packages[0].id);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug, service]);

  if (!service) {
    return (
      <div className="container section" style={{ textAlign: 'center' }}>
        <div className="card" style={{ padding: '3rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>
            {isArabic ? 'التجربة غير موجودة' : 'Experience not found'}
          </h2>
          <Link to="/services" className="btn btn-gold">
            {t('backToServices')}
          </Link>
        </div>
      </div>
    );
  }

  const title = isArabic ? service.titleAr : service.titleEn;
  const category = isArabic ? service.categoryAr : service.categoryEn;
  const longDesc = isArabic ? service.longDescAr : service.longDescEn;
  const hours = isArabic ? service.hoursAr : service.hoursEn;
  const locationText = isArabic ? service.locationAr : service.locationEn;
  const highlights = isArabic ? service.highlightsAr : service.highlightsEn;

  const activePkg = service.packages.find((p) => p.id === selectedPkgId) || service.packages[0];
  const isFlatPackage = service.slug === 'events' || activePkg.id.includes('cabana') || activePkg.id.includes('couples') || activePkg.id.includes('private');
  const estimatedTotal = isFlatPackage ? activePkg.price : activePkg.price * guests;

  const related = SERVICES_DATA.filter((item) => item.slug !== service.slug);

  const handleReserve = (e) => {
    e.preventDefault();
    showToast(t('experienceReservedSuccess'), 'success', 5000);
  };

  return (
    <div className="container section">
      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={() => navigate('/services')}
        style={{ marginBottom: '1.5rem' }}
      >
        {isArabic ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
        <span>{t('backToServices')}</span>
      </button>

      <div className="details-grid">
        {/* Left: Product-style Photo Gallery inside Cards + Full Description & Packages */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <div className="card" style={{ padding: '0.85rem' }}>
              <div className="card-image-box" style={{ aspectRatio: '16 / 10' }}>
                <img src={service.images[activeImage] || service.images[0]} alt={title} />
                <div className="price-overlay">
                  ${service.startingPrice.toLocaleString()}+
                </div>
              </div>
            </div>

            {service.images.length > 1 && (
              <div className="gallery-thumbs">
                {service.images.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`gallery-thumb-card ${idx === activeImage ? 'active' : ''}`}
                  >
                    <img src={src} alt={`${title} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: '1.65rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--gold)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Sparkles size={15} /> {category}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700 }}>
                <Star size={16} className="star-filled" /> {service.rating.toFixed(1)}
                <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.85rem' }}>
                  ({service.reviewsCount})
                </span>
              </span>
            </div>

            <h1 className="section-title serif-heading">{title}</h1>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', margin: '0.75rem 0 1.25rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Clock size={15} color="var(--gold)" /> {hours}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={15} color="var(--gold)" /> {locationText}
              </span>
            </div>

            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
              {longDesc}
            </p>

            <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.85rem' }}>
              {t('serviceHighlightsTitle')}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.65rem', marginBottom: '1.75rem' }}>
              {highlights.map((h, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <CheckCircle2 size={16} color="var(--gold)" style={{ flexShrink: 0 }} />
                  <span>{h}</span>
                </div>
              ))}
            </div>

            <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.85rem' }}>
              {t('servicePackagesTitle')}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {service.packages.map((pkg) => {
                const isSelected = pkg.id === activePkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    style={{
                      width: '100%',
                      textAlign: 'start',
                      padding: '1rem 1.15rem',
                      borderRadius: '14px',
                      border: `2px solid ${isSelected ? 'var(--gold)' : 'var(--border-color)'}`,
                      background: isSelected ? 'var(--gold-soft)' : 'var(--bg-surface-soft)',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                        {isArabic ? pkg.nameAr : pkg.nameEn}
                      </div>
                      <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                        {isArabic ? pkg.detailAr : pkg.detailEn}
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--gold)', whiteSpace: 'nowrap' }}>
                      ${pkg.price.toLocaleString()}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Sticky Product-Style Reservation Box */}
        <div className="card" style={{ padding: '1.6rem', position: 'sticky', top: '96px' }}>
          <h2 className="serif-heading" style={{ fontSize: '1.45rem', fontWeight: 700, marginBottom: '0.35rem' }}>
            {t('reserveExperience')}
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            {isArabic ? activePkg.nameAr : activePkg.nameEn}
          </p>

          <form onSubmit={handleReserve} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label>{t('selectPackage')}</label>
              <select value={activePkg.id} onChange={(e) => setSelectedPkgId(e.target.value)}>
                {service.packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {isArabic ? pkg.nameAr : pkg.nameEn} — ${pkg.price.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Calendar size={14} color="var(--gold)" /> {t('preferredDate')}
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Clock size={14} color="var(--gold)" /> {t('preferredTime')}
                </label>
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
              </div>
            </div>

            <div className="form-group">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Users size={14} color="var(--gold)" /> {t('guests')}
              </label>
              <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                {[1, 2, 3, 4, 6, 8, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? t('guestSingle') : t('guestsPlural')}
                  </option>
                ))}
              </select>
            </div>

            <div
              style={{
                padding: '1rem',
                borderRadius: '14px',
                background: 'var(--bg-surface-soft)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontWeight: 700 }}>{t('totalPrice')}</span>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--gold)' }}>
                ${estimatedTotal.toLocaleString()}
              </span>
            </div>

            <button type="submit" className="btn btn-gold" style={{ width: '100%', padding: '0.9rem' }}>
              {t('reserveExperience')}
            </button>
          </form>
        </div>
      </div>

      {/* Related Experiences */}
      <div style={{ marginTop: '3.5rem' }}>
        <h2 className="section-title serif-heading" style={{ marginBottom: '1.25rem' }}>
          {t('relatedExperiences')}
        </h2>
        <div className="rooms-grid">
          {related.map((item) => (
            <article key={item.slug} className="card card-hover" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div className="card-image-frame">
                <div className="card-image-box">
                  <img src={item.images[0]} alt={isArabic ? item.titleAr : item.titleEn} loading="lazy" />
                  <div className="price-overlay">${item.startingPrice.toLocaleString()}+</div>
                </div>
              </div>
              <div style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1 }}>
                <h3 className="serif-heading" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                  {isArabic ? item.titleAr : item.titleEn}
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {isArabic ? item.descAr : item.descEn}
                </p>
                <div style={{ marginTop: 'auto', paddingTop: '0.6rem' }}>
                  <Link to={`/services/${item.slug}`} className="btn btn-outline btn-sm">
                    <span>{t('viewDetails')}</span>
                    {isArabic ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;
