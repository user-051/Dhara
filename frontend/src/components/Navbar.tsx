import React, { useState } from 'react';
import { Sprout, Layers, MapPin, BarChart3, ShieldCheck, Compass, LayoutDashboard, Radio, Lock, LogOut, X, User, AlertCircle, Sun, Moon, Globe } from 'lucide-react';
import { SupportedLanguage, LANGUAGES, getTranslation } from '../utils/i18n';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pilotRegion: string;
  userRole: 'farmer' | 'admin';
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onAdminLoginSuccess: () => void;
  onAdminLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  pilotRegion,
  userRole,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  onAdminLoginSuccess,
  onAdminLogout
}) => {
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [adminUsername, setAdminUsername] = useState<string>('admin');
  const [adminPassword, setAdminPassword] = useState<string>('admin');
  const [loginError, setLoginError] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const allNavItems = [
    { id: 'dashboard', label: 'Farmer Home', translationKey: 'tab_farmer_home', icon: LayoutDashboard, roles: ['farmer'] },
    { id: 'map', label: 'Admin GIS Command Center', translationKey: 'tab_admin_gis', icon: MapPin, roles: ['admin'] },
    { id: 'explorer', label: 'Panchayat Explorer', translationKey: 'tab_explorer', icon: Compass, roles: ['admin'] },
    { id: 'overview', label: 'System Overview', translationKey: 'tab_overview', icon: Layers, roles: ['admin'] },
    { id: 'validation', label: 'Model Validation', translationKey: 'tab_validation', icon: BarChart3, roles: ['admin'] },
  ];

  const visibleNavItems = allNavItems.filter(item => item.roles.includes(userRole));

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUsername.trim().toLowerCase() === 'admin' && adminPassword.trim() === 'admin') {
      setLoginError('');
      setShowLoginModal(false);
      onAdminLoginSuccess();
      setToastMessage('Admin Access Granted: GIS Command Center & Model Downscaling Settings Unlocked');
      setTimeout(() => setToastMessage(''), 4000);
    } else {
      setLoginError('Invalid credentials. Please use username: admin and password: admin');
    }
  };

  return (
    <header className="sticky top-2 z-[8000] w-full px-3 lg:px-6 mb-3 font-sans">
      <div className={`w-full rounded-2xl px-4 lg:px-6 py-2.5 backdrop-blur-xl shadow-xl flex flex-wrap items-center justify-between gap-3 border transition-colors ${
        theme === 'light'
          ? 'bg-white/95 border-slate-200 text-slate-800 shadow-slate-200/50'
          : 'bg-slate-900/95 border-slate-800 text-slate-100 shadow-black/50'
      }`}>
        
        {/* Brand & Dynamic Location Badge */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-sky-600 flex items-center justify-center text-white font-black text-lg shadow-md shrink-0">
            ध
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-lg font-black tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                {getTranslation(language, 'brand_title')}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                {userRole === 'admin' ? 'ADMIN' : 'FARMER PORTAL'}
              </span>
              {/* Dynamic Location Indicator */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
                <span className="truncate max-w-[200px] sm:max-w-[280px]">{pilotRegion || 'Locating Panchayat...'}</span>
              </div>
            </div>
            <p className={`text-[11px] font-medium hidden sm:block ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
              {getTranslation(language, 'brand_subtitle')}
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
                    ? 'bg-emerald-600 text-white shadow-md border border-emerald-500/40'
                    : theme === 'light'
                    ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-emerald-500'}`} />
                <span>{getTranslation(language, item.translationKey, item.label)}</span>
              </button>
            );
          })}
        </nav>

        {/* Top-Right Tools: Language Selector, Theme Switch, Admin Login */}
        <div className="flex items-center gap-2">
          
          {/* Language Selector Dropdown */}
          <div className="relative flex items-center">
            <Globe className={`w-3.5 h-3.5 absolute left-2.5 ${theme === 'light' ? 'text-slate-500' : 'text-emerald-400'}`} />
            <select
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as SupportedLanguage)}
              className={`pl-8 pr-3 py-1.5 rounded-xl text-xs font-bold border focus:outline-none cursor-pointer transition-colors ${
                theme === 'light'
                  ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                  : 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800'
              }`}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          {/* Persistent Light / Dark Mode Toggle */}
          <button
            onClick={onToggleTheme}
            title="Toggle Light / Dark Mode"
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              theme === 'light'
                ? 'bg-slate-100 border-slate-300 text-amber-600 hover:bg-slate-200'
                : 'bg-slate-950 border-slate-800 text-sky-400 hover:bg-slate-800'
            }`}
          >
            {theme === 'light' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Top-Right Admin Login Trigger */}
          {userRole === 'farmer' ? (
            <button
              onClick={() => setShowLoginModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{getTranslation(language, 'admin_login')}</span>
            </button>
          ) : (
            <button
              onClick={onAdminLogout}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{getTranslation(language, 'admin_logout')}</span>
            </button>
          )}
        </div>

      </div>

      {/* Admin Login Toast Alert */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-[9999] bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-4">
          <ShieldCheck className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Login Modal Popup */}
      {showLoginModal && (
        <div className={`fixed inset-0 z-[9999] backdrop-blur-md flex items-center justify-center p-4 font-sans ${
          theme === 'light' ? 'bg-slate-900/30' : 'bg-slate-950/80'
        }`}>
          <div className={`border rounded-2xl p-6 max-w-md w-full shadow-2xl relative ${
            theme === 'light'
              ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60'
              : 'bg-slate-900 border-slate-800 text-white shadow-black/80'
          }`}>
            <button
              onClick={() => setShowLoginModal(false)}
              className={`absolute top-4 right-4 cursor-pointer ${
                theme === 'light' ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'
              }`}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                theme === 'light' ? 'bg-emerald-50 border-emerald-300 text-emerald-600' : 'bg-emerald-950 border-emerald-800 text-emerald-400'
              }`}>
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`text-lg font-bold ${
                  theme === 'light' ? 'text-slate-900' : 'text-white'
                }`}>Admin / Extension Officer Login</h3>
                <p className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Access operational settings &amp; model validation</p>
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {loginError && (
                <div className={`flex items-center gap-2 p-3 rounded-xl border text-xs ${
                  theme === 'light'
                    ? 'bg-rose-50 border-rose-300 text-rose-700'
                    : 'bg-rose-950 border-rose-800 text-rose-300'
                }`}>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className={`block text-xs font-semibold mb-1 ${
                  theme === 'light' ? 'text-slate-700' : 'text-slate-300'
                }`}>Username</label>
                <div className="relative">
                  <User className={`w-4 h-4 absolute left-3 top-3 ${
                    theme === 'light' ? 'text-slate-400' : 'text-slate-500'
                  }`} />
                  <input
                    type="text"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    placeholder="admin"
                    className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-emerald-500 ${
                      theme === 'light'
                        ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                        : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${
                  theme === 'light' ? 'text-slate-700' : 'text-slate-300'
                }`}>Password</label>
                <div className="relative">
                  <Lock className={`w-4 h-4 absolute left-3 top-3 ${
                    theme === 'light' ? 'text-slate-400' : 'text-slate-500'
                  }`} />
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="admin"
                    className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-emerald-500 ${
                      theme === 'light'
                        ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                        : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                    }`}
                  />
                </div>
                <div className="mt-1.5 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                  <span>[password: admin]</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    theme === 'light'
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  Sign In as Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </header>
  );
};
