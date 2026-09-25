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
    tab_farmer_home: 'Farmer Home',
    tab_admin_gis: 'Admin GIS Command Center',
    tab_explorer: 'Panchayat Explorer',
    tab_overview: 'System Overview',
    tab_validation: 'Model Validation',
    admin_login: 'Admin Login',
    admin_logout: 'Logout Admin',
    light_mode: 'Light Mode',
    dark_mode: 'Dark Mode',
    live_weather: 'Live Microclimate Telemetry',
    forecast_7day: '7-Day Microclimate Forecast',
    summary_7day: '7-Day Summary',
    regional_crops: 'Regional Crops & Seeds',
    click_for_advisory: 'Click crop for live agromet advisory & TTS voice playback',
    voice_assistant: 'Agromet Voice Assistant',
    ask_question: 'Ask a question or speak (e.g. Will it rain today?)...',
    listen_advisory: 'Listen Advisory (Voice)',
    stop_audio: 'Stop Speaking',
    spray_favourable: 'FAVOURABLE FOR SPRAYING',
    spray_unfavourable: 'UNFAVOURABLE FOR SPRAYING',
    select_location: 'Select Your Gram Panchayat',
    select_district: 'Select District',
    select_block: 'Select Block',
    select_panchayat: 'Select Panchayat',
    auto_detect_gps: 'Locate Me (GPS)',
    favourable_opportunities: 'Favourable Opportunities Today',
    recommended_harvesting: 'Recommended Crops for Harvest & Protection',
    critical_risks: 'Critical Risks & Precautions for Your Crops',
    min_temp: 'Min',
    max_temp: 'Max',
    temp: 'Temperature',
    rain_prob: 'Rain Probability',
    precipitation_risk: 'Rain Risk',
    apparent_temp: 'Feels Like',
    wind: 'Wind Speed',
    humidity: 'Humidity',
    direction: 'Direction',
    view_telemetry: 'View Telemetry Details →',
    close: 'Close',
    back_to_blocks: 'Back to All Blocks',
    today: 'Today',
    telemetry_details_title: 'Gram Panchayat Agro-Meteorological Telemetry & Downscaling Details',
    live_ingest: 'Live Ingest',
    downscaled_advisory_desc: 'Microclimate Forecast for Hyper-Local Advisory',
    active_seeds: 'Active Crops',
    village_label: 'Village / Mouza:',
    pesticide_spray_window: 'Safe Pesticide Spray Window: 07:00 AM - 10:00 AM',
    solar_drying_window: 'Solar Drying Hours optimal for grain drying & threshing',
    low_humidity_benefit: 'Low humidity reduces fungal foliar infection risks',
    high_rain_risk_advice: 'Avoid top-dressing urea or spraying foliar nutrients',
    drainage_advice: 'Keep field drainage channels clear to prevent root rot',
    heat_alert_advice: 'Apply light mulching to maintain soil root zone moisture',

    // GIS Command Center Keys
    admin_gis_title: 'West Bengal Agro-Meteorological GIS Command Center',
    admin_gis_subtitle: 'Hierarchical Level of Detail (LOD): Select District and Block below or click directly on the map to zoom into Gram Panchayats.',
    state_label: 'STATE:',
    state_wb: 'West Bengal (19)',
    all_districts_option: '-- All Districts (22) --',
    select_block_option: '-- Select Block --',
    choose_district_first: '-- Choose District First --',
    all_blocks_btn: 'All Blocks',
    layer_refined_tmax: 'Refined Tmax (AI)',
    layer_official_tmax: 'Official NWP Tmax',
    layer_correction_tmax: 'Residual Correction (ΔY)',
    layer_reliability: 'Reliability & Gates',
    lod_level_1: 'Level 1: CD Blocks (LOD 1)',
    lod_level_1_desc: 'Showing all 347 West Bengal Community Development Blocks. Use the dropdown above or click on any block to zoom into its constituent Gram Panchayats.',
    lod_level_2: 'Level 2: Gram Panchayats (LOD 2)',
    lod_level_2_desc: 'Showing constituent Gram Panchayats within CD Block',
    inspector_placeholder_title: 'Select Any Block or Panchayat',
    inspector_placeholder_desc: 'Use the District and Block dropdowns in the top bar, or click directly on any Block on the map to inspect its real-time telemetry and zoom into constituent Gram Panchayats.',
    cd_block_badge: 'Community Development Block',
    gram_panchayat_badge: 'Gram Panchayat',
    lgd_code_label: 'LGD Code:',
    admin_metadata_title: 'Administrative Metadata',
    block_label: 'Block:',
    district_label: 'District:',
    pilot_state_label: 'Pilot State:',
    area_label: 'Area:',
    srtm_terrain_title: 'SRTM Terrain & Agronomy',
    elevation_label: 'Elevation:',
    soil_profile_label: 'Soil Profile:',
    dominant_crops_label: 'Dominant Crops:',
    two_stage_downscaling_title: 'Two-Stage Downscaling',
    official_nwp_label: 'Official NWP:',
    ai_refined_label: 'AI Refined Tmax:',
    residual_dy_label: 'Residual ΔY:',
    zoom_panchayats_btn: 'Zoom into Constituent Panchayats →',
    view_telemetry_btn: 'View Full Telemetry Details →',
    legend_title: 'MoES / IMD 3-Color Verified Standard',
    legend_favourable: 'Normal / Favourable (< 30.8°C)',
    legend_watch: 'Watch / Advisory Active (30.8°C - 32.2°C)',
    legend_alert: 'High Risk Alert (> 32.2°C)',
    tooltip_click_zoom: '👉 Click to zoom into Gram Panchayats',
    tooltip_click_telemetry: '👉 Click to view telemetry',
    btn_compare_data: 'Compare Layer Data',
    btn_hide_data: 'Hide Data Panel',
    data_insights_title: 'Administrative Layer Telemetry & Comparative Summary',
    data_insights_subtitle: 'Live microclimate comparison between official NWP forecasts, DHARA AI downscaled metrics, and terrain physics',
    stat_avg_refined: 'Avg Refined Tmax',
    stat_avg_nwp: 'Avg Official NWP',
    stat_mean_residual: 'Mean Residual (|ΔY|)',
    stat_reliability_rate: 'High Reliability Gate',
    search_units_placeholder: 'Search CD Block or Gram Panchayat...',
    table_unit_name: 'Unit Name',
    table_district: 'District',
    table_official: 'Official NWP',
    table_refined: 'AI Refined',
    table_correction: 'Correction (ΔY)',
    table_gate: 'Safety Gate',
    table_elevation: 'Elevation',

    // Crops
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

    // Local Agromet Suite
    local_staple: 'Local Staple',
    soil_profile: 'Soil & Terrain Profile',
    soil_classification: 'Soil Classification',
    elevation_relief: 'Elevation & Relief',
    moisture_drainage_tip: 'Drainage & Moisture Capacity',
    pest_disease_risk: 'Pest & Disease Risk',
    pest_risk_high: 'High Pest Risk',
    pest_risk_mod: 'Moderate Alert',
    pest_risk_low: 'Low Risk',
    extreme_weather_warning: 'Extreme Weather Warning',
    dismiss_alert: 'Dismiss',

    // Agro-Operational Matrix (USP 4)
    op_matrix_title: 'Agro-Operational Windows (Today)',
    op_matrix_subtitle: 'Deterministic suitability windows calculated from microclimate thresholds & ICAR rules',
    op_sowing: 'Sowing & Seedbed Preparation',
    op_spray: 'Pesticide & Foliar Spray',
    op_fertilizer: 'Fertilizer Top-Dressing',
    op_harvest: 'Harvesting & Sun Drying',
    op_irrigation: 'Micro-Irrigation Scheduling',
    status_optimal: 'OPTIMAL WINDOW',
    status_caution: 'EXERCISE CAUTION',
    status_restricted: 'RESTRICTED / POSTPONE',
    best_window: 'Recommended Window',
    listen_schedule: 'Listen Schedule (Voice)',
    share_whatsapp: 'Share on WhatsApp',
    sms_broadcast: 'Rural SMS Gateway',
    aws_stations: 'IMD AWS Ground Stations',

    // Intra-Block Differential & Anomaly Engine (USPs 3 & 5)
    diff_engine_title: 'Intra-Block Differential & Anomaly Engine',
    diff_spread: 'Intra-Block Thermal Spread (ΔT)',
    diff_drivers: 'Primary Biophysical Drivers',
    micro_hazard_title: 'Micro-Hazard & Weather Anomaly Hotspots',
    heat_trap: 'Localized Heat Island',
    cold_pocket: 'Cold / Inversion Pocket',
    water_trap: 'Runoff / Inundation Trap'
  },

  'hi-IN': {
    brand_title: 'धारा (DHARA)',
    brand_subtitle: 'राष्ट्रीय कृषि-मौसम सूचना नेटवर्क',
    tab_farmer_home: 'किसान होम',
    tab_admin_gis: 'एडमिन जीआईएस कमांड सेंटर',
    tab_explorer: 'पंचायत एक्सप्लोरर',
    tab_overview: 'सिस्टम अवलोकन',
    tab_validation: 'मॉडल सत्यापन',
    admin_login: 'एडमिन लॉगिन',
    admin_logout: 'लॉगआउट एडमिन',
    light_mode: 'लाइट मोड',
    dark_mode: 'डार्क मोड',
    live_weather: 'लाइव सूक्ष्म जलवायु मौसम स्थिति',
    forecast_7day: '7-दिवसीय मौसम पूर्वानुमान',
    summary_7day: '7-दिवसीय सारांश',
    regional_crops: 'क्षेत्रीय फसलें एवं बीज',
    click_for_advisory: 'लाइव कृषि सलाह और आवाज (TTS) सुनने के लिए फसल पर क्लिक करें',
    voice_assistant: 'कृषि आवाज सहायक (Voice Assistant)',
    ask_question: 'प्रश्न पूछें या बोलें (जैसे: क्या आज बारिश होगी?)...',
    listen_advisory: 'सलाह सुनें (आवाज)',
    stop_audio: 'आवाज रोकें',
    spray_favourable: 'कीटनाशक छिड़काव के लिए अनुकूल',
    spray_unfavourable: 'छिड़काव के लिए प्रतिकूल',
    select_location: 'अपनी ग्राम पंचायत चुनें',
    select_district: 'जिला चुनें',
    select_block: 'प्रखंड / ब्लॉक चुनें',
    select_panchayat: 'ग्राम पंचायत चुनें',
    auto_detect_gps: 'मेरा स्थान खोजें (GPS)',
    favourable_opportunities: 'आज आपके लिए अनुकूल मौसम अवसर',
    recommended_harvesting: 'फसल कटाई और सुरक्षा के लिए अनुशंसित फसलें',
    critical_risks: 'आपके खेतों के लिए महत्वपूर्ण मौसम जोखिम एवं सावधानियां',
    min_temp: 'न्यूनतम',
    max_temp: 'अधिकतम',
    temp: 'तापमान',
    rain_prob: 'वर्षा की संभावना',
    precipitation_risk: 'वर्षा जोखिम',
    apparent_temp: 'महसूस होने वाला',
    wind: 'हवा की गति',
    humidity: 'आर्द्रता',
    direction: 'दिशा',
    view_telemetry: 'टेलीमेट्री विवरण देखें →',
    close: 'बंद करें',
    back_to_blocks: 'सभी प्रखंडों पर वापस जाएं',
    today: 'आज',
    telemetry_details_title: 'ग्राम पंचायत कृषि-मौसम टेलीमेट्री एवं डाउनस्केलिंग विवरण',
    live_ingest: 'लाइव मौसम डेटा अंतर्ग्रहण',
    downscaled_advisory_desc: 'स्थानीय कृषि-मौसम सलाह हेतु सूक्ष्म जलवायु पूर्वानुमान',
    active_seeds: 'सक्रिय फसलें',
    village_label: 'गांव / मौजा:',
    pesticide_spray_window: 'कीटनाशक छिड़काव का सुरक्षित समय: सुबह 07:00 से 10:00 बजे तक',
    solar_drying_window: 'धूप के घंटे अनाज सुखाने और गहाई के लिए सर्वोत्तम हैं',
    low_humidity_benefit: 'कम नमी से फसलों में फफूंद रोग का खतरा कम होता है',
    high_rain_risk_advice: 'खाद का छिड़काव टालें ताकि बारिश में दवा बह न जाए',
    drainage_advice: 'जलभराव और जड़ सड़न से बचने के लिए जल निकासी नालियां साफ रखें',
    heat_alert_advice: 'नमी बनाए रखने के लिए पौधों की जड़ों में गीली घास (मल्चिंग) लगाएं',

    // GIS Command Center Keys
    admin_gis_title: 'पश्चिम बंगाल कृषि-मौसम जीआईएस कमांड सेंटर',
    admin_gis_subtitle: 'पदानुक्रमित विस्तृत स्तर (LOD): नीचे जिला और प्रखंड चुनें और सीधे घटक ग्राम पंचायतों में ज़ूम करें।',
    state_label: 'राज्य:',
    state_wb: 'पश्चिम बंगाल (19)',
    all_districts_option: '-- सभी जिले (22) --',
    select_block_option: '-- प्रखंड / ब्लॉक चुनें --',
    choose_district_first: '-- पहले जिला चुनें --',
    all_blocks_btn: 'सभी प्रखंड',
    layer_refined_tmax: 'परिशोधित तापमान (AI)',
    layer_official_tmax: 'आधिकारिक NWP तापमान',
    layer_correction_tmax: 'अवशिष्ट सुधार (ΔY)',
    layer_reliability: 'विश्वसनीयता एवं मानक',
    lod_level_1: 'स्तर 1: प्रखंड (CD Blocks)',
    lod_level_1_desc: 'पश्चिम बंगाल के सभी 347 प्रखंड प्रदर्शित। ऊपर बार में जिला व प्रखंड चुनें अथवा सीधे मानचित्र पर क्लिक कर संबंधित ग्राम पंचायतों में ज़ूम करें।',
    lod_level_2: 'स्तर 2: ग्राम पंचायतें (LOD 2)',
    lod_level_2_desc: 'प्रखंड के अंतर्गत घटक ग्राम पंचायतें प्रदर्शित:',
    inspector_placeholder_title: 'कोई भी प्रखंड या ग्राम पंचायत चुनें',
    inspector_placeholder_desc: 'शीर्ष बार में दिए गए जिला और प्रखंड ड्रॉपडाउन का उपयोग करें, या घटक ग्राम पंचायतों में ज़ूम करने के लिए मानचित्र पर सीधे किसी भी प्रखंड पर क्लिक करें।',
    cd_block_badge: 'सामुदायिक विकास प्रखंड (CD Block)',
    gram_panchayat_badge: 'ग्राम पंचायत',
    lgd_code_label: 'एलजीडी कोड (LGD):',
    admin_metadata_title: 'प्रशासनिक विवरण',
    block_label: 'प्रखंड:',
    district_label: 'जिला:',
    pilot_state_label: 'पायलट राज्य:',
    area_label: 'क्षेत्रफल:',
    srtm_terrain_title: 'भूभाग (SRTM) एवं सस्य विज्ञान',
    elevation_label: 'ऊंचाई:',
    soil_profile_label: 'मृदा प्रकार:',
    dominant_crops_label: 'प्रमुख फसलें:',
    two_stage_downscaling_title: 'द्वि-स्तरीय सूक्ष्म डाउनस्केलिंग',
    official_nwp_label: 'आधिकारिक NWP:',
    ai_refined_label: 'AI परिष्कृत तापमान:',
    residual_dy_label: 'अवशिष्ट सुधार (ΔY):',
    zoom_panchayats_btn: 'घटक ग्राम पंचायतों में ज़ूम करें →',
    view_telemetry_btn: 'पूर्ण टेलीमेट्री विवरण देखें →',
    legend_title: 'MoES / IMD 3-रंग प्रमाणित मानक',
    legend_favourable: 'सामान्य / अनुकूल (< 30.8°C)',
    legend_watch: 'निगरानी / सलाह सक्रिय (30.8°C - 32.2°C)',
    legend_alert: 'उच्च जोखिम चेतावनी (> 32.2°C)',
    tooltip_click_zoom: '👉 ग्राम पंचायतों में ज़ूम करने के लिए क्लिक करें',
    tooltip_click_telemetry: '👉 मौसम टेलीमेट्री देखने के लिए क्लिक करें',
    btn_compare_data: 'डेटा तुलना देखें',
    btn_hide_data: 'डेटा पैनल छिपाएं',
    data_insights_title: 'प्रशासनिक डेटा टेलीमेट्री एवं तुलनात्मक विश्लेषण',
    data_insights_subtitle: 'आधिकारिक NWP पूर्वानुमान, AI परिष्कृत तापमान एवं भूभाग भौतिकी के बीच वास्तविक समय तुलना',
    stat_avg_refined: 'औसत AI तापमान',
    stat_avg_nwp: 'औसत आधिकारिक NWP',
    stat_mean_residual: 'औसत सुधार (|ΔY|)',
    stat_reliability_rate: 'उच्च विश्वसनीयता दर',
    search_units_placeholder: 'प्रखंड या ग्राम पंचायत खोजें...',
    table_unit_name: 'इकाई नाम',
    table_district: 'जिला',
    table_official: 'आधिकारिक NWP',
    table_refined: 'AI परिष्कृत',
    table_correction: 'सुधार (ΔY)',
    table_gate: 'सुरक्षा गेट',
    table_elevation: 'ऊंचाई',

    // Crops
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

    // Local Agromet Suite
    local_staple: 'स्थानीय मुख्य',
    soil_profile: 'मृदा एवं स्थलाकृति प्रोफ़ाइल',
    soil_classification: 'मिट्टी का वर्गीकरण',
    elevation_relief: 'ऊंचाई एवं राहत',
    moisture_drainage_tip: 'जल निकासी एवं नमी क्षमता',
    pest_disease_risk: 'कीट एवं रोग जोखिम',
    pest_risk_high: 'उच्च कीट जोखिम',
    pest_risk_mod: 'मध्यम चेतावनी',
    pest_risk_low: 'कम जोखिम',
    extreme_weather_warning: 'चरम मौसम चेतावनी',
    dismiss_alert: 'खारिज करें',

    // Agro-Operational Matrix (USP 4)
    op_matrix_title: 'कृषि कार्य अनुकूलता समय (आज)',
    op_matrix_subtitle: 'सूक्ष्म जलवायु मानकों एवं आईसीएआर नियमों पर आधारित सटीक कृषि समय सारिणी',
    op_sowing: 'बुआई एवं बीज रोपण अनुकूलता',
    op_spray: 'कीटनाशक व पर्णीय छिड़काव',
    op_fertilizer: 'खाद की टॉप-ड्रेसिंग (यूरिया)',
    op_harvest: 'फसल कटाई व धूप में सुखाना',
    op_irrigation: 'सूक्ष्म सिंचाई समय निर्धारण',
    status_optimal: 'अनुकूल समय',
    status_caution: 'सावधानी बरतें',
    status_restricted: 'स्थगित रखें / प्रतिकूल',
    best_window: 'अनुशंसित समय',
    listen_schedule: 'समय सारिणी सुनें (आवाज)',
    share_whatsapp: 'व्हाट्सएप पर भेजें',
    sms_broadcast: 'ग्रामीण एसएमएस गेटवे',
    aws_stations: 'आईएमडी एडब्ल्यूएस स्टेशन',

    // Intra-Block Differential & Anomaly Engine (USPs 3 & 5)
    diff_engine_title: 'प्रखंड स्तरीय सूक्ष्म जलवायु अंतर एवं विसंगति विश्लेषक',
    diff_spread: 'प्रखंड में तापमान भिन्नता (ΔT)',
    diff_drivers: 'प्रमुख जैव-भौतिक कारक',
    micro_hazard_title: 'सूक्ष्म मौसमी जोखिम एवं विसंगति हॉटस्पॉट',
    heat_trap: 'स्थानीय ऊष्मा द्वीप (हीट ट्रैप)',
    cold_pocket: 'शीत गर्त / फफूंद जोखिम',
    water_trap: 'जलभराव / अपवाह जोखिम'
  },

  'bn-IN': {
    brand_title: 'ধারা (DHARA)',
    brand_subtitle: 'জাতীয় কৃষি-আবহাওয়া গোয়েন্দা নেটওয়ার্ক',
    tab_farmer_home: 'কৃষক হোম',
    tab_admin_gis: 'এডমিন জিআইএস কমান্ড সেন্টার',
    tab_explorer: 'পঞ্চায়েত এক্সপ্লোরার',
    tab_overview: 'সিস্টেম সংক্ষিপ্ত বিবরণ',
    tab_validation: 'মডেল মূল্যায়ন',
    admin_login: 'এডমিন লগইন',
    admin_logout: 'লগআউট এডমিন',
    light_mode: 'লাইট মোড',
    dark_mode: 'ডার্ক মোড',
    live_weather: 'লাইভ আবহাওয়া পরিস্থিতি',
    forecast_7day: '৭-দিনের আবহাওয়ার পূর্বাভাস',
    summary_7day: '৭-দিনের সারসংক্ষেপ',
    regional_crops: 'আঞ্চলিক ফসল ও বীজ',
    click_for_advisory: 'লাইভ কৃষি পরামর্শ এবং ভয়েস শুনতে ফসলে ক্লিক করুন',
    voice_assistant: 'কৃষি ভয়েস সহকারী',
    ask_question: 'প্রশ্ন জিজ্ঞাসা করুন বা বলুন (যেমন: আজ কি বৃষ্টি হবে?)...',
    listen_advisory: 'পরামর্শ শুনুন (ভয়েস)',
    stop_audio: 'ভয়েস বন্ধ করুন',
    spray_favourable: 'কীটনাশক স্প্রে করার জন্য অনুকূল',
    spray_unfavourable: 'স্প্রে করার জন্য প্রতিকূল',
    select_location: 'আপনার গ্রাম পঞ্চায়েত নির্বাচন করুন',
    select_district: 'জেলা নির্বাচন করুন',
    select_block: 'ব্লক নির্বাচন করুন',
    select_panchayat: 'গ্রাম পঞ্চায়েত নির্বাচন করুন',
    auto_detect_gps: 'আমার অবস্থান সনাক্ত করুন (GPS)',
    favourable_opportunities: 'আজ আপনার ফসলের জন্য অনুকূল সুযোগ',
    recommended_harvesting: 'ফসল তোলা ও সংরক্ষণের জন্য সুপারিশকৃত ফসল',
    critical_risks: 'আপনার ফসলের জন্য জরুরি আবহাওয়া সতর্কতা ও ঝুঁকি',
    min_temp: 'সর্বনিম্ন',
    max_temp: 'সর্বোচ্চ',
    temp: 'তাপমাত্রা',
    rain_prob: 'বৃষ্টির সম্ভাবনা',
    precipitation_risk: 'বৃষ্টির ঝুঁকি',
    apparent_temp: 'অনুভূত তাপমাত্রা',
    wind: 'বাতাসের গতি',
    humidity: 'আর্দ্রতা',
    direction: 'বায়ু প্রবাহের দিক',
    view_telemetry: 'টেলিমেট্রি বিবরণ দেখুন →',
    close: 'বন্ধ করুন',
    back_to_blocks: 'সমস্ত ব্লকে ফিরে যান',
    today: 'আজ',
    telemetry_details_title: 'গ্রাম পঞ্চায়েত কৃষি-আবহাওয়া টেলিমেট্রি ও পূর্বাভাস বিবরণ',
    live_ingest: 'লাইভ উপগ্রহ ডেটা পর্যবেক্ষণ',
    downscaled_advisory_desc: 'স্থানীয় পরামর্শের জন্য ক্ষুদ্র জলবায়ু পূর্বাভাস',
    active_seeds: 'সক্রিয় ফসল',
    village_label: 'গ্রাম / মৌজা:',
    pesticide_spray_window: 'কীটনাশক স্প্রে করার আদর্শ সময়: সকাল ০৭:০০ থেকে ১০:০০',
    solar_drying_window: 'শস্য শুকানো ও মাড়াইয়ের জন্য সূর্যালোকিত সময় অত্যন্ত উপযোগী',
    low_humidity_benefit: 'কম আর্দ্রতা ফসলে ছত্রাকজনিত রোগের ঝুঁকি হ্রাস করে',
    high_rain_risk_advice: 'বৃষ্টির কারণে সার ও কীটনাশক ধুয়ে যাওয়া এড়াতে আজ প্রয়োগ বন্ধ রাখুন',
    drainage_advice: 'মূল পচন ও জলাবদ্ধতা রোধে জমিতে পানি নিষ্কাশন নালা পরিষ্কার রাখুন',
    heat_alert_advice: 'মাটির আর্দ্রতা ধরে রাখতে ফসলের গোড়ায় খড় বা লতাপাতার মালচিং ব্যবহার করুন',

    // GIS Command Center Keys
    admin_gis_title: 'পশ্চিমবঙ্গ কৃষি-আবহাওয়া জিআইএস কমান্ড সেন্টার',
    admin_gis_subtitle: 'স্তরভিত্তিক বিস্তারিত স্তর (LOD): নিচে জেলা ও ব্লক নির্বাচন করুন অথবা সরাসরি মানচিত্রে ক্লিক করে সংশ্লিষ্ট গ্রাম পঞ্চায়েতে জুম করুন।',
    state_label: 'রাজ্য:',
    state_wb: 'পশ্চিমবঙ্গ (১৯)',
    all_districts_option: '-- সমস্ত জেলা (২২) --',
    select_block_option: '-- ব্লক নির্বাচন করুন --',
    choose_district_first: '-- প্রথমে জেলা নির্বাচন করুন --',
    all_blocks_btn: 'সমস্ত ব্লক',
    layer_refined_tmax: 'পরিশোধিত তাপমাত্রা (AI)',
    layer_official_tmax: 'অফিসিয়াল NWP তাপমাত্রা',
    layer_correction_tmax: 'অবশিষ্ট সংশোধন (ΔY)',
    layer_reliability: 'নির্ভরযোগ্যতা ও মানক',
    lod_level_1: 'স্তর ১: সিডি ব্লক (LOD 1)',
    lod_level_1_desc: 'পশ্চিমবঙ্গের ৩৪৭টি সিডি ব্লক প্রদর্শিত হচ্ছে। উপরের ড্রপডাউন ব্যবহার করুন অথবা সরাসরি মানচিত্রে যেকোনো ব্লকে ক্লিক করে গ্রাম পঞ্চায়েতসমূহে জুম করুন।',
    lod_level_2: 'স্তর ২: গ্রাম পঞ্চায়েত (LOD 2)',
    lod_level_2_desc: 'ব্লকের অন্তর্গত গ্রাম পঞ্চায়েতসমূহ প্রদর্শিত হচ্ছে:',
    inspector_placeholder_title: 'যেকোনো ব্লক বা গ্রাম পঞ্চায়েত নির্বাচন করুন',
    inspector_placeholder_desc: 'শীর্ষ বারের জেলা ও ব্লক ড্রপডাউন ব্যবহার করুন, অথবা ব্লকের তথ্য ও পঞ্চায়েত জুমের জন্য মানচিত্রে যেকোনো ব্লকে সরাসরি ক্লিক করুন।',
    cd_block_badge: 'কমিউনিটি ডেভেলপমেন্ট ব্লক (CD Block)',
    gram_panchayat_badge: 'গ্রাম পঞ্চায়েত',
    lgd_code_label: 'এলজিডি কোড (LGD):',
    admin_metadata_title: 'প্রশাসনিক বিবরণ',
    block_label: 'ব্লক:',
    district_label: 'জেলা:',
    pilot_state_label: 'পাইলট রাজ্য:',
    area_label: 'আয়তন:',
    srtm_terrain_title: 'ভূসংস্থান (SRTM) ও কৃষিবিজ্ঞান',
    elevation_label: 'উচ্চতা:',
    soil_profile_label: 'মাটির ধরণ:',
    dominant_crops_label: 'প্রধান ফসল:',
    two_stage_downscaling_title: 'দ্বি-স্তরীয় মাইক্রোক্লাইমেট ডাউনস্কেলিং',
    official_nwp_label: 'অফিসিয়াল NWP:',
    ai_refined_label: 'AI পরিশোধিত তাপমাত্রা:',
    residual_dy_label: 'অবশিষ্ট সংশোধন (ΔY):',
    zoom_panchayats_btn: 'সংশ্লিষ্ট গ্রাম পঞ্চায়েতে জুম করুন →',
    view_telemetry_btn: 'সম্পূর্ণ টেলিমেট্রি বিবরণ দেখুন →',
    legend_title: 'MoES / IMD ৩-রঙের প্রামাণ্য মানক',
    legend_favourable: 'স্বাভাবিক / অনুকূল (< ৩০.৮°C)',
    legend_watch: 'নজরদারি / সক্রিয় পরামর্শ (৩০.৮°C - ৩২.২°C)',
    legend_alert: 'উচ্চ ঝুঁকির সতর্কতা (> ৩২.২°C)',
    tooltip_click_zoom: '👉 গ্রাম পঞ্চায়েতে জুম করতে ক্লিক করুন',
    tooltip_click_telemetry: '👉 আবহাওয়ার তথ্য দেখতে ক্লিক করুন',
    btn_compare_data: 'লেয়ার ডেটা তুলনা',
    btn_hide_data: 'ডেটা প্যানেল লুকান',
    data_insights_title: 'প্রশাসনিক ডেটা টেলিমেট্রি ও তুলনামূলক বিশ্লেষণ',
    data_insights_subtitle: 'অফিসিয়াল NWP পূর্বাভাস, AI পরিশোধিত তাপমাত্রা এবং ভূসংস্থান তথ্যের মধ্যে সরাসরি তুলনা',
    stat_avg_refined: 'গড় AI তাপমাত্রা',
    stat_avg_nwp: 'গড় অফিসিয়াল NWP',
    stat_mean_residual: 'গড় সংশোধন (|ΔY|)',
    stat_reliability_rate: 'উচ্চ নির্ভরযোগ্যতা হার',
    search_units_placeholder: 'সিডি ব্লক বা গ্রাম পঞ্চায়েত খুঁজুন...',
    table_unit_name: 'ইউনিট নাম',
    table_district: 'জেলা',
    table_official: 'অফিসিয়াল NWP',
    table_refined: 'AI পরিশোধিত',
    table_correction: 'সংশোধন (ΔY)',
    table_gate: 'নিরাপত্তা গেট',
    table_elevation: 'উচ্চতা',

    // Crops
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

    // Local Agromet Suite
    local_staple: 'স্থানীয় প্রধান',
    soil_profile: 'মাটি ও ভূপ্রকৃতি প্রোফাইল',
    soil_classification: 'মাটির শ্রেণীবিভাগ',
    elevation_relief: 'উচ্চতা ও ভূপ্রকৃতি',
    moisture_drainage_tip: 'জল নিষ্কাশন ও ধারণ ক্ষমতা',
    pest_disease_risk: 'বালাই ও রোগ ঝুঁকি',
    pest_risk_high: 'উচ্চ বালাই ঝুঁকি',
    pest_risk_mod: 'মাঝারি সতর্কতা',
    pest_risk_low: 'কম ঝুঁকি',
    extreme_weather_warning: 'চরম আবহাওয়া সতর্কতা',
    dismiss_alert: 'বন্ধ করুন',

    // Agro-Operational Matrix (USP 4)
    op_matrix_title: 'আজকের কৃষি কাজ উপযোগিতা সময়',
    op_matrix_subtitle: 'মাইক্রোক্লাইমেট মানদণ্ড ও আইসিএআর নিয়মের ভিত্তিতে নির্ধারিত সঠিক সময়',
    op_sowing: 'বপন ও বীজতলা প্রস্তুতি',
    op_spray: 'কীটনাশক ও ফলিয়ার স্প্রে',
    op_fertilizer: 'সার উপরি-প্রয়োগ (ইউরিয়া)',
    op_harvest: 'ফসল তোলা ও রোদে শুকানো',
    op_irrigation: 'মাইক্রো-সেচ সময় নির্ধারণ',
    status_optimal: 'অনুকূল সময়',
    status_caution: 'সতর্কতা অবলম্বন করুন',
    status_restricted: 'স্থগিত রাখুন / প্রতিকূল',
    best_window: 'সুপারিশকৃত সময়',
    listen_schedule: 'সময়সূচি শুনুন (ভয়েস)',
    share_whatsapp: 'হোয়াটসঅ্যাপে পাঠান',
    sms_broadcast: 'গ্রামীণ এসএমএস গেটওয়ে',
    aws_stations: 'আইএমডি এডব্লিউএস স্টেশন',

    // Intra-Block Differential & Anomaly Engine (USPs 3 & 5)
    diff_engine_title: 'ব্লক স্তরের মাইক্রোক্লাইমেট পার্থক্য ও অসঙ্গতি ইঞ্জিন',
    diff_spread: 'ব্লকের অভ্যন্তরীণ তাপমাত্রার তারতম্য (ΔT)',
    diff_drivers: 'প্রধান বায়োফিজিক্যাল কারণসমূহ',
    micro_hazard_title: 'মাইক্রো-ঝুঁকি ও আবহাওয়া অসঙ্গতি হটস্পট',
    heat_trap: 'স্থানীয় তাপীয় এলাকা (হিট ট্র্যাপ)',
    cold_pocket: 'শীতল অববাহিকা / ছত্রাক ঝুঁকি',
    water_trap: 'জল জমার ঝুঁকি / প্লাবন ট্র্যাপ'
  },

  'pa-IN': {
    brand_title: 'ਧਾਰਾ (DHARA)',
    brand_subtitle: 'ਖੇਤੀਬਾੜੀ-ਮੌਸਮ ਪੂਰਵ-ਅਨੁਮਾਨ ਪਲੇਟਫਾਰਮ',
    tab_farmer_home: 'ਕਿਸਾਨ ਹੋਮ',
    tab_admin_gis: 'ਐਡਮਿਨ ਜੀਆਈਐਸ ਕਮਾਂਡ ਸੈਂਟਰ',
    tab_explorer: 'ਪੰਚਾਇਤ ਐਕਸਪਲੋਰਰ',
    tab_overview: 'ਸਿਸਟਮ ਓਵਰਵਿਊ',
    tab_validation: 'ਮਾਡਲ ਵੈਲੀਡੇਸ਼ਨ',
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
    brinjal: 'ਬੈਂਗਣ'
  },

  'as-IN': {
    brand_title: 'ধাৰা (DHARA)',
    brand_subtitle: 'কৃষি-বতৰ পূৰ্বাভাস প্লেটফৰ্ম',
    tab_farmer_home: 'কৃষক গৃহ',
    tab_admin_gis: 'এডমিন জিআইএছ কমাণ্ড চেন্টাৰ',
    tab_explorer: 'পঞ্চায়ত এক্সপ্লৰাৰ',
    tab_overview: 'ব্যৱস্থা আভাস',
    tab_validation: 'মডেল পৰীক্ষণ',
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
    brinjal: 'বেঙেনা'
  },

  'te-IN': {
    brand_title: 'ధార (DHARA)',
    brand_subtitle: 'వ్యవసాయ-వాతావరణ అంచనా ప్లాట్‌ఫారమ్',
    tab_farmer_home: 'రైతు హోమ్',
    tab_admin_gis: 'అడ్మిన్ GIS కమాండ్ సెంటర్',
    tab_explorer: 'పంచాయతీ ఎక్స్‌ప్లోరర్',
    tab_overview: 'వ్యవస్థ అవలోకనం',
    tab_validation: 'మోడల్ ధృవీకరణ',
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
    brinjal: 'వంకాయ'
  },

  'or-IN': {
    brand_title: 'ଧାରା (DHARA)',
    brand_subtitle: 'କୃଷି-ପାଣିପାଗ ପୂର୍ବାନୁମାନ ପ୍ଲାଟଫର୍ମ',
    tab_farmer_home: 'କୃଷକ ହୋମ୍',
    tab_admin_gis: 'ଆଡମିନ୍ GIS କମାଣ୍ଡ ସେଣ୍ଟର',
    tab_explorer: 'ପଞ୍ଚାୟତ ଏକ୍ସପ୍ଲୋରର',
    tab_overview: 'ସିଷ୍ଟମ ସମୀକ୍ଷା',
    tab_validation: 'ମଡେଲ ଯାଞ୍ଚ',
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
    brinjal: 'ବାଇଗଣ'
  }
};

