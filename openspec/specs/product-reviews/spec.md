# Product Reviews

**Group:** E (Delight Layer)  
**Status:** Draft

## Purpose

A joyful product review system that celebrates customer feedback. Features a sparkling star picker, encouraging submission flow, and thoughtful moderation to maintain a positive community.

## Requirements

### REQ-1: Star Ratings

Users SHALL be able to rate products using an interactive 5-star system.

#### Scenario: Selecting a star rating
- WHEN a user hovers over the star picker
- THEN stars illuminate with a sparkling animation as they move
- AND the current rating label updates dynamically ("Love it!", "Amazing!", etc.)

#### Scenario: Submitting a rating
- WHEN a user clicks to select their star rating
- THEN the stars lock in with a satisfying sparkle burst
- AND stars display: 1="Okay", 2="Good", 3="Great", 4="Love it", 5="Amazing!"

### REQ-2: Written Reviews

Users SHALL be able to submit written reviews alongside their star ratings.

#### Scenario: Writing a review
- WHEN a user opts to add a written review
- THEN they see a text area with an encouraging placeholder ("Tell us what you loved...")
- AND a character counter shows remaining space (max 1000 chars)
- AND they can optionally add a review title

#### Scenario: Submitting a review
- WHEN a user submits their complete review
- THEN they see a "Thanks for sharing!" celebration animation
- AND their review enters the moderation queue
- AND they receive confirmation that it will appear after approval

### REQ-3: Review Moderation

Administrators SHALL be able to moderate reviews before publication.

#### Scenario: Approving a review
- WHEN an admin views the moderation queue
- THEN they see pending reviews with star rating, title, and content
- AND they can approve reviews to make them publicly visible
- AND approved reviews appear on the product page immediately

#### Scenario: Rejecting inappropriate content
- WHEN an admin identifies a review that violates guidelines
- THEN they can reject it with a reason category
- AND the reviewer receives a gentle notification explaining the decision
- AND they're invited to submit a revised review

### REQ-4: Average Rating Display

Product pages SHALL display the aggregate rating from all approved reviews.

#### Scenario: Viewing product ratings
- WHEN a user views a product page
- THEN they see the average star rating (to one decimal place)
- AND the total number of reviews is displayed
- AND a rating distribution bar shows the breakdown by star level

#### Scenario: Product with no reviews
- WHEN a user views a product with no reviews yet
- THEN they see "Be the first to review!" with an inviting star picker
- AND no average rating is displayed (avoids misleading zeros)
