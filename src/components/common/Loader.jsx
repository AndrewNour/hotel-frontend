import React from 'react';

/* =========================================================
   Skeleton Screen Loaders (No spinners — full shimmer UI)
========================================================= */

export const SkeletonRoomCard = () => (
  <div className="card" style={{ overflow: 'hidden' }}>
    <div className="card-image-frame">
      <div className="skeleton" style={{ aspectRatio: '16 / 10', borderRadius: '14px' }} />
    </div>
    <div className="room-card-body">
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div className="skeleton skeleton-line" style={{ width: '32%' }} />
        <div className="skeleton skeleton-line" style={{ width: '20%' }} />
      </div>
      <div className="skeleton skeleton-line-lg" style={{ width: '72%' }} />
      <div className="skeleton skeleton-line" style={{ width: '95%' }} />
      <div className="skeleton skeleton-line" style={{ width: '78%' }} />
      <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.25rem' }}>
        <div className="skeleton" style={{ width: '72px', height: '24px', borderRadius: '999px' }} />
        <div className="skeleton" style={{ width: '84px', height: '24px', borderRadius: '999px' }} />
        <div className="skeleton" style={{ width: '66px', height: '24px', borderRadius: '999px' }} />
      </div>
      <div className="room-card-footer">
        <div className="skeleton skeleton-line-lg" style={{ width: '35%' }} />
        <div className="skeleton skeleton-btn" />
      </div>
    </div>
  </div>
);

export const SkeletonRoomGrid = ({ count = 6 }) => (
  <div className="rooms-grid">
    {Array.from({ length: count }).map((_, idx) => (
      <SkeletonRoomCard key={idx} />
    ))}
  </div>
);

export const SkeletonReviewCard = () => (
  <div className="feed-card">
    <div className="feed-card-header">
      <div className="skeleton skeleton-circle" style={{ width: '64px', height: '64px', flexShrink: 0 }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        <div className="skeleton skeleton-line-lg" style={{ width: '48%' }} />
        <div className="skeleton skeleton-line" style={{ width: '30%' }} />
      </div>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
      <div className="skeleton skeleton-line" style={{ width: '90%' }} />
      <div className="skeleton skeleton-line" style={{ width: '70%' }} />
    </div>
    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="skeleton" style={{ width: '20px', height: '20px', borderRadius: '6px' }} />
      ))}
    </div>
  </div>
);

export const SkeletonReviewGrid = ({ count = 4 }) => (
  <div className="feed-grid">
    {Array.from({ length: count }).map((_, idx) => (
      <SkeletonReviewCard key={idx} />
    ))}
  </div>
);

export const SkeletonStats = ({ count = 4 }) => (
  <div className="stats-grid">
    {Array.from({ length: count }).map((_, idx) => (
      <div className="stat-card" key={idx}>
        <div className="stat-card-top">
          <div className="skeleton skeleton-line" style={{ width: '55%' }} />
          <div className="skeleton" style={{ width: '42px', height: '42px', borderRadius: '12px' }} />
        </div>
        <div className="skeleton skeleton-line-lg" style={{ width: '45%', height: '30px' }} />
        <div className="skeleton skeleton-line" style={{ width: '68%' }} />
      </div>
    ))}
  </div>
);

export const SkeletonTable = ({ rows = 6, cols = 6 }) => (
  <div className="table-card">
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(80px, 1fr))`,
          gap: '1rem',
          paddingBottom: '0.65rem',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        {Array.from({ length: cols }).map((_, c) => (
          <div key={c} className="skeleton skeleton-line" style={{ width: '70%' }} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, minmax(80px, 1fr))`,
            gap: '1rem',
            padding: '0.45rem 0',
          }}
        >
          {Array.from({ length: cols }).map((_, c) => (
            <div
              key={c}
              className="skeleton skeleton-line"
              style={{ width: c === 0 ? '60%' : '82%', height: '16px' }}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const SkeletonRoomDetails = () => (
  <div className="container section">
    <div className="skeleton skeleton-btn" style={{ marginBottom: '1.5rem' }} />
    <div className="details-grid">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="card" style={{ padding: '0.85rem' }}>
          <div className="skeleton" style={{ aspectRatio: '16 / 10', borderRadius: '14px' }} />
        </div>
        <div className="gallery-thumbs">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton" style={{ aspectRatio: '16 / 10', borderRadius: '12px' }} />
          ))}
        </div>
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="skeleton skeleton-line-lg" style={{ width: '55%', height: '30px' }} />
          <div className="skeleton skeleton-line" style={{ width: '95%' }} />
          <div className="skeleton skeleton-line" style={{ width: '85%' }} />
        </div>
      </div>
      <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="skeleton skeleton-line-lg" style={{ width: '60%', height: '28px' }} />
        <div className="skeleton" style={{ height: '46px' }} />
        <div className="skeleton" style={{ height: '46px' }} />
        <div className="skeleton" style={{ height: '90px' }} />
        <div className="skeleton" style={{ height: '48px', borderRadius: '12px' }} />
      </div>
    </div>
  </div>
);

const Loader = ({ type = 'rooms', count = 6, rows = 6, cols = 6 }) => {
  if (type === 'reviews') return <SkeletonReviewGrid count={count} />;
  if (type === 'table') return <SkeletonTable rows={rows} cols={cols} />;
  if (type === 'stats') return <SkeletonStats count={count} />;
  if (type === 'details') return <SkeletonRoomDetails />;
  return <SkeletonRoomGrid count={count} />;
};

export default Loader;
