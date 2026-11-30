import React, { useState } from 'react';
import {
  CreditCard,
  Search,
  Plus,
  IndianRupee,
  ShieldCheck,
  AlertTriangle,
  Radio,
  CheckCircle,
  RefreshCw,
  Edit2
} from 'lucide-react';
import { useTollSystem } from '../context/TollSystemContext';
import { FASTagRecord, TagStatus, VehicleCategory } from '../types';

export const FastagRegistryView: React.FC = () => {
  const { fastags, addOrUpdateFastag, rechargeFastag, processPassage, tollRates } = useTollSystem();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Recharge Modal State
  const [rechargeModalTag, setRechargeModalTag] = useState<FASTagRecord | null>(null);
  const [rechargeAmount, setRechargeAmount] = useState<number>(500);

  // New Tag Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newTagId, setNewTagId] = useState<string>('');
  const [newVrn, setNewVrn] = useState<string>('');
  const [newOwner, setNewOwner] = useState<string>('');
  const [newCategory, setNewCategory] = useState<VehicleCategory>('CAR_JEEP_VAN');
  const [newIssuer, setNewIssuer] = useState<string>('SBI NETC FASTag');
  const [newInitialBalance, setNewInitialBalance] = useState<number>(1000);

  const filteredTags = fastags.filter((t) => {
    const matchesSearch =
      t.fastagId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.ownerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleRechargeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rechargeModalTag && rechargeAmount > 0) {
      rechargeFastag(rechargeModalTag.fastagId, rechargeAmount);
      setRechargeModalTag(null);
    }
  };

  const handleCreateTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTagId && newVrn && newOwner) {
      const newTag: FASTagRecord = {
        fastagId: newTagId.toUpperCase(),
        vehicleNumber: newVrn.toUpperCase(),
        vehicleCategory: newCategory,
        ownerName: newOwner,
        bankIssuer: newIssuer,
        balance: newInitialBalance,
        status: newInitialBalance > 100 ? 'ACTIVE' : 'LOW_BALANCE',
        issuedDate: new Date().toISOString().slice(0, 10),
        rfidChipId: `EPC-96-E2801160${Math.floor(1000000 + Math.random() * 9000000)}`
      };
      addOrUpdateFastag(newTag);
      setIsAddModalOpen(false);
      // Reset form
      setNewTagId('');
      setNewVrn('');
      setNewOwner('');
    }
  };

  const handleSimulateScan = (tag: FASTagRecord) => {
    processPassage({
      vrnInput: tag.vehicleNumber,
      fastagIdInput: tag.fastagId,
      vehicleCategoryInput: tag.vehicleCategory,
      speedKmh: 70.0,
      laneId: 'Lane-01 (Northbound Express)'
    });
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              FASTag RFID Registry & NETC Central Database
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30 backdrop-blur-md">
              Module 3 (Simulated Ledger)
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Manage electronic toll tags, wallet balances, issuing banks, and RFID chip identifiers (EPC Gen2 865–867 MHz).
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-lg shadow-blue-500/25 cursor-pointer self-start md:self-auto border border-white/10"
        >
          <Plus className="w-4 h-4" />
          <span>Issue New FASTag</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-md">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Tag ID, VRN, Owner..."
            className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-300 font-semibold">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="ALL" className="bg-slate-900 text-white">All Statuses ({fastags.length})</option>
            <option value="ACTIVE" className="bg-slate-900 text-white">ACTIVE</option>
            <option value="LOW_BALANCE" className="bg-slate-900 text-white">LOW BALANCE</option>
            <option value="SUSPENDED" className="bg-slate-900 text-white">SUSPENDED</option>
            <option value="BLACKLISTED" className="bg-slate-900 text-white">BLACKLISTED</option>
          </select>
        </div>
      </div>

      {/* FASTags Table */}
      <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 text-[11px] uppercase tracking-wider border-b border-white/10">
              <tr>
                <th className="py-3.5 px-4 font-bold">FASTag ID / RFID</th>
                <th className="py-3.5 px-4 font-bold">Linked Vehicle (VRN)</th>
                <th className="py-3.5 px-4 font-bold">Category</th>
                <th className="py-3.5 px-4 font-bold">Owner & Issuer</th>
                <th className="py-3.5 px-4 font-bold">Wallet Balance</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
                <th className="py-3.5 px-4 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTags.map((tag) => (
                <tr key={tag.fastagId} className="hover:bg-slate-800/30 transition">
                  <td className="py-3.5 px-4">
                    <div className="font-mono font-bold text-white flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-blue-400" />
                      <span>{tag.fastagId}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">{tag.rfidChipId}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-mono font-bold text-emerald-300 bg-slate-950/80 px-2 py-0.5 rounded-md border border-white/10 shadow-inner">
                      {tag.vehicleNumber}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-semibold text-slate-200">
                    {tag.vehicleCategory.replace(/_/g, ' ')}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-bold text-white">{tag.ownerName}</div>
                    <div className="text-[11px] text-slate-400">{tag.bankIssuer}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div
                      className={`font-bold font-mono text-sm ${
                        tag.balance >= 100 ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      ₹{tag.balance.toFixed(2)}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md ${
                        tag.status === 'ACTIVE'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : tag.status === 'LOW_BALANCE'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-red-500/15 text-red-300 border border-red-500/30'
                      }`}
                    >
                      {tag.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => setRechargeModalTag(tag)}
                      className="px-2.5 py-1 bg-slate-800/60 hover:bg-slate-700/70 text-slate-200 rounded-lg text-[11px] font-semibold border border-white/10 transition cursor-pointer backdrop-blur-md"
                    >
                      Recharge
                    </button>
                    <button
                      onClick={() => handleSimulateScan(tag)}
                      className="px-2.5 py-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 rounded-lg text-[11px] font-semibold border border-blue-500/40 transition cursor-pointer backdrop-blur-md"
                      title="Simulate Gantry Toll Passage for this tag"
                    >
                      Scan Toll
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recharge Modal */}
      {rechargeModalTag && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-emerald-400" />
                <span>Simulated Wallet Recharge</span>
              </h3>
              <button
                onClick={() => setRechargeModalTag(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10 space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>FASTag ID:</span>
                <span className="font-mono font-bold text-white">{rechargeModalTag.fastagId}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Linked VRN:</span>
                <span className="font-mono font-bold text-emerald-300">{rechargeModalTag.vehicleNumber}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Current Balance:</span>
                <span className="font-bold text-emerald-400 font-mono">₹{rechargeModalTag.balance.toFixed(2)}</span>
              </div>
            </div>

            <form onSubmit={handleRechargeSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Recharge Amount (INR ₹):</label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {[200, 500, 1000, 2000].map((amt) => (
                    <button
                      type="button"
                      key={amt}
                      onClick={() => setRechargeAmount(amt)}
                      className={`py-1.5 rounded-lg border font-bold transition cursor-pointer ${
                        rechargeAmount === amt
                          ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/25'
                          : 'bg-slate-950/60 text-slate-300 border-white/10 hover:bg-slate-800'
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={50}
                  value={rechargeAmount}
                  onChange={(e) => setRechargeAmount(Number(e.target.value))}
                  className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-3 py-2 text-white font-mono font-bold"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRechargeModalTag(null)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-blue-500/25 cursor-pointer border border-white/10"
                >
                  Confirm Credit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New FASTag Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/15 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-400" />
                <span>Issue New NETC FASTag</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTag} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">FASTag ID:</label>
                  <input
                    type="text"
                    required
                    value={newTagId}
                    onChange={(e) => setNewTagId(e.target.value)}
                    placeholder="e.g. FT015"
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 font-mono uppercase text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Vehicle Registration (VRN):</label>
                  <input
                    type="text"
                    required
                    value={newVrn}
                    onChange={(e) => setNewVrn(e.target.value)}
                    placeholder="e.g. DL01AB9999"
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 font-mono uppercase text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Registered Owner Name:</label>
                <input
                  type="text"
                  required
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Vehicle Category:</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as VehicleCategory)}
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2 py-1.5 text-white"
                  >
                    {tollRates.map((r) => (
                      <option key={r.id} value={r.category} className="bg-slate-900 text-white">
                        {r.categoryName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Initial Wallet Balance (₹):</label>
                  <input
                    type="number"
                    min={0}
                    value={newInitialBalance}
                    onChange={(e) => setNewInitialBalance(Number(e.target.value))}
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 font-mono text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Issuing NETC Member Bank:</label>
                <input
                  type="text"
                  value={newIssuer}
                  onChange={(e) => setNewIssuer(e.target.value)}
                  className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 text-white"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-blue-500/25 cursor-pointer border border-white/10"
                >
                  Register FASTag
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
