import re
from collections import Counter

SYMPTOM_KEYWORDS = {
    'fever': ['fever', 'temperature', 'chills', 'sweating'],
    'respiratory': ['cough', 'shortness of breath', 'breathing', 'chest pain', 'wheezing'],
    'gastrointestinal': ['nausea', 'vomiting', 'diarrhea', 'abdominal pain', 'stomach'],
    'neurological': ['headache', 'dizziness', 'confusion', 'seizure', 'numbness'],
    'cardiovascular': ['palpitations', 'chest tightness', 'hypertension', 'heart'],
    'musculoskeletal': ['joint pain', 'back pain', 'muscle ache', 'stiffness'],
    'dermatological': ['rash', 'itching', 'swelling', 'redness'],
    'general': ['fatigue', 'weakness', 'weight loss', 'appetite loss', 'insomnia'],
}

SEVERITY_INDICATORS = {
    'severe': ['severe', 'intense', 'unbearable', 'emergency', 'critical'],
    'moderate': ['moderate', 'persistent', 'ongoing'],
    'mild': ['mild', 'slight', 'minor'],
}


def analyze_symptoms(symptoms_text: str, severity: str = 'moderate', duration_days: int = 1) -> dict:
    text = symptoms_text.lower()
    detected_categories = []
    matched_symptoms = []

    for category, keywords in SYMPTOM_KEYWORDS.items():
        hits = [kw for kw in keywords if kw in text]
        if hits:
            detected_categories.append(category)
            matched_symptoms.extend(hits)

    inferred_severity = severity
    for level, words in SEVERITY_INDICATORS.items():
        if any(w in text for w in words):
            inferred_severity = level
            break

    urgency_score = _compute_urgency(matched_symptoms, inferred_severity, duration_days)
    entities = _extract_entities(symptoms_text)

    return {
        'detected_categories': detected_categories,
        'matched_symptoms': list(set(matched_symptoms)),
        'inferred_severity': inferred_severity,
        'urgency_score': urgency_score,
        'entities': entities,
        'recommendation': _get_recommendation(urgency_score, detected_categories),
        'sentiment': 'concerned' if urgency_score > 0.6 else 'neutral',
    }


def _compute_urgency(symptoms: list, severity: str, duration_days: int) -> float:
    base = min(len(symptoms) * 0.12, 0.5)
    severity_map = {'mild': 0.1, 'moderate': 0.3, 'severe': 0.5}
    base += severity_map.get(severity, 0.2)
    if duration_days > 7:
        base += 0.15
    if duration_days > 14:
        base += 0.1
    critical = {'chest pain', 'shortness of breath', 'seizure', 'confusion'}
    if critical & set(symptoms):
        base += 0.35
    return min(round(base, 2), 1.0)


def _extract_entities(text: str) -> dict:
    durations = re.findall(r'(\d+)\s*(day|days|week|weeks|month)', text.lower())
    body_parts = []
    parts = ['head', 'chest', 'abdomen', 'back', 'throat', 'arm', 'leg']
    for part in parts:
        if part in text.lower():
            body_parts.append(part)
    return {'durations': durations[:3], 'body_parts': body_parts}


def _get_recommendation(urgency: float, categories: list) -> str:
    if urgency >= 0.8:
        return 'Seek immediate emergency care.'
    if urgency >= 0.6:
        return 'Schedule an urgent appointment within 24 hours.'
    if 'respiratory' in categories or 'cardiovascular' in categories:
        return 'Consult a physician promptly for cardiopulmonary evaluation.'
    if urgency >= 0.4:
        return 'Book a routine appointment within 3-5 days.'
    return 'Monitor symptoms and rest. Consult if symptoms worsen.'
