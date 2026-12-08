import React, { useCallback, useEffect, useState } from 'react';
import { Users, Star, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import { SkeletonTable } from '../common/Loader';
import Pagination from '../common/Pagination';

const AdminReviewsGuests = () => {
  const { t, isArabic } = useLanguage();
  const { showToast } = useToast();

  const [subTab, setSubTab] = useState('reviews');

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [revPage, setRevPage] = useState(1);
  const [revPagination, setRevPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [loadingRev, setLoadingRev] = useState(true);

  // Guests state
  const [users, setUsers] = useState([]);
  const [usrPage, setUsrPage] = useState(1);
  const [usrPagination, setUsrPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [loadingUsr, setLoadingUsr] = useState(true);

  const loadReviews = useCallback(async () => {
    setLoadingRev(true);
    try {
      const res = await api.get('/reviews', { params: { page: revPage, limit: 6 } });
      setReviews(res.data?.data || []);
      if (res.data?.pagination) setRevPagination(res.data.pagination);
    } finally {
      setLoadingRev(false);
    }
  }, [revPage]);

  const loadUsers = useCallback(async () => {
    setLoadingUsr(true);
    try {
      const res = await api.get('/auth/users', { params: { page: usrPage, limit: 6 } });
      setUsers(res.data?.data || []);
      if (res.data?.pagination) setUsrPagination(res.data.pagination);
    } finally {
      setLoadingUsr(false);
    }
  }, [usrPage]);

  useEffect(() => {
    if (subTab === 'reviews') loadReviews();
    else loadUsers();
  }, [subTab, loadReviews, loadUsers]);

  const handleDeleteReview = async (id) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await api.delete(`/reviews/${id}`);
      showToast(isArabic ? 'تم حذف التقييم' : 'Review deleted', 'success');
      loadReviews();
    } catch {
      showToast('Failed to delete review', 'error');
    }
  };

  return (
    <div>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <h2 className="serif-heading" style={{ fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <Users size={24} color="var(--gold)" /> {t('navAdminGuests')}
        </h2>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className={`btn btn-sm ${subTab === 'reviews' ? 'btn-gold' : 'btn-outline'}`} onClick={() => setSubTab('reviews')}>
            {t('reviewsTab')}
          </button>
          <button type="button" className={`btn btn-sm ${subTab === 'guests' ? 'btn-gold' : 'btn-outline'}`} onClick={() => setSubTab('guests')}>
            {t('guestsTab')}
          </button>
        </div>
      </div>

      {subTab === 'reviews' ? (
        loadingRev ? (
          <SkeletonTable rows={6} cols={5} />
        ) : (
          <div className="table-card">
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('yourName')}</th>
                    <th>{t('yourRating')}</th>
                    <th>{t('yourReview')}</th>
                    <th>{t('dateCol')}</th>
                    <th>{t('actionsCol')}</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((rev) => (
                    <tr key={rev._id}>
                      <td style={{ fontWeight: 700 }}>{rev.authorName}</td>
                      <td>
                        <div style={{ display: 'inline-flex', gap: '2px' }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} size={14} className={s <= rev.rating ? 'star-filled' : 'star-empty'} />
                          ))}
                        </div>
                      </td>
                      <td style={{ maxWidth: '340px' }}>{rev.comment}</td>
                      <td>{new Date(rev.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteReview(rev._id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={revPagination.page}
              totalPages={revPagination.totalPages}
              total={revPagination.total}
              limit={revPagination.limit}
              onPageChange={setRevPage}
            />
          </div>
        )
      ) : loadingUsr ? (
        <SkeletonTable rows={6} cols={5} />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('fullNameLabel')}</th>
                  <th>{t('emailLabel')}</th>
                  <th>{t('phoneLabel')}</th>
                  <th>{isArabic ? 'الصلاحية' : 'Role'}</th>
                  <th>{t('dateCol')}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 700 }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td><span className={`status-pill ${u.role === 'admin' ? 'confirmed' : 'checked_in'}`}>{u.role}</span></td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={usrPagination.page}
            totalPages={usrPagination.totalPages}
            total={usrPagination.total}
            limit={usrPagination.limit}
            onPageChange={setUsrPage}
          />
        </div>
      )}
    </div>
  );
};

export default AdminReviewsGuests;