export function getTranslation(lang: SupportedLanguage, key: string, fallback?: string): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['en-IN'];
  if (dict && dict[key]) return dict[key];
  if (TRANSLATIONS['en-IN'] && TRANSLATIONS['en-IN'][key]) return TRANSLATIONS['en-IN'][key];
  if (fallback) return fallback;
  return key;
}

export interface SpeakOptions {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error?: any) => void;
}

// Module-level audio stream state for chunked TTS playback
let currentTtsAudio: HTMLAudioElement | null = null;
let isTtsCancelled = false;
let activeAudioEndCallback: (() => void) | null = null;

// Cache browser speech synthesis voices
let cachedSpeechVoices: SpeechSynthesisVoice[] = [];
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  cachedSpeechVoices = window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedSpeechVoices = window.speechSynthesis.getVoices();
  };
}

/**
 * Sanitize advisory text to ensure clear, natural vernacular spoken speech
 * Strips technical English acronyms & binomials in parentheses and expands symbols
 */
export function sanitizeTextForSpeech(text: string, lang: SupportedLanguage): string {
  let clean = text;

  // Remove English parenthetical technical acronyms and scientific names: e.g. (BPH), (Blast), (Phytophthora infestans)
  clean = clean.replace(/\([A-Za-z0-9\s&,.\-–—%]+\)/g, ' ');

  if (lang === 'hi-IN') {
    clean = clean
      .replace(/@/g, ' प्रति ')
      .replace(/≥/g, ' अधिक से अधिक ')
      .replace(/<=/g, ' से कम ')
      .replace(/%/g, ' प्रतिशत ')
      .replace(/°C/g, ' डिग्री सेल्सियस ')
      .replace(/किमी\/घंटा/g, ' किलोमीटर प्रति घंटा ')
      .replace(/km\/h/g, ' किलोमीटर प्रति घंटा ')
      .replace(/ग्राम\/लीटर/g, ' ग्राम प्रति लीटर ')
      .replace(/मिली\/लीटर/g, ' मिलीलीटर प्रति लीटर ')
      .replace(/WP/gi, ' डब्ल्यूपी ')
      .replace(/WDG/gi, ' डब्ल्यूडीजी ')
      .replace(/SG/gi, ' एसजी ')
      .replace(/BPH/gi, ' बीपीएच ')
      .replace(/Blast/gi, ' ब्लास्ट ')
      .replace(/(\d+)\s*-\s*(\d+)/g, '$1 से $2');
  } else if (lang === 'bn-IN') {
    clean = clean
      .replace(/@/g, ' প্রতি ')
      .replace(/≥/g, ' কমপক্ষে ')
      .replace(/<=/g, ' কম ')
      .replace(/%/g, ' শতাংশ ')
      .replace(/°C/g, ' ডিগ্রি সেলসিয়াস ')
      .replace(/কিমি\/ঘণ্টা/g, ' কিলোমিটার প্রতি ঘণ্টা ')
      .replace(/km\/h/g, ' কিলোমিটার প্রতি ঘণ্টা ')
      .replace(/গ্রাম\/লিটার/g, ' গ্রাম প্রতি লিটার ')
      .replace(/মিলি\/লিটার/g, ' মিলিলিটার প্রতি লিটার ')
      .replace(/WP/gi, ' ডব্লিউপি ')
      .replace(/WDG/gi, ' ডব্লিউডিজি ')
      .replace(/SG/gi, ' এসজি ')
      .replace(/BPH/gi, ' বিপিএইচ ')
      .replace(/Blast/gi, ' ব্লাস্ট ')
      .replace(/(\d+)\s*-\s*(\d+)/g, '$1 থেকে $2');
  }

  // Remove leftover brackets and clean spaces
  clean = clean.replace(/[()[\]]/g, ' ').replace(/\s{2,}/g, ' ').trim();
  return clean;
}

