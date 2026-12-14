import { useMemo, useState } from 'react';
import { Download, Plus, Printer, RotateCcw } from 'lucide-react';
import { SECTOR_TEMPLATES } from '../data/patidarData';
import { Language, SectorId, TransactionRecord } from '../types/app';

interface MobileAppHisabProps {
  lang: Language;
  activeSector: SectorId;
  transactions: TransactionRecord[];
  onOpenAddEntry: () => void;
  onOpenReceiptForTx: (tx: TransactionRecord) => void;
  onResetDemo: () => void;
}

function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function MobileAppHisab({
  lang,
  activeSector,
  transactions,
  onOpenAddEntry,
  onOpenReceiptForTx,
  onResetDemo,
}: MobileAppHisabProps) {
  const template = SECTOR_TEMPLATES[activeSector];
  const orgTitle = lang === 'hi' ? template.orgNameHi : template.orgName;
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return transactions;
    return transactions.filter((t) => t.type === filter);
  }, [transactions, filter]);

  const maxChartValue = useMemo(() => {
    return Math.max(...template.monthlySeries.map((s) => Math.max(s.income, s.expense)), 1);
  }, [template.monthlySeries]);

  const handleExportCsv = () => {
    const header = ['Receipt No', 'Date', 'Party Name', 'Purpose', 'Type', 'Mode', 'Amount (INR)'];
    const rows = transactions.map((tx) => [
      tx.receiptNo,
      tx.date,
      `"${(lang === 'hi' ? tx.partyNameHi : tx.partyName).replace(/"/g, '""')}"`,
      `"${(lang === 'hi' ? tx.purposeHi : tx.purpose).replace(/"/g, '""')}"`,
      tx.type,
      tx.mode,
      String(tx.amount),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeSector}_monthly_hisab.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header Action Row */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-display text-lg sm:text-xl font-bold text-[#0B1B36]">
            {lang === 'hi' ? 'मासिक हिसाब व खाता बही' : 'Hisab Ledger & Monthly Reports'}
          </h1>
          <p className="text-xs text-slate-500">{orgTitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddEntry}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl min-h-[40px] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'hi' ? 'नई एंट्री' : 'Add Entry'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1B36] bg-slate-100 hover:bg-slate-200 rounded-xl min-h-[40px] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#142D57] rounded-xl min-h-[40px] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            aria-label="Reset Demo Data"
            className="inline-flex items-center justify-center w-10 h-10 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 6-Month Bar Chart & Monthly Summary Table */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 no-print">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#0B1B36]">
                {lang === 'hi' ? '6-माह आवक-जावक चार्ट' : '6-Month Income vs Expense'}
              </h2>
              <div className="flex items-center gap-3 text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#0B1B36]" />
                  {lang === 'hi' ? 'आवक' : 'In'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#EA580C]" />
                  {lang === 'hi' ? 'खर्च' : 'Out'}
                </span>
              </div>
            </div>

            <div className="mt-5 h-44 flex items-end justify-between gap-2 border-b border-slate-200">
              {template.monthlySeries.map((item) => {
                const incPct = Math.round((item.income / maxChartValue) * 100);
                const expPct = Math.round((item.expense / maxChartValue) * 100);
                return (
                  <div key={item.month} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <div className="w-full flex items-end justify-center gap-1 h-32">
                      <div
                        className="w-3 bg-[#0B1B36] rounded-t"
                        style={{ height: `${Math.max(8, incPct)}%` }}
                      />
                      <div
                        className="w-3 bg-[#EA580C] rounded-t"
                        style={{ height: `${Math.max(6, expPct)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-600 pb-1.5">
                      {lang === 'hi' ? item.monthHi : item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 overflow-x-auto">
            <h2 className="font-display text-sm font-bold text-[#0B1B36] mb-3">
              {lang === 'hi' ? 'मासिक सारांश तालिका' : 'Monthly Summary'}
            </h2>
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-2">{lang === 'hi' ? 'माह' : 'Month'}</th>
                  <th className="py-2 px-2 text-right">{lang === 'hi' ? 'आवक' : 'Income'}</th>
                  <th className="py-2 px-2 text-right">{lang === 'hi' ? 'खर्च' : 'Expense'}</th>
                  <th className="py-2 pl-2 text-right">{lang === 'hi' ? 'बचत' : 'Net'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {template.monthlySeries.map((row) => (
                  <tr key={row.month}>
                    <td className="py-2 pr-2 font-semibold text-[#0B1B36]">
                      {lang === 'hi' ? row.monthHi : row.month}
                    </td>
                    <td className="py-2 px-2 text-right font-mono text-[#15803D] tabular-nums">
                      {formatRupees(row.income)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono text-[#B45309] tabular-nums">
                      {formatRupees(row.expense)}
                    </td>
                    <td className="py-2 pl-2 text-right font-mono font-bold text-[#0B1B36] tabular-nums">
                      {formatRupees(row.income - row.expense)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Itemized Transactions Register */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 no-print">
            <h2 className="font-display text-sm font-bold text-[#0B1B36]">
              {lang === 'hi' ? 'सभी रसीदें व खर्च रजिस्टर' : 'All Entries Register'}
            </h2>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl">
              {(['all', 'income', 'expense'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer min-h-[34px] ${
                    filter === f ? 'bg-white text-[#0B1B36] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {f === 'all'
                    ? lang === 'hi'
                      ? 'सभी'
                      : 'All'
                    : f === 'income'
                      ? lang === 'hi'
                        ? 'आवक'
                        : 'Income'
                      : lang === 'hi'
                        ? 'खर्च'
                        : 'Expense'}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filtered.map((tx) => (
              <div
                key={tx.id}
                className="py-3.5 flex items-center justify-between gap-3 min-h-[60px]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B1B36] truncate">
                    {lang === 'hi' ? tx.partyNameHi : tx.partyName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {tx.receiptNo} · {tx.date} · {tx.mode} · {lang === 'hi' ? tx.purposeHi : tx.purpose}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`font-mono text-sm font-bold tabular-nums ${
                      tx.type === 'income' ? 'text-[#15803D]' : 'text-[#B45309]'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatRupees(tx.amount)}
                  </span>

                  {tx.type === 'income' && (
                    <button
                      type="button"
                      onClick={() => onOpenReceiptForTx(tx)}
                      className="px-2.5 py-1.5 text-xs font-semibold text-[#0B1B36] bg-slate-100 hover:bg-amber-100 rounded-lg cursor-pointer min-h-[36px] no-print"
                    >
                      {lang === 'hi' ? 'रसीद' : 'Receipt'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
