"""
Pydantic schemas for DHARA API request and response models.
"""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class StateResponse(BaseModel):
    id: int
    lgd_code: int
    name: str

class DistrictResponse(BaseModel):
    id: int
    lgd_code: int
    name: str
    state_id: int

class BlockResponse(BaseModel):
    id: int
    lgd_code: int
    name: str
    district_id: int

class PanchayatResponse(BaseModel):
    id: int
    lgd_code: str
    name: str
    block_id: int
    block_name: str
    district_name: str
    latitude: float
    longitude: float
    area_sqkm: float
    elevation_m: Optional[float] = None
    slope_deg: Optional[float] = None
    soil_type: Optional[str] = None
    dominant_crop: Optional[str] = None

class PredictionIntervalSchema(BaseModel):
    lower: float
    upper: float
    coverage: float = 0.90
    margin: float
    uncertainty_status: str = "CALIBRATED"

class VariableComparison(BaseModel):
    variable_name: str
    unit: str
    official_forecast: float
    ml_residual_correction: float
    refined_forecast: float
    final_forecast: float
    confidence_gate_status: str  # PASSED or REJECTED
    gate_reason: str
    uncertainty_interval: PredictionIntervalSchema
    model_acceptance: str  # ELIGIBLE or REJECTED

class ForecastComparisonResponse(BaseModel):
    lgd_code: str
    panchayat_name: str
    block_name: str
    district_name: str
    latitude: float
    longitude: float
    forecast_date: str
    forecast_provider: str
    model_version: str
    dataset_versions: str
    generated_at: str
    variables: Dict[str, VariableComparison]

class ShapExplanationResponse(BaseModel):
    lgd_code: str
    panchayat_name: str
    variable_name: str
    official_value: float
    ai_residual_correction: float
    final_value: float
    base_value: float
    thematic_attributions: Dict[str, float]
    raw_feature_attributions: Dict[str, float]
    interpretation: str

class ReliabilityResponse(BaseModel):
    lgd_code: str
    panchayat_name: str
    reliability_level: str  # HIGH, MEDIUM, LOW
    reliability_score: float
    reason: str
    terrain_ruggedness_tri: float
    conformal_uncertainty_width: float
    validation_status: str

class ActionWindowSchema(BaseModel):
    activity: str
    today_status: str
    reason: str
    recommended_window: str
    scientific_cutoff: str

class AdvisoryItemSchema(BaseModel):
    rule_id: str
    crop: str
    growth_stage: str
    activity: str
    weather_parameter: str
    current_forecast_value: float
    threshold_condition: Optional[str] = ""
    risk_level: str
    condition_description: str
    recommended_action: str
    scientific_source: Optional[str] = ""
    source_url: Optional[str] = ""
    status: str = "ACTIVE"
    source: Optional[str] = None
    operator: Optional[str] = None
    threshold: Optional[float] = None

class AdvisoryResponse(BaseModel):
    lgd_code: str
    panchayat_name: str
    forecast_date: str
    dominant_cropping_system: str
    action_windows: Dict[str, ActionWindowSchema]
    active_advisories: List[AdvisoryItemSchema]
    total_triggered: int

class ObservationGapItem(BaseModel):
    lgd_code: str
    panchayat_name: str
    block_name: str
    district_name: str
    latitude: float
    longitude: float
    elevation_m: float
    terrain_ruggedness_tri: float
    gap_priority: str
    gap_reason: str
    recommended_intervention: str

class DatasetStatusItem(BaseModel):
    dataset: str
    provider: str
    version: Optional[str] = None
    status: str
    source_url: Optional[str] = None
    sha256: Optional[str] = None
    verified_records: Optional[int] = None

class SystemHealthResponse(BaseModel):
    status: str
    app_name: str
    environment: str
    allow_dummy_data: bool
    data_integrity_check: str
    pilot_region: str
    total_panchayats: int
    active_models: List[str]
    last_manifest_sync: str