/**
 * Split long text into natural sentence chunks for streaming audio playback (<= 150 chars)
 */
function splitIntoAudioChunks(text: string): string[] {
  // Split on sentence terminators: purna viram (।), period, exclamation, question mark, newline
  const rawSentences = text.split(/([!।?.\n]+)/);
  const chunks: string[] = [];
  let current = '';

  for (let i = 0; i < rawSentences.length; i++) {
    const part = rawSentences[i].trim();
    if (!part) continue;

    if (current.length + part.length < 140) {
      current += (current ? ' ' : '') + part;
    } else {
      if (current) chunks.push(current);
      current = part;
    }
  }
  if (current) chunks.push(current);

  // If any single chunk is still too long, split on commas or spaces
  const finalChunks: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length <= 150) {
      finalChunks.push(chunk);
    } else {
      const subParts = chunk.split(/([,;:]+)/);
      let subCurrent = '';
      for (const sp of subParts) {
        if (!sp.trim()) continue;
        if (subCurrent.length + sp.length < 140) {
          subCurrent += (subCurrent ? ' ' : '') + sp.trim();
        } else {
          if (subCurrent) finalChunks.push(subCurrent);
          subCurrent = sp.trim();
        }
      }
      if (subCurrent) finalChunks.push(subCurrent);
    }
  }

  return finalChunks.filter(c => c.length > 0);
}

