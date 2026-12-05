"""
SQLite Database Module for Smart Resume Intelligence.
Uses Python's built-in `sqlite3` library with parameterized SQL queries
(preventing SQL injection) and JSON serialization for list/dict fields.
"""

import json
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "resume_intelligence.db"


def get_connection() -> sqlite3.Connection:
    """Open a SQLite connection and return rows as dict-like sqlite3.Row objects."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create the analyses table if it does not already exist."""
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT NOT NULL,
                predicted_role TEXT NOT NULL,
                overall_match_score REAL NOT NULL,
                cosine_similarity_score REAL NOT NULL,
                skill_match_score REAL NOT NULL,
                matched_skills TEXT NOT NULL,
                missing_skills TEXT NOT NULL,
                report_json TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.commit()


def save_analysis(filename: str, report: dict) -> int:
    """Insert a new resume analysis record and return its auto-generated ID."""
    top_role = report["predicted_roles"][0]["category"]
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO analyses (
                filename,
                predicted_role,
                overall_match_score,
                cosine_similarity_score,
                skill_match_score,
                matched_skills,
                missing_skills,
                report_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                filename,
                top_role,
                report["overall_match_score"],
                report["cosine_similarity_score"],
                report["skill_match_score"],
                json.dumps(report["matched_skills"]),
                json.dumps(report["missing_skills"]),
                json.dumps(report),
            ),
        )
        conn.commit()
        return int(cursor.lastrowid)


def get_history(limit: int = 20) -> list[dict]:
    """Fetch recent analysis summaries ordered newest first."""
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, filename, predicted_role, overall_match_score,
                   cosine_similarity_score, skill_match_score,
                   matched_skills, missing_skills, created_at
            FROM analyses
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    return [
        {
            "id": row["id"],
            "filename": row["filename"],
            "predicted_role": row["predicted_role"],
            "overall_match_score": row["overall_match_score"],
            "cosine_similarity_score": row["cosine_similarity_score"],
            "skill_match_score": row["skill_match_score"],
            "matched_skills": json.loads(row["matched_skills"]),
            "missing_skills": json.loads(row["missing_skills"]),
            "created_at": row["created_at"],
        }
        for row in rows
    ]


def get_analysis_by_id(analysis_id: int) -> dict | None:
    """Fetch a single full analysis report by ID, or None if not found."""
    with get_connection() as conn:
        row = conn.execute(
            "SELECT id, filename, report_json, created_at FROM analyses WHERE id = ?",
            (analysis_id,),
        ).fetchone()

    if row is None:
        return None

    return {
        "id": row["id"],
        "filename": row["filename"],
        "created_at": row["created_at"],
        "report": json.loads(row["report_json"]),
    }


def delete_analysis(analysis_id: int) -> bool:
    """Delete an analysis record by ID. Returns True if a row was deleted."""
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM analyses WHERE id = ?", (analysis_id,))
        conn.commit()
        return cursor.rowcount > 0
