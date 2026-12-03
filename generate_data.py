"""Generate ~1,200 synthetic patient symptom messages for urgency triage.

Columns: message, condition, age, label
- condition: heart disease | diabetes | asthma | none
- label: EMERGENCY | URGENT | ROUTINE | SELF-CARE

Crucially, the SAME symptom phrasing maps to DIFFERENT urgency labels depending
on the patient's pre-existing condition and age.
"""

from __future__ import annotations

import csv
import random
from pathlib import Path

RNG = random.Random(42)

# Shared symptom scenarios where the SAME symptom maps to DIFFERENT labels by condition
SHARED_SCENARIOS: list[tuple[list[str], dict[str, str]]] = [
    (
        [
            "I am having shortness of breath when walking around",
            "Feeling short of breath and winded easily today",
            "Having trouble catching my breath since this morning",
            "I feel breathless even with light activity",
        ],
        {"heart disease": "EMERGENCY", "asthma": "URGENT", "diabetes": "URGENT", "none": "ROUTINE"},
    ),
    (
        [
            "My chest feels tight and uncomfortable",
            "I have a heavy, tight feeling in my chest",
            "Noticing chest tightness since earlier today",
            "Chest feels constricted when I take a deep breath",
        ],
        {"heart disease": "EMERGENCY", "asthma": "URGENT", "diabetes": "URGENT", "none": "ROUTINE"},
    ),
    (
        [
            "Feeling dizzy and lightheaded since this morning",
            "I feel very lightheaded and unsteady on my feet",
            "Sudden dizziness and feeling faint for the past hour",
            "Room feels like it is spinning and I feel weak",
        ],
        {"heart disease": "EMERGENCY", "diabetes": "URGENT", "asthma": "ROUTINE", "none": "SELF-CARE"},
    ),
    (
        [
            "I have a mild dry cough for two days",
            "Persistent dry cough since yesterday",
            "Been coughing off and on for a couple of days",
            "Noticeable cough especially at night",
        ],
        {"asthma": "URGENT", "heart disease": "URGENT", "diabetes": "ROUTINE", "none": "SELF-CARE"},
    ),
    (
        [
            "Swelling in my ankles and feet over the last two days",
            "Both my ankles look puffy and swollen",
            "Noticing fluid retention and swelling in my lower legs",
        ],
        {"heart disease": "URGENT", "diabetes": "URGENT", "asthma": "ROUTINE", "none": "ROUTINE"},
    ),
    (
        [
            "Feeling unusually tired, shaky, and sweaty",
            "Sudden cold sweat and shakiness",
            "Feeling clammy, weak, and nauseous",
        ],
        {"heart disease": "EMERGENCY", "diabetes": "EMERGENCY", "asthma": "URGENT", "none": "ROUTINE"},
    ),
    (
        [
            "I feel very thirsty and fatigued today",
            "Exhausted and needing to drink water constantly",
            "Low energy and frequent urination since yesterday",
        ],
        {"diabetes": "URGENT", "heart disease": "ROUTINE", "asthma": "SELF-CARE", "none": "SELF-CARE"},
    ),
    (
        [
            "Mild headache and runny nose since yesterday",
            "Slight sinus pressure and scratchy throat",
            "Minor headache after a long day at work",
        ],
        {"heart disease": "ROUTINE", "diabetes": "ROUTINE", "asthma": "ROUTINE", "none": "SELF-CARE"},
    ),
    (
        [
            "Nausea and stomach upset after eating",
            "Mild indigestion and upper stomach discomfort",
            "Feeling queasy with mild abdominal cramps",
        ],
        {"heart disease": "URGENT", "diabetes": "URGENT", "asthma": "SELF-CARE", "none": "SELF-CARE"},
    ),
    (
        [
            "Mild wheezing when exercising outdoors",
            "Slight whistling sound when I breathe out fast",
            "Chest feels a bit winded after climbing stairs",
        ],
        {"asthma": "URGENT", "heart disease": "URGENT", "diabetes": "ROUTINE", "none": "ROUTINE"},
    ),
]

