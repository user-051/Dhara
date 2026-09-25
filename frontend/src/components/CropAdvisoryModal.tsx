import React, { useState, useEffect } from 'react';
import { X, Volume2, Square, Sprout, Thermometer, Droplet, Wind, ShieldAlert, CheckCircle2, AlertTriangle, ExternalLink, Bug, Languages, Sparkles } from 'lucide-react';
import { RegionalCropItem, calculateCropPestRisk } from './CropSidebar';
import { SupportedLanguage, LANGUAGES, getTranslation, speakText, stopSpeaking } from '../utils/i18n';
import { BHASHINI_VOICE_PROFILES, BhashiniVoiceProfile } from '../services/bhashiniService';
import { LiveCurrentWeather } from '../api/openMeteo';
import { PanchayatItem } from '../types';

interface CropAdvisoryModalProps {
  crop: RegionalCropItem | null;
  onClose: () => void;
  language: SupportedLanguage;
  currentWeather: LiveCurrentWeather | null;
  theme?: 'light' | 'dark';
  selectedPanchayat?: PanchayatItem | null;
}

export function getCropPestManagement(cropKey: string, pestName: string, lang: SupportedLanguage = 'en-IN'): {
  pathogen: string;
  triggerCondition: string;
  preventiveAction: string;
} {
  switch (cropKey) {
    case 'potato':
      if (lang === 'hi-IN') {
        return {
          pathogen: 'आलू का पछेती झुलसा (Phytophthora infestans)',
          triggerCondition: 'उच्च सापेक्षिक आर्द्रता (≥80%) और 14-25°C तापमान बीजाणुओं के तेजी से प्रसार के लिए अनुकूल हैं।',
          preventiveAction: 'मौसम बादलों वाला होने से पहले मैंकोजेब 75% WP (2.5 ग्राम/लीटर) या साइमोक्सानिल 8% + मैंकोजेब 64% WP (1.5 ग्राम/लीटर) का छिड़काव करें।'
        };
      }
      if (lang === 'bn-IN') {
        return {
          pathogen: 'আলুর নাবি ধসা রোগ (Phytophthora infestans)',
          triggerCondition: 'বাতাসে উচ্চ আপেক্ষিক আর্দ্রতা (≥৮০%) এবং ১৪-২৫°সে তাপমাত্রা রোগ জীবাণুর দ্রুত বিস্তারের জন্য অনুকূল।',
          preventiveAction: 'মেঘলা আবহাওয়ার পূর্বাভাস পেলে আগাম ম্যানকোজেব ৭৫% WP (২.৫ গ্রাম/লিটার) অথবা সাইমোক্সানিল ৮% + ম্যানকোজেব ৬৪% WP (১.৫ গ্রাম/লিটার) স্প্রে করুন।'
        };
      }
      return {
        pathogen: 'Potato Late Blight (Phytophthora infestans)',
        triggerCondition: 'High relative humidity (≥80%) combined with 14–25°C temperatures accelerates spore sporulation.',
        preventiveAction: 'Prophylactic spray of Mancozeb 75% WP @ 2.5 g/L water or Cymoxanil 8% + Mancozeb 64% WP @ 1.5 g/L before overcast spells. Avoid excessive nitrogen.'
      };

    case 'rice':
      if (lang === 'hi-IN') {
        return {
          pathogen: 'धान का भूरा फुदका (BPH) एवं झोंका (Blast)',
          triggerCondition: 'खेत में अधिक नमी (≥85%) और गर्म आर्द्र मौसम बीपीएच कीट और ब्लास्ट फंगस को बढ़ावा देता है।',
          preventiveAction: 'खेत में पानी का स्तर 2-3 सेमी रखें; ब्लास्ट के लिए ट्राइसाइक्लाजोल 75% WP (0.6 ग्राम/लीटर) या बीपीएच के लिए पाइमेट्रोज़िन 50% WDG (0.6 ग्राम/लीटर) का तने पर छिड़काव करें।'
        };
      }
      if (lang === 'bn-IN') {
        return {
          pathogen: 'ধানের বাদামী গাছফড়িং (BPH) ও ব্লাস্ট রোগ',
          triggerCondition: 'ক্যানোপিতে উচ্চ আর্দ্রতা (≥৮৫%) এবং উষ্ণ আবহাওয়া ব্লাস্ট জীবাণু ও গাছফড়িং বৃদ্ধির অনুকূল।',
          preventiveAction: 'জমিতে জল জমিয়ে রাখবেন না; ব্লাস্টের জন্য ট্রাইসাইক্লাজোল ৭৫% WP (০.৬ গ্রাম/লিটার) অথবা গাছফড়িং দমনে পামেট্রোজিন ৫০% WDG (০.৬ গ্রাম/লিটার) গাছের গোড়ায় স্প্রে করুন।'
        };
      }
      return {
        pathogen: 'Brown Plant Hopper (BPH) & Rice Blast',
        triggerCondition: 'High microclimate canopy humidity (≥85%) with warm days promotes BPH colonies and fungal blast lesions.',
        preventiveAction: 'Maintain thin water layer (2–3 cm). Apply Tricyclazole 75% WP @ 0.6 g/L for blast or Pymetrozine 50% WDG @ 0.6 g/L targeting lower plant bases.'
      };

    case 'mustard':
      if (lang === 'hi-IN') {
        return {
          pathogen: 'सरसों का माहू / चेपा (Mustard Aphid)',
          triggerCondition: 'बादल छाए रहने और आर्द्र मौसम में कोमल फूलों पर माहू की संख्या तेजी से बढ़ती है।',
          preventiveAction: 'नीम तेल (3000 ppm) @ 3 मिली/लीटर या थायामेथोक्सम 25% WG @ 0.2 ग्राम/लीटर का सीमावर्ती कतारों पर सुबह छिड़काव करें।'
        };
      }
      if (lang === 'bn-IN') {
        return {
          pathogen: 'সরিষার জাবপোকা (Mustard Aphid)',
          triggerCondition: 'মেঘলা ও আর্দ্র আবহাওয়ায় সরিষার ডগা ও ফুলে জাবপোকার দ্রুত বংশবৃদ্ধি ঘটে।',
          preventiveAction: 'নিম তেল (৩০০০ ppm) ৩ মিলি/লিটার অথবা থায়ামেথোক্সাম ২৫% WG ০.২ গ্রাম/লিটার ভোরে স্প্রে করুন।'
        };
      }
      return {
        pathogen: 'Mustard Aphid (Lipaphis erysimi)',
        triggerCondition: 'Overcast, humid canopy conditions stimulate rapid aphid colony expansion on tender inflorescences.',
        preventiveAction: 'Spray Neem Seed Kernel Extract (NSKE 5%) or Thiamethoxam 25% WG @ 0.2 g/L on border rows during calm morning hours.'
      };

    case 'jute':
      if (lang === 'hi-IN') {
        return {
          pathogen: 'पटसन का तना सड़न (Stem Rot)',
          triggerCondition: 'खेत में पानी ठहरने और उच्च उमस से फफूंद का तने पर संक्रमण होता है।',
          preventiveAction: 'खेत से अतिरिक्त पानी निकालें। कार्बेन्डाजिम 50% WP @ 1 ग्राम/लीटर या ट्राइकोडर्मा विरिडी का प्रयोग करें।'
        };
      }
      if (lang === 'bn-IN') {
        return {
          pathogen: 'পাটের কাণ্ড পচা রোগ (Stem Rot)',
          triggerCondition: 'জমিতে অতিরিক্ত জল জমা ও স্যাঁতসেঁতে আবহাওয়ায় কাণ্ডের গোড়ায় ছত্রাক আক্রমণ করে।',
          preventiveAction: 'নিকাশি নালা দিয়ে জল সরিয়ে দিন। কার্বেনডাজিম ৫০% WP ১ গ্রাম/লিটার স্প্রে করুন অথবা ট্রাইকোডার্মা প্রয়োগ করুন।'
        };
      }
      return {
        pathogen: 'Jute Stem Rot (Macrophomina phaseolina)',
        triggerCondition: 'Standing field moisture and ambient humidity promote collar rot and semilooper attack.',
        preventiveAction: 'Keep inter-row drainage clear. Spray Carbendazim 50% WP @ 1 g/L or soil application of Trichoderma viride @ 4 g/kg seed.'
      };

    case 'tomato':
      if (lang === 'hi-IN') {
        return {
          pathogen: 'टमाटर का अगेती झुलसा एवं फल सड़न',
          triggerCondition: 'पत्तियों पर लगातार 8 घंटे से अधिक नमी रहने पर फफूंद के धब्बे बनते हैं।',
          preventiveAction: 'क्लोरोथैलोनिल 75% WP @ 2 ग्राम/लीटर या कॉपर ऑक्सीक्लोराइड @ 2.5 ग्राम/लीटर का छिड़काव करें। निचली रोगग्रस्त पत्तियां हटा दें।'
        };
      }
      if (lang === 'bn-IN') {
        return {
          pathogen: 'টমেটোর আর্লি ব্লাইট ও ফল পচা',
          triggerCondition: 'পাতায় দীর্ঘক্ষণ জল জমে থাকলে ফাঙ্গাল স্পট ও পাতা ঝলসে যাওয়ার ঝুঁকি বাড়ে।',
          preventiveAction: 'ক্লোরোথ্যালোনিল ৭৫% WP ২ গ্রাম/লিটার বা কপার অক্সিক্লোরাইড ২.৫ গ্রাম/লিটার স্প্রে করুন।'
        };
      }
      return {
        pathogen: 'Tomato Early Blight & Fruit Rot',
        triggerCondition: 'Prolonged leaf wetness duration (>8 hours) promotes Alternaria target-spot fungal lesions.',
        preventiveAction: 'Spray Chlorothalonil 75% WP @ 2 g/L or Copper Oxychloride 50% WP @ 2.5 g/L. Prune lower infected leaves.'
      };

    case 'brinjal':
      if (lang === 'hi-IN') {
        return {
          pathogen: 'बैंगन का फल एवं तना छेदक (Shoot & Fruit Borer)',
          triggerCondition: 'गर्म और उमस भरी शामों में कीट के पतंगे बढ़ते हैं और सूंडी तने में छेद करती है।',
          preventiveAction: 'मुरझाए हुए तनों को काटकर नष्ट करें। प्रति एकड़ 8-10 फेरोमोन ट्रैप लगाएं; इमामेक्टिन बेंजोएट 5% SG @ 0.4 ग्राम/लीटर का छिड़काव करें।'
        };
      }
      if (lang === 'bn-IN') {
        return {
          pathogen: 'বেগুনের ডগা ও ফল ছিদ্রকারী পোকা',
          triggerCondition: 'উষ্ণ ও আর্দ্র আবহাওয়ায় পোকার উপদ্রব বাড়ে এবং ডগায় সুড়ঙ্গ তৈরি করে।',
          preventiveAction: 'আক্রান্ত ডগা কেটে মাটির নিচে পুঁতে ফেলুন। বিঘাপ্রতি ৪টি ফেরোমোন ফাঁদ পাতুন এবং ইমামেকটিন বেনজোয়েট ৫% SG ০.৪ গ্রাম/লিটার স্প্রে করুন।'
        };
      }
      return {
        pathogen: 'Brinjal Shoot & Fruit Borer (Leucinodes orbonalis)',
        triggerCondition: 'Warm, humid evening conditions accelerate borer oviposition and larval tunneling into terminal shoots.',
        preventiveAction: 'Clip off and bury wilted shoots. Install 8–10 pheromone traps/acre. Spray Emamectin Benzoate 5% SG @ 0.4 g/L if infestation exceeds 5%.'
      };

    default:
      return {
        pathogen: pestName || 'General Foliar Pests',
        triggerCondition: 'Standard seasonal microclimate conditions.',
        preventiveAction: 'Conduct weekly field scouting; use yellow sticky traps and balanced fertilization.'
      };
  }
}

