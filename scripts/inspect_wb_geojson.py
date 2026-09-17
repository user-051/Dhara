import subprocess
import re
import json

cmd = 'curl.exe -s -r 0-80000 "https://raw.githubusercontent.com/datta07/INDIAN-SHAPEFILES/master/STATES/WEST%20BENGAL/WEST%20BENGAL_SUBDISTRICTS.geojson"'
out = subprocess.check_output(cmd, shell=True).decode('utf-8', errors='ignore')

props = re.findall(r'"properties":\s*\{[^}]+\}', out)
print(f"Found {len(props)} properties blocks in first 80KB:")
for p in props[:3]:
    print(" -", p)
