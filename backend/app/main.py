"""
FastAPI Application Entry Point for Smart Resume Intelligence.
Initializes SQLite, preloads the ML engine on startup, and configures CORS.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routes import analyze, applications, history, ml, model_lab, project_analyzer
from app.services.ml_service import get_engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Run startup tasks (SQLite table creation + ML model preload)."""
    init_db()
    get_engine()
    yield


app = FastAPI(
    title="Smart Resume Intelligence API",
    description="ML-powered resume parsing, role classification, and job matching API.",
    version="1.0.0",
    lifespan=lifespan,
)

# Allow React dev server (Vite on 5173, CRA on 3000) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze.router)
app.include_router(history.router)
app.include_router(model_lab.router)
app.include_router(applications.router)
app.include_router(ml.router)
app.include_router(project_analyzer.router)


@app.get("/api/health")
def health_check() -> dict:
    """Health check endpoint reporting active semantic ML engine."""
    engine = get_engine()
    return {
        "status": "ok",
        "service": "Smart Resume Intelligence",
        "semantic_engine": engine.get_semantic_engine_name(),
    }
