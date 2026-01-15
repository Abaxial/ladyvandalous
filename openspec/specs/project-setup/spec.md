# Capability: Project Setup

## Purpose

Scaffolds the foundational infrastructure for a delightful shopping experience: a FastAPI backend, Next.js frontend, Docker orchestration, and environment configuration that makes local development feel like a warm hug.

## Requirements

### Requirement: Backend Service Structure
The system SHALL provide a FastAPI backend service with organized module structure, health checks, and configuration management via environment variables.

#### Scenario: Backend starts successfully
- **WHEN** the backend service is started with valid environment configuration
- **THEN** the service binds to the configured port and responds to health check requests at `/health` with status 200

#### Scenario: Missing required environment variable
- **WHEN** the backend service is started without required environment variables (DATABASE_URL, SECRET_KEY)
- **THEN** the service fails to start with a friendly error message explaining which variables are missing

### Requirement: Frontend Application Structure
The system SHALL provide a Next.js frontend application using the App Router with TypeScript strict mode, Tailwind CSS for styling, and environment-based API configuration.

#### Scenario: Frontend development server starts
- **WHEN** the frontend development server is started
- **THEN** the application compiles successfully and serves pages at the configured port with hot module replacement enabled

#### Scenario: TypeScript strict mode catches errors
- **WHEN** code with type errors is introduced
- **THEN** the build fails with clear error messages pointing to the problematic code

### Requirement: Docker Orchestration
The system SHALL provide Docker Compose configuration that orchestrates the frontend, backend, and PostgreSQL database services with proper networking and volume persistence.

#### Scenario: Full stack starts with single command
- **WHEN** a developer runs `docker compose up`
- **THEN** all services start in the correct order (database first, then backend, then frontend) and can communicate with each other

#### Scenario: Database data persists across restarts
- **WHEN** docker compose services are stopped and restarted
- **THEN** the PostgreSQL data volume preserves all database contents

### Requirement: Environment Configuration
The system SHALL provide environment template files (`.env.example`) documenting all required and optional configuration variables with sensible defaults for local development.

#### Scenario: New developer onboarding
- **WHEN** a developer copies `.env.example` to `.env`
- **THEN** the application runs locally with minimal additional configuration (only secrets like Stripe keys need to be added)
