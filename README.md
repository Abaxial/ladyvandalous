# Lady Vandalous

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

## Implemented Features

### Frontend Shell (`frontend-shell`)
A complete Next.js application shell with:
- App Router structure with route groups for auth and shop
- Theme provider with dark mode support
- Auth provider for user authentication state
- Cart provider for shopping cart management
- Beautiful Tailwind CSS styling with custom components
- Responsive layout with header, footer, and navigation

### Product Catalog (`product-catalog`)
Full product browsing experience:
- Product listing with pagination (up to 24 products per page)
- Filter by category, price range, and availability
- Sort by price, name, newest, and popularity
- Full-text search across product names and descriptions
- Product detail page with image gallery and stock status
- Category navigation with breadcrumbs

### Shopping Cart (`shopping-cart`)
Complete cart functionality:
- Session-based cart for guest users
- Persistent cart for authenticated users
- Cart merging when guest users log in
- Add/remove/update item quantities
- Cart drawer/sidebar component
- Real-time cart icon with item count badge

### User Authentication (`user-auth`)
Full authentication system:
- Email/password registration with password strength checking
- Login/logout with JWT access and refresh tokens
- Secure password hashing with bcrypt
- Protected routes and API endpoints
- Token refresh mechanism
- Rate limiting on auth endpoints

### Content Management (`content-management`)
CMS capabilities for managing site content:
- **Hero Section** - Editable homepage hero with headline, subheadline, CTA button, and background image
- **About Page** - Editable about page content with publish tracking
- **FAQ System** - Categorized FAQs with sorting, publishing controls, and management APIs
- Scheduled publishing support for hero content
- Version tracking with created_at/updated_at timestamps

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
