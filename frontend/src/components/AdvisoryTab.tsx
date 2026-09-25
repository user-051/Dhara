import React, { useEffect, useState } from 'react';
import { Sprout, Clock, ExternalLink, ShieldCheck, AlertTriangle, CheckCircle, Droplets, Wind, Sun } from 'lucide-react';
import { PanchayatItem, AdvisoryData } from '../types';
import { fetchAdvisory } from '../api/client';

interface AdvisoryTabProps {
  selectedPanchayat: PanchayatItem | null;
}

export const AdvisoryTab: React.FC<AdvisoryTabProps> = ({ selectedPanchayat }) => {
  const [advisoryData, setAdvisoryData] = useState<AdvisoryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (selectedPanchayat) {
      setLoading(true);
      fetchAdvisory(selectedPanchayat.lgd_code).then(data => {
        setAdvisoryData(data);
        setLoading(false);
      }).catch(err => {
        console.error('Failed to load advisory:', err);
        setLoading(false);
      });
    }
  }, [selectedPanchayat]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1380px', margin: '0 auto' }}>
      
      {/* Header Banner */}
      <div className="bio-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
            <span className="badge badge-emerald">Deterministic ICAR Rules</span>
            <span className="badge badge-sky">No LLM Threshold Invention</span>
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc' }}>
            Agro-Meteorological Advisory & Farm Action Windows
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            Panchayat: <strong>{selectedPanchayat?.name || 'Selected GP'}</strong> ({selectedPanchayat?.lgd_code}) • Dominant System: <strong>{advisoryData?.dominant_cropping_system || 'Aman Paddy, Jute, Mustard'}</strong>
          </p>
        </div>

        <div className="bio-card-elevated">
          <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>SCIENTIFIC BODIES</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#34d399' }}>ICAR-CRIJAF & IMD GKMS</div>
          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Verified Field Protocols</div>
        </div>
      </div>

      {/* Calculated Farm Action Windows (Rule 22) */}
      <div>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={18} color="#38bdf8" />
          Precision Time-Series Farm Action Windows
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
          {advisoryData && Object.entries(advisoryData.action_windows).map(([key, win]) => {
            const isFavourable = win.today_status === 'FAVOURABLE';
            return (
              <div key={key} className="bio-card" style={{ borderLeft: isFavourable ? '4px solid #10b981' : '4px solid #f59e0b' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc' }}>{win.activity}</h3>
                  <span className={`badge ${isFavourable ? 'badge-emerald' : 'badge-amber'}`}>
                    {win.today_status}
                  </span>
                </div>

                <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: '10px', lineHeight: 1.5 }}>
                  <strong>Operational Assessment:</strong> {win.reason}
                </div>

                <div className="bio-card-elevated" style={{ fontSize: '0.78rem' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.7rem', marginBottom: '2px' }}>CALCULATED ACTION WINDOW:</div>
                  <div style={{ color: '#38bdf8', fontWeight: 600 }}>{win.recommended_window}</div>
                  <div style={{ color: '#64748b', fontSize: '0.68rem', marginTop: '4px' }}>Scientific Cutoff: {win.scientific_cutoff}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Verified Crop Stage Advisories (Rule 21) */}
      <div className="bio-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sprout size={18} color="#10b981" />
              Verified Agronomic Crop Stage Recommendations
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Deterministic threshold checks against local downscaled temperature, rainfall, humidity, and wind telemetry.
            </p>
          </div>
          <span className="badge badge-emerald">
            {advisoryData?.active_advisories.length || 0} Alerts Active
          </span>
        </div>

        {advisoryData && advisoryData.active_advisories.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {advisoryData.active_advisories.map((adv, idx) => (
              <div key={idx} className="bio-card-elevated" style={{ borderLeft: adv.risk_level === 'CRITICAL' || adv.risk_level === 'HIGH' ? '3px solid #ef4444' : '3px solid #f59e0b' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc' }}>
                        {adv.crop} — {adv.growth_stage}
                      </h4>
                      <span className={`badge ${adv.risk_level === 'HIGH' || adv.risk_level === 'CRITICAL' ? 'badge-rose' : 'badge-amber'}`}>
                        {adv.risk_level}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#38bdf8', marginTop: '2px' }}>
                      Operation: {adv.activity} • Trigger: {adv.threshold_condition} (Current: {adv.current_forecast_value})
                    </div>
                  </div>
                  <span className="font-mono" style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{adv.rule_id}</span>
                </div>

                <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '10px', lineHeight: 1.5 }}>
                  {adv.condition_description}
                </div>

                <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '10px 14px', borderRadius: '10px', fontSize: '0.82rem', color: '#34d399', marginBottom: '10px' }}>
                  <strong>Recommended Agronomic Action:</strong> {adv.recommended_action}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94a3b8' }}>
                  <span>Source: {adv.scientific_source}</span>
                  <a href={adv.source_url} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: '3px', textDecoration: 'none' }}>
                    <span>Official Document</span> <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>
            <CheckCircle size={32} color="#10b981" style={{ margin: '0 auto 10px' }} />
            <div>No extreme weather thresholds exceeded for current crop stages in this Panchayat.</div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>Normal seasonal agronomic maintenance applies.</div>
          </div>
        )}
      </div>

    </div>
  );
};