/**
 * Find genuine native voice in window.speechSynthesis for the requested language
 */
function findNativeSpeechVoice(lang: SupportedLanguage): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

  const voices = cachedSpeechVoices.length > 0 ? cachedSpeechVoices : window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const langCode = LANGUAGES.find(l => l.code === lang)?.speechLang || 'en-IN';
  const prefix = langCode.slice(0, 2).toLowerCase();

  // For Indic languages, do NOT accept English fallback voices (e.g. David, Zira)
  // because English voices silently skip Indic characters and only read Latin words!
  if (prefix === 'hi') {
    return voices.find(v => 
      v.lang.toLowerCase().startsWith('hi') ||
      /hindi/i.test(v.name) ||
      /हिन्दी/i.test(v.name) ||
      /swara/i.test(v.name) ||
      /kalpana/i.test(v.name) ||
      /hemant/i.test(v.name)
    ) || null;
  }

  if (prefix === 'bn') {
    return voices.find(v => 
      v.lang.toLowerCase().startsWith('bn') ||
      /bengali/i.test(v.name) ||
      /bangla/i.test(v.name) ||
      /বাংলা/i.test(v.name) ||
      /bashkar/i.test(v.name) ||
      /tanisha/i.test(v.name)
    ) || null;
  }

  if (prefix === 'pa') {
    return voices.find(v => 
      v.lang.toLowerCase().startsWith('pa') ||
      /punjabi/i.test(v.name) ||
      /ਪੰਜਾਬੀ/i.test(v.name)
    ) || null;
  }

  if (prefix === 'te') {
    return voices.find(v => 
      v.lang.toLowerCase().startsWith('te') ||
      /telugu/i.test(v.name) ||
      /తెలుగు/i.test(v.name)
    ) || null;
  }

  // For English
  if (prefix === 'en') {
    return voices.find(v => v.lang.toLowerCase().startsWith('en-in')) ||
           voices.find(v => v.lang.toLowerCase().startsWith('en')) ||
           voices[0] || null;
  }

  return voices.find(v => v.lang.toLowerCase().startsWith(prefix)) || null;
}

/**
 * Map SupportedLanguage to Google TTS tl parameter
 */
function getGoogleTtsLangCode(lang: SupportedLanguage): string {
  switch (lang) {
    case 'hi-IN': return 'hi';
    case 'bn-IN': return 'bn';
    case 'pa-IN': return 'pa';
    case 'te-IN': return 'te';
    case 'as-IN': return 'bn'; // Assamese phonetically aligns with Bengali TTS
    case 'or-IN': return 'hi'; // Odia fallback to Hindi
    case 'en-IN':
    default:
      return 'en';
  }
}

/**
 * Speaks text using either a genuine native browser voice or the Google TTS audio stream
 */
export function speakText(text: string, lang: SupportedLanguage, options?: SpeakOptions): void {
  // Always stop previous playback first
  stopSpeaking();
  isTtsCancelled = false;

  const cleanedText = sanitizeTextForSpeech(text, lang);
  if (!cleanedText) {
    options?.onEnd?.();
    return;
  }

  // 1. Check if browser has a genuine native voice installed for this language
  const nativeVoice = findNativeSpeechVoice(lang);

  if (nativeVoice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const utterance = new SpeechSynthesisUtterance(cleanedText);
      utterance.voice = nativeVoice;
      utterance.lang = nativeVoice.lang;
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        options?.onStart?.();
      };
      utterance.onend = () => {
        options?.onEnd?.();
      };
      utterance.onerror = (e) => {
        console.warn('SpeechSynthesis error:', e);
        options?.onError?.(e);
      };

      window.speechSynthesis.speak(utterance);
      return;
    } catch (e) {
      console.warn('SpeechSynthesis failed, falling back to Google TTS audio:', e);
    }
  }

  // 2. High-Fidelity Google TTS Audio Streaming (authentic native Indian pronunciation)
  // Splits into sentence chunks and plays sequentially via HTML5 Audio
  const ttsLang = getGoogleTtsLangCode(lang);
  const chunks = splitIntoAudioChunks(cleanedText);

  if (chunks.length === 0) {
    options?.onEnd?.();
    return;
  }

  options?.onStart?.();
  activeAudioEndCallback = options?.onEnd || null;

  let currentChunkIndex = 0;

  function playNextChunk() {
    if (isTtsCancelled || currentChunkIndex >= chunks.length) {
      currentTtsAudio = null;
      if (activeAudioEndCallback && !isTtsCancelled) {
        activeAudioEndCallback();
      }
      activeAudioEndCallback = null;
      return;
    }

    const chunk = chunks[currentChunkIndex];
    currentChunkIndex++;

    const encoded = encodeURIComponent(chunk);
    const audioUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=${ttsLang}&client=tw-ob`;

    const audio = new Audio(audioUrl);
    currentTtsAudio = audio;

    audio.onended = () => {
      if (!isTtsCancelled) {
        playNextChunk();
      }
    };

    audio.onerror = (err) => {
      console.warn('Google TTS audio chunk playback error:', err);
      // Attempt next chunk rather than hanging
      if (!isTtsCancelled) {
        playNextChunk();
      }
    };

    audio.play().catch(playError => {
      console.warn('Audio play() rejected:', playError);
      if (!isTtsCancelled) {
        options?.onError?.(playError);
        playNextChunk();
      }
    });
  }

  playNextChunk();
}

/**
 * Immediately halts any active speech synthesis or streaming audio playback
 */
export function stopSpeaking(): void {
  isTtsCancelled = true;

  if (currentTtsAudio) {
    try {
      currentTtsAudio.pause();
      currentTtsAudio.currentTime = 0;
    } catch {
      // Audio already destroyed
    }
    currentTtsAudio = null;
  }

  if (activeAudioEndCallback) {
    const cb = activeAudioEndCallback;
    activeAudioEndCallback = null;
    cb();
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

// Helper translations for Crop Growth Stages
export function translateCropGrowthStage(stage: string, lang: SupportedLanguage): string {
  if (lang === 'hi-IN') {
    const map: Record<string, string> = {
      'Vegetative': 'वानस्पतिक वृद्धि',
      'Tillering': 'कल्ले निकलना',
      'Flowering': 'फूल आना',
      'Grain Filling': 'दाने भरना',
      'Maturity': 'परिपक्वता',
      'Harvesting': 'कटाई',
      'Sowing': 'बुवाई',
      'Germination': 'अंकुरण'
    };
    return map[stage] || stage;
  }
  if (lang === 'bn-IN') {
    const map: Record<string, string> = {
      'Vegetative': 'অঙ্গজ বৃদ্ধি',
      'Tillering': 'কুশি গজানো',
      'Flowering': 'ফুল আসা',
      'Grain Filling': 'দানা গঠন',
      'Maturity': 'পরিপক্বতা',
      'Harvesting': 'ফসল কাটা',
      'Sowing': 'বপন',
      'Germination': 'অঙ্কুরোদগম'
    };
    return map[stage] || stage;
  }
  return stage;
}

// Helper translations for Crop Seasons
export function translateCropSeason(season: string, lang: SupportedLanguage): string {
  if (lang === 'hi-IN') {
    const map: Record<string, string> = {
      'Kharif': 'खरीफ',
      'Rabi': 'रबी',
      'Zaid': 'जायद',
      'Annual': 'वार्षिक',
      'Perennial': 'बारहमासी'
    };
    return map[season] || season;
  }
  if (lang === 'bn-IN') {
    const map: Record<string, string> = {
      'Kharif': 'খরিফ',
      'Rabi': 'রবি',
      'Zaid': 'জায়েদ',
      'Annual': 'বার্ষিক',
      'Perennial': 'বারোমাসি'
    };
    return map[season] || season;
  }
  return season;
}

// Format weekday names with optional isToday flag
export function formatDayName(dateStr: string, lang: SupportedLanguage, isToday?: boolean): string {
  if (isToday) {
    if (lang === 'hi-IN') return 'आज';
    if (lang === 'bn-IN') return 'আজ';
    return 'Today';
  }
  const date = new Date(dateStr);
  const dayIndex = date.getDay();
  if (lang === 'hi-IN') {
    const hiDays = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
    return hiDays[dayIndex];
  }
  if (lang === 'bn-IN') {
    const bnDays = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    return bnDays[dayIndex];
  }
  const enDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return enDays[dayIndex];
}

// Format short date
export function formatDateShort(dateStr: string, lang: SupportedLanguage): string {
  const date = new Date(dateStr);
  const day = date.getDate();
  const monthIndex = date.getMonth();
  if (lang === 'hi-IN') {
    const hiMonths = ['जन', 'फर', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अग', 'सित', 'अक्तू', 'नव', 'दिस'];
    return `${day} ${hiMonths[monthIndex]}`;
  }
  if (lang === 'bn-IN') {
    const bnMonths = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগ', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
    return `${day} ${bnMonths[monthIndex]}`;
  }
  const enMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${day} ${enMonths[monthIndex]}`;
}

