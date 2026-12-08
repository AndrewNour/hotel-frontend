import React from 'react';
import { Calendar } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const DatePicker = ({ checkIn, checkOut, onCheckInChange, onCheckOutChange }) => {
  const { t } = useLanguage();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="form-grid-2">
      <div className="form-group">
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Calendar size={14} color="var(--gold)" /> {t('checkIn')}
        </label>
        <input
          type="date"
          min={today}
          value={checkIn}
          onChange={(e) => onCheckInChange(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Calendar size={14} color="var(--gold)" /> {t('checkOut')}
        </label>
        <input
          type="date"
          min={checkIn || today}
          value={checkOut}
          onChange={(e) => onCheckOutChange(e.target.value)}
          required
        />
      </div>
    </div>
  );
};

export default DatePicker;
