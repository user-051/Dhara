import React from 'react';
import { Sprout, Layers, MapPin, BarChart3, ShieldCheck, Compass, LayoutDashboard, Radio, LogOut, UserCheck } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pilotRegion: string;
  userRole: 'farmer' | 'admin';
  onExitRole: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  pilotRegion,
  userRole,
  onExitRole
}) => {
  const allNavItems = [
    { id: 'dashboard', label: 'Geospatial Dashboard', icon: LayoutDashboard, roles: ['farmer', 'admin'] },
    { id: 'overview', label: 'Overview', icon: Layers, roles: ['admin'] },
    { id: 'explorer', label: 'Panchayat Explorer', icon: Compass, roles: ['farmer', 'admin'] },
    { id: 'map', label: 'Interactive GIS Map', icon: MapPin, roles: ['farmer', 'admin'] },
    { id: 'validation', label: 'Model Validation', icon: BarChart3, roles: ['admin'] },
    { id: 'advisory', label: 'Agromet Advisory', icon: Sprout, roles: ['farmer', 'admin'] },
  ];

  const visibleNavItems = allNavItems.filter(item => item.roles.includes(userRole));

  return (
    <header className="sticky top-2 z-50 w-full px-3 lg:px-6 mb-3 font-sans">
      <div className="w-full rounded-2xl px-4 lg:px-6 py-2.5 bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl text-slate-100 shadow-xl shadow-black/50 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand & Identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-sky-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-black text-lg">
            ध
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-300 bg-clip-text text-transparent">
                DHARA
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/80 font-mono">
                {userRole === 'admin' ? 'ADMIN / EXTENSION' : 'FARMER PORTAL'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              National Agro-Meteorological Microclimate Intelligence Network
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto py-1 no-scrollbar">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30 border border-emerald-500/40'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-emerald-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* System Status Indicators & Exit Button */}
        <div className="flex items-center gap-2.5">
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-[11px] text-emerald-400 font-mono">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Mesh: {pilotRegion}</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-800/80 text-[11px] text-emerald-400 font-mono font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>MoES Alert Standard</span>
          </div>

          {/* Exit / Switch Role Button */}
          <button
            onClick={onExitRole}
            title="Switch Portal / Exit"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/80 hover:border-rose-800 border border-slate-700 text-[11px] text-slate-300 hover:text-rose-300 font-semibold transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Switch Portal</span>
          </button>
        </div>

      </div>
    </header>
  );
};
