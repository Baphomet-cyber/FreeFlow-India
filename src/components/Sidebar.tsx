import React from 'react';
import {
  LayoutDashboard,
  Radio,
  Eye,
  CreditCard,
  Car,
  Receipt,
  AlertTriangle,
  Coins,
  Gauge,
  BarChart3,
  CheckCircle2,
  FileCode,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useTollSystem, ActiveView } from '../context/TollSystemContext';

export const Sidebar: React.FC = () => {
  const { activeView, setActiveView, exceptions, currentUser } = useTollSystem();

  const pendingExceptions = exceptions.filter((e) => e.status === 'Pending').length;

  const navItems: {
    id: ActiveView;
    label: string;
    icon: React.ElementType;
    badge?: number;
    adminOnly?: boolean;
    category?: string;
  }[] = [
    // Main Operations
    { id: 'dashboard', label: 'Control Dashboard', icon: LayoutDashboard, category: 'Core Monitoring' },
    { id: 'live-gantry', label: 'Live Gantry Arena', icon: Radio, category: 'Core Monitoring' },
    { id: 'anpr-lab', label: 'ANPR Optical Lab', icon: Eye, category: 'Core Monitoring' },
    
    // Data Repositories
    { id: 'fastags', label: 'FASTag Registry DB', icon: CreditCard, category: 'Data & Transactions' },
    { id: 'vehicles', label: 'Vahan Vehicle DB', icon: Car, category: 'Data & Transactions' },
    { id: 'transactions', label: 'Transaction Ledger', icon: Receipt, category: 'Data & Transactions' },
    {
      id: 'exceptions',
      label: 'Exception Queue',
      icon: AlertTriangle,
      badge: pendingExceptions,
      category: 'Data & Transactions'
    },

    // System Control & Hardware
    { id: 'toll-rates', label: 'Toll Tariff Matrix', icon: Coins, adminOnly: true, category: 'Configuration' },
    { id: 'speed-monitoring', label: 'Speed Radar Telemetry', icon: Gauge, category: 'Configuration' },

    // Academic Evaluation & Project Deliverables
    { id: 'analytics-reports', label: 'System Performance', icon: BarChart3, category: 'Project Deliverables' },
    { id: 'test-suite', label: 'Test Suite (12 Scenarios)', icon: CheckCircle2, category: 'Project Deliverables' },
    { id: 'academic-docs', label: 'Report & Python Code', icon: FileCode, category: 'Project Deliverables' }
  ];

  let lastCategory = '';

  return (
    <aside
      id="freeflow-sidebar"
      className="w-64 bg-slate-900/75 backdrop-blur-2xl border-r border-white/10 flex flex-col flex-shrink-0 min-h-[calc(100vh-61px)] text-slate-300 shadow-[4px_0_24px_rgba(0,0,0,0.25)]"
    >
      {/* User Badge Profile */}
      <div className="p-3.5 border-b border-white/10 bg-slate-950/30 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-sm">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full ${
                  currentUser.role === 'ADMIN' ? 'bg-blue-400 shadow-[0_0_6px_#3b82f6]' : 'bg-emerald-400 shadow-[0_0_6px_#22c55e]'
                }`}
              />
              <span className="font-mono text-slate-400 text-[10px] uppercase tracking-wider font-semibold">{currentUser.role} PRIVILEGES</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Group */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const showHeader = item.category && item.category !== lastCategory;
          if (showHeader) {
            lastCategory = item.category || '';
          }

          const isActive = activeView === item.id;
          const Icon = item.icon;

          return (
            <React.Fragment key={item.id}>
              {showHeader && (
                <div className="pt-3.5 pb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400/80">
                  {item.category}
                </div>
              )}

              <button
                id={`sidebar-nav-${item.id}`}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-blue-500/15 text-blue-400 border border-blue-500/35 shadow-[0_0_15px_rgba(59,130,246,0.15)] font-bold backdrop-blur-md'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-blue-500 text-white shadow-sm'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {item.adminOnly && currentUser.role !== 'ADMIN' && (
                  <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-md bg-slate-800/80 text-slate-400 border border-white/10 font-bold">
                    Lock
                  </span>
                )}
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {/* Footer Info Box */}
      <div className="p-3 border-t border-white/10 bg-slate-950/40 backdrop-blur-md text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5 text-blue-400 font-semibold mb-1">
          <Zap className="w-3.5 h-3.5 text-blue-400" />
          <span>MLFF FreeFlow Active</span>
        </div>
        <p className="text-slate-400 text-[10px] leading-snug">
          Multi-sensor RFID UHF 865MHz + 4K ANPR fusion barrier-free tolling system.
        </p>
      </div>
    </aside>
  );
};
