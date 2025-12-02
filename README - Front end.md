# RapidPhotoFlow Frontend

Modern React application for photo management with CLIP-powered AI classification.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- npm or pnpm

### Installation

```bash
# Install dependencies
npm install
# or
pnpm install
```

### Environment Setup

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:3000
```

### Development

```bash
# Start development server
npm run dev
# or
pnpm dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
# Build the application
npm run build
# or
pnpm build
```

## 📁 Project Structure

```
src/
├── app/                    # Application setup
│   ├── config/            # Configuration
│   ├── layout/            # Layout components
│   ├── routes/            # Route definitions
│   └── styles/            # Global styles
│
├── features/               # Feature modules
│   ├── auth/              # Authentication
│   ├── classification/    # CLIP classification UI
│   ├── dashboard/         # Dashboard with analytics
│   ├── gallery/           # Photo gallery
│   ├── landing/           # Landing page
│   ├── login/             # Login & Signup
│   ├── photos/            # Photo management
│   └── uploads/           # File uploads
│
└── lib/                   # Shared utilities
    ├── api/               # API service
    ├── components/        # Reusable components
    ├── contexts/          # React contexts
    └── ui/                # UI components (shadcn/ui)
```

## 🎨 Features

### Photo Management
- **Upload**: Single and batch photo uploads with progress tracking
- **Gallery**: Browse and view photos with lightbox
- **Organization**: Automatic folder organization by category

### CLIP AI Classification
- **Automatic Classification**: Photos are automatically classified using CLIP
- **Category Filtering**: Filter photos by category (wedding, birthday, office, etc.)
- **Analytics Dashboard**: View photo distribution by category with charts
- **Manual Classification**: Classify individual photos or batch classify

### User Experience
- **Interactive Tour**: Guided tour for new users
- **Responsive Design**: Works on desktop and mobile devices
- **Image Placeholders**: Graceful handling of broken images
- **Custom Dialogs**: Replaces browser alerts with styled dialogs

## 🔌 API Integration

The frontend communicates with the backend API:

- **Base URL**: Configured via `VITE_API_URL` environment variable
- **Authentication**: JWT tokens stored in `sessionStorage`
- **API Service**: Centralized API client in `src/lib/api/api-service.ts`

### Key API Endpoints Used

- `/api/v1/auth/*` - Authentication
- `/api/v1/uploads/*` - Photo uploads
- `/api/v1/clip-classify/*` - CLIP classification
- `/api/v1/photos/*` - Photo management
- `/api/v1/gallery/*` - Gallery data

## 🛠️ Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Routing
- **TanStack Query** - Data fetching and caching
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Recharts** - Analytics charts
- **React Joyride** - Interactive tours
- **Sonner** - Toast notifications

## 📦 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## 🎯 Key Features

### CLIP Classification Integration
- Real-time classification status
- Category-based filtering and search
- Visual analytics dashboard
- Batch classification support

### Image Handling
- Image placeholders for broken images
- Lazy loading for performance
- Optimized image URLs
- Thumbnail generation

### User Interface
- Modern, responsive design
- Dark mode support (if configured)
- Accessible components
- Smooth animations

## 🔐 Authentication

- JWT-based authentication
- Session storage for tokens
- Protected routes
- Auto-logout on token expiration

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1920px+)
- Tablet (768px - 1919px)
- Mobile (320px - 767px)

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The `dist/` folder contains the production-ready files.

### Environment Variables

Make sure to set `VITE_API_URL` to your backend API URL in production.

## 📚 Documentation

- [Backend API Documentation](../rapidphotoflow-backend-ai/README.md)
- [Design Document](../DESIGN.md)

## 🤝 Contributing

1. Follow the existing code structure
2. Use TypeScript for type safety
3. Follow React best practices
4. Write meaningful component names
5. Add proper error handling

## 📄 License

See LICENSE file for details.

