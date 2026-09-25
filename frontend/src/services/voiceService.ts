/**
 * DHARA Agromet Advisory Voice Engine
 * High-fidelity, natural-sounding female voice synthesis across Indic languages:
 * - Bengali (বাংলা) -> Warm Eastern Indic female voice
 * - Hindi (हिन्दी) -> Natural KVK agronomist female voice
 * - English -> Clear Indian English female agronomist
 * - Punjabi (ਪੰਜਾਬੀ) -> Authentic female farm advisor
 * - Telugu (తెలుగు) -> Warm Southern Indic female voice
 * - Assamese (অসমীয়া) -> Natural Brahmaputra valley female voice
 * - Odia (ଓଡ଼ିଆ) -> Natural Utkal female voice
 *
 * Primary: High-fidelity natural female MP3 stream via /api/tts/voice.
 * Secondary: Browser SpeechSynthesisUtterance fallback.
 */

import { API_BASE } from '../api/client';

export interface VoiceProfile {
  langCode: string;
  streamCode: string;
  languageName: string;
  nativeName: string;
  voiceName: string;
  gender: 'female';
  roleTitle: string;
  preferredBrowserVoices: string[];
  pitch: number;
  rate: number;
}

export const VOICE_PROFILES: Record<string, VoiceProfile> = {
  'bn-IN': {
    langCode: 'bn-IN',
    streamCode: 'bn',
    languageName: 'Bengali',
    nativeName: 'বাংলা',
    voiceName: 'দেবলীনা (Debjani)',
    gender: 'female',
    roleTitle: 'West Bengal Agromet Extension Specialist',
    preferredBrowserVoices: ['tanisha', 'bangla', 'bengali', 'female', 'bn-in', 'bn_bd'],
    pitch: 1.05,
    rate: 0.90
  },
  'hi-IN': {
    langCode: 'hi-IN',
    streamCode: 'hi',
    languageName: 'Hindi',
    nativeName: 'हिन्दी',
    voiceName: 'सुनीता (Sunita)',
    gender: 'female',
    roleTitle: 'KVK Lead Agronomist',
    preferredBrowserVoices: ['swara', 'kalpana', 'sunita', 'hindi', 'female', 'hi-in'],
    pitch: 1.02,
    rate: 0.92
  },
  'en-IN': {
    langCode: 'en-IN',
    streamCode: 'en',
    languageName: 'English (India)',
    nativeName: 'English',
    voiceName: 'Aditi / Neerja',
    gender: 'female',
    roleTitle: 'Senior Precision Agromet Scientist',
    preferredBrowserVoices: ['neerja', 'heera', 'priya', 'veena', 'en-in', 'female', 'zira', 'samantha'],
    pitch: 1.0,
    rate: 0.94
  },
  'pa-IN': {
    langCode: 'pa-IN',
    streamCode: 'pa',
    languageName: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    voiceName: 'ਹਰਪ੍ਰੀਤ (Harpreet)',
    gender: 'female',
    roleTitle: 'Agro-meteorology Field Advisor',
    preferredBrowserVoices: ['harpreet', 'raavi', 'punjabi', 'pa-in', 'female'],
    pitch: 1.04,
    rate: 0.92
  },
  'te-IN': {
    langCode: 'te-IN',
    streamCode: 'te',
    languageName: 'Telugu',
    nativeName: 'తెలుగు',
    voiceName: 'చిత్ర (Chitra)',
    gender: 'female',
    roleTitle: 'Krishi Vigyan Agromet Specialist',
    preferredBrowserVoices: ['chitra', 'shruti', 'telugu', 'te-in', 'female'],
    pitch: 1.03,
    rate: 0.92
  },
  'as-IN': {
    langCode: 'as-IN',
    streamCode: 'as',
    languageName: 'Assamese',
    nativeName: 'অসমীয়া',
    voiceName: 'মৌচুমী (Mousumi)',
    gender: 'female',
    roleTitle: 'Brahmaputra Valley Crop Specialist',
    preferredBrowserVoices: ['mousumi', 'assamese', 'as-in', 'female'],
    pitch: 1.05,
    rate: 0.90
  },
  'or-IN': {
    langCode: 'or-IN',
    streamCode: 'or',
    languageName: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    voiceName: 'ଶୁଭଶ୍ରী (Subhashree)',
    gender: 'female',
    roleTitle: 'Coastal Agro-Ecological Officer',
    preferredBrowserVoices: ['subhashree', 'odia', 'oriya', 'or-in', 'female'],
    pitch: 1.03,
    rate: 0.91
  }
};

export interface SpeakAdvisoryOptions {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err?: any) => void;
}

let isPlaybackCancelled = false;
let heartbeatInterval: any = null;

// Cache browser speech synthesis voices as soon as browser is ready
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    try {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        cachedVoices = v;
      }
    } catch {}
  };

  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

/**
 * Naturalizes text to sound conversational and human, expanding agricultural abbreviations
 * and inserting breathing pauses so the voice doesn't sound robotic or breathless.
 */
