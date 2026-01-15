# Project Context

## Purpose
A small storefront/CMS web application with shopping cart functionality and Stripe checkout integration. The application allows users to browse products, manage a shopping cart, and complete purchases through Stripe. Users can create accounts for order tracking and history.

## Tech Stack
- **Backend**: Python with FastAPI
- **Frontend**: TypeScript with Next.js (React)
- **Database**: PostgreSQL
- **Payments**: Stripe (handles all payment processing - no card data stored locally)
- **ORM**: SQLAlchemy (recommended for FastAPI + PostgreSQL)

## Project Conventions

### Code Style
- **Python**: Use Black formatter, Ruff linter, type hints throughout
- **TypeScript/React**: ESLint + Prettier, strict TypeScript mode
- **General**: Descriptive variable names, small focused functions

### Architecture Patterns
- **Backend**: RESTful API design with FastAPI routers
- **Frontend**: Next.js App Router with server components where appropriate
- **Data**: Repository pattern for database access
- **State**: React Query/TanStack Query for server state, React context for cart state

### Testing Strategy
- **Unit Tests**: pytest for backend, Vitest/Jest for frontend
- **E2E Tests**: Playwright for critical user flows (checkout, account management)
- **Coverage**: Focus on payment flows and authentication paths

### Git Workflow
- Feature branches for all changes
- Pull requests to main branch
- Descriptive commit messages explaining the "why"
- Code review before merging

## Domain Context
- **Products**: Items available for purchase with pricing, descriptions, images
- **Cart**: Session-based shopping cart (persisted for logged-in users)
- **Orders**: Purchase records linked to Stripe payment intents
- **Users**: Optional accounts for order tracking (email-based authentication)

## Important Constraints
- **Stripe Integration**: All payment processing must go through Stripe - no direct card handling
- **PCI Compliance**: Never store credit card data; rely on Stripe's hosted payment elements
- **Security**: Validate Stripe webhooks, secure API endpoints, sanitize user input

## External Dependencies
- **Stripe**: Payment processing, webhooks for order fulfillment
- **PostgreSQL**: Primary data store (consider Supabase, Neon, or Railway for hosting)
- **Image Storage**: Consider Cloudinary or S3 for product images (optional)
