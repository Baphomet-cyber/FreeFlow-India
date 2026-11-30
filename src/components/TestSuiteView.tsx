import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Award,
  Sparkles,
  FileCheck2,
  Activity
} from 'lucide-react';
import { useTollSystem } from '../context/TollSystemContext';

export const TestSuiteView: React.FC = () => {
  const { testCases, isTestsRunning, runAcademicTests } = useTollSystem();

  const totalTests = testCases.length;
  const passedCount = testCases.filter((tc) => tc.actual?.passed).length;
  const failedCount = testCases.filter((tc) => tc.actual && !tc.actual.passed).length;
  const executedCount = testCases.filter((tc) => tc.actual !== undefined).length;
  const hasRun = executedCount > 0;

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Automated University Evaluation & Verification Test Suite
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
              12 Academic Test Scenarios
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Formal validation suite testing sensor fusion, cross-identity verification, tariff calculations, exception triage, and speed telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-run-all-tests"
            disabled={isTestsRunning}
            onClick={runAcademicTests}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white transition shadow-lg cursor-pointer border border-white/10 ${
              isTestsRunning
                ? 'bg-slate-800/60 cursor-not-allowed text-slate-400'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/25'
            }`}
          >
            <Play className={`w-4 h-4 fill-current ${isTestsRunning ? 'animate-spin' : ''}`} />
            <span>{isTestsRunning ? 'Executing 12 Test Cases...' : 'Run All 12 Test Cases'}</span>
          </button>
        </div>
      </div>

      {/* Test Execution Summary Box */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center gap-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0 backdrop-blur-md">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Total Scenarios</div>
            <div className="text-lg font-bold text-white">{totalTests} Cases</div>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center gap-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0 backdrop-blur-md">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Passed Assertions</div>
            <div className="text-lg font-bold text-emerald-400">
              {hasRun ? `${passedCount} / ${totalTests}` : 'Pending Run'}
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center gap-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 flex-shrink-0 backdrop-blur-md">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Failed Assertions</div>
            <div className="text-lg font-bold text-red-400">
              {hasRun ? `${failedCount} Failed` : '0'}
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center gap-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0 backdrop-blur-md">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Project Coverage</div>
            <div className="text-lg font-bold text-indigo-300">100% Complete</div>
          </div>
        </div>
      </div>

      {/* Test Cases Table */}
      <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 text-[11px] uppercase tracking-wider border-b border-white/10">
              <tr>
                <th className="py-3.5 px-4 font-bold">Test ID & Name</th>
                <th className="py-3.5 px-4 font-bold">Input Scenario</th>
                <th className="py-3.5 px-4 font-bold">Expected Result</th>
                <th className="py-3.5 px-4 font-bold">Actual Result</th>
                <th className="py-3.5 px-4 font-bold">Latency</th>
                <th className="py-3.5 px-4 text-right font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {testCases.map((tc) => {
                const actual = tc.actual;

                return (
                  <tr key={tc.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white flex items-center gap-2">
                        <span className="font-mono text-emerald-400 font-bold bg-slate-950/80 px-2 py-0.5 rounded-md border border-white/10 shadow-inner">
                          TC-{tc.id < 10 ? `0${tc.id}` : tc.id}
                        </span>
                        <span>{tc.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">{tc.description}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-300">
                      <div>VRN: {tc.input.vrn}</div>
                      <div className="text-cyan-400">Tag: {tc.input.fastagId || 'NONE'}</div>
                      <div className="text-amber-400">Atm: {tc.input.environmentalCondition}</div>
                    </td>

                    <td className="py-3.5 px-4 text-[11px]">
                      <div className="font-mono font-semibold text-emerald-300">
                        {tc.expected.verification}
                      </div>
                      <div className="text-slate-400">Payment: {tc.expected.paymentStatus}</div>
                      <div className="text-slate-500">Toll: ₹{tc.expected.expectedToll}</div>
                    </td>

                    <td className="py-3.5 px-4 text-[11px]">
                      {actual ? (
                        <div>
                          <span className="font-mono font-bold text-white">{actual.verification}</span>
                          <div className="text-slate-400">Payment: {actual.paymentStatus}</div>
                          <div className="text-emerald-400 font-mono">Toll: ₹{actual.calculatedToll}</div>
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">Not executed yet</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                      {actual ? `${actual.latencyMs} ms` : '-'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {actual ? (
                        actual.passed ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-1 rounded-full font-bold text-[10px] backdrop-blur-md">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>PASSED</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-red-500/20 text-red-300 border border-red-500/40 px-2.5 py-1 rounded-full font-bold text-[10px] backdrop-blur-md">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>FAILED</span>
                          </span>
                        )
                      ) : (
                        <span className="text-slate-500 text-[11px]">Ready</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
