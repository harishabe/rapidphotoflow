# RapidPhotoFlow Backend API

High-performance Node.js Fastify API with PostgreSQL and AI-powered image classification.

## 🚀 Quick Start (No Docker Needed!)

### Prerequisites
- Node.js 20+
- PostgreSQL 14+
- Redis (optional - for async queues)

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```sql
CREATE DATABASE "rapidphotoflow-db";
```

### 3. Create `.env` File
```env
# Required
OPENAI_API_KEY=sk-your-key-here

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rapidphotoflow-db
DB_USER=postgres
DB_PASSWORD=your-password

# Server
JWT_SECRET=your-secret-key
PORT=3000
CORS_ORIGIN=http://localhost:5173

# Optional: Redis (DISABLED by default)
# Uncomment both lines ONLY if you have Redis:
# ENABLE_REDIS=true
# REDIS_URL=redis://localhost:6379
```

### 4. Start Server
```bash
npm run dev
```

That's it! Server runs on http://localhost:3000

## 📚 Full Setup Guide

See [SETUP.md](./SETUP.md) for detailed instructions.

---

## 🚀 Local Development

### Prerequisites

- **Node.js** 20+ (with npm)
- **PostgreSQL** 14+
- **Redis** 7+ (for background queues)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Setup Database

1. Install PostgreSQL: https://www.postgresql.org/download/
2. Create database:
```sql
CREATE DATABASE "rapidphotoflow-db";
```

### Step 3: Setup Redis

**Windows (using WSL2):**
```bash
# In WSL2
sudo apt-get update
sudo apt-get install redis-server
redis-server --port 6379
```

**Or use Memurai (Redis for Windows):**
Download from: https://www.memurai.com/get-memurai

### Step 4: Configure Environment

Create a `.env` file in the project root:

```env
# OpenAI API Key (required for AI classification)
OPENAI_API_KEY=sk-your-openai-api-key

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rapidphotoflow-db
DB_USER=postgres
DB_PASSWORD=your-password

# Redis (for background job queues)
REDIS_URL=redis://localhost:6379
ENABLE_CLASSIFICATION=true

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Server
PORT=3000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:5173
```

### Step 5: Run Database Migrations

The app automatically syncs models on startup, or you can seed demo data:

```bash
npm run seed
```

### Step 6: Start the Server

```bash
# Development mode (with hot-reload)
npm run dev

# Production mode
npm run build
npm start
```

### Access Points

| Service | URL |
|---------|-----|
| API | http://localhost:3000/api |
| Swagger Docs | http://localhost:3000/api/docs |
| Health Check | http://localhost:3000/health |

---

---

## 📁 Project Structure

```
src/
├── config/                 # Configuration
│   ├── database.ts         # Sequelize connection
│   └── env.ts              # Environment variables
│
├── features/               # Feature modules
│   ├── auth/               # Authentication
│   ├── users/              # User management
│   ├── photos/             # Photo management
│   ├── uploads/            # High-performance uploads
│   └── classification/     # AI Classification (OpenAI Vision)
│       ├── ai/             # OpenAI Vision service
│       ├── queue/          # BullMQ job queue
│       └── ...
│
├── shared/                 # Shared utilities
│   └── middleware/
│       ├── auth.ts         # JWT authentication
│       └── error-handler.ts
│
└── index.ts                # Entry point
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/auth/profile` | Get current user profile |

### Photos
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/photos/my-photos` | Get user's photos |
| GET | `/api/v1/photos/:id` | Get photo by ID |
| DELETE | `/api/v1/photos/:id` | Delete photo |

### Uploads
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/uploads/single` | Upload single image |
| POST | `/api/v1/uploads/batch` | Batch upload (1000+ images) |
| GET | `/api/v1/uploads/stats` | Get upload queue stats |

### AI Classification
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/classification/classify` | Classify single photo |
| POST | `/api/v1/classification/batch` | Batch classify photos |
| POST | `/api/v1/classification/classify-all` | Classify all unclassified |
| GET | `/api/v1/classification/stats` | Get classification stats |
| GET | `/api/v1/classification/:photoId` | Get classification result |

---

## 🚀 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Development server (works with or without Redis) |
| `npm run build` | Build TypeScript for production |
| `npm start` | Start production server |
| `npm run seed` | Seed database with demo data |
| `npm run check:redis` | Check if Redis is available (optional) |

---

## 🧪 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@rapidphotoflow.com | Admin@123 |
| User | user@rapidphotoflow.com | User@123 |

---

## 🤖 AI Classification Categories

The AI can classify images into these categories:

| Category | Emoji | Description |
|----------|-------|-------------|
| birthday | 🎂 | Birthday parties, cakes |
| wedding | 💒 | Weddings, ceremonies |
| vacation | 🏖️ | Beach trips, resorts |
| party | 🎉 | General celebrations |
| office_event | 💼 | Corporate events |
| travel | ✈️ | Tourism, landmarks |
| family | 👨‍👩‍👧‍👦 | Family gatherings |
| sports | ⚽ | Sports events |
| concert | 🎵 | Music performances |
| graduation | 🎓 | Academic events |
| holiday | 🎄 | Holidays |
| outdoor | 🌲 | Nature, hiking |
| food | 🍕 | Food photography |
| portrait | 📷 | Portraits |
| landscape | 🏔️ | Scenic views |
| other | 📁 | Uncategorized |

---

## 📊 Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Frontend  │────▶│   Fastify   │────▶│  PostgreSQL │
│   (React)   │     │   Backend   │     │  (Database) │
└─────────────┘     └──────┬──────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐     ┌─────────────┐
                    │    Redis    │────▶│   BullMQ    │
                    │   (Queue)   │     │   Worker    │
                    └─────────────┘     └──────┬──────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │   OpenAI    │
                                        │   Vision    │
                                        └─────────────┘
```
