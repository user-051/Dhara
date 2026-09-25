import React from 'react';
import { Sprout, ChevronRight, Volume2 } from 'lucide-react';
import { SupportedLanguage, getTranslation, translateCropGrowthStage, translateCropSeason } from '../utils/i18n';

export interface RegionalCropItem {
  id: string;
  key: string;
  nameEn: string;
  image: string;
  growthStage: string;
  season: string;
  isLocalStaple?: boolean;
}

export const REGIONAL_CROPS: RegionalCropItem[] = [
  { id: 'rice', key: 'rice', nameEn: 'Rice (Aman & Boro)', image: '/images/crops/rice.jpg', growthStage: 'Tillering / Grain Filling', season: 'Aman & Boro' },
  { id: 'jute', key: 'jute', nameEn: 'Jute (Golden Fibre)', image: '/images/crops/jute.jpg', growthStage: 'Stem Elongation / Vegetative', season: 'Kharif' },
  { id: 'potato', key: 'potato', nameEn: 'Potato (Aloo)', image: '/images/crops/potato.jpg', growthStage: 'Tuber Bulking', season: 'Rabi' },
  { id: 'mustard', key: 'mustard', nameEn: 'Mustard (Sarson)', image: '/images/crops/mustard.jpg', growthStage: 'Siliqua Formation', season: 'Rabi' },
  { id: 'wheat', key: 'wheat', nameEn: 'Wheat (Gom)', image: '/images/crops/wheat.jpg', growthStage: 'Crown Root / Heading', season: 'Rabi' },
  { id: 'tomato', key: 'tomato', nameEn: 'Tomato', image: '/images/crops/tomato.jpg', growthStage: 'Fruiting & Ripening', season: 'Winter / Spring' },
  { id: 'maize', key: 'maize', nameEn: 'Maize (Bhutta)', image: '/images/crops/maize.jpg', growthStage: 'Tasseling & Silking', season: 'Kharif / Rabi' },
  { id: 'brinjal', key: 'brinjal', nameEn: 'Brinjal (Begun)', image: '/images/crops/brinjal.jpg', growthStage: 'Vegetative & Fruiting', season: 'All Season' },
];

// Scientific pest & disease risk evaluator based on ICAR / BCKV agro-epidemiological thresholds
export function calculateCropPestRisk(cropKey: string, temp?: number, humidity?: number, rainProb?: number): {
  level: 'LOW' | 'MODERATE' | 'HIGH';
  pestName: string;
  reason: string;
} {
  const t = temp ?? 30;
  const rh = humidity ?? 75;
  const rp = rainProb ?? 20;

  switch (cropKey) {
    case 'potato':
      if (rh >= 80 && t >= 14 && t <= 25) {
        return { level: 'HIGH', pestName: 'Late Blight (Phytophthora)', reason: 'High relative humidity (≥80%) and cool/moderate temperatures favor rapid late blight spore sporulation.' };
      }
      if (rh >= 70) {
        return { level: 'MODERATE', pestName: 'Early Blight', reason: 'Elevated atmospheric humidity. Routine scouting recommended.' };
      }
      return { level: 'LOW', pestName: 'Late Blight', reason: 'Current microclimate is unfavorable for late blight infection.' };

    case 'rice':
      if (rh >= 85 && t >= 24 && t <= 33) {
        return { level: 'HIGH', pestName: 'Brown Plant Hopper & Blast', reason: 'High canopy moisture (≥85% RH) with warm temperatures promotes BPH multiplication and blast germination.' };
      }
      if (rp >= 60 || rh >= 75) {
        return { level: 'MODERATE', pestName: 'Stem Borer & Leaf Fold', reason: 'Overcast weather favors adult moth oviposition in leaf sheaths.' };
      }
      return { level: 'LOW', pestName: 'Blast / BPH', reason: 'Foliar infection risk remains low under current conditions.' };

    case 'mustard':
      if (rh >= 75 && (rp >= 30 || t <= 24)) {
        return { level: 'HIGH', pestName: 'Mustard Aphid & Alternaria', reason: 'Cloudy, humid canopy conditions stimulate rapid aphid colony expansion on tender inflorescences.' };
      }
      return { level: 'LOW', pestName: 'Mustard Aphid', reason: 'Normal conditions. Aphid population suppressed by dry sunshine.' };

    case 'jute':
      if (rp >= 60 || rh >= 85) {
        return { level: 'HIGH', pestName: 'Stem Rot (Macrophomina)', reason: 'Excessive soil moisture and ambient humidity promote fungal collar rot and semilooper feeding.' };
      }
      return { level: 'LOW', pestName: 'Stem Rot', reason: 'Good aeration and moderate humidity keep stem rot pressure low.' };

    case 'tomato':
      if (rh >= 80) {
        return { level: 'HIGH', pestName: 'Early Blight & Fruit Rot', reason: 'Prolonged leaf wetness duration (>8 hrs) promotes target-spot fungal lesions.' };
      }
      return { level: 'LOW', pestName: 'Fruit Borer', reason: 'Standard preventive schedule adequate.' };

    case 'brinjal':
      if (t >= 28 && rh >= 70) {
        return { level: 'HIGH', pestName: 'Fruit & Shoot Borer', reason: 'Warm humid evenings accelerate borer larval tunneling into growing terminal shoots.' };
      }
      return { level: 'LOW', pestName: 'Shoot Borer', reason: 'Normal pest activity level.' };

    case 'maize':
      if (rp >= 70) {
        return { level: 'MODERATE', pestName: 'Fall Armyworm (FAW)', reason: 'High rain probability. Inspect central whorls for early pinhole damage.' };
      }
      return { level: 'LOW', pestName: 'Fall Armyworm', reason: 'Low threat level.' };

    case 'wheat':
      if (rh >= 80 && t <= 22) {
        return { level: 'MODERATE', pestName: 'Leaf Rust & Spot Blotch', reason: 'Cool humid conditions favor spore incubation on flag leaves.' };
      }
      return { level: 'LOW', pestName: 'Leaf Rust', reason: 'Low pathogen pressure.' };

    default:
      return { level: 'LOW', pestName: 'Foliar Pests', reason: 'Standard field conditions.' };
  }
}

