import React from 'react';
import { Sprout, ChevronRight, Volume2 } from 'lucide-react';
import { SupportedLanguage, getTranslation } from '../utils/i18n';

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
}

export const CropSidebar: React.FC<CropSidebarProps> = ({
  language,
  selectedCropId,
  onSelectCrop
}) => {
  return (
    <div className="w-full flex flex-col gap-3 font-sans">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Sprout className="w-4 h-4 text-emerald-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            {getTranslation(language, 'regional_crops')}
          </h3>
        </div>
        <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-800">
          8 Active Seeds
        </span>
      </div>

      <p className="text-[11px] text-slate-400 px-1 leading-relaxed">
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
                  ? 'bg-emerald-950/80 border-emerald-500 text-white shadow-md shadow-emerald-950'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl overflow-hidden border border-slate-700 bg-slate-800 shrink-0 aspect-square flex items-center justify-center relative">
                  <img
                    src={crop.image}
                    alt={crop.nameEn}
                    className="w-full h-full object-cover aspect-square"
                  />
                </div>
                <div>
                  <div className="font-bold text-xs text-white group-hover:text-emerald-400 transition-colors">
                    {translatedName}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {crop.growthStage}
                  </div>
                  <div className="text-[9px] text-emerald-400 font-mono mt-0.5 inline-block px-1.5 py-0.2 rounded bg-slate-950">
                    {crop.season}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
