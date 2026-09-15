"""
Root ASGI entrypoint proxy for Render / Cloud deployment.
Re-exports the FastAPI app from backend.app.main.
"""
import os
import sys

# Ensure root workspace directory is in python path
sys.path.insert(0, os.path.abspath("."))

from backend.app.main import app  # noqa: F401

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
