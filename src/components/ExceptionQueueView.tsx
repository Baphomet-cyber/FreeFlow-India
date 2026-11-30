import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search,
  FileText,
  CreditCard,
  Car,
  Eye,
  ShieldAlert,
  ArrowRight,
  Edit2,
  Send,
  AlertOctagon,
  History
} from 'lucide-react';
import { useTollSystem } from '../context/TollSystemContext';
import { ExceptionRecord } from '../types';

export const ExceptionQueueView: React.FC = () => {
  const { exceptions, resolveException, vehicles, fastags, currentUser } = useTollSystem();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('Pending');

  // Active Resolution Modal
  const [selectedException, setSelectedException] = useState<ExceptionRecord | null>(null);
  const [actionNotes, setActionNotes] = useState<string>('');
  const [overrideVrn, setOverrideVrn] = useState<string>('');

  const filteredExceptions = exceptions.filter((e) => {
    const matchesSearch =
      e.exceptionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.fastagId && e.fastagId.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === 'ALL' || e.exceptionType === typeFilter;
    const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleAction = (
    action: 'APPROVE' | 'OVERRIDE_PLATE' | 'ISSUE_CHALLAN' | 'REJECT' | 'BLACKLIST'
  ) => {
    if (!selectedException) return;

    resolveException(
      selectedException.exceptionId,
      action,
      actionNotes || `Resolved by ${currentUser.name} (${currentUser.role})`,
      action === 'OVERRIDE_PLATE' ? overrideVrn : undefined
    );

    setSelectedException(null);
    setActionNotes('');
    setOverrideVrn('');
  };

  const activeVehRecord = selectedException ? vehicles.find((v) => v.vehicleNumber === selectedException.vehicleNumber) : null;
  const activeTagRecord = selectedException?.fastagId ? fastags.find((t) => t.fastagId === selectedException.fastagId) : null;

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Toll Exception Triage & Dispute Resolution Queue
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 backdrop-blur-md">
              Module 7 Operator Console
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Review tag-plate mismatches, low balance passages, unreadable optical OCR frames, and blacklisted vehicles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-950/70 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-xs shadow-inner">
            <span className="text-slate-400">Pending Triage: </span>
            <span className="font-bold text-amber-400">
              {exceptions.filter((e) => e.status === 'Pending').length} cases
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-md">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Exception ID, VRN, Tag..."
            className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="ALL" className="bg-slate-900 text-white">All Statuses ({exceptions.length})</option>
            <option value="Pending" className="bg-slate-900 text-white">Pending Only</option>
            <option value="Resolved" className="bg-slate-900 text-white">Resolved</option>
            <option value="Rejected" className="bg-slate-900 text-white">Rejected</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="ALL" className="bg-slate-900 text-white">All Exception Types</option>
            <option value="FASTAG_ANPR_MISMATCH" className="bg-slate-900 text-white">FASTAG_ANPR_MISMATCH</option>
            <option value="INSUFFICIENT_BALANCE" className="bg-slate-900 text-white">INSUFFICIENT_BALANCE</option>
            <option value="FASTAG_MISSING" className="bg-slate-900 text-white">FASTAG_MISSING</option>
            <option value="LOW_ANPR_CONFIDENCE" className="bg-slate-900 text-white">LOW_ANPR_CONFIDENCE</option>
            <option value="OCR_FAILURE" className="bg-slate-900 text-white">OCR_FAILURE</option>
            <option value="SPEED_VIOLATION" className="bg-slate-900 text-white">SPEED_VIOLATION</option>
          </select>
        </div>
      </div>

      {/* Exception Records Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredExceptions.map((exc) => (
          <div
            key={exc.exceptionId}
            className={`p-5 rounded-2xl border transition shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] backdrop-blur-xl ${
              exc.status === 'Pending'
                ? 'bg-slate-900/60 border-amber-500/40 hover:border-amber-500/80 shadow-amber-500/5'
                : 'bg-slate-900/40 border-white/10'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className={`w-4 h-4 ${exc.status === 'Pending' ? 'text-amber-400' : 'text-slate-500'}`}
                />
                <span className="font-mono font-bold text-white text-xs">{exc.exceptionId}</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md ${
                  exc.status === 'Pending'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                {exc.status}
              </span>
            </div>

            <div className="my-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Type:</span>
                <span className="font-semibold text-amber-300 font-mono text-[11px]">
                  {exc.exceptionType.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Plate Number:</span>
                <span className="font-mono font-bold text-white bg-slate-950/80 px-2 py-0.5 rounded-md border border-white/10 shadow-inner">
                  {exc.vehicleNumber}
                </span>
              </div>
              {exc.fastagId && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Scanned FASTag:</span>
                  <span className="font-mono text-cyan-300">{exc.fastagId}</span>
                </div>
              )}
              <p className="text-[11px] text-slate-400 pt-1 leading-relaxed border-t border-white/5">
                {exc.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
              <span className="text-slate-400 text-[10px] font-mono">{exc.timestamp}</span>

              {exc.status === 'Pending' ? (
                <button
                  onClick={() => {
                    setSelectedException(exc);
                    setOverrideVrn(exc.vehicleNumber);
                  }}
                  className="px-3 py-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-xl font-bold transition cursor-pointer flex items-center gap-1 shadow-md shadow-amber-900/30 text-xs"
                >
                  <span>Resolve & Triage</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              ) : (
                <div className="text-right">
                  <span className="text-[11px] text-emerald-400 font-semibold block">{exc.operatorAction || 'Resolved'}</span>
                  <span className="text-[10px] text-slate-500">At {exc.resolvedAt || exc.timestamp}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Side-by-Side Resolution Modal */}
      {selectedException && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/15 rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">
                  Multi-Sensor Exception Resolution Console
                </h3>
              </div>
              <button
                onClick={() => setSelectedException(null)}
                className="text-slate-400 hover:text-white text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Side-by-Side Comparison Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Left Box: Optical ANPR Capture */}
              <div className="bg-slate-950/60 backdrop-blur-md p-4 rounded-xl border border-white/10 space-y-2">
                <h4 className="font-bold text-cyan-300 flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                  <Eye className="w-4 h-4" />
                  <span>1. ANPR Optical OCR Camera Frame</span>
                </h4>
                <div className="py-3 text-center bg-slate-900/80 rounded-xl border border-white/10 shadow-inner">
                  <span className="font-mono font-black text-xl text-white tracking-wider">
                    {selectedException.vehicleNumber}
                  </span>
                </div>
                <div className="space-y-1 text-slate-400">
                  <div>Captured Class: <span className="text-slate-200">{selectedException.vehicleCategory}</span></div>
                  <div>Capture Time: <span className="text-slate-200">{selectedException.timestamp}</span></div>
                  <div>Exception Reason: <span className="text-amber-300 font-semibold">{selectedException.exceptionType}</span></div>
                </div>
              </div>

              {/* Right Box: FASTag / Vahan Database Record */}
              <div className="bg-slate-950/60 backdrop-blur-md p-4 rounded-xl border border-white/10 space-y-2">
                <h4 className="font-bold text-emerald-300 flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                  <CreditCard className="w-4 h-4" />
                  <span>2. RFID / National Vahan Database Record</span>
                </h4>
                {activeTagRecord ? (
                  <div className="space-y-1 text-slate-300">
                    <div className="flex justify-between">
                      <span>Tag ID:</span>
                      <span className="font-mono font-bold text-cyan-400">{activeTagRecord.fastagId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Linked VRN in Tag:</span>
                      <span className="font-mono font-bold text-amber-400">{activeTagRecord.vehicleNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tag Owner:</span>
                      <span className="font-semibold text-white">{activeTagRecord.ownerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Wallet Balance:</span>
                      <span className="font-bold text-emerald-400 font-mono">₹{activeTagRecord.balance.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tag Status:</span>
                      <span className="font-bold text-white">{activeTagRecord.status}</span>
                    </div>
                  </div>
                ) : activeVehRecord ? (
                  <div className="space-y-1 text-slate-300">
                    <div className="flex justify-between">
                      <span>Registered Owner:</span>
                      <span className="font-semibold text-white">{activeVehRecord.ownerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Make & Model:</span>
                      <span className="text-slate-200">{activeVehRecord.makeModel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Blacklist Flag:</span>
                      <span className={activeVehRecord.isBlacklisted ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {activeVehRecord.isBlacklisted ? 'BLACKLISTED' : 'CLEAR'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-400 py-3 text-center">No matching tag or vehicle database record found.</p>
                )}
              </div>
            </div>

            {/* Operator Notes and Actions */}
            <div className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Operator Resolution Notes / Justification:</label>
                <input
                  type="text"
                  value={actionNotes}
                  onChange={(e) => setActionNotes(e.target.value)}
                  placeholder="e.g. Visual confirmation of plate match, force deducted from tag."
                  className="w-full bg-slate-950/70 border border-white/15 text-white rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                <button
                  onClick={() => handleAction('APPROVE')}
                  className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition cursor-pointer text-center shadow-md shadow-emerald-900/30"
                >
                  Approve & Force Toll
                </button>

                <button
                  onClick={() => handleAction('ISSUE_CHALLAN')}
                  className="p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition cursor-pointer text-center shadow-md shadow-blue-900/30"
                >
                  Issue E-Challan
                </button>

                <button
                  onClick={() => handleAction('BLACKLIST')}
                  className="p-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold transition cursor-pointer text-center shadow-md shadow-red-900/30"
                >
                  Blacklist Plate
                </button>

                <button
                  onClick={() => handleAction('REJECT')}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition cursor-pointer text-center border border-white/10"
                >
                  Reject & Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