export function naturalizeAdvisoryText(text: string, langCode: string): string {
  let cleaned = text
    .replace(/\b(\d+)\s*°\s*C\b/gi, (_m, num) => {
      if (langCode === 'bn-IN') return `${num} ডিগ্রি সেলসিয়াস`;
      if (langCode === 'hi-IN') return `${num} डिग्री सेल्सियस`;
      if (langCode === 'pa-IN') return `${num} ਡਿਗਰੀ ਸੈਲਸੀਅਸ`;
      if (langCode === 'te-IN') return `${num} డిగ్రీల సెల్సియస్`;
      return `${num} degrees Celsius`;
    })
    .replace(/\b(\d+(?:\.\d+)?)\s*%\b/gi, (_m, num) => {
      if (langCode === 'bn-IN') return `${num} শতাংশ`;
      if (langCode === 'hi-IN') return `${num} प्रतिशत`;
      if (langCode === 'pa-IN') return `${num} ਪ੍ਰਤੀਸ਼ਤ`;
      if (langCode === 'te-IN') return `${num} శాతం`;
      return `${num} percent`;
    })
    .replace(/\b(\d+(?:\.\d+)?)\s*km\/h\b/gi, (_m, num) => {
      if (langCode === 'bn-IN') return `${num} কিলোমিটার প্রতি ঘণ্টা`;
      if (langCode === 'hi-IN') return `${num} किलोमीटर प्रति घंटा`;
      if (langCode === 'pa-IN') return `${num} ਕਿਲੋਮੀਟਰ ਪ੍ਰਤੀ ਘੰਟਾ`;
      return `${num} kilometers per hour`;
    })
    .replace(/\b(\d+(?:\.\d+)?)\s*mm\b/gi, (_m, num) => {
      if (langCode === 'bn-IN') return `${num} মিলিমিটার`;
      if (langCode === 'hi-IN') return `${num} मिलीमीटर`;
      return `${num} millimeters`;
    })
    .replace(/\b07:00\s*AM\b/gi, langCode === 'bn-IN' ? 'সকাল সাতটা' : langCode === 'hi-IN' ? 'सुबह सात बजे' : 'seven AM')
    .replace(/\b10:00\s*AM\b/gi, langCode === 'bn-IN' ? 'সকাল দশটা' : langCode === 'hi-IN' ? 'सुबह दस बजे' : 'ten AM')
    .replace(/\b11:00\s*AM\b/gi, langCode === 'bn-IN' ? 'সকাল এগারোটা' : langCode === 'hi-IN' ? 'सुबह ग्यारह बजे' : 'eleven AM')
    .replace(/[_*#`]/g, '') // Strip markdown formatting
    .replace(/\s+/g, ' ')
    .trim();

  // Insert natural human conversational commas for breathing pauses
  cleaned = cleaned
    .replace(/([।!?\.])\s*/g, '$1, ')
    .replace(/,\s*,+/g, ', ');

  return cleaned;
}

/**
 * Searches browser voices for best matching female voice
 */
function findBestVoice(profile: VoiceProfile): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

  const voices = (cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices()) || [];
  if (voices.length === 0) return null;

  const prefix = profile.streamCode.toLowerCase();
  const fullCode = profile.langCode.toLowerCase();

  // Tier A: Matching language voice that is female
  const langVoices = voices.filter(v => 
    v.lang.toLowerCase() === fullCode ||
    v.lang.toLowerCase().replace('_', '-').startsWith(prefix) || 
    profile.preferredBrowserVoices.some(cand => v.name.toLowerCase().includes(cand))
  );

  if (langVoices.length > 0) {
    const female = langVoices.find(v => 
      /female|woman|girl|tanisha|swara|kalpana|sunita|neerja|heera|priya|veena|harpreet|chitra|mousumi|subhashree/i.test(v.name)
    );
    if (female) return female;

    const nonMale = langVoices.find(v => !/male|david|mark|george|ravi|richard/i.test(v.name));
    if (nonMale) return nonMale;

    return langVoices[0];
  }

  // Tier B: ONLY for English language, allow any female system voice
  if (profile.langCode.startsWith('en')) {
    const anyFemale = voices.find(v => 
      /female|woman|zira|samantha|karen|victoria|catherine/i.test(v.name)
    );
    if (anyFemale) return anyFemale;
  }

  // For Indic languages (Bengali, Hindi, etc.), NEVER force an English voice (like Zira/David)
  // as it cannot pronounce Indic Unicode script and causes complete silence.
  return null;
}

/**
 * Splits text into gentle natural phrase chunks (100-130 chars) for smooth, non-robotic audio streaming
 */
function splitIntoNaturalAudioChunks(text: string): string[] {
  const chunks: string[] = [];
  const sentences = text.split(/(?<=[।!?\.\n,])\s+/);
  let currentChunk = '';

  for (const sentence of sentences) {
    if (!sentence.trim()) continue;

    if ((currentChunk + ' ' + sentence).length <= 130) {
      currentChunk = currentChunk ? currentChunk + ' ' + sentence : sentence;
    } else {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = sentence;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

let activeAudioElement: HTMLAudioElement | null = null;

/**
 * Resolves the audio streaming URL:
 * - On local development server (localhost), uses the local Vite proxy `/api/tts/voice`
 * - On deployed production environments (Vercel, Netlify, Render), routes to the live backend API
 */
export function getAudioStreamUrl(text: string, streamCode: string): string {
  const isDev = Boolean(import.meta.env.DEV);
  const isLocal = typeof window !== 'undefined' && 
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  // In local Vite development mode with local proxy server active:
  if (isDev && isLocal) {
    return `/api/tts/voice?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(streamCode)}`;
  }

  // In production builds and deployed web pages (Vercel, Netlify, Render, etc.):
  const base = (API_BASE || 'https://dhara-69l6.onrender.com').trim().replace(/\/+$/, '');
  const apiPath = base.endsWith('/api') ? '/tts/voice' : '/api/tts/voice';
  return `${base}${apiPath}?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(streamCode)}`;
}

/**
 * Plays advisory voice using authentic female voices in the requested language.
 * Primary: High-fidelity natural female MP3 stream via /api/tts/voice (local & deployed).
 * Secondary fallback: Local SpeechSynthesisUtterance.
 */
export function playAdvisoryVoice(
  rawText: string,
  langCode: string,
  options?: SpeakAdvisoryOptions
): void {
  // First halt any previous audio synchronously
  stopAdvisoryVoice();
  isPlaybackCancelled = false;

  const profile = VOICE_PROFILES[langCode] || VOICE_PROFILES['en-IN'];
  const naturalText = naturalizeAdvisoryText(rawText, langCode);

  if (!naturalText) {
    options?.onEnd?.();
    return;
  }

  const chunks = splitIntoNaturalAudioChunks(naturalText);
  if (chunks.length === 0) {
    options?.onEnd?.();
    return;
  }

  let chunkIndex = 0;

  // Create an audio element for streaming playback with CORS enabled
  const audio = new Audio();
  audio.crossOrigin = 'anonymous';
  activeAudioElement = audio;

  const speakViaBrowserSpeech = (text: string, onDone: () => void) => {
    // If user already closed the modal or clicked stop, do NOT start browser speech
    if (isPlaybackCancelled) return;

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onDone();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    } catch {}

    if (isPlaybackCancelled) return;

    const utterance = new SpeechSynthesisUtterance(text);
    const matchedVoice = findBestVoice(profile);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
    utterance.lang = profile.langCode;
    utterance.pitch = profile.pitch;
    utterance.rate = profile.rate;

    (window as any).__dharaSpeech = utterance;

    utterance.onend = () => {
      (window as any).__dharaSpeech = null;
      if (!isPlaybackCancelled) onDone();
    };

    utterance.onerror = () => {
      (window as any).__dharaSpeech = null;
      if (!isPlaybackCancelled) onDone();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      onDone();
    }
  };

  const playNextChunk = () => {
    if (isPlaybackCancelled || chunkIndex >= chunks.length) {
      if (activeAudioElement) {
        try {
          activeAudioElement.pause();
          activeAudioElement.removeAttribute('src');
          activeAudioElement.load();
        } catch {}
        activeAudioElement = null;
      }
      (window as any).__dharaSpeech = null;
      if (!isPlaybackCancelled) {
        options?.onEnd?.();
      }
      return;
    }

    const currentText = chunks[chunkIndex];
    chunkIndex++;

    const streamUrl = getAudioStreamUrl(currentText, profile.streamCode);

    let chunkHandled = false;
    const triggerFallback = () => {
      if (chunkHandled || isPlaybackCancelled) return;
      chunkHandled = true;
      speakViaBrowserSpeech(currentText, () => {
        if (!isPlaybackCancelled) {
          playNextChunk();
        }
      });
    };

    // Clean any prior event handlers on the audio element
    audio.onended = null;
    audio.onerror = null;

    audio.onended = () => {
      if (!isPlaybackCancelled) {
        playNextChunk();
      }
    };

    audio.onerror = () => {
      if (!isPlaybackCancelled) {
        triggerFallback();
      }
    };

    audio.src = streamUrl;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        // If aborted due to user close / stop, ignore immediately
        if (isPlaybackCancelled) return;
        console.warn('Audio stream play failed, falling back to speech synthesis:', err);
        triggerFallback();
      });
    }
  };

  options?.onStart?.();
  playNextChunk();
}

/**
 * Immediately halts any active voice playback or audio streaming
 */
export function stopAdvisoryVoice(): void {
  isPlaybackCancelled = true;

  if (activeAudioElement) {
    try {
      activeAudioElement.onended = null;
      activeAudioElement.onerror = null;
      activeAudioElement.onplay = null;
      activeAudioElement.onplaying = null;
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.removeAttribute('src');
      activeAudioElement.load();
    } catch {}
    activeAudioElement = null;
  }

  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }

  (window as any).__dharaSpeech = null;

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.pause();
      window.speechSynthesis.cancel();
    } catch {}
  }
}

