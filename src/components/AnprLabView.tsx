import React, { useState } from 'react';
import {
  Eye,
  Camera,
  Layers,
  Sparkles,
  AlertTriangle,
  CheckCircle,
  Sliders,
  Sun,
  CloudRain,
  CloudFog,
  Moon,
  Zap,
  RotateCcw,
  Edit3,
  Check
} from 'lucide-react';
import { ENVIRONMENTAL_PRESETS, simulateAnprOcr } from '../utils/anprEngine';
import { useTollSystem } from '../context/TollSystemContext';

export const AnprLabView: React.FC = () => {
  const { vehicles } = useTollSystem();

  const [selectedVrn, setSelectedVrn] = useState<string>('PB10AB1234');
  const [selectedCondition, setSelectedCondition] = useState<string>('Clear Daylight');
  const [activePipelineStage, setActivePipelineStage] = useState<number>(5); // 1 to 5

  const [manualCorrection, setManualCorrection] = useState<string>('');
  const [isManualApplied, setIsManualApplied] = useState<boolean>(false);

  // Compute OCR outcome
  const ocrOutput = simulateAnprOcr(
    selectedVrn,
    selectedCondition,
    isManualApplied && manualCorrection ? manualCorrection : undefined
  );

  const handleApplyCorrection = () => {
    setIsManualApplied(true);
  };

  const handleResetCorrection = () => {
    setManualCorrection('');
    setIsManualApplied(false);
  };

  const stages = [
    {
      id: 1,
      name: '1. Raw 4K NIR Capture',
      desc: 'Overhead 4K 60FPS NIR strobe trigger.',
      color: 'border-blue-500'
    },
    {
      id: 2,
      name: '2. Grayscale & Bilateral',
      desc: 'Removes sensor noise while preserving character gradients.',
      color: 'border-cyan-500'
    },
    {
      id: 3,
      name: '3. Canny & Sobel Gradients',
      desc: 'Calculates gradients to highlight boundary candidates.',
      color: 'border-indigo-500'
    },
    {
      id: 4,
      name: '4. Contour Warp Rectify',
      desc: 'Perspective transformation to rectify camera angle tilt.',
      color: 'border-teal-500'
    },
    {
      id: 5,
      name: '5. OCR Glyph Extraction',
      desc: 'Deep learning OCR model extracts alphanumeric glyphs.',
      color: 'border-emerald-500'
    }
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Automatic Number Plate Recognition (ANPR) & Vision Lab
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30 backdrop-blur-md">
              Module 2 Vision Core
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Explore image preprocessing, edge detection, perspective rectification, and environmental degradations on Indian HSRP plates.
          </p>
        </div>

        {/* Quick Vehicle Plate Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-300 font-semibold">Test Plate:</label>
          <select
            value={selectedVrn}
            onChange={(e) => {
              setSelectedVrn(e.target.value);
              handleResetCorrection();
            }}
            className="bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-1.5 text-xs font-mono font-bold focus:outline-none focus:border-blue-500 shadow-inner"
          >
            {vehicles.map((v) => (
              <option key={v.vehicleNumber} value={v.vehicleNumber} className="bg-slate-900 text-white">
                {v.vehicleNumber} ({v.makeModel.split(' ')[0]})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Environmental Perturbation Studio (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Weather & Atmospheric Condition Presets */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <h3 className="text-sm font-bold text-white flex items-center justify-between">
              <span>Environmental Atmospheric Conditions</span>
              <Sliders className="w-4 h-4 text-blue-400" />
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              {Object.entries(ENVIRONMENTAL_PRESETS).map(([name, p]) => (
                <button
                  key={name}
                  onClick={() => {
                    setSelectedCondition(name);
                    handleResetCorrection();
                  }}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer backdrop-blur-md ${
                    selectedCondition === name
                      ? 'bg-blue-500/15 border-blue-500/50 text-white shadow-md shadow-blue-500/15'
                      : 'bg-slate-800/30 border-white/10 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold truncate">{name}</span>
                    {name.includes('Rain') && <CloudRain className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />}
                    {name.includes('Fog') && <CloudFog className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />}
                    {name.includes('Night') && <Moon className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />}
                    {name.includes('Clear') && <Sun className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />}
                    {name.includes('Motion') && <Zap className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />}
                  </div>
                  <span className="text-[10px] text-slate-400 block truncate">
                    Confidence: ~{Math.round(p.confidenceModifier * 98)}%
                  </span>
                </button>
              ))}
            </div>

            <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10 text-xs space-y-1.5">
              <span className="text-slate-300 font-semibold block">Optical Physics Description:</span>
              <p className="text-slate-400 leading-relaxed">
                {ENVIRONMENTAL_PRESETS[selectedCondition]?.description}
              </p>
              <div className="text-[11px] text-amber-300 pt-1 font-mono">
                Impact: {ENVIRONMENTAL_PRESETS[selectedCondition]?.typicalDistortions}
              </div>
            </div>
          </div>

          {/* Manual OCR Correction Box */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <span>Manual Operator OCR Calibration</span>
              </h3>
              {isManualApplied && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Override Active
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400">
              For academic demonstration when OCR is degraded by severe fog or rain, operators can calibrate plate characters.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={manualCorrection}
                onChange={(e) => setManualCorrection(e.target.value.toUpperCase())}
                placeholder={ocrOutput.extractedText}
                className="flex-1 bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-2 text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
              />
              <button
                onClick={handleApplyCorrection}
                className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 shadow-md shadow-amber-900/30"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Apply</span>
              </button>
              {isManualApplied && (
                <button
                  onClick={handleResetCorrection}
                  className="p-2 bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 rounded-xl transition cursor-pointer border border-white/10"
                  title="Reset to automated OCR"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Visual Stage Inspector & Confidence Matrix (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Visual Pipeline Stage Selector */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">5-Stage Vision Transformation Pipeline</h3>
              <span className="text-xs text-blue-400 font-mono font-bold">Stage {activePipelineStage} of 5</span>
            </div>

            {/* Stage Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {stages.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setActivePipelineStage(s.id)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer backdrop-blur-md ${
                    activePipelineStage === s.id
                      ? 'bg-blue-500/15 border-blue-500/50 text-white shadow-md shadow-blue-500/15'
                      : 'bg-slate-800/30 border-white/10 text-slate-400 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="text-xs font-bold truncate">{s.name}</div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">{s.desc}</div>
                </button>
              ))}
            </div>

            {/* Simulated Canvas Visualizer */}
            <div className="relative bg-slate-950/80 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center overflow-hidden min-h-[220px]">
              {/* Environmental overlay effects */}
              {selectedCondition === 'Dense Fog & Dirty Plate' && (
                <div className="absolute inset-0 bg-slate-400/20 backdrop-blur-[3px] pointer-events-none" />
              )}
              {selectedCondition === 'Heavy Rain & Mud' && (
                <div className="absolute inset-0 bg-blue-900/10 pointer-events-none flex items-center justify-center text-blue-300/40 text-[10px]">
                  [ WATER DROPLET & SPLATTER ARTIFACTS ]
                </div>
              )}

              {/* Render Stage Visual Simulation */}
              <div className="w-full max-w-md bg-black/80 backdrop-blur-xl rounded-2xl p-4 border border-white/15 shadow-2xl flex flex-col items-center">
                <span className="text-[10px] text-slate-400 font-mono mb-2 uppercase font-semibold">
                  Optical Sensor Frame • {stages[activePipelineStage - 1].name}
                </span>

                {/* Indian HSRP License Plate Render */}
                <div
                  className={`w-full py-4 px-6 rounded-xl border-2 flex items-center justify-between font-mono font-black tracking-wider transition ${
                    activePipelineStage === 1
                      ? 'bg-white text-black border-slate-300 shadow-md'
                      : activePipelineStage === 2
                      ? 'bg-neutral-300 text-neutral-800 border-neutral-400 filter grayscale'
                      : activePipelineStage === 3
                      ? 'bg-black text-cyan-400 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.25)]'
                      : activePipelineStage === 4
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
                      : 'bg-white text-black border-slate-900 shadow-lg'
                  }`}
                >
                  {/* Left IND Emblem */}
                  <div className="flex flex-col items-center pr-3 border-r-2 border-current text-[9px] font-bold">
                    <span className="text-blue-600 font-black text-[11px]">IND</span>
                    <span className="text-[8px] opacity-70">HSRP</span>
                  </div>

                  {/* Number plate text with condition noise */}
                  <div className="text-2xl sm:text-3xl font-extrabold tracking-widest text-center flex-1">
                    {ocrOutput.extractedText}
                  </div>

                  {/* Security Hologram */}
                  <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-amber-400 to-cyan-400 opacity-80 shadow-sm" />
                </div>

                <div className="w-full flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-white/10">
                  <span>Recognition Confidence:</span>
                  <span
                    className={`font-mono font-bold ${
                      ocrOutput.confidence >= 70 ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {ocrOutput.confidence}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Character Segmentation Confidence Matrix */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <h3 className="text-sm font-bold text-white flex items-center justify-between">
              <span>Character-by-Character OCR Confidence Breakdown</span>
              <span className="text-xs text-blue-400 font-mono font-bold">Tesseract Engine v5.3</span>
            </h3>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {ocrOutput.charBreakdown.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border text-center transition backdrop-blur-md ${
                    item.isUncertain
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-slate-800/30 border-white/10 text-white'
                  }`}
                >
                  <div className="text-lg font-black font-mono">{item.char}</div>
                  <div
                    className={`text-[10px] font-mono mt-1 font-semibold ${
                      item.confidence >= 70 ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {item.confidence}%
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Format Match: {ocrOutput.isFormatValid ? 'Valid Indian VRN Format' : 'Invalid / Degraded Format'}</span>
              </div>
              <span className="font-mono text-slate-400 font-semibold">Latency: {ocrOutput.timeTakenMs}ms</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
