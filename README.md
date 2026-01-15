# Storefront

A joyful e-commerce shopping experience built with FastAPI, Next.js, and PostgreSQL.

## Quick Start

```bash
# Start the database
docker compose up -d

# Run backend (port 8000)
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Run frontend (port 3000)
cd frontend
npm install
npm run dev
```

## Project Structure

```
├── backend/         # FastAPI application
├── frontend/        # Next.js application
├── docker-compose.yml
├── .env.example
└── openspec/        # Project specifications
```

## Environment Setup

Copy `.env.example` to `.env` and configure values.

## Tech Stack

- **Backend:** FastAPI, SQLAlchemy, PostgreSQL
- **Frontend:** Next.js, TypeScript, Tailwind CSS
- **Database:** PostgreSQL (via Docker)

---

Built with joy.
