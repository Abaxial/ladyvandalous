# Discount Codes

**Group:** E (Delight Layer)  
**Status:** Draft

## Purpose

A rewarding discount code system that makes savings feel like a win. Features satisfying "cha-ching!" feedback, animated savings displays, and flexible admin controls for campaigns.

## Requirements

### REQ-1: Coupon Entry

Users SHALL be able to enter discount codes during checkout.

#### Scenario: Applying a valid code
- WHEN a user enters a valid discount code
- THEN a "cha-ching!" sound/animation plays
- AND the discount amount animates into view with a celebration effect
- AND the new total updates with a satisfying number roll animation

#### Scenario: Invalid or expired code
- WHEN a user enters an invalid or expired code
- THEN they see a gentle "Hmm, that code didn't work" message
- AND helpful suggestions appear (check spelling, code may have expired)
- AND the input field shakes subtly to indicate the issue

#### Scenario: Removing a discount
- WHEN a user removes an applied discount code
- THEN the discount is removed with a fade animation
- AND the total updates smoothly to the original amount

### REQ-2: Discount Types

The system SHALL support both percentage and fixed-amount discounts.

#### Scenario: Percentage discount
- WHEN a percentage discount code is applied
- THEN the discount calculates as a percentage of eligible items
- AND the display shows both percentage and calculated amount ("20% off = $15.00 saved!")

#### Scenario: Fixed amount discount
- WHEN a fixed-amount discount code is applied
- THEN the exact amount is deducted from the order total
- AND the display shows the savings clearly ("$10.00 off!")

#### Scenario: Minimum order requirement
- WHEN a discount code has a minimum order value
- AND the cart total is below that minimum
- THEN the user sees "Add $X more to unlock this discount!"
- AND a progress bar shows how close they are

### REQ-3: Admin Discount Management

Administrators SHALL be able to create and manage discount codes.

#### Scenario: Creating a new discount code
- WHEN an admin creates a new discount code
- THEN they specify: code string, discount type, amount, and description
- AND they can set optional restrictions (minimum order, specific products)
- AND the code becomes immediately active

#### Scenario: Viewing discount performance
- WHEN an admin views the discount code list
- THEN they see usage count and total savings for each code
- AND codes are sortable by popularity, creation date, or expiration

### REQ-4: Usage Limits and Expiration

Discount codes SHALL support usage limits and expiration dates.

#### Scenario: Setting usage limits
- WHEN an admin creates a code with usage limits
- THEN they can set: total uses allowed, uses per customer
- AND the system tracks and enforces these limits automatically

#### Scenario: Code reaching its limit
- WHEN a user tries to use a code that's reached its limit
- THEN they see "This code has been fully claimed!"
- AND a suggestion to check for other offers appears

#### Scenario: Expiring codes
- WHEN an admin sets an expiration date on a code
- THEN the code automatically deactivates at midnight on that date
- AND users see "This code has expired" if they try to use it after
