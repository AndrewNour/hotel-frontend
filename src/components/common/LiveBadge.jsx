import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const LiveBadge = ({ status = 'available', className = '' }) => {
  const { t } = useLanguage();

  const labelMap = {
    available: t('availableNow'),
    booked: t('booked'),
    maintenance: t('maintenance'),
  };

  return (
    <span className={`live-badge ${status} ${className}`.trim()}>
      <span className="live-dot" />
      {labelMap[status] || status}
    </span>
  );
};

export default LiveBadge;
