import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Maximize2, Star, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import LiveBadge from '../common/LiveBadge';

const RoomCard = ({ room }) => {
  const { t, isArabic } = useLanguage();
  const title = isArabic ? room.titleAr || room.title : room.title;
  const description = isArabic ? room.descriptionAr || room.description : room.description;
  const viewText = isArabic ? room.viewAr || room.view : room.view;
  const amenities = isArabic && room.amenitiesAr?.length ? room.amenitiesAr : room.amenities || [];
  const mainImage = room.images?.[0] || '/images/suite-ocean.jpg';

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Room Image placed strictly inside a rounded card frame */}
      <div className="card-image-frame">
        <div className="card-image-box">
          <img src={mainImage} alt={title} loading="lazy" />
          <div className="badge-overlay">
            <LiveBadge status={room.status} />
          </div>
          <div className="price-overlay">
            ${room.pricePerNight} <span>{t('perNight')}</span>
          </div>
        </div>
      </div>

      <div className="room-card-body" style={{ flex: 1 }}>
        <div className="room-meta-row">
          <span>
            {t('roomNo')} #{room.roomNumber} • {t(`type${room.type.charAt(0).toUpperCase() + room.type.slice(1)}`)}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            <Star size={14} className="star-filled" />
            {Number(room.ratingAverage || 4.8).toFixed(1)}
          </span>
        </div>

        <h3 className="room-title serif-heading">{title}</h3>
        <p className="room-desc">{description}</p>

        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <Users size={14} color="var(--gold)" /> {room.capacity} {t('guestsPlural')}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <Maximize2 size={14} color="var(--gold)" /> {room.sizeSqm || 55} m²
          </span>
          {viewText && <span>• {viewText}</span>}
        </div>

        <div className="room-tags">
          {amenities.slice(0, 3).map((item, idx) => (
            <span key={idx} className="room-tag">
              {item}
            </span>
          ))}
        </div>

        <div className="room-card-footer" style={{ marginTop: 'auto' }}>
          <Link to={`/rooms/${room._id}`} className="btn btn-outline btn-sm">
            {t('viewDetails')}
          </Link>
          <Link
            to={`/rooms/${room._id}`}
            className={`btn btn-sm ${room.status === 'available' ? 'btn-gold' : 'btn-navy'}`}
          >
            <span>{room.status === 'available' ? t('bookSuite') : t('viewDetails')}</span>
            {isArabic ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
          </Link>
        </div>
      </div>
    </article>
  );
};

export default RoomCard;
