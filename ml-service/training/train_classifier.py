import json
from datetime import datetime, timezone
from pathlib import Path
import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, precision_recall_fscore_support
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC


def train_and_evaluate(
    texts: list[str],
    labels: list[str],
    output_dir: Path,
    model_name: str = "job_classifier",
    random_state: int = 42,
):
    if len(texts) < 6 or len(set(labels)) < 2:
        raise ValueError("Dataset must contain at least 6 samples and 2 distinct classes.")

    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.25, random_state=random_state, stratify=labels
    )

    candidates = {
        "LogisticRegression": LogisticRegression(max_iter=1000, random_state=random_state),
        "MultinomialNB": MultinomialNB(),
        "LinearSVC": LinearSVC(random_state=random_state),
    }

    best_name = None
    best_pipeline = None
    best_f1 = -1.0
    results = {}

    for name, clf in candidates.items():
        pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=10000)),
            ("clf", clf),
        ])
        pipeline.fit(X_train, y_train)
        preds = pipeline.predict(X_test)

        acc = float(accuracy_score(y_test, preds))
        prec, rec, f1, _ = precision_recall_fscore_support(
            y_test, preds, average="weighted", zero_division=0
        )
        cm = confusion_matrix(y_test, preds).tolist()

        results[name] = {
            "accuracy": round(acc, 4),
            "precision": round(float(prec), 4),
            "recall": round(float(rec), 4),
            "f1_score": round(float(f1), 4),
            "confusion_matrix": cm,
        }

        if f1 > best_f1:
            best_f1 = float(f1)
            best_name = name
            best_pipeline = pipeline

    output_dir.mkdir(parents=True, exist_ok=True)
    model_path = output_dir / f"{model_name}.joblib"
    meta_path = output_dir / f"{model_name}_meta.json"

    joblib.dump(best_pipeline, model_path)
    metadata = {
        "model_name": model_name,
        "best_algorithm": best_name,
        "model_version": "1.0.0",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "metrics": results[best_name],
        "all_candidates": results,
    }
    meta_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    print("Training script ready. Supply a labelled CSV dataset to train and save artifacts.")
