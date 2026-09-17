import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, MapPin, Info, Sparkles, Compass, ShieldCheck, ArrowLeft, ZoomIn } from 'lucide-react';
import { PanchayatItem } from '../types';
import { fetchBlocksGeoJson, fetchPanchayatsGeoJson } from '../api/client';

interface GisMapTabProps {
  onSelectPanchayat: (p: PanchayatItem) => void;
}

export const GisMapTab: React.FC<GisMapTabProps> = ({ onSelectPanchayat }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const blocksLayerRef = useRef<L.GeoJSON | null>(null);
  const panchayatsLayerRef = useRef<L.GeoJSON | null>(null);

  const [activeLayer, setActiveLayer] = useState<'refined_tmax' | 'official_tmax' | 'correction_tmax' | 'reliability' | 'treeshap'>('refined_tmax');
  const [hierarchyLevel, setHierarchyLevel] = useState<'BLOCK' | 'PANCHAYAT'>('BLOCK');
  const [blocksData, setBlocksData] = useState<any>(null);
  const [panchayatsData, setPanchayatsData] = useState<any>(null);
  const [selectedBlockName, setSelectedBlockName] = useState<string | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentZoom, setCurrentZoom] = useState<number>(7.5);

  const hierarchyLevelRef = useRef<'BLOCK' | 'PANCHAYAT'>('BLOCK');
  const selectedBlockNameRef = useRef<string | null>(null);

  // Keep refs in sync with state
  useEffect(() => {
    hierarchyLevelRef.current = hierarchyLevel;
  }, [hierarchyLevel]);

  useEffect(() => {
    selectedBlockNameRef.current = selectedBlockName;
  }, [selectedBlockName]);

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

  // Initialize Map Centered on West Bengal with World-Wrap Glitch Fix & Regional Bounds
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // West Bengal regional center [23.8, 88.0], zoom 7.5 to fit all 22 districts
    const map = L.map(mapContainerRef.current, {
      center: [23.8, 88.0],
      zoom: 7.5,
      minZoom: 6,
      maxZoom: 16,
      maxBounds: [[20.5, 84.8], [27.8, 90.8]], // Constrained strictly to West Bengal / East India
      maxBoundsViscosity: 1.0,
      worldCopyJump: false,
      zoomControl: false
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    // OpenStreetMap Tile Layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors, MoES, IMD-GKMS, Survey of India',
      maxZoom: 16,
      noWrap: true,
      bounds: [[20.5, 84.8], [27.8, 90.8]]
    }).addTo(map);

    // Track zoom changes for Level-of-Detail (LOD) automation
    map.on('zoomend', () => {
      const z = map.getZoom();
      setCurrentZoom(z);
      // Only reset to BLOCK view if the user manually zooms way out to the regional state overview (<= 7.5)
      if (z <= 7.5 && hierarchyLevelRef.current === 'PANCHAYAT') {
        setHierarchyLevel('BLOCK');
        hierarchyLevelRef.current = 'BLOCK';
        setSelectedBlockName(null);
        selectedBlockNameRef.current = null;
      } else if (z >= 10.5 && hierarchyLevelRef.current === 'BLOCK') {
        setHierarchyLevel('PANCHAYAT');
        hierarchyLevelRef.current = 'PANCHAYAT';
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
      mapInstanceRef.current.setView([23.8, 88.0], 7.5);
    }
    setHierarchyLevel('BLOCK');
    hierarchyLevelRef.current = 'BLOCK';
    setSelectedBlockName(null);
    selectedBlockNameRef.current = null;
    setSelectedFeature(null);
  };

  // Update Layers based on hierarchyLevel ('BLOCK' vs 'PANCHAYAT') and active choropleth variable
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // 1. Clean up existing layers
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
          const fillColor = getFeatureColor(props, activeLayer);
          return {
            fillColor: fillColor,
            weight: 1.5,
            opacity: 0.9,
            color: '#065f46',
            fillOpacity: 0.70
          };
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties || {};

          // Hover Tooltip with block name and instruction
          layer.bindTooltip(`<strong>${props.block_name}</strong> (${props.district_name})<br/><span style="font-size:10px; color:#10b981;">👉 Click to zoom into Gram Panchayats</span>`, {
            sticky: true,
            className: 'block-map-tooltip'
          });

          layer.on({
            mouseover: (e) => {
              const l = e.target;
              l.setStyle({ weight: 2.5, color: '#ffffff', fillOpacity: 0.90 });
              l.bringToFront();
            },
            mouseout: (e) => {
              blocksLayer.resetStyle(e.target);
            },
            click: (e) => {
              L.DomEvent.stopPropagation(e);
              setSelectedFeature(props);
              setSelectedBlockName(props.block_name);
              selectedBlockNameRef.current = props.block_name;

              // 1. Switch hierarchy level to PANCHAYAT
              setHierarchyLevel('PANCHAYAT');
              hierarchyLevelRef.current = 'PANCHAYAT';

              // 2. Smoothly zoom directly into clicked block bounds
              const bounds = (layer as any).getBounds();
              map.fitBounds(bounds, { maxZoom: 12, padding: [30, 30] });
            }
          });
        }
      }).addTo(map);

      blocksLayerRef.current = blocksLayer;
    }

    // 3. LEVEL 2: Render constituent Gram Panchayats when in PANCHAYAT view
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

      // Add the Gram Panchayats Layer on top
      const panchayatsLayer = L.geoJSON(panchayatsData, {
        filter: (feature) => {
          // If a specific block was selected, show the Gram Panchayats belonging to that block using exact normalized match
          if (!normSelected) return true;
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
            weight: isSelected ? 3.5 : 2.0,
            opacity: 1.0,
            color: isSelected ? '#facc15' : '#ffffff',
            fillOpacity: isSelected ? 0.95 : 0.88
          };
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties || {};

          // Permanent center label badge showing Gram Panchayat name and AI temperature
          layer.bindTooltip(`
            <div style="font-family: sans-serif; font-size: 10px; font-weight: 800; color: #ffffff; text-align: center; text-shadow: 0 1px 2px rgba(0,0,0,0.8);">
              <div>${props.panchayat_name} GP</div>
              <div style="font-size: 9px; color: #38bdf8; font-weight: 700; margin-top: 1px;">AI: ${(props.refined_tmax || 30.5).toFixed(1)}°C</div>
            </div>
          `, {
            permanent: true,
            direction: 'center',
            className: 'panchayat-center-label'
          });

          layer.on({
            mouseover: (e) => {
              const l = e.target;
              l.setStyle({ weight: 4.0, color: '#facc15', fillOpacity: 0.98 });
              l.bringToFront();
            },
            mouseout: (e) => {
              panchayatsLayer.resetStyle(e.target);
            },
            click: (e) => {
              L.DomEvent.stopPropagation(e);
              setSelectedFeature(props);

              const pItem: PanchayatItem = {
                id: props.id || 1,
                lgd_code: props.lgd_code,
                name: props.panchayat_name || props.village_name || 'Gram Panchayat',
                block_id: props.block_code || 2011,
                block_name: props.block_name || selectedBlockName || 'Block',
                district_name: props.district_name || 'District',
                latitude: props.latitude,
                longitude: props.longitude,
                area_sqkm: props.area_sqkm || 5.0,
                elevation_m: props.elevation_m,
                slope_deg: props.slope_deg,
                soil_type: props.soil_type,
                dominant_crop: props.dominant_crop
              };

              const popupDiv = document.createElement('div');
              popupDiv.style.minWidth = '250px';
              popupDiv.style.fontFamily = 'sans-serif';

              popupDiv.innerHTML = `
                <div style="border-bottom: 1px solid rgba(16, 185, 129, 0.4); padding-bottom: 6px; margin-bottom: 6px;">
                  <div style="font-size: 0.68rem; font-weight: 700; color: #10b981; text-transform: uppercase;">GRAM PANCHAYAT</div>
                  <div style="font-weight: 800; color: #0f172a; font-size: 1.1rem;">${props.panchayat_name} GP</div>
                  <div style="font-size: 0.75rem; color: #475569; font-style: italic;">Village: ${props.village_name || props.panchayat_name}</div>
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 3px;">
                    <span style="font-size: 0.72rem; color: #0284c7; font-family: monospace; font-weight: 700;">${props.lgd_code}</span>
                    <span style="font-size: 0.7rem; color: #475569; background: rgba(0,0,0,0.06); padding: 1px 6px; border-radius: 4px; font-weight: 600;">${props.district_name}</span>
                  </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-size: 0.72rem; margin-bottom: 8px;">
                  <div style="background: rgba(16, 185, 129, 0.08); padding: 4px 6px; border-radius: 6px;">
                    <div style="color: #64748b; font-size: 0.65rem;">BLOCK</div>
                    <div style="color: #0f172a; font-weight: 700;">${props.block_name}</div>
                  </div>
                  <div style="background: rgba(16, 185, 129, 0.08); padding: 4px 6px; border-radius: 6px;">
                    <div style="color: #64748b; font-size: 0.65rem;">SRTM ELEVATION</div>
                    <div style="color: #0284c7; font-weight: 700; font-family: monospace;">${props.elevation_m || 25} m</div>
                  </div>
                  <div style="background: rgba(16, 185, 129, 0.08); padding: 4px 6px; border-radius: 6px;">
                    <div style="color: #64748b; font-size: 0.65rem;">NWP BASELINE</div>
                    <div style="color: #475569; font-weight: 700; font-family: monospace;">${(props.official_tmax || 31.0).toFixed(1)}°C</div>
                  </div>
                  <div style="background: rgba(16, 185, 129, 0.08); padding: 4px 6px; border-radius: 6px;">
                    <div style="color: #64748b; font-size: 0.65rem;">AI REFINED TMAX</div>
                    <div style="color: #10b981; font-weight: 800; font-family: monospace;">${(props.refined_tmax || 30.5).toFixed(1)}°C</div>
                  </div>
                </div>
                <div style="font-size: 0.68rem; color: #64748b; margin-bottom: 6px;">
                  Crop: <strong style="color: #059669;">${props.dominant_crop || 'Aman & Boro Paddy, Jute, Potato'}</strong>
                </div>
              `;

              const btn = document.createElement('button');
              btn.className = 'w-full py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500 transition-colors cursor-pointer mt-1';
              btn.innerHTML = 'View Telemetry Details →';
              btn.onclick = (event) => {
                event.stopPropagation();
                onSelectPanchayat(pItem);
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

  }, [blocksData, panchayatsData, activeLayer, hierarchyLevel, selectedBlockName]);

  return (
    <div className="w-full flex flex-col gap-4 font-sans">
      
      {/* Control Ribbon */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4 text-white">
        <div>
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-500" />
            West Bengal Agromet GIS Command Center
          </h2>
          <p className="text-xs text-slate-400">
            Hierarchical Level-of-Detail (LOD): Initial view displays 347 CD blocks. Zoom in or click a block to inspect constituent Gram Panchayats.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Hierarchy Level Indicator / Switches */}
          <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold">
            <button
              onClick={handleResetToBlocks}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                hierarchyLevel === 'BLOCK' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              CD Blocks (All WB)
            </button>
            <button
              onClick={() => {
                setHierarchyLevel('PANCHAYAT');
                hierarchyLevelRef.current = 'PANCHAYAT';
                if (mapInstanceRef.current && mapInstanceRef.current.getZoom() < 10) {
                  mapInstanceRef.current.setZoom(10.5);
                }
              }}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                hierarchyLevel === 'PANCHAYAT' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Gram Panchayats
            </button>
          </div>

          {/* Layer Switches */}
          {[
            { id: 'refined_tmax', label: 'Refined Tmax (AI)' },
            { id: 'official_tmax', label: 'Official NWP Tmax' },
            { id: 'correction_tmax', label: 'Residual Correction (ΔY)' },
            { id: 'reliability', label: 'Reliability & Gates' }
          ].map(layer => (
            <button
              key={layer.id}
              onClick={() => setActiveLayer(layer.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                activeLayer === layer.id
                  ? 'bg-emerald-950 border-emerald-500 text-emerald-400 shadow-sm'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {layer.label}
            </button>
          ))}
        </div>
      </div>

      {/* Level-of-Detail Dynamic HUD Banner */}
      <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-medium transition-colors ${
        hierarchyLevel === 'BLOCK'
          ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
          : 'bg-sky-950/40 border-sky-800/60 text-sky-300'
      }`}>
        <div className="flex items-center gap-2">
          {hierarchyLevel === 'BLOCK' ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span>
                <strong>LEVEL-OF-DETAIL 1: CD BLOCKS</strong> — Showing 347 Community Development Blocks across all 22 West Bengal districts. Click any block or zoom in to inspect its constituent Gram Panchayats.
              </span>
            </>
          ) : (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              <span>
                <strong>LEVEL-OF-DETAIL 2: GRAM PANCHAYATS</strong> — Showing constituent Gram Panchayats for <strong>{selectedBlockName ? `Block ${selectedBlockName}` : 'zoomed region'}</strong> with 90m SRTM elevation and AI-downscaled forecasts.
              </span>
            </>
          )}
        </div>

        {hierarchyLevel === 'PANCHAYAT' && (
          <button
            onClick={handleResetToBlocks}
            className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg border border-slate-700 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer shrink-0 ml-2"
          >
            <ArrowLeft className="w-3 h-3 text-emerald-400" />
            Back to All Blocks
          </button>
        )}
      </div>

      {/* Map Display & Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 relative">
          <div className="w-full h-[620px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative">
            <div ref={mapContainerRef} className="w-full h-full" />

            {/* Map Legend */}
            <div className="absolute bottom-4 left-4 z-[1000] bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl p-3 shadow-2xl text-xs font-sans text-white">
              <div className="font-bold text-slate-200 mb-1.5 flex items-center gap-1.5 border-b border-slate-800 pb-1">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>MoES / IMD 3-Color Verified Standard</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]" />
                  <span>Normal / Favourable (&lt; 30.8°C)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#eab308]" />
                  <span>Watch / Advisory Active (30.8°C - 32.2°C)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626]" />
                  <span>High Risk Alert (&gt; 32.2°C)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Polygon Telemetry Inspector */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {selectedFeature ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-white space-y-4">
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                    {selectedFeature.village_name ? 'GRAM PANCHAYAT' : 'COMMUNITY DEVELOPMENT BLOCK'}
                  </div>
                  <h3 className="text-lg font-extrabold text-white">
                    {selectedFeature.panchayat_name || selectedFeature.block_name}
                  </h3>
                  {selectedFeature.village_name && (
                    <div className="text-xs text-slate-400 italic">Village: {selectedFeature.village_name}</div>
                  )}
                  <span className="font-mono text-xs text-emerald-400 font-bold block mt-1">
                    LGD Code: {selectedFeature.lgd_code}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedFeature(null)}
                  className="text-slate-400 hover:text-white cursor-pointer text-sm"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Administrative Metadata</span>
                  <div>Block: <strong className="text-white">{selectedFeature.block_name}</strong></div>
                  <div>District: <strong className="text-white">{selectedFeature.district_name}</strong></div>
                  <div>Pilot State: <strong className="text-emerald-400">West Bengal (State 19)</strong></div>
                  <div>Area: <strong className="text-emerald-400 font-mono">{selectedFeature.area_sqkm} km²</strong></div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">SRTM Terrain & Agronomy</span>
                  <div>Elevation: <strong className="text-sky-400 font-mono">{selectedFeature.elevation_m || 25} m</strong></div>
                  <div>Soil Profile: <strong className="text-white">{selectedFeature.soil_type || 'Gangetic Deep Silt Loam'}</strong></div>
                  <div>Dominant Crops: <strong className="text-emerald-400">{selectedFeature.dominant_crop || 'Aman & Boro Paddy, Jute, Potato'}</strong></div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Two-Stage Downscaling</span>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Official NWP:</span>
                    <span className="font-mono text-slate-200">{(selectedFeature.official_tmax || 31.0).toFixed(1)}°C</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">AI Refined Tmax:</span>
                    <span className="font-mono text-emerald-400 font-extrabold">{(selectedFeature.refined_tmax || 30.5).toFixed(1)}°C</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Residual ΔY:</span>
                    <span className="font-mono text-sky-400">{(selectedFeature.correction_tmax || -0.5).toFixed(2)}°C</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-slate-400 h-full flex flex-col items-center justify-center space-y-2">
              <Compass className="w-8 h-8 text-emerald-500 animate-pulse" />
              <h4 className="text-sm font-bold text-white">Select any CD Block or Gram Panchayat</h4>
              <p className="text-xs max-w-xs leading-relaxed">
                Initially viewing 347 West Bengal CD Blocks. Click on any block to zoom into its constituent Gram Panchayats with 90m SRTM DEM downscaling telemetry.
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default GisMapTab;
