import React from 'react';
import { Sprout, Layers, MapPin, BarChart3, ShieldCheck, Compass, LayoutDashboard, Radio } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pilotRegion: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  pilotRegion
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Geospatial Dashboard', icon: LayoutDashboard },
    { id: 'overview', label: 'Overview', icon: Layers },
    { id: 'explorer', label: 'Panchayat Explorer', icon: Compass },
    { id: 'map', label: 'Interactive GIS Map', icon: MapPin },
    { id: 'validation', label: 'Model Validation', icon: BarChart3 },
    { id: 'advisory', label: 'Agromet Advisory', icon: Sprout },
  ];

  return (
    <header className="sticky top-2 z-50 w-full px-3 lg:px-6 mb-3">
      <div className="w-full rounded-2xl px-4 lg:px-6 py-2.5 bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl text-slate-100 shadow-xl shadow-black/50 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand & Identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 via-sky-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white font-black text-lg">
            ध
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-sky-300 bg-clip-text text-transparent">
                DHARA
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-950/80 text-sky-400 border border-sky-800/80 font-mono">
                AGRITECH ML v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              National Agro-Meteorological Microclimate Intelligence Network
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto py-1 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-600 to-cyan-600 text-white shadow-md shadow-sky-600/30 border border-sky-500/40'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-sky-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* System Status Indicators */}
        <div className="flex items-center gap-2.5">
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-[11px] text-sky-400 font-mono">
            <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
            <span>Pilot: {pilotRegion}</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-800/80 text-[11px] text-emerald-400 font-mono font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>IMD-GKMS MESH</span>
          </div>
        </div>

      </div>
    </header>
  );
};
