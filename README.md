# IntervueX — AI-Powered Mock Interview Platform

<div align="center">

![IntervueX](https://img.shields.io/badge/IntervueX-AI%20Interview%20Platform-8B5CF6?style=for-the-badge&logo=brain&logoColor=white)

**Ace your next interview with AI-powered practice, real-time feedback, and detailed analytics.**

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Django](https://img.shields.io/badge/Django-4.2-092E20?style=flat-square&logo=django)](https://djangoproject.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker)](https://docker.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

</div>

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [AI Evaluation Engine](#ai-evaluation-engine)
- [Scoring System](#scoring-system)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## Features

### Core Interview System
- **AI Question Generation** — Context-aware questions based on role, company type, difficulty, and resume
- **Hybrid AI Evaluation** — GPT-4 content analysis + NLP speech metrics + Computer Vision body language
- **STAR Format Detection** — Automated Situation-Task-Action-Result analysis using transformer models
- **Real-time Interview Room** — Live webcam feed, timer, word count, and structured answer input
- **Company Templates** — Pre-configured templates (FAANG, Service, Startup, HR, Technical) with custom scoring weights

### Analytics & Insights
- **Performance Dashboard** — Score trends, radar charts, category breakdowns
- **Weak Area Detection** — Identifies lowest-performing categories with targeted improvement advice
- **Speech Analysis** — WPM, filler words, vocabulary richness, clarity score, sentiment
- **Body Language Analysis** — Eye contact, posture, smile detection, nervous gesture tracking
- **Session Comparison** — Side-by-side comparison of interview sessions

### Platform Features
- **JWT Authentication** — Access + refresh tokens with auto-rotation
- **Google OAuth** — One-click Google sign-in
- **Stripe Payments** — Free tier (2/month) and Pro tier (unlimited)
- **Resume Parsing** — AI-powered skill extraction from uploaded PDFs
- **Improvement Plans** — Personalized study plans with focus areas, goals, and resources

---

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────────┐
│   React SPA  │────▶│  Django API  │────▶│  FastAPI AI Svc   │
│  (Vite + TS) │     │  (DRF + JWT) │     │  (GPT-4 + NLP)   │
└──────┬───────┘     └──────┬───────┘     └────────┬─────────┘
       │                    │                      │
       │              ┌─────┴─────┐          ┌─────┴─────┐
       │              │PostgreSQL │          │  OpenAI   │
       │              │  + Redis  │          │  + HF     │
       │              └─────┬─────┘          │  + CV     │
       │                    │                └───────────┘
       │              ┌─────┴─────┐
       │              │  Celery   │
       │              │  Workers  │
       └──────────────┴───────────┘
            Nginx Reverse Proxy
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 5, TypeScript, Tailwind CSS, ShadCN/UI, Recharts, Zustand, Framer Motion |
| **Backend** | Django 4.2, Django REST Framework, SimpleJWT, Celery, django-cors-headers |
| **AI Service** | FastAPI, OpenAI GPT-4, HuggingFace Transformers (BART), MediaPipe, OpenCV |
| **Database** | PostgreSQL 15, Redis 7 |
| **Payments** | Stripe (Checkout Sessions + Webhooks) |
| **Auth** | JWT (access + refresh), Google OAuth 2.0 |
| **Deployment** | Docker, Docker Compose, Nginx |

---

## Project Structure

```
IntervueX/
├── backend/                    # Django REST API
│   ├── config/                 # Django settings, URLs, WSGI/ASGI, Celery
│   ├── apps/
│   │   ├── users/              # Auth, profiles, resume upload
│   │   ├── interviews/         # Sessions, questions, answers, scoring
│   │   ├── templates_engine/   # Company templates & seed questions
│   │   ├── analytics/          # Dashboard, history, weak areas
│   │   └── payments/           # Stripe subscriptions & webhooks
│   ├── utils/                  # Seed data utilities
│   ├── requirements.txt
│   └── Dockerfile
│
├── ai_service/                 # FastAPI AI Microservice
│   ├── app/
│   │   ├── models/             # Pydantic schemas
│   │   ├── prompts/            # LLM prompt templates
│   │   ├── services/           # LLM, speech, vision, STAR analysis
│   │   ├── routers/            # API endpoints
│   │   └── utils/              # API key security
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── components/         # UI components (ShadCN) + layout
│   │   ├── pages/              # Route pages
│   │   ├── store/              # Zustand state management
│   │   ├── lib/                # API client, utilities
│   │   ├── types/              # TypeScript interfaces
│   │   └── styles/             # Global CSS + Tailwind
│   ├── Dockerfile
│   └── nginx.conf
│
├── nginx/                      # Reverse proxy config
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Getting Started

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local frontend dev)
- Python 3.11+ (for local backend dev)
- OpenAI API key
- Stripe API keys (for payments)
- Google OAuth credentials (for social login)

### Quick Start with Docker

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/intervuex.git
cd intervuex

# 2. Create environment file
cp .env.example .env
# Edit .env with your API keys

# 3. Build and start all services
docker-compose up --build -d

# 4. Run migrations
docker-compose exec backend python manage.py migrate

# 5. Create superuser
docker-compose exec backend python manage.py createsuperuser

# 6. Seed company templates
docker-compose exec backend python manage.py shell -c "exec(open('utils/seed_templates.py').read())"

# 7. Access the application
# Frontend:  http://localhost
# Backend:   http://localhost/api/v1/
# AI Service: http://localhost:8001/docs
# Admin:     http://localhost/admin/
```

### Local Development

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

**AI Service:**
```bash
cd ai_service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `SECRET_KEY` | Django secret key | Yes |
| `DEBUG` | Debug mode (True/False) | No |
| `DB_NAME` | PostgreSQL database name | Yes |
| `DB_USER` | PostgreSQL username | Yes |
| `DB_PASSWORD` | PostgreSQL password | Yes |
| `DB_HOST` | Database host | Yes |
| `DB_PORT` | Database port (default: 5432) | No |
| `REDIS_URL` | Redis connection URL | Yes |
| `OPENAI_API_KEY` | OpenAI API key for GPT-4 | Yes |
| `AI_SERVICE_URL` | AI service URL | Yes |
| `AI_SERVICE_API_KEY` | Internal API key for AI service | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | Yes |
| `STRIPE_PRO_PRICE_ID` | Stripe Pro plan price ID | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | No |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | No |
| `FRONTEND_URL` | Frontend URL for CORS/redirects | Yes |

---

## API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register/` | Register new user |
| POST | `/api/v1/auth/login/` | Email/password login |
| POST | `/api/v1/auth/google/` | Google OAuth login |
| POST | `/api/v1/auth/token/refresh/` | Refresh access token |
| POST | `/api/v1/auth/logout/` | Blacklist refresh token |
| GET/PUT | `/api/v1/auth/profile/` | View/update profile |
| POST | `/api/v1/auth/resume/upload/` | Upload resume (PDF) |

### Interview Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/interviews/` | List user's interviews |
| POST | `/api/v1/interviews/create/` | Create new session |
| POST | `/api/v1/interviews/{id}/start/` | Start & get first question |
| POST | `/api/v1/interviews/{id}/answer/` | Submit answer to current question |
| POST | `/api/v1/interviews/{id}/end/` | End interview & trigger scoring |
| GET | `/api/v1/interviews/{id}/score/` | Get final score & breakdown |

### Template Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/templates/` | List all templates |
| GET | `/api/v1/templates/{id}/` | Template detail |
| POST | `/api/v1/templates/` | Create template (admin) |

### Analytics Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/analytics/dashboard/` | Dashboard summary |
| GET | `/api/v1/analytics/history/` | Performance history |
| GET | `/api/v1/analytics/weak-areas/` | Weak area analysis |
| GET | `/api/v1/analytics/compare/` | Compare sessions |

### Payment Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/payments/create-checkout-session/` | Create Stripe checkout |
| POST | `/api/v1/payments/webhook/` | Stripe webhook handler |
| GET | `/api/v1/payments/subscription-status/` | Current subscription |
| POST | `/api/v1/payments/cancel-subscription/` | Cancel subscription |

### AI Service Endpoints (Internal)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/generate-question/` | Generate interview question |
| POST | `/evaluate-answer/` | Evaluate answer with scores |
| POST | `/analyze-speech/` | Analyze speech metrics |
| POST | `/analyze-vision/` | Analyze body language |
| POST | `/generate-feedback/` | Generate detailed feedback |
| POST | `/parse-resume/` | Parse resume for skills |

---

## AI Evaluation Engine

IntervueX uses a **hybrid AI evaluation approach** combining multiple AI techniques:

### 1. LLM Analysis (GPT-4)
- Content relevance and accuracy scoring
- Technical depth evaluation
- Communication quality assessment
- Personalized feedback generation

### 2. NLP Speech Analysis
- **Words per Minute (WPM)** — Ideal range: 120–160 wpm
- **Filler Word Detection** — Tracks "um", "like", "you know", etc.
- **Vocabulary Richness** — Unique word ratio analysis
- **Sentiment Analysis** — Rule-based positive/negative scoring
- **Grammar Check** — Regex-based pattern detection
- **Clarity Score** — Composite metric from all speech factors

### 3. Computer Vision (MediaPipe)
- **Eye Contact** — Iris landmark tracking
- **Head Movement** — Pose stability analysis
- **Smile Detection** — Mouth aspect ratio calculation
- **Posture Analysis** — Shoulder alignment measurement
- **Nervous Gestures** — Hand-to-face proximity detection

### 4. STAR Format Analysis
- **Primary**: HuggingFace BART zero-shot classification (threshold: 0.5)
- **Fallback**: Keyword-based detection (13+ keywords per STAR component)
- Components: Situation, Task, Action, Result

### Score Merging
```
final_score = {
    technical:     0.5 × llm_score + 0.3 × star_score + 0.2 × keyword_match,
    communication: 0.4 × llm_score + 0.4 × speech_clarity + 0.2 × vocab_score,
    confidence:    0.3 × llm_score + 0.4 × vision_score + 0.3 × speech_pace,
    behavioral:    0.5 × llm_score + 0.5 × star_completeness,
    relevance:     0.7 × llm_score + 0.3 × keyword_relevance
}
```

---

## Scoring System

### Grade Mapping

| Score Range | Grade | Color |
|-------------|-------|-------|
| 95–100 | A+ | Emerald |
| 90–94 | A | Emerald |
| 85–89 | A- | Green |
| 80–84 | B+ | Green |
| 75–79 | B | Blue |
| 70–74 | B- | Blue |
| 65–69 | C+ | Yellow |
| 60–64 | C | Yellow |
| 55–59 | C- | Orange |
| 50–54 | D+ | Orange |
| 45–49 | D | Red |
| < 45 | F | Red |

### Example Score Response

```json
{
  "overall_score": 78,
  "grade": "B",
  "technical_score": 82,
  "communication_score": 75,
  "confidence_score": 70,
  "behavioral_score": 85,
  "relevance_score": 78,
  "strengths": [
    "Strong technical knowledge of system design concepts",
    "Good use of STAR method in behavioral answers",
    "Clear explanation of trade-offs"
  ],
  "weaknesses": [
    "Frequently uses filler words (um, like)",
    "Could improve eye contact with camera",
    "Some answers lack specific examples"
  ],
  "improvement_plan": {
    "focus_areas": ["Communication", "Confidence"],
    "goals": [
      "Reduce filler words to under 3 per answer",
      "Practice maintaining camera eye contact"
    ],
    "resources": [
      "Toastmasters public speaking exercises",
      "Mock interview practice with video recording"
    ]
  }
}
```

---

## Deployment

### Docker Compose (Production)

```bash
# Build and start
docker-compose -f docker-compose.yml up --build -d

# View logs
docker-compose logs -f backend
docker-compose logs -f ai_service

# Scale workers
docker-compose up -d --scale celery=3
```

### Service Ports

| Service | Port | URL |
|---------|------|-----|
| Nginx (proxy) | 80 | http://localhost |
| Frontend | 3000 | http://localhost:3000 |
| Backend API | 8000 | http://localhost:8000 |
| AI Service | 8001 | http://localhost:8001 |
| PostgreSQL | 5432 | — |
| Redis | 6379 | — |

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 🤝 Connect

| Platform | Link |
|----------|------|
| 📸 Instagram | [@itsprincepratap](https://instagram.com/itsprincepratap) |
| 🐙 GitHub | [@theprincepratap](https://github.com/theprincepratap) |
| 💼 LinkedIn | [thprincepratap](https://www.linkedin.com/in/thprincepratap) |

---

## 💛 Support

If this project helped you, consider buying me a coffee:

- 💰 PayPal — [paypal.me/theprincepratap](https://paypal.me/theprincepratap)

---

## 📄 License

MIT © Prince Pratap

---

<div align="center">

**Built with ❤️ for interview preparation**

[Report Bug](https://github.com/yourusername/intervuex/issues) · [Request Feature](https://github.com/yourusername/intervuex/issues)

</div>
