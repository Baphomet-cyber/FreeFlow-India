import React, { useState, useEffect } from 'react';
import {
  Activity,
  Shield,
  User,
  Volume2,
  VolumeX,
  RotateCcw,
  Download,
  AlertTriangle,
  Radio,
  Camera,
  Gauge
} from 'lucide-react';
import { useTollSystem } from '../context/TollSystemContext';
import { formatISTLiveClock } from '../utils/istDate';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    switchUserRole,
    exceptions,
    isAudioMuted,
    toggleAudioMute,
    resetAllData,
    exportTransactionsToCsv,
    setActiveView
  } = useTollSystem();

  const [istClock, setIstClock] = useState<{ dateText: string; timeText: string }>(() =>
    formatISTLiveClock()
  );

  useEffect(() => {
    const updateTime = () => {
      setIstClock(formatISTLiveClock());
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const pendingExceptionsCount = exceptions.filter((e) => e.status === 'Pending').length;

  return (
    <header
      id="freeflow-navbar"
      className="bg-slate-900/75 backdrop-blur-2xl text-white border-b border-white/10 sticky top-0 z-40 px-4 lg:px-6 py-2.5 shadow-[0_4px_30px_rgba(0,0,0,0.3)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Branding & Plaza Status */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 border border-white/20 font-bold text-white text-base">
            F
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold tracking-tight text-white flex items-center gap-1.5">
                FREEFLOW INDIA
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 font-semibold border border-blue-500/30 backdrop-blur-md">
                  MLFF Gantry v1.0
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#22c55e]" />
              NH-44 Sector Panipat
              <span className="text-slate-600">•</span>
              <span className="text-slate-300 font-mono text-[11px]">
                {istClock.dateText} • {istClock.timeText}
              </span>
            </p>
          </div>
        </div>

        {/* Center: Hardware Sensors Status Bar (Frosted Glass Pill) */}
        <div className="hidden xl:flex items-center gap-4 bg-slate-800/40 backdrop-blur-xl px-4 py-1.5 rounded-full border border-white/10 text-xs shadow-inner">
          <div className="flex items-center gap-1.5 text-slate-300">
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            <span>RFID Antenna:</span>
            <span className="text-emerald-400 font-semibold">865–867 MHz (OK)</span>
          </div>
          <span className="text-white/20">|</span>
          <div className="flex items-center gap-1.5 text-slate-300">
            <Camera className="w-3.5 h-3.5 text-cyan-400" />
            <span>Dual 4K ANPR:</span>
            <span className="text-cyan-400 font-semibold">60 FPS (Online)</span>
          </div>
          <span className="text-white/20">|</span>
          <div className="flex items-center gap-1.5 text-slate-300">
            <Gauge className="w-3.5 h-3.5 text-amber-400" />
            <span>Doppler Radar:</span>
            <span className="text-amber-400 font-semibold">24 GHz (Active)</span>
          </div>
        </div>

        {/* Right: Actions, Pending Queue Alert & Role Switcher */}
        <div className="flex items-center gap-2.5">
          {/* Status Pill */}
          <div className="hidden sm:flex status-pill text-xs">
            <span className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_6px_#22c55e]" />
            <span className="font-semibold text-emerald-400">System Operational</span>
          </div>

          {/* Pending Exceptions Badge Button */}
          {pendingExceptionsCount > 0 && (
            <button
              id="navbar-exceptions-alert"
              onClick={() => setActiveView('exceptions')}
              className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer backdrop-blur-md"
              title="Open Exception Queue"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
              <span>{pendingExceptionsCount} Exception{pendingExceptionsCount > 1 ? 's' : ''}</span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            id="navbar-toggle-sound"
            onClick={toggleAudioMute}
            className={`p-2 rounded-xl border text-xs transition cursor-pointer backdrop-blur-md ${
              isAudioMuted
                ? 'bg-slate-800/50 text-slate-400 border-white/10 hover:bg-slate-700/50'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-[0_0_12px_rgba(34,197,94,0.15)]'
            }`}
            title={isAudioMuted ? 'Unmute audio effects' : 'Mute audio effects'}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Export CSV */}
          <button
            id="navbar-export-csv"
            onClick={() => exportTransactionsToCsv()}
            className="flex items-center gap-1.5 bg-slate-800/50 hover:bg-slate-700/60 text-slate-200 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer backdrop-blur-md shadow-sm"
            title="Download CSV Transactions Report"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Reset Demo Data */}
          <button
            id="navbar-reset-data"
            onClick={resetAllData}
            className="p-2 rounded-xl bg-slate-800/50 hover:bg-slate-700/60 text-slate-400 hover:text-slate-200 border border-white/10 text-xs transition cursor-pointer backdrop-blur-md"
            title="Reset system to seed dataset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Role Switcher Pill */}
          <div className="flex items-center bg-slate-800/60 backdrop-blur-xl rounded-xl p-1 border border-white/10">
            <button
              id="role-switch-admin"
              onClick={() => switchUserRole('ADMIN')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                currentUser.role === 'ADMIN'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shield className="w-3 h-3" />
              <span>Admin</span>
            </button>
            <button
              id="role-switch-operator"
              onClick={() => switchUserRole('OPERATOR')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                currentUser.role === 'OPERATOR'
                  ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-3 h-3" />
              <span>Operator</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
