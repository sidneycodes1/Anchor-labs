from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="AnchorLab Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "anchorlab-anchor-service"}

@app.get("/env-check")
async def env_check():
    import os
    hf_key = os.getenv("HF_API_KEY", "")
    hf_org = os.getenv("HF_ORG_UUID", "")
    return {
        "hf_api_key_present": bool(hf_key),
        "hf_org_uuid_present": bool(hf_org)
    }

@app.get("/vera-check")
async def vera_check():
    try:
        import vera_anchor
        return {"vera_anchor_available": True, "version": vera_anchor.__version__ if hasattr(vera_anchor, '__version__') else "unknown"}
    except ImportError:
        return {"vera_anchor_available": False, "error": "vera-anchor package not found"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001)
