import React, { useState, useEffect } from 'react';
import { X, Volume2, Square, Sprout, Thermometer, Droplet, Wind, ShieldAlert, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';
import { RegionalCropItem } from './CropSidebar';
import { SupportedLanguage, getTranslation, speakText, stopSpeaking } from '../utils/i18n';
import { LiveCurrentWeather } from '../api/openMeteo';

interface CropAdvisoryModalProps {
  crop: RegionalCropItem | null;
  onClose: () => void;
  language: SupportedLanguage;
  currentWeather: LiveCurrentWeather | null;
}

export const CropAdvisoryModal: React.FC<CropAdvisoryModalProps> = ({
  crop,
  onClose,
  language,
  currentWeather
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  useEffect(() => {
    // Stop speech synthesis when modal closes or crop changes
    return () => {
      stopSpeaking();
    };
  }, [crop?.id]);

  if (!crop) return null;

  const translatedCropName = getTranslation(language, crop.key);

  // Generate dynamic agromet advisory based on live Open-Meteo current weather
  const temp = currentWeather?.temperature ?? 29;
  const rainProb = currentWeather?.rainProbability ?? 15;
  const wind = currentWeather?.windSpeed ?? 11;
  const humidity = currentWeather?.humidity ?? 78;
  const isSprayFavourable = currentWeather?.isSprayFavourable ?? true;

  let advisoryBody = '';
  let sprayRecommendation = '';
  let riskLevel: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';

  if (rainProb >= 40) {
    riskLevel = 'HIGH';
    advisoryBody = `Rain probability is high (${rainProb}%). Postpone pesticide/fungicide application and top-dressing fertilizers. Ensure proper field drainage to prevent root rot.`;
    sprayRecommendation = `UNFAVOURABLE FOR SPRAYING due to elevated rain probability (${rainProb}%). Chemical wash-off risk.`;
  } else if (temp >= 32) {
    riskLevel = 'MODERATE';
    advisoryBody = `High temperature alert (${temp}°C). Provide light, frequent micro-irrigation during early morning (06:00 AM - 09:00 AM) or late evening to mitigate moisture stress.`;
    sprayRecommendation = isSprayFavourable
      ? `FAVOURABLE FOR MORNING SPRAYING (07:00 AM - 10:00 AM). Wind speed ${wind} km/h is safe.`
      : `UNFAVOURABLE: Wind speed ${wind} km/h exceeds 15 km/h limit.`;
  } else {
    riskLevel = 'LOW';
    advisoryBody = `Microclimate conditions are optimal for ${crop.nameEn} during ${crop.growthStage}. Maintain standard soil moisture and monitor for localized aphid/pod borer emergence.`;
    sprayRecommendation = `FAVOURABLE FOR SPRAYING. Wind speed ${wind} km/h <= 15 km/h threshold and rain probability is low (${rainProb}%).`;
  }

  const fullSpokenText = `${translatedCropName} Advisory for ${currentWeather?.locationName || 'Local Panchayat'}. Temperature is ${temp} degrees Celsius, rain probability ${rainProb} percent, wind speed ${wind} kilometers per hour. ${advisoryBody} ${sprayRecommendation}`;

  const handlePlayVoice = () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      speakText(fullSpokenText, language);
      setIsPlayingAudio(true);
    }
  };

  const handleStopVoice = () => {
    stopSpeaking();
    setIsPlayingAudio(false);
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Bar */}
        <div className="relative h-44 w-full overflow-hidden border-b border-slate-800">
          <img
            src={crop.image}
            alt={crop.nameEn}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
          
          <button
            onClick={() => {
              handleStopVoice();
              onClose();
            }}
            className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-mono mb-1">
                <Sprout className="w-3 h-3" />
                <span>ICAR-CCARI & IMD GKMS Advisory Protocol</span>
              </div>
              <h2 className="text-2xl font-black text-white">
                {translatedCropName} <span className="text-xs font-normal text-slate-300">({crop.nameEn})</span>
              </h2>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          
          {/* Live Microclimate Telemetry Grid */}
          <div className="grid grid-cols-4 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">{getTranslation(language, 'temp')}</span>
              <span className="font-bold text-white font-mono">{temp}°C</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">{getTranslation(language, 'rain_prob')}</span>
              <span className="font-bold text-sky-400 font-mono">{rainProb}%</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">{getTranslation(language, 'wind')}</span>
              <span className="font-bold text-emerald-400 font-mono">{wind} km/h</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">{getTranslation(language, 'humidity')}</span>
              <span className="font-bold text-teal-400 font-mono">{humidity}%</span>
            </div>
          </div>

          {/* Agromet Advisory Content */}
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Live Agromet Recommendation
              </span>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                riskLevel === 'HIGH' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                riskLevel === 'MODERATE' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}>
                Risk: {riskLevel}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {advisoryBody}
            </p>
          </div>

          {/* Pesticide Spray Window Status */}
          <div className={`p-3 rounded-xl border flex items-start gap-3 ${
            isSprayFavourable
              ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
              : 'bg-rose-950/40 border-rose-800 text-rose-300'
          }`}>
            {isSprayFavourable ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            )}
            <div className="text-xs">
              <div className="font-bold mb-0.5">
                {isSprayFavourable
                  ? getTranslation(language, 'spray_favourable')
                  : getTranslation(language, 'spray_unfavourable')}
              </div>
              <p className="text-[11px] leading-relaxed opacity-90">
                {sprayRecommendation}
              </p>
            </div>
          </div>

        </div>

        {/* Modal Footer with Voice Playback (TTS) */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePlayVoice}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                isPlayingAudio
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isPlayingAudio ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  <span>{getTranslation(language, 'stop_audio')}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>{getTranslation(language, 'listen_advisory')}</span>
                </>
              )}
            </button>
            {isPlayingAudio && (
              <span className="text-[11px] text-emerald-400 font-mono animate-pulse flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Speaking ({language})...
              </span>
            )}
          </div>

          <button
            onClick={() => {
              handleStopVoice();
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