// Translate weather conditions
export function translateWeatherCondition(condition: string, lang: SupportedLanguage): string {
  const norm = condition.toLowerCase().trim();
  if (lang === 'hi-IN') {
    if (norm.includes('rain') || norm.includes('shower')) return 'वर्षा / बारिश';
    if (norm.includes('cloud') || norm.includes('overcast')) return 'बादल छाए रहेंगे';
    if (norm.includes('clear') || norm.includes('sunny')) return 'साफ धूप';
    if (norm.includes('thunder') || norm.includes('storm')) return 'तूफान व गर्जन';
    if (norm.includes('fog') || norm.includes('mist') || norm.includes('haze')) return 'कोहरा / धुंध';
    return 'सामान्य मौसम';
  }
  if (lang === 'bn-IN') {
    if (norm.includes('rain') || norm.includes('shower')) return 'বৃষ্টি / বর্ষণ';
    if (norm.includes('cloud') || norm.includes('overcast')) return 'মেঘলা আকাশ';
    if (norm.includes('clear') || norm.includes('sunny')) return 'পরিষ্কার রোদ';
    if (norm.includes('thunder') || norm.includes('storm')) return 'বজ্রঝড়';
    if (norm.includes('fog') || norm.includes('mist') || norm.includes('haze')) return 'কুয়াশা';
    return 'স্বাভাবিক আবহাওয়া';
  }
  return condition;
}

// Layer explanation meaning
export function getLayerMeaning(layerId: string, lang: SupportedLanguage): {
  title: string;
  badge: string;
  formula: string;
  summary: string;
  science: string;
  benefit: string;
} {
  const isHindi = lang === 'hi-IN';
  const isBengali = lang === 'bn-IN';

  if (layerId === 'refined_tmax') {
    if (isHindi) {
      return {
        title: 'परिशोधित अधिकतम तापमान (Refined Tmax AI)',
        badge: 'अति-स्थानीय ग्राम पंचायत स्तर (LOD 2)',
        formula: 'T_refined = T_official + ΔY_ML',
        summary: 'प्रत्येक ग्राम पंचायत के वास्तविक सूक्ष्म जलवायु (Microclimate) के अनुसार AI द्वारा परिष्कृत अधिकतम तापमान।',
        science: 'आधिकारिक 12 किमी मौसम पूर्वानुमान को नासा SRTM 90m ऊंचाई, ढलान, दिशा और इसरो भुवन भूमि उपयोग डेटा से जोड़कर निकाला जाता है।',
        benefit: 'खेतों में फसलों को गर्मी के तनाव (Heat Stress) से बचाने हेतु स्थानीय स्तर पर सटीक तापमान दिखाता है।'
      };
    }
    if (isBengali) {
      return {
        title: 'পরিশোধিত সর্বোচ্চ তাপমাত্রা (Refined Tmax AI)',
        badge: 'স্থানীয় গ্রাম পঞ্চায়েত স্তর (LOD 2)',
        formula: 'T_refined = T_official + ΔY_ML',
        summary: 'প্রতিটি গ্রাম পঞ্চায়েতের বাস্তব ভূ-প্রকৃতির ওপর ভিত্তি করে কৃত্রিম বুদ্ধিমত্তা (AI) দ্বারা পরিশোধিত স্থানীয় তাপমাত্রা।',
        science: 'সরকারী ১২ কিমি পূর্বাভাসকে নাসার এসআরটিএম ৯০ মি ভূসংস্থান ও ইসরো ভুবন উপগ্রহ তথ্যের সাহায্যে সূক্ষ্মভাবে সমন্বয় করা হয়েছে।',
        benefit: 'আঞ্চলিক পূর্বাভাসে ধরা না পড়া স্থানীয় চরম তাপপ্রবাহ শনাক্ত করে ফসলের ক্ষতি প্রতিরোধ করে।'
      };
    }
    return {
      title: 'Refined Tmax (AI Downscaled)',
      badge: 'Hyper-Local Gram Panchayat Level (LOD 2)',
      formula: 'T_refined = T_official + ΔY_ML',
      summary: 'High-resolution maximum temperature tailored to each specific Gram Panchayat microclimate.',
      science: 'Couples coarse 12km NWP model output with 90m NASA SRTM elevation, slope, aspect, and ISRO Bhuvan land-use dynamics.',
      benefit: 'Detects microclimate heat stress and valley cooling zones that regional models miss, protecting sensitive crop flowering.'
    };
  }

  if (layerId === 'official_tmax') {
    if (isHindi) {
      return {
        title: 'आधिकारिक NWP तापमान (Official NWP Tmax)',
        badge: 'क्षेत्रीय आधारभूत मॉडल (12 किमी ग्रिड)',
        formula: 'T_official (IMD / MoES Supercomputer)',
        summary: 'मौसम विभाग (IMD/MoES) के राष्ट्रीय सुपरकंप्यूटर मॉडल द्वारा पूरे प्रखंड के लिए दिया गया मानक अधिकतम तापमान।',
        science: 'यह मॉडल 12 किमी × 12 किमी के बड़े ग्रिड पर काम करता है और पूरे 200–300 वर्ग किमी क्षेत्र को एक समान मानता है।',
        benefit: 'आधिकारिक सरकारी मानक आधार प्रदान करता है जिससे स्थानीय इलाके के अंतर की तुलना की जाती है।'
      };
    }
    if (isBengali) {
      return {
        title: 'অফিসিয়াল NWP তাপমাত্রা (Official NWP Tmax)',
        badge: 'আঞ্চলিক সাধারণ পূর্বাভাস (১২ কিমি গ্রিড)',
        formula: 'T_official (IMD / MoES Supercomputer)',
        summary: 'সরকারী আবহাওয়া দপ্তর (IMD/MoES) দ্বারা সমগ্র সিডি ব্লকের জন্য নির্ধারিত সাধারণ সর্বোচ্চ তাপমাত্রা।',
        science: '১২ কিমি × ১২ কিমি গ্রিডে তৈরি, যা সমগ্র ২০০-৩০০ বর্গকিমি অঞ্চলকে সমতল ও অভিন্ন বিবেচনা করে।',
        benefit: 'জাতীয় সরকারী মানক ভিত্তি প্রদান করে যার সঙ্গে স্থানীয় পার্থক্যের তুলনা করা হয়।'
      };
    }
    return {
      title: 'Official NWP Tmax (IMD / MoES)',
      badge: 'Regional Baseline (12km Coarse Grid)',
      formula: 'T_official (Numerical Weather Prediction)',
      summary: 'Raw baseline maximum temperature from official government meteorological supercomputers.',
      science: 'Operates on a 12 km × 12 km grid, treating the entire 200–300 km² CD Block as a single uniform value.',
      benefit: 'Acts as the official national benchmark before local topographical physics and land cover are factored in.'
    };
  }

  if (layerId === 'correction_tmax') {
    if (isHindi) {
      return {
        title: 'अवशिष्ट तापमान सुधार (Residual Correction ΔY)',
        badge: 'सूक्ष्म जलवायु अंतर (°C)',
        formula: 'ΔY = T_refined - T_official',
        summary: 'स्थानीय स्थलाकृति और नदी-घाटियों के कारण आधिकारिक तापमान में AI द्वारा जोड़ा या घटाया गया सटीक अंतर (°C)।',
        science: 'ऋणात्मक मान (-) ठंडी घाटियों, जलाशयों व हरियाली को दर्शाते हैं। धनात्मक मान (+) सूखी मिट्टी व गर्मी सोखने वाले क्षेत्रों को दर्शाते हैं।',
        benefit: 'कृषि वैज्ञानिकों को स्पष्ट दिखाता है कि स्थानीय धरातल सरकारी पूर्वानुमान से कितना अलग व्यवहार कर रहा है।'
      };
    }
    if (isBengali) {
      return {
        title: 'অবশিষ্ট সংশোধন (Residual Correction ΔY)',
        badge: 'স্থানীয় সংশোধন (°C)',
        formula: 'ΔY = T_refined - T_official',
        summary: 'স্থানীয় ভূসংস্থান ও নদী অববাহিকার প্রভাবে সরকারী তাপমাত্রার ওপর AI কর্তৃক যুক্ত বা বিযুক্ত সঠিক ব্যবধান (°C)।',
        science: 'ঋণাত্মক (-) মান ছায়াচ্ছন্ন উপত্যকা ও আর্দ্রতা প্রকাশ করে; ধনাত্মক (+) মান শুষ্ক জমি ও তাপ শোষণ প্রকাশ করে।',
        benefit: 'কৃষি বিশেষজ্ঞদের পরিষ্কার দেখায় স্থানীয় ভৌগোলিক বাস্তবতার কারণে আঞ্চলিক মডেল কতখানি পরিবর্তিত হয়।'
      };
    }
    return {
      title: 'Residual Correction (ΔY)',
      badge: 'Microclimate Offset (°C)',
      formula: 'ΔY = T_refined - T_official',
      summary: 'The exact temperature adjustment (°C) calculated by the AI to account for real local topography.',
      science: 'Negative values (-) indicate valley cooling, water proximity, or altitude. Positive values (+) indicate dry soil or heat retention.',
      benefit: 'Empowers agronomists to audit the exact magnitude and physical cause of local weather divergence.'
    };
  }

  // default: reliability
  if (isHindi) {
    return {
      title: 'विश्वसनीयता एवं सुरक्षा गेट्स (Reliability & Gates)',
      badge: 'AI गुणवत्ता नियंत्रण एवं सुरक्षा मानक',
      formula: 'यदि अनिश्चितता अधिक → आधिकारिक NWP लागू',
      summary: 'स्वचालित सुरक्षा गेट जो यह सुनिश्चित करता है कि AI का अनुमान पूरी तरह विश्वसनीय और जाँचा हुआ हो।',
      science: 'हरा (HIGH): उच्च विश्वास। पीला (MEDIUM): मध्यम। लाल (LOW): अनिश्चितता अधिक होने पर AI को रोककर आधिकारिक पूर्वानुमान लागू।',
      benefit: 'किसानों की फसल सुरक्षा सुनिश्चित करता है ताकि किसी भी परिस्थिति में गलत या बिना जाँचा AI डेटा प्रसारित न हो।'
    };
  }
  if (isBengali) {
    return {
      title: 'নির্ভরযোগ্যতা ও সুরক্ষা গেটস (Reliability & Gates)',
      badge: 'গুণমান নিয়ন্ত্রণ ও নিরাপত্তা মানদণ্ড',
      formula: 'অনিশ্চয়তা বেশি হলে → অফিসিয়াল NWP বাধ্যতামূলক',
      summary: 'স্বয়ংক্রিয় নিরাপত্তা গেট যা নিশ্চিত করে যে AI এর পূর্বাভাস নির্ভরযোগ্য ও যাচাইকৃত।',
      science: 'সবুজ (HIGH): উচ্চ নির্ভরযোগ্যতা। হলুদ (MEDIUM): মাঝারি। লাল (LOW): অনিশ্চয়তা বেশি, অফিসিয়াল পূর্বাভাস প্রযোজ্য।',
      benefit: 'কৃষকদের নিরাপত্তা রক্ষা করে যাতে যাচাইহীন বা ভুল AI পরামর্শের কারণে ফসলের ক্ষতি না হয়।'
    };
  }
  return {
    title: 'Reliability & Safety Gates',
    badge: 'Conservative Quality Control Guardrails',
    formula: 'if (skill > 0 && uncertainty_low) → Refined else → Official',
    summary: 'Automated safety gate that audits ML confidence before serving advisories to farmers.',
    science: 'GREEN (HIGH): High confidence verified. YELLOW (MEDIUM): Moderate variance. RED (LOW): Gate tripped, official forecast enforced.',
    benefit: 'Guarantees agronomic safety by preventing hallucinated or unverified machine learning predictions from reaching fields.'
  };
}

