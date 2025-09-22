# Train Booking App

A modern web application for booking train tickets with real-time updates, user authentication, and responsive design. Built with React, TypeScript, Tailwind CSS, Firebase Auth, and Supabase.

## Features

- 🚂 **Train Search & Booking**: Search for available trains, book tickets, and manage reservations
- 🔐 **User Authentication**: Secure user registration and login with Firebase Auth
- 📱 **Responsive Design**: Mobile-first design using Tailwind CSS and ShadCN components
- ⚡ **Real-time Updates**: Live train status, delays, and platform changes
- 💳 **Secure Payments**: Integrated payment processing for ticket purchases
- 📊 **User Dashboard**: Manage bookings, view history, and update profile
- 🌐 **Modern Tech Stack**: React 18, TypeScript, Vite, Hono API, Zustand state management

## Tech Stack

### Frontend
- **React 18** with Vite for fast development
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **ShadCN UI** components for consistent design
- **React Router** for navigation
- **React Query** for data fetching
- **Zustand** for state management

### Backend
- **Hono** for API framework
- **Supabase** for PostgreSQL database
- **Firebase Auth** for authentication
- **Zod** for validation

### Development Tools
- **ESLint** and **Prettier** for code quality
- **pnpm** for package management
- **Vitest** for testing

## Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm
- Supabase account and project
- Firebase project

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd train-booking-app
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory with the following variables:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your_app_id

# Supabase Configuration
VITE_SUPABASE_URL=https://your_project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# API Configuration
VITE_API_BASE_URL=http://localhost:8000
```

### 4. Database Setup

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Run the SQL script from `database/schema.sql`
4. This will create all necessary tables, indexes, and security policies

### 5. Firebase Setup

1. Create a new Firebase project
2. Enable Authentication with Email/Password
3. Get your Firebase configuration from Project Settings
4. Add the configuration to your `.env` file

### 6. Start Development Servers

#### Frontend (Port 3000)
```bash
pnpm dev
```

#### Backend API (Port 8000)
```bash
pnpm api:dev
```

## Project Structure

```
src/
├── api/                 # Hono API backend
│   ├── routes/         # API route handlers
│   ├── middleware/     # Authentication middleware
│   └── index.ts        # Main API server
├── components/         # React components
│   ├── ui/            # Reusable UI components
│   ├── auth/          # Authentication components
│   └── layout/        # Layout components
├── lib/               # Utility libraries
│   ├── firebase.ts    # Firebase configuration
│   ├── supabase.ts    # Supabase client
│   ├── config.ts      # Environment config
│   └── utils.ts       # Utility functions
├── pages/             # Page components
├── stores/            # Zustand state stores
├── types/             # TypeScript type definitions
└── hooks/             # Custom React hooks
```

## API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile
- `PUT /auth/profile` - Update user profile

### Trains
- `POST /trains/search` - Search available trains
- `GET /trains` - Get all trains
- `GET /trains/:id` - Get train details
- `GET /trains/:id/schedule` - Get train schedule

### Bookings
- `POST /bookings` - Create new booking
- `GET /bookings` - Get user bookings
- `PUT /bookings/:id` - Update booking
- `DELETE /bookings/:id` - Cancel booking
- `POST /bookings/:id/pay` - Process payment

### Stations
- `GET /stations` - Get all stations
- `POST /stations/search` - Search stations
- `GET /stations/:id` - Get station details

### Real-time Updates
- `GET /realtime/status` - Get train status
- `GET /realtime/updates/:scheduleId` - Get train updates
- `GET /realtime/subscribe` - Subscribe to updates

## Database Schema

The application uses the following main tables:
- `users` - User profiles and authentication data
- `stations` - Station information
- `trains` - Train metadata
- `routes` - Route definitions
- `schedules` - Train schedules
- `bookings` - User reservations
- `passengers` - Passenger details
- `payments` - Payment records
- `train_updates` - Real-time updates

## Development

### Code Quality
```bash
# Lint code
pnpm lint

# Format code
pnpm format
```

### Building
```bash
# Build frontend
pnpm build

# Build API
pnpm api:build
```

### Testing
```bash
# Run tests
pnpm test
```

## Deployment

### Frontend
The frontend can be deployed to any static hosting service:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

### Backend
The Hono API can be deployed to:
- Vercel
- Netlify Functions
- AWS Lambda
- Railway
- Render

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue on GitHub or contact the development team.

## Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced search filters
- [ ] Seat selection
- [ ] Multi-language support
- [ ] Push notifications
- [ ] Social login options
- [ ] Booking reminders
- [ ] Loyalty program
- [ ] Group bookings
- [ ] International routes
