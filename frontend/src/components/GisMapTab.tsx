import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { Layers, MapPin, Info, Compass, ShieldCheck, ArrowLeft, ZoomIn, Activity, ChevronRight, BarChart2, ChevronDown, ChevronUp, Search, Sliders, Flame, Snowflake, Waves, Sprout, Radio } from 'lucide-react';
import { PanchayatItem } from '../types';
import { fetchBlocksGeoJson, fetchPanchayatsGeoJson } from '../api/client';
import { LiveWeatherResponse } from '../api/openMeteo';
import { TelemetryModal } from './TelemetryModal';
import { AdvisoryDeliveryModal } from './AdvisoryDeliveryModal';
import { ErrorBoundary } from './ErrorBoundary';
import { SupportedLanguage, getTranslation, getLayerMeaning, formatDropdownOption, localizeSoilType, localizeDominantCrops } from '../utils/i18n';
import { IntraBlockDifferentialCard } from './IntraBlockDifferentialCard';

// Safe helper to close all open tooltips without calling map.closeTooltip() which crashes Leaflet when unparameterized
const safeCloseAllTooltips = (map: L.Map | null) => {
  if (!map) return;
  try {
    map.eachLayer((layer: any) => {
      if (layer && typeof layer.closeTooltip === 'function') {
        try {
          layer.closeTooltip();
        } catch {
          // ignore
        }
      }
    });
  } catch {
    // ignore
  }
};

export interface GisMapTabProps {
  onSelectPanchayat: (p: PanchayatItem) => void;
  language?: SupportedLanguage;
  theme?: 'light' | 'dark';
  liveWeather?: LiveWeatherResponse | null;
  selectedPanchayat?: PanchayatItem | null;
}

