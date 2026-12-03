"""FastAPI backend for MEDORA Patient-Symptom Urgency Triage."""

from __future__ import annotations

from pathlib import Path
from typing import Literal

import joblib
import pandas as pd
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from train import prepare_frame, train_and_save

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "triage_model.joblib"

if not MODEL_PATH.is_file():
    train_and_save()

MODEL = joblib.load(MODEL_PATH)

RECOMMENDATIONS = {
    "EMERGENCY": "Seek immediate emergency medical care or call 108 / 112 right away. Do not drive yourself.",
    "URGENT": "Schedule a same-day clinician evaluation (urgent care or tele-consult) for prompt review.",
    "ROUTINE": "Book a standard doctor appointment in the next few days to review your symptoms and history.",
    "SELF-CARE": "Monitor at home with rest and fluids. Seek medical care if symptoms worsen or new red flags appear.",
}

DISCLAIMER = "AI triage assistant only — a human doctor makes the final clinical decision."


class TriageRequest(BaseModel):
    message: str = Field(..., min_length=2, description="Free-text symptom description")
    condition: Literal["heart disease", "diabetes", "asthma", "none"] = "none"
    age: int = Field(default=35, ge=1, le=120)


app = FastAPI(title="MEDORA Urgency Triage API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, object]:
    return {"status": "ok", "service": "medora-fastapi-triage", "model_loaded": MODEL is not None}


@app.post("/api/ml-triage")
def predict_triage(req: TriageRequest) -> dict[str, object]:
    frame = prepare_frame(
        pd.DataFrame([{"message": req.message, "condition": req.condition, "age": req.age}])
    )[["message", "cond_message", "condition", "age_bucket"]]

    pred = str(MODEL.predict(frame)[0])
    probs_raw = MODEL.predict_proba(frame)[0]
    classes = [str(c) for c in MODEL.classes_]
    probs = {cls: round(float(p) * 100, 1) for cls, p in zip(classes, probs_raw)}
    confidence = probs.get(pred, 0.0)

    return {
        "label": pred,
        "confidence": confidence,
        "probabilities": probs,
        "condition": req.condition,
        "age": req.age,
        "recommendation": RECOMMENDATIONS.get(pred, RECOMMENDATIONS["ROUTINE"]),
        "disclaimer": DISCLAIMER,
    }


app.mount("/", StaticFiles(directory=str(BASE_DIR), html=True), name="static")


if __name__ == "__main__":
    import os
    port = int(os.environ.get("PORT", "8001"))
    uvicorn.run(app, host="127.0.0.1", port=port)
