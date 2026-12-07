"""
Phase 6 & Advanced ML Lab:
Trains and compares Multinomial Naive Bayes, Random Forest, Calibrated LinearSVC,
and Logistic Regression using Stratified 3-Fold CV, runs GridSearchCV for
hyperparameter tuning, computes Learning Curves, and exports structured metrics
to ml/artifacts/model_metrics.json for the ML Model Lab UI.
"""

import json
from pathlib import Path
import joblib
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.calibration import CalibratedClassifierCV
from sklearn.decomposition import TruncatedSVD
from sklearn.ensemble import RandomForestClassifier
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
from sklearn.model_selection import GridSearchCV, StratifiedKFold, cross_val_predict, learning_curve
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC

BASE_DIR = Path(__file__).resolve().parent.parent
NLP_CSV = BASE_DIR / "data" / "processed" / "nlp_resumes.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
MODEL_PATH = ARTIFACTS_DIR / "resume_classifier.joblib"
LSA_PATH = ARTIFACTS_DIR / "lsa_svd.joblib"
METRICS_JSON_PATH = ARTIFACTS_DIR / "model_metrics.json"


def build_models() -> dict[str, object]:
    """Define the four classification algorithms to benchmark."""
    return {
        "Multinomial Naive Bayes": MultinomialNB(alpha=0.5),
        "Logistic Regression": LogisticRegression(
            max_iter=1000, C=5.0, class_weight="balanced", random_state=42
        ),
        "LinearSVC (Calibrated)": CalibratedClassifierCV(
            LinearSVC(C=1.0, class_weight="balanced", random_state=42), cv=2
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

    cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)
    models = build_models()
    results = []
    oof_predictions = {}

    print("=== MODEL COMPARISON (3-Fold Stratified Cross-Validation) ===\n")
    for name, clf in models.items():
        pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=3000, sublinear_tf=True)),
            ("clf", clf),
        ])

        y_pred = cross_val_predict(pipeline, X, y, cv=cv)
        oof_predictions[name] = y_pred

        results.append({
            "Model": name,
            "Accuracy": round(float(accuracy_score(y, y_pred)), 4),
            "Weighted Precision": round(float(precision_score(y, y_pred, average="weighted", zero_division=0)), 4),
            "Weighted Recall": round(float(recall_score(y, y_pred, average="weighted", zero_division=0)), 4),
            "Weighted F1": round(float(f1_score(y, y_pred, average="weighted", zero_division=0)), 4),
            "Macro F1": round(float(f1_score(y, y_pred, average="macro", zero_division=0)), 4),
        })

    results_df = pd.DataFrame(results).sort_values(by="Weighted F1", ascending=False)
    print(results_df.to_string(index=False))

    # Plot comparison bar chart
    melted = results_df.melt(
        id_vars="Model",
        value_vars=["Accuracy", "Weighted Precision", "Weighted Recall", "Weighted F1"],
        var_name="Metric",
        value_name="Score",
    )
    plt.figure(figsize=(10, 5))
    sns.barplot(data=melted, x="Model", y="Score", hue="Metric", palette="Set2")
    plt.ylim(0, 1.05)
    plt.title("Model Performance Comparison (3-Fold Stratified CV)")
    plt.tight_layout()
    plt.savefig(ARTIFACTS_DIR / "model_comparison.png", dpi=150)
    plt.close()

    # GridSearchCV Hyperparameter Tuning on Logistic Regression
    print("\n=== RUNNING GridSearchCV (Logistic Regression + TF-IDF) ===")
    tune_pipe = Pipeline([
        ("tfidf", TfidfVectorizer(max_features=3000, sublinear_tf=True)),
        ("clf", LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42)),
    ])
    param_grid = {
        "tfidf__ngram_range": [(1, 1), (1, 2)],
        "tfidf__min_df": [1, 2],
        "clf__C": [1.0, 5.0, 10.0],
    }
    grid = GridSearchCV(tune_pipe, param_grid, cv=cv, scoring="f1_weighted", n_jobs=-1)
    grid.fit(X, y)
    print(f"Best GridSearch Params: {grid.best_params_}")
    print(f"Best Tuned Weighted F1: {grid.best_score_:.4f}")

    final_pipeline = grid.best_estimator_
    joblib.dump(final_pipeline, MODEL_PATH)
    print(f"Saved tuned final pipeline to: {MODEL_PATH}")

    # Learning Curve (Train vs. CV accuracy across dataset sizes)
    train_sizes, train_scores, val_scores = learning_curve(
        final_pipeline,
        X,
        y,
        cv=cv,
        train_sizes=np.linspace(0.4, 1.0, 5),
        scoring="accuracy",
        n_jobs=-1,
    )
    lc_data = [
        {
            "train_samples": int(sz),
            "train_accuracy": round(float(tr.mean()) * 100, 1),
            "cv_accuracy": round(float(va.mean()) * 100, 1),
        }
        for sz, tr, va in zip(train_sizes, train_scores, val_scores)
    ]

    # Fit LSA (TruncatedSVD) on the tuned TF-IDF matrix
    tfidf_matrix = final_pipeline.named_steps["tfidf"].transform(X)
    lsa = TruncatedSVD(n_components=100, random_state=42)
    lsa.fit(tfidf_matrix)
    joblib.dump(lsa, LSA_PATH)
    explained = round(float(lsa.explained_variance_ratio_.sum()) * 100, 1)
    print(f"Saved LSA (TruncatedSVD, 100 topics, {explained}% variance) to: {LSA_PATH}")

    # Confusion Matrix for best model
    best_model_name = results_df.iloc[0]["Model"]
    best_y_pred = oof_predictions[best_model_name]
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

    # Extract top 8 learned TF-IDF keywords per role from tuned Logistic Regression
    vec = final_pipeline.named_steps["tfidf"]
    clf = final_pipeline.named_steps["clf"]
    feature_names = np.array(vec.get_feature_names_out())
    role_keywords = {}
    for idx, role in enumerate(clf.classes_):
        weights = clf.coef_[idx]
        top_idx = weights.argsort()[::-1][:8]
        role_keywords[str(role)] = [
            {"term": str(feature_names[i]), "weight": round(float(weights[i]), 3)}
            for i in top_idx
        ]

    # Export structured metrics JSON for the ML Model Lab UI
    metrics_payload = {
        "dataset": {
            "unique_resumes": int(len(df)),
            "categories_count": int(y.nunique()),
            "vocab_size": int(len(feature_names)),
            "lsa_topics": 100,
            "lsa_variance_pct": explained,
        },
        "model_comparison": results_df.to_dict(orient="records"),
        "grid_search": {
            "best_params": {k: str(v) for k, v in grid.best_params_.items()},
            "best_weighted_f1": round(float(grid.best_score_), 4),
        },
        "learning_curve": lc_data,
        "role_keywords": role_keywords,
    }
    with open(METRICS_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)
    print(f"Saved ML Model Lab metrics JSON to: {METRICS_JSON_PATH}")


if __name__ == "__main__":
    evaluate_models()
