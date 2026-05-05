import type { FastifyInstance } from 'fastify';
import { sessionService } from '../services/session.service.js';

export async function sessionRoutes(fastify: FastifyInstance) {
  /**
   * POST /sessions/start
   * Start a new session (requires authentication)
   */
  fastify.post('/start', {
    preHandler: [fastify.authenticate],
    schema: {
      body: {
        type: 'object',
        required: ['caseNumber', 'accountName', 'severity'],
        properties: {
          caseNumber: { type: 'string', minLength: 1 },
          accountName: { type: 'string', minLength: 1 },
          severity: { type: 'string', enum: ['FTS', 'Sev 1', 'Sev 2', 'Sev 3', 'Sev 4'] },
          callSummary: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const session = await sessionService.startSession({
          userId: request.user!.userId,
          ...(request.body as any),
        });

        reply.code(201).send({
          message: 'Session started successfully',
          session,
        });
      } catch (error: any) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: error.message || 'Failed to start session',
        });
      }
    },
  });

  /**
   * POST /sessions/:id/end
   * End a session
   */
  fastify.post('/:id/end', {
    preHandler: [fastify.authenticate],
    schema: {
      params: {
        type: 'object',
        properties: {
          id: { type: 'number' },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const { id } = request.params as { id: number };
        const session = await sessionService.endSession(id, request.user!.userId);

        reply.send({
          message: 'Session ended successfully',
          session,
        });
      } catch (error: any) {
        if (error.message.includes('not found') || error.message.includes('unauthorized')) {
          reply.code(404).send({
            error: 'Not Found',
            message: error.message,
          });
        } else if (error.message.includes('already completed')) {
          reply.code(400).send({
            error: 'Bad Request',
            message: error.message,
          });
        } else {
          fastify.log.error(error);
          reply.code(500).send({
            error: 'Internal Server Error',
            message: 'Failed to end session',
          });
        }
      }
    },
  });

  /**
   * GET /sessions/active
   * Get user's active session
   */
  fastify.get('/active', {
    preHandler: [fastify.authenticate],
    handler: async (request, reply) => {
      try {
        const session = await sessionService.getActiveSession(request.user!.userId);

        if (!session) {
          reply.send({ session: null });
        } else {
          reply.send({ session });
        }
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get active session',
        });
      }
    },
  });

  /**
   * GET /sessions/my
   * Get user's sessions with optional filters
   */
  fastify.get('/my', {
    preHandler: [fastify.authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['active', 'completed'] },
          priority: { type: 'string', enum: ['normal', 'escalated'] },
          startDate: { type: 'string', format: 'date-time' },
          endDate: { type: 'string', format: 'date-time' },
          limit: { type: 'number', minimum: 1, maximum: 100 },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const query = request.query as any;
        const filters = {
          status: query.status,
          priority: query.priority,
          startDate: query.startDate ? new Date(query.startDate) : undefined,
          endDate: query.endDate ? new Date(query.endDate) : undefined,
        };

        const sessions = await sessionService.getUserSessions(
          request.user!.userId,
          filters,
          query.limit || 50
        );

        reply.send({
          sessions,
          count: sessions.length,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get sessions',
        });
      }
    },
  });

  /**
   * GET /sessions/:id
   * Get session by ID
   */
  fastify.get('/:id', {
    preHandler: [fastify.authenticate],
    schema: {
      params: {
        type: 'object',
        properties: {
          id: { type: 'number' },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const { id } = request.params as { id: number };
        const session = await sessionService.getSessionById(
          id,
          request.user!.userId,
          request.user!.role
        );

        reply.send({ session });
      } catch (error: any) {
        if (error.message.includes('not found')) {
          reply.code(404).send({
            error: 'Not Found',
            message: error.message,
          });
        } else if (error.message.includes('Unauthorized')) {
          reply.code(403).send({
            error: 'Forbidden',
            message: error.message,
          });
        } else {
          fastify.log.error(error);
          reply.code(500).send({
            error: 'Internal Server Error',
            message: 'Failed to get session',
          });
        }
      }
    },
  });

  /**
   * PATCH /sessions/:id
   * Update session (call summary, severity, etc.)
   */
  fastify.patch('/:id', {
    preHandler: [fastify.authenticate],
    schema: {
      params: {
        type: 'object',
        properties: {
          id: { type: 'number' },
        },
      },
      body: {
        type: 'object',
        properties: {
          callSummary: { type: 'string' },
          severity: { type: 'string', enum: ['FTS', 'Sev 1', 'Sev 2', 'Sev 3', 'Sev 4'] },
          priority: { type: 'string', enum: ['normal', 'escalated'] },
          managerComment: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const { id } = request.params as { id: number };
        const session = await sessionService.updateSession(
          id,
          request.user!.userId,
          request.user!.role,
          request.body as any
        );

        reply.send({
          message: 'Session updated successfully',
          session,
        });
      } catch (error: any) {
        if (error.message.includes('not found')) {
          reply.code(404).send({
            error: 'Not Found',
            message: error.message,
          });
        } else if (error.message.includes('Unauthorized')) {
          reply.code(403).send({
            error: 'Forbidden',
            message: error.message,
          });
        } else {
          fastify.log.error(error);
          reply.code(500).send({
            error: 'Internal Server Error',
            message: 'Failed to update session',
          });
        }
      }
    },
  });

  /**
   * POST /sessions/:id/toggle-priority
   * Toggle session priority between normal and escalated
   */
  fastify.post('/:id/toggle-priority', {
    preHandler: [fastify.authenticate],
    schema: {
      params: {
        type: 'object',
        properties: {
          id: { type: 'number' },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const { id } = request.params as { id: number };
        const session = await sessionService.togglePriority(
          id,
          request.user!.userId,
          request.user!.role
        );

        reply.send({
          message: 'Priority toggled successfully',
          session,
        });
      } catch (error: any) {
        if (error.message.includes('not found')) {
          reply.code(404).send({
            error: 'Not Found',
            message: error.message,
          });
        } else if (error.message.includes('Unauthorized')) {
          reply.code(403).send({
            error: 'Forbidden',
            message: error.message,
          });
        } else {
          fastify.log.error(error);
          reply.code(500).send({
            error: 'Internal Server Error',
            message: 'Failed to toggle priority',
          });
        }
      }
    },
  });
}
