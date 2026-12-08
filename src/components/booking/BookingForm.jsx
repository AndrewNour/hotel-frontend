import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, ShieldCheck, Users } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import DatePicker from './DatePicker';
import PriceSummary from './PriceSummary';

const getDefaultDates = () => {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  return {
    checkIn: start.toISOString().slice(0, 10),
    checkOut: end.toISOString().slice(0, 10),
  };
};

const BookingForm = ({ room, onBooked }) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const defaults = useMemo(getDefaultDates, []);
  const [checkIn, setCheckIn] = useState(defaults.checkIn);
  const [checkOut, setCheckOut] = useState(defaults.checkOut);
  const [guestsCount, setGuestsCount] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nights = useMemo(() => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (isNaN(start) || isNaN(end) || end <= start) return 1;
    return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
  }, [checkIn, checkOut]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth', { state: { from: `/rooms/${room._id}` } });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        roomId: room._id,
        checkIn,
        checkOut,
        guestsCount: Number(guestsCount),
        paymentMethod,
        specialRequests,
      });
      const booking = res.data?.data;
      showToast(`${t('bookingSuccess')} ${booking?.bookingCode || ''}`, 'success', 5500);
      if (onBooked) onBooked(booking);
      navigate('/my-bookings');
    } catch (err) {
      showToast(err.response?.data?.message || 'Booking failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const isMaintenance = room.status === 'maintenance';

  return (
    <div className="card" style={{ padding: '1.5rem', position: 'sticky', top: '96px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1.1rem' }}>
        <div>
          <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--gold)' }}>
            ${room.pricePerNight}
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}> {t('perNight')}</span>
        </div>
        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--emerald)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          <ShieldCheck size={16} /> {t('instantBooking')}
        </span>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <DatePicker
          checkIn={checkIn}
          checkOut={checkOut}
          onCheckInChange={setCheckIn}
          onCheckOutChange={setCheckOut}
        />

        <div className="form-grid-2">
          <div className="form-group">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Users size={14} color="var(--gold)" /> {t('guests')}
            </label>
            <select value={guestsCount} onChange={(e) => setGuestsCount(e.target.value)}>
              {Array.from({ length: room.capacity || 4 }).map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} {i === 0 ? t('guestSingle') : t('guestsPlural')}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <CreditCard size={14} color="var(--gold)" /> {t('paymentMethod')}
            </label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="credit_card">{t('creditCard')}</option>
              <option value="online">{t('onlinePay')}</option>
              <option value="bank_transfer">{t('bankTransfer')}</option>
              <option value="cash">{t('cashPay')}</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>{t('specialRequests')}</label>
          <textarea
            rows={2}
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            placeholder={t('specialRequestsPlaceholder')}
          />
        </div>

        <PriceSummary pricePerNight={room.pricePerNight} nights={nights} />

        {isMaintenance ? (
          <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'var(--amber-soft)', color: 'var(--amber)', fontSize: '0.86rem', textAlign: 'center', fontWeight: 600 }}>
            {t('roomUnavailableMsg')}
          </div>
        ) : (
          <button type="submit" className="btn btn-gold" style={{ width: '100%', padding: '0.88rem' }} disabled={submitting}>
            {submitting ? '...' : user ? t('confirmBooking') : t('loginToBook')}
          </button>
        )}
      </form>
    </div>
  );
};

export default BookingForm;