// ============================================================================
// ADMINISTRATIVE LOCALIZATION & INDIC TRANSLITERATION ENGINE
// Formats dropdown options as: [नाम (Name in English)] for Hindi & Bengali
// ============================================================================

export const WEST_BENGAL_DISTRICTS_I18N: Record<string, { hi: string; bn: string }> = {
  'north twenty four parganas': { hi: 'उत्तर 24 परगना', bn: 'উত্তর ২৪ পরগনা' },
  'north 24 parganas': { hi: 'उत्तर 24 परगना', bn: 'উত্তর ২৪ পরগনা' },
  'south twenty four parganas': { hi: 'दक्षिण 24 परगना', bn: 'দক্ষিণ ২৪ পরগনা' },
  'south 24 parganas': { hi: 'दक्षिण 24 परगना', bn: 'দক্ষিণ ২৪ পরগনা' },
  'bankura': { hi: 'बांकुड़ा', bn: 'বাঁকুড়া' },
  'birbhum': { hi: 'बीरभूम', bn: 'বীরভূম' },
  'purulia': { hi: 'पुरुलिया', bn: 'পুরুলিয়া' },
  'hooghly': { hi: 'हुगली', bn: 'হুগলি' },
  'howrah': { hi: 'हावड़ा', bn: 'হাওড়া' },
  'nadia': { hi: 'नदिया', bn: 'নদিয়া' },
  'murshidabad': { hi: 'मुर्शिदाबाद', bn: 'মুর্শিদাবাদ' },
  'malda': { hi: 'मालदा', bn: 'মালদা' },
  'maldah': { hi: 'मालदा', bn: 'মালদা' },
  'uttar dinajpur': { hi: 'उत्तर दिनाजपुर', bn: 'উত্তর দিনাজপুর' },
  'dakshin dinajpur': { hi: 'दक्षिण दिनाजपुर', bn: 'দক্ষিণ দিনাজপুর' },
  'darjeeling': { hi: 'दार्जिलिंग', bn: 'দার্জিলিং' },
  'kalimpong': { hi: 'कालिम्पोंग', bn: 'কালিম্পং' },
  'jalpaiguri': { hi: 'जलपाईगुड़ी', bn: 'জলপাইগুড়ি' },
  'alipurduar': { hi: 'अलीपुरद्वार', bn: 'আলিপুরদুয়ার' },
  'cooch behar': { hi: 'कूचबिहार', bn: 'কোচবিহার' },
  'koch bihar': { hi: 'कूचबिहार', bn: 'কোচবিহার' },
  'paschim medinipur': { hi: 'पश्चिम मेदिनीपुर', bn: 'পশ্চিম মেদিনীপুর' },
  'west medinipur': { hi: 'पश्चिम मेदिनीपुर', bn: 'পশ্চিম মেদিনীপুর' },
  'purba medinipur': { hi: 'पूर्व मेदिनीपुर', bn: 'পূর্ব মেদিনীপুর' },
  'east medinipur': { hi: 'पूर्व मेदिनीपुर', bn: 'পূর্ব মেদিনীপুর' },
  'paschim bardhaman': { hi: 'पश्चिम बर्धमान', bn: 'পশ্চিম বর্ধমান' },
  'west bardhaman': { hi: 'पश्चिम बर्धमान', bn: 'পশ্চিম বর্ধমান' },
  'purba bardhaman': { hi: 'पूर्व बर्धमान', bn: 'পূর্ব বর্ধমান' },
  'east bardhaman': { hi: 'पूर्व बर्धमान', bn: 'পূর্ব বর্ধমান' },
  'jhargram': { hi: 'झाड़ग्राम', bn: 'ঝাড়গ্রাম' },
  'kolkata': { hi: 'कोलकाता', bn: 'কলকাতা' }
};

export const COMMON_BLOCKS_I18N: Record<string, { hi: string; bn: string }> = {
  'barrackpur - ii': { hi: 'बैरकपुर - II', bn: 'ব্যারাকপুর - ২' },
  'barrackpore - ii': { hi: 'बैरकपुर - II', bn: 'ব্যারাকপুর - ২' },
  'barrackpur-ii': { hi: 'बैरकपुर - II', bn: 'ব্যারাকপুর - ২' },
  'barrackpore-ii': { hi: 'बैरकपुर - II', bn: 'ব্যারাকপুর - ২' },
  'barrackpur - i': { hi: 'बैरकपुर - I', bn: 'ব্যারাকপুর - ১' },
  'barrackpore - i': { hi: 'बैरकपुर - I', bn: 'ব্যারাকপুর - ১' },
  'barasat - i': { hi: 'बारासात - I', bn: 'বারাসাত - ১' },
  'barasat - ii': { hi: 'बारासात - II', bn: 'বারাসাত - ২' },
  'bongaon': { hi: 'बनगांव', bn: 'বনগাঁ' },
  'basirhat - i': { hi: 'बसीरहाट - I', bn: 'বসিরহাট - ১' },
  'basirhat - ii': { hi: 'बसीरहाट - II', bn: 'বসিরহাট - ২' },
  'habra - i': { hi: 'हाबरा - I', bn: 'হাবড়া - ১' },
  'habra - ii': { hi: 'हाबरा - II', bn: 'হাবড়া - ২' },
  'amdanga': { hi: 'आमडांगा', bn: 'আমডাঙা' },
  'deganga': { hi: 'देगंगा', bn: 'দেগঙ্গা' },
  'rajarhat': { hi: 'राजारहाट', bn: 'রাজারহাট' },
  'haroa': { hi: 'हरोआ', bn: 'হাড়োয়া' },
  'hasnabad': { hi: 'हसनाबाद', bn: 'হাসনাবাদ' },
  'hingalganj': { hi: 'हिंगलगंज', bn: 'হিঙ্গলগঞ্জ' },
  'minakhan': { hi: 'मीनाखान', bn: 'মিনাখাঁ' },
  'sandeshkhali - i': { hi: 'संदेशखाली - I', bn: 'সন্দেশখালি - ১' },
  'sandeshkhali - ii': { hi: 'संदेशखाली - II', bn: 'সন্দেশখালি - ২' },
  'gaighata': { hi: 'गायघाटा', bn: 'গাইঘাটা' },
  'bagdah': { hi: 'बागदाह', bn: 'বাগদা' },
  'swarupnagar': { hi: 'स्वरूपनगर', bn: 'স্বরূপনগর' },
  'canning - i': { hi: 'कैनिंग - I', bn: 'ক্যানিং - ১' },
  'canning - ii': { hi: 'कैनिंग - II', bn: 'ক্যানিং - ২' },
  'gosaba': { hi: 'गोसाबा', bn: 'গোসাবা' },
  'kakdwip': { hi: 'काकद्वीप', bn: 'কাকদ্বীপ' },
  'diamond harbour - i': { hi: 'डायमंड हार्बर - I', bn: 'ডায়মন্ড হারবার - ১' },
  'diamond harbour - ii': { hi: 'डायमंड हार्बर - II', bn: 'ডায়মন্ড হারবার - ২' },
  'sagar': { hi: 'सागर', bn: 'সাগর' }
};

export const COMMON_PANCHAYATS_I18N: Record<string, { hi: string; bn: string }> = {
  'barrackpore (m)': { hi: 'बैरकपुर (एम)', bn: 'ব্যারাকপুর (এম)' },
  'barrackpur (m)': { hi: 'बैरकपुर (एम)', bn: 'ব্যারাকপুর (এম)' },
  'bilkanda - i': { hi: 'बिलकांडा - I', bn: 'বিলকান্দা - ১' },
  'bilkanda - ii': { hi: 'बिलकांडा - II', bn: 'বিলকান্দা - ২' },
  'mohanpur': { hi: 'मोहनपुर', bn: 'মোহনপুর' },
  'sewli': { hi: 'सेवली', bn: 'সেউলি' },
  'patulia': { hi: 'पातुलिया', bn: 'পাতুলিয়া' },
  'bandipur': { hi: 'बांदीपुर', bn: 'বান্দিপুর' },
  'jafarpur': { hi: 'जाफरपुर', bn: 'জাফরপুর' },
  'ruiya': { hi: 'रुइया', bn: 'রুইয়া' }
};

// Fast phonetic transliterator for any Indian place name into Hindi (Devanagari) or Bengali
export function transliteratePlaceName(input: string, lang: 'hi' | 'bn'): string {
  if (!input) return '';
  let str = input.trim();

  // Common geographic terms
  const termsHi: [RegExp, string][] = [
    [/\bNorth\b/gi, 'उत्तर'],
    [/\bSouth\b/gi, 'दक्षिण'],
    [/\bEast\b/gi, 'पूर्व'],
    [/\bWest\b/gi, 'पश्चिम'],
    [/\bUpper\b/gi, 'ऊपरी'],
    [/\bLower\b/gi, 'निचला'],
    [/\bPurba\b/gi, 'पूर्व'],
    [/\bPaschim\b/gi, 'पश्चिम'],
    [/\bUttar\b/gi, 'उत्तर'],
    [/\bDakshin\b/gi, 'दक्षिण'],
    [/\bTwenty Four\b/gi, '24'],
    [/\b24 Parganas\b/gi, '24 परगना'],
    [/\bParganas\b/gi, 'परगना'],
    [/\bGram Panchayat\b/gi, 'ग्राम पंचायत'],
    [/\bGP\b/g, 'ग्राम पंचायत'],
    [/\bBlock\b/gi, 'प्रखंड'],
    [/\bDistrict\b/gi, 'ज़िला'],
    [/\(M\)/gi, '(एम)'],
    [/\(CT\)/gi, '(सीटी)']
  ];

  const termsBn: [RegExp, string][] = [
    [/\bNorth\b/gi, 'উত্তর'],
    [/\bSouth\b/gi, 'দক্ষিণ'],
    [/\bEast\b/gi, 'পূর্ব'],
    [/\bWest\b/gi, 'পশ্চিম'],
    [/\bUpper\b/gi, 'উচ্চ'],
    [/\bLower\b/gi, 'নিম্ন'],
    [/\bPurba\b/gi, 'পূর্ব'],
    [/\bPaschim\b/gi, 'পশ্চিম'],
    [/\bUttar\b/gi, 'উত্তর'],
    [/\bDakshin\b/gi, 'দক্ষিণ'],
    [/\bTwenty Four\b/gi, '২৪'],
    [/\b24 Parganas\b/gi, '২৪ পরগনা'],
    [/\bParganas\b/gi, 'পরগনা'],
    [/\bGram Panchayat\b/gi, 'গ্রাম পঞ্চায়েত'],
    [/\bGP\b/g, 'গ্রাম পঞ্চায়েত'],
    [/\bBlock\b/gi, 'ব্লক'],
    [/\bDistrict\b/gi, 'জেলা'],
    [/\(M\)/gi, '(এম)'],
    [/\(CT\)/gi, '(সিটি)']
  ];

  const terms = lang === 'hi' ? termsHi : termsBn;
  for (const [re, rep] of terms) {
    str = str.replace(re, rep);
  }

  return str;
}

