import React, { useState } from 'react';
import {
  Car,
  Search,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Fuel,
  FileText,
  AlertOctagon,
  Eye,
  CheckCircle2
} from 'lucide-react';
import { useTollSystem } from '../context/TollSystemContext';
import { VehicleRecord, VehicleCategory } from '../types';

export const VehicleRegistryView: React.FC = () => {
  const { vehicles, addOrUpdateVehicle, toggleVehicleBlacklist, tollRates, processPassage } = useTollSystem();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newVrn, setNewVrn] = useState<string>('');
  const [newOwner, setNewOwner] = useState<string>('');
  const [newCategory, setNewCategory] = useState<VehicleCategory>('CAR_JEEP_VAN');
  const [newMakeModel, setNewMakeModel] = useState<string>('');
  const [newColor, setNewColor] = useState<string>('White');
  const [newFuel, setNewFuel] = useState<'PETROL' | 'DIESEL' | 'CNG' | 'ELECTRIC'>('DIESEL');
  const [newState, setNewState] = useState<string>('Punjab');
  const [newFastagId, setNewFastagId] = useState<string>('');

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.makeModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.registeredState.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === 'ALL' || v.vehicleCategory === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (newVrn && newOwner) {
      const vObj: VehicleRecord = {
        vehicleNumber: newVrn.toUpperCase().trim(),
        ownerName: newOwner,
        vehicleCategory: newCategory,
        makeModel: newMakeModel || 'Custom Prototype Vehicle',
        color: newColor,
        fuelType: newFuel,
        fastagId: newFastagId.trim() || undefined,
        registeredState: newState,
        chassisNumber: `MA1IND${Math.floor(10000000 + Math.random() * 90000000)}`,
        engineNumber: `ENG-${Math.floor(100000 + Math.random() * 900000)}`,
        insuranceValidTill: '2027-12-31',
        fitnessValidTill: '2035-12-31',
        isBlacklisted: false
      };
      addOrUpdateVehicle(vObj);
      setIsAddModalOpen(false);
      // Reset
      setNewVrn('');
      setNewOwner('');
      setNewMakeModel('');
      setNewFastagId('');
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              National Vahan Vehicle Registry & Verification Database
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30 backdrop-blur-md">
              Vahan 4.0 Standard
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Central repository of vehicle registration records, technical specifications, insurance, fitness certificates, and security flags.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-lg shadow-blue-500/25 cursor-pointer self-start md:self-auto border border-white/10"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Vehicle</span>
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
            placeholder="Search VRN, Owner, Model, State..."
            className="w-full bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-300 font-semibold">Class:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-950/70 backdrop-blur-md border border-white/15 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="ALL" className="bg-slate-900 text-white">All Classes ({vehicles.length})</option>
            {tollRates.map((r) => (
              <option key={r.id} value={r.category} className="bg-slate-900 text-white">
                {r.categoryName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Vehicle Registry Table */}
      <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 text-[11px] uppercase tracking-wider border-b border-white/10">
              <tr>
                <th className="py-3.5 px-4 font-bold">Registration No (VRN)</th>
                <th className="py-3.5 px-4 font-bold">Owner Name</th>
                <th className="py-3.5 px-4 font-bold">Make & Model</th>
                <th className="py-3.5 px-4 font-bold">Category</th>
                <th className="py-3.5 px-4 font-bold">Fuel & State</th>
                <th className="py-3.5 px-4 font-bold">FASTag ID</th>
                <th className="py-3.5 px-4 font-bold">Blacklist Status</th>
                <th className="py-3.5 px-4 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredVehicles.map((veh) => (
                <tr key={veh.vehicleNumber} className="hover:bg-slate-800/30 transition">
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-bold text-white bg-slate-950/80 px-2.5 py-1 rounded-lg border border-white/10 flex items-center gap-1.5 w-max shadow-inner">
                      <Car className="w-3.5 h-3.5 text-blue-400" />
                      <span>{veh.vehicleNumber}</span>
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-bold text-white">
                    {veh.ownerName}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-200">{veh.makeModel}</div>
                    <div className="text-[10px] text-slate-400">{veh.color}</div>
                  </td>

                  <td className="py-3.5 px-4 text-slate-300">
                    {veh.vehicleCategory.replace(/_/g, ' ')}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1 text-slate-300 font-semibold">
                      <Fuel className="w-3 h-3 text-amber-400" />
                      <span>{veh.fuelType}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">{veh.registeredState}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    {veh.fastagId ? (
                      <span className="font-mono text-cyan-400 font-bold">{veh.fastagId}</span>
                    ) : (
                      <span className="text-[10px] text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-500/30 font-semibold backdrop-blur-md">
                        TAG MISSING
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    {veh.isBlacklisted ? (
                      <span className="flex items-center gap-1 text-red-400 font-bold text-[10px] bg-red-500/15 px-2 py-0.5 rounded-full border border-red-500/30 w-max backdrop-blur-md">
                        <AlertOctagon className="w-3 h-3" />
                        <span>BLACKLISTED</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-emerald-400 font-semibold text-[10px] bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30 w-max backdrop-blur-md">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>CLEAR</span>
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => toggleVehicleBlacklist(veh.vehicleNumber)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer backdrop-blur-md ${
                        veh.isBlacklisted
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                          : 'bg-red-500/20 text-red-300 border-red-500/40 hover:bg-red-500/30'
                      }`}
                    >
                      {veh.isBlacklisted ? 'Unblock' : 'Blacklist'}
                    </button>
                    <button
                      onClick={() =>
                        processPassage({
                          vrnInput: veh.vehicleNumber,
                          fastagIdInput: veh.fastagId,
                          vehicleCategoryInput: veh.vehicleCategory,
                          speedKmh: 72.0
                        })
                      }
                      className="px-2.5 py-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 rounded-lg text-[11px] font-semibold border border-blue-500/40 transition cursor-pointer backdrop-blur-md"
                    >
                      Simulate Pass
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Vehicle Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/15 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Car className="w-5 h-5 text-blue-400" />
                <span>Register Vehicle in National Database</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddVehicle} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Registration Number (VRN):</label>
                  <input
                    type="text"
                    required
                    value={newVrn}
                    onChange={(e) => setNewVrn(e.target.value)}
                    placeholder="e.g. DL01AB1234"
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 font-mono uppercase text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Owner Full Name:</label>
                  <input
                    type="text"
                    required
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    placeholder="e.g. Gurpreet Singh"
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 text-white"
                  />
                </div>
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
                  <label className="block text-slate-300 mb-1 font-semibold">Make & Model:</label>
                  <input
                    type="text"
                    value={newMakeModel}
                    onChange={(e) => setNewMakeModel(e.target.value)}
                    placeholder="e.g. Mahindra Scorpio-N"
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Color:</label>
                  <input
                    type="text"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Fuel Type:</label>
                  <select
                    value={newFuel}
                    onChange={(e) => setNewFuel(e.target.value as any)}
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2 py-1.5 text-white"
                  >
                    <option value="DIESEL" className="bg-slate-900 text-white">Diesel</option>
                    <option value="PETROL" className="bg-slate-900 text-white">Petrol</option>
                    <option value="CNG" className="bg-slate-900 text-white">CNG</option>
                    <option value="ELECTRIC" className="bg-slate-900 text-white">Electric</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Affixed FASTag:</label>
                  <input
                    type="text"
                    value={newFastagId}
                    onChange={(e) => setNewFastagId(e.target.value)}
                    placeholder="e.g. FT016"
                    className="w-full bg-slate-950/70 border border-white/15 rounded-xl px-2.5 py-1.5 font-mono uppercase text-white"
                  />
                </div>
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
                  Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
