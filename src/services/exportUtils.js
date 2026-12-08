import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';

/**
 * Generates a crisp, multi-page branded PDF supporting BOTH Arabic (RTL) & English (LTR)
 * by rendering a styled off-screen HTML report sheet through html2canvas into jsPDF.
 */
export const exportFinancialPDF = async ({ kpis, transactions, language = 'en', t }) => {
  const isAr = language === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';
  const nowStr = new Date().toLocaleString(isAr ? 'ar-EG' : 'en-US');

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-99999px';
  container.style.top = '0';
  container.style.width = '1040px';
  container.style.background = '#ffffff';
  container.style.color = '#0f172a';
  container.style.padding = '36px';
  container.style.direction = dir;
  container.style.fontFamily = isAr ? "'Cairo', Arial, sans-serif" : "'Inter', Arial, sans-serif";

  const rowsHtml = transactions
    .map((tx) => {
      const desc = isAr ? tx.descriptionAr || tx.description : tx.description;
      const typeLabel = tx.type === 'income' ? t('incomeLabel') : t('expenseLabel');
      const catLabel = t(`cat_${tx.category}`);
      const statusLabel = t(`pay_${tx.status}`);
      const dateStr = new Date(tx.transactionDate || tx.createdAt).toLocaleDateString(
        isAr ? 'ar-EG' : 'en-US'
      );
      const color = tx.type === 'income' ? '#15803d' : '#b91c1c';
      const sign = tx.type === 'income' ? '+' : '-';
      return `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 9px 10px; font-weight: 600;">${tx.invoiceNumber || '-'}</td>
          <td style="padding: 9px 10px;">${dateStr}</td>
          <td style="padding: 9px 10px; color: ${color}; font-weight: 700;">${typeLabel}</td>
          <td style="padding: 9px 10px;">${catLabel}</td>
          <td style="padding: 9px 10px;">${desc}</td>
          <td style="padding: 9px 10px;">${statusLabel}</td>
          <td style="padding: 9px 10px; font-weight: 700; color: ${color};">${sign}$${Number(tx.amount || 0).toLocaleString()}</td>
        </tr>
      `;
    })
    .join('');

  container.innerHTML = `
    <div style="border-bottom: 3px solid #c8a253; padding-bottom: 18px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <div style="font-size: 12px; letter-spacing: 2px; color: #c8a253; font-weight: 700;">AURELIA LUXURY RESORT</div>
        <h1 style="font-size: 26px; margin: 4px 0 0; color: #0d1b2a;">${isAr ? 'التقرير المالي الشامل للفندق' : 'Comprehensive Hotel Financial Report'}</h1>
      </div>
      <div style="text-align: ${isAr ? 'left' : 'right'}; font-size: 12px; color: #475569;">
        <div>${isAr ? 'تاريخ الإصدار:' : 'Generated:'} ${nowStr}</div>
        <div>${isAr ? 'إجمالي المعاملات:' : 'Total Entries:'} ${transactions.length}</div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px;">
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px;">
        <div style="font-size: 12px; color: #64748b;">${t('kpiTotalRevenue')}</div>
        <div style="font-size: 22px; font-weight: 800; color: #15803d; margin-top: 4px;">$${Number(kpis?.totalRevenue || 0).toLocaleString()}</div>
      </div>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px;">
        <div style="font-size: 12px; color: #64748b;">${t('kpiTotalExpenses')}</div>
        <div style="font-size: 22px; font-weight: 800; color: #b91c1c; margin-top: 4px;">$${Number(kpis?.totalExpenses || 0).toLocaleString()}</div>
      </div>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px;">
        <div style="font-size: 12px; color: #64748b;">${t('kpiNetProfit')}</div>
        <div style="font-size: 22px; font-weight: 800; color: #0d1b2a; margin-top: 4px;">$${Number(kpis?.netProfit || 0).toLocaleString()}</div>
      </div>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px;">
        <div style="font-size: 12px; color: #64748b;">${t('kpiTotalTaxes')}</div>
        <div style="font-size: 22px; font-weight: 800; color: #b48d3e; margin-top: 4px;">$${Number(kpis?.totalTaxes || 0).toLocaleString()}</div>
      </div>
    </div>

    <table style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
      <thead>
        <tr style="background: #0d1b2a; color: #ffffff;">
          <th style="padding: 10px; text-align: start;">${t('invoiceNo')}</th>
          <th style="padding: 10px; text-align: start;">${t('dateCol')}</th>
          <th style="padding: 10px; text-align: start;">${t('typeCol')}</th>
          <th style="padding: 10px; text-align: start;">${t('categoryCol')}</th>
          <th style="padding: 10px; text-align: start;">${t('descriptionCol')}</th>
          <th style="padding: 10px; text-align: start;">${t('statusCol')}</th>
          <th style="padding: 10px; text-align: start;">${t('amountCol')}</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div style="margin-top: 22px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between;">
      <span>Aurelia Luxury Resort — Financial Management Department</span>
      <span>${isAr ? 'مستند مالي رسمي' : 'Official Financial Statement'}</span>
    </div>
  `;

  document.body.appendChild(container);
  try {
    const canvas = await html2canvas(container, { scale: 1.4, useCORS: true, backgroundColor: '#ffffff' });
    const imgData = canvas.toDataURL('image/jpeg', 0.86);
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;
    }

    const fileName = `Aurelia_Financial_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
    pdf.save(fileName);
  } finally {
    document.body.removeChild(container);
  }
};

/**
 * Generates a real multi-sheet .xlsx Excel workbook (Summary Sheet + Detailed Transactions Ledger)
 */
export const exportFinancialExcel = ({ kpis, transactions, language = 'en', t }) => {
  const isAr = language === 'ar';

  const summaryRows = [
    { [isAr ? 'المؤشر المالي' : 'Financial Metric']: t('kpiTotalRevenue'), [isAr ? 'القيمة (USD)' : 'Value (USD)']: kpis?.totalRevenue || 0 },
    { [isAr ? 'المؤشر المالي' : 'Financial Metric']: t('kpiTotalExpenses'), [isAr ? 'القيمة (USD)' : 'Value (USD)']: kpis?.totalExpenses || 0 },
    { [isAr ? 'المؤشر المالي' : 'Financial Metric']: t('kpiNetProfit'), [isAr ? 'القيمة (USD)' : 'Value (USD)']: kpis?.netProfit || 0 },
    { [isAr ? 'المؤشر المالي' : 'Financial Metric']: t('profitMargin'), [isAr ? 'القيمة (USD)' : 'Value (USD)']: `${kpis?.profitMargin || 0}%` },
    { [isAr ? 'المؤشر المالي' : 'Financial Metric']: t('kpiTotalTaxes'), [isAr ? 'القيمة (USD)' : 'Value (USD)']: kpis?.totalTaxes || 0 },
    { [isAr ? 'المؤشر المالي' : 'Financial Metric']: t('kpiPendingReceivables'), [isAr ? 'القيمة (USD)' : 'Value (USD)']: kpis?.pendingReceivables || 0 },
  ];

  const ledgerRows = transactions.map((tx) => ({
    [t('invoiceNo')]: tx.invoiceNumber || '-',
    [t('dateCol')]: new Date(tx.transactionDate || tx.createdAt).toISOString().slice(0, 10),
    [t('typeCol')]: tx.type === 'income' ? t('incomeLabel') : t('expenseLabel'),
    [t('categoryCol')]: t(`cat_${tx.category}`),
    [t('descriptionCol')]: isAr ? tx.descriptionAr || tx.description : tx.description,
    [t('methodCol')]: tx.paymentMethod,
    [t('statusCol')]: t(`pay_${tx.status}`),
    [t('amountCol')]: tx.type === 'income' ? tx.amount : -tx.amount,
    [isAr ? 'الضريبة' : 'Tax']: tx.taxAmount || 0,
  }));

  const workbook = XLSX.utils.book_new();
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  const ledgerSheet = XLSX.utils.json_to_sheet(ledgerRows);

  summarySheet['!cols'] = [{ wch: 28 }, { wch: 18 }];
  ledgerSheet['!cols'] = [
    { wch: 14 },
    { wch: 14 },
    { wch: 12 },
    { wch: 18 },
    { wch: 42 },
    { wch: 16 },
    { wch: 12 },
    { wch: 14 },
    { wch: 10 },
  ];

  XLSX.utils.book_append_sheet(workbook, summarySheet, isAr ? 'الملخص المالي' : 'Financial Summary');
  XLSX.utils.book_append_sheet(workbook, ledgerSheet, isAr ? 'سجل المعاملات' : 'Transactions Ledger');

  const fileName = `Aurelia_Financial_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

/**
 * Also provide PDF & Excel exports for Booking Reports!
 */
export const exportBookingsExcel = ({ bookings, language = 'en', t }) => {
  const isAr = language === 'ar';
  const rows = bookings.map((b) => ({
    [t('bookingCode')]: b.bookingCode || '-',
    [isAr ? 'اسم النزيل' : 'Guest Name']: b.guestName || b.userId?.name || '-',
    [isAr ? 'البريد الإلكتروني' : 'Guest Email']: b.guestEmail || b.userId?.email || '-',
    [t('suiteCol')]: isAr ? b.roomId?.titleAr || b.roomId?.title || '-' : b.roomId?.title || '-',
    [t('checkIn')]: new Date(b.checkIn).toISOString().slice(0, 10),
    [t('checkOut')]: new Date(b.checkOut).toISOString().slice(0, 10),
    [t('nights')]: b.nights || 1,
    [t('guestsCol')]: b.guestsCount || 2,
    [t('totalCol')]: b.totalPrice || 0,
    [t('statusCol')]: t(`st_${b.status}`),
    [t('paymentCol')]: t(`pay_${b.paymentStatus}`),
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = Array(11).fill({ wch: 18 });
  XLSX.utils.book_append_sheet(wb, ws, isAr ? 'تقرير الحجوزات' : 'Bookings Report');
  XLSX.writeFile(wb, `Aurelia_Bookings_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
};
