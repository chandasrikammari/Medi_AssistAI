def calculate_priority(symptoms_summary: str, reason: str, nlp_urgency: float = 0.0) -> tuple[float, str]:
    text = f'{symptoms_summary} {reason}'.lower()
    score = nlp_urgency

    urgent_keywords = [
        'chest pain', 'difficulty breathing', 'severe', 'emergency',
        'unconscious', 'bleeding', 'stroke', 'heart attack',
    ]
    high_keywords = ['fever', 'high pain', 'vomiting blood', 'confusion', 'seizure']
    medium_keywords = ['persistent', 'worsening', 'moderate pain', 'infection']

    for kw in urgent_keywords:
        if kw in text:
            score += 0.4
    for kw in high_keywords:
        if kw in text:
            score += 0.2
    for kw in medium_keywords:
        if kw in text:
            score += 0.1

    score = min(round(score, 2), 1.0)

    if score >= 0.8:
        level = 'critical'
    elif score >= 0.6:
        level = 'high'
    elif score >= 0.4:
        level = 'medium'
    else:
        level = 'normal'

    return score, level
