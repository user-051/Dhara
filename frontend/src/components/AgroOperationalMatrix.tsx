import React, { useState } from 'react';
import {
  CheckCircle2, AlertTriangle, XCircle, Clock, Loader2,
  Droplets, Wind, Sun, Sprout, ShieldAlert, Sparkles, HelpCircle,
  Share2
} from 'lucide-react';
import {
  SupportedLanguage,
  getTranslation,
  getOperationWindowText,
  getActionAdviceText,
  getTriggerLabel,
  getTriggerValue
} from '../utils/i18n';
import { LiveCurrentWeather, DailyForecastItem } from '../api/openMeteo';

interface AgroOperationalMatrixProps {
  currentWeather: LiveCurrentWeather | null;
  forecast7Day: DailyForecastItem[];
  language: SupportedLanguage;
  theme: 'light' | 'dark';
  panchayatName?: string;
  isLoading?: boolean;
}

export type OperationStatus = 'OPTIMAL' | 'CAUTION' | 'RESTRICTED';

interface OperationItem {
  id: 'spray' | 'fertilizer' | 'harvest' | 'irrigation' | 'sowing';
  titleKey: string;
  icon: React.ElementType;
  status: OperationStatus;
  windowText: string;
  scientificReason: string;
  triggers: { label: string; value: string; isWarning?: boolean }[];
  actionAdvice: string;
}

