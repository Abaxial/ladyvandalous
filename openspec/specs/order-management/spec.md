# Order Management

## Purpose

Order tracking and management for customers and administrators. Features visual timeline progression and achievement-style status updates to make order tracking engaging.

## Requirements

### Requirement: Order History Display
The system SHALL display a paginated list of the authenticated user's past orders, sorted by date with the most recent first.

#### Scenario: Viewing order history
- **WHEN** an authenticated user navigates to their order history
- **THEN** a list of their orders is displayed with order number, date, status, and total
- **AND** orders are paginated if exceeding the display limit

#### Scenario: Empty order history
- **WHEN** a user with no orders views order history
- **THEN** a friendly empty state is displayed
- **AND** a call-to-action to browse products is shown

### Requirement: Order Detail View
The system SHALL display comprehensive order details including items, quantities, prices, shipping address, and payment status.

#### Scenario: Viewing order details
- **WHEN** a user clicks on an order in their history
- **THEN** the full order details are displayed
- **AND** each line item shows product name, quantity, and price
- **AND** the shipping address and order total are visible

#### Scenario: Order detail access control
- **WHEN** a user attempts to view an order they don't own
- **THEN** access is denied with a 404 response
- **AND** no order information is leaked

### Requirement: Order Status Timeline
The system SHALL display order status as a visual timeline with achievement-style progression, celebrating each milestone reached.

#### Scenario: Timeline display
- **WHEN** viewing an order's status
- **THEN** a visual timeline shows all status stages
- **AND** completed stages are marked with achievement-style badges
- **AND** the current stage is highlighted with active styling

#### Scenario: Status milestone celebration
- **WHEN** an order reaches a new status (e.g., "Shipped")
- **THEN** the milestone is displayed with achievement unlock styling
- **AND** the timestamp of the status change is shown

#### Scenario: Timeline stages
- **WHEN** an order progresses through fulfillment
- **THEN** the timeline reflects stages: Order Placed, Processing, Shipped, Delivered
- **AND** each stage transition updates the visual timeline

### Requirement: Admin Order Management
The system SHALL provide administrators with tools to view all orders, filter by status, and update order status through the fulfillment lifecycle.

#### Scenario: Admin order list view
- **WHEN** an admin accesses the order management interface
- **THEN** all orders are listed with customer info, status, and total
- **AND** filters are available for order status and date range

#### Scenario: Admin status update
- **WHEN** an admin updates an order status
- **THEN** the new status is saved and timestamped
- **AND** the customer-facing timeline is updated
- **AND** an audit log entry is created

#### Scenario: Admin order search
- **WHEN** an admin searches for an order by number or customer email
- **THEN** matching orders are displayed
- **AND** the admin can access full order details