export const CropAdvisoryModal: React.FC<CropAdvisoryModalProps> = ({
  crop,
  onClose,
  language,
  currentWeather,
  theme = 'dark',
  selectedPanchayat
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [voiceLang, setVoiceLang] = useState<SupportedLanguage>(language);

  useEffect(() => {
    setVoiceLang(language);
  }, [language]);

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

  // Calculate scientific pest & disease risk according to ICAR / BCKV epidemiological model
  const pestInfo = calculateCropPestRisk(crop.key, temp, humidity, rainProb);
  const pestManagement = getCropPestManagement(crop.key, pestInfo.pestName, language);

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

  // Generate authentic conversational advisory text tailored to each Bhashini female voice
  const buildSpokenAdvisoryForLanguage = (targetLang: SupportedLanguage): string => {
    const cropName = getTranslation(targetLang, crop.key);
    const pMgt = getCropPestManagement(crop.key, pestInfo.pestName, targetLang);
    const locName = selectedPanchayat?.name || currentWeather?.locationName || 'West Bengal';

    if (targetLang === 'bn-IN') {
      let bodyText = '';
      let sprayText = '';
      if (rainProb >= 40) {
        bodyText = `বৃষ্টির সম্ভাবনা বেশি, ${rainProb} শতাংশ। কীটনাশক বা ছত্রাকনাশক স্প্রে এবং সারের উপরি প্রয়োগ আপাতত স্থগিত রাখুন। জমিতে জল নিষ্কাশন নিশ্চিত করুন।`;
        sprayText = `বৃষ্টির আশঙ্কায় স্প্রে করা অনুচিত।`;
      } else if (temp >= 32) {
        bodyText = `উচ্চ তাপমাত্রার সতর্কতা, ${temp} ডিগ্রি সেলসিয়াস। ফসলে আর্দ্রতার টান কমাতে ভোরে অথবা সন্ধ্যায় হালকা সেচ দিন।`;
        sprayText = isSprayFavourable
          ? `ভোরের স্প্রে করার জন্য অত্যন্ত অনুকূল সময়, বাতাসের গতিবেগ ${wind} কিলোমিটার প্রতি ঘণ্টা।`
          : `স্প্রে করা অনুচিত, কারণ বাতাসের গতিবেগ বেশি।`;
      } else {
        bodyText = `${cropName} ফসলের জন্য বর্তমান আবহাওয়া অনুকূল। জমিতে প্রয়োজনীয় আর্দ্রতা বজায় রাখুন।`;
        sprayText = `আজ সকালে স্প্রে করার জন্য শান্ত ও অনুকূল পরিবেশ রয়েছে।`;
      }
      return `${cropName} কৃষি পরামর্শ। ${locName} এলাকার আবহাওয়া পূর্বাভাস: তাপমাত্রা ${temp} ডিগ্রি সেলসিয়াস, বৃষ্টির সম্ভাবনা ${rainProb} শতাংশ, বাতাসের গতিবেগ ${wind} কিলোমিটার প্রতি ঘণ্টা। ${bodyText} ${sprayText} বালাই সতর্কতা: ${pMgt.pathogen}। সুরক্ষামূলক পরামর্শ: ${pMgt.preventiveAction}`;
    }

    if (targetLang === 'hi-IN') {
      let bodyText = '';
      let sprayText = '';
      if (rainProb >= 40) {
        bodyText = `वर्षा की संभावना अधिक है, ${rainProb} प्रतिशत। कीटनाशक छिड़काव और खाद का प्रयोग टालें। जल निकासी का ध्यान रखें।`;
        sprayText = `बारिश के कारण छिड़काव के लिए प्रतिकूल समय है।`;
      } else if (temp >= 32) {
        bodyText = `उच्च तापमान चेतावनी, ${temp} डिग्री सेल्सियस। फसलों को नमी के तनाव से बचाने के लिए सुबह या शाम को हल्की सिंचाई करें।`;
        sprayText = isSprayFavourable
          ? `सुबह के समय छिड़काव के लिए अनुकूल मौसम है, हवा की गति ${wind} किलोमीटर प्रति घंटा है।`
          : `हवा की गति अधिक होने के कारण छिड़काव टालें।`;
      } else {
        bodyText = `${cropName} फसल के लिए मौसम अनुकूल बना हुआ है। फसल की नियमित निगरानी रखें।`;
        sprayText = `कीटनाशक छिड़काव के लिए आज का मौसम अनुकूल है।`;
      }
      return `${cropName} कृषि सलाह। ${locName} क्षेत्र का मौसम पूर्वानुमान: तापमान ${temp} डिग्री सेल्सियस, वर्षा की संभावना ${rainProb} प्रतिशत, हवा की गति ${wind} किलोमीटर प्रति घंटा। ${bodyText} ${sprayText} कीट चेतावनी: ${pMgt.pathogen}। अनुशंसित उपाय: ${pMgt.preventiveAction}`;
    }

    if (targetLang === 'pa-IN') {
      let bodyText = rainProb >= 40
        ? `ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ ਜ਼ਿਆਦਾ ਹੈ (${rainProb} ਪ੍ਰਤੀਸ਼ਤ)। ਦਵਾਈ ਦਾ ਛਿੜਕਾਅ ਰੋਕੋ।`
        : `ਮੌਸਮ ਫ਼ਸਲ ਲਈ ਅਨੁਕੂਲ ਹੈ। ਨਿਯਮਤ ਨਿਗਰਾਨੀ ਰੱਖੋ।`;
      let sprayText = isSprayFavourable ? `ਛਿੜਕਾਅ ਲਈ ਸਵੇਰ ਦਾ ਸਮਾਂ ਵਧੀਆ ਹੈ।` : `ਤੇਜ਼ ਹਵਾ ਕਰਕੇ ਛਿੜਕਾਅ ਨਾ ਕਰੋ।`;
      return `${cropName} ਖੇਤੀਬਾੜੀ ਸਲਾਹ। ${locName} ਖੇਤਰ: ਤਾਪਮਾਨ ${temp} ਡਿਗਰੀ ਸੈਲਸੀਅਸ, ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ ${rainProb} ਪ੍ਰਤੀਸ਼ਤ, ਹਵਾ ਦੀ ਰਫ਼ਤਾਰ ${wind} ਕਿਲੋਮੀਟਰ। ${bodyText} ${sprayText} ਕੀਟ ਚਿਤਾਵਨੀ: ${pMgt.pathogen}।`;
    }

    if (targetLang === 'te-IN') {
      let bodyText = rainProb >= 40
        ? `వర్షం పడే అవకాశం ఎక్కువగా ఉంది (${rainProb} శాతం). మందుల పిచికారీని వాయిదా వేయండి.`
        : `వాతావరణం అనుకూలంగా ఉంది. పంటను గమనిస్తూ ఉండండి.`;
      let sprayText = isSprayFavourable ? `ఉదయం వేళ పిచికారీ చేయడానికి అనుకూలం.` : `గాలి వేగం ఎక్కువగా ఉన్నందున పిచికారీ చేయవద్దు.`;
      return `${cropName} వ్యవసాయ సలహా. ${locName} ప్రాంతం: ఉష్ణోగ్రత ${temp} డిగ్రీల సెల్సియస్, వర్షం సంభావ్యత ${rainProb} శాతం, గాలి వేగం ${wind} కిలోమీటర్లు. ${bodyText} ${sprayText} తెగుళ్ల హెచ్చరిక: ${pMgt.pathogen}.`;
    }

    if (targetLang === 'as-IN') {
      let bodyText = rainProb >= 40
        ? `বৰষুণৰ সম্ভাৱনা বেছি (${rainProb} শতাংশ)। স্প্ৰে কৰা বন্ধ ৰাখক।`
        : `বতৰ খেতিৰ বাবে অনুকূল। নিয়মীয়া যত্ন লওক।`;
      let sprayText = isSprayFavourable ? `পুৱাৰ ভাগত স্প্ৰে কৰিবলৈ অনুকূল।` : `বতাহ বেছি হোৱাৰ বাবে স্প্ৰে কৰা অনুচিত।`;
      return `${cropName} কৃষি পৰামৰ্শ। ${locName} অঞ্চল: উষ্ণতা ${temp} ডিগ্ৰী চেলচিয়াছ, বৰষুণৰ সম্ভাৱনা ${rainProb} শতাংশ, বতাহৰ গতি ${wind} কিলোমিটাৰ। ${bodyText} ${sprayText} সতৰ্কতা: ${pMgt.pathogen}।`;
    }

    if (targetLang === 'or-IN') {
      let bodyText = rainProb >= 40
        ? `ବର୍ଷା ସମ୍ଭାବନା ଅଧିକ ରହିଛି (${rainProb} ପ୍ରତିଶତ)। କୀଟନାଶକ ପ୍ରୟୋଗ ସ୍ଥଗିତ ରଖନ୍ତୁ।`
        : `ପାଣିପାଗ ଅନୁକୂଳ ରହିଛି। ନିୟମିତ ତଦାରଖ କରନ୍ତୁ।`;
      let sprayText = isSprayFavourable ? `ସକାଳ ସମୟରେ ସ୍ପ୍ରେ କରିବା ଅନୁକୂଳ।` : `ପବନର ବେଗ ଅଧିକ ଥିବାରୁ ସ୍ପ୍ରେ କରନ୍ତୁ ନାହିଁ।`;
      return `${cropName} କୃଷି ପରାମର୍ଶ। ${locName} ଅଞ୍ଚଳ: ତାପମାତ୍ରା ${temp} ଡିଗ୍ରୀ ସେଲସିୟସ, ବର୍ଷା ସମ୍ଭାବନା ${rainProb} ପ୍ରତିଶତ, ପବନର ବେଗ ${wind} କିଲୋମିଟର। ${bodyText} ${sprayText} କୀଟ ସତର୍କତା: ${pMgt.pathogen}।`;
    }

    // Default English
    let bodyText = rainProb >= 40
      ? `Rain probability is high (${rainProb} percent). Postpone pesticide or fungicide application and top-dressing fertilizers. Ensure proper field drainage to prevent root rot.`
      : temp >= 32
      ? `High temperature alert (${temp} degrees Celsius). Provide light, frequent micro-irrigation during early morning or late evening to mitigate moisture stress.`
      : `Microclimate conditions are optimal for ${crop.nameEn} during ${crop.growthStage}. Maintain standard soil moisture and monitor for localized pest emergence.`;
    let sprayText = isSprayFavourable
      ? `Favourable conditions for early morning spraying (07:00 AM to 10:00 AM). Wind speed ${wind} kilometers per hour is safe.`
      : `Unfavourable for spraying. Wind speed ${wind} kilometers per hour exceeds the safe fifteen kilometer per hour threshold.`;
    return `${crop.nameEn} Precision Agromet Advisory for ${locName}. Current forecast: temperature ${temp} degrees Celsius, rain probability ${rainProb} percent, wind speed ${wind} kilometers per hour. ${bodyText} ${sprayText} Pest Alert: ${pMgt.pathogen}. Recommended action: ${pMgt.preventiveAction}`;
  };

  const handlePlayVoice = () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      const textToSpeak = buildSpokenAdvisoryForLanguage(voiceLang);
      speakText(textToSpeak, voiceLang, {
        onStart: () => setIsPlayingAudio(true),
        onEnd: () => setIsPlayingAudio(false),
        onError: () => setIsPlayingAudio(false)
      });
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
        theme === 'light' ? 'bg-slate-500/20' : 'bg-slate-950/80'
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
                <span>ICAR-CRIJAF & IMD GKMS Advisory Protocol</span>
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

          {/* Weather-Driven Pathogen & Pest Early Warning (ICAR / BCKV Protocol) */}
          <div className={`p-3.5 rounded-xl border space-y-2 ${
            pestInfo.level === 'HIGH'
              ? (theme === 'light' ? 'bg-rose-50/80 border-rose-200' : 'bg-rose-950/30 border-rose-900/60')
              : pestInfo.level === 'MODERATE'
              ? (theme === 'light' ? 'bg-amber-50/80 border-amber-200' : 'bg-amber-950/30 border-amber-900/60')
              : (theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/40 border-slate-800')
          }`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                theme === 'light' ? 'text-slate-900' : 'text-slate-200'
              }`}>
                <Bug className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {getTranslation(language, 'pest_disease_risk', 'Pest & Disease Risk')}
              </span>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                pestInfo.level === 'HIGH'
                  ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800'
                  : pestInfo.level === 'MODERATE'
                  ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
                  : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
              }`}>
                {pestInfo.level === 'HIGH' ? getTranslation(language, 'pest_risk_high') : pestInfo.level === 'MODERATE' ? getTranslation(language, 'pest_risk_mod') : getTranslation(language, 'pest_risk_low')}
              </span>
            </div>

            <div>
              <div className={`text-xs font-bold ${
                theme === 'light' ? 'text-slate-900' : 'text-white'
              }`}>
                {pestManagement.pathogen}
              </div>
              <div className={`text-[11px] leading-relaxed mt-1 ${
                theme === 'light' ? 'text-slate-600' : 'text-slate-400'
              }`}>
                <span className="font-semibold">{getTranslation(language, 'trigger', 'Trigger')}: </span>
                {pestManagement.triggerCondition}
              </div>
              <div className={`text-[11px] leading-relaxed mt-1 font-medium ${
                theme === 'light' ? 'text-slate-800' : 'text-slate-200'
              }`}>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">{getTranslation(language, 'prevention', 'Action')}: </span>
                {pestManagement.preventiveAction}
              </div>
            </div>
          </div>

          {/* Local Panchayat Agronomic Context Note */}
          {selectedPanchayat && (
            <div className={`p-2.5 rounded-lg border text-[11px] flex items-center justify-between flex-wrap gap-2 ${
              theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {selectedPanchayat.name || selectedPanchayat.panchayat_name} GP:
                </span>
                <span>{selectedPanchayat.soil_type || 'Alluvial Loam'}</span>
              </div>
              <div className="font-mono text-[10px]">
                {selectedPanchayat.elevation_m ? `${selectedPanchayat.elevation_m}m MSL` : ''}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer with Bhashini Advisory Voice Controls & Close Button */}
        <div className={`p-4 border-t flex flex-col gap-3.5 ${
          theme === 'light'
            ? 'bg-gradient-to-r from-slate-100 via-white to-slate-100 border-slate-200'
            : 'bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-slate-800'
        }`}>
          {/* Top Bhashini Gov Certification & Language Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2 border-b border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-orange-500/10 text-orange-700 dark:text-orange-400 border border-orange-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
                Digital India Bhashini
              </span>
              <a
                href="https://bhashini.gov.in"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                title="MeitY National Language Translation Mission"
              >
                bhashini.gov.in
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className={`text-[11px] hidden sm:inline ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                • 100% Female Humanized Agromet Voices
              </span>
            </div>

            {/* Language voice selection pill tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
              <span className={`text-[11px] font-semibold flex items-center gap-1 ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                <Languages className="w-3.5 h-3.5 text-emerald-500" />
                Voice:
              </span>
              {LANGUAGES.map(langItem => {
                const profile = BHASHINI_VOICE_PROFILES[langItem.code];
                const isSelected = voiceLang === langItem.code;
                return (
                  <button
                    key={langItem.code}
                    onClick={() => {
                      if (isPlayingAudio) stopSpeaking();
                      setVoiceLang(langItem.code);
                    }}
                    title={`${langItem.name} - ${profile?.voiceName || 'Female Voice'} (${profile?.roleTitle || ''})`}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer border ${
                      isSelected
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm font-semibold'
                        : theme === 'light'
                        ? 'bg-white hover:bg-slate-200 border-slate-300 text-slate-700'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
                    }`}
                  >
                    <span>{langItem.nativeName}</span>
                    <span className="text-[9px] opacity-80">
                      ({profile?.voiceName.split(' ')[0] || 'Female'})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Voice Persona Banner & Playback Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={handlePlayVoice}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2.5 transition-all cursor-pointer shadow-md ${
                  isPlayingAudio
                    ? 'bg-amber-600 hover:bg-amber-500 text-white ring-2 ring-amber-400/50'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white ring-2 ring-emerald-500/20 hover:scale-[1.02]'
                }`}
              >
                {isPlayingAudio ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>{getTranslation(voiceLang, 'stop_audio', 'Stop Voice')}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>
                      {getTranslation(voiceLang, 'listen_advisory', 'Listen Advisory (Voice)')}
                    </span>
                  </>
                )}
              </button>

              {/* Active Voice Persona & Equalizer Waveform indicator */}
              <div className="flex items-center gap-2">
                {isPlayingAudio ? (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                    {/* Animated sound wave bars */}
                    <div className="flex items-end gap-0.5 h-4">
                      <span className="w-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:0ms] h-3" />
                      <span className="w-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:150ms] h-4" />
                      <span className="w-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:300ms] h-2" />
                      <span className="w-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:450ms] h-3.5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        Speaking: {BHASHINI_VOICE_PROFILES[voiceLang]?.voiceName || 'Female Voice'} (Female)
                      </span>
                      <span className="text-[9px] text-slate-500 dark:text-slate-400 font-mono">
                        {BHASHINI_VOICE_PROFILES[voiceLang]?.roleTitle || 'Agromet Advisory Specialist'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className={`text-[11px] flex items-center gap-1.5 ${
                    theme === 'light' ? 'text-slate-600' : 'text-slate-400'
                  }`}>
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>
                      Active Voice: <strong className="text-slate-800 dark:text-slate-200">{BHASHINI_VOICE_PROFILES[voiceLang]?.voiceName || 'Female Voice'}</strong> (Female • {BHASHINI_VOICE_PROFILES[voiceLang]?.languageName})
                    </span>
                  </div>
                )}
              </div>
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
    </div>
  );
};
