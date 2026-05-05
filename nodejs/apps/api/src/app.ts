import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import { JWT_CONFIG } from './utils/jwt.util.js';
import { authenticate, requireManager } from './middleware/auth.middleware.js';
import { authRoutes } from './routes/auth.routes.js';
import { sessionRoutes } from './routes/session.routes.js';
import { analyticsRoutes } from './routes/analytics.routes.js';
import { managerRoutes } from './routes/manager.routes.js';
import { exportRoutes } from './routes/export.routes.js';

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    },
  });

  // Register CORS
  await app.register(cors, {
    origin: process.env.NODE_ENV === 'production'
      ? process.env.ALLOWED_ORIGINS?.split(',') || []
      : true, // Allow all origins in development
    credentials: true,
  });

  // Register JWT
  await app.register(jwt, {
    secret: JWT_CONFIG.secret,
    sign: {
      expiresIn: JWT_CONFIG.accessExpiresIn,
    },
  });

  // Register rate limiting
  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  // Register auth middleware as decorators
  app.decorate('authenticate', authenticate);
  app.decorate('requireManager', requireManager);

  // Health check endpoint
  app.get('/health', async () => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    };
  });

  // API prefix
  app.register(async (apiRoutes) => {
    // Register route modules
    await apiRoutes.register(authRoutes, { prefix: '/auth' });
    await apiRoutes.register(sessionRoutes, { prefix: '/sessions' });
    await apiRoutes.register(analyticsRoutes, { prefix: '/analytics' });
    await apiRoutes.register(managerRoutes, { prefix: '/manager' });
    await apiRoutes.register(exportRoutes, { prefix: '/exports' });

    apiRoutes.get('/', async () => {
      return {
        message: 'RedGate Session Tracker API v2.0',
        version: '2.0.0',
        status: 'All routes operational',
        endpoints: {
          auth: '/api/auth/* (5 routes)',
          sessions: '/api/sessions/* (7 routes)',
          analytics: '/api/analytics/* (5 routes)',
          manager: '/api/manager/* (6 routes)',
          exports: '/api/exports/* (3 routes)',
        },
        totalRoutes: 26,
        documentation: 'See /docs for API documentation',
      };
    });
  }, { prefix: '/api' });

  // 404 handler
  app.setNotFoundHandler((request, reply) => {
    reply.code(404).send({
      error: 'Not Found',
      message: `Route ${request.method}:${request.url} not found`,
    });
  });

  // Error handler
  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error);

    reply.code(error.statusCode || 500).send({
      error: error.name || 'Internal Server Error',
      message: error.message || 'An unexpected error occurred',
      ...(process.env.NODE_ENV !== 'production' && { stack: error.stack }),
    });
  });

  return app;
}
