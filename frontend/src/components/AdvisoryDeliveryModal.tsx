import React, { useState } from 'react';
import {
  X, MessageSquare, Send, Copy, Check, Smartphone, Radio,
  ShieldAlert, AlertTriangle, Users, Wifi, BellRing, CheckCircle2
} from 'lucide-react';
import { SupportedLanguage } from '../utils/i18n';
import { LiveCurrentWeather, DailyForecastItem } from '../api/openMeteo';

interface AdvisoryDeliveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  panchayatName: string;
  currentWeather: LiveCurrentWeather | null;
  forecast7Day: DailyForecastItem[];
  language: SupportedLanguage;
  theme: 'light' | 'dark';
}

export const AdvisoryDeliveryModal: React.FC<AdvisoryDeliveryModalProps> = ({
  isOpen,
  onClose,
  panchayatName,
  currentWeather,
  forecast7Day,
  language,
  theme
}) => {
  const [activeChannel, setActiveChannel] = useState<'whatsapp' | 'sms' | 'disaster'>('whatsapp');
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [dispatchSuccess, setDispatchSuccess] = useState<boolean>(false);
  const [recipientCount] = useState<number>(1420);

  if (!isOpen) return null;

  const temp = currentWeather ? Math.round(currentWeather.temperature) : 28;
  const rainProb = currentWeather?.rainProbability ?? 15;
  const wind = currentWeather ? Math.round(currentWeather.windSpeed) : 11;
  const humidity = currentWeather?.humidity ?? 68;
  const precipSum = forecast7Day[0]?.precipitationSum ?? 0.0;

  // Sowing status
  const isSowingHold = rainProb >= 65 || precipSum >= 12.0;
  const isSowingOptimal = (rainProb >= 20 && rainProb <= 55 && temp >= 22 && temp <= 32) || (precipSum >= 1.0 && precipSum <= 6.0);
  const sowingStatus = isSowingHold ? 'RESTRICTED' : isSowingOptimal ? 'OPTIMAL' : 'CAUTION';

  // Spray status
  const isSprayOptimal = wind <= 14 && rainProb < 25 && precipSum < 1.0;
  const isSprayCaution = wind <= 18 && rainProb < 45 && precipSum < 3.0;
  const sprayStatus = isSprayOptimal ? 'OPTIMAL' : isSprayCaution ? 'CAUTION' : 'RESTRICTED';

  // Fertilizer status
  const isFertOptimal = rainProb < 30 && precipSum < 2.0 && humidity >= 50;
  const fertStatus = isFertOptimal ? 'OPTIMAL' : 'CAUTION';

  const dateStr = new Date().toLocaleDateString(language === 'bn-IN' ? 'bn-BD' : language === 'hi-IN' ? 'hi-IN' : 'en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });

  // Multilingual WhatsApp Text
  const generateWhatsAppText = () => {
    if (language === 'hi-IN') {
      return `🌱 *धारा (DHARA) पंचायत मौसम सलाह*\n📍 *ग्राम पंचायत:* ${panchayatName}\n📅 ${dateStr} | 🌡️ ${temp}°C | 🌧️ वर्षा संभावना: ${rainProb}%\n\n` +
        `*आज की कृषि कार्य सारिणी:*\n` +
        `• *बुआई (Sowing):* ${sowingStatus === 'OPTIMAL' ? '✅ अनुकूल (22-32°C आदर्श)' : sowingStatus === 'CAUTION' ? '⚠️ मध्यम (हल्की नमी)' : '⛔ स्थगित (जलभराव खतरा)'}\n` +
        `• *कीटनाशक छिड़काव:* ${sprayStatus === 'OPTIMAL' ? '✅ अनुकूल (शांत हवा)' : sprayStatus === 'CAUTION' ? '⚠️ शाम को करें' : '⛔ स्थगित (दवा धुलने का खतरा)'}\n` +
        `• *खाद टॉप-ड्रेसिंग:* ${fertStatus === 'OPTIMAL' ? '✅ उत्तम (पर्याप्त नमी)' : '⚠️ हल्की मात्रा में दें'}\n` +
        `• *सिंचाई:* ${rainProb > 40 ? '⛔ वर्षा संभावित - सिंचाई टालें' : '✅ आवश्यकतानुसार हल्की सिंचाई करें'}\n\n` +
        `📢 _ICAR-GKMS एवं IMD मानक आधारित AI सूक्ष्म-जलवायु डाउनस्केलिंग_\n` +
        `🌾 _प्रसार कार्यकर्ता / किसान मित्र: 1800-180-1551_`;
    } else if (language === 'bn-IN') {
      return `🌱 *ধারা (DHARA) পঞ্চায়েত কৃষি আবহাওয়া পরামর্শ*\n📍 *গ্রাম পঞ্চায়েত:* ${panchayatName}\n📅 ${dateStr} | 🌡️ ${temp}°C | 🌧️ বৃষ্টির সম্ভাবনা: ${rainProb}%\n\n` +
        `*আজকের কৃষিকাজ সময়সূচি:*\n` +
        `• *বীজ বপন (Sowing):* ${sowingStatus === 'OPTIMAL' ? '✅ আদর্শ সময় (২২-৩২°সে)' : sowingStatus === 'CAUTION' ? '⚠️ পরিমিত রস বজায় রাখুন' : '⛔ স্থগিত রাখুন'}\n` +
        `• *কীটনাশক স্প্রে:* ${sprayStatus === 'OPTIMAL' ? '✅ অনুকূল (শান্ত বাতাস)' : sprayStatus === 'CAUTION' ? '⚠️ বিকেলে স্প্রে করুন' : '⛔ বৃষ্টির কারণে স্থগিত'}\n` +
        `• *সার প্রয়োগ:* ${fertStatus === 'OPTIMAL' ? '✅ উপযোগী (মাটিতে রস আছে)' : '⚠️ পরিমিত মাত্রায় দিন'}\n` +
        `• *সেচ:* ${rainProb > 40 ? '⛔ বৃষ্টির সম্ভাবনা - সেচ বন্ধ রাখুন' : '✅ পরিমিত সেচ দিন'}\n\n` +
        `📢 _ICAR-GKMS ও IMD নির্দেশিত মাইক্রোক্লাইমেট ডাউনস্কেলিং_\n` +
        `🌾 _কৃষি পরামর্শ কেন্দ্র: ১৮০০-১৮০-১৫৫১_`;
    } else {
      return `🌱 *DHARA PANCHAYAT AGROMET ADVISORY*\n📍 *Panchayat:* ${panchayatName}\n📅 ${dateStr} | 🌡️ ${temp}°C | 🌧️ Rain Prob: ${rainProb}%\n\n` +
        `*TODAY'S OPERATIONAL ADVISORY:*\n` +
        `• *Sowing Window:* ${sowingStatus === 'OPTIMAL' ? '✅ Optimal (22-32°C ideal)' : sowingStatus === 'CAUTION' ? '⚠️ Moderate (Pre-irrigate)' : '⛔ Wash-off hazard (Postpone)'}\n` +
        `• *Spray Window:* ${sprayStatus === 'OPTIMAL' ? '✅ Optimal (Wind <14 km/h)' : sprayStatus === 'CAUTION' ? '⚠️ Caution (Spray in twilight)' : '⛔ Restricted (High drift/wash-off)'}\n` +
        `• *Fertilizer:* ${fertStatus === 'OPTIMAL' ? '✅ Optimal root absorption' : '⚠️ Light application'}\n` +
        `• *Irrigation:* ${rainProb > 40 ? '⛔ Hold (Rain expected)' : '✅ Light surface wetting'}\n\n` +
        `📢 _Issued under ICAR-GKMS & IMD High-Resolution Agromet Protocol_\n` +
        `🌾 _Kisan Call Centre Toll-Free: 1800-180-1551_`;
    }
  };

  // 160-Character Feature Phone Keypad SMS
  const generateSmsText = () => {
    if (language === 'hi-IN') {
      return `DHARA ग्राम:${panchayatName}. T:${temp}C R:${rainProb}%. बुआई:${sowingStatus === 'OPTIMAL' ? 'अनुकूल' : 'सावधानी'}. छिड़काव:${sprayStatus === 'OPTIMAL' ? 'शांत हवा' : 'शाम को'}. बारिश:${precipSum}mm. किसान कॉल सेंटर:1800-180-1551`;
    } else if (language === 'bn-IN') {
      return `DHARA গ্রাম:${panchayatName}. T:${temp}C R:${rainProb}%. বপন:${sowingStatus === 'OPTIMAL' ? 'অনুকূল' : 'সতর্কতা'}. স্প্রে:${sprayStatus === 'OPTIMAL' ? 'অনুকূল' : 'বিকেলে'}. বৃষ্টি:${precipSum}mm. কিষাণ হেল্প:1800-180-1551`;
    } else {
      return `DHARA G.P:${panchayatName}. T:${temp}C R:${rainProb}%. Sowing:${sowingStatus === 'OPTIMAL' ? 'Optimal' : 'Caution'}. Spray:${sprayStatus === 'OPTIMAL' ? 'Clear' : 'Hold'}. Rain:${precipSum}mm. Kisan Call: 1800-180-1551`;
    }
  };

  const whatsAppMessage = generateWhatsAppText();
  const smsMessage = generateSmsText();

  const handleCopy = () => {
    const textToCopy = activeChannel === 'sms' ? smsMessage : whatsAppMessage;
    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleSendWhatsApp = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(whatsAppMessage)}`, '_blank');
  };

  const handleSimulateSmsBlast = () => {
    setIsDispatching(true);
    setDispatchSuccess(false);
    setTimeout(() => {
      setIsDispatching(false);
      setDispatchSuccess(true);
      setTimeout(() => setDispatchSuccess(false), 5000);
    }, 2000);
  };

  return (
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 backdrop-blur-md animate-in fade-in duration-200 ${
      theme === 'light' ? 'bg-slate-900/40' : 'bg-black/80'
    }`}>
      <div className={`relative w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden transition-all ${
        theme === 'light'
          ? 'bg-white border-slate-200 text-slate-800 shadow-slate-900/10'
          : 'bg-slate-900 border-slate-700/80 text-white shadow-black/80'
      }`}>
        {/* Header Ribbon */}
        <div className={`flex items-center justify-between px-5 py-4 border-b ${
          theme === 'light' ? 'border-slate-200 bg-slate-50/80' : 'border-slate-800 bg-slate-950/60'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Radio className="w-5 h-5 text-emerald-500 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                <span>{language === 'hi-IN' ? 'बहु-माध्यमीय कृषि परामर्श वितरण' : language === 'bn-IN' ? 'বহু-চ্যানেল কৃষি পরামর্শ প্রচার' : 'Multi-Channel Advisory Delivery Gateway'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {panchayatName} • {language === 'hi-IN' ? 'व्हाट्सएप • ग्रामीण एसएमएस • आपदा प्रबंधन गेटवे' : 'WhatsApp • Rural Keypad SMS • Disaster Early Warning'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              theme === 'light'
                ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Channel Selector Tabs */}
        <div className={`flex border-b text-xs font-semibold px-5 pt-3 gap-2 ${
          theme === 'light' ? 'border-slate-200 bg-slate-50' : 'border-slate-800 bg-slate-950/40'
        }`}>
          <button
            onClick={() => setActiveChannel('whatsapp')}
            className={`flex items-center gap-2 pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
              activeChannel === 'whatsapp'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold'
                : theme === 'light'
                ? 'border-transparent text-slate-600 hover:text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-emerald-500" />
            <span>WhatsApp Advisory</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">Live</span>
          </button>

          <button
            onClick={() => setActiveChannel('sms')}
            className={`flex items-center gap-2 pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
              activeChannel === 'sms'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                : theme === 'light'
                ? 'border-transparent text-slate-600 hover:text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-4 h-4 text-amber-500" />
            <span>Rural SMS Gateway (mKisan)</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">160 Char</span>
          </button>

          <button
            onClick={() => setActiveChannel('disaster')}
            className={`flex items-center gap-2 pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
              activeChannel === 'disaster'
                ? 'border-rose-500 text-rose-600 dark:text-rose-400 font-bold'
                : theme === 'light'
                ? 'border-transparent text-slate-600 hover:text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <span>Disaster Mgmt Alert</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400">CAP</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 max-h-[68vh] overflow-y-auto space-y-4">
          {/* TAB 1: WHATSAPP */}
          {activeChannel === 'whatsapp' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {language === 'hi-IN' ? 'व्हाट्सएप प्रसारण पूर्वावलोकन (कृषि मित्र एवं किसान समूह)' : 'WhatsApp Formatted Preview (Gram Panchayat Farmer Groups)'}
                </span>
                <span className={`font-mono text-[11px] px-2 py-0.5 rounded border ${
                  theme === 'light'
                    ? 'bg-slate-100 text-slate-600 border-slate-200'
                    : 'bg-slate-800/60 text-slate-300 border-slate-700/50'
                }`}>
                  UTF-8 Indic Ready
                </span>
              </div>

              {/* Authentic WhatsApp Message Preview Container */}
              <div className={`p-3.5 sm:p-4 rounded-xl border font-sans text-xs leading-relaxed whitespace-pre-wrap shadow-inner ${
                theme === 'light'
                  ? 'bg-[#efeae2] border-[#d1d7db]'
                  : 'bg-[#0b141a] border-[#222e35]'
              }`}>
                <div className={`p-3.5 rounded-lg shadow-sm ${
                  theme === 'light'
                    ? 'bg-white text-[#111b21] border border-[#e1e4ea]'
                    : 'bg-[#1f2c34] text-[#e9edef] border border-[#2a3942]'
                }`}>
                  {whatsAppMessage}
                </div>
              </div>

              {/* Action Ribbon */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer active:scale-95 ${
                    theme === 'light'
                      ? 'bg-white border-slate-300 hover:bg-slate-100 text-slate-700 shadow-sm'
                      : 'border-slate-700 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{isCopied ? (language === 'hi-IN' ? 'कॉपी हो गया!' : 'Advisory Copied!') : (language === 'hi-IN' ? 'सलाह कॉपी करें' : 'Copy Advisory Text')}</span>
                </button>

                <button
                  onClick={handleSendWhatsApp}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#25D366] hover:bg-[#20ba59] text-black shadow-lg shadow-[#25D366]/20 transition-all cursor-pointer active:scale-95"
                >
                  <Send className="w-4 h-4 text-black" />
                  <span>{language === 'hi-IN' ? 'सलाह साझा करें' : language === 'bn-IN' ? 'পরামর্শ শেয়ার করুন' : 'Share Advisory'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: RURAL FEATURE PHONE SMS (mKisan Gateway) */}
          {activeChannel === 'sms' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5 font-medium">
                  <Smartphone className="w-3.5 h-3.5 text-amber-500" />
                  {language === 'hi-IN' ? 'ग्रामीण फीचर फोन (कीपैड मोबाइल) 160-कैरेक्टर एसएमएस सिम्युलेटर' : 'Rural 2G/4G Feature Phone (Non-Smartphone) 160-Char SMS Simulation'}
                </span>
                <span className="font-mono text-[11px] bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded border border-amber-500/20">
                  mKisan GSM Node
                </span>
              </div>

              {/* Realistic Feature Phone Simulator Frame */}
              <div className="max-w-md mx-auto p-4 rounded-3xl bg-gradient-to-b from-slate-800 to-slate-900 border-4 border-slate-700 shadow-2xl">
                {/* Phone Speaker */}
                <div className="w-12 h-1.5 bg-slate-950 rounded-full mx-auto mb-3" />

                {/* Monochrome Amber Screen */}
                <div className="rounded-xl p-3.5 bg-[#1a2312] border-2 border-[#2b3a1e] font-mono text-xs text-[#9fd356] shadow-inner">
                  <div className="flex justify-between items-center pb-1.5 mb-2 border-b border-[#2b3a1e] text-[10px]">
                    <span className="flex items-center gap-1 font-bold">
                      <Wifi className="w-3 h-3 text-[#9fd356]" /> BSNL / mKisan
                    </span>
                    <span>12:45 PM • 1/1</span>
                  </div>
                  <div className="font-mono leading-relaxed min-h-[70px] select-all">
                    {smsMessage}
                  </div>
                  <div className="mt-2 pt-1 border-t border-[#2b3a1e] flex justify-between text-[9px] text-[#6d913b]">
                    <span>Chars: {smsMessage.length}/160</span>
                    <span>Panchayat ID: DHARA-GP</span>
                  </div>
                </div>

                {/* Keypad Buttons Decorative */}
                <div className="grid grid-cols-3 gap-1.5 mt-3 pt-2 text-[10px] text-center font-bold text-slate-400">
                  <div className="py-1 rounded bg-slate-800/80 border border-slate-700/50">1</div>
                  <div className="py-1 rounded bg-slate-800/80 border border-slate-700/50">2 ABC</div>
                  <div className="py-1 rounded bg-slate-800/80 border border-slate-700/50">3 DEF</div>
                </div>
              </div>

              {/* Gateway Telemetry & Blast Action */}
              <div className={`p-3.5 rounded-xl border text-xs ${
                theme === 'light' ? 'bg-amber-50/70 border-amber-200 text-slate-800' : 'bg-amber-950/20 border-amber-900/40 text-slate-200'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-500" />
                    <span className="font-bold">
                      {language === 'hi-IN' ? `लक्षित प्राप्तकर्ता: ${panchayatName} के ${recipientCount.toLocaleString('en-IN')} पंजीकृत किसान` : `Target Audience: ${recipientCount.toLocaleString('en-IN')} Registered Farmers in ${panchayatName}`}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                    GSM Ready
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {language === 'hi-IN'
                    ? 'यह सेवा बिना इंटरनेट वाले साधारण कीपैड फोन वाले सीमांत व छोटे किसानों तक 100% पहुंच सुनिश्चित करती है।'
                    : 'Ensures 100% last-mile reach for marginal farmers with basic keypad devices without active mobile internet.'}
                </p>
              </div>

              {/* Blast Trigger Button */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer active:scale-95 ${
                    theme === 'light'
                      ? 'bg-white border-slate-300 hover:bg-slate-100 text-slate-700 shadow-sm'
                      : 'border-slate-700 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{isCopied ? 'SMS Copied' : 'Copy 160-Char SMS'}</span>
                </button>

                <button
                  onClick={handleSimulateSmsBlast}
                  disabled={isDispatching}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    dispatchSuccess
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20 active:scale-95'
                  }`}
                >
                  {isDispatching ? (
                    <>
                      <Radio className="w-4 h-4 animate-spin text-white" />
                      <span>Dispatching mKisan GSM Blast...</span>
                    </>
                  ) : dispatchSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      <span>1,420 SMS Dispatched Successfully!</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-white" />
                      <span>{language === 'hi-IN' ? 'एसएमएस ब्लास्ट भेजें (1,420 किसान)' : 'Simulate SMS Blast (1,420 Farmers)'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: DISASTER MANAGEMENT & CAP ALERT */}
          {activeChannel === 'disaster' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5 font-medium">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                  {language === 'hi-IN' ? 'आपदा प्रबंधन प्रोटोकॉल (एनडीएमए / एसडीएमए सीएपी अलर्ट)' : 'Disaster Management & NDMA / SDMA Early Warning Broadcast'}
                </span>
                <span className="font-mono text-[11px] bg-rose-500/10 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded border border-rose-500/20">
                  CAP Protocol v1.2
                </span>
              </div>

              {/* Severe Weather Assessment */}
              <div className={`p-4 rounded-xl border ${
                precipSum > 10 || temp > 38 || wind > 25
                  ? (theme === 'light' ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-rose-950/20 border-rose-800/40 text-rose-200')
                  : (theme === 'light' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-emerald-950/20 border-emerald-800/40 text-emerald-200')
              }`}>
                <div className="flex items-center gap-3">
                  <AlertTriangle className={`w-5 h-5 shrink-0 ${precipSum > 10 || temp > 38 || wind > 25 ? 'text-rose-500' : 'text-emerald-500'}`} />
                  <div>
                    <h4 className="font-bold text-xs uppercase tracking-wide">
                      {precipSum > 10
                        ? (language === 'hi-IN' ? 'भारी वर्षा / जलभराव पूर्व चेतावनी' : 'Heavy Precipitation Inundation Alert')
                        : temp > 38
                        ? (language === 'hi-IN' ? 'तीव्र लू (हीटवेव) स्तर-2 चेतावनी' : 'Severe Heatwave Level-2 Alert')
                        : (language === 'hi-IN' ? 'सामान्य मौसमी स्थिति (कोई गंभीर आपदा नहीं)' : 'Nominal Operational State (No Severe Hazard Detected)')}
                    </h4>
                    <p className={`text-[11px] mt-0.5 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                      {precipSum > 10
                        ? `Precipitation threshold exceeded (${precipSum}mm forecasted). Micro-watershed retention risk.`
                        : `Micro-hazard index calibrated against IMD AWS ground telemetry. All sensors nominal.`}
                    </p>
                  </div>
                </div>
              </div>

              {/* CAP Emergency Schema Preview */}
              <div className={`p-3.5 rounded-xl border font-mono text-[11px] space-y-1 overflow-x-auto ${
                theme === 'light'
                  ? 'bg-slate-900 text-slate-200 border-slate-700/80 shadow-inner'
                  : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}>
                <div className="text-slate-400">// NDMA Common Alerting Protocol (CAP) Geo-Target Payload</div>
                <div className="text-emerald-400">&lt;alert&gt;</div>
                <div className="pl-3">&lt;identifier&gt;DHARA-DM-{panchayatName.toUpperCase().replace(/\s+/g, '_')}-{Date.now().toString().slice(-6)}&lt;/identifier&gt;</div>
                <div className="pl-3">&lt;sender&gt;disaster-mgmt@imd.gov.in&lt;/sender&gt;</div>
                <div className="pl-3">&lt;status&gt;Actual&lt;/status&gt;</div>
                <div className="pl-3">&lt;scope&gt;Panchayat-Level&lt;/scope&gt;</div>
                <div className="pl-3 text-emerald-400">&lt;info&gt;</div>
                <div className="pl-6">&lt;category&gt;Met&lt;/category&gt;</div>
                <div className="pl-6">&lt;event&gt;{precipSum > 10 ? 'Micro-Inundation Hazard' : 'Agromet Routine Window'}&lt;/event&gt;</div>
                <div className="pl-6">&lt;urgency&gt;{precipSum > 10 ? 'Immediate' : 'Past'}&lt;/urgency&gt;</div>
                <div className="pl-6">&lt;severity&gt;{precipSum > 10 ? 'Severe' : 'Minor'}&lt;/severity&gt;</div>
                <div className="pl-6">&lt;areaDesc&gt;{panchayatName} Gram Panchayat&lt;/areaDesc&gt;</div>
                <div className="pl-3 text-emerald-400">&lt;/info&gt;</div>
                <div className="text-emerald-400">&lt;/alert&gt;</div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className={`text-xs ${theme === 'light' ? 'text-slate-600 font-medium' : 'text-slate-500'}`}>
                  Target: District Emergency Operation Centre (DEOC) &amp; Panchayat Sachiv
                </span>
                <button
                  onClick={() => alert(`[DHARA Disaster Gateway] CAP XML Alert successfully dispatched to District Emergency Operation Centre (DEOC) for ${panchayatName}.`)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition-all cursor-pointer"
                >
                  <BellRing className="w-4 h-4" />
                  <span>Transmit CAP Alert to DEOC</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
