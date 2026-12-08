import React, { useCallback, useEffect, useState } from 'react';
import { Check, LogIn, LogOut, XCircle, Wallet } from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import { SkeletonTable } from '../common/Loader';
import Pagination from '../common/Pagination';
import PaymentModal, { getBookingAmounts, getPaymentMethodLabel } from './PaymentModal';

const LiveBookingsTable = ({ refreshKey = 0, onStatusUpdated }) => {
  const { t, isArabic } = useLanguage();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [paymentTarget, setPaymentTarget] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings', { params: { page, limit: 6 } });
      setBookings(res.data?.data || []);
      if (res.data?.pagination) setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings, refreshKey]);

  const updateStatus = async (id, payload) => {
    try {
      await api.patch(`/bookings/${id}/status`, payload);
      showToast(isArabic ? 'تم تحديث الحجز بنجاح' : 'Booking updated successfully', 'success');
      loadBookings();
      if (onStatusUpdated) onStatusUpdated();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  if (loading) return <SkeletonTable rows={6} cols={8} />;

  return (
    <>
      <div className="table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('bookingCode')}</th>
                <th>{t('guestsCol')}</th>
                <th>{t('suiteCol')}</th>
                <th>{t('datesCol')}</th>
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
                const { total, paid, remaining } = getBookingAmounts(b);

                return (
                  <tr key={b._id}>
                    <td style={{ fontWeight: 700, color: 'var(--gold)' }}>{b.bookingCode}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{b.guestName || b.userId?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.guestEmail || b.userId?.email}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{roomTitle}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>#{b.roomId?.roomNumber}</div>
                    </td>
                    <td>
                      <div>{new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{b.nights} {t('nights')}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 800 }}>${total.toLocaleString()}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--emerald)' }}>
                        {t('paidCol')}: ${paid.toLocaleString()}
                      </div>
                      {remaining > 0 && b.status !== 'cancelled' && (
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
                        {b.status !== 'cancelled' && (
                          <button
                            type="button"
                            className={`btn btn-sm ${remaining > 0 ? 'btn-emerald' : 'btn-outline'}`}
                            onClick={() => setPaymentTarget(b)}
                            title={t('recordPayment')}
                          >
                            <Wallet size={13} />
                            <span>{t('markPaid')}</span>
                          </button>
                        )}
                        {b.status === 'pending' && (
                          <button type="button" className="btn btn-emerald btn-sm" onClick={() => updateStatus(b._id, { status: 'confirmed' })} title={t('markConfirmed')}>
                            <Check size={13} />
                          </button>
                        )}
                        {b.status === 'confirmed' && (
                          <button type="button" className="btn btn-gold btn-sm" onClick={() => updateStatus(b._id, { status: 'checked_in' })} title={t('markCheckedIn')}>
                            <LogIn size={13} />
                          </button>
                        )}
                        {b.status === 'checked_in' && (
                          <button type="button" className="btn btn-navy btn-sm" onClick={() => updateStatus(b._id, { status: 'completed' })} title={t('markCompleted')}>
                            <LogOut size={13} />
                          </button>
                        )}
                        {['pending', 'confirmed'].includes(b.status) && (
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => updateStatus(b._id, { status: 'cancelled' })} title={t('cancelBooking')}>
                            <XCircle size={13} />
                          </button>
                        )}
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

      <PaymentModal
        booking={paymentTarget}
        isOpen={Boolean(paymentTarget)}
        onClose={() => setPaymentTarget(null)}
        onSaved={() => {
          loadBookings();
          if (onStatusUpdated) onStatusUpdated();
        }}
      />
    </>
  );
};

export default LiveBookingsTable;
