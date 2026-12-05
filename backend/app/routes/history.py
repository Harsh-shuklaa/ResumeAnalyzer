"""
History Routes: GET /api/history, GET /api/history/{id}, DELETE /api/history/{id}
Reads and deletes saved resume analysis reports from SQLite.
"""

from fastapi import APIRouter, HTTPException
from app.database import delete_analysis, get_analysis_by_id, get_history

router = APIRouter(prefix="/api", tags=["History"])


@router.get("/history")
def list_history(limit: int = 20) -> dict:
    """Return recent analysis summaries from SQLite."""
    items = get_history(limit=limit)
    return {"count": len(items), "items": items}


@router.get("/history/{analysis_id}")
def read_analysis(analysis_id: int) -> dict:
    """Return the full saved report for a specific analysis ID."""
    record = get_analysis_by_id(analysis_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Analysis record not found.")
    return record


@router.delete("/history/{analysis_id}")
def remove_analysis(analysis_id: int) -> dict:
    """Delete a saved analysis record from SQLite."""
    deleted = delete_analysis(analysis_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Analysis record not found.")
    return {"deleted": True, "id": analysis_id}
