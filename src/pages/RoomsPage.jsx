import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BedDouble } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import useRoomsLive from '../hooks/useRoomsLive';
import RoomCard from '../components/rooms/RoomCard';
import RoomFilterBar from '../components/rooms/RoomFilterBar';
import Pagination from '../components/common/Pagination';
import { SkeletonRoomGrid } from '../components/common/Loader';

const RoomsPage = () => {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || 'all',
    status: searchParams.get('status') || 'all',
    sort: 'featured',
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    capacity: searchParams.get('capacity') || '',
  });

  const [page, setPage] = useState(1);

  const queryParams = useMemo(() => {
    const p = { page, limit: 6, sort: filters.sort };
    if (filters.search.trim()) p.search = filters.search.trim();
    if (filters.type !== 'all') p.type = filters.type;
    if (filters.status !== 'all') p.status = filters.status;
    if (filters.checkIn) p.checkIn = filters.checkIn;
    if (filters.checkOut) p.checkOut = filters.checkOut;
    if (filters.capacity) p.capacity = filters.capacity;
    return p;
  }, [filters, page]);

  const { rooms, pagination, loading } = useRoomsLive(queryParams);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters({
      search: '',
      type: 'all',
      status: 'all',
      sort: 'featured',
      checkIn: '',
      checkOut: '',
      capacity: '',
    });
    setSearchParams({});
    setPage(1);
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">{t('featuredEyebrow')}</div>
          <h1 className="section-title serif-heading">{t('roomsPageTitle')}</h1>
          <p className="section-desc">{t('roomsPageDesc')}</p>
        </div>
      </div>

      <RoomFilterBar filters={filters} onChange={handleFilterChange} onReset={handleReset} />

      {loading ? (
        <SkeletonRoomGrid count={6} />
      ) : rooms.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem 1.5rem', textAlign: 'center' }}>
          <BedDouble size={42} color="var(--gold)" style={{ margin: '0 auto 0.85rem' }} />
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>{t('noRoomsFound')}</p>
          <button type="button" className="btn btn-gold" onClick={handleReset}>
            {t('clearFilters')}
          </button>
        </div>
      ) : (
        <>
          <div className="rooms-grid">
            {rooms.map((room) => (
              <RoomCard key={room._id} room={room} />
            ))}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={(newPage) => {
              setPage(newPage);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}
    </div>
  );
};

export default RoomsPage;
