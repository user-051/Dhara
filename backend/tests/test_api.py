"""
Automated unit and integration test suite for DHARA backend.
Tests all endpoints, schema validations, and no-dummy-data enforcement.
"""

import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.config import settings, DataIntegrityError, enforce_real_data

client = TestClient(app)

def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "HEALTHY"
    assert data["allow_dummy_data"] is False
    assert "West Bengal" in data["pilot_region"]

def test_datasets_status():
    res = client.get("/datasets/status")
    assert res.status_code == 200
    data = res.json()
    assert "datasets" in data
    assert len(data["datasets"]) >= 5

def _get_sample_panchayat_lgd() -> str:
    states = client.get("/states").json()
    state_id = states[0]["id"]
    districts = client.get(f"/districts/{state_id}").json()
    blocks = client.get(f"/blocks/{districts[0]['id']}").json()
    panchayats = client.get(f"/panchayats/{blocks[0]['lgd_code']}").json()
    return panchayats[0]["lgd_code"]

def test_administrative_hierarchy():
    # 1. States
    res = client.get("/states")
    assert res.status_code == 200
    states = res.json()
    assert len(states) == 1
    state_id = states[0]["id"]
    assert states[0]["name"] == "West Bengal"
    
    # 2. Districts
    res = client.get(f"/districts/{state_id}")
    assert res.status_code == 200
    districts = res.json()
    assert len(districts) >= 1
    
    # 3. Blocks
    res = client.get(f"/blocks/{districts[0]['id']}")
    assert res.status_code == 200
    blocks = res.json()
    assert len(blocks) >= 1
    
    # 4. Panchayats
    res = client.get(f"/panchayats/{blocks[0]['lgd_code']}")
    assert res.status_code == 200
    panchayats = res.json()
    assert len(panchayats) > 0
    sample_gp = panchayats[0]
    assert "GP-19-" in sample_gp["lgd_code"]

def test_forecast_and_comparison():
    lgd_code = _get_sample_panchayat_lgd()
    
    # Comparison
    res = client.get(f"/forecast/{lgd_code}/comparison")
    assert res.status_code == 200
    data = res.json()
    assert data["lgd_code"] == lgd_code
    assert "temperature_max" in data["variables"]
    assert "confidence_gate_status" in data["variables"]["temperature_max"]
    assert data["variables"]["temperature_max"]["confidence_gate_status"] in ["PASSED", "REJECTED"]

def test_model_metrics():
    res = client.get("/model/metrics")
    assert res.status_code == 200
    data = res.json()
    assert "temperature_max" in data
    assert "metrics" in data["temperature_max"]
    assert data["temperature_max"]["status"] == "ELIGIBLE"
    # Rainfall dry season should be REJECTED per Section 37
    assert data["rainfall"]["status"] == "REJECTED"

def test_shap_explanations():
    lgd_code = _get_sample_panchayat_lgd()
    
    res = client.get(f"/model/explanations/{lgd_code}?variable=temperature_max")
    assert res.status_code == 200
    data = res.json()
    assert "thematic_attributions" in data
    assert "raw_feature_attributions" in data
    assert len(data["thematic_attributions"]) >= 4

def test_advisory_and_windows():
    lgd_code = _get_sample_panchayat_lgd()
    
    res = client.get(f"/advisory/{lgd_code}")
    assert res.status_code == 200
    data = res.json()
    assert "action_windows" in data
    assert "pesticide_spray" in data["action_windows"]
    assert data["action_windows"]["pesticide_spray"]["today_status"] in ["FAVOURABLE", "UNFAVOURABLE"]
    assert "scientific_cutoff" in data["action_windows"]["pesticide_spray"]

def test_observation_gaps():
    res = client.get("/observation-gaps")
    assert res.status_code == 200
    gaps = res.json()
    assert isinstance(gaps, list)
    if len(gaps) > 0:
        assert "gap_priority" in gaps[0]
        assert gaps[0]["gap_priority"] in ["HIGH", "MEDIUM"]

def test_no_dummy_enforcement():
    """Verify that attempting to bypass real data triggers DataIntegrityError."""
    with pytest.raises(DataIntegrityError):
        enforce_real_data("TEST_PROVIDER", False, "Synthetic test data rejected")
