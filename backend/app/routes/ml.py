"""
Dedicated FastAPI ML Service Routes (/ml/*)
Called by the Node.js Express backend (and directly testable via Swagger):
- POST /ml/parse
- POST /ml/classify
- POST /ml/analyze
- POST /ml/match
"""

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from app.services.ml_service import get_engine, parse_resume_bytes
from parser import (
    extract_candidate_name,
    extract_certifications,
    extract_contact_entities,
    extract_education_degrees,
    extract_experience_years,
    extract_sections,
    extract_skills,
)

router = APIRouter(prefix="/ml", tags=["ML Service"])


async def _resolve_resume_text(
    resume_file: UploadFile | None, resume_text: str | None
) -> tuple[str, str]:
    if resume_file is not None:
        fname = resume_file.filename or "resume.pdf"
        raw_bytes = await resume_file.read()
        if not raw_bytes:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")
        text = parse_resume_bytes(raw_bytes, fname)
        return text, fname
    text = (resume_text or "").strip()
    if len(text) < 20:
        raise HTTPException(status_code=400, detail="Provide a valid resume file or text.")
    return text, "pasted_resume.txt"


@router.post("/parse")
async def ml_parse(
    resume_file: UploadFile | None = File(default=None),
    resume_text: str | None = Form(default=None),
) -> dict:
    """Parse PDF/DOCX/text into structured candidate profile fields."""
    text, filename = await _resolve_resume_text(resume_file, resume_text)
    sections = extract_sections(text)
    skills = extract_skills(text)
    entities = extract_contact_entities(text)
    return {
        "filename": filename,
        "raw_text": text,
        "candidate_name": extract_candidate_name(text),
        "entities": entities,
        "education": extract_education_degrees(text),
        "certifications": extract_certifications(sections, text),
        "experience_years": extract_experience_years(text),
        "skills": skills,
        "sections_found": list(sections.keys()),
        "sections": sections,
    }


@router.post("/classify")
async def ml_classify(resume_text: str = Form(..., min_length=20)) -> dict:
    """Predict top-3 job categories using the trained TF-IDF + Logistic Regression model."""
    engine = get_engine()
    nlp_text = engine._preprocess(resume_text)
    return {"predicted_roles": engine.predict_job_category(nlp_text, top_k=3)}


@router.post("/analyze")
async def ml_analyze(
    job_description: str = Form(
        default="Looking for a Software Developer with Python, JavaScript, SQL, and Git."
    ),
    resume_file: UploadFile | None = File(default=None),
    resume_text: str | None = Form(default=None),
) -> dict:
    """Run full resume parsing, ATS scoring, ML classification, and career coaching."""
    text, filename = await _resolve_resume_text(resume_file, resume_text)
    engine = get_engine()
    report = engine.analyze(text, job_description)
    return {"filename": filename, "raw_text": text, **report}


@router.post("/match")
async def ml_match(
    resume_text: str = Form(..., min_length=20),
    job_description: str = Form(..., min_length=20),
) -> dict:
    """Semantic + TF-IDF + skill-gap matching between resume and job description."""
    engine = get_engine()
    return engine.analyze(resume_text, job_description)


@router.post("/improve-resume")
async def ml_improve_resume(
    resume_text: str = Form(..., min_length=30),
    target_role: str = Form(default="Software Developer"),
) -> dict:
    """Analyze resume against target role with ML/NLP and generate grounded improvements."""
    import re
    from matcher import SKILL_BULLET_TEMPLATES

    engine = get_engine()
    role_jd = (
        f"Hiring a {target_role} with strong engineering fundamentals, "
        f"clean architecture, testing, Git, and relevant stack skills."
    )
    analysis = engine.analyze(resume_text, role_jd)
    lines = [
        l.strip().lstrip("-•* ").strip()
        for l in resume_text.splitlines()
        if len(l.strip()) >= 20 and len(l.strip().split()) >= 4
    ]

    weak_verbs = re.compile(r"^(worked on|helped with|created|made|did|responsible for)\b", re.I)
    suggestions = []

    for orig in lines:
        if weak_verbs.match(orig) or not re.search(r"\d+%|\d+\+|\b\d+x\b", orig, re.I):
            improved = weak_verbs.sub("Engineered and delivered", orig)
            if improved == orig:
                improved = f"Architected and implemented {orig[0].lower() + orig[1:]}"
            suggestions.append(
                {
                    "target_section": "Experience / Projects",
                    "title": "Stronger Action Verb & Measurable Scope",
                    "original": orig,
                    "example_text": f"{improved} with modular structure and automated verification.",
                    "instruction": "Lead with a strong engineering verb and state concrete technical scope.",
                }
            )
            if len(suggestions) >= 3:
                break

    missing_skills = (analysis.get("missing_required_skills") or []) + (
        analysis.get("missing_preferred_skills") or []
    )
    for skill in missing_skills[:2]:
        tpl = SKILL_BULLET_TEMPLATES.get(skill.lower())
        if tpl:
            suggestions.append(
                {
                    "target_section": "Skills & Projects",
                    "title": f"Bridge Target Gap: {skill}",
                    "original": f"Missing {skill} evidence for {target_role}",
                    "example_text": tpl,
                    "instruction": f"Build a small module or project using {skill} before adding it to your resume.",
                }
            )

    if not suggestions:
        suggestions.append(
            {
                "target_section": "Professional Summary",
                "title": f"Align Summary for {target_role}",
                "original": lines[0] if lines else "Professional Summary",
                "example_text": (
                    f"{target_role} experienced in building tested, maintainable software "
                    f"with clean APIs and documented workflows."
                ),
                "instruction": "Tailor your opening summary to highlight your target role stack.",
            }
        )

    return {
        "source": "ml-nlp-engine",
        "semantic_engine": engine.get_semantic_engine_name(),
        "semantic_alignment_pct": analysis.get("semantic_similarity_score", 0),
        "missing_skills": missing_skills[:6],
        "suggestions": suggestions,
    }


