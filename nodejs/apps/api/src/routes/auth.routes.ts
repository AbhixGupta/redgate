import type { FastifyInstance } from 'fastify';
import { authService } from '../services/auth.service.js';
import { JWT_CONFIG } from '../utils/jwt.util.js';

export async function authRoutes(fastify: FastifyInstance) {
  /**
   * POST /auth/register
   * Register a new user
   */
  fastify.post('/register', {
    schema: {
      body: {
        type: 'object',
        required: ['username', 'email', 'name', 'password'],
        properties: {
          username: { type: 'string', minLength: 3, maxLength: 50 },
          email: { type: 'string', format: 'email' },
          name: { type: 'string', minLength: 1, maxLength: 100 },
          password: { type: 'string', minLength: 6 },
          team: { type: 'string', maxLength: 100 },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const user = await authService.register(request.body as any);

        // Create JWT tokens
        const payload = authService.createJWTPayload(user);
        const accessToken = fastify.jwt.sign(payload, {
          expiresIn: JWT_CONFIG.accessExpiresIn,
        });
        const refreshToken = fastify.jwt.sign(payload, {
          expiresIn: JWT_CONFIG.refreshExpiresIn,
        });

        reply.code(201).send({
          message: 'User registered successfully',
          user,
          accessToken,
          refreshToken,
        });
      } catch (error: any) {
        if (error.message.includes('already exists')) {
          reply.code(409).send({
            error: 'Conflict',
            message: error.message,
          });
        } else {
          fastify.log.error(error);
          reply.code(500).send({
            error: 'Internal Server Error',
            message: 'Failed to register user',
          });
        }
      }
    },
  });

  /**
   * POST /auth/login
   * Login user and return JWT tokens
   */
  fastify.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const body = request.body as any;
        fastify.log.info({ username: body.username, hasPassword: !!body.password, passwordLength: body.password?.length }, 'Login attempt');

        const user = await authService.login(body);

        // Create JWT tokens
        const payload = authService.createJWTPayload(user);
        const accessToken = fastify.jwt.sign(payload, {
          expiresIn: JWT_CONFIG.accessExpiresIn,
        });
        const refreshToken = fastify.jwt.sign(payload, {
          expiresIn: JWT_CONFIG.refreshExpiresIn,
        });

        fastify.log.info({ username: body.username }, 'Login successful');
        reply.send({
          message: 'Login successful',
          user,
          accessToken,
          refreshToken,
        });
      } catch (error: any) {
        fastify.log.error({ error: error.message, username: (request.body as any)?.username }, 'Login failed');
        if (error.message === 'Invalid credentials') {
          reply.code(401).send({
            error: 'Unauthorized',
            message: 'Invalid username or password',
          });
        } else {
          fastify.log.error(error);
          reply.code(500).send({
            error: 'Internal Server Error',
            message: 'Failed to login',
          });
        }
      }
    },
  });

  /**
   * POST /auth/refresh
   * Refresh access token using refresh token
   */
  fastify.post('/refresh', {
    schema: {
      body: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const { refreshToken } = request.body as { refreshToken: string };

        // Verify refresh token
        const decoded = fastify.jwt.verify(refreshToken) as any;

        // Get fresh user data
        const user = await authService.getUserById(decoded.userId);

        // Create new access token
        const payload = authService.createJWTPayload(user);
        const newAccessToken = fastify.jwt.sign(payload, {
          expiresIn: JWT_CONFIG.accessExpiresIn,
        });

        reply.send({
          message: 'Token refreshed successfully',
          accessToken: newAccessToken,
        });
      } catch (error) {
        reply.code(401).send({
          error: 'Unauthorized',
          message: 'Invalid or expired refresh token',
        });
      }
    },
  });

  /**
   * GET /auth/me
   * Get current user profile (requires authentication)
   */
  fastify.get('/me', {
    preHandler: [fastify.authenticate],
    handler: async (request, reply) => {
      try {
        const user = await authService.getUserById(request.user!.userId);

        reply.send({
          user,
        });
      } catch (error) {
        reply.code(404).send({
          error: 'Not Found',
          message: 'User not found',
        });
      }
    },
  });

  /**
   * POST /auth/logout
   * Logout user (client should delete tokens)
   */
  fastify.post('/logout', {
    preHandler: [fastify.authenticate],
    handler: async (_request, reply) => {
      // In JWT auth, logout is handled client-side by deleting tokens
      // Server can optionally maintain a blacklist, but we keep it simple
      reply.send({
        message: 'Logout successful',
      });
    },
  });
}
