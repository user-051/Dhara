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

interface CropSidebarProps {
  language: SupportedLanguage;
  selectedCropId?: string;
  onSelectCrop: (crop: RegionalCropItem) => void;
  theme?: 'light' | 'dark';
}

export const CropSidebar: React.FC<CropSidebarProps> = ({
  language,
  selectedCropId,
  onSelectCrop,
  theme = 'dark'
}) => {
  return (
    <div className="w-full flex flex-col gap-3 font-sans">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Sprout className="w-4 h-4 text-emerald-500" />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            theme === 'light' ? 'text-slate-800' : 'text-slate-200'
          }`}>
            {getTranslation(language, 'regional_crops')}
          </h3>
        </div>
        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
          theme === 'light'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-emerald-950 text-emerald-400 border-emerald-800'
        }`}>
          8 {getTranslation(language, 'active_seeds')}
        </span>
      </div>

      <p className={`text-[11px] px-1 leading-relaxed ${
        theme === 'light' ? 'text-slate-600' : 'text-slate-400'
      }`}>
        {getTranslation(language, 'click_for_advisory')}
      </p>

      {/* Scrollable list of crops */}
      <div className="flex flex-col gap-2 max-h-[620px] overflow-y-auto pr-1">
        {REGIONAL_CROPS.map((crop) => {
          const isSelected = selectedCropId === crop.id;
          const translatedName = getTranslation(language, crop.key);

          return (
            <button
              key={crop.id}
              onClick={() => onSelectCrop(crop)}
              className={`w-full text-left p-2.5 rounded-2xl border transition-all duration-150 flex items-center justify-between cursor-pointer group ${
                isSelected
                  ? theme === 'light'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-md ring-1 ring-emerald-500/30'
                    : 'bg-emerald-950/80 border-emerald-500 text-white shadow-md shadow-emerald-950'
                  : theme === 'light'
                  ? 'bg-slate-50 hover:bg-slate-100/90 border-slate-200 text-slate-800 hover:border-emerald-300'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl overflow-hidden border shrink-0 aspect-square flex items-center justify-center relative ${
                  theme === 'light' ? 'border-slate-200 bg-slate-100' : 'border-slate-700 bg-slate-800'
                }`}>
                  <img
                    src={crop.image}
                    alt={crop.nameEn}
                    className="w-full h-full object-cover aspect-square"
                  />
                </div>
                <div>
                  <div className={`font-bold text-xs transition-colors ${
                    theme === 'light'
                      ? 'text-slate-900 group-hover:text-emerald-700'
                      : 'text-white group-hover:text-emerald-400'
                  }`}>
                    {translatedName}
                  </div>
                  <div className={`text-[10px] font-mono mt-0.5 ${
                    theme === 'light' ? 'text-slate-500' : 'text-slate-400'
                  }`}>
                    {translateCropGrowthStage(crop.growthStage, language)}
                  </div>
                  <div className={`text-[9px] font-mono mt-0.5 inline-block px-1.5 py-0.2 rounded ${
                    theme === 'light'
                      ? 'text-emerald-700 bg-emerald-100/80'
                      : 'text-emerald-400 bg-slate-950'
                  }`}>
                    {translateCropSeason(crop.season, language)}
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
