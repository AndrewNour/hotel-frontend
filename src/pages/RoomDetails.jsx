import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Users, Maximize2, BedDouble, Eye, CheckCircle2, Star } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../hooks/useSocket';
import RoomGallery from '../components/rooms/RoomGallery';
import BookingForm from '../components/booking/BookingForm';
import ReviewsFeed from '../components/reviews/ReviewsFeed';
import { SkeletonRoomDetails } from '../components/common/Loader';

const RoomDetails = () => {
  const { id } = useParams();
  const { t, isArabic } = useLanguage();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadRoom = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/rooms/${id}`);
        setRoom(res.data?.data || null);
      } catch (err) {
        setError(err.response?.data?.message || 'Suite not found');
      } finally {
        setLoading(false);
      }
    };
    loadRoom();
  }, [id]);

  // Live Socket.io room status & price updates while viewing details
  useSocket(
    'room:statusUpdated',
    useCallback(
      ({ roomId, status }) => {
        if (roomId === id) {
          setRoom((prev) => (prev ? { ...prev, status } : prev));
        }
      },
      [id]
    )
  );

  useSocket(
    'room:priceUpdated',
    useCallback(
      ({ roomId, pricePerNight }) => {
        if (roomId === id) {
          setRoom((prev) => (prev ? { ...prev, pricePerNight } : prev));
        }
      },
      [id]
    )
  );

  if (loading) return <SkeletonRoomDetails />;

  if (error || !room) {
    return (
      <div className="container section" style={{ textAlign: 'center' }}>
        <div className="card" style={{ padding: '3rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>{error || 'Room not found'}</h2>
          <Link to="/rooms" className="btn btn-gold">
            {t('backToRooms')}
          </Link>
        </div>
      </div>
    );
  }

  const title = isArabic ? room.titleAr || room.title : room.title;
  const description = isArabic ? room.descriptionAr || room.description : room.description;
  const bedType = isArabic ? room.bedTypeAr || room.bedType : room.bedType;
  const viewText = isArabic ? room.viewAr || room.view : room.view;
  const amenities = isArabic && room.amenitiesAr?.length ? room.amenitiesAr : room.amenities || [];

  return (
    <div>
      <div className="container section">
        <Link to="/rooms" className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem' }}>
          {isArabic ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
          <span>{t('backToRooms')}</span>
        </Link>

        <div className="details-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <RoomGallery images={room.images} title={title} status={room.status} />

            <div className="card" style={{ padding: '1.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.65rem' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--gold)' }}>
                  {t('roomNo')} #{room.roomNumber} • {t(`type${room.type.charAt(0).toUpperCase() + room.type.slice(1)}`)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700 }}>
                  <Star size={16} className="star-filled" />
                  {Number(room.ratingAverage || 4.9).toFixed(1)}
                </span>
              </div>

              <h1 className="serif-heading" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', fontWeight: 700, marginBottom: '0.85rem' }}>
                {title}
              </h1>

              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: '1.4rem' }}>
                {description}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '0.85rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div style={{ padding: '0.85rem', borderRadius: '14px', background: 'var(--bg-surface-soft)', border: '1px solid var(--border-subtle)' }}>
                  <Users size={18} color="var(--gold)" style={{ marginBottom: '0.3rem' }} />
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t('guests')}</div>
                  <div style={{ fontWeight: 700 }}>{room.capacity} {t('guestsPlural')}</div>
                </div>
                <div style={{ padding: '0.85rem', borderRadius: '14px', background: 'var(--bg-surface-soft)', border: '1px solid var(--border-subtle)' }}>
                  <Maximize2 size={18} color="var(--gold)" style={{ marginBottom: '0.3rem' }} />
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{isArabic ? 'المساحة' : 'Area'}</div>
                  <div style={{ fontWeight: 700 }}>{room.sizeSqm || 60} m²</div>
                </div>
                <div style={{ padding: '0.85rem', borderRadius: '14px', background: 'var(--bg-surface-soft)', border: '1px solid var(--border-subtle)' }}>
                  <BedDouble size={18} color="var(--gold)" style={{ marginBottom: '0.3rem' }} />
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{isArabic ? 'نوع السرير' : 'Bed'}</div>
                  <div style={{ fontWeight: 700 }}>{bedType}</div>
                </div>
                <div style={{ padding: '0.85rem', borderRadius: '14px', background: 'var(--bg-surface-soft)', border: '1px solid var(--border-subtle)' }}>
                  <Eye size={18} color="var(--gold)" style={{ marginBottom: '0.3rem' }} />
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{isArabic ? 'الإطلالة' : 'View'}</div>
                  <div style={{ fontWeight: 700 }}>{viewText}</div>
                </div>
              </div>

              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.85rem' }}>
                {t('roomAmenities')}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.6rem' }}>
                {amenities.map((am, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <CheckCircle2 size={16} color="var(--gold)" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <BookingForm room={room} />
        </div>
      </div>

      {/* Room-specific Reviews Feed with Add Review + Pagination */}
      <ReviewsFeed roomId={room._id} />
    </div>
  );
};

export default RoomDetails;
