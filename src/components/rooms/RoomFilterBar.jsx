import React from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const RoomFilterBar = ({ filters, onChange, onReset }) => {
  const { t } = useLanguage();

  return (
    <div className="filter-bar-card">
      <div style={{ position: 'relative', flex: '1 1 230px' }}>
        <Search
          size={16}
          style={{
            position: 'absolute',
            top: '50%',
            insetInlineStart: '0.85rem',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)',
          }}
        />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
          placeholder={t('searchPlaceholder')}
          style={{ width: '100%', paddingInlineStart: '2.4rem' }}
        />
      </div>

      <select value={filters.type} onChange={(e) => onChange('type', e.target.value)}>
        <option value="all">{t('allTypes')}</option>
        <option value="suite">{t('typeSuite')}</option>
        <option value="penthouse">{t('typePenthouse')}</option>
        <option value="villa">{t('typeVilla')}</option>
        <option value="executive">{t('typeExecutive')}</option>
        <option value="deluxe">{t('typeDeluxe')}</option>
      </select>

      <select value={filters.status} onChange={(e) => onChange('status', e.target.value)}>
        <option value="all">{t('allStatuses')}</option>
        <option value="available">{t('availableNow')}</option>
        <option value="booked">{t('booked')}</option>
        <option value="maintenance">{t('maintenance')}</option>
      </select>

      <select value={filters.sort} onChange={(e) => onChange('sort', e.target.value)}>
        <option value="featured">{t('sortFeatured')}</option>
        <option value="price_asc">{t('sortPriceAsc')}</option>
        <option value="price_desc">{t('sortPriceDesc')}</option>
        <option value="rating">{t('sortRating')}</option>
      </select>

      <button type="button" className="btn btn-outline btn-sm" onClick={onReset}>
        <RotateCcw size={14} />
        <span>{t('clearFilters')}</span>
      </button>
    </div>
  );
};

export default RoomFilterBar;
