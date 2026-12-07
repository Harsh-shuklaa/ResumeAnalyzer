"""
Phase 7 (Part 1): PDF, Section & Skill Parser
Extracts raw text from PDF resumes using PyMuPDF, splits text into logical
resume sections, and identifies technical and soft skills from a curated taxonomy.
"""

import io
import json
import re
from pathlib import Path
from docx import Document
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent.parent
TAXONOMY_PATH = BASE_DIR / "data" / "skills_taxonomy.json"

SECTION_PATTERNS = {
    "education": r"^(education|academic background|qualifications)\b",
    "experience": r"^(experience|work experience|employment history|professional experience)\b",
    "skills": r"^(skills|technical skills|core competencies|technologies)\b",
    "projects": r"^(projects|key projects|academic projects|personal projects)\b",
    "certifications": r"^(certifications|certificates|licenses)\b",
}


def load_skills_taxonomy(path: Path = TAXONOMY_PATH) -> dict:
    """Load the curated technical and soft skills taxonomy JSON."""
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def extract_text_from_pdf(source: bytes | str | Path) -> str:
    """Extract plain text from a PDF file path or raw PDF bytes."""
    if isinstance(source, (str, Path)):
        reader = PdfReader(str(source))
    else:
        reader = PdfReader(io.BytesIO(source))

    pages = [(page.extract_text() or "") for page in reader.pages]
    page_count = len(reader.pages)
    text = "\n".join(pages).strip()

    # Optional OCR fallback if PDF has pages but almost no selectable text (scanned/image PDF)
    if len(text) < 30 and page_count > 0:
        try:
            import pymupdf
            from PIL import Image
            import pytesseract

            doc = (
                pymupdf.open(str(source))
                if isinstance(source, (str, Path))
                else pymupdf.open(stream=source, filetype="pdf")
            )
            ocr_pages = []
            for page in doc:
                pix = page.get_pixmap(dpi=200)
                img = Image.open(io.BytesIO(pix.tobytes("png")))
                ocr_pages.append(pytesseract.image_to_string(img))
            doc.close()
            ocr_text = "\n".join(ocr_pages).strip()
            if len(ocr_text) > len(text):
                return ocr_text
        except Exception:
            # Optional OCR dependencies not installed; caller handles short text cleanly
            pass

    return text


def extract_text_from_docx(source: bytes | str | Path) -> str:
    """Extract plain text from a DOCX file path or raw DOCX bytes."""
    if isinstance(source, (str, Path)):
        doc = Document(str(source))
    else:
        doc = Document(io.BytesIO(source))

    parts = [p.text.strip() for p in doc.paragraphs if p.text and p.text.strip()]
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                parts.append(row_text)
    return "\n".join(parts).strip()


def extract_sections(raw_text: str) -> dict[str, str]:
    """Group resume lines under detected section headers (education, experience, etc.)."""
    sections: dict[str, list[str]] = {key: [] for key in SECTION_PATTERNS}
    sections["other"] = []
    current_section = "other"

    for line in raw_text.splitlines():
        stripped = line.strip()
        if not stripped:
            continue

        matched_section = None
        # Check short heading-like lines against known section names
        if len(stripped.split()) <= 5:
            lowered = re.sub(r"[:\-_]+$", "", stripped.lower()).strip()
            for sec_name, pattern in SECTION_PATTERNS.items():
                if re.match(pattern, lowered):
                    matched_section = sec_name
                    break

        if matched_section:
            current_section = matched_section
        else:
            sections[current_section].append(stripped)

    return {k: "\n".join(v) for k, v in sections.items() if v}


def _match_aliases(text_lower: str, skill_map: dict[str, list[str]]) -> list[str]:
    """Match canonical skill names if any of their aliases appear as whole tokens."""
    found = []
    for canonical, aliases in skill_map.items():
        for alias in aliases:
            # Use lookarounds instead of \b so symbols like C++, C#, .NET match cleanly
            pattern = rf"(?<![a-z0-9]){re.escape(alias.lower())}(?![a-z0-9])"
            if re.search(pattern, text_lower):
                found.append(canonical)
                break
    return sorted(found)


def extract_skills(raw_text: str, taxonomy: dict | None = None) -> dict[str, list[str]]:
    """Extract technical and soft skills present in raw_text."""
    if taxonomy is None:
        taxonomy = load_skills_taxonomy()

    text_lower = raw_text.lower()
    return {
        "technical_skills": _match_aliases(text_lower, taxonomy.get("technical_skills", {})),
        "soft_skills": _match_aliases(text_lower, taxonomy.get("soft_skills", {})),
    }


PREFERRED_MARKERS = (
    "nice to have",
    "good to have",
    "preferred",
    "bonus",
    "plus",
    "optional",
    "advantage",
)


