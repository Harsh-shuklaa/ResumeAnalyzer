"""
ML Service Wrapper.
Loads ResumeIntelligenceEngine once (singleton) so the trained .joblib model
and NLTK resources stay in memory across API requests.
"""

import sys
from pathlib import Path

ML_SRC_DIR = Path(__file__).resolve().parent.parent.parent.parent / "ml" / "src"
if str(ML_SRC_DIR) not in sys.path:
    sys.path.insert(0, str(ML_SRC_DIR))

from matcher import ResumeIntelligenceEngine  # noqa: E402
from parser import extract_text_from_docx, extract_text_from_pdf  # noqa: E402

_engine: ResumeIntelligenceEngine | None = None


def get_engine() -> ResumeIntelligenceEngine:
    """Return the singleton ML engine instance, initializing it on first call."""
    global _engine
    if _engine is None:
        _engine = ResumeIntelligenceEngine()
    return _engine


def parse_pdf_bytes(pdf_bytes: bytes) -> str:
    """Extract plain text from uploaded PDF bytes."""
    return extract_text_from_pdf(pdf_bytes)


def parse_resume_bytes(file_bytes: bytes, filename: str) -> str:
    """Extract plain text from uploaded PDF or DOCX bytes."""
    if filename.lower().endswith(".docx"):
        return extract_text_from_docx(file_bytes)
    return extract_text_from_pdf(file_bytes)
