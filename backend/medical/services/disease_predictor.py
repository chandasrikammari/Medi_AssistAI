DISEASE_RULES = [
    {
        'disease': 'Influenza (Flu)',
        'symptoms': {'fever', 'cough', 'fatigue', 'muscle ache', 'headache'},
        'min_match': 3,
    },
    {
        'disease': 'Common Cold',
        'symptoms': {'cough', 'headache', 'fatigue', 'sore throat'},
        'min_match': 2,
    },
    {
        'disease': 'Gastroenteritis',
        'symptoms': {'nausea', 'vomiting', 'diarrhea', 'abdominal pain', 'fever'},
        'min_match': 3,
    },
    {
        'disease': 'Migraine',
        'symptoms': {'headache', 'nausea', 'dizziness', 'insomnia'},
        'min_match': 2,
    },
    {
        'disease': 'Hypertension',
        'symptoms': {'headache', 'dizziness', 'chest pain', 'palpitations'},
        'min_match': 2,
    },
    {
        'disease': 'Asthma Exacerbation',
        'symptoms': {'cough', 'shortness of breath', 'wheezing', 'chest pain'},
        'min_match': 3,
    },
    {
        'disease': 'Anxiety Disorder',
        'symptoms': {'palpitations', 'insomnia', 'fatigue', 'chest tightness'},
        'min_match': 2,
    },
    {
        'disease': 'Urinary Tract Infection',
        'symptoms': {'abdominal pain', 'fever', 'fatigue'},
        'min_match': 2,
    },
]


def predict_diseases(symptoms_text: str, nlp_analysis: dict | None = None) -> list:
    text = symptoms_text.lower()
    matched = set()
    if nlp_analysis:
        matched.update(nlp_analysis.get('matched_symptoms', []))

    for word in text.replace(',', ' ').split():
        matched.add(word.strip())

    predictions = []
    for rule in DISEASE_RULES:
        overlap = rule['symptoms'] & matched
        text_hits = sum(1 for s in rule['symptoms'] if s in text)
        score = max(len(overlap), text_hits)
        if score >= rule['min_match']:
            confidence = min(0.95, 0.4 + score * 0.12)
            predictions.append({
                'disease': rule['disease'],
                'confidence': round(confidence, 2),
                'matching_symptoms': list(rule['symptoms'] & (matched | set(text.split()))),
            })

    if not predictions:
        predictions.append({
            'disease': 'Undetermined - Clinical Evaluation Needed',
            'confidence': 0.35,
            'matching_symptoms': list(matched)[:5],
        })

    predictions.sort(key=lambda x: x['confidence'], reverse=True)
    return predictions[:5]
