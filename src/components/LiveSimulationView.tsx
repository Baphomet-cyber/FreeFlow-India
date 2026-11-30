import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Car,
  Camera,
  Radio,
  Eye,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  IndianRupee,
  Sliders,
  ShieldCheck,
  Zap,
  Upload,
  Video,
  Info,
  Layers,
  Sparkles
} from 'lucide-react';
import { useTollSystem, ProcessPassageParams } from '../context/TollSystemContext';
import { DEMO_PRESETS } from '../data/initialData';
import { VehicleCategory } from '../types';
import { ENVIRONMENTAL_PRESETS } from '../utils/anprEngine';

export const LiveSimulationView: React.FC = () => {
  const {
    tollRates,
    pipelineState,
    processPassage,
    setActiveView
  } = useTollSystem();

  // Mode: Preset, Custom, Image Upload, Webcam
  const [simulationMode, setSimulationMode] = useState<'preset' | 'custom' | 'upload' | 'webcam'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(DEMO_PRESETS[0].id);

  // Custom Form State
  const [customVrn, setCustomVrn] = useState<string>('PB10AB1234');
  const [customFastagId, setCustomFastagId] = useState<string>('FT001');
  const [customCategory, setCustomCategory] = useState<VehicleCategory>('CAR_JEEP_VAN');
  const [customCondition, setCustomCondition] = useState<string>('Clear Daylight');
  const [customSpeed, setCustomSpeed] = useState<number>(72.5);
  const [customLane, setCustomLane] = useState<string>('Lane-01 (Northbound Express)');
  const [manualOcrOverride, setManualOcrOverride] = useState<string>('');
  const [isReturnTrip, setIsReturnTrip] = useState<boolean>(false);

  // Image Upload state
  const [uploadedImageSrc, setUploadedImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Webcam state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isWebcamActive, setIsWebcamActive] = useState<boolean>(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);

  // Start webcam
  const startWebcam = async () => {
    setWebcamError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsWebcamActive(true);
      }
    } catch (err) {
      setWebcamError('Camera access denied or unavailable. You can use Preset or Upload mode instead.');
    }
  };

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsWebcamActive(false);
    }
  };

  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImageSrc(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunPreset = () => {
    const preset = DEMO_PRESETS.find((p) => p.id === selectedPresetId) || DEMO_PRESETS[0];
    processPassage({
      vrnInput: preset.vrn,
      fastagIdInput: preset.fastagId,
      vehicleCategoryInput: preset.category,
      environmentalCondition: preset.condition,
      speedKmh: preset.speed,
      laneId: 'Lane-01 (Northbound Express)',
      isReturnTrip
    });
  };

  const handleRunCustom = () => {
    processPassage({
      vrnInput: customVrn.toUpperCase().trim(),
      fastagIdInput: customFastagId.trim() || undefined,
      vehicleCategoryInput: customCategory,
      environmentalCondition: customCondition,
      speedKmh: customSpeed,
      laneId: customLane,
      manualOcrOverride: manualOcrOverride.trim() || undefined,
      isReturnTrip
    });
  };

  const currentPresetObj = DEMO_PRESETS.find((p) => p.id === selectedPresetId) || DEMO_PRESETS[0];

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Multi-Lane Free-Flow (MLFF) Barrier-Free Tolling Simulator
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30 backdrop-blur-md">
              Sensor Fusion Engine
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Simulate vehicle passage at highway speeds without stopping. Verifies RFID tags, runs ANPR OCR, checks balances, and routes mismatches.
          </p>
        </div>

        {/* Input Mode Selector */}
        <div className="flex flex-wrap items-center bg-slate-950/60 backdrop-blur-md p-1 rounded-xl border border-white/10 self-start md:self-auto shadow-inner">
          <button
            onClick={() => {
              setSimulationMode('preset');
              stopWebcam();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              simulationMode === 'preset' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Academic Presets
          </button>
          <button
            onClick={() => {
              setSimulationMode('custom');
              stopWebcam();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              simulationMode === 'custom' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Custom Vehicle
          </button>
          <button
            onClick={() => {
              setSimulationMode('upload');
              stopWebcam();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              simulationMode === 'upload' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Upload Image
          </button>
          <button
            onClick={() => {
              setSimulationMode('webcam');
              startWebcam();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              simulationMode === 'webcam' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Webcam OCR
          </button>
        </div>
      </div>

      {/* Main Simulation Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Control Panel & Scenario Configuration (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <h3 className="text-sm font-bold text-white flex items-center justify-between">
              <span>Simulation Scenario Controls</span>
              <span className="text-xs text-blue-400 font-mono font-bold">Lane-01 Express</span>
            </h3>

            {/* Mode 1: Academic Presets */}
            {simulationMode === 'preset' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Select University Evaluation Test Scenario:
                  </label>
                  <select
                    value={selectedPresetId}
                    onChange={(e) => setSelectedPresetId(e.target.value)}
                    className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    {DEMO_PRESETS.map((p) => (
                      <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Preset Information Card */}
                <div className="bg-slate-800/30 backdrop-blur-md border border-white/10 p-3.5 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Vehicle Reg No:</span>
                    <span className="font-mono font-bold text-emerald-300 bg-slate-900/80 px-2.5 py-0.5 rounded-lg border border-white/10 shadow-inner">
                      {currentPresetObj.vrn}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>FASTag RFID ID:</span>
                    <span className="font-mono font-bold text-cyan-300">
                      {currentPresetObj.fastagId || 'NONE (Tag Missing)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Vehicle Category:</span>
                    <span className="text-white font-semibold">{currentPresetObj.category.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Simulated Speed:</span>
                    <span className="text-amber-300 font-mono font-bold">{currentPresetObj.speed} km/h</span>
                  </div>
                  <p className="text-[11px] text-slate-400 pt-1.5 border-t border-white/10 leading-relaxed">
                    {currentPresetObj.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="preset-return-trip"
                    checked={isReturnTrip}
                    onChange={(e) => setIsReturnTrip(e.target.checked)}
                    className="rounded bg-slate-950 border-white/20 text-blue-500 focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="preset-return-trip" className="text-xs text-slate-300 cursor-pointer">
                    Apply 24h Return Trip Concession Tariff
                  </label>
                </div>

                <button
                  id="btn-execute-passage"
                  disabled={pipelineState.isProcessing}
                  onClick={handleRunPreset}
                  className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 text-white transition shadow-lg cursor-pointer border border-white/10 ${
                    pipelineState.isProcessing
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border-transparent'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/25'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{pipelineState.isProcessing ? 'Gantry Sensors Scanning...' : 'Execute Highway Passage'}</span>
                </button>
              </div>
            )}

            {/* Mode 2: Custom Vehicle Builder */}
            {simulationMode === 'custom' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1 font-medium">Plate VRN:</label>
                    <input
                      type="text"
                      value={customVrn}
                      onChange={(e) => setCustomVrn(e.target.value.toUpperCase())}
                      placeholder="e.g. PB10AB1234"
                      className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 rounded-xl px-2.5 py-1.5 font-mono font-bold text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 font-medium">FASTag ID:</label>
                    <input
                      type="text"
                      value={customFastagId}
                      onChange={(e) => setCustomFastagId(e.target.value)}
                      placeholder="e.g. FT001 (or blank)"
                      className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 rounded-xl px-2.5 py-1.5 font-mono text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Vehicle Category:</label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as VehicleCategory)}
                    className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
                  >
                    {tollRates.map((r) => (
                      <option key={r.id} value={r.category} className="bg-slate-900 text-white">
                        {r.categoryName} (₹{r.standardRate})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1 font-medium">Atmosphere / Plate:</label>
                    <select
                      value={customCondition}
                      onChange={(e) => setCustomCondition(e.target.value)}
                      className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-2 py-1.5 focus:outline-none focus:border-blue-500"
                    >
                      {Object.keys(ENVIRONMENTAL_PRESETS).map((cond) => (
                        <option key={cond} value={cond} className="bg-slate-900 text-white">
                          {cond}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 font-medium">Speed: {customSpeed} km/h</label>
                    <input
                      type="range"
                      min={30}
                      max={140}
                      value={customSpeed}
                      onChange={(e) => setCustomSpeed(Number(e.target.value))}
                      className="w-full accent-blue-500 mt-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">
                    Manual OCR Override <span className="text-slate-500">(Optional Academic Demonstration)</span>:
                  </label>
                  <input
                    type="text"
                    value={manualOcrOverride}
                    onChange={(e) => setManualOcrOverride(e.target.value.toUpperCase())}
                    placeholder="Force specific OCR text (e.g. PB10AB1234)"
                    className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 rounded-xl px-2.5 py-1.5 font-mono text-amber-300 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  disabled={pipelineState.isProcessing}
                  onClick={handleRunCustom}
                  className="w-full py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white transition shadow-lg shadow-blue-500/25 cursor-pointer mt-2 border border-white/10"
                >
                  Trigger Custom Passage
                </button>
              </div>
            )}

            {/* Mode 3: Image Upload */}
            {simulationMode === 'upload' && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-400">
                  Upload an image of an Indian vehicle or license plate to run through the computer vision ANPR pipeline.
                </p>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-white/15 hover:border-blue-500/60 rounded-2xl p-6 text-center bg-slate-950/50 backdrop-blur-md cursor-pointer transition"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  {uploadedImageSrc ? (
                    <div className="space-y-2">
                      <img
                        src={uploadedImageSrc}
                        alt="Uploaded vehicle"
                        className="max-h-36 mx-auto rounded-xl border border-white/15 object-contain shadow-md"
                      />
                      <p className="text-emerald-400 text-[11px] font-semibold">Image Loaded - Click to change</p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <Upload className="w-6 h-6 text-blue-400 mx-auto" />
                      <p className="font-bold text-slate-200">Click or Drag Vehicle Image Here</p>
                      <p className="text-[11px] text-slate-400">Supports PNG, JPG, WebP</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Associate Registration No (or auto-detect):</label>
                  <input
                    type="text"
                    value={customVrn}
                    onChange={(e) => setCustomVrn(e.target.value.toUpperCase())}
                    className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 rounded-xl px-2.5 py-1.5 font-mono text-white"
                  />
                </div>

                <button
                  disabled={pipelineState.isProcessing}
                  onClick={handleRunCustom}
                  className="w-full py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white transition shadow-lg shadow-blue-500/25 cursor-pointer border border-white/10"
                >
                  Process Uploaded Frame
                </button>
              </div>
            )}

            {/* Mode 4: Live Webcam */}
            {simulationMode === 'webcam' && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-400">
                  Point camera at a printed vehicle registration number or license plate for real-time optical capture.
                </p>

                <div className="relative bg-black rounded-2xl overflow-hidden aspect-video border border-white/15 flex items-center justify-center shadow-lg">
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                  
                  {/* Glowing scanline */}
                  <div className="scan-line" />

                  {/* Bounding box overlay */}
                  <div className="absolute inset-0 border-2 border-blue-400/40 pointer-events-none flex items-center justify-center">
                    <div className="w-3/4 h-16 border-2 border-cyan-400 rounded-xl bg-cyan-500/10 backdrop-blur-sm flex items-center justify-center text-cyan-300 font-mono font-bold text-xs shadow-inner">
                      [ TARGET PLATE SCAN ZONE ]
                    </div>
                  </div>

                  {webcamError && (
                    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md p-4 text-center text-amber-300 flex flex-col items-center justify-center text-xs">
                      <AlertTriangle className="w-6 h-6 mb-2" />
                      <span>{webcamError}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRunCustom}
                    className="flex-1 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white transition cursor-pointer border border-white/10 shadow-lg shadow-blue-500/25"
                  >
                    Capture & Scan Plate
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Real-time Highway Gantry Visualizer Box */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl space-y-2.5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span>Multi-Lane Gantry Sensor Status</span>
            </h4>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="bg-slate-800/30 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[10px]">Lane 01 (Fast)</span>
                <span className="font-bold text-emerald-400">OPEN (MLFF)</span>
              </div>
              <div className="bg-slate-800/30 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[10px]">Lane 02 (Pass)</span>
                <span className="font-bold text-emerald-400">OPEN (MLFF)</span>
              </div>
              <div className="bg-slate-800/30 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[10px]">Lane 03 (Freight)</span>
                <span className="font-bold text-cyan-400">HEAVY TRUCK</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 6-Step Visual Pipeline & Real-Time Result Receipt (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Step-by-Step Processing Visualizer Card */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Live Multi-Sensor Fusion Pipeline</h3>
                <p className="text-xs text-slate-400">Real-time telemetry across overhead RFID antennas and ANPR cameras</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 backdrop-blur-md ${
                  pipelineState.isProcessing
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    pipelineState.isProcessing ? 'bg-amber-400 animate-ping' : 'bg-emerald-400 shadow-[0_0_6px_#22c55e]'
                  }`}
                />
                <span>{pipelineState.isProcessing ? 'Scanning Active' : 'Sensors Primed'}</span>
              </span>
            </div>

            {/* Pipeline Step Cards */}
            <div className="space-y-2.5">
              {pipelineState.steps.map((step, idx) => {
                const isCurrent = pipelineState.isProcessing && pipelineState.currentStepIndex === idx;
                const isFinished = step.status === 'success' || step.status === 'warning' || step.status === 'error';

                return (
                  <div
                    key={step.id}
                    className={`p-3 rounded-xl border transition-all duration-200 backdrop-blur-md ${
                      isCurrent
                        ? 'bg-blue-500/15 border-blue-500/60 shadow-[0_0_18px_rgba(59,130,246,0.25)] scale-[1.01]'
                        : isFinished
                        ? step.status === 'error'
                          ? 'bg-red-500/10 border-red-500/30'
                          : step.status === 'warning'
                          ? 'bg-amber-500/10 border-amber-500/30'
                          : 'bg-slate-800/30 border-white/10'
                        : 'bg-slate-900/30 border-white/5 opacity-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                            step.status === 'success'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : step.status === 'warning'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : step.status === 'error'
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : isCurrent
                              ? 'bg-blue-600 text-white animate-pulse shadow-[0_0_8px_#3b82f6]'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <span className="font-bold text-slate-200">{step.name}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {step.latencyMs > 0 && (
                          <span className="text-[11px] text-slate-400 font-mono">{step.latencyMs}ms</span>
                        )}
                        {step.status === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                        {step.status === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
                        {step.status === 'error' && <XCircle className="w-4 h-4 text-red-400" />}
                      </div>
                    </div>

                    <p
                      className={`text-[11px] mt-1.5 pl-8 font-mono ${
                        step.status === 'error'
                          ? 'text-red-300 font-bold'
                          : step.status === 'warning'
                          ? 'text-amber-300 font-semibold'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.details}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Last Result & Electronic Settlement Receipt */}
          {pipelineState.lastResult && (
            <div
              className={`p-5 rounded-2xl border transition shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] backdrop-blur-xl ${
                pipelineState.lastResult.paymentStatus === 'SUCCESS' || pipelineState.lastResult.paymentStatus === 'EXEMPTED'
                  ? 'bg-emerald-950/25 border-emerald-500/35 shadow-emerald-950/20'
                  : 'bg-amber-950/25 border-amber-500/35 shadow-amber-950/20'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      pipelineState.lastResult.paymentStatus === 'SUCCESS' ? 'bg-emerald-400 shadow-[0_0_8px_#22c55e]' : 'bg-amber-400 shadow-[0_0_8px_#f59e0b]'
                    }`}
                  />
                  <h4 className="text-sm font-bold text-white tracking-wide">
                    {pipelineState.lastResult.paymentStatus === 'SUCCESS'
                      ? 'Electronic Toll Settlement Complete'
                      : pipelineState.lastResult.paymentStatus === 'EXEMPTED'
                      ? 'Passage Exempted (Two-Wheeler Tariff)'
                      : 'Exception Triggered – Routing to Triage Queue'}
                  </h4>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold backdrop-blur-md ${
                    pipelineState.lastResult.paymentStatus === 'SUCCESS'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {pipelineState.lastResult.paymentStatus}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-3.5 text-xs">
                <div className="bg-slate-900/60 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Optical ANPR</span>
                  <span className="font-mono font-bold text-white text-sm">
                    {pipelineState.lastResult.anprText}
                  </span>
                  <span className="text-[10px] text-emerald-400 block mt-0.5 font-semibold">
                    {pipelineState.lastResult.anprConfidence}% Conf.
                  </span>
                </div>

                <div className="bg-slate-900/60 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">RFID Payload</span>
                  <span className="font-mono font-bold text-cyan-300 text-sm truncate block">
                    {pipelineState.lastResult.rfidText || 'NO_TAG'}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {pipelineState.lastResult.fastagId || 'N/A'}
                  </span>
                </div>

                <div className="bg-slate-900/60 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Toll Amount</span>
                  <span className="font-bold text-emerald-400 text-sm">
                    ₹{pipelineState.lastResult.tollAmount.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {pipelineState.lastResult.category.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="bg-slate-900/60 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total Latency</span>
                  <span className="font-bold text-purple-300 text-sm">
                    {pipelineState.lastResult.totalLatencyMs} ms
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                    Speed: {pipelineState.lastResult.speedKmh.toFixed(1)} km/h
                  </span>
                </div>
              </div>

              {/* Action Buttons if Exception */}
              {pipelineState.lastResult.exceptionId && (
                <div className="flex items-center justify-between pt-2.5 border-t border-white/10 text-xs">
                  <span className="text-amber-300 font-semibold">
                    Exception Ticket: <span className="font-mono font-bold">{pipelineState.lastResult.exceptionId}</span>
                  </span>
                  <button
                    onClick={() => setActiveView('exceptions')}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold transition cursor-pointer shadow-md shadow-amber-900/30"
                  >
                    Open in Exception Queue
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
