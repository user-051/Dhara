import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Send, Volume2, Bot, Sparkles, X, ChevronUp, ChevronDown } from 'lucide-react';
import { SupportedLanguage, getTranslation, speakText, stopSpeaking } from '../utils/i18n';
import { LiveCurrentWeather } from '../api/openMeteo';

interface VoiceAssistantProps {
  language: SupportedLanguage;
  currentWeather: LiveCurrentWeather | null;
  theme?: 'light' | 'dark';
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({
  language,
  currentWeather,
  theme = 'light'
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [queryText, setQueryText] = useState<string>('');
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'assistant'; text: string }>>([
    { sender: 'assistant', text: 'Hello farmer! Ask me about live weather, rain forecasts, or pesticide spray safety.' }
  ]);

  const processQuery = (qText: string) => {
    if (!qText.trim()) return;

    const lower = qText.toLowerCase();
    let reply = '';

    const temp = currentWeather?.temperature ?? 29;
    const rain = currentWeather?.rainProbability ?? 15;
    const wind = currentWeather?.windSpeed ?? 11;
    const loc = currentWeather?.locationName || 'Local Panchayat';
    const isSpray = currentWeather?.isSprayFavourable ?? true;

    if (lower.includes('rain') || lower.includes('बारिश') || lower.includes('বৃষ্টি') || lower.includes('ਮੀਂਹ') || lower.includes('বৰষুণ') || lower.includes('వర్షం') || lower.includes('ବର୍ଷା')) {
      if (language === 'hi-IN') {
        reply = `${loc} में आज वर्षा की संभावना ${rain}% है। ${rain > 40 ? 'भारी बारिश की संभावना है, कृषि कार्य टालें।' : 'आज भारी बारिश की संभावना नहीं है।'}`;
      } else if (language === 'bn-IN') {
        reply = `${loc}-এ আজ বৃষ্টির সম্ভাবনা ${rain}%। ${rain > 40 ? 'ভারী বৃষ্টির সম্ভাবনা রয়েছে, মাঠের কাজ স্থগিত রাখুন।' : 'আজ ভারী বৃষ্টির সম্ভাবনা নেই।'}`;
      } else if (language === 'pa-IN') {
        reply = `${loc} ਵਿੱਚ ਅੱਜ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ ${rain}% ਹੈ। ${rain > 40 ? 'ਭਾਰੀ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ ਹੈ।' : 'ਅੱਜ ਭਾਰੀ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ ਨਹੀਂ ਹੈ।'}`;
      } else {
        reply = `Rain probability at ${loc} today is ${rain}%. ${rain > 40 ? 'Heavy rain is likely. Postpone farm activities.' : 'No heavy rain expected today.'}`;
      }
    } else if (lower.includes('spray') || lower.includes('छिड़काव') || lower.includes('স্প্রে') || lower.includes('ਛਿੜਕਾਅ') || lower.includes('పిచికారీ') || lower.includes('ସ୍ପ୍ରେ')) {
      if (language === 'hi-IN') {
        reply = isSpray
          ? `हाँ! आज कीटनाशक छिड़काव के लिए अनुकूल समय है। हवा की गति ${wind} किमी/घंटा और बारिश की संभावना ${rain}% है।`
          : `नहीं! आज छिड़काव के लिए प्रतिकूल स्थिति है। हवा की गति ${wind} किमी/घंटा या बारिश की संभावना ${rain}% अधिक है।`;
      } else if (language === 'bn-IN') {
        reply = isSpray
          ? `হ্যাঁ! আজ স্প্রে করার জন্য অনুকূল পরিবেশ। বাতাসের গতি ${wind} কিমি/ঘণ্টা এবং বৃষ্টির ঝুঁকি ${rain}%।`
          : `না! আজ স্প্রে করা অনুচিত। বাতাসের গতি ${wind} কিমি/ঘণ্টা বা বৃষ্টির ঝুঁকি ${rain}% বেশি।`;
      } else if (language === 'pa-IN') {
        reply = isSpray
          ? `ਹਾਂ! ਅੱਜ ਛਿੜਕਾਅ ਲਈ ਅਨੁਕੂਲ ਸਮਾਂ ਹੈ। ਹਵਾ ਦੀ ਗਤੀ ${wind} ਕਿਲੋਮੀਟਰ/ਘੰਟਾ ਹੈ।`
          : `ਨਹੀਂ! ਅੱਜ ਛਿੜਕਾਅ ਲਈ ਅਨੁਕੂਲ ਨਹੀਂ ਹੈ।`;
      } else {
        reply = isSpray
          ? `Yes! It is safe for pesticide spraying today. Wind speed is ${wind} km/h and rain probability is ${rain}%.`
          : `No! Spraying is unfavorable. Wind speed ${wind} km/h or rain probability ${rain}% exceeds safety limits.`;
      }
    } else if (lower.includes('temp') || lower.includes('तापमान') || lower.includes('তাপমাত্রা') || lower.includes('ਤਾਪਮਾਨ') || lower.includes('উষ্ণতা') || lower.includes('ఉష్ਣోగ్రత') || lower.includes('ତାପମାତ୍ରା')) {
      if (language === 'hi-IN') {
        reply = `${loc} में वर्तमान तापमान ${temp}°C और आर्द्रता ${currentWeather?.humidity ?? 75}% है।`;
      } else if (language === 'bn-IN') {
        reply = `${loc}-এ বর্তমান তাপমাত্রা ${temp}°C এবং আপেক্ষিক আর্দ্রতা ${currentWeather?.humidity ?? 75}%।`;
      } else if (language === 'pa-IN') {
        reply = `${loc} ਵਿੱਚ ਮੌਜੂਦਾ ਤਾਪਮਾਨ ${temp}°C ਅਤੇ ਨਮੀ ${currentWeather?.humidity ?? 75}% ਹੈ।`;
      } else {
        reply = `Current live temperature at ${loc} is ${temp}°C, with humidity of ${currentWeather?.humidity ?? 75}%.`;
      }
    } else {
      if (language === 'hi-IN') {
        reply = `${loc} मौसम अपडेट: तापमान ${temp}°C, बारिश की संभावना ${rain}%, हवा की गति ${wind} किमी/घंटा। ${isSpray ? 'छिड़काव के लिए सुरक्षित।' : 'सावधानी बरतें।'}`;
      } else if (language === 'bn-IN') {
        reply = `${loc} আবহাওয়া বার্তা: তাপমাত্রা ${temp}°C, বৃষ্টির ঝুঁকি ${rain}%, বাতাসের গতি ${wind} কিমি/ঘণ্টা। ${isSpray ? 'স্প্রে করার জন্য অনুকূল।' : 'সতর্কতা অবলম্বন করুন।'}`;
      } else if (language === 'pa-IN') {
        reply = `${loc} ਮੌਸਮ ਅੱਪਡੇਟ: ਤਾਪਮਾਨ ${temp}°C, ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ ${rain}%, ਹਵਾ ਦੀ ਗਤੀ ${wind} ਕਿਲੋਮੀਟਰ/ਘੰਟਾ।`;
      } else {
        reply = `Weather update for ${loc}: Temperature is ${temp}°C, rain probability ${rain}%, wind speed ${wind} km/h. ${isSpray ? 'Safe for field spray.' : 'Exercise caution during farm operations.'}`;
      }
    }

    setMessages(prev => [
      ...prev,
      { sender: 'user', text: qText },
      { sender: 'assistant', text: reply }
    ]);

    setQueryText('');
    speakText(reply, language);
  };

  const handleStartListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition API is not supported in this browser. Please type your query in the box.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          processQuery(transcript);
        }
      };

      recognition.start();
    } catch (err) {
      console.warn('Speech recognition error:', err);
      setIsListening(false);
    }
  };

  const isLight = theme === 'light';

  return (
    <div className="fixed bottom-3 right-3 left-3 sm:left-auto z-[9000] font-sans sm:max-w-sm w-auto">
      <div className={`border backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden transition-all duration-200 ${
        isLight
          ? 'bg-white/95 border-slate-200 shadow-slate-300/40'
          : 'bg-slate-900/95 border-slate-800 shadow-black/60'
      }`}>
        
        {/* Header Ribbon */}
        <div
          onClick={() => setIsExpanded(!isExpanded)}
          className={`p-3 flex items-center justify-between border-b cursor-pointer select-none ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${
              isLight ? 'bg-emerald-50 border-emerald-300 text-emerald-600' : 'bg-emerald-950 border-emerald-800 text-emerald-400'
            }`}>
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className={`font-bold text-xs flex items-center gap-1.5 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}>
                <span>{getTranslation(language, 'voice_assistant')}</span>
                <Sparkles className="w-3 h-3 text-emerald-400" />
              </div>
              <p className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Multilingual Agromet Assistant ({language})</p>
            </div>
          </div>

          <button className={`p-1 ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'}`}>
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>

        {/* Expanded Messages & Input */}
        {isExpanded && (
          <div className="p-3 space-y-3">
            {/* Conversation Bubbles */}
            <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-2 text-xs ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-2.5 rounded-xl leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-emerald-600 text-white rounded-br-none'
                        : isLight
                        ? 'bg-slate-100 text-slate-800 border border-slate-200 rounded-bl-none'
                        : 'bg-slate-950 text-slate-200 border border-slate-800 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Bar with Mic & Send */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                processQuery(queryText);
              }}
              className={`flex items-center gap-1.5 pt-1 border-t ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={handleStartListening}
                className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                  isListening
                    ? 'bg-rose-600 animate-pulse text-white'
                    : isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
                title="Voice Input (Mic)"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder={getTranslation(language, 'ask_question')}
                className={`flex-1 border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                    : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                }`}
              />

              <button
                type="submit"
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};
