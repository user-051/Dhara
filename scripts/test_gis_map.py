import sys
import tempfile
import subprocess
import time
import json
import urllib.request
import asyncio
import websockets
import base64
from pathlib import Path

sys.stdout.reconfigure(line_buffering=True)
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PORT = 9222

async def run_test():
    tmp_dir = tempfile.mkdtemp()
    print(f"Starting Chrome with user-data-dir={tmp_dir}...")
    proc = subprocess.Popen([
        CHROME_PATH,
        "--headless=new",
        f"--remote-debugging-port={PORT}",
        f"--user-data-dir={tmp_dir}",
        "--disable-gpu",
        "--no-sandbox",
        "--window-size=1400,900",
        "about:blank"
    ])
    
    try:
        await asyncio.sleep(2)
        print("Fetching targets from Chrome CDP...")
        with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json", timeout=5) as resp:
            targets = json.loads(resp.read().decode())
            ws_url = targets[0]["webSocketDebuggerUrl"]
        print(f"Connected to WS: {ws_url}")
            
        async with websockets.connect(ws_url) as ws:
            msg_id = 1
            
            async def send_cmd(method, params=None):
                nonlocal msg_id
                cmd = {"id": msg_id, "method": method, "params": params or {}}
                msg_id += 1
                await ws.send(json.dumps(cmd))
                while True:
                    res = json.loads(await ws.recv())
                    if res.get("id") == cmd["id"]:
                        return res
                        
            await send_cmd("Console.enable")
            await send_cmd("Page.enable")
            await send_cmd("Runtime.enable")
            
            print("Navigating to http://localhost:5173...")
            await send_cmd("Page.navigate", {"url": "http://localhost:5173"})
            await asyncio.sleep(3)
            
            # Switch to admin directly in localStorage or via state
            res_role = await send_cmd("Runtime.evaluate", {
                "expression": """
                (() => {
                    const buttons = Array.from(document.querySelectorAll('button'));
                    const adminBtn = buttons.find(b => b.textContent.includes('Admin Login') || b.textContent.includes('Admin'));
                    if (adminBtn) {
                        adminBtn.click();
                        return 'Clicked Admin button';
                    }
                    return 'No admin button. Found: ' + buttons.map(b => b.textContent.trim()).join(' | ');
                })()
                """
            })
            print("Admin button click:", res_role.get("result", {}).get("result", {}).get("value"))
            await asyncio.sleep(1)
            
            # Submit password
            res_pw = await send_cmd("Runtime.evaluate", {
                "expression": """
                (() => {
                    const input = document.querySelector('input[type="password"]');
                    if (input) {
                        input.value = 'admin123';
                        input.dispatchEvent(new Event('input', { bubbles: true }));
                        const submit = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Login') || b.textContent.includes('Sign In') || b.textContent.includes('Enter'));
                        if (submit) submit.click();
                        return 'Submitted admin123';
                    }
                    return 'No password input found';
                })()
                """
            })
            print("Password modal:", res_pw.get("result", {}).get("result", {}).get("value"))
            await asyncio.sleep(2)
            
            # Check tabs
            res_tabs = await send_cmd("Runtime.evaluate", {
                "expression": """
                (() => {
                    const buttons = Array.from(document.querySelectorAll('button, a'));
                    const mapTab = buttons.find(b => b.textContent.includes('GIS Map') || b.textContent.includes('Command Center'));
                    if (mapTab) {
                        mapTab.click();
                        return 'Clicked GIS Map tab';
                    }
                    return 'GIS Map tab not found. Found: ' + buttons.map(b => b.textContent.trim()).join(' | ');
                })()
                """
            })
            print("GIS Map Tab:", res_tabs.get("result", {}).get("result", {}).get("value"))
            await asyncio.sleep(3)
            
            # Check map elements
            res_map = await send_cmd("Runtime.evaluate", {
                "expression": """
                (() => {
                    const paths = document.querySelectorAll('path.leaflet-interactive');
                    return {
                        pathsCount: paths.length,
                        bodyHeader: document.querySelector('h2')?.textContent
                    };
                })()
                """,
                "returnByValue": True
            })
            print("Map state before click:", res_map.get("result", {}).get("result", {}).get("value"))
            
            # Click a block on the map
            res_click = await send_cmd("Runtime.evaluate", {
                "expression": """
                (() => {
                    const paths = document.querySelectorAll('path.leaflet-interactive');
                    if (paths.length > 0) {
                        const target = paths[20]; // 20th block
                        const rect = target.getBoundingClientRect();
                        const cx = rect.left + rect.width / 2;
                        const cy = rect.top + rect.height / 2;
                        target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: cx, clientY: cy }));
                        return 'Clicked block path 20 at (' + cx + ', ' + cy + ')';
                    }
                    return 'No paths to click';
                })()
                """
            })
            print("Click response:", res_click.get("result", {}).get("result", {}).get("value"))
            await asyncio.sleep(3)
            
            # Check map elements after click
            res_after = await send_cmd("Runtime.evaluate", {
                "expression": """
                (() => {
                    const paths = document.querySelectorAll('path.leaflet-interactive');
                    const hud = document.body.innerText;
                    return {
                        pathsCount: paths.length,
                        hasLOD2: hud.includes('LEVEL-OF-DETAIL 2'),
                        hudSnippet: hud.split('\\n').filter(l => l.includes('LEVEL-OF-DETAIL'))[0] || 'No LOD banner',
                        firstFewPaths: Array.from(paths).slice(0, 5).map(p => ({
                            stroke: p.getAttribute('stroke'),
                            fill: p.getAttribute('fill'),
                            opacity: p.getAttribute('stroke-opacity'),
                            fillOpacity: p.getAttribute('fill-opacity')
                        }))
                    };
                })()
                """,
                "returnByValue": True
            })
            print("Map state after click:", json.dumps(res_after.get("result", {}).get("result", {}).get("value"), indent=2))
            
            # Take screenshot
            ss = await send_cmd("Page.captureScreenshot", {"format": "png"})
            img_data = base64.b64decode(ss["result"]["data"])
            out_img = Path("test_gis_screenshot.png")
            with open(out_img, "wb") as f:
                f.write(img_data)
            print(f"Screenshot saved: {out_img.resolve()}")
            
    except Exception as e:
        print("Error during test:", e)
    finally:
        proc.terminate()

if __name__ == "__main__":
    asyncio.run(run_test())
