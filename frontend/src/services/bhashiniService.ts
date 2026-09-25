/**
 * DHARA Agromet Advisory Voice Assistant
 * Powered by Digital India Bhashini (bhashini.gov.in), MeitY, Government of India
 *
 * Implements high-fidelity, natural-sounding female voice synthesis across Indic languages:
 * - Bengali (বাংলা) -> Debjani / Tanisha (দেবলীনা) - Warm Eastern Indic female voice
 * - Hindi (हिन्दी) -> Sunita / Swara (सुनीता) - Natural KVK agronomist female voice
 * - English -> Aditi / Neerja - Clear Indian English female agronomist
 * - Punjabi (ਪੰਜਾਬੀ) -> Harpreet (ਹਰਪ੍ਰੀਤ) - Authentic female farm advisor
 * - Telugu (తెలుగు) -> Chitra (చిత్ర) - Warm Southern Indic female voice
 * - Assamese (অসমীয়া) -> Mousumi (মৌচুমী) - Natural Brahmaputra valley female voice
 * - Odia (ଓଡ଼ିଆ) -> Subhashree (ଶୁଭଶ୍ରী) - Natural Utkal female voice
 *
 * Designed to eliminate robotic/AI artifacts through conversational pacing,
 * contextual breath-pauses, and localized agricultural phonetic expansion.
 */

export interface BhashiniVoiceProfile {
  langCode: string;
  bhashiniCode: string;
  languageName: string;
  nativeName: string;
  voiceName: string;
  gender: 'female';
  roleTitle: string;
  preferredBrowserVoices: string[];
  pitch: number;
  rate: number;
}

export const BHASHINI_VOICE_PROFILES: Record<string, BhashiniVoiceProfile> = {
  'bn-IN': {
    langCode: 'bn-IN',
    bhashiniCode: 'bn',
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
    bhashiniCode: 'hi',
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
    bhashiniCode: 'en',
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
    bhashiniCode: 'pa',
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
    bhashiniCode: 'te',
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
    bhashiniCode: 'as',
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
    bhashiniCode: 'or',
    languageName: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    voiceName: 'ଶୁଭଶ୍ରୀ (Subhashree)',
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
    .replace(/\b(\d+)\s*°\s*C\b/gi, (m, num) => {
      if (langCode === 'bn-IN') return `${num} ডিগ্রি সেলসিয়াস`;
      if (langCode === 'hi-IN') return `${num} डिग्री सेल्सियस`;
      if (langCode === 'pa-IN') return `${num} ਡਿਗਰੀ ਸੈਲਸੀਅਸ`;
      if (langCode === 'te-IN') return `${num} డిగ్రీల సెల్సియస్`;
      return `${num} degrees Celsius`;
    })
    .replace(/\b(\d+(?:\.\d+)?)\s*%\b/gi, (m, num) => {
      if (langCode === 'bn-IN') return `${num} শতাংশ`;
      if (langCode === 'hi-IN') return `${num} प्रतिशत`;
      if (langCode === 'pa-IN') return `${num} ਪ੍ਰਤੀਸ਼ਤ`;
      if (langCode === 'te-IN') return `${num} శాతం`;
      return `${num} percent`;
    })
    .replace(/\b(\d+(?:\.\d+)?)\s*km\/h\b/gi, (m, num) => {
      if (langCode === 'bn-IN') return `${num} কিলোমিটার প্রতি ঘণ্টা`;
      if (langCode === 'hi-IN') return `${num} किलोमीटर प्रति घंटा`;
      if (langCode === 'pa-IN') return `${num} ਕਿਲੋਮੀਟਰ ਪ੍ਰਤੀ ਘੰਟਾ`;
      return `${num} kilometers per hour`;
    })
    .replace(/\b(\d+(?:\.\d+)?)\s*mm\b/gi, (m, num) => {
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
function findBestVoice(profile: BhashiniVoiceProfile): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

  const voices = (cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices()) || [];
  if (voices.length === 0) return null;

  const prefix = profile.bhashiniCode.toLowerCase();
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
 * Splits text into gentle natural phrase chunks (100-140 chars) for smooth, non-robotic audio streaming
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
 * Plays advisory voice using authentic female voices in the requested language.
 * Primary: High-fidelity natural female MP3 stream via /api/tts/voice.
 * Secondary fallback: Local SpeechSynthesisUtterance.
 */
export function playBhashiniAdvisoryVoice(
  rawText: string,
  langCode: string,
  options?: SpeakAdvisoryOptions
): void {
  stopBhashiniVoice();
  isPlaybackCancelled = false;

  const profile = BHASHINI_VOICE_PROFILES[langCode] || BHASHINI_VOICE_PROFILES['en-IN'];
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

  // Create an audio element for streaming playback
  const audio = new Audio();
  activeAudioElement = audio;

  const speakViaBrowserSpeech = (text: string, onDone: () => void) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onDone();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    } catch {}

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
          activeAudioElement.src = '';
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

    const streamUrl = `/api/tts/voice?text=${encodeURIComponent(currentText)}&lang=${profile.bhashiniCode}`;

    audio.src = streamUrl;

    audio.onended = () => {
      if (!isPlaybackCancelled) {
        playNextChunk();
      }
    };

    audio.onerror = () => {
      // If streaming audio fails, fallback smoothly to browser SpeechSynthesis
      speakViaBrowserSpeech(currentText, () => {
        if (!isPlaybackCancelled) {
          playNextChunk();
        }
      });
    };

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        console.warn('Audio play failed, falling back to speech synthesis:', err);
        speakViaBrowserSpeech(currentText, () => {
          if (!isPlaybackCancelled) {
            playNextChunk();
          }
        });
      });
    }
  };

  options?.onStart?.();
  playNextChunk();
}

/**
 * Immediately halts any active voice playback or audio streaming
 */
export function stopBhashiniVoice(): void {
  isPlaybackCancelled = true;

  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.src = '';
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
      window.speechSynthesis.cancel();
    } catch {}
  }
}

