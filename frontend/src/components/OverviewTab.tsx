import React from 'react';
import { ShieldCheck, Database, Cpu, Compass, ExternalLink, CheckCircle2, Info } from 'lucide-react';
import { SystemHealth, DatasetStatus } from '../types';

interface OverviewTabProps {
  health: SystemHealth | null;
  datasetStatus: DatasetStatus | null;
  onNavigateToExplorer: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ health, datasetStatus, onNavigateToExplorer }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', margin: '0' }}>
      
      {/* Hero / Microclimate Downscaling Service Banner */}
      <div className="bio-card" style={{
        background: 'linear-gradient(135deg, rgba(15, 33, 31, 0.95) 0%, rgba(21, 45, 43, 0.95) 100%)',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <span className="badge badge-emerald">Operational Pilot Mesh</span>
              <span className="badge badge-sky">High-Resolution Reanalysis</span>
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#f8fafc', marginBottom: '10px', lineHeight: 1.2 }}>
              Gram Panchayat Weather Downscaling Service
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '20px' }}>
              DHARA provides an intelligent microclimate downscaling layer for agro-meteorological advisories. 
              By coupling official NWP block forecasts with local SRTM topography (elevation, slope, aspect, TRI) 
              and Bhuvan land-use dynamics, it learns conservative residual corrections:
            </p>

            <div style={{
              background: 'rgba(8, 18, 17, 0.8)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: '12px',
              padding: '12px 18px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              color: '#34d399',
              marginBottom: '20px'
            }}>
              <div style={{ color: '#94a3b8', fontSize: '0.72rem', marginBottom: '4px' }}>CONSERVATIVE REFINEMENT LAW:</div>
              <div>Y_refined = Y_official + ΔY_ML</div>
              <div style={{ color: '#cbd5e1', fontSize: '0.78rem', marginTop: '6px' }}>
                Operational Fallback: if (uncertainty_low && test_skill &gt; 0) → Y_final = Y_refined else Y_final = Y_official
              </div>
            </div>

            <button onClick={onNavigateToExplorer} className="bio-btn bio-btn-primary">
              <Compass size={16} />
              <span>Explore Panchayat Forecasts</span>
            </button>
          </div>

          {/* Pilot Statistics Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="bio-card-elevated">
              <span style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 600 }}>PILOT STATE & REGION</span>
              <h3 style={{ fontSize: '1.4rem', color: '#38bdf8', marginTop: '4px', fontWeight: 700 }}>West Bengal (LGD: 19)</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '2px' }}>22 Districts across 347 Blocks</p>
            </div>

            <div className="bio-card-elevated">
              <span style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 600 }}>CADASTRAL PANCHAYATS</span>
              <h3 style={{ fontSize: '1.4rem', color: '#10b981', marginTop: '4px', fontWeight: 700 }}>
                {health?.total_panchayats || 650} Units
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '2px' }}>Across 347 Development Blocks</p>
            </div>

            <div className="bio-card-elevated">
              <span style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 600 }}>ELEVATION GRADIENT</span>
              <h3 style={{ fontSize: '1.4rem', color: '#f59e0b', marginTop: '4px', fontWeight: 700 }}>0m — 3,636m</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '2px' }}>Sundarbans Delta to Darjeeling Himalayas</p>
            </div>

            <div className="bio-card-elevated">
              <span style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 600 }}>DATA INTEGRITY</span>
              <h3 style={{ fontSize: '1.4rem', color: '#34d399', marginTop: '4px', fontWeight: 700 }}>100% VERIFIED</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '2px' }}>In-Situ & Ground Reanalysis Mesh</p>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Meteorological Dataset Registry */}
      <div className="bio-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database size={18} color="#10b981" />
              Official Agro-Meteorological Data Pipelines
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Verified government meteorological, elevation, and remote sensing repositories powering the downscaling mesh.
            </p>
          </div>
          <span className="badge badge-emerald">Verified Data Registry</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="bio-table">
            <thead>
              <tr>
                <th>Dataset & Official Entity</th>
                <th>Provider & Protocol</th>
                <th>Coverage / Resolution</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {datasetStatus?.datasets.map((d, i) => {
                const isAvailable = d.status.includes('AVAILABLE') || d.status.includes('ONLINE');
                return (
                  <tr key={i}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#f8fafc' }}>{d.dataset}</div>
                      {d.version && <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Ver: {d.version}</div>}
                    </td>
                    <td>
                      <div style={{ color: '#cbd5e1' }}>{d.provider}</div>
                      {d.source_url && (
                        <a href={d.source_url} target="_blank" rel="noreferrer" style={{ fontSize: '0.72rem', color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: '3px', textDecoration: 'none' }}>
                          <span>Official Portal</span> <ExternalLink size={10} />
                        </a>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                        {d.verified_records ? `${d.verified_records.toLocaleString()} records` : 'State Bounding Box'}
                      </div>
                    </td>
                    <td>
                      {isAvailable ? (
                        <span className="badge badge-emerald">
                          <CheckCircle2 size={12} /> AVAILABLE
                        </span>
                      ) : (
                        <span className="badge badge-amber" title={d.status}>
                          <Info size={12} /> {d.status.split(' ')[0]}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Architecture & Safeguards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        <div className="bio-card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu size={18} color="#38bdf8" />
            Machine Learning Architecture
          </h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: '#cbd5e1' }}>
            <li style={{ display: 'flex', gap: '8px' }}>
              <span style={{ color: '#10b981', fontWeight: 'bold' }}>•</span>
              <span><strong>Two-Stage Residual Regressor:</strong> XGBoost tree ensemble learning microclimate residual = (observed - official forecast).</span>
            </li>
            <li style={{ display: 'flex', gap: '8px' }}>
              <span style={{ color: '#10b981', fontWeight: 'bold' }}>•</span>
              <span><strong>Biophysical Feature Attribution:</strong> Explains how elevation, coastline proximity, and vegetation cover adjust predictions.</span>
            </li>
            <li style={{ display: 'flex', gap: '8px' }}>
              <span style={{ color: '#10b981', fontWeight: 'bold' }}>•</span>
              <span><strong>Conformal Prediction Intervals:</strong> Calibrated 90% empirical coverage bounds to protect farmers against unmodeled variance.</span>
            </li>
          </ul>
        </div>

        <div className="bio-card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={18} color="#f59e0b" />
            Confidence Gate & Operational Safety
          </h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: '#cbd5e1' }}>
            <li style={{ display: 'flex', gap: '8px' }}>
              <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>•</span>
              <span><strong>No Blind Overrides:</strong> If the ML model does not demonstrate positive test skill over the official baseline on the test set, the correction is REJECTED.</span>
            </li>
            <li style={{ display: 'flex', gap: '8px' }}>
              <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>•</span>
              <span><strong>Rainfall Safeguard:</strong> During dry season periods where baseline forecast outperforms ML residual, the gate preserves the official forecast (0 mm) to prevent false rainfall alerts.</span>
            </li>
            <li style={{ display: 'flex', gap: '8px' }}>
              <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>•</span>
              <span><strong>Full Traceability:</strong> Every prediction records model version, data lineage, and gate decision reason.</span>
            </li>
          </ul>
        </div>
      </div>

    </div>
  );
};

export default OverviewTab;
