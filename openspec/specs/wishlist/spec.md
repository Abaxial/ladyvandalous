# Wishlist

**Group:** E (Delight Layer)  
**Status:** Draft

## Purpose

A delightful wishlist feature that lets customers save products they love for later. Features satisfying heart animations, encouraging affirmations, and optional sharing to spread the joy.

## Requirements

### REQ-1: Save Products to Wishlist

Users SHALL be able to add products to their wishlist from product pages and catalog views.

#### Scenario: Adding a product to wishlist
- WHEN a user clicks the heart icon on a product
- THEN the heart animates with a satisfying fill effect
- AND a brief "Great taste!" affirmation appears
- AND the product is saved to their wishlist

#### Scenario: Indicating wishlisted items
- WHEN a user views a product they've already wishlisted
- THEN the heart icon displays as filled/active
- AND clicking it removes the item with a gentle unfill animation

### REQ-2: Wishlist Page

Users SHALL have a dedicated page to view and manage all wishlisted products.

#### Scenario: Viewing the wishlist
- WHEN a user navigates to their wishlist page
- THEN they see all saved products with images, names, and prices
- AND each item shows current availability status
- AND items are sorted by date added (newest first)

#### Scenario: Empty wishlist encouragement
- WHEN a user views an empty wishlist
- THEN they see a friendly message with heart illustration
- AND a "Start discovering" link to the catalog

### REQ-3: Move to Cart

Users SHALL be able to move wishlist items directly to their shopping cart.

#### Scenario: Moving single item to cart
- WHEN a user clicks "Add to Cart" on a wishlist item
- THEN the item is added to their cart with a celebratory animation
- AND the item remains on the wishlist (not removed)
- AND a "Nice choice!" toast notification appears

#### Scenario: Moving unavailable item
- WHEN a user tries to add an out-of-stock wishlist item to cart
- THEN they see a gentle "Not available yet" message
- AND an option to enable back-in-stock notification

### REQ-4: Wishlist Sharing (Optional)

The system SHALL allow users to optionally share their wishlist via a unique link for gift-giving occasions.

#### Scenario: Generating a share link
- WHEN a user clicks "Share Wishlist"
- THEN a unique shareable URL is generated
- AND they can copy it or share directly to social platforms
- AND a "Spread the love!" confirmation appears

#### Scenario: Viewing a shared wishlist
- WHEN someone visits a shared wishlist link
- THEN they see the public wishlist with product details
- AND they can add items directly to their own cart
- AND the wishlist owner's name is displayed (first name only)
