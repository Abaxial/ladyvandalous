# Capability: Shopping Cart

## Purpose
Enables customers to collect items for purchase, manage quantities, and maintain cart state across sessions for both guest and authenticated users.

## Requirements

### Requirement: Add Items to Cart
The system SHALL allow customers to add products to their cart with selected variants and quantities.

#### Scenario: Add single item
- **WHEN** a customer clicks "Add to Cart" on a product
- **THEN** the item flies into the cart icon with a satisfying bounce animation and a subtle success chime

#### Scenario: Add item with variants
- **WHEN** a customer selects size "Medium" and color "Red" then adds to cart
- **THEN** the cart stores the exact variant selection with a cheerful confirmation message

#### Scenario: Add item already in cart
- **WHEN** a customer adds an item that already exists in their cart
- **THEN** the quantity increments with a playful pulse animation on the cart badge

### Requirement: Remove Items from Cart
The system SHALL allow customers to remove individual items or clear the entire cart.

#### Scenario: Remove single item
- **WHEN** a customer clicks the remove button on a cart item
- **THEN** the item slides out gracefully with a soft fade animation

#### Scenario: Clear entire cart
- **WHEN** a customer clicks "Clear Cart"
- **THEN** the system prompts for confirmation and, upon confirmation, empties the cart with a gentle sweep animation

#### Scenario: Undo removal
- **WHEN** a customer removes an item
- **THEN** the system displays a brief "Undo" option allowing them to restore the item

### Requirement: Update Quantities
The system SHALL allow customers to increase or decrease item quantities within available inventory limits.

#### Scenario: Increase quantity
- **WHEN** a customer increases quantity from 1 to 3
- **THEN** the cart updates totals instantly with a smooth number roll animation

#### Scenario: Decrease to minimum
- **WHEN** a customer decreases quantity to 0
- **THEN** the system prompts to remove the item or keep minimum quantity of 1

#### Scenario: Exceed inventory limit
- **WHEN** a customer tries to add more than available stock
- **THEN** the system displays a friendly message: "We'd love to send you more, but we only have X left!"

### Requirement: Cart Persistence
The system SHALL persist cart contents across browser sessions and device switches for logged-in users.

#### Scenario: Return visitor cart restoration
- **WHEN** a logged-in customer returns after closing their browser
- **THEN** the cart displays their previous items with an encouraging message: "Welcome back! Your items are waiting for you"

#### Scenario: Guest cart persistence
- **WHEN** a guest customer returns within 30 days
- **THEN** the cart restores from local storage with items intact

#### Scenario: Cart merge on login
- **WHEN** a guest with cart items logs into their account
- **THEN** guest cart items merge with any existing account cart items, keeping the higher quantity for duplicates

### Requirement: Guest and Authenticated Cart Support
The system SHALL support full cart functionality for both guest users and authenticated users.

#### Scenario: Guest checkout path
- **WHEN** a guest customer proceeds to checkout
- **THEN** the system allows checkout without requiring account creation, with a gentle suggestion to create an account for order tracking

#### Scenario: Authenticated cart sync
- **WHEN** a logged-in customer adds items on mobile and later visits on desktop
- **THEN** the cart displays identical contents on both devices

#### Scenario: Transition to authenticated
- **WHEN** a guest creates an account during checkout
- **THEN** the current cart transfers to their new account with a welcoming message: "Your cart is now saved to your account!"