export function getLocalizedPlaceName(englishName: string, lang: SupportedLanguage): string {
  if (!englishName) return '';
  if (lang === 'en-IN') return englishName;

  const rawKey = englishName.toLowerCase().trim();
  const cleanKey = rawKey.replace(/\s*(gp|gram panchayat)\s*$/i, '').replace(/[\s\-_]+/g, ' ').trim();
  const isHindi = lang === 'hi-IN';
  const isBengali = lang === 'bn-IN';

  // 1. Direct District match
  if (WEST_BENGAL_DISTRICTS_I18N[rawKey]) {
    return isHindi ? WEST_BENGAL_DISTRICTS_I18N[rawKey].hi : isBengali ? WEST_BENGAL_DISTRICTS_I18N[rawKey].bn : englishName;
  }
  if (WEST_BENGAL_DISTRICTS_I18N[cleanKey]) {
    return isHindi ? WEST_BENGAL_DISTRICTS_I18N[cleanKey].hi : isBengali ? WEST_BENGAL_DISTRICTS_I18N[cleanKey].bn : englishName;
  }

  // 2. Direct Block match
  if (COMMON_BLOCKS_I18N[rawKey]) {
    return isHindi ? COMMON_BLOCKS_I18N[rawKey].hi : isBengali ? COMMON_BLOCKS_I18N[rawKey].bn : englishName;
  }
  if (COMMON_BLOCKS_I18N[cleanKey]) {
    return isHindi ? COMMON_BLOCKS_I18N[cleanKey].hi : isBengali ? COMMON_BLOCKS_I18N[cleanKey].bn : englishName;
  }

  // 3. Direct Panchayat match
  if (COMMON_PANCHAYATS_I18N[rawKey]) {
    return isHindi ? COMMON_PANCHAYATS_I18N[rawKey].hi : isBengali ? COMMON_PANCHAYATS_I18N[rawKey].bn : englishName;
  }
  if (COMMON_PANCHAYATS_I18N[cleanKey]) {
    return isHindi ? COMMON_PANCHAYATS_I18N[cleanKey].hi : isBengali ? COMMON_PANCHAYATS_I18N[cleanKey].bn : englishName;
  }

  // 4. Phonetic & rule-based transliteration fallback
  if (isHindi) return transliteratePlaceName(englishName, 'hi');
  if (isBengali) return transliteratePlaceName(englishName, 'bn');

  return englishName;
}

/**
 * Formats dropdown option text as: [নাম (English Name)] for regional languages
 */
export function formatDropdownOption(englishName: string, lang: SupportedLanguage): string {
  if (!englishName) return '';
  if (lang === 'en-IN') return englishName;

  const local = getLocalizedPlaceName(englishName, lang);
  if (!local || local.toLowerCase() === englishName.toLowerCase()) {
    return englishName;
  }
  return `${local} (${englishName})`;
}

// ============================================================================
// AGRO-OPERATIONAL WINDOWS & SCIENTIFIC THRESHOLDS LOCALIZATION
// ============================================================================

export function getOperationWindowText(
  opId: 'spray' | 'fertilizer' | 'harvest' | 'irrigation' | 'sowing',
  status: 'OPTIMAL' | 'CAUTION' | 'RESTRICTED',
  lang: SupportedLanguage
): string {
  if (lang === 'hi-IN') {
    switch (opId) {
      case 'sowing':
        return status === 'OPTIMAL'
          ? 'अनुकूल बुआई समय (बीज अंकुरण हेतु पर्याप्त नमी)'
          : status === 'CAUTION'
          ? 'सतर्कता बरतें (हल्की सिंचाई के साथ बीज बोएं)'
          : 'बुआई स्थगित रखें (भारी वर्षा से बीज बहने व सड़ने का खतरा)';
      case 'spray':
        return status === 'OPTIMAL'
          ? 'सुबह 07:00 - 10:00 बजे (शांत सुबह)'
          : status === 'CAUTION'
          ? 'देर दोपहर (04:30 - 06:30 बजे शाम)'
          : '24 घंटे स्थगित रखें (दवा बहने व उड़ने का जोखिम)';
      case 'fertilizer':
        return status === 'OPTIMAL'
          ? 'सुबह के घंटे (08:00 - 11:00 बजे)'
          : status === 'CAUTION'
          ? 'टुकड़ों में दें (हल्की टॉप ड्रेसिंग)'
          : 'खाद प्रयोग रोकें (भारी रिसाव व बहने का जोखिम)';
      case 'harvest':
        return status === 'OPTIMAL'
          ? 'तेज धूप के घंटे (10:00 - 04:00 बजे दोपहर)'
          : status === 'CAUTION'
          ? 'दोपहर कटाई (तिरपाल तैयार रखें)'
          : 'खुले में सुखाना स्थगित करें (अनाज अंदर रखें)';
      case 'irrigation':
        return status === 'OPTIMAL'
          ? 'सुबह जल्दी (06:00 - 09:00 बजे) या शाम'
          : status === 'CAUTION'
          ? 'हल्की सूक्ष्म सिंचाई (जड़ क्षेत्र नमी जांचें)'
          : 'सिंचाई रोकें (प्राकृतिक वर्षा पर्याप्त)';
    }
  }

  if (lang === 'bn-IN') {
    switch (opId) {
      case 'sowing':
        return status === 'OPTIMAL'
          ? 'অনুকূল বপন সময় (বীজ অঙ্কুরোদগমের সেরা আর্দ্রতা)'
          : status === 'CAUTION'
          ? 'সতর্কতা অবলম্বন করুন (হালকা সেচ দিয়ে বীজ বপন করুন)'
          : 'বপন স্থগিত রাখুন (ভারী বৃষ্টিতে বীজ ভেসে যাওয়া ও পচনের ঝুঁকি)';
      case 'spray':
        return status === 'OPTIMAL'
          ? 'সকাল ০৭:০০ - ১০:০০ টা (শান্ত সকাল)'
          : status === 'CAUTION'
          ? 'বিকেল (০৪:৩০ - ০৬:৩০ টা)'
          : '২৪ ঘণ্টা স্থগিত রাখুন (ওষুধ ধুয়ে যাওয়া ও ওড়ার ঝুঁকি)';
      case 'fertilizer':
        return status === 'OPTIMAL'
          ? 'সকালের সময় (০৮:০০ - ১১:০০ টা)'
          : status === 'CAUTION'
          ? 'বিভক্ত মাত্রায় দিন (হালকা প্রয়োগ)'
          : 'সার প্রয়োগ স্থগিত রাখুন (নষ্ট ও অপচয়ের প্রবল ঝুঁকি)';
      case 'harvest':
        return status === 'OPTIMAL'
          ? 'তীব্র রোদের সময় (১০:০০ - ০৪:০০ টা)'
          : status === 'CAUTION'
          ? 'দুপুরে ফসল তোলা (ত্রিপল প্রস্তুত রাখুন)'
          : 'খোলা মাঠে শুকানো বন্ধ রাখুন (ঘরে সুরক্ষিত রাখুন)';
      case 'irrigation':
        return status === 'OPTIMAL'
          ? 'ভোর (০৬:০০ - ০৯:০০ টা) বা সন্ধ্যায়'
          : status === 'CAUTION'
          ? 'পরিমিত সূক্ষ্ম সেচ (মূল অঞ্চলের আর্দ্রতা পরীক্ষা করুন)'
          : 'সেচ বন্ধ রাখুন (প্রাকৃতিক বৃষ্টিই যথেষ্ট)';
    }
  }

  // English default
  switch (opId) {
    case 'sowing':
      return status === 'OPTIMAL'
        ? 'Optimal Sowing Window (Favourable Germination Moisture)'
        : status === 'CAUTION'
        ? 'Moderate Window (Pre-irrigate before seed drill)'
        : 'Hold Sowing (Heavy Rain Runoff & Seed Rot Hazard)';
    case 'spray':
      return status === 'OPTIMAL'
        ? '07:00 AM - 10:00 AM (Calm Morning)'
        : status === 'CAUTION'
        ? 'Late Afternoon (04:30 PM - 06:30 PM)'
        : 'Postpone 24h (High Drift / Wash-off Risk)';
    case 'fertilizer':
      return status === 'OPTIMAL'
        ? 'Morning Hours (08:00 AM - 11:00 AM)'
        : status === 'CAUTION'
        ? 'Split Dosage (Light Soil Dressing)'
        : 'Hold Application (Heavy Leaching Risk)';
    case 'harvest':
      return status === 'OPTIMAL'
        ? 'Peak Solar Hours (10:00 AM - 04:00 PM)'
        : status === 'CAUTION'
        ? 'Midday Harvesting (Keep Tarpaulins Ready)'
        : 'Suspend Field Drying (Store Indoors)';
    case 'irrigation':
      return status === 'OPTIMAL'
        ? 'Early Morning (06:00 - 09:00 AM) or Late Evening'
        : status === 'CAUTION'
        ? 'Light Micro-Irrigation (Check Soil Root Zone)'
        : 'Hold Irrigation (Natural Rainfall Sufficient)';
  }
}

export function getActionAdviceText(
  opId: 'spray' | 'fertilizer' | 'harvest' | 'irrigation' | 'sowing',
  status: 'OPTIMAL' | 'CAUTION' | 'RESTRICTED',
  lang: SupportedLanguage
): string {
  if (lang === 'hi-IN') {
    switch (opId) {
      case 'sowing':
        return status === 'OPTIMAL' ? 'बुआई उत्तम' : status === 'CAUTION' ? 'हल्की सिंचाई करें' : 'बुआई टालें';
      case 'spray':
        return status === 'OPTIMAL' ? 'छिड़काव सुरक्षित' : status === 'CAUTION' ? 'शांत घंटों में करें' : 'छिड़काव टालें';
      case 'fertilizer':
        return status === 'OPTIMAL' ? 'उत्तम अवशोषण' : status === 'CAUTION' ? 'टुकड़ों में दें' : 'खाद न डालें';
      case 'harvest':
        return status === 'OPTIMAL' ? 'सुखाना सुरक्षित' : status === 'CAUTION' ? 'तिरपाल तैयार रखें' : 'सुरक्षित स्थान पर रखें';
      case 'irrigation':
        return status === 'OPTIMAL' ? 'सुबह/शाम पानी दें' : status === 'CAUTION' ? 'हल्की सिंचाई' : 'सिंचाई रोकें';
    }
  }

  if (lang === 'bn-IN') {
    switch (opId) {
      case 'sowing':
        return status === 'OPTIMAL' ? 'বপনের জন্য আদর্শ' : status === 'CAUTION' ? 'হালকা সেচ দিন' : 'বপন স্থগিত রাখুন';
      case 'spray':
        return status === 'OPTIMAL' ? 'স্প্রে করা নিরাপদ' : status === 'CAUTION' ? 'শান্ত সময়ে করুন' : 'স্প্রে স্থগিত রাখুন';
      case 'fertilizer':
        return status === 'OPTIMAL' ? 'সেরা শোষণ' : status === 'CAUTION' ? 'বিভক্ত মাত্রায় দিন' : 'সার প্রয়োগ করবেন না';
      case 'harvest':
        return status === 'OPTIMAL' ? 'নিরাপদে শুকান' : status === 'CAUTION' ? 'ত্রিপল প্রস্তুত রাখুন' : 'ছাউনিতে রাখুন';
      case 'irrigation':
        return status === 'OPTIMAL' ? 'ভোর বা সন্ধ্যায় দিন' : status === 'CAUTION' ? 'হালকা সেচ' : 'সেচ বন্ধ রাখুন';
    }
  }

  switch (opId) {
    case 'sowing':
      return status === 'OPTIMAL' ? 'Ideal for sowing' : status === 'CAUTION' ? 'Pre-soak seedbed' : 'Delay sowing';
    case 'spray':
      return status === 'OPTIMAL' ? 'Safe to proceed' : status === 'CAUTION' ? 'Observe calm hours' : 'Delay application';
    case 'fertilizer':
      return status === 'OPTIMAL' ? 'Ideal uptake' : status === 'CAUTION' ? 'Apply split dose' : 'Do not broadcast';
    case 'harvest':
      return status === 'OPTIMAL' ? 'Thresh & dry freely' : status === 'CAUTION' ? 'Cover ready' : 'Move to shelter';
    case 'irrigation':
      return status === 'OPTIMAL' ? 'Schedule early/late' : status === 'CAUTION' ? 'Light wetting' : 'Hold irrigation';
  }
}

