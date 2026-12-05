"""
Model Interpretability Script
Inspects the top learned TF-IDF feature weights inside our trained
Logistic Regression classifier for key job categories.
"""

from pathlib import Path
import joblib
import numpy as np

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "artifacts" / "resume_classifier.joblib"


def inspect_top_features(top_n: int = 10) -> None:
    pipeline = joblib.load(MODEL_PATH)
    vectorizer = pipeline.named_steps["tfidf"]
    clf = pipeline.named_steps["clf"]

    feature_names = np.array(vectorizer.get_feature_names_out())
    classes = list(clf.classes_)

    focus_roles = [
        "Data Science",
        "Python Developer",
        "Java Developer",
        "DevOps Engineer",
        "Web Designing",
    ]

    print("=== TOP LEARNED KEYWORDS PER ROLE (Logistic Regression Weights) ===\n")
    for role in focus_roles:
        if role not in classes:
            continue
        class_idx = classes.index(role)
        weights = clf.coef_[class_idx]
        top_indices = weights.argsort()[::-1][:top_n]
        top_terms = [f"{feature_names[i]} ({weights[i]:.2f})" for i in top_indices]
        print(f"[{role}]")
        print("  " + ", ".join(top_terms) + "\n")


if __name__ == "__main__":
    inspect_top_features()
