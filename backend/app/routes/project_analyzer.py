"""FastAPI routes for the Project Analyzer engine."""

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services.project_analyzer.engine import analyze_github_project, analyze_zip_project
from app.services.project_analyzer.ingestion import IngestionError

router = APIRouter(prefix="/ml/project-analyzer", tags=["Project Analyzer"])


@router.post("/github")
async def analyze_github_endpoint(
    repo_url: str = Form(...),
    branch: str | None = Form(default=None),
) -> dict:
    """Fetch a public GitHub repository and run Phase 1 static project analysis."""
    try:
        return await analyze_github_project(repo_url, branch=branch)
    except IngestionError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post("/zip")
async def analyze_zip_endpoint(
    project_zip: UploadFile = File(...),
) -> dict:
    """Safely inspect an uploaded project ZIP archive and run Phase 1 static analysis."""
    fname = project_zip.filename or "project.zip"
    if not fname.lower().endswith(".zip"):
        raise HTTPException(status_code=400, detail="Only .zip project archives are supported.")
    raw_bytes = await project_zip.read()
    try:
        return analyze_zip_project(raw_bytes, fname)
    except IngestionError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
