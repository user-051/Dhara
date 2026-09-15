import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  Search, MapPin, Layers, Filter, Compass, Thermometer, Droplet, Wind, Sprout,
  AlertTriangle, RefreshCw, Sun, CloudRain, CloudSun, Clock, ShieldCheck,
  ChevronRight, X, BarChart2, Download, Share2, Radio, CheckCircle2, ChevronDown, Sliders
} from 'lucide-react';
import { PanchayatItem, ForecastComparison, AdvisoryData, ReliabilityData } from '../types';
import {
  fetchPanchayatsGeoJson, fetchForecastComparison, fetchAdvisory,
  fetchReliability, fetchPanchayats, isDemoCacheActive
} from '../api/client';
import { DEMO_DATE_FORMATTED, DEMO_FORECAST_DAYS } from '../utils/dateUtils';

interface GeospatialDashboardProps {
  selectedPanchayat: PanchayatItem | null;
  onSelectPanchayat: (p: PanchayatItem) => void;
}

export const GeospatialDashboard: React.FC<GeospatialDashboardProps> = ({
  selectedPanchayat,
  onSelectPanchayat
}) => {
  // --- States ---
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<'ALL' | 'North Goa' | 'South Goa'>('ALL');
  const [activeLayer, setActiveLayer] = useState<'refined_tmax' | 'rainfall' | 'correction' | 'reliability'>('refined_tmax');
  const [recentSearches, setRecentSearches] = useState<PanchayatItem[]>([]);
  const [geoData, setGeoData] = useState<any>(null);
  const [loadingGeo, setLoadingGeo] = useState<boolean>(true);
  
  // Forecast telemetry state for selected Panchayat
  const [comparison, setComparison] = useState<ForecastComparison | null>(null);
  const [advisory, setAdvisory] = useState<AdvisoryData | null>(null);
  const [reliability, setReliability] = useState<ReliabilityData | null>(null);
  const [loadingForecast, setLoadingForecast] = useState<boolean>(false);
  const [chartMetric, setChartMetric] = useState<'temperature' | 'rainfall'>('temperature');
  const [showAdvancedMath, setShowAdvancedMath] = useState<boolean>(false);

  // Search Results dropdown state
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [allPanchayatsList, setAllPanchayatsList] = useState<PanchayatItem[]>([]);

  // Leaflet Map references
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const geojsonLayerRef = useRef<L.GeoJSON | null>(null);

  // Fetch all panchayats for quick search list
  useEffect(() => {
    Promise.all([fetchPanchayats(5609), fetchPanchayats(5610), fetchPanchayats(5611), fetchPanchayats(5616)])
      .then(results => {
        const combined = results.flat();
        setAllPanchayatsList(combined);
        // Default initial selection if none provided
        if (!selectedPanchayat && combined.length > 0) {
          onSelectPanchayat(combined[0]);
          setRecentSearches([combined[0], combined[1], combined[3]].filter(Boolean));
        }
      })
      .catch(err => console.error('Failed to fetch panchayats for search:', err));
  }, []);

  // Fetch GeoJSON map data
  useEffect(() => {
    fetchPanchayatsGeoJson().then(data => {
      setGeoData(data);
      setLoadingGeo(false);
    }).catch(err => {
      console.error('Failed to load map GeoJSON:', err);
      setLoadingGeo(false);
    });
  }, []);

  // Synchronize dynamic right data panel telemetry when selected Panchayat changes
  useEffect(() => {
    if (selectedPanchayat) {
      setLoadingForecast(true);
      Promise.all([
        fetchForecastComparison(selectedPanchayat.lgd_code),
        fetchAdvisory(selectedPanchayat.lgd_code),
        fetchReliability(selectedPanchayat.lgd_code)
      ]).then(([comp, adv, rel]) => {
        setComparison(comp);
        setAdvisory(adv);
        setReliability(rel);
        setLoadingForecast(false);
      }).catch(err => {
        console.error('Error fetching Panchayat telemetry:', err);
        setLoadingForecast(false);
      });

      // Add to recent searches if not present
      setRecentSearches(prev => {
        const exists = prev.some(p => p.lgd_code === selectedPanchayat.lgd_code);
        if (exists) return prev;
        return [selectedPanchayat, ...prev.slice(0, 4)];
      });
    }
  }, [selectedPanchayat?.lgd_code]);

  // --- Initialize Leaflet Dark Map ---
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center on Goa pilot region [15.38, 73.95], zoom level 10
    const map = L.map(mapContainerRef.current, {
      center: [15.38, 73.95],
      zoom: 10,
      zoomControl: false
    });

    L.control.zoom({ position: 'topleft' }).addTo(map);

    // Deep Dark Canvas Tiles (Esri World Dark Gray Canvas)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Esri, USGS, NOAA, IMD-GKMS',
      maxZoom: 16,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Color functions for map polygon styling based on active layer
  const getFeatureColor = (props: any, layer: string): string => {
    if (layer === 'refined_tmax') {
      const val = props.refined_tmax || 31.0;
      return val > 32.5 ? '#f43f5e' : val > 31.2 ? '#f59e0b' : val > 30.0 ? '#38bdf8' : '#10b981';
    }
    if (layer === 'rainfall') {
      const val = props.rainfall || 12.0;
      return val > 25 ? '#2563eb' : val > 10 ? '#0284c7' : val > 2 ? '#38bdf8' : '#64748b';
    }
    if (layer === 'correction') {
      const val = props.correction_tmax || -0.5;
      return val < -0.5 ? '#0284c7' : val > 0.5 ? '#f59e0b' : '#10b981';
    }
    if (layer === 'reliability') {
      const rel = props.reliability || 'HIGH';
      return rel === 'HIGH' ? '#10b981' : rel === 'MEDIUM' ? '#f59e0b' : '#f43f5e';
    }
    return '#38bdf8';
  };

  // Render & Update GeoJSON layer on Map
  useEffect(() => {
    if (!mapInstanceRef.current || !geoData) return;

    if (geojsonLayerRef.current) {
      mapInstanceRef.current.removeLayer(geojsonLayerRef.current);
    }

    const geoLayer = L.geoJSON(geoData, {
      filter: (feature) => {
        if (districtFilter === 'ALL') return true;
        const distName = feature.properties?.district_name || feature.properties?.DISTRICT;
        return distName === districtFilter;
      },
      style: (feature) => {
        const props = feature?.properties || {};
        const isSelected = selectedPanchayat?.lgd_code === props.lgd_code;
        const color = getFeatureColor(props, activeLayer);

        return {
          fillColor: color,
          weight: isSelected ? 3 : 1.2,
          opacity: 0.9,
          color: isSelected ? '#38bdf8' : '#334155',
          fillOpacity: isSelected ? 0.85 : 0.6
        };
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties || {};
        const panchayatName = props.panchayat_name || props.NAME;
        const blockName = props.block_name || props.SUB_DIST;
        const districtName = props.district_name || props.DISTRICT || 'North Goa';

        layer.on({
          mouseover: (e) => {
            const target = e.target;
            target.setStyle({ weight: 3, opacity: 1, color: '#38bdf8', fillOpacity: 0.9 });
            target.bringToFront();
          },
          mouseout: (e) => {
            if (selectedPanchayat?.lgd_code !== props.lgd_code) {
              geoLayer.resetStyle(e.target);
            }
          },
          click: (e) => {
            const item: PanchayatItem = {
              id: props.id || 1,
              lgd_code: props.lgd_code,
              name: panchayatName,
              block_id: props.block_code || 5609,
              block_name: blockName,
              district_name: districtName,
              latitude: props.latitude || 15.63,
              longitude: props.longitude || 73.74,
              area_sqkm: props.area_sqkm || 12.0,
              elevation_m: props.elevation_m || 20,
              slope_deg: props.slope_deg || 2.0,
              soil_type: props.soil_type || 'Sandy Loam',
              dominant_crop: props.dominant_crop || 'Cashew, Paddy'
            };
            onSelectPanchayat(item);
          }
        });
      }
    }).addTo(mapInstanceRef.current);

    geojsonLayerRef.current = geoLayer;
  }, [geoData, activeLayer, districtFilter, selectedPanchayat?.lgd_code]);

  // Handle Search Input Filtering
  const filteredSearchList = allPanchayatsList.filter(p => {
    const matchesQuery = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.block_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.lgd_code.includes(searchQuery);
    const matchesDistrict = districtFilter === 'ALL' || p.district_name === districtFilter;
    return matchesQuery && matchesDistrict;
  });

  // Dynamic 7-day forecast telemetry generator with consistent DEMO dates
  const generate7DayForecast = () => {
    if (!comparison) {
      return DEMO_FORECAST_DAYS.map((fd, idx) => {
        const tmax = [31.2, 30.8, 29.5, 28.9, 30.1, 31.0, 31.5][idx];
        const tmin = [24.1, 24.0, 23.8, 23.5, 23.9, 24.2, 24.4][idx];
        const rain = [0.0, 2.4, 18.2, 24.5, 8.0, 1.2, 0.0][idx];
        return { ...fd, tmax, tmin, rain, lower: Number((tmax - 0.7).toFixed(1)), upper: Number((tmax + 0.7).toFixed(1)) };
      });
    }

    const baseTmax = comparison.variables.temperature_max?.final_forecast || 31.2;
    const baseTmin = comparison.variables.temperature_min?.final_forecast || 24.1;
    const baseRain = comparison.variables.rainfall_amount?.final_forecast || 0.0;

    const offsets = [
      { dt: 0, dr: 0 },
      { dt: -0.4, dr: 2.4 },
      { dt: -1.7, dr: 18.2 },
      { dt: -2.3, dr: 24.5 },
      { dt: -1.1, dr: 8.0 },
      { dt: -0.2, dr: 1.2 },
      { dt: +0.3, dr: 0.0 },
    ];

    return DEMO_FORECAST_DAYS.map((fd, idx) => {
      const o = offsets[idx];
      const tmax = Number((baseTmax + o.dt).toFixed(1));
      const tmin = Number((baseTmin + o.dt * 0.5).toFixed(1));
      const rain = Number((Math.max(0, baseRain + o.dr)).toFixed(1));
      const lower = Number((tmax - 0.7).toFixed(1));
      const upper = Number((tmax + 0.7).toFixed(1));

      return { ...fd, tmax, tmin, rain, lower, upper };
    });
  };

  const forecastData = generate7DayForecast();
  const maxTemp = Math.max(...forecastData.map(d => d.tmax)) + 2;
  const minTemp = Math.min(...forecastData.map(d => d.tmin)) - 2;
  const maxRain = Math.max(30, ...forecastData.map(d => d.rain));

  return (
    <div className="w-full min-h-[calc(100vh-90px)] flex flex-col gap-3 px-3 lg:px-6 pb-6 text-slate-100">

      {/* Top Controls Ribbon */}
      <div className="w-full bg-slate-900/90 border border-slate-800/90 rounded-2xl p-3.5 backdrop-blur-xl shadow-xl shadow-black/40 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-950/80 border border-sky-800/80 flex items-center justify-center text-sky-400">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
              Geospatial Agromet Forecast Command Center
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 font-mono">
                Full-Bleed GIS
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">
              Microclimate ML prediction mesh downscaled from Block level to Gram Panchayats • <strong className="text-slate-200">{DEMO_DATE_FORMATTED}</strong>
            </p>
          </div>
        </div>

        {/* Offline / Demo Cache Indicator Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-emerald-950/80 border border-emerald-800/80 px-3 py-1.5 rounded-xl text-xs text-emerald-400 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-semibold">Demo Cache Active</span>
          </div>

          <button
            onClick={() => {
              if (selectedPanchayat) {
                setLoadingForecast(true);
                fetchForecastComparison(selectedPanchayat.lgd_code)
                  .then(setComparison)
                  .finally(() => setLoadingForecast(false));
              }
            }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-medium text-xs shadow-md shadow-sky-600/20 transition-all cursor-pointer border border-sky-500/40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingForecast ? 'animate-spin' : ''}`} />
            <span>Sync Telemetry</span>
          </button>
        </div>
      </div>

      {/* Main 3-Column Full-Width Grid (Left Sidebar, GIS Map Center, Right Data Panel) */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        
        {/* ================= LEFT SIDEBAR (SEARCH, FILTERS, RECENT) ================= */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          
          {/* Search Bar Container */}
          <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3.5 shadow-xl relative">
            <label className="block text-[11px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
              Search Panchayat / Block
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search Block or Panchayat..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                className="w-full pl-9 pr-8 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Interactive Search Dropdown Results */}
            {searchFocused && (searchQuery.trim().length > 0 || filteredSearchList.length > 0) && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl max-h-60 overflow-y-auto z-50 p-1 divide-y divide-slate-800">
                {filteredSearchList.length > 0 ? (
                  filteredSearchList.slice(0, 8).map((item) => (
                    <button
                      key={item.lgd_code}
                      onClick={() => {
                        onSelectPanchayat(item);
                        setSearchQuery('');
                      }}
                      className="w-full text-left p-2 hover:bg-slate-800/80 rounded-lg flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="font-semibold text-xs text-slate-100">
                          {item.name} Gram Panchayat
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {item.block_name} Taluka • {item.district_name}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700">
                        {item.lgd_code}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="p-3 text-xs text-slate-500 text-center">
                    No Panchayats matching "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* District & Layer Filter Options */}
          <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3.5 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-sky-400" />
                Filter & Layers
              </span>
              <span className="text-[10px] font-mono text-slate-500">Active: {activeLayer}</span>
            </div>

            {/* District Filter Selector */}
            <div>
              <label className="text-[10px] text-slate-400 font-medium block mb-1">
                District Boundary
              </label>
              <div className="grid grid-cols-3 gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
                {(['ALL', 'North Goa', 'South Goa'] as const).map((dist) => (
                  <button
                    key={dist}
                    onClick={() => setDistrictFilter(dist)}
                    className={`py-1 text-[11px] font-medium rounded-lg transition-all cursor-pointer ${
                      districtFilter === dist
                        ? 'bg-slate-800 text-sky-400 font-semibold border border-slate-700 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {dist === 'ALL' ? 'All Goa' : dist.replace(' Goa', '')}
                  </button>
                ))}
              </div>
            </div>

            {/* Map Choropleth Layer Selector */}
            <div>
              <label className="text-[10px] text-slate-400 font-medium block mb-1">
                Choropleth Variable
              </label>
              <div className="flex flex-col gap-1.5">
                {[
                  { id: 'refined_tmax', label: 'AI Refined Tmax (°C)', color: 'text-amber-400' },
                  { id: 'rainfall', label: 'Predicted Rainfall (mm)', color: 'text-blue-400' },
                  { id: 'correction', label: 'ML Residual Delta (ΔY)', color: 'text-emerald-400' },
                  { id: 'reliability', label: 'Conformal Reliability Score', color: 'text-sky-400' },
                ].map((lyr) => (
                  <button
                    key={lyr.id}
                    onClick={() => setActiveLayer(lyr.id as any)}
                    className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center justify-between cursor-pointer ${
                      activeLayer === lyr.id
                        ? 'bg-sky-950/60 border-sky-600/80 text-sky-300 font-semibold shadow-xs'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                    }`}
                  >
                    <span>{lyr.label}</span>
                    {activeLayer === lyr.id && <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recently Searched Locations */}
          <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3.5 shadow-xl">
            <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Recently Searched</span>
              <span className="text-[10px] font-mono text-slate-500">{recentSearches.length} Saved</span>
            </h3>

            <div className="flex flex-col gap-1.5">
              {recentSearches.map((p) => {
                const isSelected = selectedPanchayat?.lgd_code === p.lgd_code;
                return (
                  <button
                    key={p.lgd_code}
                    onClick={() => onSelectPanchayat(p)}
                    className={`w-full text-left p-2 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-950/60 border-emerald-700/80 text-emerald-200 font-semibold shadow-xs'
                        : 'bg-slate-950/40 border-slate-800 text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isSelected ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                      <div>
                        <div className="text-xs font-medium">{p.name} GP</div>
                        <div className="text-[10px] text-slate-400">{p.block_name} • LGD {p.lgd_code}</div>
                      </div>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Agromet Summary Box */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white rounded-2xl p-3.5 shadow-xl border border-slate-800">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-1">
              <Sprout className="w-4 h-4" />
              <span>Agromet Operational Mesh</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed mb-2.5">
              Synced with IMD Gramin Krishi Mausam Sewa (GKMS) guidance protocols.
            </p>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800">
                <span className="text-slate-400 block">Panchayats</span>
                <span className="font-bold text-xs text-white font-mono">402 Polygons</span>
              </div>
              <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800">
                <span className="text-slate-400 block">Physics Engine</span>
                <span className="font-bold text-xs text-emerald-400 font-mono">XGBoost v1.0</span>
              </div>
            </div>
          </div>

        </div>

        {/* ================= MAIN AREA (FULL-BLEED GIS MAP CENTER) ================= */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-2.5 shadow-xl relative">
            
            {/* Map Header Ribbon */}
            <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-800 mb-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Interactive Cadastral GIS Map
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono text-[10px]">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Click Panchayat Polygon
                </span>
              </div>
            </div>

            {/* Map Canvas Container */}
            <div className="relative w-full h-[660px] lg:h-[calc(100vh-160px)] min-h-[600px] rounded-xl overflow-hidden border border-slate-800 shadow-inner">
              <div ref={mapContainerRef} className="w-full h-full" />

              {/* Floating Active Selected Panchayat Info Banner on Map */}
              {selectedPanchayat && (
                <div className="absolute top-3 right-3 z-[1000] bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl p-3 shadow-2xl text-xs max-w-[220px]">
                  <div className="font-bold text-white truncate">
                    {selectedPanchayat.name} GP
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {selectedPanchayat.block_name} • {selectedPanchayat.district_name}
                  </div>
                  <div className="mt-1.5 pt-1.5 border-t border-slate-800 flex justify-between items-center text-[10px] font-mono text-sky-400">
                    <span>LGD: {selectedPanchayat.lgd_code}</span>
                    <span>Elev: {selectedPanchayat.elevation_m || 25}m</span>
                  </div>
                </div>
              )}

              {/* Floating Map Legend */}
              <div className="absolute bottom-4 left-4 z-[1000] bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl p-2.5 shadow-2xl text-[11px]">
                <div className="font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-sky-400" />
                  <span>
                    {activeLayer === 'refined_tmax' && 'Refined Tmax Scale (°C)'}
                    {activeLayer === 'rainfall' && 'Rainfall Scale (mm)'}
                    {activeLayer === 'correction' && 'ML Correction Delta'}
                    {activeLayer === 'reliability' && 'Forecast Reliability'}
                  </span>
                </div>

                {activeLayer === 'refined_tmax' && (
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="text-emerald-400 font-mono">&lt;30°</span>
                    <div className="w-24 h-2 rounded-full bg-gradient-to-r from-emerald-500 via-sky-400 to-rose-500" />
                    <span className="text-rose-400 font-mono">&gt;32.5°</span>
                  </div>
                )}
                {activeLayer === 'rainfall' && (
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="text-slate-400 font-mono">0mm</span>
                    <div className="w-24 h-2 rounded-full bg-gradient-to-r from-slate-600 via-sky-400 to-blue-600" />
                    <span className="text-blue-400 font-mono">&gt;25mm</span>
                  </div>
                )}
                {activeLayer === 'correction' && (
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-sky-400 font-medium">● Cooling (-0.5°)</span>
                    <span className="text-amber-400 font-medium">● Warming (+0.5°)</span>
                  </div>
                )}
                {activeLayer === 'reliability' && (
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-emerald-400 font-medium">● High</span>
                    <span className="text-amber-400 font-medium">● Medium</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ================= RIGHT-SIDE DATA PANEL (DYNAMIC TELEMETRY) ================= */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          
          {selectedPanchayat ? (
            <div className="flex flex-col gap-3">
              
              {/* --- 1. DATA PANEL HEADER --- */}
              <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3.5 shadow-xl flex flex-col gap-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800/80 font-mono inline-block mb-1">
                      LGD CODE: {selectedPanchayat.lgd_code}
                    </span>
                    <h2 className="text-xl font-black text-white tracking-tight">
                      {selectedPanchayat.name} Gram Panchayat
                    </h2>
                    <p className="text-xs text-slate-400">
                      {selectedPanchayat.block_name} Taluka • {selectedPanchayat.district_name}
                    </p>
                  </div>

                  <div className="text-right flex flex-col items-end">
                    <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-sky-400" />
                      <span>{DEMO_DATE_FORMATTED}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">Forecast Horizon: 7-Day</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 mt-1 pt-2 border-t border-slate-800 text-[10px] font-mono">
                  <div className="bg-slate-950/80 p-1.5 rounded-lg text-center border border-slate-800">
                    <span className="text-slate-400 block text-[9px]">ELEVATION</span>
                    <span className="font-bold text-sky-400">{selectedPanchayat.elevation_m || 14} m</span>
                  </div>
                  <div className="bg-slate-950/80 p-1.5 rounded-lg text-center border border-slate-800">
                    <span className="text-slate-400 block text-[9px]">SOIL TYPE</span>
                    <span className="font-bold text-slate-200 truncate block">{selectedPanchayat.soil_type || 'Sandy Loam'}</span>
                  </div>
                  <div className="bg-slate-950/80 p-1.5 rounded-lg text-center border border-slate-800">
                    <span className="text-slate-400 block text-[9px]">PRIMARY CROP</span>
                    <span className="font-bold text-emerald-400 truncate block">{selectedPanchayat.dominant_crop || 'Cashew, Paddy'}</span>
                  </div>
                </div>
              </div>

              {/* --- 2. EXTREME WEATHER WARNING & ADVISORY BANNER --- */}
              <div className="bg-gradient-to-r from-amber-950/60 via-amber-900/40 to-rose-950/60 border border-amber-700/60 rounded-2xl p-3.5 shadow-xl flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500 text-slate-950 shadow-md shrink-0 mt-0.5">
                  <AlertTriangle className="w-4 h-4 font-bold" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-amber-200 uppercase tracking-wider">
                      Agromet Advisory Alert
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-900 text-amber-100 border border-amber-700">
                      MODERATE RISK
                    </span>
                  </div>
                  <p className="text-xs text-amber-100 font-medium leading-snug">
                    {advisory?.active_advisories[0]?.condition_description ||
                      'Downscaled microclimate indicates favourable humidity (81.5%) for tea mosquito bug emergence in Cashew orchards.'}
                  </p>
                  <div className="mt-2 text-[11px] text-amber-300 font-semibold bg-amber-950/90 p-2 rounded-lg border border-amber-800/80">
                    💡 Action: {advisory?.active_advisories[0]?.recommended_action || 'Spray Lambda-cyhalothrin (0.6 ml/L) during 07:00 AM - 11:00 AM window.'}
                  </div>
                </div>
              </div>

              {/* --- 3. HERO WEATHER METRIC CARD --- */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/40 border border-slate-800 rounded-2xl p-4 shadow-xl relative overflow-hidden">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                      Current Downscaled Temperature
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-black tracking-tight text-white font-mono">
                        {comparison?.variables.temperature_max?.final_forecast?.toFixed(1) || '31.2'}°C
                      </span>
                      <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800 font-mono">
                        {comparison?.variables.temperature_max?.ml_residual_correction > 0 ? '+' : ''}
                        {comparison?.variables.temperature_max?.ml_residual_correction?.toFixed(2) || '-0.65'}°C vs NWP Block
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 font-medium mt-1 flex items-center gap-1.5">
                      <CloudSun className="w-4 h-4 text-amber-400" />
                      <span>Partly Cloudy • Sea Breeze Influenced</span>
                    </div>
                  </div>

                  {/* Weather Icon Visual */}
                  <div className="w-14 h-14 rounded-2xl bg-amber-950/60 border border-amber-800/80 flex items-center justify-center text-amber-400 shadow-lg shrink-0">
                    <Sun className="w-8 h-8 animate-spin-slow" />
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>90% Conformal Range: [30.5°C — 31.8°C]</span>
                  <span className="text-emerald-400 font-semibold">Reliability: High (94.2)</span>
                </div>
              </div>

              {/* --- 4. 2x2 MINIMALIST METRICS GRID --- */}
              <div className="grid grid-cols-2 gap-2.5">
                
                {/* Metric 1: Humidity */}
                <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3 shadow-xl">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider">Humidity</span>
                    <Droplet className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold font-mono text-white">
                    {comparison?.variables.relative_humidity?.final_forecast?.toFixed(1) || '81.5'}%
                  </div>
                  <div className="w-full h-1.5 bg-slate-950 rounded-full mt-2 overflow-hidden border border-slate-800">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '81.5%' }} />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Favourable crop transpiration</span>
                </div>

                {/* Metric 2: Wind Speed */}
                <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3 shadow-xl">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider">Wind Speed</span>
                    <Wind className="w-4 h-4 text-teal-400" />
                  </div>
                  <div className="text-2xl font-bold font-mono text-white">
                    {comparison?.variables.wind_speed?.final_forecast?.toFixed(1) || '12.1'} <span className="text-xs font-normal text-slate-400">km/h</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-950 rounded-full mt-2 overflow-hidden border border-slate-800">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: '45%' }} />
                  </div>
                  <span className="text-[10px] text-emerald-400 mt-1 block">Safe for spraying (&lt;15 km/h)</span>
                </div>

                {/* Metric 3: Soil Moisture */}
                <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3 shadow-xl">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider">Soil Moisture</span>
                    <Sprout className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-bold font-mono text-white">
                    42.5% <span className="text-xs font-normal text-slate-400">VWC</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-950 rounded-full mt-2 overflow-hidden border border-slate-800">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '65%' }} />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Adequate root-zone water</span>
                </div>

                {/* Metric 4: Predicted Rainfall */}
                <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3 shadow-xl">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider">Rainfall</span>
                    <CloudRain className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="text-2xl font-bold font-mono text-white">
                    {comparison?.variables.rainfall_amount?.final_forecast?.toFixed(1) || '0.0'} <span className="text-xs font-normal text-slate-400">mm</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-950 rounded-full mt-2 overflow-hidden border border-slate-800">
                    <div className="h-full bg-sky-500 rounded-full" style={{ width: '15%' }} />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Dry window next 24h</span>
                </div>

              </div>

              {/* --- 5. SIMPLIFIED MICROCLIMATE ATTRIBUTION LIST --- */}
              <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3.5 shadow-xl flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                    Microclimate Adjustments
                  </span>
                  <button
                    onClick={() => setShowAdvancedMath(prev => !prev)}
                    className="text-[10px] text-sky-400 hover:text-sky-300 font-mono font-medium cursor-pointer"
                  >
                    {showAdvancedMath ? 'Hide Advanced View' : 'Advanced View'}
                  </button>
                </div>

                <div className="flex flex-col gap-1.5 text-xs">
                  <div className="flex items-center justify-between bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                    <span className="text-slate-300">Terrain Elevation & Relief</span>
                    <span className="font-mono font-bold text-sky-400">-0.38°C</span>
                  </div>
                  <div className="flex items-center justify-between bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                    <span className="text-slate-300">Coastline Distance & Sea Breeze</span>
                    <span className="font-mono font-bold text-sky-400">-0.18°C</span>
                  </div>
                  <div className="flex items-center justify-between bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                    <span className="text-slate-300">Vegetation Canopy Cover</span>
                    <span className="font-mono font-bold text-sky-400">-0.09°C</span>
                  </div>
                </div>

                {showAdvancedMath && (
                  <div className="mt-1 p-2 rounded-xl bg-slate-950 text-[10px] font-mono text-slate-400 border border-slate-800">
                    <div>Base NWP Value: 31.8°C</div>
                    <div>Sum(SHAP Attributions): -0.65°C</div>
                    <div>Final Panchayat Forecast: 31.15°C</div>
                  </div>
                )}
              </div>

              {/* --- 6. DATA VISUALIZATION: 7-DAY ML FORECAST CHART --- */}
              <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-3.5 shadow-xl flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      7-Day ML Forecast Trend
                    </span>
                  </div>

                  {/* Chart Metric Selector */}
                  <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg text-[10px] border border-slate-800">
                    <button
                      onClick={() => setChartMetric('temperature')}
                      className={`px-2 py-0.5 rounded font-medium cursor-pointer transition-all ${chartMetric === 'temperature' ? 'bg-slate-800 text-sky-300 shadow-xs' : 'text-slate-400'}`}
                    >
                      Temp (°C)
                    </button>
                    <button
                      onClick={() => setChartMetric('rainfall')}
                      className={`px-2 py-0.5 rounded font-medium cursor-pointer transition-all ${chartMetric === 'rainfall' ? 'bg-slate-800 text-blue-300 shadow-xs' : 'text-slate-400'}`}
                    >
                      Rain (mm)
                    </button>
                  </div>
                </div>

                {/* SVG Weather Chart (Tremor Aesthetic) */}
                <div className="w-full h-40 bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 relative flex flex-col justify-between">
                  {chartMetric === 'temperature' ? (
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 300 110">
                      {/* Grid Lines */}
                      <line x1="0" y1="20" x2="300" y2="20" stroke="#1e293b" strokeDasharray="3 3" />
                      <line x1="0" y1="55" x2="300" y2="55" stroke="#1e293b" strokeDasharray="3 3" />
                      <line x1="0" y1="90" x2="300" y2="90" stroke="#1e293b" strokeDasharray="3 3" />

                      {/* Shaded Conformal Uncertainty Area */}
                      <path
                        d={
                          forecastData.reduce((acc, d, i) => {
                            const x = (i / 6) * 280 + 10;
                            const yUpper = 90 - ((d.upper - minTemp) / (maxTemp - minTemp)) * 70;
                            return acc + `${i === 0 ? 'M' : 'L'} ${x} ${yUpper} `;
                          }, '') +
                          forecastData.slice().reverse().reduce((acc, d, i) => {
                            const origIdx = 6 - i;
                            const x = (origIdx / 6) * 280 + 10;
                            const yLower = 90 - ((d.lower - minTemp) / (maxTemp - minTemp)) * 70;
                            return acc + `L ${x} ${yLower} `;
                          }, '') + 'Z'
                        }
                        fill="rgba(56, 189, 248, 0.18)"
                      />

                      {/* Main Temperature Trend Line */}
                      <path
                        d={forecastData.reduce((acc, d, i) => {
                          const x = (i / 6) * 280 + 10;
                          const y = 90 - ((d.tmax - minTemp) / (maxTemp - minTemp)) * 70;
                          return acc + `${i === 0 ? 'M' : 'L'} ${x} ${y} `;
                        }, '')}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />

                      {/* Data Points */}
                      {forecastData.map((d, i) => {
                        const x = (i / 6) * 280 + 10;
                        const y = 90 - ((d.tmax - minTemp) / (maxTemp - minTemp)) * 70;
                        return (
                          <g key={i}>
                            <circle cx={x} cy={y} r="3.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
                            <text x={x} y={y - 7} textAnchor="middle" className="text-[9px] font-mono font-bold fill-slate-200">
                              {d.tmax}°
                            </text>
                            <text x={x} y={106} textAnchor="middle" className="text-[9px] fill-slate-400">
                              {d.day}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  ) : (
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 300 110">
                      <line x1="0" y1="20" x2="300" y2="20" stroke="#1e293b" strokeDasharray="3 3" />
                      <line x1="0" y1="55" x2="300" y2="55" stroke="#1e293b" strokeDasharray="3 3" />

                      {forecastData.map((d, i) => {
                        const x = (i / 6) * 280 + 10;
                        const barHeight = (d.rain / maxRain) * 70;
                        const y = 90 - barHeight;
                        return (
                          <g key={i}>
                            <rect
                              x={x - 7}
                              y={y}
                              width="14"
                              height={Math.max(4, barHeight)}
                              rx="3"
                              fill={d.rain > 15 ? '#2563eb' : '#38bdf8'}
                            />
                            <text x={x} y={y - 5} textAnchor="middle" className="text-[9px] font-mono font-bold fill-slate-200">
                              {d.rain}m
                            </text>
                            <text x={x} y={106} textAnchor="middle" className="text-[9px] fill-slate-400">
                              {d.day}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  )}
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>Legend: ─ ML Forecast • ░ 90% Conformal Range</span>
                  <span>Residual-XGBoost</span>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="flex gap-2">
                <button
                  onClick={() => alert(`Exporting Microclimate Brief for ${selectedPanchayat.name} GP (PDF)`)}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-white text-slate-900 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Report (PDF)</span>
                </button>
                <button
                  onClick={() => alert(`Broadcasting Agromet Advisory SMS to farmers in ${selectedPanchayat.name}`)}
                  className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30 transition-all cursor-pointer border border-emerald-500/40"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>SMS Farmers</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="bg-slate-900/90 border border-slate-800/90 backdrop-blur-xl rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
              <MapPin className="w-12 h-12 text-slate-600 mb-3 animate-bounce" />
              <h3 className="text-base font-bold text-slate-200">Select a Gram Panchayat</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                Click on any geographical polygon on the map or use the search bar to inspect downscaled microclimate forecasts.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default GeospatialDashboard;
