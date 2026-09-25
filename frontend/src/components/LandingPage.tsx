import React, { useState } from 'react';
import { Sprout, ShieldCheck, Lock, User, ArrowRight, Radio, Building2, AlertCircle, MapPin, Compass, CheckCircle2 } from 'lucide-react';
import { DharaIcon } from './DharaLogo';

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
    <div className="min-h-screen w-full bg-[#070c14] text-slate-100 flex flex-col justify-between font-sans">
      
      {/* Top Institutional Header Ribbon */}
      <header className="w-full px-4 lg:px-8 py-3.5 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 shrink-0 flex items-center justify-center">
              <DharaIcon className="w-full h-full drop-shadow-md" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black tracking-wider text-white">
                  DHA<span className="text-[#0284c7]">R</span><span className="text-[#059669]">A</span>
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 font-mono">
                  NATIONAL AGROMET GATEWAY
                </span>
              </div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-slate-400 uppercase">
                PANCHAYAT AGROMET DOWNSCALING
              </p>
            </div>
          </div>

          {/* Institutional Status & Standards */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs font-mono text-slate-300">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>Pilot Mesh: <strong className="text-white">{pilotRegion}</strong></span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/90 border border-emerald-800 text-xs font-mono text-emerald-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>MoES Alert Standard</span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Hero & Dual Portal Entry Grid */}
      <main className="flex-1 max-w-7xl mx-auto px-4 lg:px-8 py-10 w-full flex flex-col items-center justify-center gap-10">
        
        {/* Portal Hero Header */}
        <div className="text-center max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-emerald-400">
            <Building2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>National Microclimate Agromet Downscaling Gateway</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Gram Panchayat Agromet Intelligence Portal
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Operational physical-statistical microclimate downscaling framework issuing hyper-local forecasts, MoES 3-color alert maps, ICAR advisories, and farm spray windows.
          </p>
        </div>

        {/* Dual Cards Grid: Farmer vs Admin */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 w-full max-w-4xl">
          
          {/* FARMER PORTAL CARD */}
          <div className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 p-6 sm:p-8 rounded-2xl flex flex-col justify-between transition-colors duration-200 shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-xl bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400">
                  <Sprout className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                  Direct Access • No Password Required
                </span>
              </div>

              <h2 className="text-2xl font-extrabold text-white mb-2">
                Farmer Portal <span className="text-emerald-400 text-lg font-normal">(किसान पोर्टल)</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                Direct access to Panchayat weather forecasts, MoES 3-color map alert layers, ICAR crop advisories, and pesticide spray action windows.
              </p>

              <div className="space-y-3 mb-8 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>1,650 Gram Panchayat Cadastral Map (MoES Standard Palette)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Real-Time Temperature, Soil Moisture & Wind Telemetry</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>ICAR-CRIJAF & IMD GKMS Advisory Windows & Crop Alerts</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onSelectRole('farmer')}
              className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer"
            >
              <span>Enter Farmer Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* ADMIN & EXTENSION OFFICER PORTAL CARD */}
          <div className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 p-6 sm:p-8 rounded-2xl flex flex-col justify-between transition-colors duration-200 shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-300">
                  <Lock className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-slate-950 text-slate-300 border border-slate-800 font-mono">
                  Extension Officer / Admin
                </span>
              </div>

              <h2 className="text-2xl font-extrabold text-white mb-2">
                Admin Portal <span className="text-slate-400 text-lg font-normal">(प्रशासनिक पोर्टल)</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                Advanced telemetry suite for agromet officers and meteorologists to inspect ML skill scores, native TreeSHAP attributions, and AWS observation gaps.
              </p>

              {/* Login Form */}
              <form onSubmit={handleAdminLogin} className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800 mb-4">
                {loginError && (
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-950 border border-rose-800 text-rose-300 text-xs">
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
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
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
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="mt-1.5 text-[11px] font-mono text-emerald-400 font-medium">
                    <span>[password: admin]</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer"
                >
                  <span>Sign In as Admin</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>

        </div>

      </main>

      {/* Institutional Footer */}
      <footer className="w-full border-t border-slate-800 bg-slate-950 py-4 px-4 lg:px-8 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <span>Smart India Hackathon (SIH 2026) — Problem Statement SIH26074</span>
          <span className="font-mono text-emerald-400">MoES Alert Standard Integrated</span>
        </div>
      </footer>

    </div>
  );
};
