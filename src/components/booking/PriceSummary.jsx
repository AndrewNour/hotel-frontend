import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const PriceSummary = ({ pricePerNight = 0, nights = 1 }) => {
  const { t } = useLanguage();
  const safeNights = Math.max(1, nights);
  const subtotal = pricePerNight * safeNights;
  const tax = Math.round(subtotal * 0.14 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  return (
    <div
      style={{
        background: 'var(--bg-surface-soft)',
        border: '1px solid var(--border-color)',
        borderRadius: '14px',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.55rem',
        fontSize: '0.9rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
        <span>
          ${pricePerNight} × {safeNights} {t('nights')}
        </span>
        <strong>${subtotal.toLocaleString()}</strong>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
        <span>{t('taxesFees')}</span>
        <strong>${tax.toLocaleString()}</strong>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: '0.65rem',
          borderTop: '1px solid var(--border-color)',
          fontSize: '1.08rem',
          fontWeight: 800,
          color: 'var(--text-primary)',
        }}
      >
        <span>{t('totalPrice')}</span>
        <span style={{ color: 'var(--gold)' }}>${total.toLocaleString()}</span>
      </div>
    </div>
  );
};

export default PriceSummary;
