import os
import sys
import time
import hashlib
import subprocess
import urllib.request
from pathlib import Path

def get_sha256(filepath: Path) -> str:
    h = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            h.update(chunk)
    return h.hexdigest()

def safe_download(url: str, output_path: Path, min_size: int = 1000) -> bool:
    """Bulletproof downloader using chunked requests and curl fallback on Windows."""
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    if output_path.exists() and output_path.stat().st_size >= min_size:
        return True
        
    print(f"Downloading {output_path.name} from {url}...")
    
    # Try chunked streaming first
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                with open(output_path, "wb") as out_f:
                    while True:
                        chunk = resp.read(32768)
                        if not chunk:
                            break
                        out_f.write(chunk)
            if output_path.exists() and output_path.stat().st_size >= min_size:
                return True
        except Exception as e:
            print(f"Streaming attempt {attempt+1} encountered: {e}. Retrying...")
            time.sleep(1)
            
    # Fallback to Windows curl.exe if streaming failed
    print("Falling back to curl.exe...")
    try:
        res = subprocess.run(["curl.exe", "--http1.1", "-L", "-o", str(output_path), url], capture_output=True, timeout=60)
        if res.returncode == 0 and output_path.exists() and output_path.stat().st_size >= min_size:
            return True
    except Exception as e:
        print(f"curl.exe fallback failed: {e}")
        
    return output_path.exists() and output_path.stat().st_size >= min_size
