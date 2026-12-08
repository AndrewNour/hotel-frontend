import React, { useEffect, useState } from 'react';
import { CreditCard, Banknote, Building2, Globe, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import Modal from '../common/Modal';

export const getPaymentMethodLabel = (method, t) => {
  if (method === 'cash') return t('cashPay');
  if (method === 'credit_card') return t('creditCard');
  if (method === 'bank_transfer') return t('bankTransfer');
  if (method === 'online') return t('onlinePay');
  return method || '—';
};

export const getBookingAmounts = (booking) => {
  const total = Number(booking?.totalPrice || 0);
  const paid =
    booking?.paidAmount !== undefined && booking?.paidAmount !== null
      ? Number(booking.paidAmount)
      : booking?.paymentStatus === 'paid'
      ? total
      : 0;
  const remaining = Math.max(0, Math.round((total - paid) * 100) / 100);
  return { total, paid, remaining };
};

const PaymentModal = ({ booking, isOpen, onClose, onSaved }) => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [amountNow, setAmountNow] = useState('');
  const [method, setMethod] = useState('cash');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const { total, paid, remaining } = getBookingAmounts(booking);

  useEffect(() => {
    if (booking && isOpen) {
      setAmountNow(remaining > 0 ? String(remaining) : '');
      setMethod(booking.paymentMethod || 'cash');
      setNote('');
    }
  }, [booking, isOpen, remaining]);

  if (!booking) return null;

  const numericNow = Math.max(0, Number(amountNow) || 0);
  const projectedPaid = Math.min(total, Math.round((paid + numericNow) * 100) / 100);
  const projectedRemaining = Math.max(0, Math.round((total - projectedPaid) * 100) / 100);

  const methods = [
    { id: 'cash', label: t('cashPay'), icon: Banknote },
    { id: 'credit_card', label: t('creditCard'), icon: CreditCard },
    { id: 'bank_transfer', label: t('bankTransfer'), icon: Building2 },
    { id: 'online', label: t('onlinePay'), icon: Globe },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (numericNow <= 0) return;

    setSaving(true);
    try {
      await api.patch(`/bookings/${booking._id}/payment`, {
        amountPaidNow: numericNow,
        paymentMethod: method,
        note: note.trim(),
      });
      showToast(t('paymentRecordedSuccess'), 'success');
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${t('recordPaymentTitle')} — ${booking.bookingCode}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        {/* Current Financial Breakdown */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.7rem',
            textAlign: 'center',
          }}
        >
          <div style={{ padding: '0.8rem', borderRadius: '12px', background: 'var(--bg-surface-soft)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{t('totalBookingAmount')}</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.2rem' }}>${total.toLocaleString()}</div>
          </div>

          <div style={{ padding: '0.8rem', borderRadius: '12px', background: 'var(--emerald-soft)', border: '1px solid rgba(22,163,74,0.25)' }}>
            <div style={{ fontSize: '0.74rem', color: 'var(--emerald)' }}>{t('alreadyPaid')}</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--emerald)', marginTop: '0.2rem' }}>
              ${paid.toLocaleString()}
            </div>
          </div>

          <div
            style={{
              padding: '0.8rem',
              borderRadius: '12px',
              background: remaining > 0 ? 'var(--rose-soft)' : 'var(--emerald-soft)',
              border: `1px solid ${remaining > 0 ? 'rgba(220,38,38,0.25)' : 'rgba(22,163,74,0.25)'}`,
            }}
          >
            <div style={{ fontSize: '0.74rem', color: remaining > 0 ? 'var(--rose)' : 'var(--emerald)' }}>
              {t('remainingBalance')}
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: remaining > 0 ? 'var(--rose)' : 'var(--emerald)', marginTop: '0.2rem' }}>
              ${remaining.toLocaleString()}
            </div>
          </div>
        </div>

        {remaining > 0 ? (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>{t('amountPaidNow')}</label>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ padding: '0.25rem 0.65rem', fontSize: '0.76rem' }}
                  onClick={() => setAmountNow(String(remaining))}
                >
                  {t('payFullRemaining')} (${remaining.toLocaleString()})
                </button>
              </div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={remaining}
                required
                value={amountNow}
                onChange={(e) => setAmountNow(e.target.value)}
                placeholder={String(remaining)}
              />
            </div>

            {/* Payment Method Selector */}
            <div className="form-group">
              <label>{t('paymentMethod')}</label>
              <div className="form-grid-2" style={{ gap: '0.6rem' }}>
                {methods.map((m) => {
                  const Icon = m.icon;
                  const active = method === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.55rem',
                        padding: '0.72rem 0.85rem',
                        borderRadius: '12px',
                        border: `2px solid ${active ? 'var(--gold)' : 'var(--border-color)'}`,
                        background: active ? 'var(--gold-soft)' : 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontWeight: active ? 700 : 500,
                        fontSize: '0.86rem',
                      }}
                    >
                      <Icon size={17} color={active ? 'var(--gold)' : 'var(--text-muted)'} />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Remaining Balance Preview */}
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '12px',
                background: projectedRemaining === 0 ? 'var(--emerald-soft)' : 'var(--amber-soft)',
                color: projectedRemaining === 0 ? 'var(--emerald)' : 'var(--amber)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontWeight: 700,
                fontSize: '0.92rem',
              }}
            >
              <span>{t('remainingAfterPayment')}:</span>
              <span>
                {projectedRemaining === 0 ? `${t('fullyPaid')} ($0)` : `$${projectedRemaining.toLocaleString()}`}
              </span>
            </div>

            <div className="form-group">
              <label>{t('paymentNote')}</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t('paymentNotePlaceholder')}
              />
            </div>

            <button type="submit" className="btn btn-gold" disabled={saving || numericNow <= 0}>
              <CheckCircle2 size={16} />
              <span>{saving ? '...' : t('savePayment')}</span>
            </button>
          </form>
        ) : (
          <div
            style={{
              padding: '1rem',
              borderRadius: '14px',
              background: 'var(--emerald-soft)',
              color: 'var(--emerald)',
              textAlign: 'center',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
          >
            <CheckCircle2 size={18} />
            <span>{t('fullyPaid')} — {getPaymentMethodLabel(booking.paymentMethod, t)}</span>
          </div>
        )}

        {/* Payment History List */}
        {booking.paymentHistory?.length > 0 && (
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
              {t('paymentHistoryTitle')}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {booking.paymentHistory.map((h, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.82rem',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '10px',
                    background: 'var(--bg-surface-soft)',
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--emerald)' }}>+${Number(h.amount).toLocaleString()}</strong>
                    {' • '}
                    <span>{getPaymentMethodLabel(h.method, t)}</span>
                    {h.note && <span style={{ color: 'var(--text-muted)' }}> — {h.note}</span>}
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    {new Date(h.paidAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default PaymentModal;