export const GisMapTab: React.FC<GisMapTabProps> = ({
  onSelectPanchayat,
  language = 'en-IN',
  theme = 'dark',
  liveWeather,
  selectedPanchayat
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const blocksLayerRef = useRef<L.GeoJSON | null>(null);
  const panchayatsLayerRef = useRef<L.GeoJSON | null>(null);

  const [activeLayer, setActiveLayer] = useState<'refined_tmax' | 'official_tmax' | 'correction_tmax' | 'reliability' | 'treeshap'>('refined_tmax');
  const [hierarchyLevel, setHierarchyLevel] = useState<'BLOCK' | 'PANCHAYAT'>('BLOCK');
  const [blocksData, setBlocksData] = useState<any>(null);
  const [panchayatsData, setPanchayatsData] = useState<any>(null);

  // Administrative State, District, Block Selection States
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [selectedBlock, setSelectedBlock] = useState<string>('');
  const [selectedBlockName, setSelectedBlockName] = useState<string | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentZoom, setCurrentZoom] = useState<number>(7.5);
  const [telemetryModalPanchayat, setTelemetryModalPanchayat] = useState<PanchayatItem | null>(null);

  // Meaning Box 700ms (0.7s) Hover State
  const [hoveredLayerId, setHoveredLayerId] = useState<string | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Administrative Live Data Drawer State
  const [showDataDrawer, setShowDataDrawer] = useState<boolean>(false);
  const [dataSearchTerm, setDataSearchTerm] = useState<string>('');

  // Multi-Channel Advisory Broadcast Modal State
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState<boolean>(false);

  const hierarchyLevelRef = useRef<'BLOCK' | 'PANCHAYAT'>('BLOCK');
  const selectedBlockNameRef = useRef<string | null>(null);

  // Keep refs in sync with state
  useEffect(() => {
    hierarchyLevelRef.current = hierarchyLevel;
  }, [hierarchyLevel]);

  useEffect(() => {
    selectedBlockNameRef.current = selectedBlockName;
  }, [selectedBlockName]);

  // Clean up hover timer on unmount
  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const handleLayerMouseEnter = (layerId: string) => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = setTimeout(() => {
      setHoveredLayerId(layerId);
    }, 700);
  };

  const handleLayerMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoveredLayerId(null);
  };

  const handleLayerClick = (layerId: string) => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoveredLayerId(null);
    setActiveLayer(layerId as any);
  };

  // Load both West Bengal CD Blocks and Gram Panchayats GeoJSONs
  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetchBlocksGeoJson(),
      fetchPanchayatsGeoJson()
    ]).then(([bData, pData]) => {
      if (!mounted) return;
      setBlocksData(bData);
      setPanchayatsData(pData);
      setLoading(false);
    }).catch(err => {
      console.error('Failed to load West Bengal GeoJSON layers:', err);
      if (!mounted) return;
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  // Unique list of all districts extracted from blocksData
  const districtsList = useMemo(() => {
    if (!blocksData?.features) return [];
    const set = new Set<string>();
    blocksData.features.forEach((f: any) => {
      if (f.properties?.district_name) set.add(f.properties.district_name);
    });
    return Array.from(set).sort();
  }, [blocksData]);

  // Unique list of blocks for the currently selected district
  const blocksForDistrict = useMemo(() => {
    if (!blocksData?.features || !selectedDistrict) return [];
    const set = new Set<string>();
    blocksData.features.forEach((f: any) => {
      if (f.properties?.district_name === selectedDistrict && f.properties?.block_name) {
        set.add(f.properties.block_name);
      }
    });
    return Array.from(set).sort();
  }, [blocksData, selectedDistrict]);

  // Extract visible features according to current selection and hierarchy
  const activeFeatures = useMemo(() => {
    if (hierarchyLevel === 'PANCHAYAT' && selectedBlockName && panchayatsData?.features) {
      return panchayatsData.features.filter((f: any) => {
        const pBlock = (f.properties?.block_name || '').toLowerCase().trim();
        const target = selectedBlockName.toLowerCase().trim();
        return pBlock === target || pBlock.includes(target) || target.includes(pBlock);
      });
    }
    if (blocksData?.features) {
      if (selectedDistrict) {
        return blocksData.features.filter((f: any) => f.properties?.district_name === selectedDistrict);
      }
      return blocksData.features;
    }
    return [];
  }, [hierarchyLevel, selectedBlockName, panchayatsData, blocksData, selectedDistrict]);

  // Aggregated live KPIs over active features
  const dataStats = useMemo(() => {
    if (!activeFeatures || activeFeatures.length === 0) {
      return { avgRefined: '30.5', avgOfficial: '31.0', meanResidual: '0.50', highReliabilityRate: 100, count: 0 };
    }
    let sumRefined = 0;
    let sumOfficial = 0;
    let sumAbsResidual = 0;
    let highReliabilityCount = 0;

    activeFeatures.forEach((f: any) => {
      const props = f.properties || {};
      const ref = typeof props.refined_tmax === 'number' ? props.refined_tmax : 30.5;
      const off = typeof props.official_tmax === 'number' ? props.official_tmax : 31.0;
      const corr = typeof props.correction_tmax === 'number' ? props.correction_tmax : (ref - off);
      const rel = props.reliability || 'HIGH';

      sumRefined += ref;
      sumOfficial += off;
      sumAbsResidual += Math.abs(corr);
      if (rel === 'HIGH' || rel === 'VERY_HIGH') highReliabilityCount++;
    });

    const count = activeFeatures.length;
    return {
      avgRefined: (sumRefined / count).toFixed(1),
      avgOfficial: (sumOfficial / count).toFixed(1),
      meanResidual: (sumAbsResidual / count).toFixed(2),
      highReliabilityRate: Math.round((highReliabilityCount / count) * 100),
      count
    };
  }, [activeFeatures]);

  // Constituent Panchayats for Intra-Block Differential & Anomaly Engine (USPs 3 & 5)
  const constituentPanchayats: PanchayatItem[] = useMemo(() => {
    if (!panchayatsData?.features) return [];
    const targetBlock = selectedBlockName || (selectedFeature?.block_name ? selectedFeature.block_name : 'Barrackpore-II');
    const target = targetBlock.toLowerCase().trim();

    const matches = panchayatsData.features.filter((f: any) => {
      const pBlock = (f.properties?.block_name || '').toLowerCase().trim();
      return pBlock === target || pBlock.includes(target) || target.includes(pBlock);
    });

    const fallbackList = matches.length > 0 ? matches : panchayatsData.features.slice(0, 10);

    return fallbackList.map((f: any, idx: number) => {
      const p = f.properties || {};
      return {
        id: p.id || idx + 1,
        name: p.panchayat_name || p.village_name || `Panchayat ${idx + 1}`,
        panchayat_name: p.panchayat_name || p.village_name,
        block_name: p.block_name || targetBlock,
        district_name: p.district_name || selectedDistrict || 'West Bengal',
        lgd_code: p.lgd_code || `GP-${idx + 1}`,
        village_name: p.village_name || p.panchayat_name,
        latitude: typeof p.latitude === 'number' ? p.latitude : (p.lat ? Number(p.lat) : 22.75),
        longitude: typeof p.longitude === 'number' ? p.longitude : (p.lng ? Number(p.lng) : 88.38),
        area_sqkm: p.area_sqkm || 5.0,
        elevation_m: p.elevation_m || (15 + (idx % 8) * 3),
        slope_deg: p.slope_deg || 1.0,
        official_tmax: p.official_tmax || 31.0,
        refined_tmax: p.refined_tmax || 30.5,
        correction_tmax: p.correction_tmax || -0.5,
        soil_type: p.soil_type || 'Gangetic Deep Silt Loam',
        dominant_crop: p.dominant_crop || 'Aman & Boro Paddy, Jute, Potato, Mustard'
      } as PanchayatItem;
    });
  }, [panchayatsData, selectedBlockName, selectedFeature, selectedDistrict]);

  // Filtered features for the comparative data table
  const filteredFeatures = useMemo(() => {
    if (!dataSearchTerm.trim()) return activeFeatures.slice(0, 60);
    const term = dataSearchTerm.toLowerCase();
    return activeFeatures.filter((f: any) => {
      const name = (f.properties?.panchayat_name || f.properties?.village_name || f.properties?.block_name || '').toLowerCase();
      const dist = (f.properties?.district_name || '').toLowerCase();
      return name.includes(term) || dist.includes(term);
    }).slice(0, 60);
  }, [activeFeatures, dataSearchTerm]);

  const handleTableRowClick = (props: any, f: any) => {
    setSelectedFeature(props);
    if (mapInstanceRef.current && f) {
      try {
        const layer = L.geoJSON(f);
        const bounds = layer.getBounds();
        if (bounds.isValid()) {
          mapInstanceRef.current.fitBounds(bounds, { maxZoom: 13, padding: [40, 40] });
        }
      } catch {
        // ignore
      }
    }
  };

  // Initialize Satellite Map of India with High-Resolution Imagery & Country Bounds
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Default view zoomed in to West Bengal with full national India satellite bounds
    const map = L.map(mapContainerRef.current, {
      center: [23.5, 87.8],
      zoom: 7.5,
      minZoom: 4,
      maxZoom: 18,
      maxBounds: [[5.0, 65.0], [38.5, 100.0]], // Full territorial envelope of India
      maxBoundsViscosity: 0.8,
      worldCopyJump: false,
      zoomControl: false
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    // Dedicated Labels Pane to ensure all cities, towns, and location names stay visible above colored polygons (overlayPane = 400)
    // but strictly BEHIND hover tooltips (9000) and detail popups (9500)
    map.createPane('labelsPane');
    const labelsPane = map.getPane('labelsPane');
    if (labelsPane) {
      labelsPane.style.zIndex = '450'; // On top of overlayPane (400), but below markerPane (600) and tooltipPane (9000)
      labelsPane.style.pointerEvents = 'none'; // Critical: allow clicks and hovers to pass through to polygons
    }

    // Elevate tooltipPane and popupPane to ensure all hover tooltips and detail popups always render in front of all tiles and roads
    const tooltipPane = map.getPane('tooltipPane');
    if (tooltipPane) {
      tooltipPane.style.zIndex = '9000';
    }

    const popupPane = map.getPane('popupPane');
    if (popupPane) {
      popupPane.style.zIndex = '9500';
    }

    // High-Resolution Esri World Imagery Satellite Tile Layer (Bottom Base)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Satellite Imagery &copy; Esri, Maxar, Earthstar Geographics, Survey of India',
      maxZoom: 18
    }).addTo(map);

    // Administrative Boundaries, Cities & Places Overlay (Rendered in top labelsPane above polygons - 100% Free, No API Key, No Watermark)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
      pane: 'labelsPane',
      maxZoom: 18,
      opacity: 1.0
    }).addTo(map);

    // Transportation, Highways & Major Road Labels (100% Free, No API Key, No Watermark)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {
      pane: 'labelsPane',
      maxZoom: 18,
      opacity: 0.85
    }).addTo(map);

    // Cleanly close any lingering tooltips on move or zoom
    map.on('zoomstart movestart dragstart', () => {
      safeCloseAllTooltips(map);
    });

    // Track zoom changes for Level-of-Detail (LOD) automation
    map.on('zoomend', () => {
      const z = map.getZoom();
      setCurrentZoom(z);
      safeCloseAllTooltips(map);

      // If user zooms way out to the regional state overview (<= 7.5), reset back to All Blocks
      if (z <= 7.5 && hierarchyLevelRef.current === 'PANCHAYAT') {
        setHierarchyLevel('BLOCK');
        hierarchyLevelRef.current = 'BLOCK';
        setSelectedBlockName(null);
        selectedBlockNameRef.current = null;
        setSelectedBlock('');
        setSelectedFeature(null);
      }
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Color functions for choropleth (National MoES / IMD 3-Color Verified Standard)
  const getFeatureColor = (props: any, layerType: string): string => {
    if (layerType === 'refined_tmax' || layerType === 'official_tmax') {
      const val = props.refined_tmax || props.official_tmax || 31.0;
      return val > 32.2 ? '#dc2626' : val > 30.8 ? '#eab308' : '#16a34a';
    }
    if (layerType === 'correction_tmax') {
      const val = Math.abs(props.correction_tmax || 0.0);
      return val > 0.8 ? '#dc2626' : val > 0.3 ? '#eab308' : '#16a34a';
    }
    if (layerType === 'reliability' || layerType === 'treeshap') {
      const rel = props.reliability || 'HIGH';
      return rel === 'HIGH' ? '#16a34a' : rel === 'MEDIUM' ? '#eab308' : '#dc2626';
    }
    return '#16a34a';
  };

  // Reset View to Entire West Bengal (All CD Blocks)
  const handleResetToBlocks = () => {
    if (mapInstanceRef.current) {
      safeCloseAllTooltips(mapInstanceRef.current);
      mapInstanceRef.current.setView([23.8, 88.0], 7.5);
    }
    setHierarchyLevel('BLOCK');
    hierarchyLevelRef.current = 'BLOCK';
    setSelectedDistrict('');
    setSelectedBlock('');
    setSelectedBlockName(null);
    selectedBlockNameRef.current = null;
    setSelectedFeature(null);
  };

  // Handler for District Dropdown Selection
  const handleDistrictSelect = (dist: string) => {
    setSelectedDistrict(dist);
    setSelectedBlock('');
    setSelectedBlockName(null);
    selectedBlockNameRef.current = null;
    setHierarchyLevel('BLOCK');
    hierarchyLevelRef.current = 'BLOCK';
    setSelectedFeature(null);

    if (mapInstanceRef.current) {
      safeCloseAllTooltips(mapInstanceRef.current);
      if (!dist) {
        mapInstanceRef.current.setView([23.8, 88.0], 7.5);
      } else if (blocksData?.features) {
        const distFeatures = blocksData.features.filter((f: any) => f.properties?.district_name === dist);
        if (distFeatures.length > 0) {
          const tempLayer = L.geoJSON({ type: 'FeatureCollection', features: distFeatures } as any);
          mapInstanceRef.current.fitBounds(tempLayer.getBounds(), { padding: [30, 30], maxZoom: 10 });
        }
      }
    }
  };

  // Handler for Block Dropdown Selection
  const handleBlockSelect = (bName: string) => {
    setSelectedBlock(bName);
    if (!bName) {
      setSelectedBlockName(null);
      selectedBlockNameRef.current = null;
      setHierarchyLevel('BLOCK');
      hierarchyLevelRef.current = 'BLOCK';
      setSelectedFeature(null);
      if (mapInstanceRef.current && selectedDistrict && blocksData?.features) {
        safeCloseAllTooltips(mapInstanceRef.current);
        const distFeatures = blocksData.features.filter((f: any) => f.properties?.district_name === selectedDistrict);
        if (distFeatures.length > 0) {
          const tempLayer = L.geoJSON({ type: 'FeatureCollection', features: distFeatures } as any);
          mapInstanceRef.current.fitBounds(tempLayer.getBounds(), { padding: [30, 30], maxZoom: 10 });
        }
      }
      return;
    }

    const bFeat = blocksData?.features?.find((f: any) => f.properties?.block_name === bName);
    if (bFeat && mapInstanceRef.current) {
      safeCloseAllTooltips(mapInstanceRef.current);
      setSelectedFeature(bFeat.properties);
      setSelectedBlockName(bName);
      selectedBlockNameRef.current = bName;
      setHierarchyLevel('PANCHAYAT');
      hierarchyLevelRef.current = 'PANCHAYAT';

      const tempLayer = L.geoJSON(bFeat as any);
      mapInstanceRef.current.fitBounds(tempLayer.getBounds(), { padding: [40, 40], maxZoom: 13 });
    }
  };

  // Update Layers based on hierarchyLevel ('BLOCK' vs 'PANCHAYAT') and active choropleth variable
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // 1. Clean up existing layers & close open tooltips safely
    safeCloseAllTooltips(map);

    if (blocksLayerRef.current) {
      map.removeLayer(blocksLayerRef.current);
      blocksLayerRef.current = null;
    }
    if (panchayatsLayerRef.current) {
      map.removeLayer(panchayatsLayerRef.current);
      panchayatsLayerRef.current = null;
    }

    const isBlockView = hierarchyLevel === 'BLOCK';

    // 2. LEVEL 1: Render ONLY CD Blocks when in BLOCK view
    if (isBlockView && blocksData) {
      const blocksLayer = L.geoJSON(blocksData, {
        style: (feature) => {
          const props = feature?.properties || {};
          const isDistMatch = !selectedDistrict || props.district_name === selectedDistrict;
          const fillColor = getFeatureColor(props, activeLayer);
          return {
            fillColor: fillColor,
            weight: isDistMatch ? 1.6 : 0.8,
            opacity: isDistMatch ? 0.95 : 0.35,
            color: isDistMatch ? '#0f172a' : '#475569',
            fillOpacity: isDistMatch ? 0.38 : 0.12
          };
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties || {};

          // Hover Tooltip with block name and instruction (renders in tooltipPane at zIndex 9000 in front of map)
          layer.bindTooltip(
            `<div style="font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; font-size: 11.5px; line-height: 1.45; text-align: left;">
               <div style="font-weight: 800; color: #34d399; font-size: 13.5px; letter-spacing: 0.2px; margin-bottom: 3px;">${props.block_name}</div>
               <div style="color: #cbd5e1; font-size: 11px; font-weight: 500;">${getTranslation(language, 'district_label')} <span style="color: #ffffff; font-weight: 600;">${props.district_name}</span></div>
               <div style="font-size: 10px; color: #6ee7b7; font-weight: 600; margin-top: 4px; display: flex; align-items: center; gap: 4px;">
                 <span>👉</span> <span>${getTranslation(language, 'tooltip_click_zoom')}</span>
               </div>
             </div>`,
            {
              sticky: false,
              direction: 'top',
              offset: [0, -12],
              opacity: 1.0,
              pane: 'tooltipPane',
              className: 'block-map-tooltip'
            }
          );

          layer.on({
            mouseover: (e) => {
              // Close any other open tooltip to prevent stacking
              safeCloseAllTooltips(map);
              const l = e.target;
              l.setStyle({ weight: 2.8, color: '#ffffff', fillOpacity: 0.58 });
              try { layer.openTooltip(); } catch {}
            },
            mouseout: (e) => {
              blocksLayer.resetStyle(e.target);
              try { if (typeof layer.closeTooltip === 'function') layer.closeTooltip(); } catch {}
              safeCloseAllTooltips(map);
            },
            click: (e) => {
              L.DomEvent.stopPropagation(e);
              safeCloseAllTooltips(map);
              try { if (typeof layer.closeTooltip === 'function') layer.closeTooltip(); } catch {}

              setSelectedFeature(props);
              if (props.district_name) setSelectedDistrict(props.district_name);
              if (props.block_name) {
                setSelectedBlock(props.block_name);
                setSelectedBlockName(props.block_name);
                selectedBlockNameRef.current = props.block_name;
              }

              // 1. Switch hierarchy level to PANCHAYAT
              setHierarchyLevel('PANCHAYAT');
              hierarchyLevelRef.current = 'PANCHAYAT';

              // 2. Smoothly zoom directly into clicked block bounds
              const bounds = (layer as any).getBounds();
              map.fitBounds(bounds, { maxZoom: 13, padding: [40, 40] });
            }
          });
        }
      }).addTo(map);

      blocksLayerRef.current = blocksLayer;
    }

    // 3. LEVEL 2: Render constituent Gram Panchayats ONLY for the selected block
    if (!isBlockView && panchayatsData) {
      const normSelected = selectedBlockName ? selectedBlockName.toLowerCase().replace(/[^a-z0-9]/g, '') : null;

      // Add subtle background block boundary outline (non-interactive so it does not block clicks)
      if (blocksData) {
        const bgOutlineLayer = L.geoJSON(blocksData, {
          interactive: false,
          style: (feature) => {
            const props = feature?.properties || {};
            const normB = (props.block_name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const isSelected = normSelected && normB === normSelected;
            return {
              fillColor: isSelected ? 'rgba(16, 185, 129, 0.04)' : 'transparent',
              weight: isSelected ? 3.5 : 1,
              opacity: isSelected ? 0.9 : 0.25,
              color: isSelected ? '#10b981' : '#64748b',
              fillOpacity: isSelected ? 0.04 : 0,
              dashArray: isSelected ? undefined : '4, 4'
            };
          }
        }).addTo(map);
        blocksLayerRef.current = bgOutlineLayer;
      }

      // Add the Gram Panchayats Layer on top â€” FILTERED STRICTLY to constituent panchayats of selected block
      const panchayatsLayer = L.geoJSON(panchayatsData, {
        filter: (feature) => {
          // If no specific block was selected, DO NOT show Gram Panchayats
          if (!normSelected) return false;
          const props = feature?.properties || {};
          const bName = props.block_name || '';
          const normB = bName.toLowerCase().replace(/[^a-z0-9]/g, '');
          return normSelected === normB;
        },
        style: (feature) => {
          const props = feature?.properties || {};
          const fillColor = getFeatureColor(props, activeLayer);
          const isSelected = selectedFeature && selectedFeature.lgd_code === props.lgd_code;

          return {
            fillColor: fillColor,
            weight: isSelected ? 3.0 : 1.8,
            opacity: 0.95,
            color: isSelected ? '#facc15' : '#ffffff',
            fillOpacity: isSelected ? 0.55 : 0.35
          };
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties || {};

          // Clean on-hover tooltip (renders in tooltipPane at zIndex 9000 in front of map)
          layer.bindTooltip(`
            <div style="font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; font-size: 11.5px; line-height: 1.45; text-align: left;">
              <div style="font-weight: 800; color: #34d399; font-size: 13px; margin-bottom: 2px;">${props.panchayat_name} GP</div>
              <div style="color: #cbd5e1; font-size: 10.5px;">${getTranslation(language, 'village_label')} <span style="color: #ffffff; font-weight: 600;">${props.village_name || props.panchayat_name}</span></div>
              <div style="font-size: 11px; color: #38bdf8; font-weight: 700; margin-top: 3px;">${getTranslation(language, 'ai_refined_label')} ${(props.refined_tmax || 30.5).toFixed(1)}°C</div>
              <div style="font-size: 10px; color: #a7f3d0; font-weight: 600; margin-top: 3px;">${getTranslation(language, 'tooltip_click_telemetry')}</div>
            </div>
          `, {
            permanent: false,
            direction: 'top',
            offset: [0, -12],
            opacity: 1.0,
            pane: 'tooltipPane',
            className: 'panchayat-map-tooltip'
          });

          layer.on({
            mouseover: (e) => {
              safeCloseAllTooltips(map);
              const l = e.target;
              l.setStyle({ weight: 3.0, color: '#facc15', fillOpacity: 0.65 });
              try { layer.openTooltip(); } catch {}
            },
            mouseout: (e) => {
              panchayatsLayer.resetStyle(e.target);
              try { if (typeof layer.closeTooltip === 'function') layer.closeTooltip(); } catch {}
              safeCloseAllTooltips(map);
            },
            click: (e) => {
              L.DomEvent.stopPropagation(e);
              safeCloseAllTooltips(map);
              try { if (typeof layer.closeTooltip === 'function') layer.closeTooltip(); } catch {}
              setSelectedFeature(props);

              const pItem: PanchayatItem = {
                id: props.id || 1,
                lgd_code: props.lgd_code || 'GP-19-001',
                name: props.panchayat_name || props.village_name || 'Gram Panchayat',
                panchayat_name: props.panchayat_name || props.village_name,
                village_name: props.village_name,
                block_id: props.block_code || 2011,
                block_name: props.block_name || selectedBlockName || 'Block',
                district_name: props.district_name || selectedDistrict || 'District',
                latitude: typeof props.latitude === 'number' ? props.latitude : (props.lat ? Number(props.lat) : 23.4123),
                longitude: typeof props.longitude === 'number' ? props.longitude : (props.lng ? Number(props.lng) : 88.4891),
                area_sqkm: props.area_sqkm || 5.0,
                elevation_m: props.elevation_m || 25,
                slope_deg: props.slope_deg || 1.0,
                soil_type: props.soil_type || 'Gangetic Deep Silt Loam',
                dominant_crop: props.dominant_crop || 'Aman & Boro Paddy, Jute, Potato, Mustard',
                official_tmax: props.official_tmax || 31.0,
                refined_tmax: props.refined_tmax || 30.5,
                correction_tmax: props.correction_tmax || -0.5,
                reliability: props.reliability || 'HIGH'
              };

              const popupDiv = document.createElement('div');
              popupDiv.style.minWidth = '250px';
              popupDiv.style.fontFamily = 'sans-serif';

              popupDiv.innerHTML = `
                <div style="border-bottom: 1px solid rgba(16, 185, 129, 0.4); padding-bottom: 8px; margin-bottom: 8px;">
                  <div style="font-size: 0.68rem; font-weight: 800; color: #34d399; text-transform: uppercase; letter-spacing: 0.05em;">GRAM PANCHAYAT</div>
                  <div style="font-weight: 900; color: #ffffff; font-size: 1.15rem; margin-top: 1px;">${props.panchayat_name} GP</div>
                  <div style="font-size: 0.75rem; color: #94a3b8; font-style: italic;">Village: ${props.village_name || props.panchayat_name}</div>
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 4px;">
                    <span style="font-size: 0.72rem; color: #38bdf8; font-family: monospace; font-weight: 700;">${props.lgd_code}</span>
                    <span style="font-size: 0.7rem; color: #e2e8f0; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); padding: 1px 6px; border-radius: 4px; font-weight: 600;">${props.district_name}</span>
                  </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 0.72rem; margin-bottom: 8px;">
                  <div style="background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.1); padding: 5px 7px; border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 0.65rem; font-weight: 600;">BLOCK</div>
                    <div style="color: #ffffff; font-weight: 700;">${props.block_name}</div>
                  </div>
                  <div style="background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.1); padding: 5px 7px; border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 0.65rem; font-weight: 600;">SRTM ELEVATION</div>
                    <div style="color: #38bdf8; font-weight: 700; font-family: monospace;">${props.elevation_m || 25} m</div>
                  </div>
                  <div style="background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.1); padding: 5px 7px; border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 0.65rem; font-weight: 600;">NWP BASELINE</div>
                    <div style="color: #cbd5e1; font-weight: 700; font-family: monospace;">${(props.official_tmax || 31.0).toFixed(1)}°C</div>
                  </div>
                  <div style="background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.1); padding: 5px 7px; border-radius: 8px;">
                    <div style="color: #94a3b8; font-size: 0.65rem; font-weight: 600;">AI REFINED TMAX</div>
                    <div style="color: #34d399; font-weight: 800; font-family: monospace;">${(props.refined_tmax || 30.5).toFixed(1)}°C</div>
                  </div>
                </div>
                <div style="font-size: 0.68rem; color: #94a3b8; margin-bottom: 8px;">
                  Crop: <strong style="color: #a7f3d0;">${props.dominant_crop || 'Aman & Boro Paddy, Jute, Potato'}</strong>
                </div>
              `;

              const btn = document.createElement('button');
              btn.className = 'w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer mt-1 flex items-center justify-center gap-1.5';
              btn.innerHTML = '<span>View Telemetry Details →</span>';
              btn.onclick = (event) => {
                event.stopPropagation();
                onSelectPanchayat(pItem);
                setTelemetryModalPanchayat(pItem);
              };

              popupDiv.appendChild(btn);
              layer.bindPopup(popupDiv, { maxWidth: 300, minWidth: 240 }).openPopup(e.latlng);
            }
          });
        }
      }).addTo(map);

      panchayatsLayer.bringToFront();
      panchayatsLayerRef.current = panchayatsLayer;
    }

  }, [blocksData, panchayatsData, activeLayer, hierarchyLevel, selectedBlockName, selectedDistrict, selectedFeature, language]);

  const isLight = theme === 'light';

  return (
    <div className={`w-full flex flex-col gap-4 font-sans ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
      
      {/* Control Ribbon with Administrative Cascading Dropdowns */}
      <div className={`border rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isLight ? 'bg-white border-slate-200 shadow-slate-200/50' : 'bg-slate-900 border-slate-800 shadow-black/50'
      }`}>
        <div>
          <h2 className={`text-lg font-black flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            <MapPin className="w-5 h-5 text-emerald-500" />
            {getTranslation(language, 'admin_gis_title')}
          </h2>
          <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            {getTranslation(language, 'admin_gis_subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Administrative Cascading Selector: [State] -> [District] -> [Block] */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* 1. State Selector */}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${
              isLight ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-300'
            }`}>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-mono">{getTranslation(language, 'state_label')}</span>
              <span className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>{getTranslation(language, 'state_wb')}</span>
            </div>

            {/* 2. District Dropdown */}
            <select
              value={selectedDistrict}
              onChange={(e) => handleDistrictSelect(e.target.value)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer transition-colors ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-800 hover:border-slate-400'
                  : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700'
              }`}
            >
              <option value="">{getTranslation(language, 'all_districts_option')}</option>
              {districtsList.map(d => (
                <option key={d} value={d}>{formatDropdownOption(d, language)}</option>
              ))}
            </select>

            {/* 3. Block Dropdown */}
            <select
              value={selectedBlock}
              onChange={(e) => handleBlockSelect(e.target.value)}
              disabled={!selectedDistrict}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-800 hover:border-slate-400'
                  : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700'
              }`}
            >
              <option value="">
                {selectedDistrict ? getTranslation(language, 'select_block_option') : getTranslation(language, 'choose_district_first')}
              </option>
              {blocksForDistrict.map(b => (
                <option key={b} value={b}>{formatDropdownOption(b, language)}</option>
              ))}
            </select>

            {/* Quick Reset Button */}
            {(selectedDistrict || selectedBlockName || hierarchyLevel === 'PANCHAYAT') && (
              <button
                onClick={handleResetToBlocks}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-sm text-emerald-600 ${
                  isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300' : 'bg-slate-800 hover:bg-slate-700 border-slate-700'
                }`}
                title="Reset view to all West Bengal CD blocks"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{getTranslation(language, 'all_blocks_btn')}</span>
              </button>
            )}
          </div>

          {/* Layer Switches & 0.7s Hover Meaning Box & Data Drawer Toggle */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: 'refined_tmax', label: getTranslation(language, 'layer_refined_tmax') },
              { id: 'official_tmax', label: getTranslation(language, 'layer_official_tmax') },
              { id: 'correction_tmax', label: getTranslation(language, 'layer_correction_tmax') },
              { id: 'reliability', label: getTranslation(language, 'layer_reliability') }
            ].map((layer, idx) => {
              const isHovered = hoveredLayerId === layer.id;
              const meaning = isHovered ? getLayerMeaning(layer.id, language) : null;

              return (
                <div key={layer.id} className="relative">
                  <button
                    onClick={() => handleLayerClick(layer.id)}
                    onMouseEnter={() => handleLayerMouseEnter(layer.id)}
                    onMouseLeave={handleLayerMouseLeave}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer relative ${
                      activeLayer === layer.id
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm'
                        : isLight
                        ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {layer.label}
                  </button>

                  {/* 0.7s Hover Meaning Popover Anchored Directly Below THIS Button */}
                  {isHovered && meaning && (
                    <div 
                      className={`absolute top-full mt-2.5 z-[1100] w-[370px] sm:w-[410px] max-w-[calc(100vw-2.5rem)] p-4 rounded-2xl border shadow-2xl animate-in fade-in zoom-in-95 duration-150 pointer-events-auto backdrop-blur-2xl box-border overflow-hidden ${
                        idx === 0
                          ? 'left-0'
                          : idx === 1
                          ? 'left-0 sm:-left-6'
                          : idx === 2
                          ? 'left-0 sm:-left-20'
                          : 'right-0 sm:right-0'
                      } ${
                        isLight
                          ? 'bg-white/98 border-emerald-400/60 text-slate-900 shadow-slate-300/70'
                          : 'bg-slate-900/98 border-emerald-500/60 text-white shadow-black/80'
                      }`}
                      onMouseEnter={() => {}}
                      onMouseLeave={handleLayerMouseLeave}
                    >
                      {/* Upward Pointer Caret Arrow pointing directly to the button */}
                      <div className={`absolute -top-1.5 w-3 h-3 rotate-45 border-t border-l ${
                        idx === 0
                          ? 'left-6'
                          : idx === 1
                          ? 'left-10'
                          : idx === 2
                          ? 'left-24'
                          : 'right-10'
                      } ${
                        isLight ? 'bg-white border-emerald-400/60' : 'bg-slate-900 border-emerald-500/60'
                      }`} />

                      <div className={`border-b pb-2.5 mb-3 ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
                        <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase font-bold tracking-wider mb-1 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse shrink-0" />
                          <span>{meaning.badge}</span>
                        </div>
                        <h4 className={`text-[13.5px] font-black mb-2.5 leading-snug ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          <span>{meaning.title}</span>
                        </h4>

                        <div className={`p-2 rounded-lg border text-[11px] font-mono font-medium flex items-start gap-2 max-w-full overflow-hidden ${
                          isLight 
                            ? 'bg-emerald-50/90 border-emerald-300 text-emerald-900' 
                            : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                        }`}>
                          <span className="text-[9.5px] uppercase font-sans font-bold text-emerald-600 dark:text-emerald-400 shrink-0 tracking-wider pt-0.5">
                            {language === 'hi-IN' ? 'नियम / सूत्र:' : language === 'bn-IN' ? 'নিয়ম / সূত্র:' : 'Rule / Logic:'}
                          </span>
                          <span className="break-words font-mono select-all leading-relaxed flex-1">
                            {meaning.formula}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2.5 text-xs">
                        <p className={`leading-relaxed font-medium ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                          {meaning.summary}
                        </p>

                        <div className={`p-2.5 rounded-xl border space-y-1 ${
                          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/90 border-slate-800/90'
                        }`}>
                          <div className="text-[10.5px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wide flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                            <span>
                              {language === 'hi-IN' ? 'वैज्ञानिक आधार एवं डाउनस्केलिंग' : language === 'bn-IN' ? 'বৈজ্ঞানিক ভিত্তি ও ডাউনস্কেলিং' : 'Physical Science & Downscaling'}
                            </span>
                          </div>
                          <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                            {meaning.science}
                          </p>
                        </div>

                        <div className={`p-2.5 rounded-xl border space-y-1 ${
                          isLight ? 'bg-emerald-50 border-emerald-200' : 'bg-emerald-950/40 border-emerald-800/50'
                        }`}>
                          <div className="text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide flex items-center gap-1.5">
                            <Sprout className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>
                              {language === 'hi-IN' ? 'कृषि एवं फसल सुरक्षा लाभ' : language === 'bn-IN' ? 'কৃষি ও ফসল সুরক্ষা সুবিধা' : 'Agronomic Impact & Safety'}
                            </span>
                          </div>
                          <p className={`text-[11px] leading-relaxed ${isLight ? 'text-emerald-800' : 'text-emerald-200'}`}>
                            {meaning.benefit}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Admin Live Data Telemetry Expand/Collapse Button */}
            <button
              onClick={() => setShowDataDrawer(prev => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 shadow-sm ${
                showDataDrawer
                  ? 'bg-emerald-600 border-emerald-500 text-white shadow-emerald-900/40 ring-2 ring-emerald-500/30'
                  : isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
              }`}
              title="Expand to inspect live comparative administrative data"
            >
              <BarChart2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>{showDataDrawer ? getTranslation(language, 'btn_hide_data') : getTranslation(language, 'btn_compare_data')}</span>
              {showDataDrawer ? <ChevronUp className="w-3.5 h-3.5 ml-0.5" /> : <ChevronDown className="w-3.5 h-3.5 ml-0.5" />}
            </button>

            {/* Multi-Channel Advisory Broadcast Trigger */}
            <button
              onClick={() => setIsDeliveryModalOpen(true)}
              className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer shrink-0 border border-emerald-400/30 active:scale-95"
              title="Broadcast precision agromet advisory via WhatsApp, rural SMS gateway (mKisan), or emergency alert"
            >
              <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-200 shrink-0" />
              <span>{language === 'hi-IN' ? 'सलाह प्रसारण' : language === 'bn-IN' ? 'পরামর্শ প্রচার' : 'Advisory Gateway'}</span>
            </button>
          </div>
        </div>
      </div>



      {/* Expandable Administrative Data Telemetry & Comparison Panel */}
      {showDataDrawer && (
        <div className={`border rounded-2xl p-4 shadow-2xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-200 ${
          isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-800 text-white'
        }`}>
          {/* Drawer Header */}
          <div className={`flex flex-wrap items-center justify-between gap-3 border-b pb-3 ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
            <div>
              <h3 className={`text-sm font-extrabold flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                <Sliders className="w-4 h-4 text-emerald-500" />
                {getTranslation(language, 'data_insights_title')}
              </h3>
              <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {getTranslation(language, 'data_insights_subtitle')}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold ${
                isLight ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
              }`}>
                {hierarchyLevel === 'BLOCK'
                  ? `${dataStats.count} ${language === 'hi-IN' ? 'प्रखंड (CD Blocks)' : language === 'bn-IN' ? 'সিডি ব্লক' : 'CD Blocks'}`
                  : `${dataStats.count} ${language === 'hi-IN' ? 'ग्राम पंचायतें' : language === 'bn-IN' ? 'গ্রাম পঞ্চায়েত' : 'Gram Panchayats'}`}
              </span>
              <button
                onClick={() => setShowDataDrawer(false)}
                className={`p-1 rounded-lg transition-colors cursor-pointer text-xs ${
                  isLight ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                ✕
              </button>
            </div>
          </div>

          {/* 4 Live Aggregated KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
              <div className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{getTranslation(language, 'stat_avg_refined')}</div>
              <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">{dataStats.avgRefined}°C</div>
            </div>
            <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
              <div className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{getTranslation(language, 'stat_avg_nwp')}</div>
              <div className={`text-xl font-extrabold font-mono mt-0.5 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{dataStats.avgOfficial}°C</div>
            </div>
            <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
              <div className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{getTranslation(language, 'stat_mean_residual')}</div>
              <div className="text-xl font-extrabold text-sky-600 dark:text-sky-400 font-mono mt-0.5">±{dataStats.meanResidual}°C</div>
            </div>
            <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
              <div className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{getTranslation(language, 'stat_reliability_rate')}</div>
              <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 font-mono mt-0.5">{dataStats.highReliabilityRate}%</div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${isLight ? 'text-slate-400' : 'text-slate-500'}`} />
              <input
                type="text"
                placeholder={getTranslation(language, 'table_search_placeholder')}
                value={dataSearchTerm}
                onChange={(e) => setDataSearchTerm(e.target.value)}
                className={`w-full pl-8 pr-7 py-1.5 rounded-xl border text-xs outline-none transition-colors ${
                  isLight 
                    ? 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-emerald-500' 
                    : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                }`}
              />
              {dataSearchTerm && (
                <button
                  onClick={() => setDataSearchTerm('')}
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 text-xs cursor-pointer ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'}`}
                >
                  ✕
                </button>
              )}
            </div>

            <div className={`text-xs hidden sm:block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {language === 'hi-IN' ? 'मानचित्र पर हाइलाइट करने के लिए पंक्ति पर क्लिक करें' : language === 'bn-IN' ? 'মানচিত্রে দেখতে সারিতে ক্লিক করুন' : 'Click any row to focus & inspect on map'}
            </div>
          </div>

          {/* Comparative Data Table */}
          <div className={`overflow-x-auto max-h-64 overflow-y-auto rounded-xl border ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
            <table className={`w-full text-left text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              <thead className={`font-mono text-[11px] uppercase tracking-wider sticky top-0 z-10 border-b ${
                isLight ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-slate-950 text-slate-400 border-slate-800'
              }`}>
                <tr>
                  <th className="py-2.5 px-3">{getTranslation(language, 'table_unit_name')}</th>
                  <th className="py-2.5 px-3">{getTranslation(language, 'table_district')}</th>
                  <th className="py-2.5 px-3 font-mono">{getTranslation(language, 'table_official')}</th>
                  <th className="py-2.5 px-3 font-mono">{getTranslation(language, 'table_refined')}</th>
                  <th className="py-2.5 px-3 font-mono">{getTranslation(language, 'table_correction')}</th>
                  <th className="py-2.5 px-3">{getTranslation(language, 'table_gate')}</th>
                  <th className="py-2.5 px-3">{getTranslation(language, 'table_elevation')}</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isLight ? 'divide-slate-200 bg-white' : 'divide-slate-800/60 bg-slate-900/60'}`}>
                {filteredFeatures.map((f: any, idx: number) => {
                  const props = f.properties || {};
                  const unitName = props.panchayat_name || props.village_name || props.block_name || `Unit #${idx + 1}`;
                  const district = props.district_name || selectedDistrict || 'West Bengal';
                  const off = (props.official_tmax || 31.0).toFixed(1);
                  const ref = (props.refined_tmax || 30.5).toFixed(1);
                  const corr = typeof props.correction_tmax === 'number' ? props.correction_tmax : (parseFloat(ref) - parseFloat(off));
                  const rel = props.reliability || 'HIGH';
                  const elev = props.elevation_m || 25;

                  const isPositive = corr > 0.05;
                  const isNegative = corr < -0.05;

                  return (
                    <tr 
                      key={props.lgd_code || idx}
                      onClick={() => handleTableRowClick(props, f)}
                      className={`transition-colors cursor-pointer ${isLight ? 'hover:bg-emerald-50/60' : 'hover:bg-slate-800/70'}`}
                    >
                      <td className={`py-2 px-3 font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
                        <span>{unitName}</span>
                      </td>
                      <td className={`py-2 px-3 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{district}</td>
                      <td className={`py-2 px-3 font-mono ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>{off}°C</td>
                      <td className="py-2 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">{ref}°C</td>
                      <td className="py-2 px-3 font-mono">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          isNegative
                            ? isLight ? 'bg-sky-100 text-sky-700 border border-sky-300' : 'bg-sky-950 text-sky-400 border border-sky-800'
                            : isPositive
                            ? isLight ? 'bg-amber-100 text-amber-700 border border-amber-300' : 'bg-amber-950 text-amber-400 border border-amber-800'
                            : isLight ? 'bg-slate-100 text-slate-600' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {corr > 0 ? `+${corr.toFixed(2)}` : corr.toFixed(2)}°C
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                          isLight ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-emerald-950 text-emerald-400 border-emerald-800'
                        }`}>
                          <ShieldCheck className="w-3 h-3" />
                          {rel}
                        </span>
                      </td>
                      <td className={`py-2 px-3 font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{elev}m</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTableRowClick(props, f);
                            if (props.block_name && hierarchyLevel === 'BLOCK') {
                              handleBlockSelect(props.block_name);
                            }
                          }}
                          className={`px-2 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer hover:bg-emerald-600 hover:text-white ${
                            isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {hierarchyLevel === 'BLOCK' ? 'Zoom →' : 'Inspect'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Level-of-Detail Dynamic HUD Banner */}
      <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-medium transition-colors ${
        hierarchyLevel === 'BLOCK'
          ? isLight ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
          : isLight ? 'bg-sky-50 border-sky-200 text-sky-800' : 'bg-sky-950/40 border-sky-800/60 text-sky-300'
      }`}>
        <div className="flex items-center gap-2">
          {hierarchyLevel === 'BLOCK' ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span>
                <strong>{getTranslation(language, 'lod_level_1')}</strong> — {getTranslation(language, 'lod_level_1_desc')}
              </span>
            </>
          ) : (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              <span>
                <strong>{getTranslation(language, 'lod_level_2')}</strong> — {getTranslation(language, 'lod_level_2_desc')} <strong>{selectedBlockName ? ` ${selectedBlockName}` : ''}</strong> {selectedDistrict ? `(${selectedDistrict})` : ''}.
              </span>
            </>
          )}
        </div>

        {hierarchyLevel === 'PANCHAYAT' && (
          <button
            onClick={handleResetToBlocks}
            className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer shrink-0 ml-2 ${
              isLight ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100' : 'bg-slate-900 border-slate-700 text-white hover:bg-slate-800'
            }`}
          >
            <ArrowLeft className="w-3 h-3 text-emerald-500" />
            {getTranslation(language, 'back_to_blocks')}
          </button>
        )}
      </div>

      {/* Map Display & Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 relative">
          <div className={`w-full h-[620px] rounded-2xl overflow-hidden border shadow-2xl relative ${
            isLight ? 'border-slate-300' : 'border-slate-800'
          }`}>
            <div ref={mapContainerRef} className="w-full h-full" />

            {/* Map Legend */}
            <div className={`absolute bottom-4 left-4 z-[1000] backdrop-blur-md border rounded-xl p-3 shadow-2xl text-xs font-sans ${
              isLight
                ? 'bg-white/95 border-slate-300 text-slate-800'
                : 'bg-slate-900/95 border-slate-800 text-white'
            }`}>
              <div className={`font-bold mb-1.5 flex items-center gap-1.5 border-b pb-1 ${isLight ? 'text-slate-700 border-slate-200' : 'text-slate-200 border-slate-800'}`}>
                <Layers className="w-3.5 h-3.5 text-emerald-500" />
                <span>{getTranslation(language, 'legend_title')}</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]" />
                  <span>{getTranslation(language, 'legend_favourable')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#eab308]" />
                  <span>{getTranslation(language, 'legend_watch')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626]" />
                  <span>{getTranslation(language, 'legend_alert')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Polygon Telemetry Inspector */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {selectedFeature ? (
            <div className={`border rounded-2xl p-5 shadow-xl space-y-4 ${
              isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-800 text-white'
            }`}>
              <div className={`flex items-start justify-between border-b pb-3 ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
                <div>
                  <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase font-bold tracking-wider">
                    {selectedFeature.village_name || selectedFeature.panchayat_name ? getTranslation(language, 'gram_panchayat_badge') : getTranslation(language, 'cd_block_badge')}
                  </div>
                  <h3 className={`text-lg font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {selectedFeature.panchayat_name || selectedFeature.block_name}
                  </h3>
                  {selectedFeature.village_name && (
                    <div className={`text-xs italic ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{getTranslation(language, 'village_label')} {selectedFeature.village_name}</div>
                  )}
                  <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-bold block mt-1">
                    {getTranslation(language, 'lgd_code_label')} {selectedFeature.lgd_code}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedFeature(null)}
                  className={`cursor-pointer text-sm ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'}`}
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className={`p-3 rounded-xl border space-y-1 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                  <span className={`text-[10px] uppercase font-bold block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{getTranslation(language, 'admin_metadata_title')}</span>
                  <div className={isLight ? 'text-slate-700' : 'text-slate-300'}>{getTranslation(language, 'block_label')} <strong className={isLight ? 'text-slate-900' : 'text-white'}>{selectedFeature.block_name}</strong></div>
                  <div className={isLight ? 'text-slate-700' : 'text-slate-300'}>{getTranslation(language, 'district_label')} <strong className={isLight ? 'text-slate-900' : 'text-white'}>{selectedFeature.district_name}</strong></div>
                  <div className={isLight ? 'text-slate-700' : 'text-slate-300'}>{getTranslation(language, 'pilot_state_label')} <strong className="text-emerald-600 dark:text-emerald-400">{getTranslation(language, 'state_wb')}</strong></div>
                  <div className={isLight ? 'text-slate-700' : 'text-slate-300'}>{getTranslation(language, 'area_label')} <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{selectedFeature.area_sqkm || 5.0} km²</strong></div>
                </div>

                <div className={`p-3 rounded-xl border space-y-1 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                  <span className={`text-[10px] uppercase font-bold block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{getTranslation(language, 'srtm_terrain_title')}</span>
                  <div className={isLight ? 'text-slate-700' : 'text-slate-300'}>{getTranslation(language, 'elevation_label')} <strong className="text-sky-600 dark:text-sky-400 font-mono">{selectedFeature.elevation_m || 25} m</strong></div>
                  <div className={isLight ? 'text-slate-700' : 'text-slate-300'}>{getTranslation(language, 'soil_profile_label')} <strong className={isLight ? 'text-slate-900' : 'text-white'}>{localizeSoilType(selectedFeature.soil_type, language)}</strong></div>
                  <div className={isLight ? 'text-slate-700' : 'text-slate-300'}>{getTranslation(language, 'dominant_crops_label')} <strong className="text-emerald-600 dark:text-emerald-400">{localizeDominantCrops(selectedFeature.dominant_crop || selectedFeature.dominant_crops, language)}</strong></div>
                </div>

                <div className={`p-3 rounded-xl border space-y-1 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                  <span className={`text-[10px] uppercase font-bold block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{getTranslation(language, 'two_stage_downscaling_title')}</span>
                  <div className="flex justify-between">
                    <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>{getTranslation(language, 'official_nwp_label')}</span>
                    <span className={`font-mono ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>{(selectedFeature.official_tmax || 31.0).toFixed(1)}°C</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>{getTranslation(language, 'ai_refined_label')}</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-extrabold">{(selectedFeature.refined_tmax || 30.5).toFixed(1)}°C</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>{getTranslation(language, 'residual_dy_label')}</span>
                    <span className="font-mono text-sky-600 dark:text-sky-400">{(selectedFeature.correction_tmax || -0.5).toFixed(2)}°C</span>
                  </div>
                </div>

                {/* Micro-Hazard Anomaly Evaluation (USP 5) */}
                {selectedFeature.refined_tmax && (
                  selectedFeature.refined_tmax >= 31.4 ? (
                    <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                      isLight ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                    }`}>
                      <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                      <div>
                        <div className="font-bold text-[11px]">{getTranslation(language, 'heat_trap_title', 'Micro-Hazard: Localized Heat Island Trap')}</div>
                        <div className="text-[10px] opacity-80">{getTranslation(language, 'heat_trap_desc', 'Surface temperature runs higher than rural surroundings due to low canopy cover.')}</div>
                      </div>
                    </div>
                  ) : (selectedFeature.elevation_m && selectedFeature.elevation_m < 16) ? (
                    <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                      isLight ? 'bg-sky-50 border-sky-300 text-sky-900' : 'bg-sky-950/40 border-sky-500/40 text-sky-300'
                    }`}>
                      <Waves className="w-4 h-4 text-sky-500 shrink-0" />
                      <div>
                        <div className="font-bold text-[11px]">{getTranslation(language, 'inundation_trap_title', 'Micro-Hazard: Low-Lying Inundation Basin')}</div>
                        <div className="text-[10px] opacity-80">{getTranslation(language, 'inundation_trap_desc', 'Low elevation & flat slope (<1°) impedes fast runoff after convective showers.')}</div>
                      </div>
                    </div>
                  ) : null
                )}

                {/* If selectedFeature is a CD Block, offer quick zoom into its constituent Panchayats */}
                {!selectedFeature.village_name && hierarchyLevel === 'BLOCK' ? (
                  <button
                    onClick={() => handleBlockSelect(selectedFeature.block_name)}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-3"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>{getTranslation(language, 'zoom_panchayats_btn')}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      const pItem: PanchayatItem = {
                        id: selectedFeature.id || 1,
                        name: selectedFeature.panchayat_name || selectedFeature.village_name || selectedFeature.block_name || 'Gram Panchayat',
                        panchayat_name: selectedFeature.panchayat_name || selectedFeature.block_name,
                        block_name: selectedFeature.block_name || selectedBlockName || 'Block',
                        district_name: selectedFeature.district_name || selectedDistrict || 'District',
                        lgd_code: selectedFeature.lgd_code || 'GP-19-001',
                        village_name: selectedFeature.village_name || selectedFeature.panchayat_name,
                        latitude: typeof selectedFeature.latitude === 'number'
                          ? selectedFeature.latitude
                          : (selectedFeature.lat ? Number(selectedFeature.lat) : 23.4123),
                        longitude: typeof selectedFeature.longitude === 'number'
                          ? selectedFeature.longitude
                          : (selectedFeature.lng ? Number(selectedFeature.lng) : 88.4891),
                        area_sqkm: selectedFeature.area_sqkm || 5.0,
                        elevation_m: selectedFeature.elevation_m || 25,
                        slope_deg: selectedFeature.slope_deg || 1.0,
                        official_tmax: selectedFeature.official_tmax || 31.0,
                        refined_tmax: selectedFeature.refined_tmax || 30.5,
                        correction_tmax: selectedFeature.correction_tmax || -0.5,
                        soil_type: selectedFeature.soil_type || 'Gangetic Deep Silt Loam',
                        dominant_crop: selectedFeature.dominant_crop || 'Aman & Boro Paddy, Jute, Potato, Mustard'
                      };
                      onSelectPanchayat(pItem);
                      setTelemetryModalPanchayat(pItem);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-3"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>{getTranslation(language, 'view_telemetry_btn')}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className={`border rounded-2xl p-6 text-center h-full flex flex-col items-center justify-center space-y-2 ${
              isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}>
              <Compass className="w-8 h-8 text-emerald-500 animate-pulse" />
              <h4 className={`text-sm font-bold ${isLight ? 'text-slate-700' : 'text-white'}`}>{getTranslation(language, 'inspector_placeholder_title')}</h4>
              <p className="text-xs max-w-xs leading-relaxed">
                {getTranslation(language, 'inspector_placeholder_desc')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Intra-Block Microclimate Differential & Micro-Hazard Anomaly Engine (USPs 3 & 5) */}
      <div className="w-full">
        <IntraBlockDifferentialCard
          blockName={selectedBlockName || selectedFeature?.block_name || 'Barrackpore-II'}
          districtName={selectedDistrict || selectedFeature?.district_name || 'North 24 Parganas'}
          panchayats={constituentPanchayats}
          selectedPanchayat={selectedFeature ? {
            id: selectedFeature.id || 1,
            name: selectedFeature.panchayat_name || selectedFeature.village_name || selectedFeature.block_name || 'Selected',
            panchayat_name: selectedFeature.panchayat_name || selectedFeature.block_name,
            block_name: selectedFeature.block_name || selectedBlockName || 'Block',
            district_name: selectedFeature.district_name || selectedDistrict || 'District',
            lgd_code: selectedFeature.lgd_code || 'GP-001',
            village_name: selectedFeature.village_name,
            latitude: typeof selectedFeature.latitude === 'number' ? selectedFeature.latitude : 22.75,
            longitude: typeof selectedFeature.longitude === 'number' ? selectedFeature.longitude : 88.38,
            elevation_m: selectedFeature.elevation_m || 25,
            slope_deg: selectedFeature.slope_deg || 1.0,
            official_tmax: selectedFeature.official_tmax || 31.0,
            refined_tmax: selectedFeature.refined_tmax || 30.5,
            correction_tmax: selectedFeature.correction_tmax || -0.5,
            soil_type: selectedFeature.soil_type || 'Gangetic Deep Silt Loam',
            dominant_crop: selectedFeature.dominant_crop || 'Aman & Boro Paddy, Jute, Potato'
          } as PanchayatItem : null}
          onSelectPanchayat={(p) => {
            onSelectPanchayat(p);
            if (panchayatsData?.features) {
              const feat = panchayatsData.features.find((f: any) => {
                const props = f.properties || {};
                return props.lgd_code === p.lgd_code || props.panchayat_name === p.name || props.village_name === p.name;
              });
              if (feat) {
                setSelectedFeature(feat.properties);
                if (mapInstanceRef.current) {
                  try {
                    const l = L.geoJSON(feat);
                    const b = l.getBounds();
                    if (b.isValid()) {
                      mapInstanceRef.current.fitBounds(b, { maxZoom: 14, padding: [40, 40] });
                    }
                  } catch {}
                }
                return;
              }
            }
            setSelectedFeature(p as any);
          }}
          language={language}
          theme={theme}
        />
      </div>

      {/* Interactive Telemetry Modal */}
      {telemetryModalPanchayat && (
        <ErrorBoundary fallbackTitle="Telemetry Details Unavailable">
          <TelemetryModal
            panchayat={telemetryModalPanchayat}
            isOpen={Boolean(telemetryModalPanchayat)}
            onClose={() => setTelemetryModalPanchayat(null)}
            language={language}
            theme={theme}
          />
        </ErrorBoundary>
      )}

      {/* Multi-Channel Advisory Broadcast Modal (WhatsApp, Rural SMS, Disaster Mgmt) */}
      <AdvisoryDeliveryModal
        isOpen={isDeliveryModalOpen}
        onClose={() => setIsDeliveryModalOpen(false)}
        panchayatName={
          selectedFeature?.panchayat_name
            ? `${selectedFeature.panchayat_name} GP`
            : (selectedPanchayat?.name || selectedPanchayat?.panchayat_name || liveWeather?.current.locationName || 'West Bengal Command Center')
        }
        currentWeather={liveWeather?.current || null}
        forecast7Day={liveWeather?.forecast7Day || []}
        language={language}
        theme={theme}
      />

    </div>
  );
};

export default GisMapTab;

