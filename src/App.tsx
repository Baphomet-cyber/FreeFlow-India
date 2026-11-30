import React, { useState } from 'react';
import { TollSystemProvider, useTollSystem } from './context/TollSystemContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { LiveSimulationView } from './components/LiveSimulationView';
import { AnprLabView } from './components/AnprLabView';
import { FastagRegistryView } from './components/FastagRegistryView';
import { VehicleRegistryView } from './components/VehicleRegistryView';
import { TransactionsView } from './components/TransactionsView';
import { ExceptionQueueView } from './components/ExceptionQueueView';
import { TollRateConfigView } from './components/TollRateConfigView';
import { SpeedMonitoringView } from './components/SpeedMonitoringView';
import { AnalyticsReportsView } from './components/AnalyticsReportsView';
import { TestSuiteView } from './components/TestSuiteView';
import { AcademicDocsView } from './components/AcademicDocsView';
import { Menu, X } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { activeView } = useTollSystem();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'live-gantry':
        return <LiveSimulationView />;
      case 'anpr-lab':
        return <AnprLabView />;
      case 'fastags':
        return <FastagRegistryView />;
      case 'vehicles':
        return <VehicleRegistryView />;
      case 'transactions':
        return <TransactionsView />;
      case 'exceptions':
        return <ExceptionQueueView />;
      case 'toll-rates':
        return <TollRateConfigView />;
      case 'speed-monitoring':
        return <SpeedMonitoringView />;
      case 'analytics-reports':
        return <AnalyticsReportsView />;
      case 'test-suite':
        return <TestSuiteView />;
      case 'academic-docs':
        return <AcademicDocsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-500 selection:text-white bg-[radial-gradient(circle_at_50%_0%,#1e293b_0%,#020617_100%)] bg-fixed">
      {/* Top Glass Navigation */}
      <Navbar />

      {/* Mobile Toggle Sub-bar */}
      <div className="md:hidden bg-slate-900/80 backdrop-blur-xl border-b border-white/10 px-4 py-2 flex items-center justify-between">
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="flex items-center gap-2 text-xs font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-700/80 px-3 py-1.5 rounded-lg border border-white/10 cursor-pointer backdrop-blur-md"
        >
          {mobileSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>{mobileSidebarOpen ? 'Close Navigation' : 'Plaza Menu'}</span>
        </button>
        <span className="text-xs font-mono text-blue-400 font-bold uppercase">{activeView}</span>
      </div>

      {/* Main Body */}
      <div className="flex-1 flex">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Mobile Drawer */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative z-10 w-72 bg-slate-900/90 backdrop-blur-2xl border-r border-white/10 h-full overflow-y-auto" onClick={() => setMobileSidebarOpen(false)}>
              <Sidebar />
            </div>
          </div>
        )}

        {/* Content Canvas */}
        <main className="flex-1 overflow-y-auto min-h-[calc(100vh-61px)]">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <TollSystemProvider>
      <MainLayout />
    </TollSystemProvider>
  );
}
