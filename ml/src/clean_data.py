"""
Phase 4: Data Cleaning & Deduplication
Removes duplicate resumes, fixes encoding artifacts, strips non-informative
noise (URLs, emails, symbols) while preserving tech terms (C++, C#, .NET),
and saves the cleaned dataset to ml/data/processed/cleaned_resumes.csv.
"""

import re
import unicodedata
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_CSV = BASE_DIR / "data" / "raw" / "UpdatedResumeDataSet.csv"
SUPPLEMENT_CSV = BASE_DIR / "data" / "raw" / "modern_roles_supplement.csv"
PROCESSED_CSV = BASE_DIR / "data" / "processed" / "cleaned_resumes.csv"


def fix_encoding(text: str) -> str:
    """Fix UTF-8-as-Latin-1 mojibake and normalize accented characters (e.g. ï -> i)."""
    try:
        text = text.encode("latin-1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        pass
    # Decompose accented characters (e.g. 'ï' -> 'i' + combining mark) and strip marks
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    return text


def clean_resume_text(text: str) -> str:
    """Clean raw resume text while preserving meaningful technical tokens."""
    text = fix_encoding(str(text))

    # Preserve important tech terms before stripping punctuation
    text = re.sub(r"\b[cC]\+\+", " cpp ", text)
    text = re.sub(r"\b[cC]#", " csharp ", text)
    text = re.sub(r"\.NET\b", " dotnet ", text, flags=re.IGNORECASE)

    # Remove URLs, emails, mentions, and hashtags
    text = re.sub(r"http\S+|www\.\S+", " ", text)
    text = re.sub(r"\S+@\S+", " ", text)
    text = re.sub(r"[@#]\S+", " ", text)

    # Keep only letters, digits, and whitespace; lowercase everything
    text = re.sub(r"[^a-zA-Z0-9\s]", " ", text)
    text = text.lower()

    # Collapse multiple spaces/newlines into single space
    text = re.sub(r"\s+", " ", text).strip()
    return text


def run_cleaning() -> None:
    PROCESSED_CSV.parent.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(RAW_CSV)
    print(f"Loaded raw dataset: {len(df)} rows")

    if SUPPLEMENT_CSV.exists():
        sup_df = pd.read_csv(SUPPLEMENT_CSV)
        df = pd.concat([df, sup_df], ignore_index=True)
        print(f"Merged modern roles supplement (+{len(sup_df)} rows): {len(df)} total")

    # 1. Deduplicate before any splitting or modeling to prevent data leakage
    df = df.drop_duplicates(subset=["Resume"]).reset_index(drop=True)
    print(f"After deduplication: {len(df)} unique resumes")

    # 2. Apply text cleaning
    df["cleaned_resume"] = df["Resume"].apply(clean_resume_text)

    # 3. Drop any rows that became empty after cleaning
    df = df[df["cleaned_resume"].str.len() > 0].reset_index(drop=True)

    # Save cleaned dataset
    df.to_csv(PROCESSED_CSV, index=False)
    print(f"Saved cleaned dataset to: {PROCESSED_CSV}\n")

    print("--- Before vs. After Cleaning (Row 0, first 250 chars) ---")
    print("BEFORE:", repr(df.loc[0, "Resume"][:250]))
    print("AFTER: ", repr(df.loc[0, "cleaned_resume"][:250]))


if __name__ == "__main__":
    run_cleaning()
