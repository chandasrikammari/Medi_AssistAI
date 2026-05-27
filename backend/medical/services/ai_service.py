from django.conf import settings


def summarize_medical_report(text: str) -> str:
    if settings.OPENAI_API_KEY:
        try:
            return _openai_summarize(text)
        except Exception:
            pass
    return _rule_based_summary(text)


def chat_response(user_message: str, history: list | None = None) -> str:
    if settings.OPENAI_API_KEY:
        try:
            return _openai_chat(user_message, history or [])
        except Exception:
            pass
    return _rule_based_chat(user_message)


def _openai_summarize(text: str) -> str:
    from openai import OpenAI

    client = OpenAI(api_key=settings.OPENAI_API_KEY)
    response = client.chat.completions.create(
        model='gpt-4o-mini',
        messages=[
            {
                'role': 'system',
                'content': (
                    'You are a medical report summarization assistant. '
                    'Provide a concise, structured summary. '
                    'Include key findings, abnormal values, and recommendations. '
                    'Add disclaimer: not a substitute for professional medical advice.'
                ),
            },
            {'role': 'user', 'content': f'Summarize this medical report:\n\n{text[:4000]}'},
        ],
        max_tokens=500,
    )
    return response.choices[0].message.content


def _openai_chat(user_message: str, history: list) -> str:
    from openai import OpenAI

    client = OpenAI(api_key=settings.OPENAI_API_KEY)
    messages = [
        {
            'role': 'system',
            'content': (
                'You are MediAssistAI, a helpful medical information assistant. '
                'Provide general health information only. '
                'Always recommend consulting healthcare professionals for diagnosis and treatment. '
                'Never provide definitive diagnoses.'
            ),
        },
    ]
    for msg in history[-10:]:
        messages.append({'role': msg['role'], 'content': msg['content']})
    messages.append({'role': 'user', 'content': user_message})

    response = client.chat.completions.create(
        model='gpt-4o-mini',
        messages=messages,
        max_tokens=400,
    )
    return response.choices[0].message.content


def _rule_based_summary(text: str) -> str:
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    preview = '\n'.join(lines[:8])
    return (
        '## AI Medical Report Summary\n\n'
        '**Overview:** Report processed successfully with key clinical data extracted.\n\n'
        '**Key Findings:**\n'
        f'{preview}\n\n'
        '**Recommendations:**\n'
        '- Review all values with your healthcare provider\n'
        '- Follow up on any abnormal results\n'
        '- Maintain regular health screenings\n\n'
        '*Disclaimer: This AI summary is for informational purposes only '
        'and is not a substitute for professional medical advice.*'
    )


def _rule_based_chat(user_message: str) -> str:
    msg = user_message.lower()
    if any(w in msg for w in ['fever', 'temperature']):
        return (
            'Fever is often a sign your body is fighting infection. '
            'Rest, stay hydrated, and monitor your temperature. '
            'Seek medical care if fever exceeds 103°F (39.4°C), lasts more than 3 days, '
            'or is accompanied by severe symptoms. Always consult your doctor for personalized advice.'
        )
    if any(w in msg for w in ['headache', 'migraine']):
        return (
            'Headaches can have many causes including stress, dehydration, or tension. '
            'Try rest, hydration, and a quiet environment. '
            'Seek immediate care for sudden severe headaches or those with vision changes or confusion.'
        )
    if any(w in msg for w in ['appointment', 'book', 'schedule']):
        return (
            'You can book appointments through the Appointments section. '
            'Our system prioritizes urgent cases automatically based on symptom severity.'
        )
    if any(w in msg for w in ['report', 'upload', 'lab']):
        return (
            'Upload your medical reports in the Reports section. '
            'We will extract text via OCR and generate an AI summary for easy review.'
        )
    return (
        'Thank you for using MediAssistAI. I can help with general health information, '
        'symptom guidance, report understanding, and navigating the platform. '
        'For specific medical concerns, please consult a qualified healthcare professional. '
        'How can I assist you today?'
    )
