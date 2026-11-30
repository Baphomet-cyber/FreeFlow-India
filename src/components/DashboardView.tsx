import React, { useState, useMemo } from 'react';
import {
  Car,
  CheckCircle,
  AlertTriangle,
  IndianRupee,
  Clock,
  Radio,
  Eye,
  TrendingUp,
  ArrowUpRight,
  ShieldAlert,
  Zap,
  Play,
  FileCheck,
  History,
  Search,
  Download,
  CalendarX2,
  BarChart3,
  ArrowLeft,
  XCircle,
  Filter
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import { useTollSystem } from '../context/TollSystemContext';
import { TransactionRecord } from '../types';
import {
  computeDateRangeAnalytics,
  getAvailableRecordedDates
} from '../utils/historicalAnalytics';
import {
  formatDateRangeHuman,
  formatDateHuman,
  extractDisplayTimeIST,
  extractDateKeyIST
} from '../utils/istDate';
import { DateFilterBar } from './DateFilterBar';
import { DateComparisonPanel } from './DateComparisonPanel';
import { TransactionDetailModal } from './TransactionDetailModal';

export const DashboardView: React.FC = () => {
  const {
    transactions,
    exceptions,
    setActiveView,
    toggleContinuousTraffic,
    isContinuousTrafficRunning,
    todayIst,
    dateFilter,
    isHistoricalMode,
    selectDatePreset,
    setCustomSingleDate,
    setCustomDateRange,
    resetToLiveToday,
    exportTransactionsToCsv
  } = useTollSystem();

  // UI States
  const [showComparison, setShowComparison] = useState<boolean>(false);
  const [chartMode, setChartMode] = useState<'auto' | 'hourly' | 'daily'>('auto');
  const [chartMetric, setChartMetric] = useState<'vehicles' | 'revenue'>('vehicles');

  // Inline Transaction Search & Filters on Control Dashboard
  const [txnSearch, setTxnSearch] = useState<string>('');
  const [laneFilter, setLaneFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedTxn, setSelectedTxn] = useState<TransactionRecord | null>(null);

  // Available dates that genuinely exist in persistent storage (zero fabricated dates)
  const availableDates = useMemo(
    () => getAvailableRecordedDates(transactions, exceptions),
    [transactions, exceptions]
  );

  // Compute 100% genuine date-filtered analytics
  const analytics = useMemo(
    () =>
      computeDateRangeAnalytics(
        transactions,
        exceptions,
        dateFilter.startDate,
        dateFilter.endDate
      ),
    [transactions, exceptions, dateFilter.startDate, dateFilter.endDate]
  );

  const selectedRangeLabel = formatDateRangeHuman(dateFilter.startDate, dateFilter.endDate);

  // Unique lane and category options from filtered transactions (plus standard lanes)
  const laneOptions = useMemo(() => {
    const set = new Set<string>([
      'Lane-01 (Northbound Express)',
      'Lane-02 (Northbound Express)',
      'Lane-03 (Heavy Freight Lane)'
    ]);
    analytics.filteredTransactions.forEach((t) => set.add(t.laneId));
    return Array.from(set);
  }, [analytics.filteredTransactions]);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    analytics.filteredTransactions.forEach((t) => set.add(t.vehicleCategory));
    return Array.from(set);
  }, [analytics.filteredTransactions]);

  // Filtered transaction list for the dashboard feed (scoped strictly to the selected date/range)
  const visibleTransactions = useMemo(() => {
    const q = txnSearch.trim().toLowerCase();
    return analytics.filteredTransactions.filter((t) => {
      const matchesSearch =
        !q ||
        t.vehicleNumber.toLowerCase().includes(q) ||
        t.fastagId.toLowerCase().includes(q) ||
        t.transactionId.toLowerCase().includes(q);
      const matchesLane = laneFilter === 'ALL' || t.laneId === laneFilter;
      const matchesCategory = categoryFilter === 'ALL' || t.vehicleCategory === categoryFilter;
      const matchesStatus = statusFilter === 'ALL' || t.paymentStatus === statusFilter;
      return matchesSearch && matchesLane && matchesCategory && matchesStatus;
    });
  }, [analytics.filteredTransactions, txnSearch, laneFilter, categoryFilter, statusFilter]);

  // Exceptions list for the dashboard panel (scoped strictly to selected date/range)
  const visibleExceptions = useMemo(() => {
    if (!isHistoricalMode) {
      return analytics.filteredExceptions.filter(
        (e) => e.status === 'Pending' || e.status === 'Under Review'
      );
    }
    return analytics.filteredExceptions;
  }, [analytics.filteredExceptions, isHistoricalMode]);

  // Pie chart data — strictly real counts (NO fake || 1 fallback)
  const pieData = useMemo(() => {
    return [
      { name: 'Success (FASTag)', value: analytics.successfulFastagTxns, color: '#22c55e' },
      { name: 'Exceptions (Review)', value: analytics.exceptionTxns, color: '#f59e0b' },
      { name: 'Failed / Low Bal', value: analytics.failedTxns, color: '#ef4444' }
    ].filter((slice) => slice.value > 0);
  }, [analytics.successfulFastagTxns, analytics.exceptionTxns, analytics.failedTxns]);

  const pieLegend = [
    { name: 'Success (FASTag)', value: analytics.successfulFastagTxns, color: '#22c55e' },
    { name: 'Exceptions (Review)', value: analytics.exceptionTxns, color: '#f59e0b' },
    { name: 'Failed / Low Bal', value: analytics.failedTxns, color: '#ef4444' }
  ];

  // Determine whether main trend chart displays hourly or daily data
  const effectiveChartView: 'hourly' | 'daily' =
    chartMode === 'auto' ? (analytics.isSingleDay ? 'hourly' : 'daily') : chartMode;

  const trendChartData =
    effectiveChartView === 'hourly'
      ? analytics.hourlyDistribution.map((h) => ({
          label: h.hour,
          vehicles: h.vehicles,
          revenue: h.revenue
        }))
      : analytics.dailyDistribution.map((d) => ({
          label: d.label,
          date: d.date,
          vehicles: d.vehicles,
          revenue: d.revenue
        }));

  const hasActiveTxnFilters =
    txnSearch.trim() !== '' ||
    laneFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const daysWithRecordsInRange = useMemo(
    () => analytics.dailyDistribution.filter((d) => d.vehicles > 0 || d.exceptions > 0),
    [analytics.dailyDistribution]
  );

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header & Quick Action Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              FreeFlow Multi-Lane Toll Operations Command
            </h2>
            {isHistoricalMode ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/35">
                <History className="w-3.5 h-3.5" />
                Historical Data Mode
              </span>
            ) : (
              <span className="status-pill text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#22c55e]" />
                Barrier-Free MLFF Active
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 mt-1">
            {isHistoricalMode
              ? `Inspecting archived barrier-free toll telemetry and settlement records for ${selectedRangeLabel} (IST).`
              : 'Real-time multi-sensor telemetry, automatic identity verification, and exception management.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            id="dash-btn-simulate"
            onClick={() => setActiveView('live-gantry')}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-lg shadow-blue-500/25 cursor-pointer border border-white/10"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Live Gantry</span>
          </button>

          <button
            id="dash-btn-toggle-traffic"
            onClick={toggleContinuousTraffic}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs border transition cursor-pointer backdrop-blur-md ${
              isContinuousTrafficRunning
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                : 'bg-slate-800/50 text-slate-200 border-white/10 hover:bg-slate-700/60'
            }`}
          >
            <Zap
              className={`w-4 h-4 ${
                isContinuousTrafficRunning ? 'text-amber-400 animate-pulse' : 'text-blue-400'
              }`}
            />
            <span>
              {isContinuousTrafficRunning ? 'Stop Traffic Generator' : 'Auto Traffic Generator'}
            </span>
          </button>

          <button
            id="dash-btn-tests"
            onClick={() => setActiveView('test-suite')}
            className="flex items-center gap-1.5 bg-slate-800/50 hover:bg-slate-700/60 text-slate-200 border border-white/10 px-3.5 py-2.5 rounded-xl font-semibold text-xs transition cursor-pointer backdrop-blur-md"
          >
            <FileCheck className="w-4 h-4 text-cyan-400" />
            <span>12 Test Cases</span>
          </button>
        </div>
      </div>

      {/* 1. Date Filter Component (Below Main Header, Above Dashboard Statistics) */}
      <DateFilterBar
        todayIst={todayIst}
        dateFilter={dateFilter}
        isHistoricalMode={isHistoricalMode}
        availableDates={availableDates}
        onSelectPreset={selectDatePreset}
        onChangeSingleDate={setCustomSingleDate}
        onChangeDateRange={setCustomDateRange}
        onBackToLive={resetToLiveToday}
        showComparison={showComparison}
        onToggleComparison={() => setShowComparison((prev) => !prev)}
      />

      {/* Explicit Historical Mode Context Banner */}
      {isHistoricalMode && (
        <div
          id="historical-mode-banner"
          className="bg-amber-500/10 backdrop-blur-xl border border-amber-500/35 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-start sm:items-center gap-2.5 text-amber-200">
            <History className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Historical Records Active:</strong> Displaying stored database records for{' '}
              <strong className="text-white">{selectedRangeLabel} (IST)</strong>.{' '}
              {dateFilter.endDate < todayIst
                ? 'Live telemetry from today is excluded from this historical view and continues recording separately.'
                : 'Showing multi-day historical archive range up to today (IST).'}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {analytics.totalPassages > 0 && (
              <button
                onClick={() =>
                  exportTransactionsToCsv(
                    analytics.filteredTransactions,
                    `${dateFilter.startDate}_to_${dateFilter.endDate}`
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/70 hover:bg-slate-800 text-slate-200 border border-white/15 font-semibold transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export Period CSV</span>
              </button>
            )}
            <button
              onClick={resetToLiveToday}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition cursor-pointer shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Live</span>
            </button>
          </div>
        </div>
      )}

      {/* Optional Date-to-Date Comparison Panel */}
      {showComparison && (
        <DateComparisonPanel
          todayIst={todayIst}
          transactions={transactions}
          exceptions={exceptions}
          availableDates={availableDates}
          onClose={() => setShowComparison(false)}
        />
      )}

      {/* KPI Cards Grid (Filtered Strictly by Selected Date / Range) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Toll Revenue */}
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden shadow-lg shadow-black/20 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Toll Revenue Collected
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">
              ₹{analytics.totalRevenue.toLocaleString('en-IN')}.00
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-1 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>
                {isHistoricalMode
                  ? `Archived NETC Clearing (${selectedRangeLabel})`
                  : 'Live NETC FASTag Clearing (Today IST)'}
              </span>
            </div>
          </div>
        </div>

        {/* Total Vehicles Processed */}
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden shadow-lg shadow-black/20 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Passages
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-sm">
              <Car className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">
              {analytics.totalPassages} Passages
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 font-medium">
              {analytics.totalPassages > 0 ? (
                <>
                  <span className="text-emerald-400 font-semibold">
                    {analytics.settlementSuccessRatePct}% Settled
                  </span>
                  <span>•</span>
                  <span>{analytics.successfulFastagTxns} Passed</span>
                </>
              ) : (
                <span>No passages recorded in period</span>
              )}
            </div>
          </div>
        </div>

        {/* Active Exceptions / Historical Incidents */}
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden shadow-lg shadow-black/20 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {isHistoricalMode ? 'Historical Incidents' : 'Active Exceptions'}
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-sm">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-amber-300 tracking-tight">
              {analytics.totalExceptions} Incidents
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 mt-1 font-medium">
              <span>
                {analytics.pendingExceptions} Pending • {analytics.resolvedExceptions} Resolved
              </span>
              <button
                onClick={() => setActiveView('exceptions')}
                className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-0.5 cursor-pointer"
              >
                Review <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Average Processing Latency */}
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden shadow-lg shadow-black/20 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Avg Processing Time
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-sm">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">
              {analytics.avgProcessingTimeMs !== null ? `${analytics.avgProcessingTimeMs} ms` : '— ms'}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-purple-300 mt-1 font-semibold">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_6px_#c084fc]" />
              <span>
                {analytics.avgProcessingTimeMs !== null
                  ? 'Target < 350ms (MLFF Compliant)'
                  : 'Awaiting passage telemetry'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sensor Fusion Reliability Indicators (Filtered by Selected Date) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center gap-3 shadow-md shadow-black/10">
          <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 flex-shrink-0 shadow-sm">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">FASTag RFID Detection Rate</div>
            <div className="text-lg font-extrabold text-white">
              {analytics.rfidDetectionRatePct !== null ? `${analytics.rfidDetectionRatePct}%` : '—'}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {analytics.totalPassages > 0
                ? `${analytics.rfidDetectedCount}/${analytics.totalPassages} EPC Gen2 tag reads`
                : 'No RFID reads in selected period'}
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center gap-3 shadow-md shadow-black/10">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0 shadow-sm">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">ANPR Optical Recognition Accuracy</div>
            <div className="text-lg font-extrabold text-white">
              {analytics.anprAccuracyPct !== null ? `${analytics.anprAccuracyPct}%` : '—'}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {analytics.totalPassages > 0
                ? `${analytics.anprSuccessCount}/${analytics.totalPassages} clean • ${analytics.anprFailureCount} OCR fail`
                : 'No optical captures in selected period'}
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center gap-3 shadow-md shadow-black/10">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0 shadow-sm">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Toll Evasion & Fraud Interception</div>
            <div className="text-lg font-extrabold text-emerald-400">
              {analytics.totalPassages === 0
                ? '—'
                : analytics.fraudAndEvasionCount > 0
                ? `${analytics.fraudInterceptedPct}% (${analytics.fraudAndEvasionCount} Caught)`
                : '0 Evasion Events'}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {analytics.fraudAndEvasionCount > 0
                ? 'Tag-Plate Mismatch & Missing Auto-Diverted'
                : 'All passages verified cleanly'}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Peak Vehicle Volume & Trend Chart (Real Hourly or Daily Data) */}
        <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">
                Peak Vehicle Volume & Revenue Trend
              </h3>
              <p className="text-xs text-slate-400">
                {effectiveChartView === 'hourly'
                  ? `Hourly IST traffic distribution (00:00–23:00) for ${selectedRangeLabel}`
                  : `Daily throughput & toll collection across ${selectedRangeLabel}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {analytics.peakHour && (
                <span className="text-[11px] font-mono bg-blue-500/15 text-blue-300 border border-blue-500/30 px-2.5 py-1 rounded-lg font-semibold">
                  Peak: {analytics.peakHour.hour} IST ({analytics.peakHour.vehicles})
                </span>
              )}

              {/* Metric toggle: Vehicles vs Revenue */}
              <div className="flex items-center bg-slate-950/70 p-0.5 rounded-lg border border-white/10 text-[11px]">
                <button
                  onClick={() => setChartMetric('vehicles')}
                  className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                    chartMetric === 'vehicles'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Vehicles
                </button>
                <button
                  onClick={() => setChartMetric('revenue')}
                  className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                    chartMetric === 'revenue'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Revenue (₹)
                </button>
              </div>

              {/* Granularity toggle when viewing multi-day range */}
              {!analytics.isSingleDay && (
                <div className="flex items-center bg-slate-950/70 p-0.5 rounded-lg border border-white/10 text-[11px]">
                  <button
                    onClick={() => setChartMode('daily')}
                    className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                      effectiveChartView === 'daily'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Daily
                  </button>
                  <button
                    onClick={() => setChartMode('hourly')}
                    className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                      effectiveChartView === 'hourly'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Hourly
                  </button>
                </div>
              )}

              <span
                className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
                  isHistoricalMode
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                }`}
              >
                {isHistoricalMode ? 'Historical' : 'Live Feed'}
              </span>
            </div>
          </div>

          {analytics.totalPassages > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={trendChartData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis
                    dataKey="label"
                    stroke="#64748b"
                    fontSize={10}
                    interval={effectiveChartView === 'hourly' ? 2 : 'preserveStartEnd'}
                  />
                  <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.92)',
                      backdropFilter: 'blur(12px)',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) =>
                      chartMetric === 'revenue'
                        ? [`₹${Number(value).toLocaleString('en-IN')}`, 'Toll Revenue']
                        : [value, 'Vehicles']
                    }
                  />
                  <Bar
                    dataKey={chartMetric}
                    name={chartMetric === 'revenue' ? 'Revenue (₹)' : 'Vehicles'}
                    fill={chartMetric === 'revenue' ? '#10b981' : '#3b82f6'}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center bg-slate-950/35 rounded-xl border border-dashed border-white/10 p-6">
              <CalendarX2 className="w-9 h-9 text-slate-500 mb-2.5" />
              <p className="text-sm font-bold text-slate-200">
                No traffic records found for {selectedRangeLabel}
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                {isHistoricalMode
                  ? 'No barrier-free passages were stored in the database on this date. Pick another date or select one from Stored Dates above.'
                  : 'No vehicles have passed the gantry yet today (IST). Launch Live Gantry or enable Auto Traffic Generator to start recording.'}
              </p>
            </div>
          )}
        </div>

        {/* Transaction Distribution Donut Chart */}
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div>
            <h3 className="text-sm font-bold text-white">Settlement Status Breakdown</h3>
            <p className="text-xs text-slate-400">
              Distribution of successful, exception & failed passages
            </p>
          </div>

          {pieData.length > 0 ? (
            <div className="h-48 relative flex items-center justify-center my-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.92)',
                      backdropFilter: 'blur(12px)',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-center my-2 bg-slate-950/35 rounded-xl border border-dashed border-white/10 px-4">
              <BarChart3 className="w-7 h-7 text-slate-600 mb-2" />
              <span className="text-xs font-semibold text-slate-300">No settlement data</span>
              <span className="text-[11px] text-slate-500 mt-0.5">0 transactions in selected period</span>
            </div>
          )}

          <div className="space-y-1.5 text-xs">
            {pieLegend.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-slate-300">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.name}</span>
                </div>
                <span className="font-bold font-mono text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Date-Wise Historical Analytics Summary Strip (All 8 Required Metrics) */}
      <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-400" />
              <span>Date-Wise Operational Analytics Breakdown ({selectedRangeLabel})</span>
            </h3>
            <p className="text-xs text-slate-400">
              Complete IST-aligned summary of FASTag settlements, failures, ANPR OCR errors, and fraud interceptions.
            </p>
          </div>
          <button
            onClick={() => setShowComparison((prev) => !prev)}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer self-start sm:self-auto"
          >
            {showComparison ? 'Close Date Comparison' : 'Compare With Another Date →'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-950/55 border border-white/10 rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Successful FASTag Txns</div>
            <div className="text-lg font-extrabold text-emerald-400 font-mono mt-0.5">
              {analytics.successfulFastagTxns}
            </div>
            <div className="text-[10px] text-slate-500">
              {analytics.exemptedTxns > 0 ? `Includes ${analytics.exemptedTxns} exempted` : 'Auto-cleared via NETC'}
            </div>
          </div>

          <div className="bg-slate-950/55 border border-white/10 rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Failed / Low-Balance Txns</div>
            <div className="text-lg font-extrabold text-red-400 font-mono mt-0.5">
              {analytics.failedTxns}
            </div>
            <div className="text-[10px] text-slate-500">Insufficient balance or bank fail</div>
          </div>

          <div className="bg-slate-950/55 border border-white/10 rounded-xl p-3">
            <div className="text-[11px] text-slate-400">ANPR Recognition Failures</div>
            <div className="text-lg font-extrabold text-amber-300 font-mono mt-0.5">
              {analytics.anprFailureCount}
            </div>
            <div className="text-[10px] text-slate-500">OCR fail / low-confidence frames</div>
          </div>

          <div className="bg-slate-950/55 border border-white/10 rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Exception & Fraud Records</div>
            <div className="text-lg font-extrabold text-orange-300 font-mono mt-0.5">
              {analytics.totalExceptions}
            </div>
            <div className="text-[10px] text-slate-500">
              {analytics.fraudAndEvasionCount} mismatch / evasion alerts
            </div>
          </div>
        </div>

        {/* Multi-day Daily Breakdown Table (only when viewing a date range with stored records) */}
        {!analytics.isSingleDay && daysWithRecordsInRange.length > 0 && (
          <div className="pt-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Daily Summary Table (Click any date to inspect single-day view)
            </div>
            <div className="overflow-x-auto bg-slate-950/50 rounded-xl border border-white/10">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 text-[10px] uppercase tracking-wider text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-2.5 px-3.5 font-bold">Date (IST)</th>
                    <th className="py-2.5 px-3 font-bold">Passages</th>
                    <th className="py-2.5 px-3 font-bold">Daily Revenue</th>
                    <th className="py-2.5 px-3 font-bold">Successful</th>
                    <th className="py-2.5 px-3 font-bold">Failed</th>
                    <th className="py-2.5 px-3 font-bold">ANPR Fails</th>
                    <th className="py-2.5 px-3 font-bold">Exceptions</th>
                    <th className="py-2.5 px-3 text-right font-bold">Avg Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {daysWithRecordsInRange
                    .slice()
                    .reverse()
                    .map((day) => (
                      <tr
                        key={day.date}
                        onClick={() =>
                          day.date === todayIst
                            ? selectDatePreset('today')
                            : setCustomSingleDate(day.date)
                        }
                        className="hover:bg-blue-500/10 transition cursor-pointer"
                      >
                        <td className="py-2.5 px-3.5 font-semibold text-white">
                          {formatDateHuman(day.date)}{' '}
                          {day.date === todayIst && (
                            <span className="ml-1 text-[10px] text-emerald-400 font-mono">(Today)</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-white">{day.vehicles}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">
                          ₹{day.revenue.toLocaleString('en-IN')}.00
                        </td>
                        <td className="py-2.5 px-3 font-mono text-emerald-300">{day.successful}</td>
                        <td className="py-2.5 px-3 font-mono text-red-400">{day.failed}</td>
                        <td className="py-2.5 px-3 font-mono text-amber-300">{day.anprFailures}</td>
                        <td className="py-2.5 px-3 font-mono text-orange-300">{day.exceptions}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-purple-300">
                          {day.avgProcessingTimeMs !== null ? `${day.avgProcessingTimeMs} ms` : '—'}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row: Barrier-Free Transactions (Searchable & Filterable) & Exceptions Triage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Transactions Feed (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>
                {isHistoricalMode
                  ? `Historical Transaction Records (${visibleTransactions.length})`
                  : `Recent Barrier-Free Transactions (${visibleTransactions.length})`}
              </span>
            </h3>
            <button
              onClick={() => setActiveView('transactions')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold transition cursor-pointer"
            >
              Open Full Ledger ({transactions.length})
            </button>
          </div>

          {/* Search & Multi-Filter Controls for Historical / Live Transactions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 text-xs">
            <div className="relative sm:col-span-2 xl:col-span-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={txnSearch}
                onChange={(e) => setTxnSearch(e.target.value)}
                placeholder="VRN, FASTag, Txn ID..."
                className="w-full bg-slate-950/70 border border-white/15 text-white rounded-xl pl-8 pr-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={laneFilter}
              onChange={(e) => setLaneFilter(e.target.value)}
              className="bg-slate-950/70 border border-white/15 text-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL" className="bg-slate-900">All Lanes</option>
              {laneOptions.map((lane) => (
                <option key={lane} value={lane} className="bg-slate-900">
                  {lane.split(' ')[0]}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-950/70 border border-white/15 text-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL" className="bg-slate-900">All Categories</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900">
                  {cat.replace(/_/g, ' ')}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950/70 border border-white/15 text-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL" className="bg-slate-900">All Statuses</option>
              <option value="SUCCESS" className="bg-slate-900">SUCCESS</option>
              <option value="EXEMPTED" className="bg-slate-900">EXEMPTED</option>
              <option value="INSUFFICIENT_BALANCE" className="bg-slate-900">LOW BALANCE</option>
              <option value="EXCEPTION" className="bg-slate-900">EXCEPTION</option>
              <option value="FAILED" className="bg-slate-900">FAILED</option>
            </select>
          </div>

          {/* Transaction List */}
          {visibleTransactions.length === 0 ? (
            <div className="py-10 text-center bg-slate-950/35 rounded-xl border border-dashed border-white/10 px-4 space-y-2">
              <CalendarX2 className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-xs font-bold text-slate-200">
                {hasActiveTxnFilters
                  ? 'No transactions match your active search/filter criteria.'
                  : `No transactions stored for ${selectedRangeLabel} (IST).`}
              </p>
              <p className="text-[11px] text-slate-400">
                {hasActiveTxnFilters
                  ? 'Try clearing your search or status/lane filters.'
                  : isHistoricalMode
                  ? 'Select a recorded date from "Stored Dates" above or return to the Live Dashboard.'
                  : 'Use "Launch Live Gantry" or "Auto Traffic Generator" above to record live passages for Today.'}
              </p>
              {hasActiveTxnFilters && (
                <button
                  onClick={() => {
                    setTxnSearch('');
                    setLaneFilter('ALL');
                    setCategoryFilter('ALL');
                    setStatusFilter('ALL');
                  }}
                  className="mt-1 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-semibold border border-white/10 cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {visibleTransactions.slice(0, 25).map((txn) => {
                const txnDate = extractDateKeyIST(txn.timestamp, txn.dateIst);
                const txnTime = extractDisplayTimeIST(txn.timestamp);
                const isSettled =
                  txn.paymentStatus === 'SUCCESS' || txn.paymentStatus === 'EXEMPTED';

                return (
                  <button
                    key={txn.transactionId}
                    type="button"
                    onClick={() => setSelectedTxn(txn)}
                    className="w-full text-left bg-slate-800/30 backdrop-blur-md border border-white/10 p-3 rounded-xl flex items-center justify-between gap-3 text-xs hover:bg-slate-800/60 hover:border-blue-500/35 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                          isSettled
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                            : 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-sm'
                        }`}
                      >
                        {isSettled ? '₹' : '!'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-white font-mono">
                            {txn.vehicleNumber}
                          </span>
                          <span className="text-[10px] font-mono text-cyan-300 bg-slate-950/70 px-1.5 py-0.5 rounded border border-white/10">
                            {txn.fastagId}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                              isSettled
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : txn.paymentStatus === 'INSUFFICIENT_BALANCE' ||
                                  txn.paymentStatus === 'FAILED'
                                ? 'bg-red-500/15 text-red-300'
                                : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {txn.paymentStatus.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="text-slate-400 text-[11px] truncate mt-0.5">
                          {txn.vehicleCategory.replace(/_/g, ' ')} • {txn.laneId.split(' ')[0]} •{' '}
                          <span className="font-mono text-slate-500">{txn.transactionId}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div
                        className={`font-bold font-mono ${
                          isSettled ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        ₹{txn.deductedAmount.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {!analytics.isSingleDay ? `${formatDateHuman(txnDate)} • ` : ''}
                        {txnTime}
                      </div>
                    </div>
                  </button>
                );
              })}

              {visibleTransactions.length > 25 && (
                <div className="text-center pt-1">
                  <button
                    onClick={() => setActiveView('transactions')}
                    className="text-xs text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
                  >
                    Showing 25 of {visibleTransactions.length} records — Open Full Ledger to view all
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Pending Exceptions / Historical Incidents Panel (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>
                {isHistoricalMode
                  ? `Historical Exceptions & Fraud (${visibleExceptions.length})`
                  : `Pending Exceptions Requiring Triage (${visibleExceptions.length})`}
              </span>
            </h3>
            <button
              onClick={() => setActiveView('exceptions')}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold transition cursor-pointer"
            >
              Open Queue
            </button>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {visibleExceptions.length === 0 ? (
              <div className="py-10 text-center bg-slate-950/35 rounded-xl border border-dashed border-white/10 px-4">
                <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
                <p className="text-xs font-bold text-slate-200">
                  {isHistoricalMode
                    ? `No exception incidents recorded for ${selectedRangeLabel}`
                    : 'No pending exceptions for Today (IST)'}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {isHistoricalMode
                    ? 'All archived passages on this date cleared cleanly or no records exist.'
                    : 'Barrier-free operator triage queue is clear.'}
                </p>
              </div>
            ) : (
              visibleExceptions.slice(0, 15).map((exc) => {
                const isPending = exc.status === 'Pending' || exc.status === 'Under Review';
                const excDate = extractDateKeyIST(exc.timestamp, exc.dateIst);
                const excTime = extractDisplayTimeIST(exc.timestamp);

                return (
                  <div
                    key={exc.exceptionId}
                    className={`backdrop-blur-md border p-3 rounded-xl flex items-center justify-between gap-3 text-xs transition ${
                      isPending
                        ? 'bg-amber-500/10 border-amber-500/25 hover:bg-amber-500/15'
                        : 'bg-slate-800/35 border-white/10 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold font-mono text-white">{exc.vehicleNumber}</span>
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                          {exc.exceptionType.replace(/_/g, ' ')}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                            isPending
                              ? 'bg-red-500/20 text-red-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {exc.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1 line-clamp-1">
                        {exc.description}
                      </p>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {formatDateHuman(excDate)} • {excTime} • {exc.laneId.split(' ')[0]}
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveView('exceptions')}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition flex-shrink-0 cursor-pointer ${
                        isPending
                          ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-md shadow-amber-900/30'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10'
                      }`}
                    >
                      {isPending ? 'Resolve' : 'Inspect'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Individual Historical / Live Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={selectedTxn}
        onClose={() => setSelectedTxn(null)}
        onOpenExceptions={() => setActiveView('exceptions')}
      />
    </div>
  );
};
