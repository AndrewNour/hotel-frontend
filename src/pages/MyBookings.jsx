import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, XCircle } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useSocket } from '../hooks/useSocket';
import { useToast } from '../components/common/Toast';
import { SkeletonTable } from '../components/common/Loader';
import Pagination from '../components/common/Pagination';
import { getBookingAmounts, getPaymentMethodLabel } from '../components/admin/PaymentModal';

const MyBookings = () => {
  const { t, isArabic } = useLanguage();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const fetchMyBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/me', {
        params: { page, limit: 6, status: statusFilter },
      });
      setBookings(res.data?.data || []);
      if (res.data?.pagination) setPagination(res.data.pagination);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load bookings', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, showToast]);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  // Real-time status toast & update when Admin confirms/updates booking
  useSocket(
    'booking:statusChanged',
    useCallback(
      ({ bookingId, bookingCode, status, paymentStatus }) => {
        setBookings((prev) =>
          prev.map((b) => (b._id === bookingId ? { ...b, status, paymentStatus } : b))
        );
        showToast(
          isArabic
            ? `تم تحديث حالة الحجز ${bookingCode} إلى: ${t(`st_${status}`)}`
            : `Booking ${bookingCode} status updated to: ${t(`st_${status}`)}`,
          'info',
          5000
        );
      },
      [isArabic, showToast, t]
    )
  );

  const handleCancel = async (bookingId) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: 'cancelled' });
      showToast(isArabic ? 'تم إلغاء الحجز بنجاح' : 'Reservation cancelled successfully', 'success');
      fetchMyBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel booking', 'error');
    }
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title serif-heading">{t('myBookingsTitle')}</h1>
          <p className="section-desc">{t('myBookingsDesc')}</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">{t('allStatuses')}</option>
          <option value="pending">{t('st_pending')}</option>
          <option value="confirmed">{t('st_confirmed')}</option>
          <option value="checked_in">{t('st_checked_in')}</option>
          <option value="completed">{t('st_completed')}</option>
          <option value="cancelled">{t('st_cancelled')}</option>
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={6} cols={7} />
      ) : bookings.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem 1.5rem', textAlign: 'center' }}>
          <CalendarDays size={42} color="var(--gold)" style={{ margin: '0 auto 0.85rem' }} />
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>{t('noBookingsYet')}</p>
          <Link to="/rooms" className="btn btn-gold">
            {t('exploreSuitesBtn')}
          </Link>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('bookingCode')}</th>
                  <th>{t('suiteCol')}</th>
                  <th>{t('datesCol')}</th>
                  <th>{t('guestsCol')}</th>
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
                  return (
                    <tr key={b._id}>
                      <td style={{ fontWeight: 700, color: 'var(--gold)' }}>{b.bookingCode}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                          {b.roomId?.images?.[0] && (
                            <div
                              style={{
                                width: '54px',
                                height: '38px',
                                padding: '2px',
                                borderRadius: '10px',
                                background: 'var(--bg-surface-soft)',
                                border: '1px solid var(--border-color)',
                                flexShrink: 0,
                              }}
                            >
                              <img
                                src={b.roomId.images[0]}
                                alt={roomTitle}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
                              />
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight: 600 }}>{roomTitle}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              #{b.roomId?.roomNumber}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>
                          {new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {b.nights} {t('nights')}
                        </div>
                      </td>
                      <td>{b.guestsCount}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>${Number(b.totalPrice || 0).toLocaleString()}</div>
                        {(() => {
                          const { paid, remaining } = getBookingAmounts(b);
                          return (
                            <>
                              <div style={{ fontSize: '0.74rem', color: 'var(--emerald)' }}>
                                {t('paidCol')}: ${paid.toLocaleString()}
                              </div>
                              {remaining > 0 && b.status !== 'cancelled' && (
                                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--rose)' }}>
                                  {t('balanceDue')}: ${remaining.toLocaleString()}
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
                          <span className={`status-pill ${b.paymentStatus}`}>{t(`pay_${b.paymentStatus}`)}</span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {getPaymentMethodLabel(b.paymentMethod, t)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-pill ${b.status}`}>{t(`st_${b.status}`)}</span>
                      </td>
                      <td>
                        {['pending', 'confirmed'].includes(b.status) ? (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleCancel(b._id)}
                          >
                            <XCircle size={14} />
                            <span>{t('cancelBooking')}</span>
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                        )}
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
    </div>
  );
};

export default MyBookings;
