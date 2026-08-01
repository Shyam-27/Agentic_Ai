import os
from fastapi import FastAPI  # type: ignore[reportMissingImports]
from fastapi.middleware.cors import CORSMiddleware  # type: ignore[reportMissingImports]
from fastapi.staticfiles import StaticFiles  # type: ignore[reportMissingImports]

from backend.config import settings
from backend.database import init_db
from backend.rag.indexer import transcript_indexer
from backend.routes.session_routes import router as session_router
from backend.routes.chat_routes import router as chat_router
from backend.routes.settings_routes import router as settings_router
from backend.routes.artifact_routes import router as artifact_router

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="The Lenny Growth Assistant - Full-Stack AI Workspace for Lenny's Podcast Insights & Artifact Generation"
)

# Enable CORS for local React dev server & production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(session_router)
app.include_router(chat_router)
app.include_router(settings_router)
app.include_router(artifact_router)

@app.on_event("startup")
def on_startup():
    print("[FastAPI Startup] Initializing Database tables...")
    init_db()
    print("[FastAPI Startup] Triggering Lenny Podcast Transcript RAG Indexer...")
    try:
        transcript_indexer.load_and_index()
    except Exception as e:
        print(f"[FastAPI Startup] RAG Indexer warning: {e}")

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "app_name": settings.APP_NAME,
        "default_provider": settings.DEFAULT_LLM_PROVIDER,
        "default_model": settings.DEFAULT_LLM_MODEL,
        "indexed_chunks": len(transcript_indexer.chunks)
    }

# Serve Frontend static assets if built
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
