import React, { useState } from 'react';
import LiveBadge from '../common/LiveBadge';

const RoomGallery = ({ images = [], title = '', status = 'available' }) => {
  const safeImages = images.length > 0 ? images : ['/images/suite-ocean.jpg'];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div>
      {/* Main image wrapped inside a styled card with rounded borders */}
      <div className="card" style={{ padding: '0.85rem' }}>
        <div className="card-image-box" style={{ aspectRatio: '16 / 10' }}>
          <img src={safeImages[activeIndex] || safeImages[0]} alt={title} />
          <div className="badge-overlay">
            <LiveBadge status={status} />
          </div>
        </div>
      </div>

      {safeImages.length > 1 && (
        <div className="gallery-thumbs">
          {safeImages.map((src, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`gallery-thumb-card ${idx === activeIndex ? 'active' : ''}`}
              aria-label={`Photo ${idx + 1}`}
            >
              <img src={src} alt={`${title} ${idx + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default RoomGallery;
