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

## API Foundation

The backend includes a complete FastAPI foundation with:

- **Modular Router Structure** - Organized endpoints for products, cart, orders, users, and auth
- **Pydantic Schemas** - Request/response validation with email validation, password strength checks, and positive price validation
- **Error Handling** - Consistent error responses with friendly messages and machine-readable error codes
- **CORS Configuration** - Ready for frontend connections with proper credentials support
- **OpenAPI Documentation** - Auto-generated Swagger UI at `/docs` and ReDoc at `/redoc`

## Database Models

The backend includes complete SQLAlchemy models for the storefront:

- **Category** - Product categories with slugs and descriptions
- **Product** - Products with pricing, stock, images, and category links
- **User** - User accounts with secure password hashing
- **Order/OrderItem** - Order management with status tracking (pending, paid, shipped, delivered, cancelled)
- **Cart/CartItem** - Shopping cart with support for both guest (session-based) and authenticated users

Run migrations with Alembic and seed the database with whimsical sample products:

```bash
cd backend
alembic upgrade head
python scripts/seed_data.py
```

---

Built with joy.
