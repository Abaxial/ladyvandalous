# Storefront Roadmap

A joyful journey from zero to a delightful shopping experience.

---

## Philosophy

This roadmap prioritizes:
1. **Quick wins first** - Get something working and feel the momentum
2. **Foundation before flourish** - Build solid ground, then add sparkle
3. **Parallel power** - Multiple agents can work simultaneously on independent pieces
4. **Joy sprinkles throughout** - Every group has something delightful

---

## Group A: The Foundation (Start Here)

*These can all be built in parallel. No dependencies on each other.*

### A1. Project Scaffolding
**Capability:** `project-setup`
**Status:** done
**Why first:** Can't build a house without laying the foundation!
**What:**
- FastAPI project structure with proper directory layout
- Next.js frontend with TypeScript configured
- Docker Compose for local PostgreSQL
- Environment configuration (.env.example)
- Basic health check endpoints

**Joy factor:** That satisfying feeling when `docker compose up` just works.

---

### A2. Database Schema & Models
**Capability:** `data-models`
**Status:** done
**Why first:** Everything else needs somewhere to live.
**What:**
- SQLAlchemy models for: Product, Category, User, Order, OrderItem, Cart, CartItem
- Alembic migrations setup
- Database connection pooling
- Seed data script (sample products to play with immediately)

**Joy factor:** Pre-loaded with whimsical sample products like "Mass-Produced Artisan Bread" and "Organic WiFi Crystals"

---

### A3. API Foundation
**Capability:** `api-core`
**Status:** done
**Why first:** Frontend needs something to talk to.
**What:**
- FastAPI router structure
- Pydantic schemas for request/response
- Error handling middleware
- CORS configuration
- OpenAPI documentation (auto-generated!)

**Joy factor:** Swagger UI that actually looks good and works perfectly.

---

### A4. Frontend Shell
**Capability:** `frontend-shell`
**Status:** done
**Why first:** Need a canvas to paint on.
**What:**
- Next.js App Router structure
- Tailwind CSS configuration
- Layout components (header, footer, container)
- Basic navigation
- Loading and error states

**Joy factor:** A beautiful blank canvas with a friendly "Coming Soon" placeholder that makes you smile.

---

## Group B: The Core Shopping Experience

*Requires Group A to be complete. These can all be built in parallel.*

### B1. Product Catalog
**Capability:** `product-catalog`
**Status:** tested
**Depends on:** A2, A3, A4
**What:**
- Product listing with pagination (up to 24 products per page)
- Product filtering by category, price range, and availability
- Product sorting by price, name, newest, and popularity
- Product search with name and description matching
- Product detail page with image gallery and stock status
- Category navigation with breadcrumbs

**Joy factor:**** 
- Satisfying "pop" animation when adding items
- Cart icon does a little wiggle
- Encouraging messages: "Great choice!" "Almost there!"

---

### B2. Shopping Cart
**Capability:** `shopping-cart`
**Status:** done
**Depends on:** A2, A3, A4
**What:**
- Cart state management (React Context + localStorage for guests)
- Add/remove/update quantities
- Cart persistence for logged-in users
- Cart drawer/sidebar component
- Cart icon with item count badge

**Joy factor:** 
- Satisfying "pop" animation when adding items
- Cart icon does a little wiggle
- Encouraging messages: "Great choice!" "Almost there!"

---

### B3. User Authentication
**Capability:** `user-auth`
**Status:** done
**Depends on:** A2, A3, A4
**What:**
- Email/password registration
- Login/logout
- JWT token management
- Password reset flow
- Protected route middleware

**Joy factor:** 
- Friendly welcome messages: "Welcome back, friend!"
- Password strength meter with encouraging feedback
- "You're in!" confirmation with confetti (subtle)

---

## Group C: The Money Part

*Requires Group B (at minimum B2 Shopping Cart). These depend on each other in sequence.*

### C1. Stripe Integration (do first in Group C)
**Capability:** `stripe-integration`
**Status:** pending
**Depends on:** B2
**What:**
- Stripe SDK configuration
- Payment Intent creation
- Stripe Elements integration (card form)
- Webhook endpoint for payment events
- Webhook signature verification

**Joy factor:** The secure feeling of knowing Stripe handles the scary stuff.

---

### C2. Checkout Flow (after C1)
**Capability:** `checkout`
**Status:** pending
**Depends on:** C1, B2, B3 (optional - guest checkout OK)
**What:**
- Checkout page with order summary
- Shipping address form
- Payment form (Stripe Elements)
- Order confirmation page
- Email confirmation (basic)

**Joy factor:**
- Progress indicator that celebrates each step
- "You did it!" celebration on success
- Beautiful receipt page worth screenshotting

---

### C3. Order Management (after C2)
**Capability:** `order-management`
**Status:** pending
**Depends on:** C2, B3
**What:**
- Order history page (for logged-in users)
- Order detail view
- Order status tracking
- Admin: order list and status updates

**Joy factor:**
- Visual order timeline
- Status updates feel like achievements
- "Your order is on an adventure!" tracking messages

---

## Group D: The Polish

*Requires Groups A-C complete. These can all be built in parallel.*

