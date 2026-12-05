"""
Phase 2: Dataset Acquisition Script
Downloads the public UpdatedResumeDataSet.csv (originally from Kaggle:
gauravduttakiit/resume-dataset) into ml/data/raw/ and verifies its structure.
"""

from pathlib import Path
import urllib.request
import pandas as pd

DATASET_URL = (
    "https://raw.githubusercontent.com/611noorsaeed/"
    "Resume-Screening-App/main/UpdatedResumeDataSet.csv"
)

# Resolve paths relative to this script so it works from any working directory
RAW_DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "raw"
OUTPUT_PATH = RAW_DATA_DIR / "UpdatedResumeDataSet.csv"


def download_dataset(url: str = DATASET_URL, dest: Path = OUTPUT_PATH) -> Path:
    """Download the resume dataset CSV if it does not already exist locally."""
    dest.parent.mkdir(parents=True, exist_ok=True)

    if dest.exists():
        print(f"Dataset already exists at: {dest}")
    else:
        print(f"Downloading dataset from:\n  {url}")
        urllib.request.urlretrieve(url, dest)
        print(f"Saved dataset to: {dest}")

    return dest


def verify_dataset(path: Path) -> None:
    """Load the CSV with Pandas and print basic verification stats."""
    df = pd.read_csv(path)
    print("\n--- Dataset Verification ---")
    print(f"Rows: {df.shape[0]}, Columns: {df.shape[1]}")
    print(f"Column names: {list(df.columns)}")
    print(f"Missing values:\n{df.isnull().sum()}")
    print(f"\nUnique job categories ({df['Category'].nunique()}):")
    print(df["Category"].value_counts().head(10))


if __name__ == "__main__":
    csv_path = download_dataset()
    verify_dataset(csv_path)
