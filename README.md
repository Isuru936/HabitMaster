
# HabitLoop - AI-Powered Habit Tracking Platform

A comprehensive AI-powered habit tracking application with personalized coaching, email notifications, ML predictions, and advanced analytics.

## 🚀 Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd habitloop-monorepo

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration (see Environment Setup below)

# Initialize database
npm run db:push

# Start development servers
npm run dev
```

Access your application:
- **Frontend**: http://localhost:5173 (Vite dev server)
- **Backend API**: http://localhost:5000 (Express server)
- **Full App**: http://localhost:5000 (served through Express)

## 📋 Prerequisites

- **Node.js**: 18+ and npm 9+
- **Database**: PostgreSQL 14+ or Supabase account
- **Git**: For version control

## 🛠️ Environment Setup

### 1. Database Configuration (Choose One)

#### Option A: Supabase (Recommended for Cloud)
1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Go to Settings → Database
4. Copy connection string

#### Option B: Local PostgreSQL
```bash
# Install PostgreSQL
# Windows: Download from postgresql.org
# macOS: brew install postgresql
# Linux: sudo apt install postgresql

# Create database
createdb habitloop_dev
```

#### Option C: Docker PostgreSQL
```bash
docker run --name habitloop-db \
  -e POSTGRES_DB=habitloop_dev \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:14
```

### 2. Environment Variables

Create `.env` file in project root:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/habitloop_dev"
# OR for Supabase:
# DATABASE_URL="postgresql://postgres:your_password@db.project_id.supabase.co:5432/postgres"

# PostgreSQL Connection Details (for drizzle-kit)
PGHOST="localhost"
PGPORT="5432"
PGUSER="username"
PGPASSWORD="password"
PGDATABASE="habitloop_dev"

# Supabase Configuration
SUPABASE_URL="https://your_project_id.supabase.co"
SUPABASE_ANON_KEY="your_supabase_anon_key"

# Session Security
SESSION_SECRET="your-super-secure-session-secret-minimum-32-characters"

# AI Services (Optional but Recommended)
OPENAI_API_KEY="sk-your-openai-api-key"
ANTHROPIC_API_KEY="sk-ant-your-anthropic-api-key"

# Gmail Integration (Optional)
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"

# Application Settings
NODE_ENV="development"
PORT="5000"
```

### 3. Database Initialization

The application uses Drizzle ORM with PostgreSQL. Initialize your database:

```bash
# Push schema to database (creates all tables)
npm run db:push
```

**Database Schema Created:**
- `sessions` - User session storage
- `users` - User accounts and profiles
- `habits` - Personal habits
- `habit_completions` - Daily completion tracking
- `streaks` - Habit streak calculations
- `ai_insights` - AI-generated insights
- `coaching_messages` - Personalized coaching content

## 🏗️ Project Structure

```
HabitLoop/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts (Auth, etc.)
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utility functions
│   └── package.json
├── server/                 # Express backend
│   ├── routes/             # API route modules
│   │   ├── authRoutes.ts   # Authentication endpoints
│   │   ├── habitRoutes.ts  # Habit management
│   │   ├── aiRoutes.ts     # AI coaching & insights
│   │   ├── mlPredictionRoutes.ts # ML predictions
│   │   ├── emailRoutes.ts  # Gmail integration
│   │   ├── analyticsRoutes.ts # Analytics & stats
│   │   └── adminRoutes.ts  # Admin functions
│   ├── ml/                 # Machine learning models
│   ├── coachingEngine.ts   # AI coaching logic
│   ├── emailService.ts     # Email integration
│   ├── storage.ts          # Database operations
│   └── package.json
├── shared/                 # Shared types and schemas
│   └── schema.ts           # Database schema (Drizzle)
└── package.json            # Root monorepo config
```

## 🔌 API Endpoints Reference

### Authentication Endpoints
```http
GET  /api/auth/user         # Get current user profile
POST /api/auth/signin       # Sign in with email/password
POST /api/auth/signup       # Create new account
POST /api/auth/signout      # Sign out user
GET  /api/auth/google       # Google OAuth login
```

### Habit Management
```http
GET    /api/habits          # Get user's habits
POST   /api/habits          # Create new habit
PUT    /api/habits/:id      # Update habit
DELETE /api/habits/:id      # Delete habit
GET    /api/habits/:id/completions # Get habit completions
POST   /api/habits/:id/complete    # Mark habit complete
DELETE /api/habits/:id/complete/:date # Remove completion
```

### AI Coaching & Insights
```http
GET  /api/ai/insights       # Get AI-generated insights
POST /api/ai/insights/generate # Generate new insight
PUT  /api/ai/insights/:id/read # Mark insight as read
GET  /api/ai/coaching/messages # Get coaching messages
POST /api/ai/coaching/generate # Generate coaching message
POST /api/ai/coach/ask      # Ask coach a question
```

### ML Predictions
```http
GET  /api/ml/predictions    # Get habit predictions
POST /api/ml/predict        # Generate prediction
GET  /api/ml/recommendations # Get habit recommendations
POST /api/ml/feedback       # Submit prediction feedback
```

