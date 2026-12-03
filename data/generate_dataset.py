"""Generate a 1,200-row synthetic patient message dataset for triage classification."""

from __future__ import annotations

import csv
import json
import random
from pathlib import Path

RNG = random.Random(42)

CONDITIONS = {
    "heart disease": {
        "age_range": (42, 86),
        "medications": [
            "Aspirin 75mg, Atorvastatin 20mg",
            "Clopidogrel 75mg, Metoprolol 25mg",
            "Aspirin 81mg, Carvedilol 12.5mg, Lisinopril 10mg",
            "Atorvastatin 40mg, Nitroglycerin PRN",
        ],
    },
    "diabetes": {
        "age_range": (24, 82),
        "medications": [
            "Metformin 500mg",
            "Metformin 1000mg, Glimepiride 2mg",
            "Insulin Glargine 14 units, Metformin 500mg",
            "Sitagliptin 100mg, Metformin 500mg",
        ],
    },
    "asthma": {
        "age_range": (6, 68),
        "medications": [
            "Albuterol inhaler PRN",
            "Budesonide-Formoterol inhaler, Albuterol PRN",
            "Montelukast 10mg, Salbutamol inhaler",
            "Fluticasone inhaler 110mcg",
        ],
    },
    "hypertension": {
        "age_range": (34, 84),
        "medications": [
            "Amlodipine 5mg",
            "Losartan 50mg, Hydrochlorothiazide 12.5mg",
            "Telmisartan 40mg",
            "Amlodipine 10mg, Atenolol 50mg",
        ],
    },
    "none": {
        "age_range": (18, 65),
        "medications": ["None", "Vitamin D3 1000 IU", "Multivitamin daily"],
    },
}

EMERGENCY_TEMPLATES = {
    "heart disease": [
        "I am having crushing chest pain radiating to my left arm and jaw for the past {mins} minutes, feeling sweaty and dizzy.",
        "Sudden severe tightness in the center of my chest while resting, short of breath even after taking nitroglycerin.",
        "My chest feels like a heavy weight is on it, heart is racing at {hr} bpm, and I feel like I might pass out.",
        "Woke up with sharp chest pressure, cold sweats, and nausea that isn't going away.",
    ],
    "asthma": [
        "I can barely speak a full sentence because of severe shortness of breath and my rescue inhaler is not helping.",
        "My lips feel slightly bluish, breathing is very fast and wheezy, and I used my inhaler 4 times in the last hour.",
        "Severe asthma attack right now — chest is super tight, struggling to pull air in, peak flow dropped way down.",
        "Woke up gasping for air with loud wheezing and rapid breathing; albuterol gave zero relief.",
    ],
    "diabetes": [
        "My blood sugar just read {low_bg} mg/dL, I am shaking badly, confused, and almost fainted.",
        "Blood glucose is over {high_bg} mg/dL, I have been vomiting all morning, breathing fast, and feel extremely drowsy.",
        "I feel very disoriented and sweaty after my insulin dose and my glucometer says {low_bg} mg/dL.",
        "Severe abdominal pain, fruity breath, constant vomiting, and sugar reading HI on my meter.",
    ],
    "hypertension": [
        "My blood pressure is {sys}/{dia} and I suddenly have the worst headache of my life with blurred vision.",
        "Sudden numbness on the right side of my face and slurred speech started {mins} minutes ago.",
        "Severe pounding headache, chest pressure, and BP reading {sys}/{dia} on two separate checks.",
        "Sudden weakness in my left arm, trouble speaking clearly, and dizziness.",
    ],
    "none": [
        "Sudden severe chest pain and trouble catching my breath for the last {mins} minutes.",
        "My friend/family member collapsed briefly, is now very confused, and has slurred speech.",
        "Uncontrolled heavy bleeding from a deep cut that won't stop after 15 minutes of firm pressure.",
        "Sudden throat swelling and difficulty breathing after eating, hives spreading fast.",
    ],
}

URGENT_TEMPLATES = {
    "heart disease": [
        "I have had mild chest discomfort when climbing stairs over the last {days} days and feel more fatigued than usual.",
        "My ankles have swollen noticeably over {days} days and I feel short of breath lying flat at night.",
        "My heart has been fluttering intermittently for {days} days, no chest pain or fainting.",
        "Dizziness when standing up since yesterday after my blood pressure medication was adjusted.",
    ],
    "asthma": [
        "My wheezing and dry cough have worsened over the past {days} days and I am using my rescue inhaler 3 times a day.",
        "Waking up at night coughing and tight-chested for {days} nights; inhaler helps temporarily.",
        "Persistent chest tightness and shortness of breath during light walking since {days} days ago.",
        "Fever of {temp}°F with yellow sputum and increased asthma wheezing over {days} days.",
    ],
    "diabetes": [
        "My fasting blood sugar has been running {mod_high_bg} mg/dL for {days} days despite taking my regular meds.",
        "I noticed a red, warm, swollen sore on my foot that has been draining slightly for {days} days.",
        "Frequent urination, extreme thirst, and blurry vision for the past {days} days.",
        "Repeated mild low sugars around 65 mg/dL before lunch over the last {days} days.",
    ],
    "hypertension": [
        "My home BP readings have stayed around {mod_sys}/{mod_dia} for {days} days with a mild morning headache.",
        "Feeling lightheaded and nauseous since yesterday; BP is {mod_sys}/{mod_dia}.",
        "Swelling in both lower legs and mild shortness of breath on exertion for {days} days.",
        "Occasional nosebleeds and elevated BP of {mod_sys}/{mod_dia} over the past {days} days.",
    ],
    "none": [
        "High fever of {temp}°F with body aches, chills, and severe sore throat for {days} days.",
        "Persistent vomiting and watery diarrhea since yesterday, struggling to keep fluids down.",
        "Painful burning urination with lower back ache and fever of {temp}°F for {days} days.",
        "Deep earache and muffled hearing with fever of {temp}°F for {days} days.",
    ],
}

