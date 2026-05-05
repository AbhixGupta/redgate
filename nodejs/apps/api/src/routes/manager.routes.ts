import type { FastifyInstance } from 'fastify';
import { sessionService } from '../services/session.service.js';
import { analyticsService } from '../services/analytics.service.js';

export async function managerRoutes(fastify: FastifyInstance) {
  /**
   * GET /manager/dashboard
   * Get manager dashboard data (overview)
   */
  fastify.get('/dashboard', {
    preHandler: [fastify.requireManager],
    handler: async (request, reply) => {
      try {
        // Get team analytics
        const analytics = await analyticsService.getTeamAnalytics();

        // Get recent activity (last 20 sessions across team)
        const recentActivity = await analyticsService.getRecentActivity(undefined, 20);

        reply.send({
          analytics,
          recentActivity,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get manager dashboard data',
        });
      }
    },
  });

  /**
   * GET /manager/sessions
   * Get all team sessions with filters (manager only)
   */
  fastify.get('/sessions', {
    preHandler: [fastify.requireManager],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          userId: { type: 'number' },
          status: { type: 'string', enum: ['active', 'completed'] },
          priority: { type: 'string', enum: ['normal', 'escalated'] },
          startDate: { type: 'string', format: 'date-time' },
          endDate: { type: 'string', format: 'date-time' },
          limit: { type: 'number', minimum: 1, maximum: 200 },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const query = request.query as any;
        const filters = {
          userId: query.userId,
          status: query.status,
          priority: query.priority,
          startDate: query.startDate ? new Date(query.startDate) : undefined,
          endDate: query.endDate ? new Date(query.endDate) : undefined,
        };

        const sessions = await sessionService.getAllSessions(filters, query.limit || 100);

        reply.send({
          sessions,
          count: sessions.length,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get team sessions',
        });
      }
    },
  });

  /**
   * GET /manager/active-sessions
   * Get all currently active sessions across team
   */
  fastify.get('/active-sessions', {
    preHandler: [fastify.requireManager],
    handler: async (request, reply) => {
      try {
        const sessions = await sessionService.getAllSessions(
          { status: 'active' },
          100
        );

        reply.send({
          sessions,
          count: sessions.length,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get active sessions',
        });
      }
    },
  });

  /**
   * GET /manager/escalated-sessions
   * Get all escalated sessions
   */
  fastify.get('/escalated-sessions', {
    preHandler: [fastify.requireManager],
    handler: async (request, reply) => {
      try {
        const sessions = await sessionService.getAllSessions(
          { priority: 'escalated' },
          100
        );

        reply.send({
          sessions,
          count: sessions.length,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get escalated sessions',
        });
      }
    },
  });

  /**
   * POST /manager/sessions/:id/comment
   * Add manager comment to any session
   */
  fastify.post('/:id/comment', {
    preHandler: [fastify.requireManager],
    schema: {
      params: {
        type: 'object',
        properties: {
          id: { type: 'number' },
        },
      },
      body: {
        type: 'object',
        required: ['comment'],
        properties: {
          comment: { type: 'string', minLength: 1 },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const { id } = request.params as { id: number };
        const { comment } = request.body as { comment: string };

        const session = await sessionService.addManagerComment(id, comment);

        reply.send({
          message: 'Manager comment added successfully',
          session,
        });
      } catch (error: any) {
        if (error.message.includes('not found')) {
          reply.code(404).send({
            error: 'Not Found',
            message: error.message,
          });
        } else {
          fastify.log.error(error);
          reply.code(500).send({
            error: 'Internal Server Error',
            message: 'Failed to add manager comment',
          });
        }
      }
    },
  });

  /**
   * GET /manager/stats
   * Get comprehensive manager statistics
   */
  fastify.get('/stats', {
    preHandler: [fastify.requireManager],
    handler: async (request, reply) => {
      try {
        const teamAnalytics = await analyticsService.getTeamAnalytics();
        const severityBreakdown = await analyticsService.getSeverityBreakdown();
        const priorityBreakdown = await analyticsService.getPriorityBreakdown();

        reply.send({
          teamAnalytics,
          severityBreakdown,
          priorityBreakdown,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get manager statistics',
        });
      }
    },
  });
}
