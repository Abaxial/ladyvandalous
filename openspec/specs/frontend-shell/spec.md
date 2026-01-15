# Capability: Frontend Shell

## Purpose

The welcoming face of the storefront—a Next.js App Router foundation with Tailwind styling, thoughtful layouts, and navigation that feels like a gentle guide through a delightful shop.

## Requirements

### Requirement: App Router Structure
The system SHALL implement Next.js App Router with appropriate route groups, layouts, and loading states for a smooth browsing experience.

#### Scenario: Page routes are organized
- **WHEN** the application routes are examined
- **THEN** routes follow a logical hierarchy: `/` (home), `/products` (listing), `/products/[id]` (detail), `/cart`, `/checkout`, `/account`

#### Scenario: Loading states provide feedback
- **WHEN** a page is loading data
- **THEN** a skeleton or loading indicator appears within 100ms to reassure users something is happening

### Requirement: Tailwind CSS Integration
The system SHALL configure Tailwind CSS with a custom theme extending the default palette to match the storefront's brand identity, including responsive breakpoints and dark mode support.

#### Scenario: Custom theme colors available
- **WHEN** components use theme colors
- **THEN** brand colors are accessible via Tailwind classes (e.g., `bg-brand-primary`, `text-brand-accent`)

#### Scenario: Dark mode toggles correctly
- **WHEN** a user toggles dark mode
- **THEN** all themed components update their appearance using Tailwind's dark mode utilities

### Requirement: Layout System
The system SHALL provide reusable layout components including a root layout with metadata, a shop layout with navigation, and nested layouts for authenticated sections.

#### Scenario: Root layout applies globally
- **WHEN** any page renders
- **THEN** the root layout provides consistent HTML metadata, font loading, and global providers (theme, query client)

#### Scenario: Shop layout includes navigation
- **WHEN** a shop page renders
- **THEN** the layout includes header with navigation, cart indicator, and account menu, plus a footer with helpful links

### Requirement: Navigation Components
The system SHALL provide navigation components including a responsive header with mobile menu, breadcrumbs for product navigation, and a persistent cart indicator showing item count.

#### Scenario: Mobile navigation collapses
- **WHEN** the viewport is below the mobile breakpoint (768px)
- **THEN** the main navigation collapses into a hamburger menu that slides open when tapped

#### Scenario: Cart indicator updates live
- **WHEN** an item is added to the cart
- **THEN** the cart indicator in the header updates immediately to show the new count without page refresh

#### Scenario: Breadcrumbs show path
- **WHEN** viewing a product in a category
- **THEN** breadcrumbs display: Home → Category Name → Product Name, each segment clickable
