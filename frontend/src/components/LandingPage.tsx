import React, { useState } from 'react';
import { Sprout, ShieldCheck, Lock, User, ArrowRight, Radio, Info, MapPin, BarChart3, AlertCircle } from 'lucide-react';

interface LandingPageProps {
  onSelectRole: (role: 'farmer' | 'admin') => void;
  pilotRegion: string;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onSelectRole, pilotRegion }) => {
  const [adminUsername, setAdminUsername] = useState<string>('admin');
  const [adminPassword, setAdminPassword] = useState<string>('admin');
  const [loginError, setLoginError] = useState<string>('');

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUsername.trim().toLowerCase() === 'admin' && adminPassword.trim() === 'admin') {
      setLoginError('');
      onSelectRole('admin');
    } else {
      setLoginError('Invalid credentials. Please use username: admin and password: admin');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#070c14] text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
      
      {/* Background Decorative Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-sky-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[30%] w-[300px] h-[300px] rounded-full bg-amber-500/5 blur-[100px] pointer-events-none" />

      {/* Top Header / Emblem Bar */}
      <header className="w-full px-6 py-4 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md relative z-10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-sky-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-black text-xl">
              ध
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-300 bg-clip-text text-transparent">
                  DHARA
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/80 font-mono">
                  (धारा) • SIH26074
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Ministry of Earth Sciences (MoES) & IMD Gramin Krishi Mausam Sewa (GKMS)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs font-mono text-slate-300">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>Pilot Mesh: <strong className="text-white">{pilotRegion}</strong></span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-800/80 text-xs font-mono text-emerald-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>MoES Alert Standard Active</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Hero & Dual Portal Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full flex flex-col items-center justify-center relative z-10 gap-10">
        
        {/* Portal Hero Banner */}
        <div className="text-center max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-xs font-medium text-emerald-400 shadow-inner">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Downscaled Panchayat Agromet Microclimate Portal</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Gram Panchayat Agromet Intelligence Network
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Physical-statistical microclimate downscaling framework issuing hyper-local forecasts, ICAR-CCARI crop protection alerts, and action windows for individual Gram Panchayats.
          </p>
        </div>

        {/* Dual Cards Grid: Farmer vs Admin Entry */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
          
          {/* CARD 1: FARMER PORTAL */}
          <div className="shadcn-card bg-slate-900/90 border border-emerald-500/30 hover:border-emerald-400/60 p-6 sm:p-8 rounded-2xl flex flex-col justify-between transition-all duration-300 group shadow-xl hover:shadow-emerald-950/40">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-800/80 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                  <Sprout className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                  🟢 Direct Access • No Password
                </span>
              </div>

              <h2 className="text-2xl font-extrabold text-white mb-2">
                Farmer Portal <span className="text-emerald-400 font-hindi">(किसान पोर्टल)</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                Instant access to hyper-local Gram Panchayat weather predictions, MoES 3-color alert maps, ICAR crop advisories, and safe farm spray windows.
              </p>

              <div className="space-y-2.5 mb-8 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Interactive 402 Gram Panchayat Map (MoES 3-Color Standard)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Real-time Temperature, Soil Moisture & Wind Speed</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>ICAR-CCARI Pesticide Spray Windows & Cashew Alerts</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onSelectRole('farmer')}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-900/50 flex items-center justify-center gap-2 transition-all cursor-pointer group-hover:gap-3"
            >
              <span>Enter Farmer Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* CARD 2: ADMIN & EXTENSION OFFICER PORTAL */}
          <div className="shadcn-card bg-slate-900/90 border border-sky-500/30 hover:border-sky-400/60 p-6 sm:p-8 rounded-2xl flex flex-col justify-between transition-all duration-300 shadow-xl hover:shadow-sky-950/40">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-sky-950 border border-sky-800/80 flex items-center justify-center text-sky-400">
                  <Lock className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-sky-950 text-sky-400 border border-sky-800 font-mono">
                  🔐 Extension Officer / Admin
                </span>
              </div>

              <h2 className="text-2xl font-extrabold text-white mb-2">
                Admin Portal <span className="text-sky-400 font-hindi">(प्रशासनिक)</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                Advanced telemetry view for meteorologists, researchers, and agromet officers to verify ML skill scores, TreeSHAP attributions, and observation gaps.
              </p>

              {/* Login Form */}
              <form onSubmit={handleAdminLogin} className="space-y-3 bg-slate-950/80 p-4 rounded-xl border border-slate-800 mb-4">
                {loginError && (
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-950/80 border border-rose-800 text-rose-300 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Username</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
                    <input
                      type="text"
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full bg-slate-900 border border-slate-700/80 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
                    <input
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="admin"
                      className="w-full bg-slate-900 border border-slate-700/80 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="mt-1.5 text-[11px] font-mono text-emerald-400 font-semibold flex items-center gap-1">
                    <span>[password: admin]</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-sky-600 via-blue-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md shadow-sky-950 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>Sign In as Admin</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>

        </div>

      </main>

      {/* Footer Info */}
      <footer className="w-full border-t border-slate-800/80 bg-slate-950/80 py-4 px-6 text-center text-xs text-slate-400 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <span>Developed for Smart India Hackathon (SIH 2026) — Problem Statement SIH26074</span>
          <span className="font-mono text-emerald-400">MoES Alert Protocol Standards Integrated</span>
        </div>
      </footer>

    </div>
  );
};
