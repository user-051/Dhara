"""
SQLAlchemy ORM models for DHARA (SIH26074).
Implements all required tables from Section 28.
Supports both SQLite and PostgreSQL + PostGIS transparently.
"""

from datetime import datetime
from sqlalchemy import (
    create_engine, Column, Integer, Float, String, Boolean, DateTime, JSON, ForeignKey, Text
)
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from backend.app.config import settings

Base = declarative_base()

class State(Base):
    __tablename__ = "states"
    id = Column(Integer, primary_key=True)
    lgd_code = Column(Integer, unique=True, index=True)
    name = Column(String(100), nullable=False)
    districts = relationship("District", back_populates="state")

class District(Base):
    __tablename__ = "districts"
    id = Column(Integer, primary_key=True)
    lgd_code = Column(Integer, unique=True, index=True)
    name = Column(String(100), nullable=False)
    state_id = Column(Integer, ForeignKey("states.id"))
    state = relationship("State", back_populates="districts")
    blocks = relationship("Block", back_populates="district")

class Block(Base):
    __tablename__ = "blocks"
    id = Column(Integer, primary_key=True)
    lgd_code = Column(Integer, unique=True, index=True)
    name = Column(String(100), nullable=False)
    district_id = Column(Integer, ForeignKey("districts.id"))
    district = relationship("District", back_populates="blocks")
    panchayats = relationship("GramPanchayat", back_populates="block")

class GramPanchayat(Base):
    __tablename__ = "gram_panchayats"
    id = Column(Integer, primary_key=True)
    lgd_code = Column(String(50), unique=True, index=True)
    name = Column(String(150), nullable=False)
    block_id = Column(Integer, ForeignKey("blocks.id"))
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    area_sqkm = Column(Float, default=0.0)
    geometry_geojson = Column(JSON, nullable=True)
    block = relationship("Block", back_populates="panchayats")

class WeatherFeature(Base):
    __tablename__ = "weather_features"
    id = Column(Integer, primary_key=True)
    lgd_code = Column(String(50), index=True)
    elevation_m = Column(Float)
    slope_deg = Column(Float)
    aspect_deg = Column(Float)
    terrain_ruggedness_tri = Column(Float)
    topographic_position_index_tpi = Column(Float)
    dist_to_coast_km = Column(Float)
    agriculture_fraction = Column(Float)
    forest_fraction = Column(Float)
    water_fraction = Column(Float)
    builtup_fraction = Column(Float)
    barren_fraction = Column(Float)
    ndvi_mean = Column(Float)
    soil_type = Column(String(100))

class WeatherForecast(Base):
    __tablename__ = "weather_forecasts"
    id = Column(Integer, primary_key=True)
    lgd_code = Column(String(50), index=True)
    forecast_date = Column(String(20), index=True)
    temperature_max = Column(Float)
    temperature_min = Column(Float)
    rainfall = Column(Float)
    relative_humidity = Column(Float)
    wind_speed = Column(Float)
    provider = Column(String(50), default="NWP GFS / Open-Meteo")
    generated_at = Column(DateTime, default=datetime.utcnow)

class ModelPrediction(Base):
    __tablename__ = "model_predictions"
    id = Column(Integer, primary_key=True)
    lgd_code = Column(String(50), index=True)
    forecast_date = Column(String(20), index=True)
    model_version = Column(String(50), default="v1.0.0-real")
    dataset_versions = Column(String(150), default="LGD-2023 / SRTM-90m / ERA5-Land")
    official_value = Column(Float)
    ai_residual_correction = Column(Float)
    refined_value = Column(Float)
    final_forecast_value = Column(Float)
    confidence_gate_status = Column(String(20))  # PASSED or FAILED
    gate_reason = Column(Text)
    variable_name = Column(String(50))
    generated_at = Column(DateTime, default=datetime.utcnow)

class PredictionInterval(Base):
    __tablename__ = "prediction_intervals"
    id = Column(Integer, primary_key=True)
    lgd_code = Column(String(50), index=True)
    variable_name = Column(String(50))
    prediction_value = Column(Float)
    lower_bound = Column(Float)
    upper_bound = Column(Float)
    calibrated_coverage = Column(Float, default=0.90)
    uncertainty_status = Column(String(20), default="CALIBRATED")

class ValidationMetric(Base):
    __tablename__ = "validation_metrics"
    id = Column(Integer, primary_key=True)
    model_version = Column(String(50))
    variable_name = Column(String(50))
    baseline_mae = Column(Float)
    ml_mae = Column(Float)
    baseline_rmse = Column(Float)
    ml_rmse = Column(Float)
    rmse_skill_pct = Column(Float)
    acceptance_status = Column(String(20))
    evaluated_at = Column(DateTime, default=datetime.utcnow)

class AdvisoryRule(Base):
    __tablename__ = "advisory_rules"
    id = Column(Integer, primary_key=True)
    rule_id = Column(String(50), unique=True)
    crop = Column(String(50))
    growth_stage = Column(String(100))
    activity = Column(String(150))
    weather_parameter = Column(String(50))
    operator = Column(String(10))
    threshold = Column(Float)
    risk_level = Column(String(50))
    recommended_action = Column(Text)
    scientific_source = Column(String(200))
    source_url = Column(String(250))

class DatasetRegistry(Base):
    __tablename__ = "dataset_registry"
    id = Column(Integer, primary_key=True)
    dataset_name = Column(String(100))
    source_provider = Column(String(100))
    version = Column(String(50))
    sha256_checksum = Column(String(100))
    spatial_coverage = Column(String(100))
    status = Column(String(50))
    last_verified_at = Column(DateTime, default=datetime.utcnow)

# Engine & Session Setup
def create_db_engine(db_url: str):
    connect_args = {"check_same_thread": False} if "sqlite" in db_url else {}
    return create_engine(db_url, connect_args=connect_args, pool_pre_ping=True)

def get_active_engine():
    """
    Attempts to initialize primary DATABASE_URL (e.g., PostgreSQL/Supabase).
    Falls back to SQLITE_DATABASE_URL if primary connection fails or is unreachable.
    """
    primary_url = settings.DATABASE_URL
    sqlite_url = getattr(settings, "SQLITE_DATABASE_URL", "sqlite:///./data/dhara.db")
    
    if "postgresql" in primary_url:
        try:
            eng = create_db_engine(primary_url)
            with eng.connect() as conn:
                pass
            print(f"Connected to primary PostgreSQL database: {primary_url.split('@')[-1] if '@' in primary_url else primary_url}")
            return eng
        except Exception as e:
            print(f"[DHARA DB] Warning: Primary PostgreSQL unavailable ({e}). Falling back to local SQLite.")
            return create_db_engine(sqlite_url)
    else:
        return create_db_engine(primary_url)

engine = get_active_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