# Condition-specific scenarios for strong coverage across all 4 labels
CONDITION_SPECIFIC: dict[str, list[tuple[str, str]]] = {
    "heart disease": [
        ("Crushing chest pain radiating to my left arm and jaw", "EMERGENCY"),
        ("Severe chest pressure with cold sweats and nausea", "EMERGENCY"),
        ("Heart racing over 140 bpm and feeling like I will pass out", "EMERGENCY"),
        ("Woke up gasping for air when lying flat on my back", "EMERGENCY"),
        ("Mild palpitations for the past 3 days without chest pain", "URGENT"),
        ("Blood pressure spiked to 165/98 with mild headache", "URGENT"),
        ("Need a 90-day refill for my aspirin and statin", "ROUTINE"),
        ("Scheduling my routine 6-month cardiology follow-up", "ROUTINE"),
        ("Can I take vitamin D with my blood pressure pills?", "SELF-CARE"),
        ("Mild sore muscles after walking a little longer than usual", "SELF-CARE"),
    ],
    "diabetes": [
        ("Blood sugar is 42 mg/dL, shaking and confused", "EMERGENCY"),
        ("Blood glucose over 450 mg/dL with vomiting and fruity breath", "EMERGENCY"),
        ("Unable to stay awake after taking insulin, sugar is 48", "EMERGENCY"),
        ("Red swollen sore on my foot that has been draining for 3 days", "URGENT"),
        ("Fasting blood sugar stayed around 270 mg/dL for 4 days", "URGENT"),
        ("Blurry vision and frequent urination all week", "URGENT"),
        ("Time for my quarterly HbA1c blood test and foot exam", "ROUTINE"),
        ("Need a prescription refill for metformin 500mg", "ROUTINE"),
        ("Looking for low-glycemic breakfast ideas", "SELF-CARE"),
        ("Mild dry skin on my hands this winter", "SELF-CARE"),
    ],
    "asthma": [
        ("Severe asthma attack, cannot speak full sentences, inhaler not working", "EMERGENCY"),
        ("Lips look bluish and gasping for air after 4 puffs of albuterol", "EMERGENCY"),
        ("Peak flow dropped below 50% and struggling to breathe", "EMERGENCY"),
        ("Waking up at night wheezing and needing rescue inhaler 3 times a day", "URGENT"),
        ("Fever of 101.8 F with yellow sputum and worsening wheeze", "URGENT"),
        ("My daily controller inhaler is almost empty, need a refill", "ROUTINE"),
        ("Want to update my asthma action plan before travel", "ROUTINE"),
        ("Mild seasonal sneezing with no wheezing or chest tightness", "SELF-CARE"),
        ("Checking if saline nasal spray is okay for mild congestion", "SELF-CARE"),
    ],
    "none": [
        ("Sudden severe chest pain and sweating for 15 minutes", "EMERGENCY"),
        ("Sudden face drooping, arm weakness, and slurred speech", "EMERGENCY"),
        ("Heavy bleeding from a deep cut that will not stop", "EMERGENCY"),
        ("Throat swelling and trouble breathing after eating peanuts", "EMERGENCY"),
        ("High fever of 102.8 F with chills and severe sore throat for 3 days", "URGENT"),
        ("Persistent vomiting and unable to keep water down since yesterday", "URGENT"),
        ("Painful burning urination with lower back ache and fever", "URGENT"),
        ("Looking to schedule my annual physical exam and blood work", "ROUTINE"),
        ("Mild lower back stiffness after sitting at a desk all week", "ROUTINE"),
        ("Routine prescription renewal for seasonal allergy tablets", "ROUTINE"),
        ("Mild runny nose and scratchy throat, no fever", "SELF-CARE"),
        ("Small paper cut and mild soreness, wondering about bandaging", "SELF-CARE"),
        ("Slight tension headache after staring at a screen all day", "SELF-CARE"),
    ],
}

PREFIXES = ["", "Hi doctor, ", "Hello, ", "Since yesterday, ", "For the past few hours, ", "Help: "]
SUFFIXES = ["", " Please advise.", " What should I do?", " Should I come in?", ""]

AGE_RANGES = {
    "heart disease": (44, 86),
    "diabetes": (24, 82),
    "asthma": (7, 68),
    "none": (18, 72),
}


def vary_message(base: str) -> str:
    msg = base
    replacements = [
        ("shortness of breath", RNG.choice(["shortness of breath", "difficulty breathing", "trouble breathing"])),
        ("dizzy", RNG.choice(["dizzy", "lightheaded", "woozy"])),
        ("chest", RNG.choice(["chest", "upper chest"])),
        ("mild", RNG.choice(["mild", "slight", "minor"])),
        ("tired", RNG.choice(["tired", "fatigued", "exhausted"])),
    ]
    for src, dst in replacements:
        if src in msg and RNG.random() < 0.35:
            msg = msg.replace(src, dst, 1)
    prefix = RNG.choice(PREFIXES)
    suffix = RNG.choice(SUFFIXES)
    if prefix and msg[0].isupper():
        msg = msg[0].lower() + msg[1:]
    return f"{prefix}{msg}{suffix}".strip()


def generate_rows(target_count: int = 1200) -> list[dict[str, object]]:
    rows: list[dict[str, object]] = []
    conditions = ["heart disease", "diabetes", "asthma", "none"]

    # 1. Include all exact hand-crafted shared & condition-specific examples first
    for phrasings, cond_map in SHARED_SCENARIOS:
        for text in phrasings:
            for cond, label in cond_map.items():
                rows.append({
                    "message": text,
                    "condition": cond,
                    "age": RNG.randint(*AGE_RANGES[cond]),
                    "label": label,
                })

    for cond, pairs in CONDITION_SPECIFIC.items():
        for text, label in pairs:
            rows.append({
                "message": text,
                "condition": cond,
                "age": RNG.randint(*AGE_RANGES[cond]),
                "label": label,
            })

    # 2. Expand with phrasing variations to reach ~1,200 rows
    while len(rows) < target_count:
        if RNG.random() < 0.55:
            phrasings, cond_map = RNG.choice(SHARED_SCENARIOS)
            cond = RNG.choice(conditions)
            base_msg = RNG.choice(phrasings)
            label = cond_map[cond]
        else:
            cond = RNG.choice(conditions)
            base_msg, label = RNG.choice(CONDITION_SPECIFIC[cond])

        rows.append({
            "message": vary_message(base_msg),
            "condition": cond,
            "age": RNG.randint(*AGE_RANGES[cond]),
            "label": label,
        })

    RNG.shuffle(rows)
    return rows[:target_count]


def main() -> None:
    out_path = Path(__file__).resolve().parent / "triage_data.csv"
    rows = generate_rows(1200)
    with out_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["message", "condition", "age", "label"])
        writer.writeheader()
        writer.writerows(rows)
    print(f"Saved {len(rows)} rows to {out_path}")


if __name__ == "__main__":
    main()
