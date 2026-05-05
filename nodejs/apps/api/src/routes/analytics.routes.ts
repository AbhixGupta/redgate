import type { FastifyInstance } from 'fastify';
import { analyticsService } from '../services/analytics.service.js';

export async function analyticsRoutes(fastify: FastifyInstance) {
  /**
   * GET /analytics/my
   * Get current user's analytics
   */
  fastify.get('/my', {
    preHandler: [fastify.authenticate],
    handler: async (request, reply) => {
      try {
        const analytics = await analyticsService.getUserAnalytics(request.user!.userId);

        reply.send({
          analytics,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get user analytics',
        });
      }
    },
  });

  /**
   * GET /analytics/team
   * Get team analytics (manager only)
   */
  fastify.get('/team', {
    preHandler: [fastify.requireManager],
    handler: async (_request, reply) => {
      try {
        const analytics = await analyticsService.getTeamAnalytics();

        reply.send({
          analytics,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get team analytics',
        });
      }
    },
  });

  /**
   * GET /analytics/severity
   * Get severity breakdown
   */
  fastify.get('/severity', {
    preHandler: [fastify.authenticate],
    handler: async (request, reply) => {
      try {
        // Managers can see all, users see only their own
        const userId = request.user!.role === 'manager' ? undefined : request.user!.userId;
        const breakdown = await analyticsService.getSeverityBreakdown(userId);

        reply.send({
          breakdown,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get severity breakdown',
        });
      }
    },
  });

  /**
   * GET /analytics/priority
   * Get priority breakdown
   */
  fastify.get('/priority', {
    preHandler: [fastify.authenticate],
    handler: async (request, reply) => {
      try {
        // Managers can see all, users see only their own
        const userId = request.user!.role === 'manager' ? undefined : request.user!.userId;
        const breakdown = await analyticsService.getPriorityBreakdown(userId);

        reply.send({
          breakdown,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get priority breakdown',
        });
      }
    },
  });

  /**
   * GET /analytics/recent
   * Get recent activity
   */
  fastify.get('/recent', {
    preHandler: [fastify.authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'number', minimum: 1, maximum: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const query = request.query as { limit?: number };
        // Managers can see all, users see only their own
        const userId = request.user!.role === 'manager' ? undefined : request.user!.userId;
        const activity = await analyticsService.getRecentActivity(userId, query.limit || 10);

        reply.send({
          activity,
          count: activity.length,
        });
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to get recent activity',
        });
      }
    },
  });
}
