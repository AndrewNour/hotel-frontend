import React, { useCallback, useEffect, useState } from 'react';
import {
  Wallet,
  FileDown,
  FileSpreadsheet,
  PlusCircle,
  TrendingUp,
  TrendingDown,
  Receipt,
  Clock,
  Trash2,
  CheckCircle2,
  Search,
} from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import { exportFinancialPDF, exportFinancialExcel } from '../../services/exportUtils';
import { SkeletonStats, SkeletonTable } from '../common/Loader';
import Pagination from '../common/Pagination';
import Modal from '../common/Modal';

const INCOME_CATEGORIES = ['room_booking', 'dining', 'spa', 'events', 'other_income'];
const EXPENSE_CATEGORIES = ['salaries', 'maintenance', 'utilities', 'supplies', 'marketing', 'taxes', 'other_expense'];

const FinancialSystem = ({ refreshKey = 0, onFinanceUpdated }) => {
  const { t, isArabic, language } = useLanguage();
  const { showToast } = useToast();

  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 });

  const [filters, setFilters] = useState({
    type: 'all',
    status: 'all',
    search: '',
    fromDate: '',
    toDate: '',
  });

  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingTable, setLoadingTable] = useState(true);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);

  // Add Entry Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    type: 'income',
    category: 'dining',
    description: '',
    amount: '',
    taxAmount: '',
    paymentMethod: 'credit_card',
    status: 'paid',
    transactionDate: new Date().toISOString().slice(0, 10),
  });
  const [saving, setSaving] = useState(false);

  const loadSummary = useCallback(async () => {
    setLoadingSummary(true);
    try {
      const params = {};
      if (filters.fromDate) params.fromDate = filters.fromDate;
      if (filters.toDate) params.toDate = filters.toDate;
      const res = await api.get('/finance/summary', { params });
      setSummary(res.data?.data || null);
    } finally {
      setLoadingSummary(false);
    }
  }, [filters.fromDate, filters.toDate]);

  const loadTransactions = useCallback(async () => {
    setLoadingTable(true);
    try {
      const params = { page, limit: 8 };
      if (filters.type !== 'all') params.type = filters.type;
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.fromDate) params.fromDate = filters.fromDate;
      if (filters.toDate) params.toDate = filters.toDate;

      const res = await api.get('/finance/transactions', { params });
      setTransactions(res.data?.data || []);
      if (res.data?.pagination) setPagination(res.data.pagination);
    } finally {
      setLoadingTable(false);
    }
  }, [page, filters]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary, refreshKey]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions, refreshKey]);

  const fetchAllForExport = async () => {
    const params = { exportAll: 'true' };
    if (filters.type !== 'all') params.type = filters.type;
    if (filters.status !== 'all') params.status = filters.status;
    if (filters.search.trim()) params.search = filters.search.trim();
    if (filters.fromDate) params.fromDate = filters.fromDate;
    if (filters.toDate) params.toDate = filters.toDate;
    const res = await api.get('/finance/transactions', { params });
    return res.data?.data || transactions;
  };

  const handleDownloadPDF = async () => {
    setExportingPdf(true);
    try {
      const allTx = await fetchAllForExport();
      await exportFinancialPDF({
        kpis: summary?.kpis || {},
        transactions: allTx,
        language,
        t,
      });
      showToast(isArabic ? 'تم تحميل التقرير المالي PDF بنجاح' : 'Financial PDF report downloaded!', 'success');
    } catch (err) {
      showToast('PDF export failed', 'error');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadExcel = async () => {
    setExportingExcel(true);
    try {
      const allTx = await fetchAllForExport();
      exportFinancialExcel({
        kpis: summary?.kpis || {},
        transactions: allTx,
        language,
        t,
      });
      showToast(isArabic ? 'تم تحميل ملف Excel المالي بنجاح' : 'Financial Excel workbook downloaded!', 'success');
    } catch (err) {
      showToast('Excel export failed', 'error');
    } finally {
      setExportingExcel(false);
    }
  };

  const handleCreateEntry = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/finance/transactions', {
        ...form,
        description: form.description.trim(),
        descriptionAr: form.description.trim(),
        amount: Number(form.amount),
        taxAmount: Number(form.taxAmount || 0),
      });
      showToast(isArabic ? 'تم حفظ القيد المالي بنجاح' : 'Financial transaction saved!', 'success');
      setModalOpen(false);
      setForm({
        type: 'income',
        category: 'dining',
        description: '',
        amount: '',
        taxAmount: '',
        paymentMethod: 'credit_card',
        status: 'paid',
        transactionDate: new Date().toISOString().slice(0, 10),
      });
      setPage(1);
      loadSummary();
      loadTransactions();
      if (onFinanceUpdated) onFinanceUpdated();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save transaction', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await api.patch(`/finance/transactions/${id}`, { status: 'paid' });
      showToast(isArabic ? 'تم تأكيد السداد' : 'Marked as paid', 'success');
      loadSummary();
      loadTransactions();
      if (onFinanceUpdated) onFinanceUpdated();
    } catch {
      showToast('Update failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await api.delete(`/finance/transactions/${id}`);
      showToast(isArabic ? 'تم حذف القيد المالي' : 'Transaction deleted', 'success');
      loadSummary();
      loadTransactions();
      if (onFinanceUpdated) onFinanceUpdated();
    } catch {
      showToast('Delete failed', 'error');
    }
  };

  const kpis = summary?.kpis || {};
  const cashflow = summary?.monthlyCashflow || [];
  const maxBar = Math.max(1, ...cashflow.flatMap((c) => [c.income || 0, c.expense || 0]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header with PDF + Excel + Add Financial Entry buttons */}
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="serif-heading" style={{ fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Wallet size={24} color="var(--gold)" /> {t('financeTitle')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t('financeDesc')}</p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-danger" onClick={handleDownloadPDF} disabled={exportingPdf}>
            <FileDown size={16} />
            <span>{exportingPdf ? t('exportingReport') : t('downloadPDF')}</span>
          </button>

          <button type="button" className="btn btn-emerald" onClick={handleDownloadExcel} disabled={exportingExcel}>
            <FileSpreadsheet size={16} />
            <span>{exportingExcel ? t('exportingReport') : t('downloadExcel')}</span>
          </button>

          <button type="button" className="btn btn-gold" onClick={() => setModalOpen(true)}>
            <PlusCircle size={16} />
            <span>{t('addTransaction')}</span>
          </button>
        </div>
      </div>

      {/* Financial KPI Cards */}
      {loadingSummary ? (
        <SkeletonStats count={4} />
      ) : (
        <div className="stats-grid" style={{ marginBottom: 0 }}>
          <div className="stat-card">
            <div className="stat-card-top">
              <span>{t('kpiTotalRevenue')}</span>
              <div className="stat-icon-box" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                <TrendingUp size={20} />
              </div>
            </div>
            <div className="stat-value" style={{ color: 'var(--emerald)' }}>
              ${Number(kpis.totalRevenue || 0).toLocaleString()}
            </div>
            <div className="stat-sub">{t('kpiTotalTaxes')}: ${Number(kpis.totalTaxes || 0).toLocaleString()}</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>{t('kpiTotalExpenses')}</span>
              <div className="stat-icon-box" style={{ background: 'var(--rose-soft)', color: 'var(--rose)' }}>
                <TrendingDown size={20} />
              </div>
            </div>
            <div className="stat-value" style={{ color: 'var(--rose)' }}>
              ${Number(kpis.totalExpenses || 0).toLocaleString()}
            </div>
            <div className="stat-sub">{t('pay_refunded')}: ${Number(kpis.refundedAmount || 0).toLocaleString()}</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>{t('kpiNetProfit')}</span>
              <div className="stat-icon-box" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
                <Receipt size={20} />
              </div>
            </div>
            <div className="stat-value" style={{ color: 'var(--gold)' }}>
              ${Number(kpis.netProfit || 0).toLocaleString()}
            </div>
            <div className="stat-sub">{t('profitMargin')}: {kpis.profitMargin || 0}%</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span>{t('kpiPendingReceivables')}</span>
              <div className="stat-icon-box" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}>
                <Clock size={20} />
              </div>
            </div>
            <div className="stat-value">${Number(kpis.pendingReceivables || 0).toLocaleString()}</div>
            <div className="stat-sub">{kpis.transactionsCount || 0} {isArabic ? 'عملية مالية' : 'entries recorded'}</div>
          </div>
        </div>
      )}

      {/* Monthly Cashflow Visual Chart + Category Summary */}
      <div className="form-grid-2">
        <div className="card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{t('cashflowChart')}</h3>
            <div style={{ display: 'flex', gap: '0.85rem', fontSize: '0.78rem', fontWeight: 600 }}>
              <span style={{ color: 'var(--gold)' }}>● {t('incomeLabel')}</span>
              <span style={{ color: 'var(--rose)' }}>● {t('expenseLabel')}</span>
            </div>
          </div>
          <div className="chart-bars-container">
            {cashflow.map((item) => (
              <div className="chart-bar-group" key={item.month}>
                <div className="chart-bar-pair">
                  <div
                    className="chart-bar income"
                    style={{ height: `${Math.max(8, Math.round((item.income / maxBar) * 145))}px` }}
                    title={`${t('incomeLabel')}: $${item.income.toLocaleString()}`}
                  />
                  <div
                    className="chart-bar expense"
                    style={{ height: `${Math.max(8, Math.round((item.expense / maxBar) * 145))}px` }}
                    title={`${t('expenseLabel')}: $${item.expense.toLocaleString()}`}
                  />
                </div>
                <div className="chart-label">{item.month}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: '1.35rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.9rem' }}>
            {isArabic ? 'توزيع الإيرادات والمصروفات حسب القسم' : 'Department Revenue & Expense Breakdown'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.86rem' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--emerald)', marginBottom: '0.5rem' }}>{t('incomeLabel')}</div>
              {(summary?.incomeByCategory || []).map((c) => (
                <div key={c.category} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span>{t(`cat_${c.category}`)}</span>
                  <strong>${Number(c.amount).toLocaleString()}</strong>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--rose)', marginBottom: '0.5rem' }}>{t('expenseLabel')}</div>
              {(summary?.expenseByCategory || []).map((c) => (
                <div key={c.category} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span>{t(`cat_${c.category}`)}</span>
                  <strong>${Number(c.amount).toLocaleString()}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Filters for Financial Ledger */}
      <div className="filter-bar-card" style={{ marginBottom: 0 }}>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <Search
            size={15}
            style={{ position: 'absolute', top: '50%', insetInlineStart: '0.85rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => {
              setFilters((p) => ({ ...p, search: e.target.value }));
              setPage(1);
            }}
            placeholder={isArabic ? 'بحث برقم الفاتورة أو البيان...' : 'Search invoice # or description...'}
            style={{ width: '100%', paddingInlineStart: '2.35rem' }}
          />
        </div>

        <select
          value={filters.type}
          onChange={(e) => {
            setFilters((p) => ({ ...p, type: e.target.value }));
            setPage(1);
          }}
        >
          <option value="all">{t('allTypes')}</option>
          <option value="income">{t('incomeLabel')}</option>
          <option value="expense">{t('expenseLabel')}</option>
        </select>

        <select
          value={filters.status}
          onChange={(e) => {
            setFilters((p) => ({ ...p, status: e.target.value }));
            setPage(1);
          }}
        >
          <option value="all">{t('allStatuses')}</option>
          <option value="paid">{t('pay_paid')}</option>
          <option value="pending">{t('pay_pending')}</option>
          <option value="refunded">{t('pay_refunded')}</option>
        </select>

        <input
          type="date"
          value={filters.fromDate}
          onChange={(e) => {
            setFilters((p) => ({ ...p, fromDate: e.target.value }));
            setPage(1);
          }}
          title="From Date"
        />
        <input
          type="date"
          value={filters.toDate}
          onChange={(e) => {
            setFilters((p) => ({ ...p, toDate: e.target.value }));
            setPage(1);
          }}
          title="To Date"
        />
      </div>

      {/* Paginated Financial Transactions Table */}
      {loadingTable ? (
        <SkeletonTable rows={6} cols={8} />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('invoiceNo')}</th>
                  <th>{t('dateCol')}</th>
                  <th>{t('typeCol')}</th>
                  <th>{t('categoryCol')}</th>
                  <th>{t('descriptionCol')}</th>
                  <th>{t('statusCol')}</th>
                  <th>{t('amountCol')}</th>
                  <th>{t('actionsCol')}</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td style={{ fontWeight: 700, color: 'var(--gold)' }}>{tx.invoiceNumber}</td>
                    <td>{new Date(tx.transactionDate || tx.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-pill ${tx.type}`}>
                        {tx.type === 'income' ? t('incomeLabel') : t('expenseLabel')}
                      </span>
                    </td>
                    <td>{t(`cat_${tx.category}`)}</td>
                    <td style={{ maxWidth: '280px' }}>{isArabic ? tx.descriptionAr || tx.description : tx.description}</td>
                    <td>
                      <span className={`status-pill ${tx.status}`}>{t(`pay_${tx.status}`)}</span>
                    </td>
                    <td style={{ fontWeight: 800, color: tx.type === 'income' ? 'var(--emerald)' : 'var(--rose)' }}>
                      {tx.type === 'income' ? '+' : '-'}${Number(tx.amount || 0).toLocaleString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        {tx.status === 'pending' && (
                          <button type="button" className="btn btn-emerald btn-sm" onClick={() => handleMarkPaid(tx._id)} title={t('markPaid')}>
                            <CheckCircle2 size={14} />
                          </button>
                        )}
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(tx._id)} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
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
        </div>
      )}

      {/* Add Financial Transaction Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t('addTransaction')}>
        <form onSubmit={handleCreateEntry} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label>{t('typeCol')}</label>
              <select
                value={form.type}
                onChange={(e) => {
                  const newType = e.target.value;
                  setForm((p) => ({
                    ...p,
                    type: newType,
                    category: newType === 'income' ? 'dining' : 'salaries',
                  }));
                }}
              >
                <option value="income">{t('incomeLabel')}</option>
                <option value="expense">{t('expenseLabel')}</option>
              </select>
            </div>

            <div className="form-group">
              <label>{t('categoryCol')}</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {(form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                  <option key={cat} value={cat}>
                    {t(`cat_${cat}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>{t('descriptionCol')}</label>
            <input
              type="text"
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder={t('descriptionPlaceholder')}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>{t('amountCol')} ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.amount}
                onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label>{isArabic ? 'الضريبة ($)' : 'Tax ($)'}</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.taxAmount}
                onChange={(e) => setForm((p) => ({ ...p, taxAmount: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>{t('methodCol')}</label>
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
              >
                <option value="credit_card">{t('creditCard')}</option>
                <option value="bank_transfer">{t('bankTransfer')}</option>
                <option value="online">{t('onlinePay')}</option>
                <option value="cash">{t('cashPay')}</option>
              </select>
            </div>

            <div className="form-group">
              <label>{t('dateCol')}</label>
              <input
                type="date"
                value={form.transactionDate}
                onChange={(e) => setForm((p) => ({ ...p, transactionDate: e.target.value }))}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-gold" disabled={saving}>
            {saving ? '...' : t('saveEntry')}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default FinancialSystem;
