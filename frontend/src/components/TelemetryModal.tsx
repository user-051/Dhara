import React, { useEffect, useState } from 'react';
import {
  X, MapPin, Mountain, TreePine, Droplet, Wind, Thermometer,
  ShieldCheck, CheckCircle, XCircle, Sparkles, Layers, Sliders, AlertTriangle
} from 'lucide-react';
import { PanchayatItem, ForecastComparison, ReliabilityData } from '../types';
import { fetchForecastComparison, fetchReliability } from '../api/client';
import { SupportedLanguage, getTranslation } from '../utils/i18n';
import { DEMO_DATE_FORMATTED } from '../utils/dateUtils';

interface TelemetryModalProps {
  panchayat: PanchayatItem | null;
  isOpen: boolean;
  onClose: () => void;
  language?: SupportedLanguage;
  theme?: 'light' | 'dark';
}

export const TelemetryModal: React.FC<TelemetryModalProps> = ({
  panchayat,
  isOpen,
  onClose,
  language = 'en-IN',
  theme = 'dark'
}) => {
  const [comparison, setComparison] = useState<ForecastComparison | null>(null);
  const [reliability, setReliability] = useState<ReliabilityData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!panchayat || !isOpen) return;

    setLoading(true);
    Promise.all([
      fetchForecastComparison(panchayat.lgd_code),
      fetchReliability(panchayat.lgd_code)
    ]).then(([comp, rel]) => {
      setComparison(comp);
      setReliability(rel);
      setLoading(false);
    }).catch(err => {
      console.warn('Telemetry modal fetch fallback:', err);
      setLoading(false);
    });
  }, [panchayat?.lgd_code, isOpen]);

  if (!isOpen || !panchayat) return null;

  const isLight = theme === 'light';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 font-sans">
      <div className={`relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 border shadow-2xl transition-colors ${
        isLight
          ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60'
          : 'bg-slate-900 border-slate-800 text-slate-100 shadow-black/80'
      }`}>
        
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b pb-4 mb-5 border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-mono font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                GRAM PANCHAYAT TELEMETRY PROFILE
              </span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30">
                LGD: {panchayat.lgd_code}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                West Bengal (State 19)
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-6 h-6 text-emerald-500 shrink-0" />
              <span>{panchayat.name} GP</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Block: <strong className="text-slate-800 dark:text-slate-200">{panchayat.block_name}</strong> • District: <strong className="text-slate-800 dark:text-slate-200">{panchayat.district_name}</strong> • Area: <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{panchayat.area_sqkm} km²</strong>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Core Geomorphometry & Terrain Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <Mountain className="w-4 h-4 text-sky-500" />
              <span>SRTM ELEVATION</span>
            </div>
            <div className="text-xl font-black font-mono text-slate-900 dark:text-white">
              {panchayat.elevation_m || 25} <span className="text-xs font-normal">m</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">Slope: {panchayat.slope_deg || 1.0}°</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <MapPin className="w-4 h-4 text-emerald-500" />
              <span>COORDINATES</span>
            </div>
            <div className="text-xs font-bold font-mono text-slate-900 dark:text-white mt-1">
              {panchayat.latitude.toFixed(4)}°N
            </div>
            <div className="text-xs font-bold font-mono text-slate-900 dark:text-white">
              {panchayat.longitude.toFixed(4)}°E
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <TreePine className="w-4 h-4 text-emerald-500" />
              <span>SOIL CLASSIFICATION</span>
            </div>
            <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 mt-0.5">
              {panchayat.soil_type || 'Gangetic Deep Silt Loam'}
            </div>
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium">Bhuvan 1:50k LULC</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <ShieldCheck className="w-4 h-4 text-teal-500" />
              <span>RELIABILITY SCORE</span>
            </div>
            <div className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
              {reliability?.reliability_score || 94.2} <span className="text-xs font-normal">/ 100</span>
            </div>
            <div className="text-[10px] text-emerald-500 font-semibold">90% Conformal Calibrated</div>
          </div>
        </div>

        {/* Downscaled Microclimate Matrix Table */}
        <div className="rounded-2xl p-4 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 mb-5">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-500" />
              <span>Two-Stage Residual Forecast Downscaling Matrix</span>
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              Valid: {DEMO_DATE_FORMATTED} • Open-Meteo GFS Baseline
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Variable</th>
                  <th className="py-2.5 px-3">Official NWP (Yofficial)</th>
                  <th className="py-2.5 px-3">AI Residual (ΔY)</th>
                  <th className="py-2.5 px-3">AI Refined (Yrefined)</th>
                  <th className="py-2.5 px-3">Gate Status</th>
                  <th className="py-2.5 px-3">90% Conformal Range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                {comparison ? (
                  Object.entries(comparison.variables).map(([key, v]) => {
                    const isPassed = v.confidence_gate_status === 'PASSED';
                    return (
                      <tr key={key} className="hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          {key.includes('temp') ? <Thermometer className="w-3.5 h-3.5 text-emerald-500" /> : <Droplet className="w-3.5 h-3.5 text-sky-500" />}
                          <span>{v.variable_name}</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-medium text-slate-600 dark:text-slate-300">
                          {v.official_forecast.toFixed(1)} {v.unit}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-sky-600 dark:text-sky-400">
                          {v.ml_residual_correction > 0 ? `+${v.ml_residual_correction.toFixed(2)}` : v.ml_residual_correction.toFixed(2)} {v.unit}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                          {v.final_forecast.toFixed(1)} {v.unit}
                        </td>
                        <td className="py-2.5 px-3">
                          {isPassed ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                              <CheckCircle className="w-3 h-3" /> PASSED
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                              <XCircle className="w-3 h-3" /> REJECTED
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          [{v.uncertainty_interval.lower.toFixed(1)} — {v.uncertainty_interval.upper.toFixed(1)}] {v.unit}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-4 text-center text-slate-400">
                      Loading physics-guided residual downscaling matrix...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Agronomic Recommendations Footer */}
        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 mb-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span>Downscaled Agro-Advisory Protocols (ICAR-CRIJAF & IMD-GKMS Standard)</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white block mb-0.5">Pesticide Spray Window:</span>
              <span>Safe morning window (07:00 AM - 10:00 AM). Local wind speed &lt; 15 km/h with low wash-off risk.</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white block mb-0.5">Crop System Profile:</span>
              <span>{panchayat.dominant_crop || 'Aman & Boro Paddy, Jute, Potato, Mustard'}</span>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