ROUTINE_TEMPLATES = {
    "heart disease": [
        "Need a 90-day refill for my {med_short} before it runs out next week; feeling completely fine.",
        "Looking to schedule my routine 6-month cardiology follow-up and lipid panel review.",
        "Can I take an over-the-counter vitamin D supplement alongside my cholesterol medication?",
        "Requesting a copy of my last ECG and lab results for my annual health records.",
    ],
    "asthma": [
        "My maintenance inhaler is almost empty, can I get a routine prescription renewal?",
        "Mild seasonal sneezing and itchy eyes for 2 days, no wheezing or breathing trouble.",
        "Would like to update my asthma action plan before travel next month.",
        "Checking if I should get my annual flu shot this week while on my daily inhaler.",
    ],
    "diabetes": [
        "Need a prescription refill for {med_short}; my morning sugars have been steady around 110 mg/dL.",
        "Time to book my quarterly HbA1c blood test and routine foot check.",
        "Asking for dietitian guidance on low-glycemic breakfast options.",
        "My glucometer test strips are running low; please send a refill to my pharmacy.",
    ],
    "hypertension": [
        "Requesting a routine refill for {med_short}; home BP has been steady around 124/78.",
        "Want to book a routine annual checkup and kidney function lab test.",
        "Mild dry cough since starting my new pill — not urgent, just wanted to ask at my next visit.",
        "Need a fitness clearance letter for a community 5K walk next month.",
    ],
    "none": [
        "Mild runny nose and scratchy throat since yesterday, no fever, just wondering about home remedies.",
        "Looking to schedule an annual physical exam and routine blood work next week.",
        "Mild lower back stiffness after sitting at my desk all week; no numbness or leg pain.",
        "Need a routine prescription renewal for my allergy tablets and vitamin D.",
    ],
}


def fill_template(text: str, meds: str) -> str:
    med_short = meds.split(",")[0].strip() if meds != "None" else "my daily supplement"
    return text.format(
        mins=RNG.choice([10, 15, 20, 30, 45]),
        hr=RNG.randint(115, 148),
        low_bg=RNG.randint(38, 54),
        high_bg=RNG.randint(360, 520),
        mod_high_bg=RNG.randint(230, 310),
        sys=RNG.randint(188, 224),
        dia=RNG.randint(112, 134),
        mod_sys=RNG.randint(152, 174),
        mod_dia=RNG.randint(94, 106),
        days=RNG.choice([2, 3, 4, 5]),
        temp=round(RNG.uniform(100.6, 103.4), 1),
        med_short=med_short,
    )


def build_dataset(out_dir: Path) -> list[dict[str, object]]:
    plan = [("emergency", 300), ("urgent", 450), ("routine", 450)]
    condition_names = list(CONDITIONS.keys())
    rows: list[dict[str, object]] = []

    idx = 1
    for label, count in plan:
        templates_by_cond = (
            EMERGENCY_TEMPLATES if label == "emergency"
            else URGENT_TEMPLATES if label == "urgent"
            else ROUTINE_TEMPLATES
        )
        for _ in range(count):
            cond = RNG.choice(condition_names)
            meta = CONDITIONS[cond]
            age = RNG.randint(*meta["age_range"])
            meds = RNG.choice(meta["medications"])
            tmpl = RNG.choice(templates_by_cond[cond])
            msg = fill_template(tmpl, meds)
            rows.append({
                "id": f"MSG-{idx:04d}",
                "patient_id": f"PT-{2000 + idx}",
                "age": age,
                "condition": cond,
                "medications": meds,
                "message": msg,
                "label": label,
            })
            idx += 1

    RNG.shuffle(rows)
    out_dir.mkdir(parents=True, exist_ok=True)

    csv_path = out_dir / "synthetic_patient_messages.csv"
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=["id", "patient_id", "age", "condition", "medications", "message", "label"],
        )
        writer.writeheader()
        writer.writerows(rows)

    jsonl_path = out_dir / "synthetic_patient_messages.jsonl"
    with jsonl_path.open("w", encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")

    return rows


if __name__ == "__main__":
    base = Path(__file__).resolve().parent
    data = build_dataset(base)
    print(f"Generated {len(data)} synthetic patient messages in {base}")