export const AgroOperationalMatrix: React.FC<AgroOperationalMatrixProps> = ({
  currentWeather,
  forecast7Day,
  language,
  theme,
  panchayatName = 'Local Panchayat',
  isLoading = false
}) => {
  const [expandedWindows, setExpandedWindows] = useState<Record<string, boolean>>({});

  // If loading or live telemetry not ready, render dedicated animated skeleton
  if (isLoading || !currentWeather || forecast7Day.length === 0) {
    return (
      <div className={`w-full rounded-2xl p-5 border shadow-xl backdrop-blur-xl transition-all ${
        theme === 'light'
          ? 'bg-white/95 border-slate-200 shadow-slate-200/50'
          : 'bg-slate-900/95 border-slate-800 shadow-black/50'
      }`}>
        {/* Header Ribbon with Animated Loader */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800/80 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
            </div>
            <div>
              <h3 className={`text-base font-extrabold tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                {getTranslation(language, 'op_matrix_title')}
              </h3>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium flex items-center gap-1.5 animate-pulse">
                <span>{language === 'hi-IN' ? 'मौसम पूर्वानुमान से कृषि कार्य समय-सारिणी की गणना हो रही है...' : language === 'bn-IN' ? 'আবহাওয়া পূর্বাভাসের ভিত্তিতে কৃষি কাজের সময়সূচি গণনা করা হচ্ছে...' : 'Calculating operational windows from live atmospheric telemetry...'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* 4 Loading Skeleton Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {[
            { title: 'Pesticide & Foliar Spray', icon: Droplets },
            { title: 'Fertilizer Top-Dressing', icon: Sprout },
            { title: 'Harvesting & Sun Drying', icon: Sun },
            { title: 'Micro-Irrigation Scheduling', icon: Wind }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border animate-pulse flex flex-col justify-between min-h-[160px] ${
                  theme === 'light' ? 'bg-slate-50/80 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${theme === 'light' ? 'bg-slate-200' : 'bg-slate-800'}`}>
                        <Icon className="w-4 h-4 text-slate-400" />
                      </div>
                      <span className={`text-xs font-bold ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                        {item.title}
                      </span>
                    </div>
                    <div className={`h-5 w-24 rounded-md ${theme === 'light' ? 'bg-slate-200' : 'bg-slate-800'}`} />
                  </div>
                  <div className={`h-8 w-full rounded-lg mb-2.5 ${theme === 'light' ? 'bg-slate-200/80' : 'bg-slate-800/80'}`} />
                  <div className={`h-3.5 w-3/4 rounded mb-1.5 ${theme === 'light' ? 'bg-slate-200/60' : 'bg-slate-800/60'}`} />
                </div>
                <div className={`pt-2 border-t flex justify-between items-center ${theme === 'light' ? 'border-slate-200' : 'border-slate-800'}`}>
                  <div className={`h-3 w-32 rounded ${theme === 'light' ? 'bg-slate-200/60' : 'bg-slate-800/60'}`} />
                  <div className={`h-3 w-16 rounded ${theme === 'light' ? 'bg-slate-200/60' : 'bg-slate-800/60'}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const temp = currentWeather.temperature;
  const rainProb = currentWeather.rainProbability;
  const wind = currentWeather.windSpeed;
  const humidity = currentWeather.humidity;
  const precipSum = forecast7Day[0]?.precipitationSum ?? 0.0;

  // 0. Sowing & Seedbed Preparation Calculation (ICAR / CRIDA Agromet Rule)
  const isSowingHold = rainProb >= 65 || precipSum >= 12.0;
  const isSowingOptimal = (rainProb >= 20 && rainProb <= 55 && temp >= 22 && temp <= 32) || (precipSum >= 1.0 && precipSum <= 6.0);
  const sowingStatus: OperationStatus = isSowingHold ? 'RESTRICTED' : isSowingOptimal ? 'OPTIMAL' : 'CAUTION';

  const sowingWindow = getOperationWindowText('sowing', sowingStatus, language);

  const sowingReason = sowingStatus === 'OPTIMAL'
    ? (language === 'hi-IN' ? 'जड़ क्षेत्र में पर्याप्त नमी और 22-32°C तापमान। बीज अंकुरण एवं रोपण के लिए सर्वोत्तम स्थिति।'
       : language === 'bn-IN' ? 'মাটিতে পরিমিত আর্দ্রতা এবং ২২-৩২°সে তাপমাত্রা। বীজ অঙ্কুরোদগম ও রোপণের জন্য সেরা পরিবেশ।'
       : 'Optimal seed-zone moisture and 22-32°C temperature. Excellent conditions for germination.')
    : sowingStatus === 'CAUTION'
    ? (language === 'hi-IN' ? 'मध्यम शुष्क स्थिति। बीज बोने से पहले क्यारी में हल्की पलेवा (सिंचाई) करें।'
       : language === 'bn-IN' ? 'স্বল্প আর্দ্রতার অবস্থা। বীজ বপনের পূর্বে জমিতে হালকা রস নিশ্চিত করুন।'
       : 'Moderate moisture deficit. Pre-irrigate seedbed prior to seed drilling.')
    : (language === 'hi-IN' ? `भारी बारिश (${rainProb}%, ${precipSum} मिमी) से खेत में जलभराव एवं बीज बहने/सड़ने का गंभीर खतरा।`
       : language === 'bn-IN' ? `ভারী বৃষ্টির আশঙ্কায় (${rainProb}%, ${precipSum} মিমি) জমিতে জল জমে বীজ পচা ও ভেসে যাওয়ার ঝুঁকি।`
       : `Heavy rain risk (${rainProb}%, ${precipSum}mm). Severe risk of seed wash-off, soil crusting, and rot.`);

  // 1. Pesticide / Fungicide Spray Window Calculation
  const isSprayOptimal = wind <= 14 && rainProb < 25 && precipSum < 1.0;
  const isSprayCaution = wind <= 18 && rainProb < 45 && precipSum < 3.0;
  const sprayStatus: OperationStatus = isSprayOptimal ? 'OPTIMAL' : isSprayCaution ? 'CAUTION' : 'RESTRICTED';

  const sprayWindow = getOperationWindowText('spray', sprayStatus, language);

  const sprayReason = sprayStatus === 'OPTIMAL'
    ? (language === 'hi-IN' ? 'हवा की गति 14 किमी/घंटा से कम और बारिश की कोई संभावना नहीं। पत्तों पर दवा चिपकने हेतु अनुकूल।'
       : language === 'bn-IN' ? 'বাতাসের গতি ১৪ কিমি/ঘণ্টার কম এবং বৃষ্টির ঝুঁকি নেই। গাছে ওষুধ শোষণের জন্য সেরা।'
       : 'Calm winds (<14 km/h) and minimal rain risk. Optimal droplet deposition without drift.')
    : sprayStatus === 'CAUTION'
    ? (language === 'hi-IN' ? 'मध्यम हवा या हल्की नमी। शाम के शांत घंटों में छिड़काव करें।'
       : language === 'bn-IN' ? 'মাঝারি বাতাস বা আর্দ্রতা। বিকেলে শান্ত আবহাওয়ায় স্প্রে করুন।'
       : 'Moderate wind/moisture. Limit spraying to calm evening twilight hours.')
    : (language === 'hi-IN' ? `बारिश की उच्च संभावना (${rainProb}%) या तेज हवा (${wind} किमी/घंटा)। दवा धुलने व बहने का खतरा।`
       : language === 'bn-IN' ? `বৃষ্টির উচ্চ ঝুঁকি (${rainProb}%) বা ঝোড়ো বাতাস (${wind} কিমি/ঘণ্টা)। ওষুধ ধুয়ে যাওয়ার আশঙ্কা।`
       : `Elevated rain risk (${rainProb}%) or high wind (${wind} km/h). Severe chemical wash-off hazard.`);

  // 2. Fertilizer Top-Dressing (Urea / NPK) Calculation
  const isFertOptimal = rainProb < 30 && precipSum < 2.0 && humidity >= 50;
  const isFertCaution = rainProb >= 30 && rainProb <= 55 && precipSum < 5.0;
  const fertStatus: OperationStatus = isFertOptimal ? 'OPTIMAL' : isFertCaution ? 'CAUTION' : 'RESTRICTED';

  const fertWindow = getOperationWindowText('fertilizer', fertStatus, language);

  const fertReason = fertStatus === 'OPTIMAL'
    ? (language === 'hi-IN' ? 'जड़ क्षेत्र में पर्याप्त नमी है। यूरिया घुलनशीलता और अवशोषण के लिए आदर्श।'
       : language === 'bn-IN' ? 'মাটিতে পরিমিত আর্দ্রতা রয়েছে। ইউরিয়া সারের কার্যকর শোষণের জন্য আদর্শ।'
       : 'Adequate soil moisture without waterlogging. Optimal nutrient uptake by roots.')
    : fertStatus === 'CAUTION'
    ? (language === 'hi-IN' ? 'हल्की फुहारों की संभावना। एक साथ अधिक खाद न डालें, टुकड़ों में प्रयोग करें।'
       : language === 'bn-IN' ? 'হালকা বৃষ্টির সম্ভাবনা। এককালীন সার প্রয়োগ না করে বিভক্ত মাত্রায় দিন।'
       : 'Scattered light showers forecasted. Apply split dose to prevent localized leaching.')
    : (language === 'hi-IN' ? `भारी बारिश (${rainProb}%, ${precipSum} मिमी) से खाद बहकर नष्ट होने और भूजल प्रदूषण का खतरा।`
       : language === 'bn-IN' ? `ভারী বৃষ্টিতে (${rainProb}%, ${precipSum} মিমি) সার ধুয়ে নষ্ট হওয়া ও অপচয়ের প্রবল ঝুঁকি।`
       : `High rain risk (${rainProb}%, ${precipSum}mm). Fertilizer runoff will cause monetary loss and nutrient leaching.`);

  // 3. Harvesting & Sun Drying Calculation
  const isHarvestOptimal = rainProb < 15 && precipSum < 0.5 && humidity < 75;
  const isHarvestCaution = rainProb >= 15 && rainProb < 40 && precipSum < 2.0;
  const harvestStatus: OperationStatus = isHarvestOptimal ? 'OPTIMAL' : isHarvestCaution ? 'CAUTION' : 'RESTRICTED';

  const harvestWindow = getOperationWindowText('harvest', harvestStatus, language);

  const harvestReason = harvestStatus === 'OPTIMAL'
    ? (language === 'hi-IN' ? 'तेज धूप और कम नमी। अनाज गहाई, मड़ाई और सुखाने के लिए सर्वोत्तम स्थिति।'
       : language === 'bn-IN' ? 'উজ্জ্বল রোদ ও কম আর্দ্রতা। ধান মাড়াই, ঝাড়াই ও রোদে শুকানোর জন্য অনুকূল।'
       : 'High solar insolation and low ambient moisture. Perfect for grain threshing and drying.')
    : harvestStatus === 'CAUTION'
    ? (language === 'hi-IN' ? 'बादल छाने की संभावना। खुले में अनाज सुखाते समय तिरपाल पास रखें।'
       : language === 'bn-IN' ? 'মেঘলা আকাশের সম্ভাবনা। খোলা আকাশের নিচে ফসল শুকাতে নজর রাখুন ও ত্রিপল তৈরি রাখুন।'
       : 'Occasional cloud cover. Keep protective tarpaulins accessible during open-air drying.')
    : (language === 'hi-IN' ? `वर्षा की आशंका (${rainProb}%)। कटे हुए अनाज में फफूंद व अंकुरण रोकने हेतु सुरक्षित रखें।`
       : language === 'bn-IN' ? `বৃষ্টির আশঙ্কা (${rainProb}%)। তোলা ফসল ভিজে ছত্রাক ও পচন ধরা রোধে শুকনো গুদামে রাখুন।`
       : `Rain risk (${rainProb}%, ${precipSum}mm). Moisture will induce grain discoloration, mold, and sprout damage.`);

  // 4. Micro-Irrigation Scheduling Calculation
  const isIrrigOptimal = (temp >= 32 || humidity < 60) && rainProb < 25;
  const isIrrigHold = rainProb >= 40 || precipSum >= 4.0;
  const irrigStatus: OperationStatus = isIrrigOptimal ? 'OPTIMAL' : isIrrigHold ? 'RESTRICTED' : 'CAUTION';

  const irrigWindow = getOperationWindowText('irrigation', irrigStatus, language);

  const irrigReason = irrigStatus === 'OPTIMAL'
    ? (language === 'hi-IN' ? `उच्च तापमान (${temp}°C) व वाष्पीकरण। दोपहर की तेज धूप में सिंचाई न करें; सुबह/शाम पानी दें।`
       : language === 'bn-IN' ? `উচ্চ তাপমাত্রা (${temp}°C) ও বাষ্পীভবন। দুপুরের চড়া রোদে সেচ এড়িয়ে ভোর বা সন্ধ্যায় দিন।`
       : `Elevated temperature (${temp}°C) and transpiration. Avoid midday noon to reduce water loss.`)
    : irrigStatus === 'CAUTION'
    ? (language === 'hi-IN' ? 'संतुलित मौसम। केवल सब्जी व नाजुक फसलों में हल्की नमी बनाए रखें।'
       : language === 'bn-IN' ? 'পরিমিত আবহাওয়া। শুধুমাত্র সবজি ও কন্দজাতীয় ফসলে হালকা সেচ দিন।'
       : 'Moderate evaporative demand. Periodic surface wetting adequate for vegetable beds.')
    : (language === 'hi-IN' ? `वर्तमान व संभावित वर्षा (${rainProb}%) पर्याप्त है। पानी व बिजली बचाने हेतु सिंचाई रोकें।`
       : language === 'bn-IN' ? `বৃষ্টিপাতের পূর্বাভাস (${rainProb}%) পর্যাপ্ত। অতিরিক্ত সেচ দিয়ে জল ও বিদ্যুৎ অপচয় করবেন না।`
       : `Sufficient precipitation forecasted (${rainProb}%, ${precipSum}mm). Hold irrigation to prevent waterlogging.`);

  const operations: OperationItem[] = [
    {
      id: 'sowing',
      titleKey: 'op_sowing',
      icon: Sprout,
      status: sowingStatus,
      windowText: sowingWindow,
      scientificReason: sowingReason,
      triggers: [
        { label: getTriggerLabel('Soil Moisture', language), value: getTriggerValue(sowingStatus === 'OPTIMAL' ? 'Optimal' : sowingStatus === 'RESTRICTED' ? 'High Risk' : 'Low', language), isWarning: sowingStatus === 'RESTRICTED' },
        { label: getTriggerLabel('Seed Rot Risk', language), value: getTriggerValue(sowingStatus === 'RESTRICTED' ? 'High Risk' : 'Low', language), isWarning: sowingStatus === 'RESTRICTED' },
        { label: getTriggerLabel('Threshold', language), value: language === 'hi-IN' ? 'वर्षा < 12 मिमी, 22-32°C' : language === 'bn-IN' ? 'বৃষ্টি < ১২ মিমি, ২২-৩২°সে' : 'Rain < 12mm, 22-32°C' }
      ],
      actionAdvice: getActionAdviceText('sowing', sowingStatus, language)
    },
    {
      id: 'spray',
      titleKey: 'op_spray',
      icon: Droplets,
      status: sprayStatus,
      windowText: sprayWindow,
      scientificReason: sprayReason,
      triggers: [
        { label: getTriggerLabel('Wind', language), value: `${wind} ${language === 'hi-IN' ? 'किमी/घंटा' : language === 'bn-IN' ? 'কিমি/ঘণ্টা' : 'km/h'}`, isWarning: wind > 15 },
        { label: getTriggerLabel('Rain Risk', language), value: `${rainProb}%`, isWarning: rainProb >= 40 },
        { label: getTriggerLabel('Threshold', language), value: language === 'hi-IN' ? '< 15 किमी/घंटा, < 30%' : language === 'bn-IN' ? '< ১৫ কিমি/ঘণ্টা, < ৩০%' : '< 15 km/h, < 30%' }
      ],
      actionAdvice: getActionAdviceText('spray', sprayStatus, language)
    },
    {
      id: 'fertilizer',
      titleKey: 'op_fertilizer',
      icon: Sprout,
      status: fertStatus,
      windowText: fertWindow,
      scientificReason: fertReason,
      triggers: [
        { label: getTriggerLabel('Precipitation', language), value: `${precipSum} ${language === 'hi-IN' ? 'मिमी' : language === 'bn-IN' ? 'मिমি' : 'mm'}`, isWarning: precipSum >= 5.0 },
        { label: getTriggerLabel('Soil Leaching', language), value: getTriggerValue(fertStatus === 'RESTRICTED' ? 'High Risk' : 'Low', language), isWarning: fertStatus === 'RESTRICTED' },
        { label: getTriggerLabel('Threshold', language), value: language === 'hi-IN' ? 'वर्षा < 2.0 मिमी' : language === 'bn-IN' ? 'বৃষ্টি < ২.০ মিমি' : 'Rain < 2.0 mm' }
      ],
      actionAdvice: getActionAdviceText('fertilizer', fertStatus, language)
    },
    {
      id: 'harvest',
      titleKey: 'op_harvest',
      icon: Sun,
      status: harvestStatus,
      windowText: harvestWindow,
      scientificReason: harvestReason,
      triggers: [
        { label: getTriggerLabel('Solar Dry', language), value: getTriggerValue(harvestStatus === 'OPTIMAL' ? 'Optimal' : 'Intermittent', language) },
        { label: getTriggerLabel('Humidity', language), value: `${humidity}%`, isWarning: humidity >= 80 },
        { label: getTriggerLabel('Threshold', language), value: language === 'hi-IN' ? 'नमी < 75%, वर्षा < 0.5 मिमी' : language === 'bn-IN' ? 'আর্দ্রতা < ৭৫%, বৃষ্টি < ০.৫ মিমি' : 'RH < 75%, Rain < 0.5mm' }
      ],
      actionAdvice: getActionAdviceText('harvest', harvestStatus, language)
    },
    {
      id: 'irrigation',
      titleKey: 'op_irrigation',
      icon: Wind,
      status: irrigStatus,
      windowText: irrigWindow,
      scientificReason: irrigReason,
      triggers: [
        { label: getTriggerLabel('Temp', language), value: `${temp}°C`, isWarning: temp >= 34 },
        { label: getTriggerLabel('Evap Loss', language), value: getTriggerValue(temp >= 32 ? 'High Noon' : 'Normal', language) },
        { label: getTriggerLabel('Threshold', language), value: language === 'hi-IN' ? 'तापमान ≥ 32°C, वर्षा < 2.5 मिमी' : language === 'bn-IN' ? 'তাপমাত্রা ≥ ৩২°C, বৃষ্টি < ২.৫ মিমি' : 'T >= 32°C, Rain < 2.5mm' }
      ],
      actionAdvice: getActionAdviceText('irrigation', irrigStatus, language)
    }
  ];

  const handleShareWhatsApp = () => {
    const dateStr = new Date().toLocaleDateString(language === 'bn-IN' ? 'bn-BD' : language === 'hi-IN' ? 'hi-IN' : 'en-IN', {
      weekday: 'short', day: 'numeric', month: 'short'
    });
    
    let text = `🌱 *DHARA AGROMET ADVISORY SCHEDULE*\n📍 *${panchayatName}*\n📅 ${dateStr} | 🌡️ ${temp}°C | 🌧️ ${rainProb}%\n\n`;
    text += `*TODAY'S 5-OPERATION SCHEDULE:*\n`;
    operations.forEach(op => {
      const statusIcon = op.status === 'OPTIMAL' ? '✅' : op.status === 'CAUTION' ? '⚠️' : '⛔';
      text += `${statusIcon} *${getTranslation(language, op.titleKey)}*: ${op.windowText} (${op.actionAdvice})\n`;
    });
    text += `\n_Issued under ICAR-CRIJAF & IMD GKMS Advisory Protocol_\n_DHARA Precision Agromet Downscaling_`;

    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const getStatusBadge = (status: OperationStatus) => {
    switch (status) {
      case 'OPTIMAL':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            {getTranslation(language, 'status_optimal')}
          </span>
        );
      case 'CAUTION':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase font-mono bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            {getTranslation(language, 'status_caution')}
          </span>
        );
      case 'RESTRICTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase font-mono bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/30">
            <XCircle className="w-3.5 h-3.5 text-rose-500" />
            {getTranslation(language, 'status_restricted')}
          </span>
        );
    }
  };

  return (
    <div className={`w-full rounded-2xl p-5 border shadow-xl backdrop-blur-xl transition-all ${
      theme === 'light'
        ? 'bg-white/95 border-slate-200 shadow-slate-200/50'
        : 'bg-slate-900/95 border-slate-800 shadow-black/50'
    }`}>
      {/* Header Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800/80 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className={`text-base font-extrabold tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
              {getTranslation(language, 'op_matrix_title')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
              {getTranslation(language, 'op_matrix_subtitle')}
            </p>
          </div>
        </div>

        {/* WhatsApp & Multi-Channel Action */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleShareWhatsApp}
            title={getTranslation(language, 'share_whatsapp')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{getTranslation(language, 'share_whatsapp')}</span>
          </button>
        </div>
      </div>

      {/* 5 Operations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {operations.map((op) => {
          const Icon = op.icon;
          return (
            <div
              key={op.id}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all hover:shadow-md ${
                op.status === 'OPTIMAL'
                  ? (theme === 'light' ? 'bg-emerald-50/40 border-emerald-200/80' : 'bg-emerald-950/20 border-emerald-900/40')
                  : op.status === 'CAUTION'
                  ? (theme === 'light' ? 'bg-amber-50/40 border-amber-200/80' : 'bg-amber-950/20 border-amber-900/40')
                  : (theme === 'light' ? 'bg-rose-50/40 border-rose-200/80' : 'bg-rose-950/20 border-rose-900/40')
              }`}
            >
              <div>
                {/* Title & Status Badge */}
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${
                      op.status === 'OPTIMAL'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : op.status === 'CAUTION'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`text-xs font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                      {getTranslation(language, op.titleKey)}
                    </span>
                  </div>
                  {getStatusBadge(op.status)}
                </div>

                {/* Recommended Time Window Banner - Expandable on hover or click */}
                {(() => {
                  const isExpanded = Boolean(expandedWindows[op.id]);
                  return (
                    <div
                      onClick={() => setExpandedWindows(prev => ({ ...prev, [op.id]: !prev[op.id] }))}
                      title={`${op.windowText} (Click to toggle expansion)`}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold mb-2.5 flex items-start gap-2 cursor-pointer transition-all duration-200 select-none group/banner ${
                        op.status === 'OPTIMAL'
                          ? (theme === 'light' ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200/90' : 'bg-emerald-950 text-emerald-300 hover:bg-emerald-900/70')
                          : op.status === 'CAUTION'
                          ? (theme === 'light' ? 'bg-amber-100 text-amber-900 hover:bg-amber-200/90' : 'bg-amber-950 text-amber-300 hover:bg-amber-900/70')
                          : (theme === 'light' ? 'bg-rose-100 text-rose-900 hover:bg-rose-200/90' : 'bg-rose-950 text-rose-300 hover:bg-rose-900/70')
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 opacity-75 shrink-0 mt-0.5" />
                      <span className={`transition-all duration-200 ${
                        isExpanded
                          ? 'whitespace-normal break-words leading-tight'
                          : 'truncate group-hover/banner:whitespace-normal group-hover/banner:break-words group-hover/banner:leading-tight'
                      }`}>
                        {op.windowText}
                      </span>
                    </div>
                  );
                })()}

                {/* Scientific Reason */}
                <p className={`text-[11px] leading-relaxed mb-3 font-medium ${
                  theme === 'light' ? 'text-slate-700' : 'text-slate-300'
                }`}>
                  {op.scientificReason}
                </p>
              </div>

              {/* Triggers Micro-Strip */}
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[10px] font-mono">
                <div className="flex items-center gap-2 flex-wrap text-slate-500 dark:text-slate-400">
                  {op.triggers.map((t, idx) => (
                    <span key={idx} className={t.isWarning ? 'text-rose-600 dark:text-rose-400 font-bold' : ''}>
                      {t.label}: <strong>{t.value}</strong>
                    </span>
                  ))}
                </div>
                <span className={`font-bold uppercase ${
                  op.status === 'OPTIMAL' ? 'text-emerald-600 dark:text-emerald-400' : op.status === 'CAUTION' ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'
                }`}>
                  {op.actionAdvice}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
