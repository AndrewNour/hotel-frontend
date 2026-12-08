import React, { useCallback, useEffect, useState } from 'react';
import { Star, PlusCircle, MessageSquareHeart } from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import { useToast } from '../common/Toast';
import { SkeletonReviewGrid } from '../common/Loader';
import Pagination from '../common/Pagination';
import Modal from '../common/Modal';

const getSentimentKey = (rating) => {
  if (rating >= 5) return 'sentimentExcellent';
  if (rating >= 4) return 'sentimentVeryGood';
  if (rating >= 3) return 'sentimentGood';
  if (rating >= 2) return 'sentimentFair';
  return 'sentimentPoor';
};

const getInitials = (name = 'G') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

const ReviewsFeed = ({ roomId = null, roomsList = [] }) => {
  const { t, isArabic } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 4, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Add review form state
  const [authorName, setAuthorName] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState(roomId || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.name) setAuthorName(user.name);
  }, [user]);

  const fetchReviews = useCallback(
    async (targetPage = page) => {
      setLoading(true);
      try {
        const params = { page: targetPage, limit: 4 };
        if (roomId) params.roomId = roomId;
        const res = await api.get('/reviews', { params });
        setReviews(res.data?.data || []);
        if (res.data?.pagination) setPagination(res.data.pagination);
      } catch (err) {
        console.error('Failed to fetch reviews:', err);
      } finally {
        setLoading(false);
      }
    },
    [page, roomId]
  );

  useEffect(() => {
    fetchReviews(page);
  }, [fetchReviews, page]);

  // Real-time live review arrival in Feed
  useSocket(
    'review:created',
    useCallback(
      (newReview) => {
        if (roomId && newReview.roomId?._id !== roomId && newReview.roomId !== roomId) return;
        if (page === 1) {
          fetchReviews(1);
        }
      },
      [roomId, page, fetchReviews]
    )
  );

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmitting(true);
    try {
      await api.post('/reviews', {
        authorName: user?.name || authorName.trim(),
        roomId: roomId || selectedRoomId || null,
        rating,
        comment: comment.trim(),
      });
      showToast(t('reviewAddedSuccess'), 'success');
      setComment('');
      setRating(5);
      setModalOpen(false);
      setPage(1);
      fetchReviews(1);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="feed-section" id="reviews-feed">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <h2 className="feed-heading">{t('feedTitle')}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', marginBottom: '1.1rem' }}>
            {t('feedSubtitle')}
          </p>
          <button type="button" className="btn btn-gold" onClick={() => setModalOpen(true)}>
            <PlusCircle size={17} />
            <span>{t('writeReview')}</span>
          </button>
        </div>

        {loading ? (
          <SkeletonReviewGrid count={4} />
        ) : reviews.length === 0 ? (
          <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <MessageSquareHeart size={36} color="var(--gold)" style={{ margin: '0 auto 0.75rem' }} />
            <p>{t('feedSubtitle')}</p>
          </div>
        ) : (
          <div className="feed-grid">
            {reviews.map((rev) => {
              const sentimentText = t(getSentimentKey(rev.rating));
              const roomTitle = rev.roomId
                ? isArabic
                  ? rev.roomId.titleAr || rev.roomId.title
                  : rev.roomId.title
                : null;

              const liveAvatar =
                rev.userId && typeof rev.userId === 'object'
                  ? rev.userId.avatar || ''
                  : rev.authorAvatar || '';

              return (
                <article key={rev._id} className="feed-card">
                  <div className="feed-card-header">
                    <div className="feed-avatar-card">
                      {liveAvatar ? (
                        <img
                          src={liveAvatar}
                          alt={rev.authorName}
                          className="feed-avatar-img"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="feed-avatar-initials">{getInitials(rev.authorName)}</div>
                      )}
                    </div>
                    <div className="feed-author-info">
                      <h3 className="feed-author-name">{rev.authorName}</h3>
                      <span className="feed-sentiment">{sentimentText}</span>
                      {roomTitle && <span className="feed-room-ref">{roomTitle}</span>}
                    </div>
                  </div>

                  <p className="feed-comment">{rev.comment}</p>

                  <div className="feed-stars" aria-label={`${rev.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={20}
                        className={star <= rev.rating ? 'star-filled' : 'star-empty'}
                      />
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>

      {/* Add Review Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t('writeReview')}>
        <form onSubmit={handleAddReview} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {!user && (
            <div className="form-group">
              <label>{t('yourName')}</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                required
                placeholder={t('yourName')}
              />
            </div>
          )}

          {!roomId && roomsList.length > 0 && (
            <div className="form-group">
              <label>{t('selectRoomOptional')}</label>
              <select value={selectedRoomId} onChange={(e) => setSelectedRoomId(e.target.value)}>
                <option value="">{t('generalHotelReview')}</option>
                {roomsList.map((r) => (
                  <option key={r._id} value={r._id}>
                    {isArabic ? r.titleAr || r.title : r.title} (#{r.roomNumber})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label>{t('yourRating')}</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  style={{
                    background: s <= rating ? 'var(--gold-soft)' : 'var(--bg-surface-soft)',
                    border: `1px solid ${s <= rating ? 'var(--gold)' : 'var(--border-color)'}`,
                    padding: '0.45rem 0.65rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                  }}
                >
                  <Star size={18} className={s <= rating ? 'star-filled' : 'star-empty'} />
                </button>
              ))}
              <span style={{ fontWeight: 700, color: 'var(--gold)', marginInlineStart: '0.5rem' }}>
                {t(getSentimentKey(rating))}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label>{t('yourReview')}</label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t('reviewPlaceholder')}
              required
            />
          </div>

          <button type="submit" className="btn btn-gold" disabled={submitting}>
            {submitting ? '...' : t('submitReview')}
          </button>
        </form>
      </Modal>
    </section>
  );
};

export default ReviewsFeed;
