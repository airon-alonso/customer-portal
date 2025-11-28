# Customer Portal MVP

A full-stack customer portal for viewing bookings, attachments, and communicating with service providers. Built with Next.js frontend and Express.js backend, with optional ServiceM8 integration.

## Features

- Login with email and phone number
- View list of bookings
- Access booking details and attachments
- Send and receive messages (persisted to backend)
- Real ServiceM8 API integration (optional)

## Quick Start

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Setup Instructions

1. **Clone/Navigate to the project**
   ```bash
   cd customer-portal
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Configure Backend Environment** (optional - for ServiceM8 integration)
   ```bash
   cp .env.example .env
   # Edit .env and add your SERVICEM8_API_KEY if you have one
   ```

4. **Start Backend Server**
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:3001`

5. **Install Frontend Dependencies** (in a new terminal)
   ```bash
   cd frontend
   npm install
   ```

6. **Start Frontend Development Server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

## Demo Login

Use these credentials to test the application:

- **Email:** demo@example.com
- **Phone:** 555-1234

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email and phone
- `POST /api/auth/logout` - End session
- `GET /api/auth/verify` - Verify current session

### Bookings
- `GET /api/bookings` - List all customer bookings
- `GET /api/bookings/:id` - Get booking details
- `GET /api/bookings/:id/attachments` - Get booking attachments

### Messages
- `GET /api/messages/booking/:id` - Get messages for a booking
- `POST /api/messages/booking/:id` - Send a new message

### System
- `GET /api/health` - Health check
- `GET /api/servicem8/status` - ServiceM8 connection status

## ServiceM8 Integration

To enable real ServiceM8 data:

1. Get your API key from ServiceM8 Settings > Add-ons > API
2. Add to `backend/.env`:
   ```
   SERVICEM8_API_KEY=your_api_key_here
   ```
3. Restart the backend server

When configured, the portal will:
- Fetch real jobs from ServiceM8 matching the customer's email
- Display ServiceM8 attachments
- Post customer messages as job activity notes

## Project Structure

```
customer-portal/
├── backend/              # Express.js API
│   ├── src/
│   │   ├── index.js      # Entry point
│   │   ├── database.js   # JSON file storage
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Auth middleware
│   │   └── services/     # ServiceM8 client
│   └── data/             # JSON database file
│
├── frontend/             # Next.js app
│   └── src/
│       ├── app/          # Pages (App Router)
│       └── lib/          # API client
│
├── TECH_NOTES.md         # Technical documentation
└── README.md             # This file
```

## Tech Stack

- **Frontend:** Next.js 14, React 18, TypeScript
- **Backend:** Express.js, Node.js
- **Database:** JSON file storage (portable, no native dependencies)
- **External API:** ServiceM8 REST API

## Development Notes

- Database is created automatically in `backend/data/database.json`
- Demo data is seeded on first run if database is empty
- Frontend uses client-side rendering with session stored in localStorage
- CORS is configured for localhost:3000

## Troubleshooting

**Backend won't start**
- Ensure Node.js 18+ is installed
- Check that port 3001 is not in use

**Frontend can't connect to API**
- Ensure backend is running on port 3001
- Check browser console for CORS errors
- Verify `NEXT_PUBLIC_API_URL` if customized

**ServiceM8 not connecting**
- Verify API key is correct in `.env`
- Check API key permissions in ServiceM8 settings
- Review server console for error messages
