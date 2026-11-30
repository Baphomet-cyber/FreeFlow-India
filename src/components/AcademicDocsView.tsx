import React, { useState } from 'react';
import {
  FileCode,
  BookOpen,
  Copy,
  Check,
  Download,
  Layers,
  Cpu,
  Database,
  ArrowRight,
  ShieldCheck,
  Zap,
  Info,
  GitBranch,
  Terminal
} from 'lucide-react';
import { PYTHON_PROJECT_FILES } from '../data/pythonCodePackage';

export const AcademicDocsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'report' | 'diagrams' | 'python-code'>('report');
  const [selectedPyFile, setSelectedPyFile] = useState<string>('app.py');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const handleCopyCode = (filename: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedFile(filename);
    setTimeout(() => setCopiedFile(null), 2500);
  };

  const handleDownloadAllPy = () => {
    const bundleText = PYTHON_PROJECT_FILES
      .map(
        (f) =>
          `\n# ========================================================\n# FILE: ${f.path} (${f.description})\n# ========================================================\n\n${f.code}`
      )
      .join('\n\n');

    const blob = new Blob([bundleText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'FreeFlow_India_Python_Backend_Source_Package.py';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentFileObj =
    PYTHON_PROJECT_FILES.find((f) => f.filename === selectedPyFile) || PYTHON_PROJECT_FILES[0];
  const currentCode = currentFileObj ? currentFileObj.code : '';

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Academic Major Project Documentation & Standalone Python Deliverables
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30 backdrop-blur-md">
              Module 11 Deliverables Hub
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            System architectural design, database schemas, sensor fusion algorithms, and the complete standalone Python/Flask backend codebase.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center bg-slate-950/70 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 self-start md:self-auto shadow-inner">
          <button
            onClick={() => setActiveTab('report')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'report' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 border border-white/10' : 'text-slate-400 hover:text-white'
            }`}
          >
            Project Report
          </button>
          <button
            onClick={() => setActiveTab('diagrams')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'diagrams' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 border border-white/10' : 'text-slate-400 hover:text-white'
            }`}
          >
            Architecture & Flowcharts
          </button>
          <button
            onClick={() => setActiveTab('python-code')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'python-code' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 border border-white/10' : 'text-slate-400 hover:text-white'
            }`}
          >
            Python Backend Source Code
          </button>
        </div>
      </div>

      {/* TAB 1: Complete Academic Project Report */}
      {activeTab === 'report' && (
        <div className="space-y-6 text-slate-300 text-xs">
          {/* Executive Summary */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-400" />
              <span>1. Abstract & System Motivation</span>
            </h3>
            <p className="leading-relaxed text-slate-300">
              India&apos;s National Highway network currently utilizes boom-barrier FASTag plazas, which require vehicles to decelerate to a complete stop or near-stop (&lt;10 km/h). This bottleneck causes queue delays, fuel wastage, and carbon emissions at peak hours. <strong>FreeFlow India</strong> implements a simulated <strong>Multi-Lane Free-Flow (MLFF) Electronic Toll Collection System</strong> capable of processing high-speed traffic (up to 120 km/h) without physical boom barriers.
            </p>
            <p className="leading-relaxed text-slate-300">
              The system fuses <strong>Passive UHF RFID (865–867 MHz)</strong> with <strong>Automated Number Plate Recognition (ANPR)</strong> powered by high-speed NIR strobe computer vision. Cross-verification algorithms validate tag identity against optical plate extraction in sub-300ms latency, routing unreadable or mismatched passages to an automated triage and e-challan enforcement queue.
            </p>
          </div>

          {/* Core Objectives & Key Modules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>2. Key Functional Objectives</span>
              </h3>
              <ul className="space-y-2 list-disc list-inside text-slate-300">
                <li>Zero-stop, barrier-free passage detection across 3 simulated highway lanes.</li>
                <li>Dual sensor fusion (RFID FASTag EPC Gen2 + ANPR OCR Character Segmentation).</li>
                <li>Cross-verification logic detecting tag swaps, plate tampering, and cloning fraud.</li>
                <li>Dynamic toll matrix supporting 7 NHAI vehicle categories and 24h return journey concessions.</li>
                <li>Comprehensive exception triage workflow for operators and administrators.</li>
              </ul>
            </div>

            <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>3. Research Limitations & Future Scope</span>
              </h3>
              <ul className="space-y-2 list-disc list-inside text-slate-300">
                <li>
                  <strong>Optical Perturbations:</strong> Heavy monsoon mud splatter and dense Himalayan winter fog reduce raw OCR accuracy to ~68% without NIR strobe assist.
                </li>
                <li>
                  <strong>Heavy Vehicle Occlusion:</strong> High-speed tailgating by freight trailers can temporarily occlude front plates, necessitating rear-facing ANPR cameras.
                </li>
                <li>
                  <strong>Next Phase:</strong> Future integration with GNSS (GPS/NavIC) satellite virtual tolling to complement overhead MLFF gantry infrastructure.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Architecture Diagrams & Flowcharts */}
      {activeTab === 'diagrams' && (
        <div className="space-y-6 text-xs">
          {/* Architectural Pipeline Diagram */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              <span>Multi-Sensor Barrier-Free Tolling Pipeline Architecture</span>
            </h3>

            <div className="bg-slate-950/80 backdrop-blur-md p-4 rounded-xl border border-white/10 font-mono text-[11px] text-emerald-400 overflow-x-auto whitespace-pre leading-relaxed shadow-inner">
{`+----------------------------------------------------------------------------------------------------+
|                                    NHAI OVERHEAD MLFF GANTRY (80-120 km/h)                         |
+----------------------------------------------------------------------------------------------------+
       |                                              |                                   |
       v                                              v                                   v
[ 24GHz Doppler Radar ]                    [ Passive UHF RFID Reader ]           [ Dual 4K NIR ANPR Camera ]
  - Velocity Tracking                         - EPC Gen2 865-867 MHz                - High-Speed Strobe Trigger
  - Overspeed Detection                       - EPC Chip ID + Tag Payload           - 60 FPS Optical Stream
       |                                              |                                   |
       +--------------------+                         |                                   |
                            |                         v                                   v
                            |               [ RFID FASTag Payload ]              [ Raw Plate Frame ]
                            |                         |                                   |
                            |                         |                                   v
                            |                         |                       [ Image Preprocessing ]
                            |                         |                         - Bilateral Filter
                            |                         |                         - Canny Edge Detection
                            |                         |                         - Perspective Rectify
                            |                         |                                   |
                            |                         |                                   v
                            |                         |                       [ Tesseract OCR Engine ]
                            |                         |                         - Alphanumeric Glyphs
                            |                         |                         - Confidence Matrix
                            |                         |                                   |
                            |                         +-----------------+-----------------+
                            |                                           |
                            |                                           v
                            |                         [ Identity Verification & Fuzzy Match Engine ]
                            |                           - String Levenshtein Distance
                            |                           - Cross-check with National Vahan DB
                            |                                           |
                            |               +---------------------------+---------------------------+
                            |               | (MATCH)                                               | (MISMATCH / MISSING)
                            |               v                                                       v
                            |       [ Toll Calculation ]                                    [ Exception Queue ]
                            |         - NHAI Category Tariff                                  - Tag-Plate Discrepancy
                            |         - 24h Return Journey Discount                           - Operator Manual Review
                            |         - Local Exemption Rules                                 - Automated E-Challan
                            |               |
                            |               v
                            |       [ NPCI NETC Clearing ]
                            |         - Wallet Balance Debit
                            |         - Transaction Settlement
                            +-------------> |
                                            v
                            [ Immutable Transaction Ledger & Central Analytics ]`}
            </div>
          </div>

          {/* Database Entity-Relationship Architecture */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>Database Entity-Relationship (ER) Schema Model</span>
            </h3>

            <div className="bg-slate-950/80 backdrop-blur-md p-4 rounded-xl border border-white/10 font-mono text-[11px] text-cyan-300 overflow-x-auto whitespace-pre leading-relaxed shadow-inner">
{`[ USERS ] 1 ------------ * [ AUDIT_LOGS ]
  - id (PK)
  - username
  - password_hash (SHA256)
  - role (ADMIN | OPERATOR)

[ VEHICLES ] 1 --------- 1? [ FASTAGS ]
  - vehicle_number (PK)        - fastag_id (PK)
  - owner_name                 - vehicle_number (FK)
  - vehicle_category           - rfid_chip_id (EPC-96)
  - make_model                 - bank_issuer
  - fuel_type                  - balance
  - is_blacklisted             - status (ACTIVE | LOW_BAL | SUSPENDED)

[ TOLL_RATES ] 1 ------- * [ TRANSACTIONS ]
  - id (PK)                    - transaction_id (PK)
  - category                   - vehicle_number (FK)
  - standard_rate              - fastag_id (FK)
  - return_trip_rate           - deducted_amount
  - monthly_pass_rate          - verification_result (MATCH | MISMATCH)
                               - payment_status (SUCCESS | INSUFFICIENT)
                               - speed_kmh
                               - processing_time_ms

[ TRANSACTIONS ] 1 ----- 0..1 [ EXCEPTIONS ]
                               - exception_id (PK)
                               - transaction_id (FK)
                               - exception_type
                               - status (Pending | Resolved)
                               - resolution_action`}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Standalone Python Backend Source Code Hub */}
      {activeTab === 'python-code' && (
        <div className="space-y-4 text-xs">
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-md">
            <div className="flex flex-wrap items-center gap-1.5">
              {PYTHON_PROJECT_FILES.map((file) => (
                <button
                  key={file.filename}
                  onClick={() => setSelectedPyFile(file.filename)}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition cursor-pointer backdrop-blur-md ${
                    selectedPyFile === file.filename
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 border border-white/15'
                      : 'bg-slate-950/70 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  {file.filename}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopyCode(selectedPyFile, currentCode)}
                className="flex items-center gap-1.5 bg-slate-800/60 hover:bg-slate-700/70 text-slate-200 border border-white/10 px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer backdrop-blur-md"
              >
                {copiedFile === selectedPyFile ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>

              <button
                onClick={handleDownloadAllPy}
                className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-3.5 py-1.5 rounded-xl font-bold transition shadow-lg shadow-blue-500/25 cursor-pointer border border-white/10"
                title="Download All Python Files in a Single Deliverables File"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Python Package</span>
              </button>
            </div>
          </div>

          {/* Syntax Highlighted Code Viewer */}
          <div className="bg-slate-950/80 backdrop-blur-2xl rounded-2xl border border-white/10 overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/60 border-b border-white/10 font-mono text-[11px] text-slate-400">
              <div>
                <span className="text-white font-bold">{selectedPyFile}</span>
                <span className="ml-2 text-slate-400 font-medium">({currentFileObj.description})</span>
              </div>
              <span className="text-blue-400 font-semibold">Python 3.10+ / Flask / OpenCV / SQLite</span>
            </div>

            <pre className="p-4 font-mono text-[11px] text-emerald-300/90 overflow-x-auto max-h-[550px] leading-relaxed select-all">
              <code>{currentCode}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
