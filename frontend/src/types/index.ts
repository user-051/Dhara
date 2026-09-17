export interface StateItem {
  id: number;
  lgd_code: number;
  name: string;
}

export interface DistrictItem {
  id: number;
  lgd_code: number;
  name: string;
  state_id: number;
}

export interface BlockItem {
  id: number;
  lgd_code: number;
  name: string;
  district_id: number;
}

export interface PanchayatItem {
  id?: number;
  lgd_code: string;
  name: string;
  panchayat_name?: string;
  village_name?: string;
  block_id?: number;
  block_name: string;
  district_name: string;
  latitude?: number;
  longitude?: number;
  area_sqkm?: number;
  elevation_m?: number;
  slope_deg?: number;
  soil_type?: string;
  dominant_crop?: string;
  official_tmax?: number;
  refined_tmax?: number;
  correction_tmax?: number;
  reliability?: string;
}

export interface PredictionInterval {
  lower: number;
  upper: number;
  coverage: number;
  margin: number;
  uncertainty_status: string;
}

export interface VariableComparison {
  variable_name: string;
  unit: string;
  official_forecast: number;
  ml_residual_correction: number;
  refined_forecast: number;
  final_forecast: number;
  confidence_gate_status: 'PASSED' | 'REJECTED' | 'BASELINE_ONLY';
  gate_reason: string;
  uncertainty_interval: PredictionInterval;
  model_acceptance: string;
}

export interface ForecastComparison {
  lgd_code: string;
  panchayat_name: string;
  block_name: string;
  district_name: string;
  latitude: number;
  longitude: number;
  forecast_date: string;
  forecast_provider: string;
  model_version: string;
  dataset_versions: string;
  generated_at: string;
  variables: Record<string, VariableComparison>;
}

export interface ShapExplanation {
  lgd_code: string;
  panchayat_name: string;
  variable_name: string;
  official_value: number;
  ai_residual_correction: number;
  final_value: number;
  base_value: number;
  thematic_attributions: Record<string, number>;
  raw_feature_attributions: Record<string, number>;
  interpretation: string;
}

export interface ReliabilityData {
  lgd_code: string;
  panchayat_name: string;
  reliability_level: 'HIGH' | 'MEDIUM' | 'LOW';
  reliability_score: number;
  reason: string;
  terrain_ruggedness_tri: number;
  conformal_uncertainty_width: number;
  validation_status: string;
}

export interface ActionWindowItem {
  activity: string;
  today_status: 'FAVOURABLE' | 'UNFAVOURABLE';
  reason: string;
  recommended_window: string;
  scientific_cutoff: string;
}

export interface AdvisoryItem {
  rule_id: string;
  crop: string;
  growth_stage: string;
  activity: string;
  weather_parameter: string;
  current_forecast_value: number;
  threshold_condition: string;
  risk_level: string;
  condition_description: string;
  recommended_action: string;
  scientific_source: string;
  source_url: string;
  status: string;
}

export interface AdvisoryData {
  lgd_code: string;
  panchayat_name: string;
  forecast_date: string;
  dominant_cropping_system: string;
  action_windows: Record<string, ActionWindowItem>;
  active_advisories: AdvisoryItem[];
  total_triggered: number;
}

export interface ObservationGap {
  lgd_code: string;
  panchayat_name: string;
  block_name: string;
  district_name: string;
  latitude: number;
  longitude: number;
  elevation_m: number;
  terrain_ruggedness_tri: number;
  gap_priority: 'HIGH' | 'MEDIUM';
  gap_reason: string;
  recommended_intervention: string;
}

export interface DatasetStatus {
  manifest_version: string;
  system_name: string;
  pilot_region: string;
  generated_at: string;
  allow_dummy_data: boolean;
  datasets: Array<{
    dataset: string;
    provider: string;
    version?: string;
    status: string;
    source_url?: string;
    sha256?: string;
    file_path?: string;
    verified_records?: number;
  }>;
}

export interface SystemHealth {
  status: string;
  app_name: string;
  environment: string;
  allow_dummy_data: boolean;
  data_integrity_check: string;
  pilot_region: string;
  total_panchayats: number;
  active_models: string[];
  last_manifest_sync: string;
}

export interface ModelMetricEntry {
  variable: string;
  unit: string;
  model_type: string;
  model_version: string;
  status: string;
  acceptance_rule: string;
  conformal_q90: number;
  coverage_target: number;
  test_sample_count: number;
  metrics: {
    baseline_mae: number;
    ml_mae: number;
    baseline_rmse: number;
    ml_rmse: number;
    baseline_bias: number;
    ml_bias: number;
    baseline_pearson_r: number;
    ml_pearson_r: number;
    rmse_skill_pct: number;
    mae_skill_pct: number;
    base_f1?: number;
    ml_f1?: number;
  };
  top_shap_features: Record<string, number>;
}
