import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Utensils, Waves, Crown, Clock, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import { SERVICES_DATA } from '../data/servicesData';
import { useLanguage } from '../context/LanguageContext';

const ICONS = {
  spa: Sparkles,
  dining: Utensils,
  pool: Waves,
  events: Crown,
};

const ServicesPage = () => {
  const { t, isArabic } = useLanguage();

  return (
    <div className="container section">
      <div className="section-header centered" style={{ marginBottom: '2.5rem' }}>
        <div className="section-eyebrow">{t('servicesEyebrow')}</div>
        <h1 className="section-title serif-heading">{t('servicesTitle')}</h1>
        <p className="section-desc">{t('servicesDesc')}</p>
      </div>

      <div className="services-grid">
        {SERVICES_DATA.map((srv) => {
          const Icon = ICONS[srv.slug] || Sparkles;
          const title = isArabic ? srv.titleAr : srv.titleEn;
          const desc = isArabic ? srv.descAr : srv.descEn;
          const hours = isArabic ? srv.hoursAr : srv.hoursEn;
          const highlights = isArabic ? srv.highlightsAr : srv.highlightsEn;

          return (
            <article key={srv.slug} className="card card-hover" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <Link to={`/services/${srv.slug}`} style={{ display: 'block' }}>
                <div className="card-image-frame">
                  <div className="card-image-box">
                    <img src={srv.images[0]} alt={title} loading="lazy" />
                    <div className="price-overlay">${srv.startingPrice.toLocaleString()}+</div>
                  </div>
                </div>
              </Link>

              <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: 'var(--gold-soft)',
                      color: 'var(--gold)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Clock size={14} color="var(--gold)" /> {hours}
                  </span>
                </div>

                <h2 className="serif-heading" style={{ fontSize: '1.45rem', fontWeight: 700 }}>
                  {title}
                </h2>

                <p style={{ fontSize: '0.93rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {desc}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.25rem' }}>
                  {highlights.slice(0, 3).map((h, i) => (
                    <span key={i} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <CheckCircle2 size={15} color="var(--gold)" /> {h}
                    </span>
                  ))}
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '0.85rem', display: 'flex', gap: '0.6rem' }}>
                  <Link to={`/services/${srv.slug}`} className="btn btn-gold btn-sm">
                    <span>{t('viewDetails')}</span>
                    {isArabic ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default ServicesPage;
