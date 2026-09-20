import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { GeospatialDashboard } from './components/GeospatialDashboard';
import { OverviewTab } from './components/OverviewTab';
import { ExplorerTab } from './components/ExplorerTab';
import { GisMapTab } from './components/GisMapTab';
import { ValidationTab } from './components/ValidationTab';
import { AdvisoryTab } from './components/AdvisoryTab';
import { PanchayatItem, SystemHealth, DatasetStatus } from './types';
import { fetchHealth, fetchDatasetStatus } from './api/client';
import { SupportedLanguage } from './utils/i18n';
import { getUserCoordinates, fetchLiveWeather, LiveWeatherResponse } from './api/openMeteo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DharaIcon } from './components/DharaLogo';

export const App: React.FC = () => {
  const [userRole, setUserRole] = useState<'farmer' | 'admin'>('farmer');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('dhara_theme') as 'light' | 'dark') || 'light';
  });
  const [language, setLanguage] = useState<SupportedLanguage>('en-IN');
  
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [datasetStatus, setDatasetStatus] = useState<DatasetStatus | null>(null);
  const [selectedPanchayat, setSelectedPanchayat] = useState<PanchayatItem | null>(null);
  const [liveWeather, setLiveWeather] = useState<LiveWeatherResponse | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState<boolean>(true);

  // Synchronize Theme to localStorage and HTML body class
  useEffect(() => {
    localStorage.setItem('dhara_theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc';
      document.body.style.color = '#0f172a';
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#070c14';
      document.body.style.color = '#f8fafc';
    }
  }, [theme]);

  // Initial Onboarding: Trigger Geolocation & Fetch Live Open-Meteo Weather Data
  useEffect(() => {
    setIsLoadingWeather(true);
    getUserCoordinates().then(({ lat, lon, locationName, detectedPanchayat }) => {
      if (detectedPanchayat) {
        setSelectedPanchayat(detectedPanchayat);
      }
      fetchLiveWeather(lat, lon, locationName)
        .then(setLiveWeather)
        .catch(err => {
          console.error('Failed to fetch Open-Meteo live weather:', err);
        })
        .finally(() => setIsLoadingWeather(false));
    });

    fetchHealth().then(setHealth).catch(err => console.error('Health fetch error:', err));
    fetchDatasetStatus().then(setDatasetStatus).catch(err => console.error('Dataset status error:', err));
  }, []);

  const handleSelectPanchayat = (p: PanchayatItem) => {
    setSelectedPanchayat(p);
    if (p.latitude && p.longitude) {
      setIsLoadingWeather(true);
      fetchLiveWeather(p.latitude, p.longitude, `${p.name} GP, ${p.block_name}, ${p.district_name}`)
        .then(setLiveWeather)
        .catch(err => console.error('Panchayat live weather fetch error:', err))
        .finally(() => setIsLoadingWeather(false));
    }
  };

  const handleToggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleAdminLoginSuccess = () => {
    setUserRole('admin');
    setActiveTab('map');
  };

  const handleAdminLogout = () => {
    setUserRole('farmer');
    setActiveTab('dashboard');
  };

  // Safety guard: if user is admin, ensure an admin tab is active (default to 'map')
  useEffect(() => {
    if (userRole === 'admin' && activeTab === 'dashboard') {
      setActiveTab('map');
    }
  }, [userRole, activeTab]);

  return (
    <div className={`min-h-screen w-full flex flex-col transition-colors duration-200 overflow-x-hidden font-sans ${
      theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-[#070c14] text-slate-100'
    }`}>
      
      {/* Top Navigation Bar with Language, Theme, & Admin Login */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pilotRegion={liveWeather?.current.locationName || 'Detecting Gram Panchayat Location...'}
        userRole={userRole}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        language={language}
        onChangeLanguage={(lang) => setLanguage(lang)}
        onAdminLoginSuccess={handleAdminLoginSuccess}
        onAdminLogout={handleAdminLogout}
      />

      {/* Main Frontpage & Tab Content with Error Boundary Isolation */}
      <main className="flex-1 w-full px-2 lg:px-4 pb-8">
        <ErrorBoundary fallbackTitle="Application View Error">
          {/* Farmer Home View (Default for Farmers strictly) */}
          {activeTab === 'dashboard' && userRole === 'farmer' && (
            <GeospatialDashboard
              selectedPanchayat={selectedPanchayat}
              onSelectPanchayat={handleSelectPanchayat}
              language={language}
              theme={theme}
              liveWeather={liveWeather}
              isLoadingWeather={isLoadingWeather}
            />
          )}

          {/* Admin GIS Command Center (Strictly Isolated for Admin) */}
          {activeTab === 'map' && userRole === 'admin' && (
            <GisMapTab
              onSelectPanchayat={handleSelectPanchayat}
              language={language}
              theme={theme}
            />
          )}

          {/* Panchayat Explorer (Strictly Isolated for Admin) */}
          {activeTab === 'explorer' && userRole === 'admin' && (
            <ExplorerTab
              selectedPanchayat={selectedPanchayat}
              setSelectedPanchayat={setSelectedPanchayat}
              language={language}
              theme={theme}
            />
          )}

          {/* System Overview (Strictly Isolated for Admin) */}
          {activeTab === 'overview' && userRole === 'admin' && (
            <OverviewTab
              health={health}
              datasetStatus={datasetStatus}
              onNavigateToExplorer={() => setActiveTab('explorer')}
            />
          )}

          {/* Model Validation (Strictly Isolated for Admin) */}
          {activeTab === 'validation' && userRole === 'admin' && (
            <ValidationTab />
          )}
        </ErrorBoundary>
      </main>

      {/* National Portal Footer */}
      <footer className={`border-t py-10 px-4 lg:px-8 mt-auto w-full font-sans ${
        theme === 'light'
          ? 'bg-white border-slate-200 text-slate-600'
          : 'bg-slate-900/90 border-slate-800 text-slate-300'
      }`}>
        <div className="w-full flex flex-col gap-8">
          
          {/* Main 4-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1: Brand & Identity */}
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 shrink-0 flex items-center justify-center">
                  <DharaIcon className="w-full h-full drop-shadow-sm" />
                </div>
                <div>
                  <div className={`text-xl font-black tracking-wider ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    DHA<span className="text-[#0284c7]">R</span><span className="text-[#059669]">A</span>
                  </div>
                  <div className={`text-[9px] font-bold tracking-[0.2em] uppercase ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                    PANCHAYAT AGROMET DOWNSCALING
                  </div>
                </div>
              </div>

              <p className={`text-xs leading-relaxed mb-4 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                Operational physical-statistical microclimate downscaling service delivering localized weather intelligence and actionable crop advisories to India's Gram Panchayats.
              </p>

              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                theme === 'light'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs'
                  : 'bg-emerald-950/80 border-emerald-800/60 text-emerald-300'
              }`}>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>MoES Alert Standard • Live Open-Meteo</span>
              </div>
            </div>

            {/* Column 2: Institutional Framework */}
            <div>
              <div className={`text-xs font-bold uppercase tracking-wider mb-3 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                Institutional Framework
              </div>
              <ul className="flex flex-col gap-2 text-xs text-slate-500">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">•</span>
                  <span>Ministry of Earth Sciences (MoES)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">•</span>
                  <span>IMD Gramin Krishi Mausam Sewa (GKMS)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">•</span>
                  <span>ICAR - Central Coastal Agricultural Research Institute</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">•</span>
                  <span>Ministry of Agriculture & Farmers Welfare</span>
                </li>
              </ul>
            </div>

            {/* Column 3: Meteorological Standards */}
            <div>
              <div className={`text-xs font-bold uppercase tracking-wider mb-3 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                Scientific Architecture
              </div>
              <ul className="flex flex-col gap-2 text-xs text-slate-500">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">•</span>
                  <span>MoES Verified 3-Color Alert Palette Standard</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">•</span>
                  <span>Two-Stage Conservative Residual Physics</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">•</span>
                  <span>Web Speech API Multilingual TTS Playback</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">•</span>
                  <span>Conversational Speech Recognition Assistant</span>
                </li>
              </ul>
            </div>

            {/* Column 4: Operational Data Mesh */}
            <div>
              <div className={`text-xs font-bold uppercase tracking-wider mb-3 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                Operational Data Mesh
              </div>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">
                DHARA integrates high-resolution satellite remote sensing, SRTM elevation models, and IMD numerical weather prediction.
              </p>
              <div className="flex flex-col gap-1.5 text-xs text-slate-500">
                <div>Active Language: <strong className="text-emerald-600 font-mono">{language}</strong></div>
                <div>Active Theme: <strong className="text-emerald-600 font-mono capitalize">{theme} Mode</strong></div>
                <div>User Role: <strong className="text-emerald-600 font-mono uppercase">{userRole}</strong></div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-wrap justify-between items-center gap-4 text-xs text-slate-500">
            <div>
              © 2026 DHARA Agro-Meteorological Intelligence Network. Developed for precision climate resilience in Indian agriculture.
            </div>
            <div className="flex gap-4 text-slate-500">
              <span className="hover:text-emerald-600 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-emerald-600 cursor-pointer">Terms of Service</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
};

export default App;
