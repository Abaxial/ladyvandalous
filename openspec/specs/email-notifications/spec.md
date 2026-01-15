# Capability: Email Notifications

## Purpose

Beautiful, human-sounding transactional emails that keep customers informed without feeling robotic. Order confirmations, shipping updates, password resets, and welcome emails that reflect the store's personality and make customers feel valued.

## Requirements

### Requirement: Order Confirmation Emails
The system SHALL send order confirmation emails immediately after successful payment with order details, itemized receipt, and expected delivery information.

#### Scenario: Order confirmation sent
- **WHEN** a customer completes checkout successfully
- **THEN** they receive an order confirmation email within 60 seconds containing order number, items purchased, total paid, and a friendly thank-you message

#### Scenario: Confirmation includes line items
- **WHEN** the order confirmation email is generated
- **THEN** it displays each item with name, quantity, price, and thumbnail image in a clean, scannable layout

#### Scenario: Digital receipt attachment
- **WHEN** the order confirmation is sent
- **THEN** a PDF receipt is attached for customers who need it for expense tracking

### Requirement: Shipping Update Emails
The system SHALL send shipping notification emails when order status changes with tracking information and estimated delivery dates.

#### Scenario: Shipped notification
- **WHEN** an order status is updated to "shipped"
- **THEN** the customer receives an email with carrier name, tracking number as a clickable link, and estimated delivery date

#### Scenario: Out for delivery notification
- **WHEN** tracking indicates a package is out for delivery
- **THEN** the customer receives a brief, excited email letting them know their order arrives today

#### Scenario: Delivered confirmation
- **WHEN** tracking confirms delivery
- **THEN** the customer receives a follow-up email thanking them and inviting them to leave a review

### Requirement: Password Reset Emails
The system SHALL provide secure password reset functionality via email with time-limited tokens and clear instructions.

#### Scenario: Password reset requested
- **WHEN** a user requests a password reset
- **THEN** they receive an email within 30 seconds with a reset link valid for 1 hour and clear instructions

#### Scenario: Reset link expiration warning
- **WHEN** the password reset email is sent
- **THEN** it clearly states the link expires in 1 hour and provides a way to request a new link if needed

#### Scenario: Reset from unknown email
- **WHEN** a password reset is requested for an email not in the system
- **THEN** the same "check your email" message is shown to prevent email enumeration, but no email is sent

### Requirement: Welcome Emails
The system SHALL send personalized welcome emails to new account registrations with helpful next steps and a warm, human tone.

#### Scenario: Welcome email on registration
- **WHEN** a new user creates an account
- **THEN** they receive a welcome email within 60 seconds with a friendly greeting, account benefits summary, and clear next-step suggestions

#### Scenario: Welcome includes getting started tips
- **WHEN** the welcome email is generated
- **THEN** it includes 2-3 helpful tips like "Browse our latest arrivals" or "Complete your profile" with direct links

#### Scenario: Post-purchase account creation
- **WHEN** a guest creates an account after checkout
- **THEN** the welcome email acknowledges their recent order and highlights the benefit of tracking it from their new account
