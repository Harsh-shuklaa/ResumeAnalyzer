"""
Analyze Route: POST /api/analyze
Accepts a PDF resume upload (or pasted text) and a Job Description,
runs the ML engine, saves the result to SQLite, and returns the report.
"""

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from app.database import save_analysis
from app.services.ml_service import get_engine, parse_pdf_bytes

router = APIRouter(prefix="/api", tags=["Analysis"])


@router.post("/analyze")
async def analyze_resume(
    job_description: str = Form(..., min_length=20),
    resume_file: UploadFile | None = File(default=None),
    resume_text: str | None = Form(default=None),
) -> dict:
    """Analyze an uploaded PDF resume (or raw text) against a job description."""
    if resume_file is None and not (resume_text and resume_text.strip()):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF resume or provide resume text.",
        )

    filename = "pasted_resume.txt"
    extracted_text = (resume_text or "").strip()

    if resume_file is not None:
        if not resume_file.filename or not resume_file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        pdf_bytes = await resume_file.read()
        if not pdf_bytes:
            raise HTTPException(status_code=400, detail="Uploaded PDF file is empty.")
        extracted_text = parse_pdf_bytes(pdf_bytes)
        filename = resume_file.filename

    if len(extracted_text) < 30:
        raise HTTPException(
            status_code=400,
            detail="Could not extract enough readable text from the PDF (it may be a scanned image).",
        )

    engine = get_engine()
    report = engine.analyze(extracted_text, job_description)
    analysis_id = save_analysis(filename=filename, report=report)

    return {
        "id": analysis_id,
        "filename": filename,
        "extracted_char_count": len(extracted_text),
        **report,
    }


@router.post("/analyze/batch")
async def analyze_batch_resumes(
    job_description: str = Form(..., min_length=20),
    resume_files: list[UploadFile] = File(...),
) -> dict:
    """Recruiter Batch Mode: rank multiple PDF resumes against one Job Description."""
    if not resume_files:
        raise HTTPException(status_code=400, detail="Please upload at least one PDF resume.")

    engine = get_engine()
    ranked_results = []
    skipped = []

    for upload in resume_files:
        fname = upload.filename or "unknown.pdf"
        if not fname.lower().endswith(".pdf"):
            skipped.append({"filename": fname, "reason": "Not a PDF file"})
            continue

        pdf_bytes = await upload.read()
        text = parse_pdf_bytes(pdf_bytes) if pdf_bytes else ""
        if len(text) < 30:
            skipped.append({"filename": fname, "reason": "Insufficient readable text (possibly scanned)"})
            continue

        report = engine.analyze(text, job_description)
        analysis_id = save_analysis(filename=fname, report=report)
        ranked_results.append({
            "id": analysis_id,
            "filename": fname,
            "predicted_role": report["predicted_roles"][0]["category"],
            "role_confidence": report["predicted_roles"][0]["confidence"],
            "overall_match_score": report["overall_match_score"],
            "cosine_similarity_score": report["cosine_similarity_score"],
            "semantic_similarity_score": report["semantic_similarity_score"],
            "skill_match_score": report["skill_match_score"],
            "matched_skills": report["matched_skills"],
            "missing_required_skills": report["missing_required_skills"],
            "report": report,
        })

    ranked_results.sort(key=lambda r: r["overall_match_score"], reverse=True)
    for idx, item in enumerate(ranked_results, start=1):
        item["rank"] = idx

    return {
        "total_processed": len(ranked_results),
        "skipped": skipped,
        "candidates": ranked_results,
    }
