# Capability: User Authentication

## Purpose
Enables secure user registration, login, logout, and password management using JWT-based authentication.

## Requirements

### Requirement: User Registration
The system SHALL allow new users to create accounts with email, password, and optional profile information.

#### Scenario: Successful registration
- **WHEN** a user submits valid registration details
- **THEN** the system creates the account and displays: "Welcome to the family! Your account is ready."

#### Scenario: Duplicate email rejection
- **WHEN** a user attempts to register with an existing email
- **THEN** the system displays: "Looks like you already have an account! Would you like to sign in instead?"

#### Scenario: Password strength feedback
- **WHEN** a user types their password during registration
- **THEN** the system displays real-time strength feedback with encouraging messages: "Getting stronger!", "Now that's a solid password!"

#### Scenario: Invalid email format
- **WHEN** a user enters an invalid email format
- **THEN** the system displays a helpful hint about the expected format

### Requirement: User Login
The system SHALL authenticate users with email and password, returning a JWT token upon success.

#### Scenario: Successful login
- **WHEN** a user provides valid credentials
- **THEN** the system issues a JWT token and displays: "Great to see you again!" with the user's first name

#### Scenario: Invalid credentials
- **WHEN** a user provides incorrect email or password
- **THEN** the system displays: "Those details don't match our records. Want to reset your password?"

#### Scenario: Account locked after failed attempts
- **WHEN** a user fails login 5 times within 15 minutes
- **THEN** the system temporarily locks the account and offers password reset

### Requirement: User Logout
The system SHALL allow users to securely end their session and invalidate their current token.

#### Scenario: Manual logout
- **WHEN** a user clicks the logout button
- **THEN** the system invalidates the session and displays: "See you soon! Your cart will be waiting."

#### Scenario: Logout from all devices
- **WHEN** a user selects "Sign out everywhere"
- **THEN** the system invalidates all active sessions for that user

### Requirement: JWT Token Management
The system SHALL issue, validate, and refresh JWT tokens with appropriate expiration and security measures.

#### Scenario: Token issuance
- **WHEN** a user successfully authenticates
- **THEN** the system issues an access token (15 min expiry) and refresh token (7 day expiry)

#### Scenario: Token refresh
- **WHEN** an access token expires and a valid refresh token exists
- **THEN** the system silently issues a new access token without user intervention

#### Scenario: Invalid token rejection
- **WHEN** a request contains an expired or tampered token
- **THEN** the system returns 401 Unauthorized and prompts re-authentication

#### Scenario: Token revocation
- **WHEN** a user changes their password or logs out
- **THEN** all existing tokens for that user are invalidated

### Requirement: Password Reset
The system SHALL allow users to securely reset their password via email verification.

#### Scenario: Request password reset
- **WHEN** a user requests a password reset
- **THEN** the system sends a reset email with a time-limited link (1 hour expiry) and confirms: "Check your inbox! We've sent you a reset link."

#### Scenario: Complete password reset
- **WHEN** a user submits a new password via valid reset link
- **THEN** the system updates the password, invalidates all sessions, and displays: "Password updated! You're all set to sign in."

#### Scenario: Expired reset link
- **WHEN** a user clicks an expired reset link
- **THEN** the system displays: "This link has expired. No worries, we can send you a fresh one!"

#### Scenario: Password reset for unknown email
- **WHEN** a reset is requested for an unregistered email
- **THEN** the system displays the same success message (to prevent email enumeration) but sends no email
