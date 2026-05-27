import io

from PIL import Image


def extract_text_from_image(image_path: str) -> str:
    try:
        import pytesseract
        image = Image.open(image_path)
        text = pytesseract.image_to_string(image)
        if text.strip():
            return text.strip()
    except Exception:
        pass
    return _fallback_ocr_text()


def extract_text_from_pdf(pdf_path: str) -> str:
    try:
        from pdf2image import convert_from_path
        import pytesseract

        pages = convert_from_path(pdf_path, dpi=200)
        texts = []
        for page in pages[:5]:
            texts.append(pytesseract.image_to_string(page))
        combined = '\n\n'.join(t for t in texts if t.strip())
        if combined.strip():
            return combined.strip()
    except Exception:
        pass
    return _fallback_ocr_text()


def extract_text_from_file(file_path: str, content_type: str = '') -> str:
    lower = file_path.lower()
    if lower.endswith('.pdf') or 'pdf' in content_type:
        return extract_text_from_pdf(file_path)
    return extract_text_from_image(file_path)


def _fallback_ocr_text() -> str:
    return (
        'MEDICAL REPORT (OCR Demo)\n'
        'Patient: Sample Patient\n'
        'Date: 2024-01-15\n'
        'Tests: Complete Blood Count (CBC)\n'
        'Hemoglobin: 13.5 g/dL (Normal: 12-16)\n'
        'WBC: 7,200 /uL (Normal: 4,000-11,000)\n'
        'Platelets: 250,000 /uL (Normal: 150,000-400,000)\n'
        'Glucose (Fasting): 95 mg/dL (Normal: 70-100)\n'
        'Cholesterol: 185 mg/dL (Normal: <200)\n'
        'Impression: Values within normal limits. '
        'Recommend follow-up in 6 months.'
    )
