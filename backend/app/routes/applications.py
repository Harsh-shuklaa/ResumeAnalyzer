"""
Job Application Tracker Routes:
GET /api/applications, POST /api/applications,
PATCH /api/applications/{id}, DELETE /api/applications/{id}
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import (
    create_application,
    delete_application,
    list_applications,
    update_application_status,
)

router = APIRouter(prefix="/api/applications", tags=["Job Tracker"])


class ApplicationCreate(BaseModel):
    company_name: str
    job_role: str
    applied_date: str
    resume_version: str = "Resume.pdf"
    match_score: float = 0.0
    status: str = "Applied"
    interview_date: str = ""
    notes: str = ""


class ApplicationUpdate(BaseModel):
    status: str
    interview_date: str | None = None


@router.get("")
def get_applications() -> dict:
    items = list_applications()
    return {"count": len(items), "items": items}


@router.post("")
def add_application(payload: ApplicationCreate) -> dict:
    app_id = create_application(payload.model_dump())
    return {"id": app_id, **payload.model_dump()}


@router.patch("/{app_id}")
def patch_application(app_id: int, payload: ApplicationUpdate) -> dict:
    ok = update_application_status(app_id, payload.status, payload.interview_date)
    if not ok:
        raise HTTPException(status_code=404, detail="Application not found.")
    return {"updated": True, "id": app_id, "status": payload.status}


@router.delete("/{app_id}")
def remove_application(app_id: int) -> dict:
    ok = delete_application(app_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Application not found.")
    return {"deleted": True, "id": app_id}
