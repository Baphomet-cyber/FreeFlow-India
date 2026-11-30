import React, { useState } from 'react';
import {
  Coins,
  IndianRupee,
  Shield,
  Save,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Tag
} from 'lucide-react';
import { useTollSystem } from '../context/TollSystemContext';
import { TollRate } from '../types';

export const TollRateConfigView: React.FC = () => {
  const { tollRates, updateTollRate, currentUser } = useTollSystem();

  const [localRates, setLocalRates] = useState<TollRate[]>(tollRates);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const handleRateChange = (id: string, field: keyof TollRate, value: number) => {
    setLocalRates((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSaveAll = () => {
    localRates.forEach((r) => updateTollRate(r.id, r.standardRate, r.returnTripRate));
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const isAdmin = currentUser.role === 'ADMIN';

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              NHAI Toll Tariff & Dynamic Concession Matrix
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 backdrop-blur-md">
              Module 5 Tariff Engine
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Configure vehicle category rates, return journey discounts, commercial monthly passes, and local non-commercial exemptions.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleSaveAll}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-lg shadow-blue-500/25 cursor-pointer self-start md:self-auto border border-white/10"
          >
            <Save className="w-4 h-4" />
            <span>Save Tariff Updates</span>
          </button>
        )}
      </div>

      {!isAdmin && (
        <div className="bg-amber-500/15 backdrop-blur-xl border border-amber-500/30 p-4 rounded-2xl flex items-center gap-3 text-xs text-amber-300 shadow-md">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>
            You are logged in as an <strong>OPERATOR</strong> (Read-Only Mode). Switch to <strong>ADMIN</strong> in the top-right navbar to modify highway tariffs.
          </span>
        </div>
      )}

      {saveSuccess && (
        <div className="bg-emerald-500/15 backdrop-blur-xl border border-emerald-500/30 p-4 rounded-2xl flex items-center gap-3 text-xs text-emerald-300 shadow-md">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>Tariff changes successfully saved to the active gantry rate engine!</span>
        </div>
      )}

      {/* Toll Rates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {localRates.map((rate) => (
          <div
            key={rate.id}
            className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-3.5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] hover:border-white/20 transition"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-white text-xs">{rate.categoryName}</h3>
              </div>
              <span className="font-mono text-[10px] text-slate-400 font-semibold">{rate.category}</span>
            </div>

            <div className="space-y-2.5 text-xs pt-1">
              <div>
                <label className="block text-slate-300 mb-1 text-[11px] font-semibold">Standard Single Journey (INR):</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    disabled={!isAdmin}
                    value={rate.standardRate}
                    onChange={(e) => handleRateChange(rate.id, 'standardRate', Number(e.target.value))}
                    className="w-full bg-slate-950/70 border border-white/15 disabled:opacity-50 text-white rounded-xl pl-8 pr-3 py-2 font-mono font-bold focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1 text-[11px] font-semibold">24h Return Rate:</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      disabled={!isAdmin}
                      value={rate.returnTripRate}
                      onChange={(e) => handleRateChange(rate.id, 'returnTripRate', Number(e.target.value))}
                      className="w-full bg-slate-950/70 border border-white/15 disabled:opacity-50 text-white rounded-xl pl-7 pr-2 py-2 font-mono font-bold focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 text-[11px] font-semibold">Monthly Pass:</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      disabled={!isAdmin}
                      value={rate.monthlyPassRate}
                      onChange={(e) => handleRateChange(rate.id, 'monthlyPassRate', Number(e.target.value))}
                      className="w-full bg-slate-950/70 border border-white/15 disabled:opacity-50 text-white rounded-xl pl-7 pr-2 py-2 font-mono font-bold focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
