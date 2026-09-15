"""
Official IMD MausamGram API Client and BharatFS / IMDAA File Ingestion Handlers.
Strict adherence to Rule 3, 4, 5:
- NEVER place credentials in code.
- If credentials or endpoints are unavailable, report IMD_API_UNAVAILABLE / ACCESS_REQUIRED status.
- NEVER fabricate fake data.
"""

import os
import json
import httpx
from pathlib import Path
from typing import Dict, Any, Optional
from backend.app.config import settings

class IMDMausamGramClient:
    def __init__(self):
        self.base_url = settings.IMD_API_BASE_URL
        self.api_key = settings.IMD_API_KEY
        self.username = settings.IMD_API_USERNAME
        self.password = settings.IMD_API_PASSWORD
        
    def check_availability(self) -> Dict[str, Any]:
        """Checks if active IMD credentials are configured and valid."""
        if not self.api_key and not (self.username and self.password):
            return {
                "status": "IMD_API_UNAVAILABLE",
                "reason": "Missing IMD API credentials in environment variables (IMD_API_KEY or IMD_API_USERNAME/IMD_API_PASSWORD)",
                "official_portal": "https://mausamgram.imd.gov.in/",
                "api_reference": "https://api.imd.gov.in/public/api_reference.html",
                "instructions": "Register on the official IMD API gateway to obtain an API key or use authorized institutional credentials in .env",
                "operational_fallback": "Open-Meteo Operational NWP Forecast Engine active"
            }
            
        try:
            # Ping IMD public reference
            with httpx.Client(timeout=5.0) as client:
                resp = client.get(f"{self.base_url}/public/api_reference.html")
                if resp.status_code == 200:
                    return {
                        "status": "CONFIGURED",
                        "base_url": self.base_url,
                        "auth_mode": "API_KEY" if self.api_key else "CREDENTIALS"
                    }
                else:
                    return {
                        "status": "IMD_API_UNAVAILABLE",
                        "reason": f"IMD Gateway returned HTTP {resp.status_code}",
                        "official_portal": "https://mausamgram.imd.gov.in/"
                    }
        except Exception as e:
            return {
                "status": "IMD_API_UNAVAILABLE",
                "reason": f"Connection to IMD API gateway failed: {str(e)}",
                "official_portal": "https://mausamgram.imd.gov.in/"
            }

    def fetch_panchayat_forecast(self, lgd_code: str, lat: float, lon: float) -> Dict[str, Any]:
        """Attempts to fetch from MausamGram, failing gracefully with exact dependency status if unavailable."""
        status_info = self.check_availability()
        if status_info["status"] != "CONFIGURED":
            return {
                "success": False,
                "provider": "IMD MausamGram",
                "status": status_info["status"],
                "metadata": status_info
            }
            
        # If credentials exist, call authorized endpoint
        headers = {"X-API-KEY": self.api_key} if self.api_key else {}
        try:
            with httpx.Client(timeout=10.0) as client:
                res = client.get(
                    f"{self.base_url}/api/v1/panchayat_forecast",
                    params={"lgd_code": lgd_code, "lat": lat, "lon": lon},
                    headers=headers
                )
                if res.status_code == 200:
                    return {"success": True, "provider": "IMD MausamGram", "data": res.json()}
                else:
                    return {"success": False, "provider": "IMD MausamGram", "status": f"HTTP_{res.status_code}"}
        except Exception as e:
            return {"success": False, "provider": "IMD MausamGram", "status": "ERROR", "error": str(e)}

class BharatFSIngestion:
    def __init__(self, download_dir: Optional[Path] = None):
        self.download_dir = download_dir or (settings.DATA_DIR / "raw" / "bharatfs")
        self.download_dir.mkdir(parents=True, exist_ok=True)
        
    def get_status(self) -> Dict[str, Any]:
        grib_files = list(self.download_dir.glob("*.grib*")) + list(self.download_dir.glob("*.nc"))
        if not grib_files:
            return {
                "dataset": "BharatFS",
                "status": "OPTIONAL_RUNTIME_NO_FILES",
                "official_portal": "https://nwp.imd.gov.in/bharatfsproducts00_all_mausam_ar.php",
                "file_count": 0,
                "instructions": "Place official BharatFS GRIB2 or NetCDF files in data/raw/bharatfs/ for high-res regional NWP ingestion"
            }
        return {
            "dataset": "BharatFS",
            "status": "AVAILABLE",
            "file_count": len(grib_files),
            "files": [f.name for f in grib_files]
        }

class IMDAAIngestion:
    def __init__(self, data_dir: Optional[Path] = None):
        self.data_dir = data_dir or settings.IMDAA_DATA_DIR
        self.data_dir.mkdir(parents=True, exist_ok=True)
        
    def get_status(self) -> Dict[str, Any]:
        files = list(self.data_dir.glob("*.grib*")) + list(self.data_dir.glob("*.nc"))
        if not files:
            return {
                "dataset": "IMDAA Indian Reanalysis",
                "status": "ACCESS_REQUIRED",
                "official_portal": "https://rds.ncmrwf.gov.in/",
                "user_guide": "https://rds.ncmrwf.gov.in/pdf/WRF_IMDAA_USER_GUIDE.pdf",
                "instructions": "Register on NCMRWF RDS portal to download Indian High-Resolution Regional Reanalysis (IMDAA) GRIB datasets to data/raw/imdaa/"
            }
        return {
            "dataset": "IMDAA Indian Reanalysis",
            "status": "AVAILABLE",
            "file_count": len(files)
        }

imd_client = IMDMausamGramClient()
bharatfs_ingestion = BharatFSIngestion()
imdaa_ingestion = IMDAAIngestion()