// Helper to determine if a crop is dominant in the selected Panchayat's jurisdiction
function isCropLocalStaple(cropKey: string, dominantCropStr?: string): boolean {
  if (!dominantCropStr) return false;
  const str = dominantCropStr.toLowerCase();
  switch (cropKey) {
    case 'rice': return str.includes('rice') || str.includes('paddy') || str.includes('boro') || str.includes('aman');
    case 'jute': return str.includes('jute') || str.includes('pat');
    case 'potato': return str.includes('potato') || str.includes('aloo');
    case 'mustard': return str.includes('mustard') || str.includes('sarson') || str.includes('oilseed');
    case 'wheat': return str.includes('wheat') || str.includes('gom');
    case 'tomato': return str.includes('tomato') || str.includes('vegetable');
    case 'maize': return str.includes('maize') || str.includes('bhutta');
    case 'brinjal': return str.includes('brinjal') || str.includes('begun') || str.includes('vegetable');
    default: return false;
  }
}

interface CropSidebarProps {
  language: SupportedLanguage;
  selectedCropId?: string;
  onSelectCrop: (crop: RegionalCropItem) => void;
  theme?: 'light' | 'dark';
  selectedPanchayat?: any;
  currentWeather?: any;
}

export const CropSidebar: React.FC<CropSidebarProps> = ({
  language,
  selectedCropId,
  onSelectCrop,
  theme = 'dark',
  selectedPanchayat,
  currentWeather
}) => {
  const dominantCropStr = selectedPanchayat?.dominant_crop || '';

  // 1. Locality-First Dynamic Ordering: Local staples appear at the top
  const sortedCrops = React.useMemo(() => {
    return [...REGIONAL_CROPS].sort((a, b) => {
      const aLocal = isCropLocalStaple(a.key, dominantCropStr);
      const bLocal = isCropLocalStaple(b.key, dominantCropStr);
      if (aLocal && !bLocal) return -1;
      if (!aLocal && bLocal) return 1;
      return 0;
    });
  }, [dominantCropStr]);

  return (
    <div className="w-full flex flex-col gap-3 font-sans h-full">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Sprout className="w-4 h-4 text-emerald-500" />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            theme === 'light' ? 'text-slate-800' : 'text-slate-200'
          }`}>
            {getTranslation(language, 'regional_crops')}
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
            theme === 'light'
              ? 'bg-slate-100 text-slate-700 border-slate-300'
              : 'bg-slate-900 text-slate-300 border-slate-700'
          }`}>
            {sortedCrops.length} {getTranslation(language, 'active_seeds')}
          </span>
        </div>
      </div>

      <p className={`text-[11px] px-1 leading-relaxed ${
        theme === 'light' ? 'text-slate-600' : 'text-slate-400'
      }`}>
        {getTranslation(language, 'click_for_advisory')}
      </p>

      {/* Scrollable list of crops expanded to fill available height on desktop, capped with smooth scroll on mobile */}
      <div className="flex flex-col gap-2 flex-1 overflow-y-auto pr-1 max-h-[360px] lg:max-h-none">
        {sortedCrops.map((crop) => {
          const isSelected = selectedCropId === crop.id;
          const isLocal = isCropLocalStaple(crop.key, dominantCropStr);
          const translatedName = getTranslation(language, crop.key);
          const pestRisk = calculateCropPestRisk(
            crop.key,
            currentWeather?.temperature,
            currentWeather?.humidity,
            currentWeather?.rainProbability
          );

          return (
            <button
              key={crop.id}
              onClick={() => onSelectCrop({ ...crop, isLocalStaple: isLocal })}
              className={`w-full text-left p-2.5 rounded-2xl border transition-all duration-150 flex items-center justify-between cursor-pointer group ${
                isSelected
                  ? theme === 'light'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-md ring-1 ring-emerald-500/30'
                    : 'bg-emerald-950/80 border-emerald-500 text-white shadow-md shadow-emerald-950'
                  : theme === 'light'
                  ? isLocal
                    ? 'bg-white hover:bg-emerald-50/50 border-emerald-200 text-slate-800 shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100/90 border-slate-200 text-slate-800 hover:border-emerald-300'
                  : isLocal
                  ? 'bg-slate-900/95 border-emerald-900/40 hover:border-emerald-700 text-slate-200 hover:bg-slate-800/80'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                <div className={`w-11 h-11 rounded-xl overflow-hidden border shrink-0 aspect-square flex items-center justify-center relative ${
                  theme === 'light' ? 'border-slate-200 bg-slate-100' : 'border-slate-700 bg-slate-800'
                }`}>
                  <img
                    src={crop.image}
                    alt={crop.nameEn}
                    className="w-full h-full object-cover aspect-square"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`font-bold text-xs transition-colors ${
                      theme === 'light'
                        ? 'text-slate-900 group-hover:text-emerald-700'
                        : 'text-white group-hover:text-emerald-400'
                    }`}>
                      {translatedName}
                    </span>
                  </div>

                  <div className={`text-[10px] font-mono mt-0.5 ${
                    theme === 'light' ? 'text-slate-500' : 'text-slate-400'
                  }`}>
                    {translateCropGrowthStage(crop.growthStage, language)}
                  </div>

                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                      theme === 'light'
                        ? 'text-emerald-700 bg-emerald-100/80'
                        : 'text-emerald-400 bg-slate-950'
                    }`}>
                      {translateCropSeason(crop.season, language)}
                    </span>

                    {/* Pest Risk Early Warning Indicator */}
                    <span
                      title={pestRisk.reason}
                      className={`text-[9px] font-medium px-1.5 py-0.5 rounded border flex items-center gap-1 cursor-help ${
                        pestRisk.level === 'HIGH'
                          ? theme === 'light'
                            ? 'bg-rose-100 text-rose-800 border-rose-300'
                            : 'bg-rose-950/70 text-rose-300 border-rose-800'
                          : pestRisk.level === 'MODERATE'
                          ? theme === 'light'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-amber-950/70 text-amber-300 border-amber-800'
                          : theme === 'light'
                          ? 'bg-slate-100 text-slate-600 border-slate-200'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        pestRisk.level === 'HIGH' ? 'bg-rose-500 animate-pulse' : pestRisk.level === 'MODERATE' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`} />
                      <span>{pestRisk.pestName} ({pestRisk.level === 'HIGH' ? getTranslation(language, 'pest_risk_high') : pestRisk.level === 'MODERATE' ? getTranslation(language, 'pest_risk_mod') : getTranslation(language, 'pest_risk_low')})</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                <ChevronRight className={`w-4 h-4 transition-colors ${
                  theme === 'light'
                    ? 'text-slate-400 group-hover:text-emerald-600'
                    : 'text-slate-500 group-hover:text-emerald-400'
                }`} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
