# RapidPhotoFlow - Design Document

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture Patterns](#architecture-patterns)
3. [Backend Architecture](#backend-architecture)
4. [Frontend Architecture](#frontend-architecture)
5. [Database Schema](#database-schema)
6. [API Design](#api-design)
7. [Authentication & Authorization](#authentication--authorization)
8. [File Organization Patterns](#file-organization-patterns)
9. [Key Features](#key-features)
10. [Technology Stack](#technology-stack)

---

## Project Overview

**RapidPhotoFlow** is a full-stack web application for intelligent photo management with AI-powered automatic classification and organization. The system enables users to upload, process, classify, and organize photos using both OpenAI Vision API and CLIP (Contrastive Language-Image Pre-training) models.

### Core Capabilities
- **High-Performance Image Upload**: Supports single and batch uploads (1000+ images)
- **AI-Powered Classification**: Automatic categorization using OpenAI Vision and CLIP
- **Intelligent Organization**: Automatic file organization based on classification results
- **Real-Time Processing**: Queue-based background processing with progress tracking
- **User Management**: Multi-user support with role-based access control
- **Analytics Dashboard**: Visual insights into photo categories and usage

---

## Architecture Patterns

### 1. Presenter-Container Pattern (Frontend)

The frontend follows the **Presenter-Container** pattern to separate concerns:

#### Container Components (Smart Components)
- **Location**: Feature root files (e.g., `Dashboard.tsx`, `Landing.tsx`)
- **Responsibilities**:
  - Handle business logic and data fetching
  - Manage component state and user interactions
  - Coordinate with services, hooks, and API calls
  - Pass data down to presenter components
  - Handle routing and navigation

**Example Structure:**
```typescript
// Dashboard.tsx (Container)
export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();
  const { data: activity } = useRecentActivity();
  
  return <DashboardPresenter stats={stats} activity={activity} isLoading={isLoading} />;
}
```

#### Presenter Components (Dumb Components)
- **Location**: `components/` folder within features
- **Responsibilities**:
  - Focus purely on presentation and UI rendering
  - Receive data through props
  - Communicate user interactions through callback props
  - No business logic or direct service dependencies
  - Reusable across different features

**Example Structure:**
```typescript
// DashboardPresenter.tsx (Presenter)
interface DashboardPresenterProps {
  stats: DashboardStats;
  activity: RecentActivity[];
  isLoading: boolean;
}

export function DashboardPresenter({ stats, activity, isLoading }: DashboardPresenterProps) {
  // Pure presentation logic
  return <div>{/* UI rendering */}</div>;
}
```

### 2. Model-Routes-Service Pattern (Backend)

The backend follows a **Model-Routes-Service** pattern for clear separation:

#### Model Layer
- **Location**: `features/{feature}/model/`
- **Responsibilities**:
  - Define data models (Sequelize models)
  - Define DTOs (Data Transfer Objects)
  - Define TypeScript interfaces and types
  - Export model classes and types

#### Service Layer
- **Location**: `features/{feature}/service/`
- **Responsibilities**:
  - Business logic implementation
  - Database operations
  - Data transformation
  - Error handling
  - No HTTP-specific code

#### Routes Layer
- **Location**: `features/{feature}/routes/`
- **Responsibilities**:
  - HTTP route definitions
  - Request validation (using Zod)
  - Response formatting
  - Authentication/authorization middleware
  - Call service methods

**Example Structure:**
```
features/
├── auth/
│   ├── model/
│   │   ├── auth.model.ts      # DTOs and interfaces
│   │   └── index.ts
│   ├── service/
│   │   ├── auth.service.ts    # Business logic
│   │   └── index.ts
│   ├── routes/
│   │   ├── auth.routes.ts     # HTTP routes
│   │   └── index.ts
│   └── index.ts               # Public exports
```

---

## Backend Architecture

### Project Structure

```
rapidphotoflow-backend-ai/
├── src/
│   ├── config/
│   │   ├── database.ts         # Sequelize configuration
│   │   ├── env.ts              # Environment variables
│   │   └── model-associations.ts  # Model relationships
│   │
│   ├── features/               # Feature modules
│   │   ├── auth/
│   │   │   ├── model/
│   │   │   │   ├── auth.model.ts
│   │   │   │   └── index.ts
│   │   │   ├── service/
│   │   │   │   ├── auth.service.ts
│   │   │   │   └── index.ts
│   │   │   ├── routes/
│   │   │   │   ├── auth.routes.ts
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── users/
│   │   │   ├── model/
│   │   │   ├── service/
│   │   │   ├── routes/
│   │   │   └── index.ts
│   │   │
│   │   ├── photos/
│   │   │   ├── model/
│   │   │   ├── service/
│   │   │   ├── routes/
│   │   │   └── index.ts
│   │   │
│   │   ├── uploads/
│   │   │   ├── storage/       # Storage abstraction (S3, Local)
│   │   │   ├── processors/    # Image processing
│   │   │   ├── queue/         # Upload queue management
│   │   │   ├── upload.routes.ts
│   │   │   └── upload.service.ts
│   │   │
│   │   └── classification/
│   │       ├── ai/            # AI services (OpenAI, CLIP)
│   │       ├── queue/         # Classification queue
│   │       ├── classification.model.ts
│   │       ├── classification.routes.ts
│   │       ├── classification.service.ts
│   │       ├── clip-classification.routes.ts
│   │       └── file-organizer.service.ts
│   │
│   ├── shared/
│   │   └── middleware/
│   │       ├── auth.ts         # JWT authentication
│   │       └── error-handler.ts
│   │
│   └── index.ts                # Application entry point
│
├── uploads/                     # Local file storage
└── package.json
```

### Feature Module Organization

Each feature module follows this structure:

```
feature-name/
├── model/
│   ├── {feature}.model.ts      # Sequelize models, DTOs, interfaces
│   └── index.ts                # Export all models
├── service/
│   ├── {feature}.service.ts     # Business logic
│   └── index.ts                 # Export service instance
├── routes/
│   ├── {feature}.routes.ts      # Fastify route definitions
│   └── index.ts                 # Export default route function
└── index.ts                     # Public API exports
```

### Key Backend Patterns

#### 1. Service Layer Pattern
```typescript
// service/auth.service.ts
class AuthService {
  async register(data: RegisterDTO, fastify: FastifyInstance): Promise<AuthResponse> {
    // Business logic here
  }
  
  async login(data: LoginDTO, fastify: FastifyInstance): Promise<AuthResponse> {
    // Business logic here
  }
}

export const authService = new AuthService();
```

#### 2. Route Handler Pattern
```typescript
// routes/auth.routes.ts
export default async function authRoutes(fastify: FastifyInstance) {
  fastify.post('/register', {
    schema: { /* Zod validation */ }
  }, async (request, reply) => {
    const result = await authService.register(request.body, fastify);
    return reply.send({ success: true, data: result });
  });
}
```

#### 3. Error Handling Pattern
```typescript
import { NotFoundError, ConflictError } from '../../../shared/middleware/error-handler.js';

// In service
if (!user) {
  throw NotFoundError('User not found');
}
```

---

## Frontend Architecture

### Project Structure

```
rapidphotoflow-frontend-ai/
├── src/
│   ├── app/
│   │   ├── layout/              # Layout components
│   │   │   ├── PublicLayout.tsx
│   │   │   └── AppLayout.tsx
│   │   ├── routes/              # Route definitions
│   │   │   └── AppRoutes.tsx
│   │   ├── providers/           # Context providers
│   │   │   └── QueryProvider.tsx
│   │   └── App.tsx              # Root component
│   │
│   ├── features/                # Feature modules
│   │   ├── dashboard/
│   │   │   ├── components/      # Presenter components
│   │   │   │   ├── DashboardPresenter.tsx
│   │   │   │   └── CategoryAnalyticsChart.tsx
│   │   │   ├── api/             # API client functions
│   │   │   │   └── dashboard-api.ts
│   │   │   ├── hooks/           # React Query hooks
│   │   │   │   ├── useDashboardStats.ts
│   │   │   │   └── useRecentActivity.ts
│   │   │   ├── model/           # TypeScript types
│   │   │   │   ├── api/         # API response types
│   │   │   │   │   └── dashboard-api.types.ts
│   │   │   │   └── component/   # Component prop types
│   │   │   │       └── dashboard-component.types.ts
│   │   │   ├── enum/           # Enumerations
│   │   │   │   └── ActivityStatus.ts
│   │   │   ├── Dashboard.tsx    # Container component
│   │   │   └── index.ts        # Public exports
│   │   │
│   │   ├── auth/
│   │   ├── uploads/
│   │   ├── gallery/
│   │   └── ...
│   │
│   ├── lib/
│   │   ├── api/                 # API service client
│   │   │   └── api-service.ts
│   │   ├── ui/                  # Shared UI components
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   └── ...
│   │   ├── utils/               # Utility functions
│   │   │   └── cn.ts            # className utility
│   │   └── contexts/            # Shared contexts
│   │       └── TourGuideContext.tsx
│   │
│   └── assets/                  # Static assets
│
├── vite.config.ts
└── package.json
```

### Feature Module Organization

Each feature follows this structure:

```
feature-name/
├── components/                  # Presenter components
│   ├── {Feature}Presenter.tsx
│   └── index.ts
├── api/                         # API client functions
│   └── {feature}-api.ts
├── hooks/                        # React Query hooks
│   └── use{Feature}.ts
├── model/
│   ├── api/                      # API response types
│   │   └── {feature}-api.types.ts
│   ├── component/                # Component prop types
│   │   └── {feature}-component.types.ts
│   └── index.ts
├── enum/                         # Enumerations
│   └── {EnumName}.ts
├── {Feature}.tsx                 # Container component
└── index.ts                      # Public exports
```

### Type Organization

#### API Types (`model/api/`)
Types for API request/response data:
```typescript
// model/api/dashboard-api.types.ts
export interface DashboardStats {
  totalPhotos: number;
  totalCategories: number;
  // ...
}
```

#### Component Types (`model/component/`)
Types for component props:
```typescript
// model/component/dashboard-component.types.ts
export interface DashboardPresenterProps {
  stats: DashboardStats;
  activity: RecentActivity[];
  isLoading: boolean;
}
```

#### Enums (`enum/`)
Reusable enumerations:
```typescript
// enum/ActivityStatus.ts
export enum ActivityStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  // ...
}
```

### Key Frontend Patterns

#### 1. Container-Presenter Pattern
```typescript
// Dashboard.tsx (Container)
export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();
  const { data: activity } = useRecentActivity();
  
  return (
    <DashboardPresenter
      stats={stats}
      activity={activity}
      isLoading={isLoading}
    />
  );
}

// DashboardPresenter.tsx (Presenter)
export function DashboardPresenter({ stats, activity, isLoading }: DashboardPresenterProps) {
  if (isLoading) return <Skeleton />;
  return <div>{/* UI */}</div>;
}
```

#### 2. React Query Hooks Pattern
```typescript
// hooks/useDashboardStats.ts
export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: fetchDashboardStats,
  });
}
```

#### 3. API Client Pattern
```typescript
// api/dashboard-api.ts
export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await apiService.get('/dashboard/stats');
  return response.data;
}
```

---

## Database Schema

### Core Models

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  is_active BOOLEAN DEFAULT true,
  profile_photo_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Photos Table
```sql
CREATE TABLE photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  original_url TEXT NOT NULL,
  optimized_url TEXT,
  thumbnail_url TEXT,
  size BIGINT DEFAULT 0,
  width INTEGER,
  height INTEGER,
  status VARCHAR(50) DEFAULT 'pending',
  uploaded_by UUID REFERENCES users(id) ON DELETE CASCADE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_photos_uploaded_by ON photos(uploaded_by);
CREATE INDEX idx_photos_status ON photos(status);
CREATE INDEX idx_photos_created_at ON photos(created_at);
```

#### Classifications Table
```sql
CREATE TABLE classifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  photo_id UUID REFERENCES photos(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending',
  category VARCHAR(50),
  confidence DECIMAL(5,4),
  tags TEXT[],
  description TEXT,
  ai_model VARCHAR(100),
  processing_time_ms INTEGER,
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_classifications_photo_id ON classifications(photo_id);
CREATE INDEX idx_classifications_category ON classifications(category);
CREATE INDEX idx_classifications_status ON classifications(status);
```

### Model Relationships

```
Users (1) ────< (Many) Photos
Photos (1) ────< (Many) Classifications
```

---

## API Design

### API Structure

All API endpoints follow RESTful conventions:

```
/api/v1/{resource}/{action}
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/register` | Register new user | Public |
| POST | `/api/v1/auth/login` | User login | Public |
| GET | `/api/v1/auth/profile` | Get current user profile | Required |

### Photo Management Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/photos/my-photos` | Get user's photos | Required |
| GET | `/api/v1/photos/:id` | Get photo by ID | Required |
| GET | `/api/v1/photos/recent-activity` | Get recent uploads | Required |
| GET | `/api/v1/photos/processing-queue` | Get queue status | Required |
| GET | `/api/v1/photos/storage-used` | Get storage usage | Required |
| DELETE | `/api/v1/photos/:id` | Delete photo | Required |
| DELETE | `/api/v1/photos/all` | Delete all photos | Required |
| POST | `/api/v1/photos/batch-delete` | Batch delete | Required |

### Upload Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/uploads/single` | Upload single image | Required |
| POST | `/api/v1/uploads/batch` | Batch upload | Required |
| GET | `/api/v1/uploads/stats` | Get upload stats | Required |

### Classification Endpoints

#### OpenAI Vision Classification
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/classification/classify` | Classify single photo | Required |
| POST | `/api/v1/classification/batch` | Batch classify | Required |
| POST | `/api/v1/classification/classify-all` | Classify all unclassified | Required |
| GET | `/api/v1/classification/stats` | Get classification stats | Required |
| GET | `/api/v1/classification/:photoId` | Get classification result | Required |

#### CLIP Classification
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/clip-classify/photo/:photoId` | Classify single photo | Required |
| POST | `/api/v1/clip-classify/batch` | Batch classify | Required |
| POST | `/api/v1/clip-classify/classify-folder` | Classify all images in folder | Required |
| GET | `/api/v1/clip-classify/photos-by-category/:category` | Get photos by category | Required |
| GET | `/api/v1/clip-classify/public/photos-by-category/:category` | Public photos by category | Public |
| GET | `/api/v1/clip-classify/stats` | Get CLIP stats | Required |

### Response Format

All API responses follow this structure:

```typescript
// Success Response
{
  success: true,
  data: { /* response data */ },
  message?: string
}

// Error Response
{
  success: false,
  message: string,
  errors?: Array<{ field: string; message: string }>
}
```

---

## Authentication & Authorization

### Authentication Flow

1. **Registration/Login**: User provides credentials
2. **JWT Generation**: Server generates JWT token with user info
3. **Token Storage**: Frontend stores token in `sessionStorage`
4. **Request Headers**: All authenticated requests include `Authorization: Bearer {token}`
5. **Token Validation**: Middleware validates token on each request

### JWT Payload Structure

```typescript
interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}
```

### Authorization Levels

- **Public**: No authentication required
- **Authenticated**: Valid JWT token required
- **Admin**: Valid JWT token with `role: 'admin'` required

### Middleware Implementation

```typescript
// Backend: shared/middleware/auth.ts
export async function authenticate(request: FastifyRequest) {
  const token = request.headers.authorization?.replace('Bearer ', '');
  if (!token) throw UnauthorizedError('No token provided');
  
  const decoded = fastify.jwt.verify(token);
  request.user = decoded;
}

export function authorize(...roles: string[]) {
  return async (request: FastifyRequest) => {
    if (!request.user) throw UnauthorizedError('Not authenticated');
    if (!roles.includes(request.user.role)) {
      throw ForbiddenError('Insufficient permissions');
    }
  };
}
```

---

## File Organization Patterns

### Backend File Organization

#### Feature Module Structure
```
feature-name/
├── model/
│   ├── {feature}.model.ts       # Sequelize models, DTOs
│   └── index.ts                 # Export: export * from './{feature}.model.js'
├── service/
│   ├── {feature}.service.ts     # Business logic
│   └── index.ts                 # Export: export { {feature}Service } from './{feature}.service.js'
├── routes/
│   ├── {feature}.routes.ts      # Fastify routes
│   └── index.ts                 # Export: export { default } from './{feature}.routes.js'
└── index.ts                     # Public API: export from model/, service/, routes/
```

#### Import Patterns
```typescript
// Within feature
import { Photo } from '../model/photo.model.js';
import { photoService } from '../service/photo.service.js';

// From other features
import { User } from '../../users/model/user.model.js';

// From shared
import { authenticate } from '../../../shared/middleware/auth.js';
```

### Frontend File Organization

#### Feature Module Structure
```
feature-name/
├── components/                  # Presenter components
│   ├── {Feature}Presenter.tsx
│   └── index.ts                 # Export: export * from './{Feature}Presenter'
├── api/                         # API client
│   └── {feature}-api.ts
├── hooks/                       # React Query hooks
│   ├── use{Feature}.ts
│   └── index.ts
├── model/
│   ├── api/                     # API types
│   │   └── {feature}-api.types.ts
│   ├── component/               # Component types
│   │   └── {feature}-component.types.ts
│   └── index.ts                 # Re-export all types
├── enum/                        # Enumerations
│   ├── {EnumName}.ts
│   └── index.ts                 # Re-export all enums
├── {Feature}.tsx                # Container component
└── index.ts                     # Public API
```

#### Import Patterns
```typescript
// Within feature
import { DashboardPresenter } from './components/DashboardPresenter';
import { useDashboardStats } from './hooks/useDashboardStats';
import type { DashboardStats } from './model/api/dashboard-api.types';

// From other features
import { Button } from '@/lib/ui/button';
import { apiService } from '@/lib/api/api-service';

// Path aliases
import { cn } from '@/lib/utils';
```

---

## Key Features

### 1. Image Upload System

- **Single Upload**: Direct file upload with progress tracking
- **Batch Upload**: Upload 1000+ images with queue management
- **Storage Abstraction**: Support for local storage and S3
- **Image Processing**: Automatic thumbnail and optimization generation

### 2. AI Classification

#### OpenAI Vision API
- High-accuracy image classification
- Category detection with confidence scores
- Tag generation and descriptions

#### CLIP (Local Model)
- Free, local image classification
- Zero-shot classification capabilities
- Automatic folder organization

### 3. File Organization

- **Automatic Organization**: Images automatically moved to category folders
- **Folder Structure**: `uploads/users/{userId}/{category}/{filename}`
- **Database Tracking**: All file paths stored in database

### 4. Dashboard & Analytics

- **Statistics Overview**: Total photos, categories, storage usage
- **Category Analytics**: Bar chart showing photos per category
- **Recent Activity**: Timeline of recent uploads and classifications
- **Queue Status**: Real-time processing queue status

### 5. Gallery Management

- **Grid/List Views**: Multiple view modes
- **Filtering**: Filter by status, category, date
- **Bulk Actions**: Select and delete multiple photos
- **Lightbox**: Full-screen image viewing

### 6. Tour Guide

- **First-Time User Experience**: Interactive tour guide
- **Route-Specific Steps**: Different tours for different pages
- **Persistence**: Tracks completion in localStorage
- **Manual Trigger**: "Take a Tour" button on landing/login pages

---

## Technology Stack

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 20+ | Runtime environment |
| TypeScript | 5.3+ | Type-safe development |
| Fastify | 4.26+ | Web framework |
| PostgreSQL | 14+ | Relational database |
| Sequelize | 6.35+ | ORM |
| Sharp | 0.33+ | Image processing |
| OpenAI API | 4.24+ | AI classification |
| @xenova/transformers | 2.17+ | CLIP model |
| BullMQ | 5.1+ | Job queue |
| Zod | 3.22+ | Schema validation |

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.3+ | UI library |
| TypeScript | 5.9+ | Type-safe development |
| Vite | 7.1+ | Build tool |
| React Router | 6.30+ | Routing |
| React Query | 5.84+ | Data fetching |
| Tailwind CSS | 3.4+ | Styling |
| Radix UI | Latest | UI components |
| Recharts | 2.12+ | Data visualization |
| React Joyride | 2.9+ | Tour guide |
| Axios | 1.12+ | HTTP client |
| Zod | 3.25+ | Schema validation |

### Development Tools

- **ESLint**: Code linting
- **Prettier**: Code formatting
- **TypeScript**: Type checking
- **Vitest**: Testing framework

---

## Design Principles

### 1. Separation of Concerns
- Clear boundaries between layers (Model, Service, Routes)
- Presenter components are pure UI, containers handle logic
- Business logic isolated in service layer

### 2. Type Safety
- Strict TypeScript configuration
- Explicit type definitions for all APIs
- Zod schemas for runtime validation

### 3. Scalability
- Feature-based architecture for easy feature addition
- Queue-based processing for handling large workloads
- Storage abstraction for flexible deployment

### 4. Maintainability
- Consistent file organization patterns
- Clear naming conventions
- Comprehensive type definitions

### 5. User Experience
- Real-time progress tracking
- Skeleton loaders during data fetching
- Tour guide for first-time users
- Responsive design

---

## Future Enhancements

1. **Advanced Search**: Full-text search with filters
2. **Photo Editing**: Basic editing capabilities
3. **Sharing**: Share photos with other users
4. **Export**: Export photos in batches
5. **Mobile App**: Native mobile application
6. **Advanced Analytics**: More detailed insights and reports
7. **Custom Categories**: User-defined categories
8. **Face Recognition**: Automatic face detection and tagging

---

## Conclusion

This design document outlines the architecture, patterns, and organization of the RapidPhotoFlow application. The system follows modern best practices with clear separation of concerns, type safety, and scalable architecture patterns.

For implementation details, refer to the codebase and inline documentation.

