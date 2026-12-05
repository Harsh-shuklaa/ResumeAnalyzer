"""
Phase 3: Exploratory Data Analysis (EDA)
Inspects class distribution, duplicate resumes, text lengths, and raw text noise
in UpdatedResumeDataSet.csv, and saves summary plots to ml/artifacts/.
"""

from pathlib import Path
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_CSV = BASE_DIR / "data" / "raw" / "UpdatedResumeDataSet.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"


def run_eda() -> None:
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(RAW_CSV)

    print("=== 1. BASIC SHAPE & MISSING VALUES ===")
    print(f"Total rows: {len(df)}")
    print(f"Null values per column:\n{df.isnull().sum()}\n")

    print("=== 2. CLASS DISTRIBUTION (ALL 25 CATEGORIES) ===")
    cat_counts = df["Category"].value_counts()
    print(cat_counts.to_string())
    print(
        f"\nMin per class: {cat_counts.min()}, "
        f"Max per class: {cat_counts.max()}, "
        f"Mean: {cat_counts.mean():.1f}\n"
    )

    # Plot category distribution
    plt.figure(figsize=(10, 7))
    sns.barplot(x=cat_counts.values, y=cat_counts.index, hue=cat_counts.index, palette="viridis", legend=False)
    plt.title("Resume Count per Job Category (Raw Dataset)")
    plt.xlabel("Number of Resumes")
    plt.ylabel("Job Category")
    plt.tight_layout()
    cat_plot_path = ARTIFACTS_DIR / "eda_category_distribution.png"
    plt.savefig(cat_plot_path, dpi=150)
    plt.close()
    print(f"Saved category distribution plot to: {cat_plot_path}\n")

    print("=== 3. DUPLICATE DETECTION ===")
    exact_dupes = df["Resume"].duplicated().sum()
    unique_resumes = df["Resume"].nunique()
    print(f"Exact duplicate resume rows: {exact_dupes} / {len(df)}")
    print(f"Unique resumes: {unique_resumes}")

    # Check unique resumes per category
    unique_per_cat = df.groupby("Category")["Resume"].nunique().sort_values(ascending=False)
    print("\nUnique resumes per category:")
    print(unique_per_cat.to_string())

    print("\n=== 4. TEXT LENGTH & WORD COUNT ANALYSIS ===")
    df["char_count"] = df["Resume"].str.len()
    df["word_count"] = df["Resume"].str.split().str.len()
    print(df[["char_count", "word_count"]].describe().round(1))

    # Plot word count histogram
    plt.figure(figsize=(8, 4.5))
    sns.histplot(df["word_count"], bins=30, kde=True, color="steelblue")
    plt.title("Distribution of Resume Word Counts")
    plt.xlabel("Word Count")
    plt.ylabel("Frequency")
    plt.tight_layout()
    wc_plot_path = ARTIFACTS_DIR / "eda_word_count_distribution.png"
    plt.savefig(wc_plot_path, dpi=150)
    plt.close()
    print(f"\nSaved word count plot to: {wc_plot_path}\n")

    print("=== 5. RAW TEXT SAMPLE (FIRST 500 CHARS OF ROW 0) ===")
    print(repr(df.loc[0, "Resume"][:500]))


if __name__ == "__main__":
    run_eda()
