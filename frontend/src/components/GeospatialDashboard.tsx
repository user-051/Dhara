import React, { useState, useEffect, useMemo } from 'react';
import {
  Thermometer, Droplet, Wind, Sprout,
  Sun, CloudRain, CloudSun, CheckCircle2, ShieldAlert, Calendar, AlertTriangle, Flame,
  MapPin, Navigation, Compass, ChevronDown, Loader2, X, Radio
} from 'lucide-react';
import { PanchayatItem } from '../types';
import {
  SupportedLanguage,
  getTranslation,
  formatDayName,
  formatDateShort,
  translateWeatherCondition,
  formatDropdownOption,
  localizeSoilType,
  localizeDominantCrops,
  getLocalizedPlaceName,
  stopSpeaking
} from '../utils/i18n';
import { LiveWeatherResponse, DailyForecastItem, getUserCoordinates } from '../api/openMeteo';
import { fetchAllPanchayatsList } from '../api/client';
import { CropSidebar, RegionalCropItem } from './CropSidebar';
import { CropAdvisoryModal } from './CropAdvisoryModal';
import { AgroOperationalMatrix } from './AgroOperationalMatrix';
import { AdvisoryDeliveryModal } from './AdvisoryDeliveryModal';

interface GeospatialDashboardProps {
  selectedPanchayat: PanchayatItem | null;
  onSelectPanchayat: (p: PanchayatItem) => void;
  language: SupportedLanguage;
  theme: 'light' | 'dark';
  liveWeather: LiveWeatherResponse | null;
  isLoadingWeather?: boolean;
}

