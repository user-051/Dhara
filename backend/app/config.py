import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class DataIntegrityError(Exception):
    """Raised when any code path attempts to inject synthetic or dummy data when ALLOW_DUMMY_DATA=false."""
    pass

BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent
DEFAULT_DB_PATH: str = (BASE_DIR / "data" / "dhara.db").as_posix()

class Settings(BaseSettings):
    APP_NAME: str = "Dhara Agromet Downscaling"
    APP_ENV: str = "development"
    ALLOW_DUMMY_DATA: bool = Field(default=False, description="Strict rule: NO dummy data allowed")
    
    # Database
    DATABASE_URL: str = Field(default_factory=lambda: f"sqlite:///{DEFAULT_DB_PATH}")
    SQLITE_DATABASE_URL: str = Field(default_factory=lambda: f"sqlite:///{DEFAULT_DB_PATH}")
    
    # Official IMD MausamGram API Credentials
    IMD_API_BASE_URL: str = "https://api.imd.gov.in"
    IMD_API_KEY: str = ""
    IMD_API_USERNAME: str = ""
    IMD_API_PASSWORD: str = ""
    
    # Copernicus ERA5-Land
    CDS_API_URL: str = "https://cds.climate.copernicus.eu/api"
    CDS_API_KEY: str = ""
    
    # Data Directories (Robustly anchored to BASE_DIR so uvicorn runs from any CWD)
    DATA_DIR: Path = Field(default_factory=lambda: BASE_DIR / "data")
    RAW_DATA_DIR: Path = Field(default_factory=lambda: BASE_DIR / "data" / "raw")
    PROCESSED_DATA_DIR: Path = Field(default_factory=lambda: BASE_DIR / "data" / "processed")
    IMDAA_DATA_DIR: Path = Field(default_factory=lambda: BASE_DIR / "data" / "raw" / "imdaa")
    SRTM_DATA_DIR: Path = Field(default_factory=lambda: BASE_DIR / "data" / "raw" / "srtm")
    LULC_DATA_DIR: Path = Field(default_factory=lambda: BASE_DIR / "data" / "raw" / "lulc")
    LGD_DATA_DIR: Path = Field(default_factory=lambda: BASE_DIR / "data" / "raw" / "lgd")
    MODEL_DIR: Path = Field(default_factory=lambda: BASE_DIR / "ml" / "models")
    CACHE_DIR: Path = Field(default_factory=lambda: BASE_DIR / "data" / "cache")
    
    # Pilot Region: West Bengal (LGD State 19)
    PILOT_STATE_CODE: int = 19
    PILOT_STATE_NAME: str = "West Bengal"
    PILOT_BBOX: list[float] = [85.80, 21.50, 89.90, 27.30]
    
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

settings = Settings()

def enforce_real_data(source_name: str, check_condition: bool, error_msg: str):
    """Enforces no dummy data policy."""
    if not check_condition:
        if not settings.ALLOW_DUMMY_DATA:
            raise DataIntegrityError(f"[{source_name}] Real data requirement violated: {error_msg}")
