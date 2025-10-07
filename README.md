# Team Todo Management System

A full-stack team collaboration application built with NestJS, React, TypeScript, and real-time WebSocket functionality.

## Features

- 🔐 JWT-based authentication and authorization
- 👥 Team and user management
- ✅ Full CRUD operations for todo tasks
- 📅 Task assignment and due dates
- 🔄 Real-time collaboration with WebSocket
- 🤖 AI-powered smart task prioritization (FREE AI options available!)
- 📱 Responsive Material-UI interface
- 🧪 Comprehensive testing with Jest and RTL

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- Git

### Setup Instructions

#### Option 1: Full Docker Setup (Recommended for Production)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd feedwell
   ```

2. **Setup environment files**
   ```bash
   ./setup-env.sh
   ```

3. **Start the application**
   ```bash
   docker-compose up --build
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Database: localhost:5432

#### Option 2: Local Development Setup (Recommended for Development)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd feedwell
   ```

2. **Setup environment files**
   ```bash
   ./setup-env.sh
   ```

3. **Start local development**
   ```bash
   ./start-local-dev.sh
   ```

4. **Start backend and frontend separately**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run start:dev
   
   # Terminal 2 - Frontend
   cd frontend
   npm start
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Database: localhost:5432 (Docker only)

### Demo Credentials

**Admin User:**
- Email: admin@feedwell.com
- Password: admin123

**Team Member:**
- Email: user@feedwell.com
- Password: user123

**Test Team:**
- Name: "Development Team"
- Code: "DEV2024"

## Technology Stack

### Backend
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT tokens
- **Real-time**: WebSocket (Socket.IO)
- **AI Integration**: Multiple FREE AI options (Gemini, Groq, Ollama) + OpenAI

### Frontend
- **Framework**: React 18 with TypeScript
- **State Management**: Redux Toolkit
- **UI Library**: Material-UI (MUI)
- **Real-time**: Socket.IO client
- **Testing**: React Testing Library

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database**: PostgreSQL 15
- **Testing**: Jest for backend, RTL for frontend

## API Documentation

### Authentication Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh JWT token

### Team Endpoints
- `GET /teams` - Get user's teams
- `POST /teams` - Create new team
- `POST /teams/:id/join` - Join team by code
- `POST /teams/:id/members` - Add member to team

### Todo Endpoints
- `GET /todos` - Get user's todos
- `POST /todos` - Create new todo
- `PUT /todos/:id` - Update todo
- `DELETE /todos/:id` - Delete todo
- `POST /todos/:id/assign` - Assign todo to user

### AI Endpoints
- `POST /ai/prioritize` - Get AI-powered task prioritization

## AI Feature: Smart Task Prioritization

The application includes an AI-powered feature that analyzes task descriptions and automatically suggests priority levels and optimal scheduling. This feature:

- Analyzes task complexity and urgency
- Considers team workload and deadlines
- Provides intelligent task ordering
- Suggests optimal time allocation

## Development

### Local Development Setup

1. **Backend Development**
   ```bash
   cd backend
   npm install
   npm run start:dev
   ```

2. **Frontend Development**
   ```bash
   cd frontend
   npm install
   npm start
   ```

3. **Database Setup**
   ```bash
   # Run migrations
   npm run migration:run
   
   # Seed data
   npm run seed
   ```

### Testing

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# E2E tests
npm run test:e2e
```

## Project Structure

```
feedwell/
├── backend/                 # NestJS backend
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── teams/          # Team management
│   │   ├── todos/          # Todo CRUD operations
│   │   ├── ai/             # AI integration
│   │   └── websocket/      # Real-time features
│   ├── test/               # Backend tests
│   └── Dockerfile
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── store/          # Redux store
│   │   ├── services/       # API services
│   │   └── __tests__/      # Frontend tests
│   └── Dockerfile
├── database/               # Database scripts
└── docker-compose.yml      # Docker configuration
```

## Security Features

- JWT-based authentication with refresh tokens
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Rate limiting on API endpoints
- SQL injection prevention with TypeORM

## Performance Considerations

- Database indexing on frequently queried fields
- WebSocket connection pooling
- Redux state normalization
- React component memoization
- Lazy loading for large datasets

## AI Features (FREE Options!)

This project includes AI-powered features with **completely FREE** alternatives:

### 🤖 Available AI Features:
1. **Smart Task Prioritization** - AI analyzes tasks and suggests priority, duration, and deadlines
2. **Team Workload Analysis** - AI analyzes team distribution and identifies bottlenecks

### 🆓 Free AI Providers:
- **Google Gemini** (Recommended) - No credit card, 60 req/min free
- **Groq** - Fast inference, free tier
- **Hugging Face** - Open source models
- **Ollama** - Local/offline, 100% private

### 📚 Documentation:
- **[AI_FREE_OPTIONS.md](AI_FREE_OPTIONS.md)** - Quick start guide for free AI
- **[FREE_AI_SETUP.md](FREE_AI_SETUP.md)** - Detailed setup instructions
- **[AI_FEATURES.md](AI_FEATURES.md)** - Complete AI features documentation

### 🚀 Quick Start (5 minutes):
```bash
# 1. Get free Gemini API key (no credit card!)
# Visit: https://makersuite.google.com/app/apikey

# 2. Add to backend/.env:
GEMINI_API_KEY=your-key-here
AI_PROVIDER=gemini

# 3. Test it!
./test-ai-features.sh
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

MIT License - see LICENSE file for details
