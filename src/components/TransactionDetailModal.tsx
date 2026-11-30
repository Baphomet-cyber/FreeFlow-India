import React from 'react';
import { Receipt, Calendar, Clock, Radio, Eye, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';
import { TransactionRecord } from '../types';
import { extractDateKeyIST, extractDisplayTimeIST, formatDateHuman } from '../utils/istDate';

interface TransactionDetailModalProps {
  transaction: TransactionRecord | null;
  onClose: () => void;
  onOpenExceptions?: () => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
  onOpenExceptions
}) => {
  if (!transaction) return null;

  const dateKey = extractDateKeyIST(transaction.timestamp, transaction.dateIst);
  const displayDate = formatDateHuman(dateKey, true);
  const displayTime = extractDisplayTimeIST(transaction.timestamp);
  const isSettled =
    transaction.paymentStatus === 'SUCCESS' || transaction.paymentStatus === 'EXEMPTED';

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900/95 backdrop-blur-2xl border border-white/15 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-400" />
            <span>Electronic Toll Settlement Record</span>
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm px-2 py-1 rounded-lg hover:bg-white/5 transition cursor-pointer"
            aria-label="Close receipt modal"
          >
            ✕
          </button>
        </div>

        {/* Status Banner */}
        <div
          className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs ${
            isSettled
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            {isSettled ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            )}
            <span>Payment Status: {transaction.paymentStatus.replace(/_/g, ' ')}</span>
          </div>
          <span className="font-mono text-[11px] font-semibold">
            {transaction.verificationResult}
          </span>
        </div>

        {/* Core Metadata */}
        <div className="bg-slate-950/60 backdrop-blur-md p-4 rounded-xl border border-white/10 space-y-2.5 text-xs">
          <div className="flex justify-between border-b border-white/10 pb-2">
            <span className="text-slate-400">Transaction ID:</span>
            <span className="font-mono font-bold text-white">{transaction.transactionId}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              <span>Passage Date (IST):</span>
            </span>
            <span className="font-semibold text-slate-200">{displayDate}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              <span>Exact Timestamp:</span>
            </span>
            <span className="font-mono text-slate-200">{displayTime}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-400">Plaza & Toll Lane:</span>
            <span className="text-slate-200 font-medium text-right">{transaction.laneId}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-400">Vehicle Number (VRN):</span>
            <span className="font-mono font-bold text-emerald-300 bg-slate-900 px-2 py-0.5 rounded border border-white/10">
              {transaction.vehicleNumber}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-400">Vehicle Category:</span>
            <span className="text-slate-200 font-medium">
              {transaction.vehicleCategory.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-400">FASTag RFID ID:</span>
            <span className="font-mono text-cyan-300 font-semibold">{transaction.fastagId}</span>
          </div>

          {/* Sensor Fusion Cross-Check */}
          <div className="grid grid-cols-2 gap-2 pt-1.5">
            <div className="bg-slate-900/70 p-2.5 rounded-lg border border-white/10">
              <div className="text-[10px] text-slate-400 flex items-center gap-1 uppercase font-semibold">
                <Eye className="w-3 h-3 text-cyan-400" />
                <span>ANPR OCR Read</span>
              </div>
              <div className="font-mono font-bold text-white mt-0.5">{transaction.anprResult}</div>
              {transaction.anprConfidence !== undefined && (
                <div className="text-[10px] text-cyan-400 font-mono">
                  Confidence: {transaction.anprConfidence}%
                </div>
              )}
            </div>

            <div className="bg-slate-900/70 p-2.5 rounded-lg border border-white/10">
              <div className="text-[10px] text-slate-400 flex items-center gap-1 uppercase font-semibold">
                <Radio className="w-3 h-3 text-teal-400" />
                <span>RFID Tag VRN</span>
              </div>
              <div className="font-mono font-bold text-cyan-300 mt-0.5">
                {transaction.fastagResult}
              </div>
              <div className="text-[10px] text-slate-400 font-mono">EPC Gen2 UHF</div>
            </div>
          </div>

          <div className="flex justify-between pt-1">
            <span className="text-slate-400">Gantry Velocity:</span>
            <span className="font-mono text-amber-300 font-semibold">{transaction.speedKmh} km/h</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-400">Processing Latency:</span>
            <span className="font-mono text-purple-300 font-semibold">
              {transaction.processingTimeMs} ms
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-400">Assessed Toll Tariff:</span>
            <span className="font-mono text-slate-200">₹{transaction.tollAmount.toFixed(2)}</span>
          </div>

          <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm font-bold">
            <span className="text-slate-200">Toll Amount Deducted:</span>
            <span className="text-emerald-400 font-mono">₹{transaction.deductedAmount.toFixed(2)}</span>
          </div>

          {transaction.paymentRefId && (
            <div className="flex justify-between text-[11px] text-slate-400 pt-1">
              <span>NPCI NETC Settlement Ref:</span>
              <span className="font-mono text-slate-300">{transaction.paymentRefId}</span>
            </div>
          )}

          {transaction.exceptionId && (
            <div className="flex justify-between items-center text-[11px] text-amber-300 pt-1">
              <span className="flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Linked Exception ID:</span>
              </span>
              <span className="font-mono font-bold">{transaction.exceptionId}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-1">
          {transaction.exceptionId && onOpenExceptions && (
            <button
              onClick={() => {
                onClose();
                onOpenExceptions();
              }}
              className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold transition text-xs cursor-pointer shadow-md"
            >
              Open Exception Queue
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition text-xs cursor-pointer border border-white/10"
          >
            Close Record
          </button>
        </div>
      </div>
    </div>
  );
};
