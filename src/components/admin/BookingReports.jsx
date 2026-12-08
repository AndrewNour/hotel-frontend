import React, { useCallback, useEffect, useState } from 'react';
import { BarChart3, FileSpreadsheet, BedDouble, Percent, Clock, DollarSign } from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { exportBookingsExcel } from '../../services/exportUtils';
import { SkeletonStats, SkeletonTable } from '../common/Loader';
import Pagination from '../common/Pagination';
import { getBookingAmounts, getPaymentMethodLabel } from './PaymentModal';

const BookingReports = ({ refreshKey = 0 }) => {
  const { t, isArabic, language } = useLanguage();

  const [report, setReport] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 });
  const [loadingReport, setLoadingReport] = useState(true);
  const [loadingTable, setLoadingTable] = useState(true);

  const loadReport = useCallback(async () => {
    setLoadingReport(true);
    try {
      const res = await api.get('/bookings/reports');
      setReport(res.data?.data || null);
    } finally {
      setLoadingReport(false);
    }
  }, []);

  const loadLedger = useCallback(async () => {
    setLoadingTable(true);
    try {
      const res = await api.get('/bookings', {
        params: { page, limit: 8, status: statusFilter },
      });
      setBookings(res.data?.data || []);
      if (res.data?.pagination) setPagination(res.data.pagination);
    } finally {
      setLoadingTable(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadReport();
  }, [loadReport, refreshKey]);

  useEffect(() => {
    loadLedger();
  }, [loadLedger, refreshKey]);

  const handleExportExcel = async () => {
    const res = await api.get('/bookings', { params: { page: 1, limit: 100, status: statusFilter } });
    exportBookingsExcel({ bookings: res.data?.data || bookings, language, t });
  };

  const summary = report?.summary || {};
  const byRoomType = report?.byRoomType || [];
  const monthly = report?.monthlyBreakdown || [];
  const maxMonthlyRev = Math.max(1, ...monthly.map((m) => m.revenue || 0));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="serif-heading" style={{ fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <BarChart3 size={24} color="var(--gold)" /> {t('reportsTitle')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t('reportsDesc')}</p>
        </div>

        <button type="button" className="btn btn-emerald" onClick={handleExportExcel}>
          <FileSpreadsheet size={16} />
          <span>{t('downloadExcel')}</span>
        </button>
      </div>

      {loadingReport ? (
        <SkeletonStats count={4} />
      ) : (
        <div className="stats-grid" style={{ marginBottom: 0 }}>
          <div className="stat-card">
            <div className="stat-card-top">
              <span>{t('kpiTotalBookings')}</span>
              <div className="stat-icon-box" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}>
                <BedDouble size={20} />
              </div>
            </div>
            <div className="stat-value">{summary.totalBookings || 0}</div>
            <div className="stat-sub">{t('kpiUpcomingArrivals')}: {summary.upcomingCount || 0}</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>{t('avgBookingVal')}</span>
              <div className="stat-icon-box" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
                <DollarSign size={20} />
              </div>
            </div>
            <div className="stat-value">${Number(summary.avgBookingValue || 0).toLocaleString()}</div>
            <div className="stat-sub">{t('kpiTotalRevenue')}: ${Number(summary.totalBookingRevenue || 0).toLocaleString()}</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>{t('avgStay')}</span>
              <div className="stat-icon-box" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                <Clock size={20} />
              </div>
            </div>
            <div className="stat-value">{summary.avgStayNights || 0} {t('nights')}</div>
            <div className="stat-sub">{t('kpiOccupancyRate')}: {summary.occupancyRate || 0}%</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>{t('cancelRate')}</span>
              <div className="stat-icon-box" style={{ background: 'var(--rose-soft)', color: 'var(--rose)' }}>
                <Percent size={20} />
              </div>
            </div>
            <div className="stat-value">{summary.cancellationRate || 0}%</div>
            <div className="stat-sub">{t('st_cancelled')}: {report?.statusCounts?.cancelled || 0}</div>
          </div>
        </div>
      )}

      {/* Breakdown by Room Type + Monthly Trend Chart */}
      <div className="form-grid-2">
        <div className="card" style={{ padding: '1.35rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>{t('byRoomType')}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {byRoomType.map((item) => {
              const pct = summary.totalBookingRevenue > 0 ? Math.round((item.revenue / summary.totalBookingRevenue) * 100) : 0;
              return (
                <div key={item.type}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontWeight: 600 }}>
                      {t(`type${item.type.charAt(0).toUpperCase() + item.type.slice(1)}`)} ({item.bookings})
                    </span>
                    <strong style={{ color: 'var(--gold)' }}>${Number(item.revenue).toLocaleString()} ({pct}%)</strong>
                  </div>
                  <div style={{ height: '9px', borderRadius: '999px', background: 'var(--bg-surface-soft)', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.max(4, pct)}%`, height: '100%', background: 'var(--gold)', borderRadius: '999px' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card" style={{ padding: '1.35rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.5rem' }}>{t('monthlyBookings')}</h3>
          <div className="chart-bars-container">
            {monthly.map((m) => {
              const h = Math.max(8, Math.round((m.revenue / maxMonthlyRev) * 145));
              return (
                <div className="chart-bar-group" key={m.month}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--gold)' }}>
                    ${Math.round(m.revenue / 1000 * 10) / 10}k
                  </div>
                  <div className="chart-bar-pair">
                    <div className="chart-bar income" style={{ height: `${h}px`, width: '28px' }} title={`${m.month}: $${m.revenue} (${m.bookings} bookings)`} />
                  </div>
                  <div className="chart-label">{m.month}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Complete Paginated Bookings Report Table */}
      <div className="table-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{t('allBookingsTable')}</h3>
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

        {loadingTable ? (
          <SkeletonTable rows={6} cols={7} />
        ) : (
          <>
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
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td style={{ fontWeight: 700, color: 'var(--gold)' }}>{b.bookingCode}</td>
                      <td>{b.guestName || b.userId?.name}</td>
                      <td>{isArabic ? b.roomId?.titleAr || b.roomId?.title : b.roomId?.title}</td>
                      <td>{new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>${Number(b.totalPrice || 0).toLocaleString()}</div>
                        {(() => {
                          const { paid, remaining } = getBookingAmounts(b);
                          return (
                            <>
                              <div style={{ fontSize: '0.73rem', color: 'var(--emerald)' }}>
                                {t('paidCol')}: ${paid.toLocaleString()}
                              </div>
                              {remaining > 0 && b.status !== 'cancelled' && (
                                <div style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--rose)' }}>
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
                      <td><span className={`status-pill ${b.status}`}>{t(`st_${b.status}`)}</span></td>
                    </tr>
                  ))}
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
          </>
        )}
      </div>
    </div>
  );
};

export default BookingReports;
