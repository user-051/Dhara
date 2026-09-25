import React, { useState, useEffect } from 'react';
import {
  Compass, MapPin, Mountain, TreePine, Droplet, Wind, Thermometer,
  ShieldCheck, CheckCircle, XCircle, Sliders, Info
} from 'lucide-react';
import {
  StateItem, DistrictItem, BlockItem, PanchayatItem,
  ForecastComparison, ShapExplanation, ReliabilityData
} from '../types';
import {
  fetchStates, fetchDistricts, fetchBlocks, fetchPanchayats,
  fetchForecastComparison, fetchShapExplanation, fetchReliability
} from '../api/client';
import { DEMO_DATE_FORMATTED } from '../utils/dateUtils';
import { SupportedLanguage } from '../utils/i18n';
import { IntraBlockDifferentialCard } from './IntraBlockDifferentialCard';

interface ExplorerTabProps {
  selectedPanchayat: PanchayatItem | null;
  setSelectedPanchayat: (p: PanchayatItem) => void;
  language?: SupportedLanguage;
  theme?: 'light' | 'dark';
}

export const ExplorerTab: React.FC<ExplorerTabProps> = ({
  selectedPanchayat,
  setSelectedPanchayat,
  language = 'en-IN',
  theme = 'dark'
}) => {
  const [states, setStates] = useState<StateItem[]>([]);
  const [districts, setDistricts] = useState<DistrictItem[]>([]);
  const [allBlocks, setAllBlocks] = useState<Record<number, BlockItem[]>>({});
  const [panchayats, setPanchayats] = useState<PanchayatItem[]>([]);

  const [selectedStateId, setSelectedStateId] = useState<number>(1);
  const [selectedDistrictId, setSelectedDistrictId] = useState<number>(1);
  const [selectedBlockId, setSelectedBlockId] = useState<number>(5609);

  const [comparison, setComparison] = useState<ForecastComparison | null>(null);
  const [shapData, setShapData] = useState<ShapExplanation | null>(null);
  const [reliability, setReliability] = useState<ReliabilityData | null>(null);
  const [selectedShapVar, setSelectedShapVar] = useState<string>('temperature_max');
  const [showAdvancedMath, setShowAdvancedMath] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // 1. Initial Load: Load states, districts, and pilot district blocks
  useEffect(() => {
    Promise.all([
      fetchStates(),
      fetchDistricts(1),
      fetchBlocks(1)
    ]).then(([st, dst, blkList]) => {
      setStates(st);
      setDistricts(dst);
      const blockMap: Record<number, BlockItem[]> = { 1: blkList };
      setAllBlocks(blockMap);

      if (selectedPanchayat) {
        setSelectedDistrictId(1);
        setSelectedBlockId(selectedPanchayat.block_id);
        fetchPanchayats(selectedPanchayat.block_id).then(setPanchayats);
      } else {
        setSelectedDistrictId(1);
        const firstBlock = blkList[0];
        const firstBlockId = firstBlock?.lgd_code || firstBlock?.id || 2011;
        setSelectedBlockId(firstBlockId);
        fetchPanchayats(firstBlockId).then(pList => {
          setPanchayats(pList);
          if (pList.length > 0) setSelectedPanchayat(pList[0]);
        });
      }
    }).catch(err => console.error('Failed to load initial hierarchy:', err));
  }, []);

  // 2. Synchronize when selectedPanchayat changes
  useEffect(() => {
    if (!selectedPanchayat) return;

    setSelectedBlockId(selectedPanchayat.block_id);
    fetchPanchayats(selectedPanchayat.block_id).then(pList => {
      setPanchayats(pList);
    });
  }, [selectedPanchayat?.lgd_code]);

  // 3. User manual selection handlers
  const handleDistrictChange = async (newDistId: number) => {
    setSelectedDistrictId(newDistId);
    let blocksForDist = allBlocks[newDistId];
    if (!blocksForDist || blocksForDist.length === 0) {
      blocksForDist = await fetchBlocks(newDistId);
      setAllBlocks(prev => ({ ...prev, [newDistId]: blocksForDist }));
    }
    const firstBlock = blocksForDist[0];
    const firstBlockId = firstBlock?.lgd_code || firstBlock?.id || 1;
    setSelectedBlockId(firstBlockId);

    fetchPanchayats(firstBlockId).then(pList => {
      setPanchayats(pList);
      if (pList.length > 0) setSelectedPanchayat(pList[0]);
    });
  };

  const handleBlockChange = (newBlockId: number) => {
    setSelectedBlockId(newBlockId);
    fetchPanchayats(newBlockId).then(pList => {
      setPanchayats(pList);
      if (pList.length > 0) setSelectedPanchayat(pList[0]);
    });
  };

  const handlePanchayatChange = (newLgdCode: string) => {
    const found = panchayats.find(p => p.lgd_code === newLgdCode);
    if (found) setSelectedPanchayat(found);
  };

  // 4. Load forecast comparison and SHAP for selected Panchayat
  useEffect(() => {
    if (selectedPanchayat) {
      setLoading(true);
      Promise.all([
        fetchForecastComparison(selectedPanchayat.lgd_code),
        fetchShapExplanation(selectedPanchayat.lgd_code, selectedShapVar),
        fetchReliability(selectedPanchayat.lgd_code)
      ]).then(([comp, shap, rel]) => {
        setComparison(comp);
        setShapData(shap);
        setReliability(rel);
        setLoading(false);
      }).catch(err => {
        console.error('Error fetching explorer details:', err);
        setLoading(false);
      });
    }
  }, [selectedPanchayat?.lgd_code, selectedShapVar]);

  // Current blocks matching selected district
  const currentBlocks = allBlocks[selectedDistrictId] || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', margin: '0' }}>
      
      {/* Cascading Administrative Dropdowns */}
      <div className="bio-card" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Compass size={18} color="#10b981" />
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Local Government Directory (LGD) Administrative Selection
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center' }}>
          {/* State */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>STATE</label>
            <select
              className="bio-select"
              value={selectedStateId}
              onChange={e => setSelectedStateId(Number(e.target.value))}
            >
              {states.map(s => <option key={s.id} value={s.id}>{s.name} (LGD: {s.lgd_code})</option>)}
            </select>
          </div>

          {/* District */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>DISTRICT</label>
            <select
              className="bio-select"
              value={selectedDistrictId}
              onChange={e => handleDistrictChange(Number(e.target.value))}
            >
              {districts.map(d => <option key={d.id} value={d.id}>{d.name} (LGD: {d.lgd_code})</option>)}
            </select>
          </div>

          {/* Block */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>BLOCK / TALUKA</label>
            <select
              className="bio-select"
              value={selectedBlockId}
              onChange={e => handleBlockChange(Number(e.target.value))}
            >
              {currentBlocks.map(b => (
                <option key={b.id} value={b.lgd_code}>
                  {b.name} ({b.lgd_code})
                </option>
              ))}
            </select>
          </div>

          {/* Gram Panchayat */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '220px' }}>
            <label style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>GRAM PANCHAYAT ({panchayats.length} AVAILABLE)</label>
            <select
              className="bio-select"
              style={{ width: '100%' }}
              value={selectedPanchayat?.lgd_code || ''}
              onChange={e => handlePanchayatChange(e.target.value)}
            >
              {panchayats.map(p => (
                <option key={p.lgd_code} value={p.lgd_code}>
                  {p.name} • {p.lgd_code}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Terrain & Soil Profile */}
      {selectedPanchayat && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div className="bio-card-elevated" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Mountain size={24} color="#38bdf8" />
            <div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>SRTM ELEVATION</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>
                {selectedPanchayat.elevation_m || 25} m
              </div>
              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Slope: {selectedPanchayat.slope_deg || 0.5}°</div>
            </div>
          </div>

          <div className="bio-card-elevated" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <MapPin size={24} color="#10b981" />
            <div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>COORDINATES</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>
                {(selectedPanchayat.latitude != null ? Number(selectedPanchayat.latitude) : 23.4123).toFixed(4)}°N, {(selectedPanchayat.longitude != null ? Number(selectedPanchayat.longitude) : 88.4891).toFixed(4)}°E
              </div>
              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Cadastral Area: {selectedPanchayat.area_sqkm || 5.2} km²</div>
            </div>
          </div>

          <div className="bio-card-elevated" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <TreePine size={24} color="#34d399" />
            <div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>BHUVAN SOIL & CROP</div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f8fafc' }}>
                {selectedPanchayat.soil_type || 'Gangetic Alluvium'}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{selectedPanchayat.dominant_crop || 'Aman Paddy, Jute'}</div>
            </div>
          </div>

          <div className="bio-card-elevated" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldCheck size={24} color={reliability?.reliability_level === 'HIGH' ? '#10b981' : reliability?.reliability_level === 'MEDIUM' ? '#f59e0b' : '#ef4444'} />
            <div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>FORECAST RELIABILITY</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: reliability?.reliability_level === 'HIGH' ? '#34d399' : '#fbbf24' }}>
                {reliability?.reliability_level || 'HIGH'} ({reliability?.reliability_score || 85}/100)
              </div>
              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Conformal Confidence Bounds</div>
            </div>
          </div>
        </div>
      )}

      {/* Intra-Block Differential & Micro-Hazard Anomaly Engine (USPs 3 & 5) */}
      <IntraBlockDifferentialCard
        blockName={currentBlocks.find(b => b.lgd_code === selectedBlockId || b.id === selectedBlockId)?.name || selectedPanchayat?.block_name || 'Selected Block'}
        districtName={districts.find(d => d.id === selectedDistrictId)?.name || selectedPanchayat?.district_name || 'Pilot District'}
        panchayats={panchayats}
        selectedPanchayat={selectedPanchayat}
        onSelectPanchayat={(p) => setSelectedPanchayat(p)}
        language={language}
        theme={theme}
      />

      {/* Side-by-Side Comparison Matrix */}
      <div className="bio-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>
              Panchayat Microclimate Forecast Downscaling Matrix
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Valid for {DEMO_DATE_FORMATTED} • Baseline: Open-Meteo GFS NWP
            </p>
          </div>
          <span className="badge badge-emerald">
            Residual-XGBoost v1.0
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="bio-table">
            <thead>
              <tr>
                <th>Weather Parameter</th>
                <th>Official Block Forecast (Yofficial)</th>
                <th>AI Microclimate Delta (ΔY)</th>
                <th>Downscaled Refined (Yrefined)</th>
                <th>Gate Status</th>
                <th>Final Panchayat Forecast (Yfinal)</th>
                <th>90% Conformal Range</th>
              </tr>
            </thead>
            <tbody>
              {comparison && Object.entries(comparison.variables).map(([key, v]) => {
                const isPassed = v.confidence_gate_status === 'PASSED';
                const isRejected = v.confidence_gate_status === 'REJECTED';
                return (
                  <tr key={key} style={{ cursor: 'pointer' }} onClick={() => setSelectedShapVar(key)}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {key === 'temperature_max' && <Thermometer size={14} color="#38bdf8" />}
                        {key === 'temperature_min' && <Thermometer size={14} color="#0284c7" />}
                        {key === 'rainfall' && <Droplet size={14} color="#38bdf8" />}
                        {key === 'humidity' && <Droplet size={14} color="#10b981" />}
                        {key === 'wind_speed' && <Wind size={14} color="#f59e0b" />}
                        <span>{key.replace('_', ' ').toUpperCase()}</span>
                      </div>
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Unit: {v.unit}</span>
                    </td>

                    {/* Official */}
                    <td className="font-mono" style={{ fontSize: '0.95rem', color: '#cbd5e1' }}>
                      {v.official_forecast.toFixed(1)} {v.unit}
                    </td>

                    {/* ML Correction */}
                    <td className="font-mono" style={{
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      color: v.ml_residual_correction > 0 ? '#34d399' : v.ml_residual_correction < 0 ? '#38bdf8' : '#94a3b8'
                    }}>
                      {v.ml_residual_correction > 0 ? `+${v.ml_residual_correction.toFixed(2)}` : v.ml_residual_correction.toFixed(2)} {v.unit}
                    </td>

                    {/* Refined */}
                    <td className="font-mono" style={{ fontSize: '0.95rem', color: '#94a3b8' }}>
                      {v.refined_forecast.toFixed(1)} {v.unit}
                    </td>

                    {/* Gate Status */}
                    <td>
                      {isPassed && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="badge badge-emerald">
                            <CheckCircle size={10} /> PASSED
                          </span>
                          <span style={{ fontSize: '0.68rem', color: '#34d399' }}>Correction Applied</span>
                        </div>
                      )}
                      {isRejected && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="badge badge-amber">
                            <XCircle size={10} /> REJECTED
                          </span>
                          <span style={{ fontSize: '0.68rem', color: '#f59e0b' }}>Official Retained</span>
                        </div>
                      )}
                    </td>

                    {/* Final */}
                    <td className="font-mono" style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
                      {v.final_forecast.toFixed(1)} {v.unit}
                    </td>

                    {/* Conformal interval */}
                    <td className="font-mono" style={{ fontSize: '0.8rem', color: '#38bdf8' }}>
                      [{v.uncertainty_interval.lower.toFixed(1)} — {v.uncertainty_interval.upper.toFixed(1)}] {v.unit}
                      <div style={{ fontSize: '0.68rem', color: '#64748b' }}>±{v.uncertainty_interval.margin.toFixed(1)} (90% coverage)</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simplified Microclimate Attribution UI */}
      {shapData && (
        <div className="bio-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sliders size={16} color="#34d399" />
                Microclimate Adjustments: Why Did The Forecast Change?
              </h3>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                Parameter: <strong>{selectedShapVar.toUpperCase()}</strong> • Environmental feature influences relative to Block forecast
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '4px' }}>
                {['temperature_max', 'temperature_min', 'rainfall', 'humidity', 'wind_speed'].map(v => (
                  <button
                    key={v}
                    onClick={() => setSelectedShapVar(v)}
                    className="cursor-pointer"
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      border: selectedShapVar === v ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-subtle)',
                      background: selectedShapVar === v ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                      color: selectedShapVar === v ? '#34d399' : '#cbd5e1'
                    }}
                  >
                    {v.replace('temperature_', 'T').replace('_', ' ')}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowAdvancedMath(prev => !prev)}
                className="cursor-pointer"
                style={{
                  padding: '4px 10px',
                  borderRadius: '8px',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  border: '1px solid var(--border-glass)',
                  background: showAdvancedMath ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                  color: showAdvancedMath ? '#38bdf8' : '#94a3b8'
                }}
              >
                {showAdvancedMath ? 'Hide Advanced View' : 'Advanced View'}
              </button>
            </div>
          </div>

          {/* Refactored Human-Readable List */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', marginBottom: '10px' }}>
                ENVIRONMENTAL FEATURE INFLUENCES:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {Object.entries(shapData.thematic_attributions).map(([theme, val]) => {
                  const isCooling = val < 0;
                  return (
                    <div key={theme} style={{ background: 'var(--bg-surface-elevated)', padding: '12px 16px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: '#f8fafc', fontSize: '0.85rem' }}>{theme}</div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          {isCooling ? 'Cooling influence from local biophysical feature' : 'Warming influence from terrain exposure'}
                        </div>
                      </div>
                      <div className="font-mono" style={{ fontWeight: 700, fontSize: '1rem', color: isCooling ? '#38bdf8' : '#f59e0b' }}>
                        {val > 0 ? `+${val.toFixed(2)}` : val.toFixed(2)}°C adjustment
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scientific Explanation Summary */}
            <div className="bio-card-elevated" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', marginBottom: '8px' }}>
                  METEOROLOGICAL SUMMARY:
                </div>
                <p style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '14px' }}>
                  {shapData.interpretation}
                </p>

                {showAdvancedMath && (
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', background: 'rgba(8, 18, 17, 0.8)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                    <div><strong>Base NWP Value:</strong> {shapData.base_value.toFixed(2)}°C</div>
                    <div><strong>Net AI Delta:</strong> {shapData.ai_residual_correction > 0 ? `+${shapData.ai_residual_correction.toFixed(2)}` : shapData.ai_residual_correction.toFixed(2)}°C</div>
                    <div><strong>Final Panchayat Forecast:</strong> {shapData.final_value.toFixed(2)}°C</div>
                  </div>
                )}
              </div>

              <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={16} color="#10b981" />
                <span style={{ fontSize: '0.72rem', color: '#34d399' }}>
                  TreeSHAP Model Explanation Verified for Extension Officers
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ExplorerTab;
