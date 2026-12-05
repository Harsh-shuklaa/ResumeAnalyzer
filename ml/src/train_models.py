"""
Phase 6: Model Training, Comparison & Evaluation
Trains Multinomial Naive Bayes, Logistic Regression, and Random Forest
using Stratified 3-Fold Cross-Validation inside a Scikit-learn Pipeline
(preventing TF-IDF data leakage), compares Precision/Recall/F1, plots
results, and saves the best model pipeline to ml/artifacts/.
"""

from pathlib import Path
import joblib
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns
from sklearn.ensemble import RandomForestClassifier
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

BASE_DIR = Path(__file__).resolve().parent.parent
NLP_CSV = BASE_DIR / "data" / "processed" / "nlp_resumes.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
MODEL_PATH = ARTIFACTS_DIR / "resume_classifier.joblib"
LSA_PATH = ARTIFACTS_DIR / "lsa_svd.joblib"


def build_models() -> dict[str, object]:
    """Define the three classification algorithms to compare."""
    return {
        "Multinomial Naive Bayes": MultinomialNB(alpha=0.5),
        "Logistic Regression": LogisticRegression(
            max_iter=1000, C=5.0, class_weight="balanced", random_state=42
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=200, class_weight="balanced", random_state=42, n_jobs=-1
        ),
    }


def evaluate_models() -> None:
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(NLP_CSV)
    X = df["nlp_resume"]
    y = df["Category"]

    # 3-fold stratified CV because the smallest class (PMO) has 3 unique resumes
    cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)
    models = build_models()
    results = []
    oof_predictions = {}

    print("=== MODEL COMPARISON (3-Fold Stratified Cross-Validation) ===\n")
    for name, clf in models.items():
        # Pipeline fits TF-IDF only on each training fold -> zero data leakage
        pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=3000, sublinear_tf=True)),
            ("clf", clf),
        ])

        y_pred = cross_val_predict(pipeline, X, y, cv=cv)
        oof_predictions[name] = y_pred

        acc = accuracy_score(y, y_pred)
        prec = precision_score(y, y_pred, average="weighted", zero_division=0)
        rec = recall_score(y, y_pred, average="weighted", zero_division=0)
        f1_w = f1_score(y, y_pred, average="weighted", zero_division=0)
        f1_m = f1_score(y, y_pred, average="macro", zero_division=0)

        results.append({
            "Model": name,
            "Accuracy": acc,
            "Weighted Precision": prec,
            "Weighted Recall": rec,
            "Weighted F1": f1_w,
            "Macro F1": f1_m,
        })

    results_df = pd.DataFrame(results).sort_values(by="Weighted F1", ascending=False)
    print(results_df.to_string(index=False, float_format=lambda v: f"{v:.4f}"))

    # Plot comparison bar chart
    melted = results_df.melt(
        id_vars="Model",
        value_vars=["Accuracy", "Weighted Precision", "Weighted Recall", "Weighted F1"],
        var_name="Metric",
        value_name="Score",
    )
    plt.figure(figsize=(9, 5))
    sns.barplot(data=melted, x="Model", y="Score", hue="Metric", palette="Set2")
    plt.ylim(0, 1.05)
    plt.title("Model Performance Comparison (3-Fold Stratified CV)")
    plt.tight_layout()
    plt.savefig(ARTIFACTS_DIR / "model_comparison.png", dpi=150)
    plt.close()

    # Select winning model by Weighted F1
    best_model_name = results_df.iloc[0]["Model"]
    best_y_pred = oof_predictions[best_model_name]
    print(f"\n=== WINNING MODEL: {best_model_name} ===")
    print("\nClassification Report (Out-of-Fold Predictions):")
    print(classification_report(y, best_y_pred, zero_division=0))

    # Plot Confusion Matrix for the winning model
    labels = sorted(y.unique())
    cm = confusion_matrix(y, best_y_pred, labels=labels)
    plt.figure(figsize=(12, 10))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", xticklabels=labels, yticklabels=labels)
    plt.title(f"Confusion Matrix — {best_model_name}")
    plt.xlabel("Predicted Category")
    plt.ylabel("True Category")
    plt.xticks(rotation=45, ha="right", fontsize=8)
    plt.yticks(fontsize=8)
    plt.tight_layout()
    plt.savefig(ARTIFACTS_DIR / "confusion_matrix.png", dpi=150)
    plt.close()

    # Train final winning pipeline on 100% of the deduplicated dataset & save
    final_pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=3000, sublinear_tf=True)),
        ("clf", models[best_model_name]),
    ])
    final_pipeline.fit(X, y)
    joblib.dump(final_pipeline, MODEL_PATH)
    print(f"Saved final trained pipeline to: {MODEL_PATH}")

    # Fit LSA (TruncatedSVD) on the TF-IDF matrix for semantic topic similarity
    tfidf_matrix = final_pipeline.named_steps["tfidf"].transform(X)
    lsa = TruncatedSVD(n_components=100, random_state=42)
    lsa.fit(tfidf_matrix)
    joblib.dump(lsa, LSA_PATH)
    explained = lsa.explained_variance_ratio_.sum() * 100
    print(f"Saved LSA (TruncatedSVD, 100 topics, {explained:.1f}% variance) to: {LSA_PATH}\n")

    # Quick sanity-check predictions on unseen sample snippets
    test_samples = [
        "python pandas scikit learn machine learning deep learning tensorflow nlp data analysis sql",
        "java spring boot hibernate microservices rest api maven mysql docker",
        "react javascript html css node express mongodb frontend web design ui ux",
    ]
    print("=== SAMPLE PREDICTIONS ON UNSEEN TEXT ===")
    for sample in test_samples:
        probs = final_pipeline.predict_proba([sample])[0]
        top3_idx = probs.argsort()[::-1][:3]
        top3 = [(final_pipeline.classes_[i], round(float(probs[i]), 3)) for i in top3_idx]
        print(f"Text: '{sample[:65]}...'")
        print(f"  Top 3 predictions: {top3}")


if __name__ == "__main__":
    evaluate_models()
