# Customer Portal MVP - Technical Notes

## What Was Built

A full-stack Customer Portal proof-of-concept enabling customers to:

1. **Authentication** - Login using email and phone number
2. **Bookings List** - View all bookings associated with their account
3. **Booking Details** - Access detailed information for specific bookings
4. **File Attachments** - View file attachments associated with bookings
5. **Messaging** - Send and view messages related to bookings (persisted to backend)

### Architecture

```
customer-portal/
├── backend/           # Express.js API server
│   ├── src/
│   │   ├── index.js           # Main entry point
│   │   ├── database.js        # JSON file storage & seeding
│   │   ├── routes/            # API endpoints
│   │   │   ├── auth.js        # Authentication
│   │   │   ├── bookings.js    # Bookings CRUD
│   │   │   └── messages.js    # Messaging
│   │   ├── middleware/
│   │   │   └── auth.js        # Session validation
│   │   └── services/
│   │       └── servicem8.js   # ServiceM8 API client
│   └── data/                  # JSON database storage
│
└── frontend/          # Next.js application
    └── src/
        ├── app/               # App Router pages
        │   ├── page.tsx       # Login page
        │   ├── dashboard/     # Bookings list
        │   └── booking/[id]/  # Booking details
        └── lib/
            └── api.ts         # API client
```

## Reasoning Behind Approach

### Technology Choices

1. **Express.js Backend**
   - Lightweight and fast for MVP development
   - Excellent ecosystem for REST APIs
   - Easy ServiceM8 integration via axios

2. **Next.js Frontend**
   - Modern React framework with App Router
   - Built-in routing and TypeScript support
   - Easy deployment to Vercel or similar platforms

3. **JSON File Persistence**
   - Zero configuration, no native dependencies
   - Perfect for POC/MVP - portable across all platforms
   - Easily replaceable with PostgreSQL/MySQL in production

4. **Session-based Authentication**
   - Simple implementation for MVP
   - Stored in database with expiration
   - Easily upgradeable to JWT or OAuth

### ServiceM8 Integration

The ServiceM8 integration is implemented with a **hybrid approach**:
- Demo data is seeded locally for testing without API credentials
- When `SERVICEM8_API_KEY` is configured, real API calls are made
- Local and ServiceM8 data are merged, allowing gradual migration

Implemented ServiceM8 API endpoints:
- `GET /Client.json` - Find customer by email
- `GET /Job.json` - List jobs for a client
- `GET /Job/{uuid}.json` - Get specific job details
- `GET /Attachment.json` - Get job attachments
- `GET /JobActivity.json` - Get job notes/messages
- `POST /JobActivity.json` - Add customer message as job note

## Assumptions Made

1. **Authentication Model**
   - Email + phone number is sufficient for customer identification
   - No password required (similar to magic link patterns)
   - Sessions expire after 24 hours

2. **Data Model**
   - One customer can have multiple bookings
   - Bookings can have multiple attachments and messages
   - Messages are simple text without file attachments

3. **ServiceM8 Mapping**
   - ServiceM8 "Jobs" map to "Bookings" in the portal
   - ServiceM8 "Clients" map to "Customers"
   - Job activity notes can be used for messaging

4. **Security**
   - MVP scope - basic session validation only
   - No rate limiting implemented
   - CORS configured for localhost development

## Potential Improvements

### Short-term Enhancements
1. **Real-time messaging** - WebSocket support for live message updates
2. **Email notifications** - Notify customers of new messages/status changes
3. **File upload** - Allow customers to upload attachments
4. **Password authentication** - Add optional password for enhanced security

### Medium-term Improvements
1. **OAuth integration** - Google/Microsoft login support
2. **Booking creation** - Allow customers to request new bookings
3. **Payment integration** - View invoices, make payments
4. **Push notifications** - Mobile-friendly notifications

### Production Readiness
1. **Database migration** - Move to PostgreSQL for scalability
2. **Authentication upgrade** - Implement JWT with refresh tokens
3. **API rate limiting** - Prevent abuse
4. **Comprehensive logging** - Add structured logging with correlation IDs
5. **Error tracking** - Integrate Sentry or similar
6. **Testing** - Add unit tests, integration tests, E2E tests
7. **CI/CD pipeline** - Automated testing and deployment
8. **Container deployment** - Docker + Kubernetes ready

## How AI Assisted Workflow

Claude Code was used throughout development to:

1. **Architecture Design** - Structured the project layout, defined API contracts, and established database schema based on requirements

2. **Code Generation** - Generated boilerplate code for Express routes, React components, API client, and database setup

3. **ServiceM8 Integration** - Designed the hybrid approach for mixing local and ServiceM8 data, implemented proper error handling for API calls

4. **UI Implementation** - Created responsive CSS styles and React components following the minimal functionality-first approach

5. **Documentation** - Generated this technical notes document and inline code comments

6. **Best Practices** - Applied separation of concerns, proper error handling, and TypeScript types throughout the codebase

The AI-assisted approach enabled rapid prototyping while maintaining code quality and documentation standards appropriate for a production-ready POC.

## Demo Credentials

For testing without ServiceM8 API configuration:
- **Email:** demo@example.com
- **Phone:** 555-1234

This creates a session with pre-seeded booking data.
