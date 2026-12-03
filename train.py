"""Train the patient-symptom urgency triage classifier on triage_data.csv."""

from __future__ import annotations

from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


def age_to_bucket(age: int | float) -> str:
    val = int(age)
    if val < 18:
        return "child"
    if val >= 60:
        return "senior"
    return "adult"


def prepare_frame(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    out["condition"] = out["condition"].fillna("none").astype(str).str.strip().str.lower()
    out["message"] = out["message"].fillna("").astype(str).str.strip()
    out["age_bucket"] = out["age"].fillna(35).apply(age_to_bucket)
    # Interaction text lets TF-IDF learn condition + symptom combinations directly
    out["cond_message"] = (
        "cond_" + out["condition"].str.replace(" ", "_", regex=False)
        + " age_" + out["age_bucket"]
        + " " + out["message"]
    )
    return out


def train_and_save() -> None:
    base_dir = Path(__file__).resolve().parent
    csv_path = base_dir / "triage_data.csv"
    model_path = base_dir / "triage_model.joblib"

    df = prepare_frame(pd.read_csv(csv_path))
    X = df[["message", "cond_message", "condition", "age_bucket"]]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("msg_tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True), "message"),
            ("ctx_tfidf", TfidfVectorizer(ngram_range=(1, 3), min_df=2, sublinear_tf=True), "cond_message"),
            ("cond_ohe", OneHotEncoder(handle_unknown="ignore"), ["condition", "age_bucket"]),
        ]
    )

    pipeline = Pipeline(
        steps=[
            ("features", preprocessor),
            ("clf", LogisticRegression(C=4.0, max_iter=1000, class_weight="balanced")),
        ]
    )

    pipeline.fit(X_train, y_train)
    preds = pipeline.predict(X_test)
    acc = accuracy_score(y_test, preds)
    print(f"Validation Accuracy: {acc:.4f}")
    print(classification_report(y_test, preds))

    # Cross-condition sanity check on identical symptom text
    probes = pd.DataFrame(
        [
            {"message": "I am having shortness of breath when walking around", "condition": "heart disease", "age": 65},
            {"message": "I am having shortness of breath when walking around", "condition": "asthma", "age": 28},
            {"message": "I am having shortness of breath when walking around", "condition": "none", "age": 30},
            {"message": "Feeling dizzy and lightheaded since this morning", "condition": "diabetes", "age": 52},
            {"message": "Feeling dizzy and lightheaded since this morning", "condition": "none", "age": 27},
        ]
    )
    probes_prep = prepare_frame(probes)[["message", "cond_message", "condition", "age_bucket"]]
    probe_preds = pipeline.predict(probes_prep)
    print("Cross-condition sanity checks:")
    for row, pred in zip(probes.to_dict("records"), probe_preds):
        print(f"  [{row['condition']:13s} | age={row['age']}] '{row['message']}' -> {pred}")

    joblib.dump(pipeline, model_path)
    print(f"Saved trained model to {model_path}")


if __name__ == "__main__":
    train_and_save()
