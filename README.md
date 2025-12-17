# Momentoooo React + Node.js

Full-stack cryptographic challenge platform.

## Project Structure

```
momentoooo-react/
├── frontend/          # Next.js 14 + React + TypeScript + Tailwind
├── backend/           # Express.js + Prisma + TypeScript
└── README.md
```

## Quick Start

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your database and M-Pesa credentials

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Start development server
npm run dev
```

### Frontend Setup

```bash
cd frontend

# Install dependencies (already done by create-next-app)
npm install

# Start development server
npm run dev
```

### Access

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Prisma Studio:** `npx prisma studio` (in backend folder)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, React, TypeScript, Tailwind CSS |
| Backend | Express.js, TypeScript, Prisma ORM |
| Database | PostgreSQL |
| Auth | Passport.js, JWT |
| Payments | M-Pesa Daraja API, Stripe |
| Real-time | Socket.io |

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Challenges
- `GET /api/challenges` - List challenges
- `GET /api/challenges/:id` - Get challenge
- `POST /api/challenges/:id/submit` - Submit flag

### Marketplace
- `GET /api/marketplace/products` - List products
- `POST /api/marketplace/checkout/:id` - Checkout with M-Pesa
- `GET /api/marketplace/orders` - User orders

## Mobile (APK)

To build an APK using Capacitor:

```bash
cd frontend
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init
npx cap add android
npm run build
npx cap sync
npx cap build android
```
