# Dental Assistant System

A full-stack AI-powered patient management dashboard.

## 🚀 Live Demo
- **Frontend:** [Link to Vercel/Netlify]
- **Backend API:** [Link to Render/Railway]
- **API Documentation:** [Link to Swagger if added, or delete]

## 🛠 Tech Stack
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, TanStack Query.
- **Backend:** Node.js (v22), Express, Prisma ORM, PostgreSQL (Neon/Supabase).
- **AI Layer:** Python (FastAPI) + Google Gemini 1.5 Flash.
- **Infrastructure:** Docker Compose, Vercel (FE), Render (BE).

## 🏗 Architecture
The system follows a **Service-Oriented Architecture (SOA)**:
1.  **Client (React):** Handles UI state and real-time updates via Optimistic UI.
2.  **Core API (Express):** Manages Auth (JWT), Patient CRUD, and business logic.
3.  **AI Microservice (Python):** An isolated service for LLM interaction, allowing independent scaling of GPU/AI resources.
4.  **Database:** PostgreSQL used for relational data (Patients, Users) and structured chat logs.

## 📦 Setup & Installation

### Prerequisites
- Node.js v20+
- Python 3.10+

### 1. Environment Variables
Create a `.env` file in `server/` and `ai-service/`:

**server/.env**
```env
DATABASE_URL="postgresql://user:pass@host:5432/db"
JWT_SECRET="complex_secret_key"
PORT=5000
JWT_EXPIRES_IN=90d
AI_SERVICE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
```

**ai-service/.env**
```env
GEMINI_API_KEY="your_google_gemini_key"
```

**client/.env**
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

```
cd server
npm install
npx prisma migrate dev --name init
npm run dev
```

```
cd ai-service
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

```
cd client
npm install
npm run dev
```

## 🤖 AI Usage Disclosure

As per the assessment guidelines, AI tools were used to assist in development:

- **Code Generation:** Boilerplate generation for Prisma models and React components.
- **Debugging:** Troubleshooting TypeScript type mismatches in Express controllers.
- **Styling:** Tailwind CSS class suggestions for the modern card layout.

All logic, architecture decisions, and final code reviews were performed manually.