### D1. Admin Dashboard
**Capability:** `admin-dashboard`
**Status:** pending
**Depends on:** C3
**What:**
- Admin authentication (separate or role-based)
- Product CRUD interface
- Category management
- Order management interface
- Basic analytics (orders today, revenue)

**Joy factor:**
- Clean, calm interface (admins need zen)
- Quick actions that feel snappy
- Celebratory stats: "5 orders today!"

---

### D2. CMS Features
**Capability:** `content-management`
**Status:** done
**Depends on:** A4
**What:**
- Homepage hero section (editable headline, subheadline, CTA, background image)
- About page content management with publish tracking
- FAQ system with categories, sorting, and publishing controls
- Scheduled publishing for hero content
- Admin APIs for all content types

**Joy factor:**
- Live preview while editing
- "Published!" toast notification with flair
- Version history (undo regrets)

---

### D3. Image Management
**Capability:** `image-management`
**Status:** pending
**Depends on:** D1
**What:**
- Image upload to cloud storage (S3/Cloudinary)
- Automatic image optimization
- Multiple product images
- Image gallery component

**Joy factor:**
- Drag-and-drop uploads
- Instant preview
- Auto-cropping suggestions

---

### D4. Email Notifications
**Capability:** `email-notifications`
**Status:** pending
**Depends on:** C2, B3
**What:**
- Order confirmation emails
- Shipping notification emails
- Password reset emails
- Welcome email for new users

**Joy factor:**
- Beautiful HTML email templates
- Friendly, human-sounding copy
- Unsubscribe that actually works (trust builder)

---

## Group E: The Delight Layer

*Nice-to-haves that make the experience memorable. All parallel, do after D.*

### E1. Wishlist
**Capability:** `wishlist`
**Status:** pending
**Depends on:** B1, B3
**What:**
- Save products for later
- Wishlist page
- "Move to cart" action
- Share wishlist (optional)

**Joy factor:**
- Heart animation when saving
- "Still thinking about this?" gentle reminders
- "Great taste!" affirmations

---

### E2. Product Reviews
**Capability:** `product-reviews`
**Status:** pending
**Depends on:** B1, B3, C3
**What:**
- Star ratings
- Written reviews
- Review moderation
- Average rating display

**Joy factor:**
- Star rating picker that sparkles
- "Thanks for sharing!" acknowledgment
- Helpful/Not helpful voting

---

### E3. Discount Codes
**Capability:** `discount-codes`
**Status:** pending
**Depends on:** C2
**What:**
- Coupon code entry at checkout
- Percentage and fixed discounts
- Admin coupon management
- Usage limits and expiration

**Joy factor:**
- Satisfying "cha-ching!" when code applies
- Discount amount animates in
- "You saved $X!" celebration

---

### E4. Search & Discovery
**Capability:** `search-discovery`
**Status:** pending
**Depends on:** B1
**What:**
- Full-text search with typo tolerance
- Search suggestions/autocomplete
- "Customers also bought"
- Recently viewed products

**Joy factor:**
- Instant search results
- "Did you mean...?" that's actually helpful
- Discovery feels serendipitous

---

## Dependency Graph (Visual)

```
GROUP A (all parallel)
├── A1. Project Scaffolding
├── A2. Database Schema
├── A3. API Foundation  
└── A4. Frontend Shell
        │
        ▼
GROUP B (all parallel, needs A)
├── B1. Product Catalog
├── B2. Shopping Cart
└── B3. User Authentication
        │
        ▼
GROUP C (sequential)
C1. Stripe Integration
        │
        ▼
C2. Checkout Flow
        │
        ▼
C3. Order Management
        │
        ▼
GROUP D (all parallel, needs C)
├── D1. Admin Dashboard
├── D2. CMS Features
├── D3. Image Management
└── D4. Email Notifications
        │
        ▼
GROUP E (all parallel, nice-to-have)
├── E1. Wishlist
├── E2. Product Reviews
├── E3. Discount Codes
└── E4. Search & Discovery
```

---

## Quick Reference: Parallelization

| Group | Can Work In Parallel? | Prerequisites |
|-------|----------------------|---------------|
| A1-A4 | Yes, all 4 | None |
| B1-B3 | Yes, all 3 | Group A complete |
| C1 | No, do first | B2 |
| C2 | No, do second | C1 |
| C3 | No, do third | C2 |
| D1-D4 | Yes, all 4 | Group C complete |
| E1-E4 | Yes, all 4 | Group D complete |

---

## Success Metrics (The Feel-Good Numbers)

After each group, you should be able to:

- **After A:** Run the app locally, see a beautiful shell, hit API endpoints
- **After B:** Browse products, add to cart, create an account
- **After C:** Complete a real purchase with Stripe test mode
- **After D:** Manage products, see orders, update content
- **After E:** Full-featured store that delights customers

---

## Notes for Agents

- Each capability maps to `openspec/specs/{capability-name}/spec.md`
- Create change proposals for each capability you implement
- Run `openspec validate --strict` before marking work complete
- Prioritize working software over perfect documentation
- When in doubt, ship something small that works

---

*Remember: We're building something people will enjoy using. Every interaction is a chance to spark joy.*