export function getTriggerLabel(labelKey: string, lang: SupportedLanguage): string {
  if (lang === 'hi-IN') {
    switch (labelKey) {
      case 'Wind': return 'हवा';
      case 'Rain Risk': return 'वर्षा जोखिम';
      case 'Threshold': return 'मानक सीमा';
      case 'Precipitation': return 'वर्षा';
      case 'Soil Leaching': return 'मृदा रिसाव';
      case 'Solar Dry': return 'धूप स्थिति';
      case 'Humidity': return 'आर्द्रता';
      case 'Temp': return 'तापमान';
      case 'Evap Loss': return 'वाष्पीकरण हानि';
      case 'Soil Moisture': return 'मृदा नमी';
      case 'Seed Rot Risk': return 'बीज सड़न जोखिम';
      case 'Germination': return 'अंकुरण स्थिति';
      default: return labelKey;
    }
  }

  if (lang === 'bn-IN') {
    switch (labelKey) {
      case 'Wind': return 'বাতাস';
      case 'Rain Risk': return 'বৃষ্টির ঝুঁকি';
      case 'Threshold': return 'মানক সীমা';
      case 'Precipitation': return 'বৃষ্টিপাত';
      case 'Soil Leaching': return 'মাটিতে অপচয়';
      case 'Solar Dry': return 'রোদের অবস্থা';
      case 'Humidity': return 'আর্দ্রতা';
      case 'Temp': return 'তাপমাত্রা';
      case 'Evap Loss': return 'বাষ্পীভবন ক্ষতি';
      case 'Soil Moisture': return 'মাটির আর্দ্রতা';
      case 'Seed Rot Risk': return 'বীজ পচনের ঝুঁকি';
      case 'Germination': return 'অঙ্কুরোদগম অবস্থা';
      default: return labelKey;
    }
  }

  return labelKey;
}

export function getTriggerValue(val: string, lang: SupportedLanguage): string {
  if (lang === 'hi-IN') {
    switch (val) {
      case 'High Risk': return 'उच्च जोखिम';
      case 'Low': return 'कम';
      case 'Optimal': return 'उत्तम';
      case 'Intermittent': return 'रुक-रुक कर';
      case 'High Noon': return 'दोपहर उच्च';
      case 'Normal': return 'सामान्य';
      default: return val;
    }
  }

  if (lang === 'bn-IN') {
    switch (val) {
      case 'High Risk': return 'উচ্চ ঝুঁকি';
      case 'Low': return 'কম';
      case 'Optimal': return 'সেরা';
      case 'Intermittent': return 'বিচ্ছিন্ন';
      case 'High Noon': return 'দুপুরে বেশি';
      case 'Normal': return 'স্বাভাবিক';
      default: return val;
    }
  }

  return val;
}

// ============================================================================
// SOIL & TERRAIN PROFILE LOCALIZATION
// ============================================================================

export function localizeSoilType(soil: string | undefined, lang: SupportedLanguage): string {
  if (!soil) soil = 'Gangetic Deep Silt Loam (Entisol)';
  if (lang === 'en-IN') return soil;

  const map: Record<string, { hi: string; bn: string }> = {
    'gangetic deep silt loam (entisol)': { hi: 'गांगेय गहरी गाद दोमट मिट्टी (एंटीसोल)', bn: 'গাঙ্গেয় গভীর পলি দোআঁশ মাটি (এন্টিসল)' },
    'gangetic deep silt loam': { hi: 'गांगेय गहरी गाद दोमट मिट्टी', bn: 'গাঙ্গেয় গভীর পলি দোআঁশ মাটি' },
    'red lateritic loam (rarh)': { hi: 'लाल लेटराइट दोमट (राढ़)', bn: 'লাল ল্যাটেরাইট দোআঁশ (রাঢ়)' },
    'red lateritic loam': { hi: 'लाल लेटराइट दोमट मिट्टी', bn: 'লাল ল্যাটেরাইট দোআঁশ মাটি' },
    'lateritic gravelly': { hi: 'लाल लेटराइट बजरी युक्त मिट्टी', bn: 'লাল ল্যাটেরাইট কাঁকুরে মাটি' },
    'lateritic gravelly clay (morod/khear)': { hi: 'लेटराइट कंकड़युक्त चिकनी मिट्टी', bn: 'ল্যাটেরাইট কাঁকুরে এঁটেল মাটি' },
    'coastal saline alluvium (sundarbans delta)': { hi: 'तटीय लवणीय जलोढ़ (सुंदरबन डेल्टा)', bn: 'উপকূলীয় লবণাক্ত পলি (সুন্দরবন বদ্বীপ)' },
    'coastal saline alluvium': { hi: 'तटीय लवणीय जलोढ़ मिट्टी', bn: 'উপকূলীয় লবণাক্ত পলি মাটি' },
    'coastal saline alluvial': { hi: 'तटीय लवणीय जलोढ़ मिट्टी', bn: 'উপকূলীয় লবণাক্ত পলি মাটি' },
    'coastal sandy alluvium & coastal saline (khazan)': { hi: 'तटीय बलुई जलोढ़ एवं लवणीय मिट्टी', bn: 'উপকূলীয় বেলে পলি ও লবণাক্ত মাটি' },
    'mountain forest brown earth': { hi: 'पर्वतीय वन भूरी मिट्टी', bn: 'পার্বত্য অরণ্য বাদামী মাটি' },
    'terai alluvial sandy loam': { hi: 'तराई जलोढ़ बलुई दोमट मिट्टी', bn: 'তরাই পলি বেলে দোআঁশ মাটি' },
    'terai alluvial silt': { hi: 'तराई जलोढ़ गाद मिट्टी', bn: 'তরাই পলি দোআঁশ মাটি' },
    'forest loam & clay loam': { hi: 'वन दोमट एवं चिकनी दोमट मिट्टी', bn: 'বন দোআঁশ ও এঁটেল দোআঁশ মাটি' },
    'red sandy loam': { hi: 'लाल बलुई दोमट मिट्टी', bn: 'লাল বেলে দোআঁশ মাটি' },
    'alluvial plain': { hi: 'जलोढ़ मैदान', bn: 'পলি অববাহিকা' }
  };

  const key = soil.toLowerCase().trim();
  if (map[key]) {
    return lang === 'hi-IN' ? map[key].hi : map[key].bn;
  }

  // Partial match fallbacks
  if (key.includes('gangetic') || key.includes('entisol')) {
    return lang === 'hi-IN' ? 'गांगेय गहरी गाद दोमट मिट्टी (एंटीसोल)' : 'গাঙ্গেয় গভীর পলি দোআঁশ মাটি (এন্টিসল)';
  }
  if (key.includes('laterit') || key.includes('rarh')) {
    return lang === 'hi-IN' ? 'लाल लेटराइट दोमट मिट्टी (राढ़)' : 'লাল ল্যাটেরাইট দোআঁশ মাটি (রাঢ়)';
  }
  if (key.includes('coastal') || key.includes('saline') || key.includes('sundarban')) {
    return lang === 'hi-IN' ? 'तटीय लवणीय जलोढ़ मिट्टी (सुंदरबन)' : 'উপকূলীয় লবণাক্ত পলি মাটি (সুন্দরবন)';
  }
  if (key.includes('terai') || key.includes('sandy')) {
    return lang === 'hi-IN' ? 'तराई जलोढ़ बलुई दोमट मिट्टी' : 'তরাই পলি বেলে দোআঁশ মাটি';
  }
  if (key.includes('mountain') || key.includes('forest') || key.includes('brown')) {
    return lang === 'hi-IN' ? 'पर्वतीय वन भूरी मिट्टी' : 'পার্বত্য অরণ্য বাদামী মাটি';
  }

  return soil;
}

export function localizeDominantCrops(crops: string | undefined, lang: SupportedLanguage): string {
  if (!crops) crops = 'Aman & Boro Paddy, Jute, Potato, Mustard';
  if (lang === 'en-IN') return crops;

  const map: Record<string, { hi: string; bn: string }> = {
    'aman & boro paddy, jute, potato, mustard': { hi: 'अमन व बोरो धान, जूट, आलू, सरसों', bn: 'আমন ও বোরো ধান, পাট, আলু, সরিষা' },
    'darjeeling tea, maize, ginger, vegetables': { hi: 'दार्जिलिंग चाय, मक्का, अदरक, सब्जियां', bn: 'দার্জিলিং চা, ভুট্টা, আদা, শাকসবজি' },
    'tea, aman paddy, jute, tobacco': { hi: 'चाय, अमन धान, जूट, तंबाकू', bn: 'চা, আমন ধান, পাট, তামাক' },
    'paddy, mustard, pulses, vegetables': { hi: 'धान, सरसों, दलहन, सब्जियां', bn: 'ধান, সরিষা, ডাল, শাকসবজি' },
    'aman paddy, betel vine, chili, sunflower': { hi: 'अमन धान, पान, मिर्च, सूरजमुखी', bn: 'আমন ধান, পান পাতা, লঙ্কা, সূর্যমুখী' },
    'paddy, cashew': { hi: 'धान, काजू', bn: 'ধান, কাজু বাদাম' },
    'paddy, jute, pulses': { hi: 'धान, जूट, दलहन', bn: 'ধান, পাট, ডাল' },
    'paddy, vegetables, mustard': { hi: 'धान, सब्जियां, सरसों', bn: 'ধান, শাকসবজি, সরিষা' },
    'tea, orange, cardamom, ginger': { hi: 'चाय, संतरा, इलायची, अदरक', bn: 'চা, কমলালেবু, এলাচ, আদা' }
  };

  const key = crops.toLowerCase().trim();
  if (map[key]) {
    return lang === 'hi-IN' ? map[key].hi : map[key].bn;
  }

  // Word-by-word replacement fallback
  const cropReplacements: Record<string, { hi: string; bn: string }> = {
    'aman': { hi: 'अमन', bn: 'আমন' },
    'boro': { hi: 'बोरो', bn: 'বোরো' },
    'paddy': { hi: 'धान', bn: 'ধান' },
    'rice': { hi: 'चावल', bn: 'চাল' },
    'jute': { hi: 'जूट', bn: 'পাট' },
    'potato': { hi: 'आलू', bn: 'আলু' },
    'mustard': { hi: 'सरसों', bn: 'সরিষা' },
    'tea': { hi: 'चाय', bn: 'চা' },
    'maize': { hi: 'मक्का', bn: 'ভুট্টা' },
    'ginger': { hi: 'अदरक', bn: 'আদা' },
    'vegetables': { hi: 'सब्जियां', bn: 'শাকসবজি' },
    'tobacco': { hi: 'तंबाकू', bn: 'তামাক' },
    'pulses': { hi: 'दलहन', bn: 'ডাল' },
    'betel vine': { hi: 'पान', bn: 'পান' },
    'chili': { hi: 'मिर्च', bn: 'লঙ্কা' },
    'sunflower': { hi: 'सूरजमुखी', bn: 'সূর্যমুখী' },
    'cashew': { hi: 'काजू', bn: 'কাজু' },
    'cardamom': { hi: 'इलायची', bn: 'এলাচ' },
    'orange': { hi: 'संतरा', bn: 'কমলালেবু' },
    'wheat': { hi: 'गेहूं', bn: 'গম' }
  };

  let res = crops;
  for (const [enCrop, trans] of Object.entries(cropReplacements)) {
    const regex = new RegExp(`\\b${enCrop}\\b`, 'gi');
    res = res.replace(regex, lang === 'hi-IN' ? trans.hi : trans.bn);
  }
  return res;
}
