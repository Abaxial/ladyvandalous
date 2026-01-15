# Capability: API Core

## Purpose

Establishes the FastAPI foundation—routers that organize, schemas that validate, error handlers that explain, and CORS that connects. The backbone of a friendly, well-documented API.

## Requirements

### Requirement: Router Organization
The system SHALL organize API endpoints into modular FastAPI routers grouped by domain (products, cart, orders, users, auth) with consistent URL prefixes and OpenAPI tags.

#### Scenario: Product routes are grouped
- **WHEN** the API documentation is viewed at `/docs`
- **THEN** product-related endpoints appear under a "Products" tag with the `/api/products` prefix

#### Scenario: Version prefix applied
- **WHEN** any API endpoint is called
- **THEN** the route includes the `/api` prefix to allow future versioning

### Requirement: Pydantic Request/Response Schemas
The system SHALL define Pydantic schemas for all API request bodies and responses with validation rules, sensible defaults, and clear error messages for invalid input.

#### Scenario: Invalid product data rejected
- **WHEN** a request to create a product is made with a negative price
- **THEN** the API returns a 422 response with a friendly message: "Price must be a positive number—we don't pay customers to take products (yet)!"

#### Scenario: Response schema excludes sensitive fields
- **WHEN** user data is returned from the API
- **THEN** the password hash is never included in the response

### Requirement: Error Handling
The system SHALL provide consistent error responses across all endpoints with appropriate HTTP status codes, machine-readable error codes, and human-friendly messages that guide users toward resolution.

#### Scenario: Resource not found
- **WHEN** a request is made for a product that doesn't exist
- **THEN** the API returns 404 with body `{"error": "not_found", "message": "We looked everywhere but couldn't find that product. Perhaps it flew away?"}`

#### Scenario: Validation error details
- **WHEN** a request fails validation
- **THEN** the response includes field-level errors explaining what went wrong and how to fix it

#### Scenario: Unexpected server error
- **WHEN** an unexpected exception occurs
- **THEN** the API returns 500 with a generic message (no stack traces leaked) and logs the full error details server-side

### Requirement: CORS Configuration
The system SHALL configure CORS to allow requests from the frontend application domain while rejecting unauthorized origins, with appropriate headers for credentials and preflight caching.

#### Scenario: Frontend requests allowed
- **WHEN** a request arrives from the configured frontend origin
- **THEN** CORS headers are included allowing the request to proceed with credentials

#### Scenario: Unknown origin rejected
- **WHEN** a request arrives from an unconfigured origin
- **THEN** the request is rejected with appropriate CORS error response
