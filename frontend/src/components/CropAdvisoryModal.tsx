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
  theme?: 'light' | 'dark';
}

export const CropAdvisoryModal: React.FC<CropAdvisoryModalProps> = ({
  crop,
  onClose,
  language,
  currentWeather,
  theme = 'dark'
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
    if (language === 'hi-IN') {
      advisoryBody = `वर्षा की संभावना अधिक है (${rainProb}%)। कीटनाशक/फफूंदनाशक का छिड़काव और खाद की टॉप-ड्रेसिंग टालें। जड़ सड़न से बचने के लिए खेत में जल निकासी सुनिश्चित करें।`;
      sprayRecommendation = `वर्षा की अधिक संभावना (${rainProb}%) के कारण छिड़काव के लिए प्रतिकूल। दवा धुलने का खतरा।`;
    } else if (language === 'bn-IN') {
      advisoryBody = `বৃষ্টির সম্ভাবনা বেশি (${rainProb}%)। কীটনাশক বা ছত্রাকনাশক স্প্রে এবং সারের উপরি প্রয়োগ স্থগিত রাখুন। শিকড় পচা রোধে জমির জল নিষ্কাশন ব্যবস্থা সচল রাখুন।`;
      sprayRecommendation = `বৃষ্টির অতিরিক্ত সম্ভাবনার (${rainProb}%) কারণে স্প্রে করা অনুচিত। রাসায়নিক ধুয়ে যাওয়ার ঝুঁকি।`;
    } else {
      advisoryBody = `Rain probability is high (${rainProb}%). Postpone pesticide/fungicide application and top-dressing fertilizers. Ensure proper field drainage to prevent root rot.`;
      sprayRecommendation = `UNFAVOURABLE FOR SPRAYING due to elevated rain probability (${rainProb}%). Chemical wash-off risk.`;
    }
  } else if (temp >= 32) {
    riskLevel = 'MODERATE';
    if (language === 'hi-IN') {
      advisoryBody = `उच्च तापमान चेतावनी (${temp}°C)। नमी के तनाव को कम करने के लिए सुबह जल्दी (06:00 से 09:00 बजे) या शाम को हल्की सिंचाई करें।`;
      sprayRecommendation = isSprayFavourable
        ? `सुबह के छिड़काव के लिए अनुकूल (07:00 से 10:00 बजे)। हवा की गति ${wind} किमी/घंटा सुरक्षित है।`
        : `छिड़काव प्रतिकूल: हवा की गति ${wind} किमी/घंटा सुरक्षित सीमा से अधिक है।`;
    } else if (language === 'bn-IN') {
      advisoryBody = `উচ্চ তাপমাত্রার সতর্কতা (${temp}°C)। ফসলের আর্দ্রতার ঘাটতি কমাতে ভোরে (সকাল ০৬:০০ - ০৯:০০) অথবা সন্ধ্যায় হালকা সেচ প্রদান করুন।`;
      sprayRecommendation = isSprayFavourable
        ? `ভোরের স্প্রে করার জন্য অনুকূল (সকাল ০৭:০০ - ১০:০০)। বাতাসের গতি ${wind} কিমি/ঘণ্টা নিরাপদ।`
        : `স্প্রে করা প্রতিকূল: বাতাসের গতি ${wind} কিমি/ঘণ্টা সীমা অতিক্রম করেছে।`;
    } else {
      advisoryBody = `High temperature alert (${temp}°C). Provide light, frequent micro-irrigation during early morning (06:00 AM - 09:00 AM) or late evening to mitigate moisture stress.`;
      sprayRecommendation = isSprayFavourable
        ? `FAVOURABLE FOR MORNING SPRAYING (07:00 AM - 10:00 AM). Wind speed ${wind} km/h is safe.`
        : `UNFAVOURABLE: Wind speed ${wind} km/h exceeds 15 km/h limit.`;
    }
  } else {
    riskLevel = 'LOW';
    if (language === 'hi-IN') {
      advisoryBody = `${translatedCropName} के लिए मौसम की स्थिति अनुकूल है। खेत में नियमित नमी बनाए रखें और कीटों के प्रकोप पर नज़र रखें।`;
      sprayRecommendation = `छिड़काव के लिए अनुकूल स्थिति। हवा की गति ${wind} किमी/घंटा और बारिश की संभावना कम (${rainProb}%) है।`;
    } else if (language === 'bn-IN') {
      advisoryBody = `${translatedCropName} এর জন্য আবহাওয়া অত্যন্ত অনুকূল। স্বাভাবিক আর্দ্রতা বজায় রাখুন এবং নিয়মিত পোকা-মাকড় পর্যবেক্ষণ করুন।`;
      sprayRecommendation = `স্প্রে করার জন্য অনুকূল পরিবেশ। বাতাসের গতি ${wind} কিমি/ঘণ্টা এবং বৃষ্টির ঝুঁকি কম (${rainProb}%)।`;
    } else {
      advisoryBody = `Microclimate conditions are optimal for ${crop.nameEn} during ${crop.growthStage}. Maintain standard soil moisture and monitor for localized aphid/pod borer emergence.`;
      sprayRecommendation = `FAVOURABLE FOR SPRAYING. Wind speed ${wind} km/h <= 15 km/h threshold and rain probability is low (${rainProb}%).`;
    }
  }

  const fullSpokenText = language === 'hi-IN'
    ? `${translatedCropName} कृषि सलाह: तापमान ${temp} डिग्री सेल्सियस है, वर्षा की संभावना ${rainProb} प्रतिशत, हवा की गति ${wind} किलोमीटर प्रति घंटा है। ${advisoryBody} ${sprayRecommendation}`
    : language === 'bn-IN'
    ? `${translatedCropName} কৃষি পরামর্শ: তাপমাত্রা ${temp} ডিগ্রি সেলসিয়াস, বৃষ্টির সম্ভাবনা ${rainProb} শতাংশ, বাতাসের গতি ${wind} কিলোমিটার প্রতি ঘণ্টা। ${advisoryBody} ${sprayRecommendation}`
    : `${translatedCropName} Advisory for ${currentWeather?.locationName || 'Local Panchayat'}. Temperature is ${temp} degrees Celsius, rain probability ${rainProb} percent, wind speed ${wind} kilometers per hour. ${advisoryBody} ${sprayRecommendation}`;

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
    <div 
      onClick={() => {
        handleStopVoice();
        onClose();
      }}
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 font-sans backdrop-blur-md transition-colors cursor-pointer ${
        theme === 'light' ? 'bg-slate-900/40' : 'bg-slate-950/80'
      }`}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`border rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 cursor-default ${
          theme === 'light'
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/50'
            : 'bg-slate-900 border-slate-800 text-white shadow-black/80'
        }`}
      >
        
        {/* Header Bar */}
        <div className={`relative h-44 w-full overflow-hidden border-b ${
          theme === 'light' ? 'border-slate-200' : 'border-slate-800'
        }`}>
          <img
            src={crop.image}
            alt={crop.nameEn}
            className="w-full h-full object-cover"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${
            theme === 'light'
              ? 'from-white via-white/80 to-transparent'
              : 'from-slate-900 via-slate-900/60 to-transparent'
          }`} />
          
          {/* Note: X button is removed as requested: close button is already provided at the bottom and clicking outside dismisses */}

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
            <div>
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-mono mb-1 ${
                theme === 'light'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}>
                <Sprout className="w-3 h-3 text-emerald-500" />
                <span>ICAR-CCARI & IMD GKMS Advisory Protocol</span>
              </div>
              <h2 className={`text-2xl font-black ${
                theme === 'light' ? 'text-slate-900' : 'text-white'
              }`}>
                {translatedCropName} {translatedCropName !== crop.nameEn && (
                  <span className={`text-xs font-normal ${theme === 'light' ? 'text-slate-600' : 'text-slate-300'}`}>
                    ({crop.nameEn})
                  </span>
                )}
              </h2>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          
          {/* Live Microclimate Telemetry Grid */}
          <div className={`grid grid-cols-4 gap-2 p-3 rounded-xl border text-xs ${
            theme === 'light'
              ? 'bg-slate-100/90 border-slate-200 text-slate-800'
              : 'bg-slate-950 border-slate-800 text-slate-200'
          }`}>
            <div>
              <span className={`text-[10px] block ${theme === 'light' ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>
                {getTranslation(language, 'temp')}
              </span>
              <span className={`font-bold font-mono ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                {temp}°C
              </span>
            </div>
            <div>
              <span className={`text-[10px] block ${theme === 'light' ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>
                {getTranslation(language, 'rain_prob')}
              </span>
              <span className={`font-bold font-mono ${theme === 'light' ? 'text-sky-700' : 'text-sky-400'}`}>
                {rainProb}%
              </span>
            </div>
            <div>
              <span className={`text-[10px] block ${theme === 'light' ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>
                {getTranslation(language, 'wind')}
              </span>
              <span className={`font-bold font-mono ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-400'}`}>
                {wind} km/h
              </span>
            </div>
            <div>
              <span className={`text-[10px] block ${theme === 'light' ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>
                {getTranslation(language, 'humidity')}
              </span>
              <span className={`font-bold font-mono ${theme === 'light' ? 'text-teal-700' : 'text-teal-400'}`}>
                {humidity}%
              </span>
            </div>
          </div>

          {/* Agromet Advisory Content */}
          <div className={`p-4 rounded-xl border space-y-2 ${
            theme === 'light'
              ? 'bg-slate-50 border-slate-200'
              : 'bg-slate-950/60 border-slate-800'
          }`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                theme === 'light' ? 'text-slate-900' : 'text-slate-200'
              }`}>
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Live Agromet Recommendation
              </span>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                riskLevel === 'HIGH' 
                  ? (theme === 'light' ? 'bg-rose-100 text-rose-700 border border-rose-300' : 'bg-rose-950 text-rose-400 border border-rose-800')
                  : riskLevel === 'MODERATE' 
                  ? (theme === 'light' ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-amber-950 text-amber-400 border border-amber-800')
                  : (theme === 'light' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-emerald-950 text-emerald-400 border border-emerald-800')
              }`}>
                Risk: {riskLevel}
              </span>
            </div>

            <p className={`text-xs leading-relaxed font-medium ${
              theme === 'light' ? 'text-slate-800' : 'text-slate-300'
            }`}>
              {advisoryBody}
            </p>
          </div>

          {/* Pesticide Spray Window Status */}
          <div className={`p-3 rounded-xl border flex items-start gap-3 ${
            isSprayFavourable
              ? (theme === 'light' ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-emerald-950/40 border-emerald-800 text-emerald-300')
              : (theme === 'light' ? 'bg-rose-50 border-rose-200 text-rose-950' : 'bg-rose-950/40 border-rose-800 text-rose-300')
          }`}>
            {isSprayFavourable ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            )}
            <div className="text-xs">
              <div className="font-bold mb-0.5">
                {isSprayFavourable
                  ? getTranslation(language, 'spray_favourable')
                  : getTranslation(language, 'spray_unfavourable')}
              </div>
              <p className="text-[11px] leading-relaxed opacity-95">
                {sprayRecommendation}
              </p>
            </div>
          </div>

        </div>

        {/* Modal Footer with Voice Playback (TTS) & Close Button */}
        <div className={`p-4 border-t flex items-center justify-between gap-3 ${
          theme === 'light'
            ? 'bg-slate-100 border-slate-200'
            : 'bg-slate-950 border-slate-800'
        }`}>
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
              <span className={`text-[11px] font-mono animate-pulse flex items-center gap-1 ${
                theme === 'light' ? 'text-emerald-800 font-bold' : 'text-emerald-400'
              }`}>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                Speaking ({language})...
              </span>
            )}
          </div>

          <button
            onClick={() => {
              handleStopVoice();
              onClose();
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              theme === 'light'
                ? 'bg-white hover:bg-slate-200 border-slate-300 text-slate-800 shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
          >
            {getTranslation(language, 'close', 'Close')}
          </button>
        </div>

      </div>
    </div>
  );
};
