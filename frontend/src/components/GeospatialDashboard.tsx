import React, { useState } from 'react';
import {
  Thermometer, Droplet, Wind, Sprout,
  Sun, CloudRain, CloudSun, CheckCircle2, ShieldAlert, Calendar, AlertTriangle, Flame
} from 'lucide-react';
import { PanchayatItem } from '../types';
import { SupportedLanguage, getTranslation } from '../utils/i18n';
import { LiveWeatherResponse, DailyForecastItem } from '../api/openMeteo';
import { CropSidebar, RegionalCropItem } from './CropSidebar';
import { CropAdvisoryModal } from './CropAdvisoryModal';

interface GeospatialDashboardProps {
  selectedPanchayat: PanchayatItem | null;
  onSelectPanchayat: (p: PanchayatItem) => void;
  language: SupportedLanguage;
  theme: 'light' | 'dark';
  liveWeather: LiveWeatherResponse | null;
}

export const GeospatialDashboard: React.FC<GeospatialDashboardProps> = ({
  selectedPanchayat,
  onSelectPanchayat,
  language,
  theme,
  liveWeather
}) => {
  // Crop Advisory Modal State
  const [selectedCrop, setSelectedCrop] = useState<RegionalCropItem | null>(null);

  // Selected Day Index for the 7-day selector [S] [M] [T] [W] [T] [F] [S] (0 = Today)
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);

  const curr = liveWeather?.current;
  const forecast7Day: DailyForecastItem[] = liveWeather?.forecast7Day || [];
  const activeDay = forecast7Day[selectedDayIdx] || forecast7Day[0];

  // Helper to render appropriate weather condition icon
  const getWeatherIcon = (code: number, rainProb: number) => {
    if (code >= 95 || rainProb >= 60) return <CloudRain className="w-4 h-4 text-sky-400 shrink-0" />;
    if (code >= 51) return <CloudRain className="w-4 h-4 text-sky-400 shrink-0" />;
    if (code >= 1 && code <= 3) return <CloudSun className="w-4 h-4 text-amber-400 shrink-0" />;
    return <Sun className="w-4 h-4 text-amber-400 shrink-0" />;
  };

  // Dynamic 3-bullet advice addressing the farmer directly in 2nd person ("You", "Your fields", "Your crops")
  const getDaySummaryDetails = (item?: DailyForecastItem) => {
    const rainProb = item?.rainProb ?? 15;
    const precipMm = item?.precipitationSum ?? 0;
    const tMax = item?.tempMax ?? 31;
    const isRainy = rainProb >= 40 || precipMm >= 1.5;

    // 1. Favourable conditions for YOU
    const favourablePoints = isRainy ? [
      'Your soil moisture replenishment is optimal for root crops and groundnut pegging today.',
      'You can save on diesel and electricity pumping costs as natural rainfall covers field irrigation.',
      'Cooler evening temperatures give your crops well-needed relief from heat stress.'
    ] : [
      'You have a safe morning spray window for pesticides and fungicides (07:00 AM - 10:00 AM).',
      'Clear sunshine hours today give you optimal conditions for solar crop drying and grain threshing.',
      'Low humidity levels reduce immediate fungal and mildew disease pressure across your fields.'
    ];

    // 2. Recommended crops for YOUR harvesting & management
    const harvestingPoints = isRainy ? [
      'You should accelerate harvesting your mature Paddy (Rice) and Maize before heavy rainfall begins.',
      'Postpone picking your Tomatoes and tender vegetables during heavy shower spells to avoid crop damage.',
      'Move your harvested Groundnut and Wheat grains into covered dry shelters immediately.'
    ] : [
      'You have optimal field conditions today for harvesting your Paddy, Maize, and mature Vegetables.',
      'Today is a safe day for pod picking of your Groundnuts and field drying of your Wheat.',
      'You can maintain your normal crop harvesting and field maintenance schedule throughout the day.'
    ];

    // 3. Critical risks & preventative actions YOU should take
    const riskPoints = isRainy ? [
      `High Rain Risk (${rainProb}%, ${precipMm} mm): Delay your fertilizer top-dressing today to prevent chemical wash-off.`,
      'Clear your field drainage channels now to prevent waterlogging and root rot in standing crops.',
      'Scout your crop canopy regularly for aphid and stem borer buildup caused by elevated moisture.'
    ] : tMax >= 33 ? [
      `Heat Alert (${tMax}°C): Schedule your micro-irrigation during early morning or late evening hours.`,
      'Apply organic mulching around your vegetable crop roots to conserve vital soil moisture.',
      'Ensure adequate drinking water and shade for your farm livestock during peak heat hours (12 PM - 3 PM).'
    ] : [
      'Standard microclimate risk: Monitor your soil moisture levels regularly throughout the week.',
      'Conduct routine field scouting across your plots for early signs of pest emergence.',
      'Maintain your standard crop management and scheduled fertilizer application schedule.'
    ];

    return { favourablePoints, harvestingPoints, riskPoints };
  };

  const activeSummary = getDaySummaryDetails(activeDay);

  return (
    <div className={`w-full flex flex-col gap-4 font-sans ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>
      
      {/* TWO-COLUMN LAYOUT: Left Column (Crop Sidebar) & Center/Main Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
        
        {/* ================= LEFT COLUMN: REGIONAL CROP SIDEBAR (4 cols) ================= */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className={`rounded-2xl p-4 border shadow-xl backdrop-blur-xl ${
            theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50' : 'bg-slate-900/95 border-slate-800 shadow-black/50'
          }`}>
            <CropSidebar
              language={language}
              selectedCropId={selectedCrop?.id}
              onSelectCrop={(crop) => setSelectedCrop(crop)}
            />
          </div>
        </div>

        {/* ================= CENTER / MAIN COLUMN (8 cols) ================= */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          
          {/* REAL-TIME LIVE WEATHER METRICS CARD */}
          <div className={`rounded-2xl p-5 border shadow-xl backdrop-blur-xl transition-all ${
            theme === 'light'
              ? 'bg-gradient-to-br from-emerald-50/90 via-white to-sky-50/40 border-emerald-200/80 shadow-emerald-900/5'
              : 'bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-950 border-slate-800 shadow-black/50'
          }`}>
            
            {/* Location & Real-Time Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 dark:border-slate-800/80 pb-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className={`text-xl font-extrabold tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    {curr?.locationName || 'Live Gram Panchayat Telemetry'}
                  </h2>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    Live Open-Meteo Ingest
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Microclimate weather downscaled for local agromet advisory
                </p>
              </div>

              {/* Pesticide Spray Safety Window Badge */}
              <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 shadow-sm ${
                curr?.isSprayFavourable
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-400'
              }`}>
                {curr?.isSprayFavourable ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <ShieldAlert className="w-4 h-4 text-rose-500" />}
                <span>{curr?.isSprayFavourable ? getTranslation(language, 'spray_favourable') : getTranslation(language, 'spray_unfavourable')}</span>
              </div>
            </div>

            {/* 4 Core Metrics Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className={`p-3.5 rounded-xl border transition-colors ${
                theme === 'light' ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                  <span>{getTranslation(language, 'temp')}</span>
                  <Thermometer className="w-4 h-4 text-emerald-500" />
                </div>
                <div className={`text-2xl font-black font-mono ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                  {curr?.temperature ?? 29}°C
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
                  Min: {curr?.tempMin ?? 23}°C • Max: {curr?.tempMax ?? 32}°C
                </div>
              </div>

              <div className={`p-3.5 rounded-xl border transition-colors ${
                theme === 'light' ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                  <span>{getTranslation(language, 'rain_prob')}</span>
                  <CloudRain className="w-4 h-4 text-sky-500" />
                </div>
                <div className="text-2xl font-black text-sky-500 font-mono">{curr?.rainProbability ?? 15}%</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
                  Precipitation Risk
                </div>
              </div>

              <div className={`p-3.5 rounded-xl border transition-colors ${
                theme === 'light' ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                  <span>{getTranslation(language, 'wind')}</span>
                  <Wind className="w-4 h-4 text-teal-500" />
                </div>
                <div className="text-2xl font-black text-teal-500 font-mono">{curr?.windSpeed ?? 11} <span className="text-xs">km/h</span></div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
                  Direction: {curr?.windDirection ?? 180}°
                </div>
              </div>

              <div className={`p-3.5 rounded-xl border transition-colors ${
                theme === 'light' ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                  <span>{getTranslation(language, 'humidity')}</span>
                  <Droplet className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">{curr?.humidity ?? 78}%</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
                  Apparent: {curr?.apparentTemp ?? 31}°C
                </div>
              </div>
            </div>
          </div>

          {/* ================= 7-DAY SUMMARY SECTION WITH LARGER WEEKDAY CARDS WITH INDIVIDUAL HEAT & RAIN ================= */}
          <div className={`rounded-2xl p-5 border shadow-xl backdrop-blur-xl ${
            theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50' : 'bg-slate-900/95 border-slate-800 shadow-black/50'
          }`}>
            
            {/* 1. TOP ROW: LARGER 7 WEEKDAY CARDS EACH DISPLAYING THEIR OWN HEAT & PRECIPITATION VALUES */}
            <div className="mb-5 pb-4 border-b border-slate-200/60 dark:border-slate-800/80">
              
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {forecast7Day.map((item, idx) => {
                  const isSelected = selectedDayIdx === idx;
                  const displayDayName = item.dayName.startsWith('Today') ? item.dayName.replace('Today (', '').replace(')', '') : item.dayName;
                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedDayIdx(idx)}
                      className={`flex flex-col items-center justify-between p-3 rounded-2xl font-bold transition-all cursor-pointer border text-center ${
                        isSelected
                          ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400/50 scale-105 z-10'
                          : theme === 'light'
                          ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                          : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-200'
                      }`}
                    >
                      {/* Full Day Name & Date Header */}
                      <div className="flex flex-col items-center">
                        <span className="text-xs font-black uppercase tracking-tight line-clamp-1">{displayDayName}</span>
                        <span className="text-[10px] font-mono opacity-80 font-medium">{item.dateFormatted}</span>
                      </div>

                      {/* Weather Icon */}
                      <div className="my-1.5">
                        {getWeatherIcon(item.weatherCode, item.rainProb)}
                      </div>

                      {/* Individual Day Heat (Tmax) */}
                      <div className="text-xs font-black font-mono tracking-tight">
                        🔥 {item.tempMax}°C
                      </div>

                      {/* Individual Day Precipitation (Rain % & mm) */}
                      <div className={`text-[10px] font-mono mt-1 px-1.5 py-0.5 rounded-lg w-full ${
                        isSelected
                          ? 'bg-emerald-700/60 text-white'
                          : 'bg-slate-800/80 text-sky-400 dark:bg-slate-900'
                      }`}>
                        🌧️ {item.rainProb}% <span className="opacity-80">({item.precipitationSum}mm)</span>
                      </div>
                    </button>
                  );
                })}
              </div>

            </div>

            {/* 2. MAIN INNER CARD (BULLET SECTIONS DIRECTLY ADDRESSING THE FARMER) */}
            <div className={`rounded-xl p-5 border shadow-inner ${
              theme === 'light' ? 'bg-slate-50/90 border-slate-200' : 'bg-slate-950/90 border-slate-800/80'
            }`}>
              
              {/* Header Title: Underlined "7 day Summary" */}
              <div className="flex items-center justify-between mb-4 border-b border-slate-300 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-emerald-500" />
                  <h3 className={`text-base font-extrabold tracking-tight underline underline-offset-8 decoration-emerald-500 decoration-2 ${
                    theme === 'light' ? 'text-slate-900' : 'text-white'
                  }`}>
                    7 day Summary ({activeDay?.dayName} • {activeDay?.dateFormatted})
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-500 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                  {activeDay?.conditionText}
                </span>
              </div>

              {/* 3 Bullet Sections (Addressing the Farmer Directly) */}
              <div className="space-y-4">
                
                {/* Section 1: Favourable Weather Opportunities For You Today */}
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Favourable Weather Opportunities For You Today</span>
                  </h4>
                  <ul className="space-y-2 pl-6 text-xs text-slate-700 dark:text-slate-300 list-disc">
                    {activeSummary.favourablePoints.map((pt, i) => (
                      <li key={i} className="leading-relaxed font-medium">{pt}</li>
                    ))}
                  </ul>
                </div>

                {/* Section 2: Recommended Crops For Your Harvesting & Protection */}
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2 mb-2">
                    <Sprout className="w-4 h-4 text-amber-500" />
                    <span>Recommended Crops For Your Harvesting & Protection</span>
                  </h4>
                  <ul className="space-y-2 pl-6 text-xs text-slate-700 dark:text-slate-300 list-disc">
                    {activeSummary.harvestingPoints.map((pt, i) => (
                      <li key={i} className="leading-relaxed font-medium">{pt}</li>
                    ))}
                  </ul>
                </div>

                {/* Section 3: Critical Weather Risks & Precautions For Your Fields */}
                <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/20">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                    <span>Critical Weather Risks & Precautions For Your Fields</span>
                  </h4>
                  <ul className="space-y-2 pl-6 text-xs text-slate-700 dark:text-slate-300 list-disc">
                    {activeSummary.riskPoints.map((pt, i) => (
                      <li key={i} className="leading-relaxed font-medium">{pt}</li>
                    ))}
                  </ul>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* CROP ADVISORY MODAL WITH TTS AUDIO PLAYBACK */}
      {selectedCrop && (
        <CropAdvisoryModal
          crop={selectedCrop}
          onClose={() => setSelectedCrop(null)}
          language={language}
          currentWeather={curr || null}
        />
      )}

    </div>
  );
};

export default GeospatialDashboard;