@router.post("/evaluate-answer")
async def ml_evaluate_answer(
    user_answer: str = Form(...),
    ideal_answer: str = Form(...),
    expected_concepts: str = Form(default="[]"),
    criteria_type: str = Form(default="technical"),
) -> dict:
    """Evaluate an interview answer using semantic similarity, concept coverage & rubric criteria."""
    import json
    import re

    try:
        concepts = [c.strip().lower() for c in json.loads(expected_concepts) if str(c).strip()]
    except Exception:
        concepts = [c.strip().lower() for c in expected_concepts.split(",") if c.strip()]

    ans_clean = user_answer.strip()
    ans_lower = ans_clean.lower()
    dont_know_pat = re.compile(
        r"^(i\s*don'?t\s*know|don'?t\s*know|not\s*sure|no\s*idea|skip|pass)\b", re.I
    )

    if len(ans_clean) < 10 or dont_know_pat.match(ans_clean):
        return {
            "score": 0.0,
            "semantic_score": 0.0,
            "concept_coverage_pct": 0.0,
            "matched_concepts": [],
            "missing_concepts": concepts,
            "rubric": {
                "correctness": 0.0,
                "depth": 0.0,
                "clarity": 0.0,
                "relevance": 0.0,
                "band": "dont_know",
            },
            "method": "rubric-guard",
        }

    engine = get_engine()
    ans_nlp = engine._preprocess(ans_clean)
    ideal_nlp = engine._preprocess(ideal_answer)
    semantic_score, method = engine.compute_semantic_similarity(
        ans_nlp, ideal_nlp, raw_resume=ans_clean, raw_jd=ideal_answer
    )

    matched = [c for c in concepts if c in ans_lower]
    missing = [c for c in concepts if c not in ans_lower]
    coverage_pct = round((len(matched) / len(concepts)) * 100, 1) if concepts else semantic_score

    word_count = len(ans_clean.split())
    clarity = round(min(100.0, max(35.0, word_count * 2.5 if word_count < 35 else 90.0)), 1)
    depth = round(min(100.0, coverage_pct * 0.7 + min(30.0, word_count * 0.6)), 1)
    correctness = round(0.45 * semantic_score + 0.55 * coverage_pct, 1)
    relevance = round(min(100.0, semantic_score * 0.8 + (20.0 if word_count >= 12 else 5.0)), 1)

    if criteria_type == "hr":
        has_example = bool(
            re.search(r"\b(example|project|team|situation|deadline|challenge|learned)\b", ans_lower)
        )
        final_score = round(
            0.35 * semantic_score + 0.30 * clarity + 0.20 * coverage_pct + (15.0 if has_example else 0.0),
            1,
        )
    else:
        final_score = round(0.40 * correctness + 0.25 * depth + 0.20 * relevance + 0.15 * clarity, 1)

    final_score = min(100.0, max(0.0, final_score))
    band = "strong" if final_score >= 70 else "partial" if final_score >= 40 else "incorrect"

    return {
        "score": final_score,
        "semantic_score": semantic_score,
        "concept_coverage_pct": coverage_pct,
        "matched_concepts": matched,
        "missing_concepts": missing,
        "rubric": {
            "correctness": correctness,
            "depth": depth,
            "clarity": clarity,
            "relevance": relevance,
            "band": band,
        },
        "method": method,
    }
