import React, { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Search, Check, LogIn, Wallet, XCircle } from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import { SkeletonTable } from '../common/Loader';
import Pagination from '../common/Pagination';
import PaymentModal, { getBookingAmounts, getPaymentMethodLabel } from './PaymentModal';

const UpcomingBookings = ({ refreshKey = 0, onStatusUpdated }) => {
  const { t, isArabic } = useLanguage();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [range, setRange] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 7, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [paymentTarget, setPaymentTarget] = useState(null);

  const loadUpcoming = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 7 };
      if (range !== 'all') params.range = range;
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/bookings/upcoming', { params });
      setBookings(res.data?.data || []);
      if (res.data?.pagination) setPagination(res.data.pagination);
    } catch (err) {
      showToast('Failed to load upcoming bookings', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, range, search, showToast]);

  useEffect(() => {
    loadUpcoming();
  }, [loadUpcoming, refreshKey]);

  const handleAction = async (id, payload) => {
    try {
      await api.patch(`/bookings/${id}/status`, payload);
      showToast(isArabic ? 'تم تحديث حالة الوصول بنجاح' : 'Arrival status updated', 'success');
      loadUpcoming();
      if (onStatusUpdated) onStatusUpdated();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <div>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div>
          <h2 className="section-title serif-heading" style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <CalendarClock size={24} color="var(--gold)" /> {t('upcomingTitle')}
          </h2>
          <p className="section-desc">{t('upcomingDesc')}</p>
        </div>
      </div>

      <div className="filter-bar-card">
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: t('rangeAllUpcoming') },
            { id: 'today', label: t('rangeToday') },
            { id: 'week', label: t('rangeWeek') },
            { id: 'month', label: t('rangeMonth') },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              className={`btn btn-sm ${range === btn.id ? 'btn-gold' : 'btn-outline'}`}
              onClick={() => {
                setRange(btn.id);
                setPage(1);
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <Search
            size={15}
            style={{ position: 'absolute', top: '50%', insetInlineStart: '0.85rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t('searchPlaceholder')}
            style={{ width: '100%', paddingInlineStart: '2.35rem' }}
          />
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={6} cols={8} />
      ) : bookings.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          {isArabic ? 'لا توجد حجوزات قادمة في هذا النطاق الزمني.' : 'No upcoming arrivals in this timeframe.'}
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('bookingCode')}</th>
                  <th>{t('guestsCol')}</th>
                  <th>{t('suiteCol')}</th>
                  <th>{t('checkIn')}</th>
                  <th>{t('totalCol')}</th>
                  <th>{t('paymentCol')}</th>
                  <th>{t('statusCol')}</th>
                  <th>{t('actionsCol')}</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => {
                  const roomTitle = isArabic
                    ? b.roomId?.titleAr || b.roomId?.title || '-'
                    : b.roomId?.title || '-';
                  const daysUntil = Math.ceil((new Date(b.checkIn) - new Date()) / (1000 * 60 * 60 * 24));
                  const { total, paid, remaining } = getBookingAmounts(b);

                  return (
                    <tr key={b._id}>
                      <td style={{ fontWeight: 700, color: 'var(--gold)' }}>{b.bookingCode}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{b.guestName || b.userId?.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.guestPhone || b.guestEmail}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{roomTitle}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>#{b.roomId?.roomNumber} • {b.guestsCount} {t('guestsPlural')}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{new Date(b.checkIn).toLocaleDateString()}</div>
                        <div style={{ fontSize: '0.72rem', color: daysUntil <= 1 ? 'var(--emerald)' : 'var(--text-muted)' }}>
                          {daysUntil <= 0 ? (isArabic ? 'اليوم' : 'Today') : isArabic ? `بعد ${daysUntil} يوم` : `In ${daysUntil}d`}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 800 }}>${total.toLocaleString()}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--emerald)' }}>
                          {t('paidCol')}: ${paid.toLocaleString()}
                        </div>
                        {remaining > 0 && (
                          <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--rose)' }}>
                            {t('balanceDue')}: ${remaining.toLocaleString()}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
                          <span className={`status-pill ${b.paymentStatus}`}>{t(`pay_${b.paymentStatus}`)}</span>
                          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                            {getPaymentMethodLabel(b.paymentMethod, t)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-pill ${b.status}`}>{t(`st_${b.status}`)}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${remaining > 0 ? 'btn-emerald' : 'btn-outline'}`}
                            onClick={() => setPaymentTarget(b)}
                          >
                            <Wallet size={13} /> {t('markPaid')}
                          </button>
                          {b.status === 'pending' && (
                            <button type="button" className="btn btn-emerald btn-sm" onClick={() => handleAction(b._id, { status: 'confirmed' })}>
                              <Check size={13} /> {t('markConfirmed')}
                            </button>
                          )}
                          {b.status === 'confirmed' && (
                            <button type="button" className="btn btn-gold btn-sm" onClick={() => handleAction(b._id, { status: 'checked_in' })}>
                              <LogIn size={13} /> {t('markCheckedIn')}
                            </button>
                          )}
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => handleAction(b._id, { status: 'cancelled' })}>
                            <XCircle size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </div>
      )}

      <PaymentModal
        booking={paymentTarget}
        isOpen={Boolean(paymentTarget)}
        onClose={() => setPaymentTarget(null)}
        onSaved={() => {
          loadUpcoming();
          if (onStatusUpdated) onStatusUpdated();
        }}
      />
    </div>
  );
};

export default UpcomingBookings;
