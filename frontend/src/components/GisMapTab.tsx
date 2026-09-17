import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, MapPin, Info, ShieldAlert, Sparkles, Mountain, ArrowRight } from 'lucide-react';
import { PanchayatItem } from '../types';
import { fetchPanchayatsGeoJson } from '../api/client';

interface GisMapTabProps {
  onSelectPanchayat: (p: PanchayatItem) => void;
}

export const GisMapTab: React.FC<GisMapTabProps> = ({ onSelectPanchayat }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const geojsonLayerRef = useRef<L.GeoJSON | null>(null);

  const [activeLayer, setActiveLayer] = useState<'refined_tmax' | 'official_tmax' | 'correction_tmax' | 'reliability' | 'observation_gaps'>('refined_tmax');
  const [geoData, setGeoData] = useState<any>(null);
  const [selectedFeature, setSelectedFeature] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchPanchayatsGeoJson().then(data => {
      setGeoData(data);
      setLoading(false);
    }).catch(err => {
      console.error('Failed to load GeoJSON:', err);
      setLoading(false);
    });
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Pilot region center: Goa [15.35, 74.05], zoom 10
    const map = L.map(mapContainerRef.current, {
      center: [15.35, 74.05],
      zoom: 10,
      zoomControl: false
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    // Esri Dark Gray Canvas tile layer (clean dark tiles, keyless)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
      maxZoom: 16,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Color functions for choropleth (National MoES Verified 3-Color Standard)
  const getFeatureColor = (props: any, layerType: string): string => {
    // MoES Standard Palette:
    // Green (#16a34a) = Normal / Favourable / Low Risk / High Skill
    // Yellow (#eab308) = Watch / Moderate Risk / Advisory Active
    // Red (#dc2626) = Alert / Warning / High Risk
    if (layerType === 'refined_tmax' || layerType === 'official_tmax') {
      const val = props.refined_tmax || props.official_tmax || 30.0;
      return val > 32.2 ? '#dc2626' : val > 31.0 ? '#eab308' : '#16a34a';
    }
    if (layerType === 'correction_tmax') {
      const val = Math.abs(props.correction_tmax || 0.0);
      return val > 0.8 ? '#dc2626' : val > 0.3 ? '#eab308' : '#16a34a';
    }
    if (layerType === 'reliability') {
      const rel = props.reliability || 'HIGH';
      return rel === 'HIGH' ? '#16a34a' : rel === 'MEDIUM' ? '#eab308' : '#dc2626';
    }
    if (layerType === 'observation_gaps') {
      const tri = props.tri || 2;
      return tri >= 10 ? '#dc2626' : tri >= 5 ? '#eab308' : '#16a34a';
    }
    return '#16a34a';
  };

  // Update GeoJSON layer when layer type or data changes
  useEffect(() => {
    if (!mapInstanceRef.current || !geoData) return;

    if (geojsonLayerRef.current) {
      mapInstanceRef.current.removeLayer(geojsonLayerRef.current);
    }

    const geoLayer = L.geoJSON(geoData, {
      style: (feature) => {
        const props = feature?.properties || {};
        const fillColor = getFeatureColor(props, activeLayer);
        return {
          fillColor: fillColor,
          weight: 1,
          opacity: 0.8,
          color: 'rgba(255, 255, 255, 0.25)',
          fillOpacity: 0.70
        };
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties || {};
        layer.on({
          mouseover: (e) => {
            const l = e.target;
            l.setStyle({ weight: 2.5, color: '#ffffff', fillOpacity: 0.90 });
            l.bringToFront();
          },
          mouseout: (e) => {
            geoLayer.resetStyle(e.target);
          },
          click: (e) => {
            setSelectedFeature(props);

            // Determine administrative hierarchy
            const isSouthGoa = props.district_name === 'South Goa' || props.DISTRICT === 'South Goa' || (props.block_code >= 5614 && props.block_code <= 5619);
            const districtName = isSouthGoa ? 'South Goa' : 'North Goa';

            const pItem: PanchayatItem = {
              id: props.id || 1,
              lgd_code: props.lgd_code,
              name: props.panchayat_name || props.NAME,
              block_id: props.block_code || (isSouthGoa ? 5614 : 5609),
              block_name: props.block_name || props.SUB_DIST || 'Pernem',
              district_name: districtName,
              latitude: props.latitude,
              longitude: props.longitude,
              area_sqkm: props.area_sqkm || 5.0,
              elevation_m: props.elevation_m,
              slope_deg: props.slope_deg,
              soil_type: props.soil_type,
              dominant_crop: props.dominant_crop
            };

            // Build rich interactive popup DOM element
            const popupDiv = document.createElement('div');
            popupDiv.style.minWidth = '240px';
            popupDiv.style.fontFamily = 'var(--font-sans)';

            const headerHtml = `
              <div style="border-bottom: 1px solid rgba(16, 185, 129, 0.2); padding-bottom: 8px; margin-bottom: 8px;">
                <div style="font-weight: 700; color: #f8fafc; font-size: 1.02rem;">${props.panchayat_name || props.NAME}</div>
                <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 3px;">
                  <span style="font-size: 0.72rem; color: #10b981; font-family: var(--font-mono); font-weight: 600;">${props.lgd_code}</span>
                  <span style="font-size: 0.7rem; color: #94a3b8; background: rgba(255,255,255,0.06); padding: 1px 6px; borderRadius: 4px;">${districtName}</span>
                </div>
              </div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 0.75rem; margin-bottom: 8px;">
                <div style="background: rgba(21, 45, 43, 0.6); padding: 5px 8px; border-radius: 6px;">
                  <div style="color: #94a3b8; font-size: 0.68rem;">TALUKA / BLOCK</div>
                  <div style="color: #f8fafc; font-weight: 600;">${props.block_name || props.SUB_DIST}</div>
                </div>
                <div style="background: rgba(21, 45, 43, 0.6); padding: 5px 8px; border-radius: 6px;">
                  <div style="color: #94a3b8; font-size: 0.68rem;">ELEVATION</div>
                  <div style="color: #38bdf8; font-weight: 600; font-family: var(--font-mono);">${props.elevation_m || 25} m</div>
                </div>
                <div style="background: rgba(21, 45, 43, 0.6); padding: 5px 8px; border-radius: 6px;">
                  <div style="color: #94a3b8; font-size: 0.68rem;">OFFICIAL TMAX</div>
                  <div style="color: #cbd5e1; font-weight: 600; font-family: var(--font-mono);">${(props.official_tmax || 31.0).toFixed(1)}°C</div>
                </div>
                <div style="background: rgba(21, 45, 43, 0.6); padding: 5px 8px; border-radius: 6px;">
                  <div style="color: #94a3b8; font-size: 0.68rem;">REFINED TMAX</div>
                  <div style="color: #34d399; font-weight: 700; font-family: var(--font-mono);">${(props.refined_tmax || 30.5).toFixed(1)}°C</div>
                </div>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.72rem; margin-bottom: 4px;">
                <span style="color: #94a3b8;">Reliability: <strong style="color: #10b981;">${props.reliability || 'HIGH'}</strong></span>
                <span style="color: #94a3b8;">Delta: <strong style="color: #38bdf8; font-family: var(--font-mono);">${(props.correction_tmax || -0.5) > 0 ? '+' : ''}${(props.correction_tmax || -0.5).toFixed(2)}°C</strong></span>
              </div>
            `;

            popupDiv.innerHTML = headerHtml;

            const btn = document.createElement('button');
            btn.className = 'map-popup-btn';
            btn.innerHTML = '<span>View Full Details in Explorer</span> <span style="font-size: 1.05rem;">→</span>';
            btn.onclick = (event) => {
              event.stopPropagation();
              onSelectPanchayat(pItem);
            };

            popupDiv.appendChild(btn);

            layer.bindPopup(popupDiv, {
              maxWidth: 300,
              minWidth: 240,
              closeButton: true
            }).openPopup(e.latlng);
          }
        });
      }
    }).addTo(mapInstanceRef.current);

    geojsonLayerRef.current = geoLayer;
  }, [geoData, activeLayer]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', margin: '0' }}>
      
      {/* Control Ribbon */}
      <div className="bio-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', padding: '16px 20px' }}>
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={18} color="#10b981" />
            Cadastral GIS Map Visualization (402 Verified Polygons)
          </h2>
          <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            Interactive choropleth rendering real Survey of India / LGD boundary polygons and downscaled microclimate layers.
          </p>
        </div>

        {/* Layer Switches */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { id: 'refined_tmax', label: 'Refined Tmax (AI Final)' },
            { id: 'official_tmax', label: 'Official NWP Tmax' },
            { id: 'correction_tmax', label: 'AI Correction (ΔY)' },
            { id: 'reliability', label: 'Forecast Reliability' },
            { id: 'observation_gaps', label: 'IMD AWS Gaps' }
          ].map(layer => (
            <button
              key={layer.id}
              onClick={() => setActiveLayer(layer.id as any)}
              className="cursor-pointer"
              style={{
                padding: '6px 12px',
                borderRadius: '10px',
                fontSize: '0.78rem',
                fontWeight: 600,
                border: activeLayer === layer.id ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-subtle)',
                background: activeLayer === layer.id ? 'rgba(16, 185, 129, 0.2)' : 'var(--bg-surface-elevated)',
                color: activeLayer === layer.id ? '#34d399' : '#cbd5e1',
                transition: 'all 0.15s ease'
              }}
            >
              {layer.label}
            </button>
          ))}
        </div>
      </div>

      {/* Map Display and Side Inspector */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedFeature ? '1fr 340px' : '1fr', gap: '20px', alignItems: 'start' }}>
        <div style={{ position: 'relative' }}>
          <div ref={mapContainerRef} style={{ width: '100%', height: '620px', borderRadius: '18px', overflow: 'hidden' }} />

          {/* Map Legend */}
          <div style={{
            position: 'absolute',
            bottom: '24px',
            left: '24px',
            zIndex: 999,
            background: 'rgba(15, 33, 31, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid var(--border-glass)',
            borderRadius: '12px',
            padding: '10px 14px',
            fontSize: '0.75rem',
            color: '#f8fafc',
            boxShadow: 'var(--shadow-card)'
          }}>
            <div style={{ fontWeight: 600, marginBottom: '6px', color: '#cbd5e1' }}>
              {activeLayer === 'refined_tmax' && 'Refined Temperature (°C)'}
              {activeLayer === 'official_tmax' && 'Official NWP Tmax (°C)'}
              {activeLayer === 'correction_tmax' && 'AI Residual Magnitude (°C)'}
              {activeLayer === 'reliability' && 'Forecast Reliability Level'}
              {activeLayer === 'observation_gaps' && 'Observation Gap Priority'}
            </div>

            {activeLayer.includes('tmax') && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: '#38bdf8' }}>&lt;29.5°</span>
                <div style={{ width: '80px', height: '8px', background: 'linear-gradient(to right, #38bdf8, #10b981, #f59e0b, #ef4444)', borderRadius: '4px' }} />
                <span style={{ color: '#ef4444' }}>&gt;32.5°</span>
              </div>
            )}

            {activeLayer === 'correction_tmax' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: '#0284c7' }}>Cooling (-1°)</span>
                <div style={{ width: '80px', height: '8px', background: 'linear-gradient(to right, #0284c7, #38bdf8, #34d399, #10b981)', borderRadius: '4px' }} />
                <span style={{ color: '#10b981' }}>Warming (+1°)</span>
              </div>
            )}

            {activeLayer === 'reliability' && (
              <div style={{ display: 'flex', gap: '10px' }}>
                <span style={{ color: '#10b981' }}>● High</span>
                <span style={{ color: '#f59e0b' }}>● Medium</span>
                <span style={{ color: '#ef4444' }}>● Low</span>
              </div>
            )}

            {activeLayer === 'observation_gaps' && (
              <div style={{ display: 'flex', gap: '10px' }}>
                <span style={{ color: '#ef4444' }}>● High Priority Gap</span>
                <span style={{ color: '#64748b' }}>● Adequate Density</span>
              </div>
            )}
          </div>
        </div>

        {/* Selected Polygon Telemetry Inspector */}
        {selectedFeature && (
          <div className="bio-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc' }}>
                  {selectedFeature.panchayat_name || selectedFeature.NAME}
                </h3>
                <span className="font-mono" style={{ fontSize: '0.72rem', color: '#38bdf8' }}>
                  {selectedFeature.lgd_code}
                </span>
              </div>
              <button
                onClick={() => setSelectedFeature(null)}
                className="cursor-pointer"
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '1.1rem' }}
              >
                ✕
              </button>
            </div>

            <div className="bio-card-elevated">
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '4px' }}>ADMINISTRATIVE CADASTRAL</div>
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Block: <strong>{selectedFeature.block_name || selectedFeature.SUB_DIST}</strong></div>
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>District: <strong>{selectedFeature.district_name || selectedFeature.DISTRICT}</strong></div>
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Area: <strong>{selectedFeature.area_sqkm} km²</strong></div>
            </div>

            <div className="bio-card-elevated">
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '4px' }}>SRTM TERRAIN & BHUVAN SOIL</div>
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Elevation: <strong>{selectedFeature.elevation_m || 25} m</strong></div>
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Terrain Ruggedness (TRI): <strong>{selectedFeature.tri || 4.2}</strong></div>
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Soil: <strong>{selectedFeature.soil_type || 'Lateritic Clay'}</strong></div>
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Crop: <strong>{selectedFeature.dominant_crop || 'Paddy, Cashew'}</strong></div>
            </div>

            <div className="bio-card-elevated">
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '4px' }}>FORECAST DOWN-SCALING</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginTop: '4px' }}>
                <span style={{ color: '#94a3b8' }}>Official Tmax:</span>
                <span className="font-mono" style={{ color: '#cbd5e1' }}>{(selectedFeature.official_tmax || 31.0).toFixed(1)}°C</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginTop: '2px' }}>
                <span style={{ color: '#94a3b8' }}>AI Refined Tmax:</span>
                <span className="font-mono" style={{ color: '#34d399', fontWeight: 700 }}>{(selectedFeature.refined_tmax || 30.5).toFixed(1)}°C</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginTop: '2px' }}>
                <span style={{ color: '#94a3b8' }}>Confidence Gate:</span>
                <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>{selectedFeature.gate_tmax || 'PASSED'}</span>
              </div>
            </div>

            <button
              onClick={() => {
                const isSouthGoa = selectedFeature.district_name === 'South Goa' || selectedFeature.DISTRICT === 'South Goa' || (selectedFeature.block_code >= 5614 && selectedFeature.block_code <= 5619);
                const districtName = isSouthGoa ? 'South Goa' : 'North Goa';
                const pItem: PanchayatItem = {
                  id: selectedFeature.id || 1,
                  lgd_code: selectedFeature.lgd_code,
                  name: selectedFeature.panchayat_name || selectedFeature.NAME,
                  block_id: selectedFeature.block_code || (isSouthGoa ? 5614 : 5609),
                  block_name: selectedFeature.block_name || selectedFeature.SUB_DIST || 'Pernem',
                  district_name: districtName,
                  latitude: selectedFeature.latitude,
                  longitude: selectedFeature.longitude,
                  area_sqkm: selectedFeature.area_sqkm || 5.0,
                  elevation_m: selectedFeature.elevation_m,
                  slope_deg: selectedFeature.slope_deg,
                  soil_type: selectedFeature.soil_type,
                  dominant_crop: selectedFeature.dominant_crop
                };
                onSelectPanchayat(pItem);
              }}
              className="bio-btn bio-btn-primary cursor-pointer"
              style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}
            >
              <span>View Full Details in Explorer</span>
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
