import React from 'react';
import {
  Calendar,
  CalendarRange,
  History,
  Radio,
  ArrowLeft,
  GitCompareArrows,
  Clock,
  Database
} from 'lucide-react';
import { DateFilterPreset, DateFilterState } from '../types';
import { formatDateRangeHuman, formatDateHuman } from '../utils/istDate';
import { AvailableDateSummary } from '../utils/historicalAnalytics';

interface DateFilterBarProps {
  todayIst: string;
  dateFilter: DateFilterState;
  isHistoricalMode: boolean;
  availableDates: AvailableDateSummary[];
  onSelectPreset: (preset: DateFilterPreset) => void;
  onChangeSingleDate: (dateStr: string) => void;
  onChangeDateRange: (startDate: string, endDate: string) => void;
  onBackToLive: () => void;
  showComparison: boolean;
  onToggleComparison: () => void;
}

const PRESETS: { id: DateFilterPreset; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'last7', label: 'Last 7 Days' },
  { id: 'last30', label: 'Last 30 Days' },
  { id: 'custom_date', label: 'Custom Date' },
  { id: 'custom_range', label: 'Start – End Date' }
];

export const DateFilterBar: React.FC<DateFilterBarProps> = ({
  todayIst,
  dateFilter,
  isHistoricalMode,
  availableDates,
  onSelectPreset,
  onChangeSingleDate,
  onChangeDateRange,
  onBackToLive,
  showComparison,
  onToggleComparison
}) => {
  const activeDisplayRange = formatDateRangeHuman(dateFilter.startDate, dateFilter.endDate);

  return (
    <div
      id="dashboard-date-filter-bar"
      className={`rounded-2xl border backdrop-blur-xl p-4 space-y-3.5 transition-all shadow-[0_8px_32px_0_rgba(0,0,0,0.35)] ${
        isHistoricalMode
          ? 'bg-indigo-950/45 border-amber-500/35'
          : 'bg-slate-900/50 border-white/10'
      }`}
    >
      {/* Top Row: Selected Date Prominent Display + Mode Badge + Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Icon & Prominent Selected Date */}
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border flex-shrink-0 ${
                isHistoricalMode
                  ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                  : 'bg-blue-500/15 border-blue-500/35 text-blue-400'
              }`}
            >
              {isHistoricalMode ? <History className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isHistoricalMode ? 'Viewing Historical Period' : 'Active Monitoring Date'}
                </span>
                {isHistoricalMode ? (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/35">
                    <History className="w-3 h-3" />
                    HISTORICAL VIEW MODE
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE MONITORING
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span
                  id="selected-date-prominent"
                  className="text-sm sm:text-base font-extrabold text-white tracking-tight"
                >
                  {activeDisplayRange}
                </span>
                <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 bg-slate-950/60 px-2 py-0.5 rounded-md border border-white/10">
                  <Clock className="w-3 h-3 text-blue-400" />
                  IST (UTC+05:30)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Controls: Compare Dates + Back to Live Dashboard */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-toggle-date-comparison"
            onClick={onToggleComparison}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer backdrop-blur-md ${
              showComparison
                ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45 shadow-[0_0_14px_rgba(34,211,238,0.18)]'
                : 'bg-slate-800/60 text-slate-200 border-white/10 hover:bg-slate-700/70'
            }`}
          >
            <GitCompareArrows className="w-3.5 h-3.5 text-cyan-400" />
            <span>{showComparison ? 'Hide Date Comparison' : 'Compare Dates'}</span>
          </button>

          {isHistoricalMode && (
            <button
              id="btn-back-to-live-dashboard"
              onClick={onBackToLive}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border border-emerald-400/30 transition shadow-lg shadow-emerald-900/30 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span>Back to Live Dashboard</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Row: Preset Buttons + Custom Date / Range Pickers + Stored Archive Quick-Jump */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-2.5 border-t border-white/10">
        {/* Preset Selector Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-white/10">
          {PRESETS.map((p) => {
            const active = dateFilter.preset === p.id;
            return (
              <button
                key={p.id}
                id={`date-preset-${p.id}`}
                onClick={() => onSelectPreset(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  active
                    ? p.id === 'today'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                      : 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-amber-900/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic Inputs (Custom Date / Date Range / Stored Dates Quick-Jump) */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {dateFilter.preset === 'custom_date' && (
            <div className="flex items-center gap-2 bg-slate-950/75 px-3 py-1.5 rounded-xl border border-blue-500/35">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              <label htmlFor="custom-single-date-input" className="text-slate-300 font-semibold">
                Select Date:
              </label>
              <input
                id="custom-single-date-input"
                type="date"
                value={dateFilter.startDate}
                max={todayIst}
                onChange={(e) => onChangeSingleDate(e.target.value)}
                className="bg-transparent text-white font-mono font-bold text-xs focus:outline-none [color-scheme:dark] cursor-pointer"
              />
            </div>
          )}

          {dateFilter.preset === 'custom_range' && (
            <div className="flex flex-wrap items-center gap-2 bg-slate-950/75 px-3 py-1.5 rounded-xl border border-blue-500/35">
              <CalendarRange className="w-3.5 h-3.5 text-blue-400" />
              <label htmlFor="range-start-date-input" className="text-slate-400 font-semibold">
                Start:
              </label>
              <input
                id="range-start-date-input"
                type="date"
                value={dateFilter.startDate}
                max={dateFilter.endDate || todayIst}
                onChange={(e) => onChangeDateRange(e.target.value, dateFilter.endDate)}
                className="bg-slate-900/80 border border-white/10 rounded-lg px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-blue-500 [color-scheme:dark] cursor-pointer"
              />
              <span className="text-slate-500 font-bold">–</span>
              <label htmlFor="range-end-date-input" className="text-slate-400 font-semibold">
                End:
              </label>
              <input
                id="range-end-date-input"
                type="date"
                value={dateFilter.endDate}
                min={dateFilter.startDate}
                max={todayIst}
                onChange={(e) => onChangeDateRange(dateFilter.startDate, e.target.value)}
                className="bg-slate-900/80 border border-white/10 rounded-lg px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-blue-500 [color-scheme:dark] cursor-pointer"
              />
            </div>
          )}

          {/* Stored Archive Dates Quick-Jump (displays ONLY real dates stored in DB) */}
          {availableDates.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-950/60 px-3 py-1.5 rounded-xl border border-white/10">
              <Database className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
              <span className="text-slate-400 font-semibold whitespace-nowrap">Stored Dates:</span>
              <select
                id="stored-dates-jump-select"
                value={
                  dateFilter.startDate === dateFilter.endDate &&
                  availableDates.some((d) => d.date === dateFilter.startDate)
                    ? dateFilter.startDate
                    : ''
                }
                onChange={(e) => {
                  const chosen = e.target.value;
                  if (!chosen) return;
                  if (chosen === todayIst) {
                    onSelectPreset('today');
                  } else {
                    onChangeSingleDate(chosen);
                  }
                }}
                className="bg-slate-900 text-slate-200 border border-white/10 rounded-lg px-2 py-1 text-xs font-mono focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="" className="bg-slate-900 text-slate-400">
                  Jump to recorded date ({availableDates.length})
                </option>
                {availableDates.map((d) => (
                  <option key={d.date} value={d.date} className="bg-slate-900 text-white">
                    {formatDateHuman(d.date)} {d.date === todayIst ? '(Today)' : ''} — {d.transactionsCount} txns (₹{d.revenue.toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
