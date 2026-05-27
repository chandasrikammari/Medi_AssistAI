# MediAssistAI

An intelligent medical assistance platform with AI-powered symptom analysis, OCR report extraction, medical chatbot, appointment prioritization, and role-based dashboards.

## Features

- **User Authentication & JWT Authorization** — Secure login with role-based access (Patient, Doctor, Admin)
- **Medical Report Upload** — Upload PDF/images for processing
- **OCR Text Extraction** — Extract text from medical documents (Tesseract)
- **Symptom Input System** — Describe symptoms with severity and duration
- **NLP-Based Symptom Analysis** — Category detection, urgency scoring, recommendations
- **Disease Prediction System** — Rule-based disease matching with confidence scores
- **AI Medical Report Summarization** — OpenAI-powered or rule-based summaries
- **AI Medical Chatbot** — Conversational health assistant
- **Appointment Prioritization** — Automatic priority scoring (critical/high/medium/normal)
- **Patient Medical History Tracking** — Diagnoses, treatments, medications
- **Doctor Dashboard** — Priority-sorted appointments and patient overview
- **Admin Dashboard** — System-wide statistics and user management
- **Health Analytics Dashboard** — Charts for symptoms, priorities, and predictions
- **PDF Report Generation** — Export patient medical history as PDF
- **Responsive UI** — Modern React interface with Tailwind CSS

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts |
| Backend  | Django 5, Django REST Framework     |
| Auth     | JWT (SimpleJWT)                     |
| Database | SQLite (default)                    |

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

## Demo Accounts

| Role    | Username  | Password    |
|---------|-----------|-------------|
| Patient | patient1  | patient123  |
| Doctor  | doctor1   | doctor123   |
| Admin   | admin     | admin123    |

## Optional: OpenAI Integration

Add your API key to `backend/.env`:

```
OPENAI_API_KEY=sk-your-key-here
```

This enables enhanced AI summarization and chatbot responses.

## Optional: Tesseract OCR

Install [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) for real OCR on uploaded images. Without it, the system uses demo extracted text.

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/api/auth/register/`       | Register user            |
| POST   | `/api/auth/login/`          | Login (returns JWT)      |
| GET    | `/api/reports/`             | List medical reports     |
| POST   | `/api/reports/`             | Upload report (OCR+AI)   |
| POST   | `/api/symptoms/analyze/`    | Analyze symptoms         |
| POST   | `/api/chat/`                | Chat with AI assistant   |
| GET    | `/api/appointments/`        | List appointments        |
| GET    | `/api/analytics/`           | Health analytics data    |
| GET    | `/api/pdf-report/`          | Download PDF report      |

## Project Structure

```
MediAssistAI/
├── backend/
│   ├── accounts/          # User auth & profiles
│   ├── medical/           # Reports, symptoms, appointments, AI services
│   └── mediassistai/      # Django settings
├── frontend/
│   └── src/
│       ├── pages/         # Dashboards & feature pages
│       ├── components/    # Layout, sidebar, stat cards
│       └── api/           # Axios API client
└── README.md
```

## Disclaimer

MediAssistAI is for **educational and demonstration purposes only**. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult qualified healthcare providers for medical decisions.
