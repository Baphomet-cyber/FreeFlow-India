import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Search,
  Download,
  Calendar,
  CalendarX2,
  RotateCcw,
  Filter
} from 'lucide-react';
import { useTollSystem } from '../context/TollSystemContext';
import { TransactionRecord } from '../types';
import {
  extractDateKeyIST,
  extractDisplayTimeIST,
  formatDateHuman,
  getOffsetISTDateString,
  isDateInRange
} from '../utils/istDate';
import { getAvailableRecordedDates } from '../utils/historicalAnalytics';
import { TransactionDetailModal } from './TransactionDetailModal';

type LedgerDateScope = 'ALL' | 'TODAY' | 'YESTERDAY' | 'LAST7' | 'LAST30' | 'CUSTOM_DATE' | 'CUSTOM_RANGE';

export const TransactionsView: React.FC = () => {
  const {
    transactions,
    exceptions,
    exportTransactionsToCsv,
    setActiveView,
    todayIst,
    dateFilter,
    isHistoricalMode
  } = useTollSystem();

  // Initialize date scope from Dashboard if user navigated here while viewing a historical date
  const [dateScope, setDateScope] = useState<LedgerDateScope>(() => {
    if (!isHistoricalMode) return 'ALL';
    if (dateFilter.preset === 'yesterday') return 'YESTERDAY';
    if (dateFilter.preset === 'last7') return 'LAST7';
    if (dateFilter.preset === 'last30') return 'LAST30';
    if (dateFilter.preset === 'custom_date') return 'CUSTOM_DATE';
    if (dateFilter.preset === 'custom_range') return 'CUSTOM_RANGE';
    return 'ALL';
  });
  const [customStart, setCustomStart] = useState<string>(dateFilter.startDate || todayIst);
  const [customEnd, setCustomEnd] = useState<string>(dateFilter.endDate || todayIst);

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [laneFilter, setLaneFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedTxn, setSelectedTxn] = useState<TransactionRecord | null>(null);

  const availableDates = useMemo(
    () => getAvailableRecordedDates(transactions, exceptions),
    [transactions, exceptions]
  );

  const laneOptions = useMemo(() => {
    const set = new Set<string>([
      'Lane-01 (Northbound Express)',
      'Lane-02 (Northbound Express)',
      'Lane-03 (Heavy Freight Lane)'
    ]);
    transactions.forEach((t) => set.add(t.laneId));
    return Array.from(set);
  }, [transactions]);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => set.add(t.vehicleCategory));
    return Array.from(set);
  }, [transactions]);

  const activeRangeBounds = useMemo((): { start: string; end: string } | null => {
    if (dateScope === 'ALL') return null;
    if (dateScope === 'TODAY') return { start: todayIst, end: todayIst };
    if (dateScope === 'YESTERDAY') {
      const y = getOffsetISTDateString(-1);
      return { start: y, end: y };
    }
    if (dateScope === 'LAST7') return { start: getOffsetISTDateString(-6), end: todayIst };
    if (dateScope === 'LAST30') return { start: getOffsetISTDateString(-29), end: todayIst };
    if (dateScope === 'CUSTOM_DATE') return { start: customStart, end: customStart };
    const minD = customStart <= customEnd ? customStart : customEnd;
    const maxD = customStart <= customEnd ? customEnd : customStart;
    return { start: minD, end: maxD };
  }, [dateScope, todayIst, customStart, customEnd]);

  const filteredTxns = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return transactions.filter((t) => {
      if (activeRangeBounds) {
        const dk = extractDateKeyIST(t.timestamp, t.dateIst);
        if (!isDateInRange(dk, activeRangeBounds.start, activeRangeBounds.end)) {
          return false;
        }
      }
      const matchesSearch =
        !q ||
        t.transactionId.toLowerCase().includes(q) ||
        t.vehicleNumber.toLowerCase().includes(q) ||
        t.fastagId.toLowerCase().includes(q) ||
        t.laneId.toLowerCase().includes(q);
      const matchesLane = laneFilter === 'ALL' || t.laneId === laneFilter;
      const matchesCategory = categoryFilter === 'ALL' || t.vehicleCategory === categoryFilter;
      const matchesStatus = statusFilter === 'ALL' || t.paymentStatus === statusFilter;
      return matchesSearch && matchesLane && matchesCategory && matchesStatus;
    });
  }, [transactions, activeRangeBounds, searchTerm, laneFilter, categoryFilter, statusFilter]);

  const filteredRevenue = useMemo(
    () => filteredTxns.reduce((sum, t) => sum + (t.deductedAmount || 0), 0),
    [filteredTxns]
  );

  const handleResetFilters = () => {
    setDateScope('ALL');
    setSearchTerm('');
    setLaneFilter('ALL');
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Electronic Toll Transaction Ledger & Historical Audit Trail
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
              Module 9 Ledger (IST)
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Complete permanent log of barrier-free toll events across all dates, sensor cross-verification results, and settlements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <div className="bg-slate-950/70 border border-white/10 px-3.5 py-2 rounded-xl text-xs">
            <span className="text-slate-400">Filtered Total: </span>
            <span className="font-mono font-bold text-emerald-400">
              ₹{filteredRevenue.toLocaleString('en-IN')}.00
            </span>
            <span className="text-slate-500 ml-1.5">({filteredTxns.length} txns)</span>
          </div>

          <button
            onClick={() =>
              exportTransactionsToCsv(
                filteredTxns,
                activeRangeBounds
                  ? `${activeRangeBounds.start}_to_${activeRangeBounds.end}`
                  : 'ALL_HISTORY'
              )
            }
            className="flex items-center gap-2 bg-slate-800/60 hover:bg-slate-700/70 text-white px-4 py-2.5 rounded-xl font-semibold text-xs border border-white/10 transition shadow-md cursor-pointer backdrop-blur-md"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export Filtered CSV</span>
          </button>
        </div>
      </div>

      {/* Historical Date Scope + Multi-Attribute Filter Bar */}
      <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-md space-y-3">
        {/* Date Scope Row */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-white/10 text-xs">
            {(
              [
                { id: 'ALL', label: `All Dates (${transactions.length})` },
                { id: 'TODAY', label: 'Today' },
                { id: 'YESTERDAY', label: 'Yesterday' },
                { id: 'LAST7', label: 'Last 7 Days' },
                { id: 'LAST30', label: 'Last 30 Days' },
                { id: 'CUSTOM_DATE', label: 'Custom Date' },
                { id: 'CUSTOM_RANGE', label: 'Date Range' }
              ] as { id: LedgerDateScope; label: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                onClick={() => setDateScope(btn.id)}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  dateScope === btn.id
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {dateScope === 'CUSTOM_DATE' && (
              <div className="flex items-center gap-2 bg-slate-950/75 px-3 py-1.5 rounded-xl border border-blue-500/35">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                <input
                  type="date"
                  value={customStart}
                  max={todayIst}
                  onChange={(e) => {
                    setCustomStart(e.target.value);
                    setCustomEnd(e.target.value);
                  }}
                  className="bg-transparent text-white font-mono text-xs focus:outline-none [color-scheme:dark]"
                />
              </div>
            )}

            {dateScope === 'CUSTOM_RANGE' && (
              <div className="flex items-center gap-2 bg-slate-950/75 px-3 py-1.5 rounded-xl border border-blue-500/35">
                <input
                  type="date"
                  value={customStart}
                  max={customEnd || todayIst}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="bg-slate-900 border border-white/10 rounded px-2 py-0.5 text-white font-mono text-xs [color-scheme:dark]"
                />
                <span className="text-slate-500">–</span>
                <input
                  type="date"
                  value={customEnd}
                  min={customStart}
                  max={todayIst}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="bg-slate-900 border border-white/10 rounded px-2 py-0.5 text-white font-mono text-xs [color-scheme:dark]"
                />
              </div>
            )}

            {availableDates.length > 0 && (
              <select
                value={dateScope === 'CUSTOM_DATE' ? customStart : ''}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setCustomStart(e.target.value);
                  setCustomEnd(e.target.value);
                  setDateScope('CUSTOM_DATE');
                }}
                className="bg-slate-950/70 border border-white/15 text-slate-200 rounded-xl px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-blue-500"
              >
                <option value="" className="bg-slate-900">
                  Recorded Dates ({availableDates.length})
                </option>
                {availableDates.map((d) => (
                  <option key={d.date} value={d.date} className="bg-slate-900">
                    {formatDateHuman(d.date)} ({d.transactionsCount} txns)
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Search + Lane + Category + Payment Status Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <div className="relative lg:col-span-4">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Transaction ID, Vehicle No, FASTag ID..."
              className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={laneFilter}
              onChange={(e) => setLaneFilter(e.target.value)}
              className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL" className="bg-slate-900 text-white">All Toll Lanes</option>
              {laneOptions.map((lane) => (
                <option key={lane} value={lane} className="bg-slate-900 text-white">
                  {lane}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL" className="bg-slate-900 text-white">All Categories</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900 text-white">
                  {cat.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL" className="bg-slate-900 text-white">All Statuses</option>
              <option value="SUCCESS" className="bg-slate-900 text-white">SUCCESS</option>
              <option value="EXEMPTED" className="bg-slate-900 text-white">EXEMPTED</option>
              <option value="INSUFFICIENT_BALANCE" className="bg-slate-900 text-white">INSUFFICIENT BALANCE</option>
              <option value="EXCEPTION" className="bg-slate-900 text-white">EXCEPTION</option>
              <option value="FAILED" className="bg-slate-900 text-white">FAILED</option>
            </select>
          </div>

          <div className="lg:col-span-1 flex justify-end">
            <button
              onClick={handleResetFilters}
              className="w-full flex items-center justify-center gap-1 bg-slate-800/70 hover:bg-slate-700 text-slate-300 border border-white/10 rounded-xl px-2.5 py-2 text-xs font-semibold transition cursor-pointer"
              title="Reset all ledger filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="lg:hidden">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        {filteredTxns.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-2.5">
            <CalendarX2 className="w-10 h-10 text-slate-500 mx-auto" />
            <h3 className="text-sm font-bold text-white">No Historical Transaction Records Found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No stored toll passages match the selected IST date range or filter criteria. Adjust your filters or view All Dates to browse the complete permanent archive.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Show All Stored Records</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 text-[11px] uppercase tracking-wider border-b border-white/10">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Transaction ID & Time (IST)</th>
                  <th className="py-3.5 px-4 font-bold">Vehicle Number (VRN)</th>
                  <th className="py-3.5 px-4 font-bold">Category & Lane</th>
                  <th className="py-3.5 px-4 font-bold">FASTag RFID ID</th>
                  <th className="py-3.5 px-4 font-bold">Verification Fusion</th>
                  <th className="py-3.5 px-4 font-bold">Toll (INR)</th>
                  <th className="py-3.5 px-4 font-bold">Payment Status</th>
                  <th className="py-3.5 px-4 text-right font-bold">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredTxns.map((txn) => {
                  const dateKey = extractDateKeyIST(txn.timestamp, txn.dateIst);
                  const displayTime = extractDisplayTimeIST(txn.timestamp);
                  return (
                    <tr
                      key={txn.transactionId}
                      onClick={() => setSelectedTxn(txn)}
                      className="hover:bg-slate-800/35 transition cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-white flex items-center gap-1.5">
                          <Receipt className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                          <span>{txn.transactionId}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {formatDateHuman(dateKey)} • {displayTime}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-white bg-slate-950/80 px-2 py-0.5 rounded-md border border-white/10 shadow-inner">
                          {txn.vehicleNumber}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-200">
                          {txn.vehicleCategory.replace(/_/g, ' ')}
                        </div>
                        <div className="text-[10px] text-slate-400">{txn.laneId.split(' ')[0]}</div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-cyan-400 font-semibold">
                        {txn.fastagId}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md ${
                            txn.verificationResult === 'MATCH'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : txn.verificationResult === 'MISMATCH'
                              ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {txn.verificationResult}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-sm text-emerald-400">
                        ₹{txn.deductedAmount.toFixed(2)}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md ${
                            txn.paymentStatus === 'SUCCESS' || txn.paymentStatus === 'EXEMPTED'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : txn.paymentStatus === 'INSUFFICIENT_BALANCE'
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-red-500/15 text-red-300 border border-red-500/30'
                          }`}
                        >
                          {txn.paymentStatus}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTxn(txn);
                          }}
                          className="px-2.5 py-1 bg-slate-800/60 hover:bg-slate-700/70 text-slate-200 rounded-lg text-[11px] font-semibold border border-white/10 transition cursor-pointer backdrop-blur-md"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Shared Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={selectedTxn}
        onClose={() => setSelectedTxn(null)}
        onOpenExceptions={() => setActiveView('exceptions')}
      />
    </div>
  );
};
