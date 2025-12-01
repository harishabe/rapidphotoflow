import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import fastifyJwt from '@fastify/jwt';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import fastifyStatic from '@fastify/static';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDatabase } from './config/database.js';
import { config } from './config/env.js';
import authRoutes from './features/auth/routes/auth.routes.js';
import userRoutes from './features/users/routes/user.routes.js';
import photoRoutes from './features/photos/routes/photo.routes.js';
import uploadRoutes from './features/uploads/upload.routes.js';
import classificationRoutes from './features/classification/classification.routes.js';
import fileOrganizerRoutes from './features/classification/file-organizer.routes.js';
import clipClassificationRoutes from './features/classification/clip-classification.routes.js';
import { LocalStorageProvider } from './features/uploads/storage/local-storage.js';
import { startClassificationWorker, shutdownClassificationQueue } from './features/classification/queue/classification.queue.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create Fastify instance with enhanced settings for large uploads
const fastify = Fastify({
  logger: true,
  bodyLimit: 1024 * 1024 * 1024, // 1GB for batch uploads
  maxParamLength: 500,
  trustProxy: true,
  connectionTimeout: 600000, // 10 minutes
  keepAliveTimeout: 600000, // 10 minutes
});

// Register plugins
const registerPlugins = async () => {
  // CORS - Allow all localhost origins in development
  await fastify.register(cors, {
    origin: (origin, cb) => {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin) return cb(null, true);

      // Allow all localhost origins
      if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
        return cb(null, true);
      }

      // Allow configured origins
      const allowedOrigins = ['http://localhost:8080', 'http://localhost:5173', 'http://localhost:3000'];
      if (allowedOrigins.includes(origin)) {
        return cb(null, true);
      }

      // In development, allow all
      if (process.env.NODE_ENV !== 'production') {
        return cb(null, true);
      }

      cb(new Error('Not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  });

  // Helmet for security headers
  await fastify.register(helmet, {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  });

  // JWT
  await fastify.register(fastifyJwt, {
    secret: config.jwt.secret,
    // Ensure JWT can be read from Authorization header for all request types
    decode: { complete: false },
    sign: { expiresIn: '7d' },
  });

  // Static file serving for uploads
  const uploadPath = process.env.UPLOAD_PATH || './uploads';
  const storage = new LocalStorageProvider(uploadPath, '/uploads');
  await storage.initialize();

  await fastify.register(fastifyStatic, {
    root: path.resolve(uploadPath),
    prefix: '/uploads/',
    decorateReply: false,
  });

  // Swagger Documentation
  await fastify.register(fastifySwagger, {
    openapi: {
      openapi: '3.0.0',
      info: {
        title: 'RapidPhotoFlow API',
        description: `High-performance photo upload and processing API.
        
## Features
- **Batch Upload**: Upload up to 1000 images per request
- **Stream Processing**: Memory-efficient streaming
- **Automatic Optimization**: Generate thumbnails and optimized versions
- **S3 Compatible**: Local or S3 storage support`,
        version: '1.0.0',
      },
      servers: [
        {
          url: 'http://localhost:3000',
          description: 'Development server',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      tags: [
        { name: 'Auth', description: 'Authentication endpoints' },
        { name: 'Users', description: 'User management endpoints' },
        { name: 'Photos', description: 'Photo management endpoints' },
        { name: 'Uploads', description: 'High-performance image upload endpoints' },
      ],
    },
  });

  // Swagger UI
  await fastify.register(fastifySwaggerUi, {
    routePrefix: '/api/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
  });
};

// Register routes
const registerRoutes = async () => {
  // Health check
  fastify.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  }));

  // API routes
  await fastify.register(authRoutes, { prefix: '/api/v1/auth' });
  await fastify.register(userRoutes, { prefix: '/api/v1/users' });
  await fastify.register(photoRoutes, { prefix: '/api/v1/photos' });
  await fastify.register(uploadRoutes, { prefix: '/api/v1/uploads' });
  await fastify.register(classificationRoutes, { prefix: '/api/v1/classification' });
  await fastify.register(fileOrganizerRoutes, { prefix: '/api/v1/organize' });
  await fastify.register(clipClassificationRoutes, { prefix: '/api/v1/clip-classify' });

  // API info
  fastify.get('/api', async () => ({
    success: true,
    message: 'RapidPhotoFlow API',
    version: '1.0.0',
    docs: '/api/docs',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      photos: '/api/v1/photos',
      uploads: '/api/v1/uploads',
      classification: '/api/v1/classification',
      organize: '/api/v1/organize',
      clipClassify: '/api/v1/clip-classify',
    },
  }));
};

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  // Log error details
  request.log.error({
    err: error,
    req: {
      method: request.method,
      url: request.url,
      headers: request.headers,
    },
  });

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  reply.status(statusCode).send({
    success: false,
    message,
    error: {
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
      ...(error.validation && { details: error.validation }),
    },
  });
});

// Not found handler
fastify.setNotFoundHandler((request, reply) => {
  reply.status(404).send({
    success: false,
    message: `Route ${request.method}:${request.url} not found`,
  });
});

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);

  try {
    // Shutdown classification queue and worker
    await shutdownClassificationQueue();

    await fastify.close();
    console.log('Server closed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const start = async () => {
  try {
    // Connect to database
    await connectDatabase();

    // Register plugins and routes
    await registerPlugins();
    await registerRoutes();

    // Start classification worker (DISABLED by default)
    // To enable: Set ENABLE_REDIS=true and REDIS_URL in .env
    try {
      if (process.env.ENABLE_REDIS === 'true') {
        const worker = startClassificationWorker();
        if (worker) {
          console.log('✅ Classification worker started');
        }
      }
    } catch (workerError) {
      // Silently ignore - Redis is optional
    }

    // Generate Swagger docs
    await fastify.ready();

    // Start listening
    const PORT = config.port || 3000;
    await fastify.listen({ port: PORT, host: '0.0.0.0' });

    console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    RapidPhotoFlow API                        ║
╠══════════════════════════════════════════════════════════════╣
║  🚀 Server:     http://localhost:${PORT}                        ║
║  📚 API Docs:   http://localhost:${PORT}/api/docs               ║
║  ❤️  Health:    http://localhost:${PORT}/health                 ║
╠══════════════════════════════════════════════════════════════╣
║  📤 Upload Endpoints:                                        ║
║     POST /api/v1/uploads/single   - Single image upload      ║
║     POST /api/v1/uploads/batch    - Batch upload (1000+)     ║
╠══════════════════════════════════════════════════════════════╣
║  🤖 AI Classification Endpoints:                             ║
║     POST /api/v1/classification/classify      - Classify one ║
║     POST /api/v1/classification/batch         - Batch classify║
║     POST /api/v1/classification/classify-all  - Classify all ║
║     GET  /api/v1/classification/stats         - Statistics   ║
╚══════════════════════════════════════════════════════════════╝
    `);
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
};

start();

export default fastify;
