import React, { useState, useMemo } from 'react';
import {
  GitCompareArrows,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  X,
  BarChart3,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { TransactionRecord, ExceptionRecord } from '../types';
import {
  computeDateRangeAnalytics,
  AvailableDateSummary
} from '../utils/historicalAnalytics';
import {
  formatDateHuman,
  getOffsetISTDateString
} from '../utils/istDate';

interface DateComparisonPanelProps {
  todayIst: string;
  transactions: TransactionRecord[];
  exceptions: ExceptionRecord[];
  availableDates: AvailableDateSummary[];
  onClose: () => void;
}

export const DateComparisonPanel: React.FC<DateComparisonPanelProps> = ({
  todayIst,
  transactions,
  exceptions,
  availableDates,
  onClose
}) => {
  // Default Date A = Today (or latest recorded date), Date B = Yesterday (or second recorded date if available)
  const defaultDateA = todayIst;
  const defaultDateB = useMemo(() => {
    const yesterday = getOffsetISTDateString(-1);
    const otherRecorded = availableDates.find((d) => d.date !== todayIst);
    return otherRecorded ? otherRecorded.date : yesterday;
  }, [availableDates, todayIst]);

  const [dateA, setDateA] = useState<string>(defaultDateA);
  const [dateB, setDateB] = useState<string>(defaultDateB);

  const metricsA = useMemo(
    () => computeDateRangeAnalytics(transactions, exceptions, dateA, dateA),
    [transactions, exceptions, dateA]
  );
  const metricsB = useMemo(
    () => computeDateRangeAnalytics(transactions, exceptions, dateB, dateB),
    [transactions, exceptions, dateB]
  );

  // Combine 24-hour IST distribution for grouped bar comparison
  const hourlyComparisonData = useMemo(() => {
    return metricsA.hourlyDistribution.map((bucketA, idx) => {
      const bucketB = metricsB.hourlyDistribution[idx];
      return {
        hour: bucketA.hour,
        dateAVehicles: bucketA.vehicles,
        dateBVehicles: bucketB ? bucketB.vehicles : 0,
        dateARevenue: bucketA.revenue,
        dateBRevenue: bucketB ? bucketB.revenue : 0
      };
    });
  }, [metricsA, metricsB]);

  const hasAnyHourlyData =
    metricsA.totalPassages > 0 || metricsB.totalPassages > 0;

  const renderDelta = (valA: number | null, valB: number | null, unit = '', lowerIsBetter = false) => {
    if (valA === null || valB === null) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
          <Minus className="w-3 h-3" /> N/A
        </span>
      );
    }
    const diff = valA - valB;
    if (diff === 0) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
          <Minus className="w-3 h-3" /> 0{unit}
        </span>
      );
    }
    const isPositive = diff > 0;
    const isGood = lowerIsBetter ? !isPositive : isPositive;
    const pct = valB !== 0 ? ` (${isPositive ? '+' : ''}${((diff / valB) * 100).toFixed(0)}%)` : '';
    return (
      <span
        className={`inline-flex items-center gap-0.5 text-[11px] font-mono font-bold ${
          isGood ? 'text-emerald-400' : 'text-amber-400'
        }`}
      >
        {isPositive ? (
          <ArrowUpRight className="w-3.5 h-3.5" />
        ) : (
          <ArrowDownRight className="w-3.5 h-3.5" />
        )}
        {isPositive ? '+' : ''}
        {unit === '₹'
          ? `₹${Math.abs(diff).toLocaleString('en-IN')}`
          : `${diff}${unit}`}
        {pct}
      </span>
    );
  };

  const rows: {
    label: string;
    valA: string;
    valB: string;
    delta: React.ReactNode;
  }[] = [
    {
      label: 'Daily Toll Revenue',
      valA: `₹${metricsA.totalRevenue.toLocaleString('en-IN')}.00`,
      valB: `₹${metricsB.totalRevenue.toLocaleString('en-IN')}.00`,
      delta: renderDelta(metricsA.totalRevenue, metricsB.totalRevenue, '₹')
    },
    {
      label: 'Daily Vehicle Passages',
      valA: `${metricsA.totalPassages}`,
      valB: `${metricsB.totalPassages}`,
      delta: renderDelta(metricsA.totalPassages, metricsB.totalPassages)
    },
    {
      label: 'Successful FASTag Transactions',
      valA: `${metricsA.successfulFastagTxns}`,
      valB: `${metricsB.successfulFastagTxns}`,
      delta: renderDelta(metricsA.successfulFastagTxns, metricsB.successfulFastagTxns)
    },
    {
      label: 'Failed / Low-Balance Transactions',
      valA: `${metricsA.failedTxns}`,
      valB: `${metricsB.failedTxns}`,
      delta: renderDelta(metricsA.failedTxns, metricsB.failedTxns, '', true)
    },
    {
      label: 'ANPR Recognition Failures',
      valA: `${metricsA.anprFailureCount}`,
      valB: `${metricsB.anprFailureCount}`,
      delta: renderDelta(metricsA.anprFailureCount, metricsB.anprFailureCount, '', true)
    },
    {
      label: 'Exception & Fraud Detection Records',
      valA: `${metricsA.totalExceptions} (${metricsA.fraudAndEvasionCount} fraud/evasion)`,
      valB: `${metricsB.totalExceptions} (${metricsB.fraudAndEvasionCount} fraud/evasion)`,
      delta: renderDelta(metricsA.totalExceptions, metricsB.totalExceptions, '', true)
    },
    {
      label: 'Average Processing Time',
      valA: metricsA.avgProcessingTimeMs !== null ? `${metricsA.avgProcessingTimeMs} ms` : '—',
      valB: metricsB.avgProcessingTimeMs !== null ? `${metricsB.avgProcessingTimeMs} ms` : '—',
      delta: renderDelta(metricsA.avgProcessingTimeMs, metricsB.avgProcessingTimeMs, ' ms', true)
    },
    {
      label: 'RFID Detection Rate',
      valA: metricsA.rfidDetectionRatePct !== null ? `${metricsA.rfidDetectionRatePct}%` : '—',
      valB: metricsB.rfidDetectionRatePct !== null ? `${metricsB.rfidDetectionRatePct}%` : '—',
      delta: renderDelta(metricsA.rfidDetectionRatePct, metricsB.rfidDetectionRatePct, '%')
    }
  ];

  return (
    <div
      id="date-comparison-panel"
      className="bg-slate-900/55 backdrop-blur-2xl border border-cyan-500/30 rounded-2xl p-5 space-y-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-cyan-400">
            <GitCompareArrows className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Date-to-Date Historical Analytics Comparison (IST)
            </h3>
            <p className="text-xs text-slate-400">
              Compare toll revenue, traffic volume, sensor performance, and exceptions across any two calendar dates.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="self-start sm:self-auto p-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 border border-white/10 transition cursor-pointer"
          aria-label="Close comparison panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Date Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Date A Selector */}
        <div className="bg-slate-950/60 border border-blue-500/30 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="compare-date-a"
              className="text-xs font-bold text-blue-300 flex items-center gap-1.5"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>Date A (Primary):</span>
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              {metricsA.totalPassages} passages
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <input
              id="compare-date-a"
              type="date"
              value={dateA}
              max={todayIst}
              onChange={(e) => e.target.value && setDateA(e.target.value)}
              className="flex-1 bg-slate-900 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]"
            />
          </div>
          {availableDates.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {availableDates.slice(0, 4).map((d) => (
                <button
                  key={`a-${d.date}`}
                  onClick={() => setDateA(d.date)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border transition cursor-pointer ${
                    dateA === d.date
                      ? 'bg-blue-600/30 text-blue-200 border-blue-400/50'
                      : 'bg-slate-900/70 text-slate-400 border-white/10 hover:text-white'
                  }`}
                >
                  {formatDateHuman(d.date)} ({d.transactionsCount})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Date B Selector */}
        <div className="bg-slate-950/60 border border-teal-500/30 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="compare-date-b"
              className="text-xs font-bold text-teal-300 flex items-center gap-1.5"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
              <span>Date B (Baseline):</span>
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              {metricsB.totalPassages} passages
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-teal-400 flex-shrink-0" />
            <input
              id="compare-date-b"
              type="date"
              value={dateB}
              max={todayIst}
              onChange={(e) => e.target.value && setDateB(e.target.value)}
              className="flex-1 bg-slate-900 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-teal-500 [color-scheme:dark]"
            />
          </div>
          {availableDates.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {availableDates.slice(0, 4).map((d) => (
                <button
                  key={`b-${d.date}`}
                  onClick={() => setDateB(d.date)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border transition cursor-pointer ${
                    dateB === d.date
                      ? 'bg-teal-600/30 text-teal-200 border-teal-400/50'
                      : 'bg-slate-900/70 text-slate-400 border-white/10 hover:text-white'
                  }`}
                >
                  {formatDateHuman(d.date)} ({d.transactionsCount})
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Empty Notice if either date has 0 stored records */}
      {(metricsA.totalPassages === 0 || metricsB.totalPassages === 0) && (
        <div className="bg-slate-950/60 border border-white/10 rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-xs text-slate-300">
          <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>
            {metricsA.totalPassages === 0 && metricsB.totalPassages === 0
              ? `No stored records exist for ${formatDateHuman(dateA)} or ${formatDateHuman(dateB)}.`
              : metricsA.totalPassages === 0
              ? `No stored records exist for Date A (${formatDateHuman(dateA)}).`
              : `No stored records exist for Date B (${formatDateHuman(dateB)}).`}
          </span>
        </div>
      )}

      {/* Side-by-side Metrics Table + Hourly Comparison Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Metrics Comparison Table */}
        <div className="lg:col-span-7 bg-slate-950/50 border border-white/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/90 text-[10px] uppercase tracking-wider text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-2.5 px-3.5 font-bold">Analytics Metric</th>
                  <th className="py-2.5 px-3 font-bold text-blue-300">{formatDateHuman(dateA)}</th>
                  <th className="py-2.5 px-3 font-bold text-teal-300">{formatDateHuman(dateB)}</th>
                  <th className="py-2.5 px-3 text-right font-bold">Difference (A vs B)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {rows.map((row) => (
                  <tr key={row.label} className="hover:bg-white/[0.03] transition">
                    <td className="py-2.5 px-3.5 font-medium text-slate-300">{row.label}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-white">{row.valA}</td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-300">{row.valB}</td>
                    <td className="py-2.5 px-3 text-right">{row.delta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Hourly Distribution Comparison Bar Chart */}
        <div className="lg:col-span-5 bg-slate-950/50 border border-white/10 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Hourly Traffic Comparison (IST)</span>
              </h4>
              <p className="text-[11px] text-slate-400">Passages per hour (00:00 – 23:00 IST)</p>
            </div>
          </div>

          {hasAnyHourlyData ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={hourlyComparisonData}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis
                    dataKey="hour"
                    stroke="#64748b"
                    fontSize={10}
                    interval={3}
                  />
                  <YAxis stroke="#64748b" fontSize={10} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.92)',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '10px',
                      color: '#fff',
                      fontSize: '11px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="dateAVehicles"
                    name={formatDateHuman(dateA)}
                    fill="#3b82f6"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="dateBVehicles"
                    name={formatDateHuman(dateB)}
                    fill="#14b8a6"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex flex-col items-center justify-center text-center text-slate-400 text-xs px-4">
              <BarChart3 className="w-8 h-8 text-slate-600 mb-2" />
              <p className="font-semibold text-slate-300">No hourly passage data to compare</p>
              <p className="text-[11px] text-slate-500 mt-1">
                Select dates with recorded passages to overlay their hourly IST traffic profiles.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
