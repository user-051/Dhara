export type SupportedLanguage = 'en-IN' | 'hi-IN' | 'bn-IN' | 'pa-IN' | 'as-IN' | 'te-IN' | 'or-IN';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  speechLang: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en-IN', name: 'English', nativeName: 'English', speechLang: 'en-IN' },
  { code: 'hi-IN', name: 'Hindi', nativeName: 'हिंदी', speechLang: 'hi-IN' },
  { code: 'bn-IN', name: 'Bengali', nativeName: 'বাংলা', speechLang: 'bn-IN' },
  { code: 'pa-IN', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', speechLang: 'pa-IN' },
  { code: 'as-IN', name: 'Assamese', nativeName: 'অসমীয়া', speechLang: 'as-IN' },
  { code: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు', speechLang: 'te-IN' },
  { code: 'or-IN', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', speechLang: 'or-IN' },
];

export const TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  'en-IN': {
    brand_title: 'DHARA',
    brand_subtitle: 'Agro-Meteorological Downscaling Platform',
    live_weather: 'Live Microclimate Telemetry',
    forecast_7day: '7-Day Microclimate Forecast',
    regional_crops: 'Regional Crops & Seeds',
    click_for_advisory: 'Click crop for live agromet advisory & TTS voice playback',
    temp: 'Temperature',
    rain_prob: 'Rain Probability',
    wind: 'Wind Speed',
    humidity: 'Humidity',
    admin_login: 'Admin Login',
    admin_logout: 'Logout Admin',
    light_mode: 'Light Mode',
    dark_mode: 'Dark Mode',
    voice_assistant: 'Agromet Voice Assistant',
    ask_question: 'Ask a question or speak (e.g. Will it rain today?)...',
    listen_advisory: 'Listen Advisory (Voice)',
    stop_audio: 'Stop Speaking',
    spray_favourable: 'FAVOURABLE FOR SPRAYING',
    spray_unfavourable: 'UNFAVOURABLE FOR SPRAYING',
    rice: 'Rice (Aman & Boro)',
    groundnut: 'Groundnut',
    pumpkin: 'Pumpkin',
    mustard: 'Mustard (Sarson)',
    wheat: 'Wheat (Gom)',
    tomato: 'Tomato',
    maize: 'Maize (Bhutta)',
    potato: 'Potato (Aloo)',
    cashew: 'Cashew',
    jute: 'Jute (Golden Fibre)',
    brinjal: 'Brinjal (Begun)',
  },
  'hi-IN': {
    brand_title: 'धारा (DHARA)',
    brand_subtitle: 'कृषि-मौसम पूर्वानुमान प्लेटफॉर्म',
    live_weather: 'लाइव सूक्ष्म जलवायु मौसम स्थिति',
    forecast_7day: '7-दिवसीय मौसम पूर्वानुमान',
    regional_crops: 'क्षेत्रीय फसलें एवं बीज',
    click_for_advisory: 'लाइव कृषि सलाह और आवाज (TTS) सुनने के लिए फसल पर क्लिक करें',
    temp: 'तापमान',
    rain_prob: 'वर्षा की संभावना',
    wind: 'हवा की गति',
    humidity: 'आर्द्रता',
    admin_login: 'एडमिन लॉगिन',
    admin_logout: 'लॉगआउट एडमिन',
    light_mode: 'लाइट मोड',
    dark_mode: 'डार्क मोड',
    voice_assistant: 'कृषि आवाज सहायक (Voice Assistant)',
    ask_question: 'प्रश्न पूछें या बोलें (जैसे: क्या आज बारिश होगी?)...',
    listen_advisory: 'सलाह सुनें (आवाज)',
    stop_audio: 'आवाज रोकें',
    spray_favourable: 'कीटनाशक छिड़काव के लिए अनुकूल',
    spray_unfavourable: 'छिड़काव के लिए प्रतिकूल',
    rice: 'धान (चावल)',
    groundnut: 'मूंगफली',
    pumpkin: 'कद्दू',
    mustard: 'सरसों',
    wheat: 'गेहूं',
    tomato: 'टमाटर',
    maize: 'मक्का',
    potato: 'आलू',
    cashew: 'काजू',
    jute: 'पटसन / जूट (Pat)',
    brinjal: 'बैंगन (Brinjal)',
  },
  'bn-IN': {
    brand_title: 'ধারা (DHARA)',
    brand_subtitle: 'কৃষি-আবহাওয়া পূর্বাভাস প্ল্যাটফর্ম',
    live_weather: 'লাইভ আবহাওয়া পরিস্থিতি',
    forecast_7day: '৭-দিনের আবহাওয়ার পূর্বাভাস',
    regional_crops: 'আঞ্চলিক ফসল ও বীজ',
    click_for_advisory: 'লাইভ কৃষি পরামর্শ এবং ভয়েস শুনতে ফসলে ক্লিক করুন',
    temp: 'তাপমাত্রা',
    rain_prob: 'বৃষ্টির সম্ভাবনা',
    wind: 'বাতাসের গতি',
    humidity: 'আর্দ্রতা',
    admin_login: 'এডমিন লগইন',
    admin_logout: 'লগআউট এডমিন',
    light_mode: 'লাইট মোড',
    dark_mode: 'ডার্ক মোড',
    voice_assistant: 'কৃষি ভয়েস সহকারী',
    ask_question: 'প্রশ্ন জিজ্ঞাসা করুন বা বলুন (যেমন: আজ কি বৃষ্টি হবে?)...',
    listen_advisory: 'পরামর্শ শুনুন (ভয়েস)',
    stop_audio: 'ভয়েস বন্ধ করুন',
    spray_favourable: 'কীটনাশক স্প্রে করার জন্য অনুকূল',
    spray_unfavourable: 'স্প্রে করার জন্য প্রতিকূল',
    rice: 'ধান (আমন ও বোরো)',
    groundnut: 'চীনাবাদাম',
    pumpkin: 'মিষ্টি কুমড়া',
    mustard: 'সরিষা',
    wheat: 'গম',
    tomato: 'টমেটো',
    maize: 'ভুট্টা',
    potato: 'আলু',
    cashew: 'কাজুবাদাম',
    jute: 'পাট (সোনালী আঁশ)',
    brinjal: 'বেগুন (মুক্তকেশী)',
  },
  'pa-IN': {
    brand_title: 'ਧਾਰਾ (DHARA)',
    brand_subtitle: 'ਖੇਤੀਬਾੜੀ-ਮੌਸਮ ਪੂਰਵ-ਅਨੁਮਾਨ ਪਲੇਟਫਾਰਮ',
    live_weather: 'ਲਾਈਵ ਮੌਸਮ ਦੀ ਸਥਿਤੀ',
    forecast_7day: '7-ਦਿਨਾਂ ਦਾ ਮੌਸਮ ਪੂਰਵ-ਅਨੁਮਾਨ',
    regional_crops: 'ਖੇਤਰੀ ਫਸਲਾਂ ਅਤੇ ਬੀਜ',
    click_for_advisory: 'ਖੇਤੀਬਾੜੀ ਸਲਾਹ ਅਤੇ ਆਵਾਜ਼ ਸੁਣਨ ਲਈ ਫਸਲ ਤੇ ਕਲਿੱਕ ਕਰੋ',
    temp: 'ਤਾਪਮਾਨ',
    rain_prob: 'ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ',
    wind: 'ਹਵਾ ਦੀ ਗਤੀ',
    humidity: 'ਨਮੀ',
    admin_login: 'ਐਡਮਿਨ ਲੌਗਇਨ',
    admin_logout: 'ਲੌਗਆਉਟ ਐਡਮਿਨ',
    light_mode: 'ਲਾਈਟ ਮੋਡ',
    dark_mode: 'ਡਾਰਕ ਮੋਡ',
    voice_assistant: 'ਖੇਤੀਬਾੜੀ ਵੌਇਸ ਸਹਾਇਕ',
    ask_question: 'ਸਵਾਲ ਪੁੱਛੋ (ਜਿਵੇਂ: ਕੀ ਅੱਜ ਮੀਂਹ ਪਵੇਗਾ?)...',
    listen_advisory: 'ਸਲਾਹ ਸੁਣੋ (ਆਵਾਜ਼)',
    stop_audio: 'ਆਵਾਜ਼ ਰੋਕੋ',
    spray_favourable: 'ਛਿੜਕਾਅ ਲਈ ਅਨੁਕੂਲ',
    spray_unfavourable: 'ਛਿੜਕਾਅ ਲਈ ਪ੍ਰਤੀਕੂਲ',
    rice: 'ਝੋਨਾ (ਚੌਲ)',
    groundnut: 'ਮੂੰਗਫਲੀ',
    pumpkin: 'ਕੱਦੂ',
    mustard: 'ਸਰ੍ਹੋਂ',
    wheat: 'ਕਣਕ',
    tomato: 'ਟਮਾਟਰ',
    maize: 'ਮੱਕੀ',
    potato: 'ਆਲੂ',
    cashew: 'ਕਾਜੂ',
    jute: 'ਪਟਸਨ (ਜੂਟ)',
    brinjal: 'ਬੈਂਗਣ',
  },
  'as-IN': {
    brand_title: 'ধাৰা (DHARA)',
    brand_subtitle: 'কৃষি-বতৰ পূৰ্বাভাস প্লেটফৰ্ম',
    live_weather: 'লাইভ বতৰৰ স্থিতি',
    forecast_7day: '৭-দিনীয়া বতৰৰ পূৰ্বাভাস',
    regional_crops: 'আঞ্চলিক শস্য আৰু বীজ',
    click_for_advisory: 'কৃষি পৰামৰ্শ আৰু মাত শুনিবলৈ শস্যত ক্লিক কৰক',
    temp: 'উষ্ণতা',
    rain_prob: 'বৰষুণৰ সম্ভাৱনা',
    wind: 'বতাহৰ গতি',
    humidity: 'আৰ্দ্ৰতা',
    admin_login: 'এডমিন লগইন',
    admin_logout: 'লগআউট এডমিন',
    light_mode: 'লাইট মোড',
    dark_mode: 'ডাৰ্ক মোড',
    voice_assistant: 'কৃষি ভয়েছ সহকাৰী',
    ask_question: 'প্ৰশ্ন সোধক (যেনে: আজি বৰষুণ হ’ব নেকি?)...',
    listen_advisory: 'পৰামৰ্শ শুনক (মাত)',
    stop_audio: 'মাত বন্ধ কৰক',
    spray_favourable: 'স্প্ৰে কৰাৰ বাবে অনুকূল',
    spray_unfavourable: 'স্প্ৰে কৰাৰ বাবে প্ৰতিকূল',
    rice: 'ধান',
    groundnut: 'বাদাম',
    pumpkin: 'ৰঙা লাউ',
    mustard: 'সৰিয়হ',
    wheat: 'ঘেঁহু',
    tomato: 'বিলাহী',
    maize: 'মাকৈ',
    potato: 'আলু',
    cashew: 'কাজি বাদাম',
    jute: 'মৰাপাট',
    brinjal: 'বেঙেনা',
  },
  'te-IN': {
    brand_title: 'ధార (DHARA)',
    brand_subtitle: 'వ్యవసాయ-వాతావరణ అంచనా ప్లాట్‌ఫారమ్',
    live_weather: 'లైవ్ వాతావరణ సమాచారం',
    forecast_7day: '7-రోజుల వాతావరణ ముందస్తు అంచనా',
    regional_crops: 'ప్రాంతీయ పంటలు మరియు విత్తనాలు',
    click_for_advisory: 'రైతు సలహాలు మరియు వాయిస్ కోసం పంటపై క్లిక్ చేయండి',
    temp: 'ఉష్ణోగ్రత',
    rain_prob: 'వర్షపాతం సంభావ్యత',
    wind: 'గాలి వేగం',
    humidity: 'ఆర్ద్రత',
    admin_login: 'అడ్మిన్ లాగిన్',
    admin_logout: 'లాగౌట్ అడ్మిన్',
    light_mode: 'లైట్ mode',
    dark_mode: 'డార్క్ mode',
    voice_assistant: 'వ్యవసాయ వాయిస్ అసిస్టెంట్',
    ask_question: 'ప్రశ్న అడగండి (ఉదా: ఈరోజు వర్షం పడుతుందా?)...',
    listen_advisory: 'సలహా వినండి (వాయిస్)',
    stop_audio: 'వాయిస్ ఆపండి',
    spray_favourable: 'మందుల పిచికారీకి అనుకూలం',
    spray_unfavourable: 'పిచికారీకి ప్రతీకూలం',
    rice: 'వరి (బియ్యం)',
    groundnut: 'వేరుశనగ',
    pumpkin: 'గుమ్మడికాయ',
    mustard: 'ఆవాలు',
    wheat: 'గోధుమలు',
    tomato: 'టమాటో',
    maize: 'జొన్న/మొక్కజొన్న',
    potato: 'బంగాళాదుంప',
    cashew: 'జీడిపప్పు',
    jute: 'జనపనార',
    brinjal: 'వంకాయ',
  },
  'or-IN': {
    brand_title: 'ଧାରା (DHARA)',
    brand_subtitle: 'କୃଷି-ପାଣିପାଗ ପୂର୍ବାନୁମାନ ପ୍ଲାଟଫର୍ମ',
    live_weather: 'ଲାଇଭ୍ ପାଣିପାଗ ସ୍ଥିତି',
    forecast_7day: '୭-ଦିନର ପାଣିପାଗ ପୂର୍ବାନୁମାନ',
    regional_crops: 'ଆଞ୍ଚଳିକ ଫସଲ ଓ ବିହନ',
    click_for_advisory: 'କୃଷି ପରାମର୍ଶ ଓ ସ୍ୱର ଶୁଣିବା ପାଇଁ ଫସଲ ଉପରେ କ୍ଲିକ୍ କରନ୍ତୁ',
    temp: 'ତାପମାତ୍ରା',
    rain_prob: 'ବର୍ଷା ସମ୍ଭାବନା',
    wind: 'ପବନର ବେଗ',
    humidity: 'ଆର୍ଦ୍ରତା',
    admin_login: 'ଆଡମିନ୍ ଲଗଇନ୍',
    admin_logout: 'ଲଗଆଉଟ୍ ଆଡମିନ୍',
    light_mode: 'ଲାଇଟ୍ ମୋଡ୍',
    dark_mode: 'ଡାର୍କ ମୋଡ୍',
    voice_assistant: 'କୃଷି ସ୍ୱର ସହାୟକ',
    ask_question: 'ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ (ଯଥା: ଆଜି ବର୍ଷା ହେବ କି?)...',
    listen_advisory: 'ପରାମର୍ଶ ଶୁଣନ୍ତୁ (ସ୍ୱର)',
    stop_audio: 'ସ୍ୱର ବନ୍ଦ କରନ୍ତୁ',
    spray_favourable: 'ସ୍ପ୍ରେ ପାଇଁ ଅନୁକୂଳ',
    spray_unfavourable: 'ସ୍ପ୍ରେ ପାଇଁ ପ୍ରତିକୂଳ',
    rice: 'ଧାନ',
    groundnut: 'ଚିନାବାଦାମ',
    pumpkin: 'କଖାରୁ',
    mustard: 'ସୋରିଷ',
    wheat: 'ଗହମ',
    tomato: 'ବିଲାତି ବାଇଗଣ',
    maize: 'ମକା',
    potato: 'ଆଳୁ',
    cashew: 'କାଜୁ',
    jute: 'ଛଣପଟ (ଝୋଟ)',
    brinjal: 'ବାଇଗଣ',
  }
};

export function getTranslation(lang: SupportedLanguage, key: string): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['en-IN'];
  return dict[key] || TRANSLATIONS['en-IN'][key] || key;
}

export function speakText(text: string, lang: SupportedLanguage): void {
  if (!('speechSynthesis' in window)) {
    console.warn('Web Speech API is not supported in this browser.');
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const speechLang = LANGUAGES.find(l => l.code === lang)?.speechLang || 'en-IN';
  utterance.lang = speechLang;

  const voices = window.speechSynthesis.getVoices();
  const matchedVoice = voices.find(v => v.lang.startsWith(speechLang.slice(0, 2)) || v.lang === speechLang);
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  utterance.rate = 0.95;
  utterance.pitch = 1.0;

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
