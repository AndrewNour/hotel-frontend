import React from 'react';
import { DollarSign, TrendingUp, CalendarClock, BedDouble } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SkeletonStats } from '../common/Loader';

const Stats = ({ bookingSummary, financeKpis, loading }) => {
  const { t } = useLanguage();

  if (loading) return <SkeletonStats count={4} />;

  const cards = [
    {
      label: t('kpiTotalRevenue'),
      value: `$${Number(financeKpis?.totalRevenue || 0).toLocaleString()}`,
      sub: `${t('kpiTotalTaxes')}: $${Number(financeKpis?.totalTaxes || 0).toLocaleString()}`,
      icon: DollarSign,
      bg: 'var(--emerald-soft)',
      color: 'var(--emerald)',
    },
    {
      label: t('kpiNetProfit'),
      value: `$${Number(financeKpis?.netProfit || 0).toLocaleString()}`,
      sub: `${t('profitMargin')}: ${financeKpis?.profitMargin || 0}%`,
      icon: TrendingUp,
      bg: 'var(--gold-soft)',
      color: 'var(--gold)',
    },
    {
      label: t('kpiUpcomingArrivals'),
      value: bookingSummary?.upcomingCount || 0,
      sub: `${t('kpiTotalBookings')}: ${bookingSummary?.totalBookings || 0}`,
      icon: CalendarClock,
      bg: 'var(--blue-soft)',
      color: 'var(--blue)',
    },
    {
      label: t('kpiOccupancyRate'),
      value: `${bookingSummary?.occupancyRate || 0}%`,
      sub: `${bookingSummary?.availableRooms || 0} ${t('availableNow')} / ${bookingSummary?.totalRooms || 0}`,
      icon: BedDouble,
      bg: 'var(--amber-soft)',
      color: 'var(--amber)',
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((c, idx) => {
        const Icon = c.icon;
        return (
          <div className="stat-card" key={idx}>
            <div className="stat-card-top">
              <span>{c.label}</span>
              <div className="stat-icon-box" style={{ background: c.bg, color: c.color }}>
                <Icon size={20} />
              </div>
            </div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-sub">{c.sub}</div>
          </div>
        );
      })}
    </div>
  );
};

export default Stats;
