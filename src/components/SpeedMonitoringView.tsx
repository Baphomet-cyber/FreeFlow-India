import React, { useState } from 'react';
import {
  Gauge,
  AlertTriangle,
  Zap,
  TrendingDown,
  ShieldCheck,
  CheckCircle,
  Radio,
  Car,
  Camera
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { useTollSystem } from '../context/TollSystemContext';

export const SpeedMonitoringView: React.FC = () => {
  const { transactions } = useTollSystem();

  const [speedLimit, setSpeedLimit] = useState<number>(80);
  const [testSpeed, setTestSpeed] = useState<number>(75);

  // Speed vs ANPR accuracy curve data for research analysis
  const speedAccuracyData = [
    { speed: '20 km/h', accuracy: 99.8, blur: 'Negligible' },
    { speed: '40 km/h', accuracy: 99.4, blur: 'Very Low' },
    { speed: '60 km/h', accuracy: 98.6, blur: 'Low' },
    { speed: '80 km/h', accuracy: 96.2, blur: 'Moderate (Standard Highway)' },
    { speed: '100 km/h', accuracy: 91.5, blur: 'High (IR Strobe Active)' },
    { speed: '120 km/h', accuracy: 82.3, blur: 'Severe Motion Blur' },
    { speed: '140 km/h', accuracy: 68.0, blur: 'Degraded Edge Contrast' }
  ];

  const overspeedTxns = transactions.filter((t) => t.speedKmh > speedLimit);

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Doppler Radar Velocity & High-Speed Optical Tracking
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 backdrop-blur-md">
              Module 10 Telemetry
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            24 GHz FMCW microwave radar integration with 60FPS dual-camera time-over-distance verification.
          </p>
        </div>

        {/* Speed Limit Adjuster */}
        <div className="flex items-center gap-3 bg-slate-950/70 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 self-start md:self-auto shadow-inner">
          <span className="text-xs text-slate-300 font-semibold">Highway Limit:</span>
          <span className="font-mono font-bold text-amber-400 text-sm">{speedLimit} km/h</span>
          <input
            type="range"
            min={50}
            max={120}
            value={speedLimit}
            onChange={(e) => setSpeedLimit(Number(e.target.value))}
            className="accent-blue-500 w-24"
          />
        </div>
      </div>

      {/* Grid: Speed Radar Tester & Speed vs Accuracy Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Radar Telemetry Simulator (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <h3 className="text-sm font-bold text-white flex items-center justify-between">
              <span>Doppler Radar Live Simulation</span>
              <Gauge className="w-4 h-4 text-blue-400" />
            </h3>

            {/* Radar Dial Representation */}
            <div className="bg-slate-950/60 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center text-center shadow-inner">
              <div
                className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center transition-all ${
                  testSpeed > speedLimit
                    ? 'border-red-500 bg-red-500/15 shadow-[0_0_25px_rgba(239,68,68,0.35)]'
                    : 'border-emerald-500 bg-emerald-500/15 shadow-[0_0_25px_rgba(16,185,129,0.25)]'
                }`}
              >
                <span className="text-3xl font-black font-mono text-white tracking-tighter">{testSpeed}</span>
                <span className="text-[11px] text-slate-400 font-semibold uppercase">km / hour</span>
              </div>

              <div className="mt-4">
                {testSpeed > speedLimit ? (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-red-400 bg-red-500/20 px-3 py-1 rounded-full border border-red-500/30 backdrop-blur-md">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>OVERSPEED VIOLATION DETECTED (+{(testSpeed - speedLimit).toFixed(0)} km/h)</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-full border border-emerald-500/30 backdrop-blur-md">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Compliant with NHAI Speed Limit</span>
                  </span>
                )}
              </div>
            </div>

            {/* Speed Slider */}
            <div>
              <label className="block text-slate-300 text-xs mb-1.5 font-semibold">
                Adjust Simulated Gantry Speed: <span className="font-mono text-blue-400 font-bold">{testSpeed} km/h</span>
              </label>
              <input
                type="range"
                min={20}
                max={150}
                value={testSpeed}
                onChange={(e) => setTestSpeed(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
                <span>20 km/h (Slow)</span>
                <span>80 km/h (Limit)</span>
                <span>150 km/h (Extreme)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Speed vs ANPR Recognition Curve (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <div>
              <h3 className="text-sm font-bold text-white">
                Academic Research: Vehicle Velocity vs Optical OCR Accuracy
              </h3>
              <p className="text-xs text-slate-400">
                Evaluation of shutter speed and NIR strobe illumination at increasing highway velocities.
              </p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={speedAccuracyData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="speed" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[60, 100]} stroke="#64748b" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', borderColor: 'rgba(255,255,255,0.15)', borderRadius: '12px', color: '#fff', backdropFilter: 'blur(12px)' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    name="OCR Accuracy (%)"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10 text-xs text-slate-400 space-y-1">
              <span className="text-slate-300 font-semibold block">Academic Observation:</span>
              <p className="leading-relaxed">
                In FreeFlow barrier-free tolling, high-speed shutter cameras with synchronized 850nm NIR strobes maintain &gt;96% recognition accuracy up to 80 km/h. Beyond 100 km/h, Doppler radar aids in time-slot synchronization with the RFID tag payload to prevent optical occlusion errors.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
