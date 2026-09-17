import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { GeospatialDashboard } from './components/GeospatialDashboard';
import { OverviewTab } from './components/OverviewTab';
import { ExplorerTab } from './components/ExplorerTab';
import { GisMapTab } from './components/GisMapTab';
import { ValidationTab } from './components/ValidationTab';
import { AdvisoryTab } from './components/AdvisoryTab';
import { PanchayatItem, SystemHealth, DatasetStatus } from './types';
import { fetchHealth, fetchDatasetStatus } from './api/client';

export const App: React.FC = () => {
  const [userRole, setUserRole] = useState<'none' | 'farmer' | 'admin'>('none');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [datasetStatus, setDatasetStatus] = useState<DatasetStatus | null>(null);
  const [selectedPanchayat, setSelectedPanchayat] = useState<PanchayatItem | null>(null);

  useEffect(() => {
    fetchHealth().then(setHealth).catch(err => console.error('Health fetch error:', err));
    fetchDatasetStatus().then(setDatasetStatus).catch(err => console.error('Dataset status error:', err));
  }, []);

  const handleSelectPanchayatFromMap = (p: PanchayatItem) => {
    setSelectedPanchayat(p);
  };

  const handleSelectRole = (role: 'farmer' | 'admin') => {
    setUserRole(role);
    setActiveTab('dashboard');
  };

  const handleExitRole = () => {
    setUserRole('none');
  };

  // Render Landing Page if no role selected
  if (userRole === 'none') {
    return (
      <LandingPage
        onSelectRole={handleSelectRole}
        pilotRegion={health?.pilot_region || 'Goa (State 30)'}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#070c14] text-slate-100 flex flex-col transition-colors duration-200 overflow-x-hidden font-sans">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pilotRegion={health?.pilot_region || 'Goa (State 30)'}
        userRole={userRole}
        onExitRole={handleExitRole}
      />

      {/* Main Tab Content */}
      <main className="flex-1 w-full px-2 lg:px-4 pb-8">
        {activeTab === 'dashboard' && (
          <GeospatialDashboard
            selectedPanchayat={selectedPanchayat}
            onSelectPanchayat={handleSelectPanchayatFromMap}
          />
        )}

        {activeTab === 'overview' && userRole === 'admin' && (
          <OverviewTab
            health={health}
            datasetStatus={datasetStatus}
            onNavigateToExplorer={() => setActiveTab('explorer')}
          />
        )}

        {activeTab === 'explorer' && (
          <ExplorerTab
            selectedPanchayat={selectedPanchayat}
            setSelectedPanchayat={setSelectedPanchayat}
          />
        )}

        {activeTab === 'map' && (
          <GisMapTab
            onSelectPanchayat={handleSelectPanchayatFromMap}
          />
        )}

        {activeTab === 'validation' && userRole === 'admin' && (
          <ValidationTab />
        )}

        {activeTab === 'advisory' && (
          <AdvisoryTab
            selectedPanchayat={selectedPanchayat}
          />
        )}
      </main>

      {/* National Portal Footer */}
      <footer className="bg-slate-900/90 border-t border-slate-800 text-slate-300 py-10 px-4 lg:px-8 mt-auto w-full">
        <div className="w-full flex flex-col gap-8">
          
          {/* Main 4-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1: Brand & Identity */}
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-black text-base shadow-sm">
                  ध
                </div>
                <div>
                  <div className="font-extrabold text-white text-base tracking-tight">
                    DHARA <span className="text-emerald-400 text-xs font-semibold">(धारा)</span>
                  </div>
                  <div className="text-[11px] text-slate-400">National Agromet Intelligence Network</div>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Operational physical-statistical microclimate downscaling service delivering localized weather intelligence and actionable crop advisories to India's Gram Panchayats.
              </p>

              <div className="inline-flex items-center gap-2 bg-emerald-950/80 border border-emerald-800/60 px-3 py-1.5 rounded-lg text-xs text-emerald-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>MoES Alert Standard • Real-Time Mesh</span>
              </div>
            </div>

            {/* Column 2: Institutional Framework */}
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                Institutional Framework
              </div>
              <ul className="flex flex-col gap-2 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>Ministry of Earth Sciences (MoES)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>IMD Gramin Krishi Mausam Sewa (GKMS)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>ICAR - Central Coastal Agricultural Research Institute</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>Ministry of Agriculture & Farmers Welfare</span>
                </li>
              </ul>
            </div>

            {/* Column 3: Meteorological Standards */}
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                Scientific Architecture
              </div>
              <ul className="flex flex-col gap-2 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>MoES Verified 3-Color Alert Palette Standard</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>Two-Stage Conservative Residual Physics</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>90% Non-Parametric Conformal Bounds</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>Native TreeSHAP Biophysical Attributions</span>
                </li>
              </ul>
            </div>

            {/* Column 4: Operational Data Mesh */}
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                Operational Data Mesh
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                DHARA integrates high-resolution satellite remote sensing, SRTM elevation models, and IMD numerical weather prediction.
              </p>
              <div className="flex flex-col gap-1.5 text-xs text-slate-400">
                <div>Pilot Region: <strong className="text-white">Goa (LGD State 30 • 402 Panchayats)</strong></div>
                <div>Protocol: <strong className="text-white">WMO-No. 558 Regulatory Standard</strong></div>
                <div>Role: <strong className="text-emerald-400 font-mono uppercase">{userRole}</strong></div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="border-t border-slate-800 pt-6 flex flex-wrap justify-between items-center gap-4 text-xs text-slate-500">
            <div>
              © 2026 DHARA Agro-Meteorological Intelligence Network. Developed for precision climate resilience in Indian agriculture.
            </div>
            <div className="flex gap-4 text-slate-400">
              <span className="hover:text-white cursor-pointer" onClick={() => setUserRole('none')}>Switch Role</span>
              <span className="hover:text-white cursor-pointer">Privacy Policy</span>
              <span className="hover:text-white cursor-pointer">Terms of Service</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
};

export default App;