export const GeospatialDashboard: React.FC<GeospatialDashboardProps> = ({
  selectedPanchayat,
  onSelectPanchayat,
  language,
  theme,
  liveWeather,
  isLoadingWeather = false
}) => {
  // Crop Advisory Modal State
  const [selectedCrop, setSelectedCrop] = useState<RegionalCropItem | null>(null);

  // Selected Day Index for the 7-day selector [0 = Today]
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);

  // Cascading Location Selector States
  const [allPanchayats, setAllPanchayats] = useState<PanchayatItem[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [selectedBlock, setSelectedBlock] = useState<string>('');
  const [selectedPanchayatCode, setSelectedPanchayatCode] = useState<string>('');
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isAlertDismissed, setIsAlertDismissed] = useState<boolean>(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState<boolean>(false);

  const curr = liveWeather?.current;
  const forecast7Day: DailyForecastItem[] = liveWeather?.forecast7Day || [];
  const activeDay = forecast7Day[selectedDayIdx] || forecast7Day[0];

  // Severe weather threshold evaluation
  const isExtremeRain = (curr?.rainProbability ?? 0) >= 75 || (forecast7Day[0]?.precipitationSum ?? 0) >= 5;
  const isExtremeWind = (curr?.windSpeed ?? 0) >= 20;
  const isExtremeHeat = (curr?.temperature ?? 0) >= 38;
  const isThunderstorm = (curr?.weatherCode ?? 0) >= 95;
  const hasExtremeWeather = isExtremeRain || isExtremeWind || isExtremeHeat || isThunderstorm;

  // Load all 1,650 West Bengal Gram Panchayats on mount
  useEffect(() => {
    fetchAllPanchayatsList().then(list => {
      setAllPanchayats(list);
    }).catch(err => console.error('Failed to load panchayats for cascading dropdown:', err));
  }, []);

  // Synchronize dropdown state with currently selected panchayat & reset alert dismissal
  useEffect(() => {
    if (selectedPanchayat) {
      if (selectedPanchayat.district_name) setSelectedDistrict(selectedPanchayat.district_name);
      if (selectedPanchayat.block_name) setSelectedBlock(selectedPanchayat.block_name);
      if (selectedPanchayat.lgd_code) setSelectedPanchayatCode(selectedPanchayat.lgd_code);
      setIsAlertDismissed(false);
    }
  }, [selectedPanchayat]);

  // Extract unique sorted list of districts
  const districtsList = useMemo(() => {
    const dSet = new Set<string>();
    allPanchayats.forEach(p => {
      if (p.district_name) dSet.add(p.district_name);
    });
    return Array.from(dSet).sort();
  }, [allPanchayats]);

  // Filter blocks based on selectedDistrict
  const filteredBlocks = useMemo(() => {
    if (!selectedDistrict) return [];
    const bSet = new Set<string>();
    allPanchayats.forEach(p => {
      if (p.district_name === selectedDistrict && p.block_name) {
        bSet.add(p.block_name);
      }
    });
    return Array.from(bSet).sort();
  }, [allPanchayats, selectedDistrict]);

  // Filter panchayats based on selectedBlock
  const filteredPanchayats = useMemo(() => {
    if (!selectedBlock) return [];
    return allPanchayats
      .filter(p => p.block_name === selectedBlock)
      .sort((a, b) => (a.name || a.panchayat_name || '').localeCompare(b.name || b.panchayat_name || ''));
  }, [allPanchayats, selectedBlock]);

  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    setSelectedBlock('');
    setSelectedPanchayatCode('');
  };

  const handleBlockChange = (block: string) => {
    setSelectedBlock(block);
    setSelectedPanchayatCode('');
  };

  const handlePanchayatChange = (code: string) => {
    setSelectedPanchayatCode(code);
    const found = allPanchayats.find(p => p.lgd_code === code);
    if (found) {
      onSelectPanchayat(found);
    }
  };

  const handleGpsLocate = async () => {
    setIsLocating(true);
    try {
      const { lat, lon, locationName, detectedPanchayat } = await getUserCoordinates();
      if (detectedPanchayat) {
        onSelectPanchayat(detectedPanchayat);
      } else if (allPanchayats.length > 0) {
        const R = 6371;
        let closest = allPanchayats[0];
        let minD = Infinity;
        for (const p of allPanchayats) {
          if (p.latitude && p.longitude) {
            const dLat = (p.latitude - lat) * Math.PI / 180;
            const dLon = (p.longitude - lon) * Math.PI / 180;
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat * Math.PI / 180) * Math.cos(p.latitude * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const d = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            if (d < minD) { minD = d; closest = p; }
          }
        }
        if (closest) {
          onSelectPanchayat(closest);
        }
      }
    } catch (e) {
      console.warn('GPS location detection failed:', e);
    } finally {
      setIsLocating(false);
    }
  };

  // Helper to render appropriate weather condition icon
  const getWeatherIcon = (code: number, rainProb: number) => {
    if (code >= 95 || rainProb >= 60) return <CloudRain className="w-4 h-4 text-sky-400 shrink-0" />;
    if (code >= 51) return <CloudRain className="w-4 h-4 text-sky-400 shrink-0" />;
    if (code >= 1 && code <= 3) return <CloudSun className="w-4 h-4 text-amber-400 shrink-0" />;
    return <Sun className="w-4 h-4 text-amber-400 shrink-0" />;
  };

  // Dynamic 3-bullet advice addressing the farmer directly in 2nd person in the selected language
  const getDaySummaryDetails = (item?: DailyForecastItem, lang: SupportedLanguage = 'en-IN') => {
    const rainProb = item?.rainProb ?? 15;
    const precipMm = item?.precipitationSum ?? 0;
    const tMax = item?.tempMax ?? 31;
    const isRainy = rainProb >= 40 || precipMm >= 1.5;

    if (lang === 'hi-IN') {
      const favourablePoints = isRainy ? [
        'आज वर्षा से मिट्टी में नमी का प्राकृतिक पुनर्भरण हो रहा है जो मूंगफली और कंद फसलों के लिए उत्तम है।',
        'प्राकृतिक वर्षा के कारण आज सिंचाई के लिए पंपिंग और डीजल के खर्च में आपकी सीधी बचत होगी।',
        'शाम का ठंडा तापमान आपकी फसलों को गर्मी के तनाव से राहत प्रदान करेगा।'
      ] : [
        'आज सुबह कीटनाशक एवं फफूंदनाशक का सुरक्षित छिड़काव समय उपलब्ध है (सुबह 07:00 से 10:00 बजे तक)।',
        'धूप के खुले घंटे अनाज सुखाने, गहाई और बीज भंडारण के लिए सर्वोत्तम स्थिति प्रदान करते हैं।',
        'कम आर्द्रता के कारण आपके खेतों में फफूंद एवं पाउडरी मिल्ड्यू रोग का जोखिम काफी कम रहेगा।'
      ];

      const harvestingPoints = isRainy ? [
        'तेज बारिश शुरू होने से पहले अपनी पकी धान (चावल) और मक्के की फसल की कटाई तेजी से पूरी करें।',
        'भारी बारिश के दौरान टमाटर और कोमल सब्जियों की तुड़ाई रोकें ताकि फसलों को नुकसान न पहुंचे।',
        'खेत से काटी गई मूंगफली और गेहूं की बोरियों को तुरंत सुरक्षित व सूखे गोदाम में ले जाएं।'
      ] : [
        'धान, मक्का और मौसमी सब्जियों की कटाई के लिए आज का दिन अत्यंत अनुकूल है।',
        'मूंगफली की फली तुड़ाई और गेहूं की गहाई के लिए खेत का सूखा वातावरण उपयुक्त है।',
        'सामान्य फसल प्रबंधन और खेत की देखभाल का नियमित कार्य आज जारी रख सकते हैं।'
      ];

      const riskPoints = isRainy ? [
        `उच्च वर्षा जोखिम (${rainProb}%, ${precipMm} मिमी): खाद या यूरिया का छिड़काव आज टालें ताकि दवा पानी में बह न जाए।`,
        'खेत की जल निकासी नालियों को तुरंत साफ रखें ताकि खड़े पानी से फसलों की जड़ें न सड़ें।',
        'अधिक नमी के कारण फसल पर तना छेदक कीट और माहू (Aphids) के प्रकोप की जांच करें।'
      ] : tMax >= 33 ? [
        `गर्मी की चेतावनी (${tMax}°C): सूक्ष्म सिंचाई (ड्रिप) सुबह जल्दी या शाम के समय ही करें।`,
        'सब्जियों की जड़ों के चारों ओर नमी बनाए रखने के लिए गीली घास (मल्चिंग) का उपयोग करें।',
        'दोपहर 12 से 3 बजे की तेज धूप में अपने मवेशियों को छायादार स्थान और पर्याप्त पीने का पानी दें।'
      ] : [
        'सामान्य मौसम: सप्ताह भर खेत में मिट्टी की नमी की नियमित जांच करते रहें।',
        'कीटों के शुरुआती लक्षणों को पहचानने के लिए खेतों का नियमित निरीक्षण करें।',
        'अपनी नियमित कृषि योजना के अनुसार खाद और पोषक तत्वों का संतुलित प्रयोग जारी रखें।'
      ];

      return { favourablePoints, harvestingPoints, riskPoints };
    }

    if (lang === 'bn-IN') {
      const favourablePoints = isRainy ? [
        'প্রাকৃতিক বৃষ্টির ফলে আপনার জমিতে মাটির আর্দ্রতা বৃদ্ধি পাচ্ছে, যা মূল জাতীয় ফসল ও চীনাবাদামের জন্য অনুকূল।',
        'আজ প্রাকৃতিক সেচের ফলে আপনার ডিজেল ও পাম্পিং খরচ অনেকটাই সাশ্রয় হবে।',
        'সন্ধ্যার মনোরম আবহাওয়া আপনার ফসলের জন্য তাপজনিত চাপ কমিয়ে স্বস্তি দেবে।'
      ] : [
        'আজ সকালে কীটনাশক এবং ছত্রাকনাশক স্প্রে করার নিরাপদ সময় (সকাল ০৭:০০ থেকে ১০:০০ পর্যন্ত)।',
        'উজ্জ্বল রৌদ্রোজ্জ্বল আবহাওয়া ধান ও খাদ্যশস্য শুকানো এবং মাড়াইয়ের জন্য অত্যন্ত উপযোগী।',
        'কম আর্দ্রতার কারণে আপনার ফসলে ছত্রাকজনিত রোগের ঝুঁকি অনেক কম থাকবে।'
      ];

      const harvestingPoints = isRainy ? [
        'ভারী বৃষ্টি শুরু হওয়ার আগেই পাকা আমন/বোরো ধান এবং ভুট্টা দ্রুত কেটে ফেলুন।',
        'ভারী বৃষ্টির সময় টমেটো ও শাকসবজি তোলা স্থগিত রাখুন যাতে পণ্যের ক্ষতি না হয়।',
        'তোলা চীনাবাদাম ও গমের দানা অবিলম্বে শুকনো ছাউনি বা গুদামে স্থানান্তর করুন।'
      ] : [
        'ধান, ভুট্টা এবং শাকসবজি সংগ্রহের জন্য আজকের দিনটি দারুণ অনুকূল।',
        'চীনাবাদাম তোলা এবং খাদ্যশস্যের মাঠপর্যায়ে প্রক্রিয়াকরণের জন্য নিরাপদ পরিবেশ।',
        'আপনার দৈনন্দিন শস্য ব্যবস্থাপনা ও মাঠের যত্ন স্বাভাবিক গতিতে চালিয়ে যেতে পারেন।'
      ];

      const riskPoints = isRainy ? [
        `বৃষ্টির সতর্কতা (${rainProb}%, ${precipMm} মিমি): রাসায়নিক সার প্রয়োগ আজ বন্ধ রাখুন যাতে তা ধুয়ে না যায়।`,
        'জমিতে জল জমে শিকড় পচা রোধ করতে নিকাশী নালাগুলো অবিলম্বে পরিষ্কার করুন।',
        'আর্দ্রতার কারণে ফসলে মাজরা পোকা ও জাব পোকার আক্রমণ নিয়মিত পর্যবেক্ষণ করুন।'
      ] : tMax >= 33 ? [
        `উচ্চ তাপমাত্রার সতর্কতা (${tMax}°C): ভোরবেলা বা বিকেলে ফসলে হালকা সেচ দিন।`,
        'মাটির আর্দ্রতা ধরে রাখতে ফসলের গোড়ায় জৈব মালচিং ব্যবহার করুন।',
        'দুপুরের কড়া রোদে (১২টা-৩টে) গবাদি পশুর জন্য পর্যাপ্ত ছায়া ও পানীয় জলের ব্যবস্থা করুন।'
      ] : [
        'স্বাভাবিক কৃষি ঝুঁকি: পুরো সপ্তাহ ধরে জমিতে আর্দ্রতার স্তর পর্যবেক্ষণ করুন।',
        'পোকার প্রাথমিক লক্ষণ শনাক্ত করতে মাঠ পরিদর্শন অব্যাহত রাখুন।',
        'নির্ধারিত সময়সূচী অনুযায়ী সুষম সার ও পুষ্টি উপাদান প্রয়োগ করুন।'
      ];

      return { favourablePoints, harvestingPoints, riskPoints };
    }

    // Default English
    const favourablePoints = isRainy ? [
      'Your soil moisture replenishment is optimal for root crops and groundnut pegging today.',
      'You can save on diesel and electricity pumping costs as natural rainfall covers field irrigation.',
      'Cooler evening temperatures give your crops well-needed relief from heat stress.'
    ] : [
      'You have a safe morning spray window for pesticides and fungicides (07:00 AM - 10:00 AM).',
      'Clear sunshine hours today give you optimal conditions for solar crop drying and grain threshing.',
      'Low humidity levels reduce immediate fungal and mildew disease pressure across your fields.'
    ];

    const harvestingPoints = isRainy ? [
      'You should accelerate harvesting your mature Paddy (Rice) and Maize before heavy rainfall begins.',
      'Postpone picking your Tomatoes and tender vegetables during heavy shower spells to avoid crop damage.',
      'Move your harvested Groundnut and Wheat grains into covered dry shelters immediately.'
    ] : [
      'You have optimal field conditions today for harvesting your Paddy, Maize, and mature Vegetables.',
      'Today is a safe day for pod picking of your Groundnuts and field drying of your Wheat.',
      'You can maintain your normal crop harvesting and field maintenance schedule throughout the day.'
    ];

    const riskPoints = isRainy ? [
      `High Rain Risk (${rainProb}%, ${precipMm} mm): Delay your fertilizer top-dressing today to prevent chemical wash-off.`,
      'Clear your field drainage channels now to prevent waterlogging and root rot in standing crops.',
      'Scout your crop canopy regularly for aphid and stem borer buildup caused by elevated moisture.'
    ] : tMax >= 33 ? [
      `Heat Alert (${tMax}°C): Schedule your micro-irrigation during early morning or late evening hours.`,
      'Apply organic mulching around your vegetable crop roots to conserve vital soil moisture.',
      'Ensure adequate drinking water and shade for your farm livestock during peak heat hours (12 PM - 3 PM).'
    ] : [
      'Standard microclimate risk: Monitor your soil moisture levels regularly throughout the week.',
      'Conduct routine field scouting across your plots for early signs of pest emergence.',
      'Maintain your standard crop management and scheduled fertilizer application schedule.'
    ];

    return { favourablePoints, harvestingPoints, riskPoints };
  };

  // Dynamic scientific soil drainage tip based on Panchayat soil type and current rain probability
  const getSoilDrainageTip = (soilType?: string, rainProb: number = 0, lang: SupportedLanguage = 'en-IN') => {
    const s = (soilType || '').toLowerCase();
    const isWet = rainProb >= 50;

    if (s.includes('silt') || s.includes('entisol') || s.includes('alluvium') || s.includes('alluvial')) {
      if (isWet) {
        if (lang === 'hi-IN') return 'गांगेय जलोढ़ गाद दोमट (Entisol): उच्च नमी प्रतिधारण। वर्तमान वर्षा के कारण जलभराव का जोखिम है; जड़ों को सड़न से बचाने के लिए जल निकासी नाली खुली रखें।';
        if (lang === 'bn-IN') return 'গাঙ্গেয় পলি দোআঁশ (Entisol): উচ্চ জলধারণ ক্ষমতা। বর্তমান বৃষ্টির কারণে জমিতে জল জমার ঝুঁকি রয়েছে; শিকড় পচা রোধে নিকাশি নালা পরিষ্কার রাখুন।';
        return 'Deep Silt Loam (Entisol): High moisture retention capacity. Due to elevated rain probability, maintain open field drainage furrows to prevent root asphyxiation in rabi & vegetable crops.';
      }
      if (lang === 'hi-IN') return 'गांगेय जलोढ़ गाद दोमट: इष्टतम जल धारण और पोषक तत्व उपलब्धता। सामान्य सिंचाई और नमी संरक्षण बनाए रखें।';
      if (lang === 'bn-IN') return 'গাঙ্গেয় পলি দোআঁশ: সর্বোত্তম আর্দ্রতা ও পুষ্টি ধারণক্ষমতা। পরিমিত সেচ ও মাটির আর্দ্রতা বজায় রাখুন।';
      return 'Deep Silt Loam (Entisol): Optimal moisture retention and nutrient holding capacity. Standard irrigation schedule adequate.';
    }

    if (s.includes('laterit') || s.includes('red') || s.includes('rarh')) {
      if (isWet) {
        if (lang === 'hi-IN') return 'लाल लेटराइट दोमट (राढ़): तीव्र जल रिसाव और सतही अपवाह। वर्षा रुकने के बाद ऊपरी परत सख्त हो सकती है; मल्चिंग सहायक होगी।';
        if (lang === 'bn-IN') return 'লাল ল্যাটেরাইট দোআঁশ (রাঢ়): দ্রুত জল নিষ্কাশন ও উপরিপৃষ্ঠের ধৌতকরণ। বৃষ্টি থামার পর শক্ত স্তর রোধে মালচিং বজায় রাখুন।';
        return 'Red Lateritic Loam (Rarh): Rapid percolation and surface runoff. Soil dries rapidly post-rain; apply light surface mulching to prevent crusting.';
      }
      if (lang === 'hi-IN') return 'लाल लेटराइट दोमट: कम नमी धारण क्षमता। मिट्टी जल्दी सूखती है; बार-बार हल्की सिंचाई की आवश्यकता होती है।';
      if (lang === 'bn-IN') return 'লাল ল্যাটেরাইট দোআঁশ: কম আর্দ্রতা ধারণ ক্ষমতা। দ্রুত শুকিয়ে যায়; ঘন ঘন হালকা সেচ প্রয়োজন।';
      return 'Red Lateritic Loam (Rarh): Lower moisture holding capacity. Prone to rapid dry-out; periodic light micro-irrigation recommended.';
    }

    if (s.includes('saline') || s.includes('coastal') || s.includes('sundarban')) {
      if (isWet) {
        if (lang === 'hi-IN') return 'तटीय लवणीय जलोढ़ (सुंदरबन): अत्यधिक बारिश से सतही लवणता कम होती है, लेकिन खेत में खारे पानी के प्रवेश को रोकने के लिए मेड़ मजबूत रखें।';
        if (lang === 'bn-IN') return 'উপকূলীয় লবণাক্ত পলি (সুন্দরবন): বৃষ্টিতে উপরিপৃষ্ঠের লবণাক্ততা কমে, তবে নদীর লোনা জলের অনুপ্রবেশ ঠেকাতে আইল বা বাঁধ সুরক্ষিত রাখুন।';
        return 'Coastal Saline Alluvium: Heavy freshwater rain leaches surface salts. Ensure embankment integrity to prevent brackish tidal backflow into crop fields.';
      }
      if (lang === 'hi-IN') return 'तटीय लवणीय जलोढ़: केशिका क्रिया से लवण सतह पर आ सकते हैं। जड़ क्षेत्र में जैविक खाद और गीली घास की मल्चिंग उपयोगी है।';
      if (lang === 'bn-IN') return 'উপকূলীয় লবণাক্ত পলি: কৈশিক প্রক্রিয়ায় লবণ উপরিভাগে জমা হতে পারে। জৈব সার প্রয়োগ ও মালচিং করুন।';
      return 'Coastal Saline Alluvium: Monitor electrical conductivity (EC). Use green manure (Dhaincha) and mulching to mitigate capillary salt crusting.';
    }

    if (s.includes('terai') || s.includes('sandy')) {
      if (isWet) {
        if (lang === 'hi-IN') return 'तराई बलुई दोमट: अत्यधिक पारगम्यता। तेज बारिश में यूरिया/नाइट्रोजन का लीचिंग लॉस अधिक होता है; खाद छिड़काव अभी न करें।';
        if (lang === 'bn-IN') return 'তরাই বেলে দোআঁশ: উচ্চ শোষণ ক্ষমতা। ভারী বৃষ্টিতে নাইট্রোজেন সারের অপচয় বা লিচিং ঘটে; বৃষ্টি চলাকালীন সার প্রয়োগ করবেন না।';
        return 'Terai Sandy Loam: High percolation rate. Heavy precipitation causes rapid nitrogen leaching; defer urea application until rain subsides.';
      }
      if (lang === 'hi-IN') return 'तराई बलुई दोमट: तेजी से जल निकास। नमी बनाए रखने के लिए बार-बार सिंचाई और जैविक खाद की आवश्यकता।';
      if (lang === 'bn-IN') return 'তরাই বেলে দোআঁশ: দ্রুত জল নিকাশ। আর্দ্রতা ধরে রাখতে ঘন ঘন সেচ ও জৈব সার প্রয়োগ জরুরি।';
      return 'Terai Sandy Loam: High percolation and aeration. Requires frequent light irrigation and organic mulching to maintain moisture.';
    }

    // Default Fallback
    if (lang === 'hi-IN') return 'स्थानीय मृदा प्रोफ़ाइल: संतुलित जल धारण और जल निकासी। मौसम के अनुसार नियमित कृषि क्रियाएं जारी रखें।';
    if (lang === 'bn-IN') return 'স্থানীয় মাটির বিবরণ: সুষম জল ধারণ ও নিষ্কাশন ক্ষমতা। আবহাওয়া অনুযায়ী স্বাভাবিক পরিচর্যা চালিয়ে যান।';
    return 'Regional Soil Profile: Balanced drainage and nutrient retention. Maintain routine field moisture management according to crop stage.';
  };

  const activeSummary = getDaySummaryDetails(activeDay, language);

  return (
    <div className={`w-full flex flex-col gap-4 font-sans ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>
      
      {/* ================= TOP LOCATION SELECTOR RIBBON ================= */}
      <div className={`w-full rounded-2xl p-4 border shadow-xl backdrop-blur-xl transition-all ${
        theme === 'light'
          ? 'bg-white/95 border-slate-200 shadow-slate-200/50'
          : 'bg-slate-900/95 border-slate-800 shadow-black/50'
      }`}>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          
          {/* Current Location Badge */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {getTranslation(language, 'select_location')}
              </div>
              <div className={`text-base font-extrabold line-clamp-1 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                {selectedPanchayat
                  ? `${getLocalizedPlaceName(selectedPanchayat.name || selectedPanchayat.panchayat_name, language)} ${language === 'hi-IN' ? 'ग्राम पंचायत' : language === 'bn-IN' ? 'গ্রাম পঞ্চায়েত' : 'GP'}`
                  : (curr?.locationName ? formatDropdownOption(curr.locationName, language) : getTranslation(language, 'select_panchayat'))}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {selectedPanchayat?.block_name
                  ? (language === 'hi-IN'
                      ? `प्रखंड: ${getLocalizedPlaceName(selectedPanchayat.block_name, language)} • जिला: ${getLocalizedPlaceName(selectedPanchayat.district_name, language)}`
                      : language === 'bn-IN'
                      ? `ব্লক: ${getLocalizedPlaceName(selectedPanchayat.block_name, language)} • জেলা: ${getLocalizedPlaceName(selectedPanchayat.district_name, language)}`
                      : `Block: ${selectedPanchayat.block_name} • District: ${selectedPanchayat.district_name}`)
                  : (language === 'hi-IN' ? 'नीचे अपने प्रशासनिक क्षेत्र का चयन करें' : language === 'bn-IN' ? 'নিচে আপনার প্রশাসনিক এলাকা নির্বাচন করুন' : 'Select your administrative jurisdiction below')}
              </div>
            </div>
          </div>

          {/* Cascading Dropdowns: [District] -> [Block] -> [Gram Panchayat] + Action Buttons */}
          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
            {/* 3 Dropdowns Grid: 1 column on mobile, 3 columns on tablet, flex on desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full lg:w-auto lg:flex lg:items-center">
              {/* 1. District Dropdown */}
              <div className="w-full sm:w-auto lg:min-w-[150px]">
                <select
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className={`w-full px-3 py-2 text-xs font-bold rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors ${
                    theme === 'light'
                      ? 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                      : 'bg-slate-950 border-slate-700 text-slate-100 hover:bg-slate-900'
                  }`}
                >
                  <option value="">-- {getTranslation(language, 'select_district')} --</option>
                  {districtsList.map(d => (
                    <option key={d} value={d}>{formatDropdownOption(d, language)}</option>
                  ))}
                </select>
              </div>

              {/* 2. Block Dropdown */}
              <div className="w-full sm:w-auto lg:min-w-[150px]">
                <select
                  value={selectedBlock}
                  onChange={(e) => handleBlockChange(e.target.value)}
                  disabled={!selectedDistrict}
                  className={`w-full px-3 py-2 text-xs font-bold rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    theme === 'light'
                      ? 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                      : 'bg-slate-950 border-slate-700 text-slate-100 hover:bg-slate-900'
                  }`}
                >
                  <option value="">-- {getTranslation(language, 'select_block')} --</option>
                  {filteredBlocks.map(b => (
                    <option key={b} value={b}>{formatDropdownOption(b, language)}</option>
                  ))}
                </select>
              </div>

              {/* 3. Gram Panchayat Dropdown */}
              <div className="w-full sm:w-auto lg:min-w-[170px]">
                <select
                  value={selectedPanchayatCode}
                  onChange={(e) => handlePanchayatChange(e.target.value)}
                  disabled={!selectedBlock}
                  className={`w-full px-3 py-2 text-xs font-bold rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    theme === 'light'
                      ? 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                      : 'bg-slate-950 border-slate-700 text-slate-100 hover:bg-slate-900'
                  }`}
                >
                  <option value="">-- {getTranslation(language, 'select_panchayat')} --</option>
                  {filteredPanchayats.map(p => (
                    <option key={p.lgd_code} value={p.lgd_code}>{formatDropdownOption(p.name || p.panchayat_name || '', language)}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Buttons: 2 equal-width columns on mobile, flex on desktop */}
            <div className="grid grid-cols-2 gap-2.5 w-full sm:w-auto sm:flex sm:items-center shrink-0">
              {/* 4. GPS Auto-Detect Button */}
              <button
                onClick={handleGpsLocate}
                disabled={isLocating}
                className="w-full sm:w-auto px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                title="Detect your exact location and snap to nearest West Bengal Gram Panchayat"
              >
                {isLocating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Navigation className="w-3.5 h-3.5" />
                )}
                <span className="truncate">{isLocating ? (language === 'hi-IN' ? 'स्थान खोज रहे...' : language === 'bn-IN' ? 'অনুসন্ধান...' : 'Detecting...') : getTranslation(language, 'auto_detect_gps')}</span>
              </button>

              {/* 5. Multi-Channel Advisory Broadcast Trigger */}
              <button
                onClick={() => setIsDeliveryModalOpen(true)}
                className="w-full sm:w-auto px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer shrink-0 border border-emerald-400/30 active:scale-95"
                title="Broadcast precision agromet advisory via WhatsApp, rural SMS gateway (mKisan), or emergency alert"
              >
                <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-200 shrink-0" />
                <span className="truncate">{language === 'hi-IN' ? 'सलाह प्रसारण' : language === 'bn-IN' ? 'পরামর্শ প্রচার' : 'Advisory Gateway'}</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* EXTREME WEATHER / THUNDERSTORM ALERT BANNER */}
      {hasExtremeWeather && !isAlertDismissed && (
        <div className={`w-full p-4 rounded-2xl border transition-all animate-in fade-in slide-in-from-top-2 duration-300 flex items-start justify-between gap-4 shadow-lg ${
          isExtremeRain || isThunderstorm
            ? (theme === 'light' ? 'bg-amber-50 border-amber-300 text-amber-950 shadow-amber-900/5' : 'bg-amber-950/40 border-amber-800 text-amber-200 shadow-black/40')
            : (theme === 'light' ? 'bg-rose-50 border-rose-300 text-rose-950 shadow-rose-900/5' : 'bg-rose-950/40 border-rose-800 text-rose-200 shadow-black/40')
        }`}>
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
              isExtremeRain || isThunderstorm
                ? (theme === 'light' ? 'bg-amber-100 text-amber-700' : 'bg-amber-900/60 text-amber-300')
                : (theme === 'light' ? 'bg-rose-100 text-rose-700' : 'bg-rose-900/60 text-rose-300')
            }`}>
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider">
                  {getTranslation(language, 'extreme_weather_warning', 'Extreme Weather Warning')}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border bg-white/70 dark:bg-black/30 border-current">
                  {selectedPanchayat ? `${selectedPanchayat.name || selectedPanchayat.panchayat_name} GP (${selectedPanchayat.district_name})` : (curr?.locationName || 'West Bengal')}
                </span>
              </div>
              <p className="text-xs mt-1.5 leading-relaxed font-medium">
                {isExtremeRain || isThunderstorm ? (
                  language === 'hi-IN'
                    ? `सक्रिय आंधी-तूफान एवं भारी वर्षा की संभावना (${curr?.rainProbability ?? 85}%, अनुमानित वर्षा ${forecast7Day[0]?.precipitationSum ?? 5} मिमी, हवा ${curr?.windSpeed ?? 15} किमी/घंटा)। त्वरित कृषि सलाह: सभी कीटनाशक छिड़काव व खाद की टॉप-ड्रेसिंग तुरंत रोकें। आलू एवं सब्जी के खेतों में जलभराव रोकने हेतु जल निकासी नालियां खुली रखें।`
                    : language === 'bn-IN'
                    ? `সক্রিয় বজ্রবিদ্যুৎ ও ভারী বৃষ্টির সম্ভাবনা (${curr?.rainProbability ?? 85}%, সম্ভাব্য বৃষ্টিপাত ${forecast7Day[0]?.precipitationSum ?? 5} মিমি, বাতাসের গতি ${curr?.windSpeed ?? 15} কিমি/ঘণ্টা)। জরুরি কৃষি পরামর্শ: সমস্ত কীটনাশক স্প্রে ও সার প্রয়োগ অবিলম্বে স্থগিত রাখুন। আলু ও সবজি ক্ষেতে জল জমা রোধে নিকাশি নালা খুলে দিন।`
                    : `Active thunderstorm and heavy precipitation risk (${curr?.rainProbability ?? 85}% rain probability, ${forecast7Day[0]?.precipitationSum ?? 5}mm expected precipitation, wind ${curr?.windSpeed ?? 15} km/h). Immediate Farm Action: Suspend all foliar spraying and nitrogen top-dressing. Keep field drainage channels cleared to prevent water stagnation in potato, pulse, and vegetable beds.`
                ) : isExtremeWind ? (
                  language === 'hi-IN'
                    ? `तेज हवा की चेतावनी (${curr?.windSpeed ?? 22} किमी/घंटा)। केला, टमाटर और पपीते के पौधों को बांस की खपच्चियों से सहारा दें। दवा बहाव रोकने के लिए छिड़काव टालें।`
                    : language === 'bn-IN'
                    ? `ঝড়ো বাতাসের সতর্কতা (${curr?.windSpeed ?? 22} কিমি/ঘণ্টা)। কলা, টমেটো ও পেঁপে গাছে খুঁটি দিয়ে শক্ত বাঁধন দিন। রাসায়নিক উড়ে যাওয়া রোধে স্প্রে স্থগিত রাখুন।`
                    : `High wind speed warning (${curr?.windSpeed ?? 22} km/h). Provide bamboo staking for banana, tomato, and papaya plants. Avoid foliar spraying to prevent agrochemical drift.`
                ) : (
                  language === 'hi-IN'
                    ? `उच्च तापमान तनाव (${curr?.temperature ?? 39}°C)। सुबह जल्दी या शाम को हल्की सिंचाई करें और नमी बनाए रखने के लिए गीली घास की मल्चिंग करें।`
                    : language === 'bn-IN'
                    ? `প্রচণ্ড তাপদাহ সতর্কতা (${curr?.temperature ?? 39}°C)। ভোর বা সন্ধ্যায় হালকা সেচ প্রদান করুন এবং আর্দ্রতা রক্ষায় মালচিং করুন।`
                    : `High temperature alert (${curr?.temperature ?? 39}°C). Provide light frequent micro-irrigation during early morning/evening. Mulch soil to conserve root-zone moisture.`
                )}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAlertDismissed(true)}
            className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors text-xs font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
            title="Dismiss Alert"
          >
            <span className="hidden sm:inline text-[11px]">{getTranslation(language, 'dismiss_alert', 'Dismiss')}</span>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TWO-COLUMN TOP SECTION: Left Column (Crop Sidebar) & Right Column (Weather + Operational Matrix) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-stretch">
        
        {/* ================= LEFT COLUMN: REGIONAL CROP SIDEBAR (4 cols on desktop, 2nd on mobile) ================= */}
        {/* Expands vertically to match the height down till Agro-Operational Windows */}
        <div className="order-2 lg:order-1 lg:col-span-4 flex flex-col h-full">
          <div className={`rounded-2xl p-4 border shadow-xl backdrop-blur-xl h-full flex flex-col ${
            theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50' : 'bg-slate-900/95 border-slate-800 shadow-black/50'
          }`}>
            <CropSidebar
              language={language}
              selectedCropId={selectedCrop?.id}
              onSelectCrop={(crop) => {
                stopSpeaking();
                setSelectedCrop(crop);
              }}
              theme={theme}
              selectedPanchayat={selectedPanchayat}
              currentWeather={curr}
            />
          </div>
        </div>

        {/* ================= CENTER / MAIN COLUMN (8 cols on desktop, 1st on mobile) ================= */}
        <div className="order-1 lg:order-2 lg:col-span-8 flex flex-col gap-4">
          
          {/* REAL-TIME LIVE WEATHER METRICS CARD */}
          <div className={`rounded-2xl p-5 border shadow-xl backdrop-blur-xl transition-all ${
            theme === 'light'
              ? 'bg-gradient-to-br from-emerald-50/90 via-white to-sky-50/40 border-emerald-200/80 shadow-emerald-900/5'
              : 'bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-950 border-slate-800 shadow-black/50'
          }`}>
            
            {/* Location & Real-Time Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 dark:border-slate-800/80 pb-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className={`text-xl font-extrabold tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                    {curr?.locationName || (selectedPanchayat ? `${selectedPanchayat.name || selectedPanchayat.panchayat_name} GP` : 'Live Gram Panchayat Telemetry')}
                  </h2>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    {isLoadingWeather && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
                    <span>{isLoadingWeather ? (language === 'hi-IN' ? 'मौसम लोड हो रहा है...' : language === 'bn-IN' ? 'আবহাওয়া লোড হচ্ছে...' : 'Fetching Live Telemetry...') : getTranslation(language, 'live_ingest')}</span>
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {getTranslation(language, 'downscaled_advisory_desc')}
                </p>
              </div>

              {/* Pesticide Spray Safety Window Badge */}
              <div
                title={curr?.sprayReason || (curr?.isSprayFavourable ? 'Weather conditions are optimal for spraying.' : 'High rain probability or wind risk. Postpone spraying to prevent chemical wash-off.')}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-help transition-all ${
                  curr?.isSprayFavourable
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-400 hover:bg-rose-500/20'
                }`}
              >
                {curr?.isSprayFavourable ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <ShieldAlert className="w-4 h-4 text-rose-500" />}
                <span>{curr?.isSprayFavourable ? getTranslation(language, 'spray_favourable') : getTranslation(language, 'spray_unfavourable')}</span>
              </div>
            </div>

            {/* 4 Core Metrics Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className={`p-3.5 rounded-xl border transition-colors ${
                theme === 'light' ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1 font-semibold">
                  <span>{getTranslation(language, 'temp')}</span>
                  <Thermometer className="w-4 h-4 text-emerald-500" />
                </div>
                <div className={`text-2xl font-black font-mono ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                  {curr?.temperature ?? 29}°C
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
                  {getTranslation(language, 'min_temp')}: {curr?.tempMin ?? 23}°C • {getTranslation(language, 'max_temp')}: {curr?.tempMax ?? 32}°C
                </div>
              </div>

              <div className={`p-3.5 rounded-xl border transition-colors ${
                theme === 'light' ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1 font-semibold">
                  <span>{getTranslation(language, 'rain_prob')}</span>
                  <CloudRain className="w-4 h-4 text-sky-500" />
                </div>
                <div className="text-2xl font-black text-sky-500 font-mono">{curr?.rainProbability ?? 15}%</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
                  {getTranslation(language, 'precipitation_risk')}
                </div>
              </div>

              <div className={`p-3.5 rounded-xl border transition-colors ${
                theme === 'light' ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1 font-semibold">
                  <span>{getTranslation(language, 'wind')}</span>
                  <Wind className="w-4 h-4 text-teal-500" />
                </div>
                <div className="text-2xl font-black text-teal-500 font-mono">{curr?.windSpeed ?? 11} <span className="text-xs">km/h</span></div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
                  {getTranslation(language, 'direction')}: {curr?.windDirection ?? 180}°
                </div>
              </div>

              <div className={`p-3.5 rounded-xl border transition-colors ${
                theme === 'light' ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1 font-semibold">
                  <span>{getTranslation(language, 'humidity')}</span>
                  <Droplet className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">{curr?.humidity ?? 78}%</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
                  {getTranslation(language, 'apparent_temp')}: {curr?.apparentTemp ?? 31}°C
                </div>
              </div>
            </div>
          </div>

          {/* ================= 4-OPERATION AGRO-OPERATIONAL SUITABILITY MATRIX ================= */}
          <AgroOperationalMatrix
            currentWeather={curr || null}
            forecast7Day={forecast7Day}
            language={language}
            theme={theme}
            panchayatName={selectedPanchayat?.name || selectedPanchayat?.panchayat_name || curr?.locationName || 'Local Panchayat'}
            isLoading={isLoadingWeather || !curr}
          />
        </div>
      </div>

      {/* ================= FULL-WIDTH BOTTOM SECTION: SOIL & TERRAIN PROFILE + 7-DAY SUMMARY ================= */}
      {/* Fills the full width across the dashboard, eliminating the empty left void */}
      <div className="w-full flex flex-col gap-5">

        {/* ================= MICROCLIMATE & SOIL PROFILE CARD ================= */}
        <div className={`rounded-2xl p-5 border shadow-xl backdrop-blur-xl w-full ${
            theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50' : 'bg-slate-900/95 border-slate-800 shadow-black/50'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/80 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-500" />
                <h3 className={`text-xs font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-800' : 'text-slate-200'}`}>
                  {getTranslation(language, 'soil_profile', 'Soil & Terrain Profile')}
                </h3>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                theme === 'light' ? 'bg-slate-100 text-slate-700 border-slate-300' : 'bg-slate-800 text-slate-300 border-slate-700'
              }`}>
                {selectedPanchayat
                  ? `${getLocalizedPlaceName(selectedPanchayat.name || selectedPanchayat.panchayat_name, language)} ${language === 'hi-IN' ? 'ग्राम पंचायत' : language === 'bn-IN' ? 'গ্রাম পঞ্চায়েত' : 'GP'}`
                  : (language === 'hi-IN' ? 'जलोढ़ मैदान' : language === 'bn-IN' ? 'পলি অববাহিকা' : 'Alluvial Plain')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              {/* Soil Classification */}
              <div className={`p-3.5 rounded-xl border ${
                theme === 'light' ? 'bg-slate-50 border-slate-200/80' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {getTranslation(language, 'soil_classification', 'Soil Classification')}
                </div>
                <div className={`text-xs font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                  {localizeSoilType(selectedPanchayat?.soil_type, language)}
                </div>
              </div>

              {/* Elevation & Relief */}
              <div className={`p-3.5 rounded-xl border ${
                theme === 'light' ? 'bg-slate-50 border-slate-200/80' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {getTranslation(language, 'elevation_relief', 'Elevation & Relief')}
                </div>
                <div className={`text-xs font-bold font-mono ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                  {selectedPanchayat?.elevation_m ?? 14} {language === 'hi-IN' ? 'मी. MSL' : language === 'bn-IN' ? 'মি. MSL' : 'm MSL'} <span className="text-[10px] font-normal text-slate-500">• {language === 'hi-IN' ? 'ढलान:' : language === 'bn-IN' ? 'ঢাল:' : 'Slope:'} {selectedPanchayat?.slope_deg ?? 1.1}°</span>
                </div>
              </div>

              {/* Dominant Crops in GP */}
              <div className={`p-3.5 rounded-xl border ${
                theme === 'light' ? 'bg-slate-50 border-slate-200/80' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {getTranslation(language, 'dominant_crops_label', 'Dominant Crops')}
                </div>
                <div className={`text-xs font-bold ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-400'}`}>
                  {localizeDominantCrops(selectedPanchayat?.dominant_crop, language)}
                </div>
              </div>
            </div>

            {/* Scientific Drainage & Water Management Advice */}
            <div className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
              theme === 'light'
                ? 'bg-emerald-50/50 border-emerald-200/80 text-slate-800'
                : 'bg-emerald-950/20 border-emerald-900/40 text-slate-200'
            }`}>
              <Droplet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-emerald-800 dark:text-emerald-400 mr-1.5">
                  {getTranslation(language, 'moisture_drainage_tip', 'Drainage & Moisture Capacity')}:
                </span>
                <span>{getSoilDrainageTip(selectedPanchayat?.soil_type, curr?.rainProbability ?? 0, language)}</span>
              </div>
            </div>
          </div>

          {/* ================= 7-DAY SUMMARY SECTION WITH LARGER WEEKDAY CARDS ================= */}
          <div className={`rounded-2xl p-5 border shadow-xl backdrop-blur-xl ${
            theme === 'light' ? 'bg-white/95 border-slate-200 shadow-slate-200/50' : 'bg-slate-900/95 border-slate-800 shadow-black/50'
          }`}>
            
            {/* 1. TOP ROW: 7 WEEKDAY CARDS */}
            <div className="mb-5 pb-4 border-b border-slate-200/60 dark:border-slate-800/80">
              
              <div className="flex overflow-x-auto sm:grid sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pb-2 -mx-1 px-1 snap-x scrollbar-none">
                {forecast7Day.map((item, idx) => {
                  const isSelected = selectedDayIdx === idx;
                  const displayDayName = formatDayName(item.date, language, idx === 0);
                  const displayDateFormatted = formatDateShort(item.date, language);

                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedDayIdx(idx)}
                      className={`flex flex-col items-center justify-between p-3 rounded-2xl font-bold transition-all cursor-pointer border text-center min-w-[110px] sm:min-w-0 snap-start flex-1 ${
                        isSelected
                          ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400/50 scale-105 z-10'
                          : theme === 'light'
                          ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-900'
                          : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-200'
                      }`}
                    >
                      {/* Day Name & Date */}
                      <div className="flex flex-col items-center">
                        <span className="text-xs font-black uppercase tracking-tight line-clamp-1">{displayDayName}</span>
                        <span className="text-[10px] font-mono opacity-80 font-medium">{displayDateFormatted}</span>
                      </div>

                      {/* Weather Icon */}
                      <div className="my-1.5">
                        {getWeatherIcon(item.weatherCode, item.rainProb)}
                      </div>

                      {/* Individual Day Heat (Tmax) */}
                      <div className="text-xs font-black font-mono tracking-tight">
                        🔥 {item.tempMax}°C
                      </div>

                      {/* Individual Day Precipitation (Rain % & mm) */}
                      <div className={`text-[10px] font-mono mt-1 px-1.5 py-0.5 rounded-lg w-full ${
                        isSelected
                          ? 'bg-emerald-700/60 text-white'
                          : theme === 'light'
                          ? 'bg-slate-200 text-sky-700'
                          : 'bg-slate-900 text-sky-400'
                      }`}>
                        🌧️ {item.rainProb}% <span className="opacity-80">({item.precipitationSum}mm)</span>
                      </div>
                    </button>
                  );
                })}
              </div>

            </div>

            {/* 2. MAIN INNER CARD (3 BULLET SECTIONS DIRECTLY ADDRESSING THE FARMER) */}
            <div className={`rounded-xl p-5 border shadow-inner ${
              theme === 'light' ? 'bg-slate-50/90 border-slate-200' : 'bg-slate-950/90 border-slate-800/80'
            }`}>
              
              {/* Header Title: Underlined "7 day Summary" */}
              <div className="flex items-center justify-between mb-4 border-b border-slate-300 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-emerald-500" />
                  <h3 className={`text-base font-extrabold tracking-tight underline underline-offset-8 decoration-emerald-500 decoration-2 ${
                    theme === 'light' ? 'text-slate-900' : 'text-white'
                  }`}>
                    {getTranslation(language, 'summary_7day')} ({formatDayName(activeDay?.date || '', language, selectedDayIdx === 0)} • {formatDateShort(activeDay?.date || '', language)})
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-500 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                  {translateWeatherCondition(activeDay?.conditionText || '', language)}
                </span>
              </div>

              {/* 3 Bullet Sections (Addressing the Farmer Directly) */}
              <div className="space-y-4">
                
                {/* Section 1: Favourable Weather Opportunities For You Today */}
                <div className={`p-4 rounded-xl border ${
                  theme === 'light'
                    ? 'bg-emerald-50/90 border-emerald-300'
                    : 'bg-emerald-950/40 border-emerald-800/60'
                }`}>
                  <h4 className={`text-xs font-black uppercase tracking-wider flex items-center gap-2 mb-2.5 ${
                    theme === 'light' ? 'text-emerald-800' : 'text-emerald-400'
                  }`}>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{getTranslation(language, 'favourable_opportunities')}</span>
                  </h4>
                  <ul className={`space-y-2 pl-6 text-xs list-disc ${
                    theme === 'light' ? 'text-slate-900 font-bold' : 'text-slate-200 font-medium'
                  }`}>
                    {activeSummary.favourablePoints.map((pt, i) => (
                      <li key={i} className="leading-relaxed">{pt}</li>
                    ))}
                  </ul>
                </div>

                {/* Section 2: Recommended Crops For Your Harvesting & Protection */}
                <div className={`p-4 rounded-xl border ${
                  theme === 'light'
                    ? 'bg-amber-50/90 border-amber-300'
                    : 'bg-amber-950/40 border-amber-800/60'
                }`}>
                  <h4 className={`text-xs font-black uppercase tracking-wider flex items-center gap-2 mb-2.5 ${
                    theme === 'light' ? 'text-amber-800' : 'text-amber-400'
                  }`}>
                    <Sprout className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>{getTranslation(language, 'recommended_harvesting')}</span>
                  </h4>
                  <ul className={`space-y-2 pl-6 text-xs list-disc ${
                    theme === 'light' ? 'text-slate-900 font-bold' : 'text-slate-200 font-medium'
                  }`}>
                    {activeSummary.harvestingPoints.map((pt, i) => (
                      <li key={i} className="leading-relaxed">{pt}</li>
                    ))}
                  </ul>
                </div>

                {/* Section 3: Critical Weather Risks & Precautions For Your Fields */}
                <div className={`p-4 rounded-xl border ${
                  theme === 'light'
                    ? 'bg-rose-50/90 border-rose-300'
                    : 'bg-rose-950/40 border-rose-800/60'
                }`}>
                  <h4 className={`text-xs font-black uppercase tracking-wider flex items-center gap-2 mb-2.5 ${
                    theme === 'light' ? 'text-rose-800' : 'text-rose-400'
                  }`}>
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <span>{getTranslation(language, 'critical_risks')}</span>
                  </h4>
                  <ul className={`space-y-2 pl-6 text-xs list-disc ${
                    theme === 'light' ? 'text-slate-900 font-bold' : 'text-slate-200 font-medium'
                  }`}>
                    {activeSummary.riskPoints.map((pt, i) => (
                      <li key={i} className="leading-relaxed">{pt}</li>
                    ))}
                  </ul>
                </div>

              </div>

            </div>

          </div>

        </div>

      {/* CROP ADVISORY MODAL WITH TTS AUDIO PLAYBACK */}
      {selectedCrop && (
        <CropAdvisoryModal
          crop={selectedCrop}
          onClose={() => {
            stopSpeaking();
            setSelectedCrop(null);
          }}
          language={language}
          currentWeather={curr || null}
          theme={theme}
          selectedPanchayat={selectedPanchayat}
        />
      )}

      {/* MULTI-CHANNEL ADVISORY BROADCAST MODAL (WHATSAPP, RURAL SMS, DISASTER MGMT) */}
      <AdvisoryDeliveryModal
        isOpen={isDeliveryModalOpen}
        onClose={() => setIsDeliveryModalOpen(false)}
        panchayatName={selectedPanchayat?.name || selectedPanchayat?.panchayat_name || curr?.locationName || 'Local Panchayat'}
        currentWeather={curr || null}
        forecast7Day={forecast7Day}
        language={language}
        theme={theme}
      />

    </div>
  );
};

export default GeospatialDashboard;