### Email Integration
```http
GET  /api/email/status      # Check Gmail connection
POST /api/email/connect     # Start Gmail OAuth
GET  /api/email/callback    # Gmail OAuth callback
GET  /api/email/settings    # Get email preferences
PUT  /api/email/settings    # Update email preferences
POST /api/email/test        # Send test email
```

### Analytics & Statistics
```http
GET /api/analytics/overview # Dashboard statistics
GET /api/analytics/habits/:id # Individual habit analytics
GET /api/analytics/streaks  # Streak analytics
GET /api/analytics/trends   # Trend analysis
```

### Guest & Health
```http
POST /api/guest/create      # Create guest session
GET  /api/health           # Health check endpoint
GET  /api/admin/stats      # Admin statistics (auth required)
```

## 🚀 Development Scripts

```bash
# Development
npm run dev                 # Start both frontend and backend
npm run dev:client          # Start frontend only (port 5173)
npm run dev:server          # Start backend only (port 5000)

# Database
npm run db:push             # Push schema changes to database

# Testing
npm run test                # Run all tests
npm run test:client         # Frontend tests only
npm run test:server         # Backend tests only
npm run test:watch          # Watch mode

# Linting
npm run lint                # Lint all code
npm run lint:fix            # Fix linting issues

# Production
npm run build               # Build for production
npm run start               # Start production server
```

## 🔧 External Service Setup

### Supabase Setup
1. Create project at [supabase.com](https://supabase.com)
2. Get URL and anon key from Settings → API
3. Add to `.env` as `SUPABASE_URL` and `SUPABASE_ANON_KEY`
4. Enable authentication providers in Authentication → Providers

### OpenAI Integration
1. Create account at [openai.com](https://openai.com)
2. Generate API key from API keys section
3. Add to `.env` as `OPENAI_API_KEY`

### Gmail Integration
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create project and enable Gmail API
3. Create OAuth 2.0 credentials
4. Add authorized redirect URI: `http://localhost:5000/api/email/callback`
5. Add Client ID and Secret to `.env`

### Anthropic Integration (Alternative AI)
1. Create account at [anthropic.com](https://anthropic.com)
2. Generate API key
3. Add to `.env` as `ANTHROPIC_API_KEY`

## 🖥️ Local Development Guide

### Running on Your PC

1. **Clone and Setup**
   ```bash
   git clone <your-repo-url>
   cd habitloop-monorepo
   npm install
   ```

2. **Database Setup**
   - Use Supabase (recommended) or local PostgreSQL
   - Update `.env` with your database credentials

3. **Start Development**
   ```bash
   npm run dev
   ```
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000
   - Full App: http://localhost:5000

4. **Connect to Supabase**
   - Create Supabase project
   - Add connection string to `DATABASE_URL`
   - Add Supabase URL and key to `.env`

### Authentication Flow
- Local development uses simplified auth
- Supabase handles user management in production
- Gmail OAuth for email integration
- Session-based authentication with PostgreSQL storage

## 🐛 Troubleshooting

### Common Issues

**Module Resolution Errors**
```bash
# Clear node_modules and reinstall
npm run clean
npm install
```

**Database Connection Issues**
```bash
# Check database is running
# For local PostgreSQL:
brew services list | grep postgresql

# For Docker:
docker ps | grep postgres

# Test connection
npm run db:push
```

**Port Already in Use**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or use different port in .env
PORT=5001
```

**TypeScript Errors**
```bash
# Check TypeScript configuration
npx tsc --noEmit

# Clear build cache
rm -rf dist/ .vite/
```

### Development vs Production

**Local Development:**
- Auto-creates demo user for testing
- Uses local session storage
- Hot reload enabled
- Detailed error messages

**Production (Replit):**
- Full authentication required
- Secure session management
- Optimized builds
- Error logging

## 🔐 Security Notes

- Never commit `.env` files
- Use strong `SESSION_SECRET` (32+ characters)
- Rotate API keys regularly
- Enable 2FA on external services
- Review OAuth redirect URIs

## 📊 Key Features

- **Habit Tracking**: Create, manage, and track daily habits
- **AI Coaching**: Personalized guidance and insights using OpenAI/Anthropic
- **ML Predictions**: Machine learning-driven success predictions
- **Email Integration**: Gmail notifications and reminders
- **Analytics Dashboard**: Detailed progress tracking and trends
- **Streak Tracking**: Monitor consistency and build momentum
- **Guest Mode**: Try without account creation
- **Responsive Design**: Works on desktop and mobile

## 🚀 Deployment on Replit

1. **Environment Setup**
   - Add all environment variables in Secrets
   - Ensure `DATABASE_URL` points to your database

2. **Database Migration**
   ```bash
   npm run db:push
   ```

3. **Build and Deploy**
   ```bash
   npm run build
   npm start
   ```

Your HabitLoop application will be live at your Replit URL!

## 📞 Support

For issues or questions:
1. Check this README first
2. Review the troubleshooting section
3. Check the API endpoints reference
4. Ensure all environment variables are set correctly
#   H a b i t M a s t e r  
 