def extract_jd_skill_tiers(raw_jd: str, taxonomy: dict | None = None) -> dict[str, list[str]]:
    """Split JD skills into 'required' (mandatory) vs 'preferred' (nice-to-have) tiers."""
    if taxonomy is None:
        taxonomy = load_skills_taxonomy()

    required_lines: list[str] = []
    preferred_lines: list[str] = []
    in_preferred_section = False

    for line in raw_jd.splitlines():
        lowered = line.strip().lower()
        if not lowered:
            continue
        # Detect section headers or inline markers for preferred/bonus skills
        if any(marker in lowered for marker in PREFERRED_MARKERS):
            if len(lowered.split()) <= 6 or lowered.endswith(":"):
                in_preferred_section = True
            preferred_lines.append(lowered)
            continue

        if any(h in lowered for h in ("required", "must have", "mandatory", "responsibilities", "qualifications")):
            if len(lowered.split()) <= 6:
                in_preferred_section = False

        if in_preferred_section:
            preferred_lines.append(lowered)
        else:
            required_lines.append(lowered)

    req_skills = extract_skills("\n".join(required_lines), taxonomy)
    pref_skills = extract_skills("\n".join(preferred_lines), taxonomy)

    req_all = set(req_skills["technical_skills"] + req_skills["soft_skills"])
    pref_all = set(pref_skills["technical_skills"] + pref_skills["soft_skills"]) - req_all

    return {
        "required_skills": sorted(req_all),
        "preferred_skills": sorted(pref_all),
    }


DEGREE_PATTERNS = {
    "Ph.D / Doctorate": r"\b(ph\.?d|doctorate)\b",
    "Master's (M.Tech/M.S/MCA/MBA)": r"\b(m\.?\s?tech|m\.?\s?s\.?|m\.?\s?sc|mca|mba|master'?s)\b",
    "Bachelor's (B.Tech/B.E/B.S/BCA)": r"\b(b\.?\s?tech|b\.?\s?e\.?|b\.?\s?s\.?|b\.?\s?sc|bca|bachelor'?s)\b",
}


def extract_experience_years(text: str) -> float | None:
    """Extract the highest mentioned years of experience (e.g. '3+ years') from text."""
    matches = re.findall(r"\b(\d{1,2}(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\b", text.lower())
    if not matches:
        return None
    years = [float(m) for m in matches if float(m) <= 40.0]
    return max(years) if years else None


def extract_education_degrees(text: str) -> list[str]:
    """Detect degree levels mentioned in a resume or job description."""
    lowered = text.lower()
    return [label for label, pattern in DEGREE_PATTERNS.items() if re.search(pattern, lowered)]


def extract_contact_entities(text: str) -> dict[str, list[str]]:
    """Extract emails, phone numbers, GitHub, and LinkedIn URLs from resume text."""
    emails = sorted(set(re.findall(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", text)))
    phones = sorted(set(re.findall(r"(?:\+?\d{1,3}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}", text)))
    linkedin = sorted(set(re.findall(r"(?:https?://)?(?:www\.)?linkedin\.com/in/[a-zA-Z0-9_-]+", text, re.I)))
    github = sorted(set(re.findall(r"(?:https?://)?(?:www\.)?github\.com/[a-zA-Z0-9_-]+", text, re.I)))
    return {
        "emails": emails[:3],
        "phones": phones[:3],
        "linkedin": linkedin[:2],
        "github": github[:2],
    }


def extract_candidate_name(raw_text: str) -> str:
    """Heuristically extract the candidate's name from the top lines of a resume."""
    for line in raw_text.splitlines()[:5]:
        cleaned = line.strip()
        if not cleaned or "@" in cleaned or "http" in cleaned.lower():
            continue
        # Strip role separator like "Harsh Shukla — MERN Stack Developer"
        cleaned = re.split(r"\s*[—–|\-:]\s*", cleaned)[0].strip()
        words = cleaned.split()
        if 2 <= len(words) <= 4 and all(re.match(r"^[A-Za-z.]+$", w) for w in words):
            return cleaned
    return ""


def extract_certifications(sections: dict[str, str], raw_text: str) -> list[str]:
    """Extract certification names from the certifications section or certification keywords."""
    certs: list[str] = []
    if "certifications" in sections:
        for line in sections["certifications"].splitlines():
            item = line.strip(" -•*\t")
            if len(item) >= 4:
                certs.append(item[:120])

    if not certs:
        pattern = r"(aws certified[^\n,]*|google [^\n,]*certificate[^\n,]*|microsoft certified[^\n,]*|oracle certified[^\n,]*)"
        for match in re.findall(pattern, raw_text, flags=re.I):
            certs.append(match.strip()[:120])

    return certs[:6]
