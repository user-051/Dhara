import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Send, Volume2, Bot, Sparkles, X, ChevronUp, ChevronDown } from 'lucide-react';
import { SupportedLanguage, getTranslation, speakText, stopSpeaking } from '../utils/i18n';
import { LiveCurrentWeather } from '../api/openMeteo';

interface VoiceAssistantProps {
  language: SupportedLanguage;
  currentWeather: LiveCurrentWeather | null;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({
  language,
  currentWeather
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

    if (lower.includes('rain') || lower.includes('بارिश') || lower.includes('বৃষ্টি') || lower.includes('ਮੀਂਹ') || lower.includes('বৰষুণ') || lower.includes('వర్షం') || lower.includes('ବର୍ଷା')) {
      reply = `Rain probability at ${loc} today is ${rain}%. ${rain > 40 ? 'Heavy rain is likely. Postpone farm activities.' : 'No heavy rain expected today.'}`;
    } else if (lower.includes('spray') || lower.includes('छिड़काव') || lower.includes('স্প্রে') || lower.includes('ਛਿੜਕਾਅ') || lower.includes('పిచికారీ') || lower.includes('ସ୍ପ୍ରେ')) {
      reply = isSpray
        ? `Yes! It is safe for pesticide spraying today. Wind speed is ${wind} km/h and rain probability is ${rain}%.`
        : `No! Spraying is unfavorable. Wind speed ${wind} km/h or rain probability ${rain}% exceeds safety limits.`;
    } else if (lower.includes('temp') || lower.includes('तापमान') || lower.includes('তাপমাত্রা') || lower.includes('ਤਾਪਮਾਨ') || lower.includes('উষ্ণতা') || lower.includes('ఉష్ణోగ్రత') || lower.includes('ତାପମାତ୍ରା')) {
      reply = `Current live temperature at ${loc} is ${temp}°C, with humidity of ${currentWeather?.humidity ?? 75}%.`;
    } else {
      reply = `Weather update for ${loc}: Temperature is ${temp}°C, rain probability ${rain}%, wind speed ${wind} km/h. ${isSpray ? 'Safe for field spray.' : 'Exercise caution during farm operations.'}`;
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

  return (
    <div className="fixed bottom-3 right-3 z-[9000] font-sans max-w-sm sm:max-w-md w-full">
      <div className="bg-slate-900/95 border border-slate-800 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden transition-all duration-200">
        
        {/* Header Ribbon */}
        <div
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-3 bg-slate-950 flex items-center justify-between border-b border-slate-800 cursor-pointer select-none"
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-xs text-white flex items-center gap-1.5">
                <span>{getTranslation(language, 'voice_assistant')}</span>
                <Sparkles className="w-3 h-3 text-emerald-400" />
              </div>
              <p className="text-[10px] text-slate-400">Multilingual Agromet Assistant ({language})</p>
            </div>
          </div>

          <button className="text-slate-400 hover:text-white p-1">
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
              className="flex items-center gap-1.5 pt-1 border-t border-slate-800"
            >
              <button
                type="button"
                onClick={handleStartListening}
                className={`p-2.5 rounded-xl text-white transition-all cursor-pointer ${
                  isListening ? 'bg-rose-600 animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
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
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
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
