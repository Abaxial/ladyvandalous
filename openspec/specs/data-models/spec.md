# Capability: Data Models

## Purpose

Defines the database schema that powers the storefront—products to adore, categories to explore, carts to fill, and orders to fulfill. Includes Alembic migrations for graceful schema evolution.

## Requirements

### Requirement: Product and Category Models
The system SHALL provide database models for products and categories with appropriate relationships, enabling products to belong to categories and supporting product variants with pricing.

#### Scenario: Product with category relationship
- **WHEN** a product is created with a category reference
- **THEN** the product can be queried through its category and the category can list all its products

#### Scenario: Seed data creates whimsical products
- **WHEN** database seeds are run
- **THEN** sample products are created with delightful names and descriptions (e.g., "Sparkle Dust Confetti," "Moonbeam Tea Set," "Cozy Cloud Slippers") across multiple categories

### Requirement: User Model
The system SHALL provide a user model supporting email-based authentication with secure password hashing, account status tracking, and relationships to orders and carts.

#### Scenario: User registration creates account
- **WHEN** a user registers with email and password
- **THEN** the password is hashed using bcrypt and stored securely, never in plaintext

#### Scenario: User with order history
- **WHEN** a user is queried with their orders
- **THEN** all associated orders are retrievable through the relationship with proper ordering by date

### Requirement: Order and OrderItem Models
The system SHALL provide order and order item models that capture purchase snapshots including item prices at time of purchase, quantities, Stripe payment references, and order status tracking.

#### Scenario: Order captures price at purchase time
- **WHEN** an order is created from a cart
- **THEN** each order item stores the product price at the moment of purchase, independent of future price changes

#### Scenario: Order status transitions
- **WHEN** a Stripe webhook confirms payment
- **THEN** the order status transitions from "pending" to "paid" with a timestamp recorded

### Requirement: Cart and CartItem Models
The system SHALL provide cart and cart item models supporting both guest sessions and authenticated users, with cart merging when a guest user logs in.

#### Scenario: Guest cart creation
- **WHEN** an unauthenticated user adds an item to cart
- **THEN** a cart is created with a session identifier and the item is associated

#### Scenario: Cart merges on login
- **WHEN** a user with a guest cart logs in and has an existing user cart
- **THEN** items from the guest cart are merged into the user cart, combining quantities for duplicate products

### Requirement: Alembic Migrations
The system SHALL provide Alembic migration infrastructure for version-controlled database schema changes with clear migration naming and rollback support.

#### Scenario: Initial migration creates all tables
- **WHEN** `alembic upgrade head` is run on a fresh database
- **THEN** all model tables are created with proper indexes and foreign key constraints

#### Scenario: Migration rollback works cleanly
- **WHEN** `alembic downgrade -1` is run
- **THEN** the previous migration is reversed without data corruption warnings
