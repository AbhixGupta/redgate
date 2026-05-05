import type { FastifyInstance } from 'fastify';
import { sessionService } from '../services/session.service.js';
import { analyticsService } from '../services/analytics.service.js';
import { exportService } from '../services/export.service.js';

export async function exportRoutes(fastify: FastifyInstance) {
  /**
   * GET /exports/sessions/csv
   * Export sessions to CSV
   */
  fastify.get('/sessions/csv', {
    preHandler: [fastify.authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          userId: { type: 'number' },
          status: { type: 'string', enum: ['active', 'completed'] },
          priority: { type: 'string', enum: ['normal', 'escalated'] },
          startDate: { type: 'string', format: 'date-time' },
          endDate: { type: 'string', format: 'date-time' },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const query = request.query as any;
        const isManager = request.user!.role === 'manager';

        // Get sessions based on role
        const filters = {
          userId: isManager ? query.userId : request.user!.userId,
          status: query.status,
          priority: query.priority,
          startDate: query.startDate ? new Date(query.startDate) : undefined,
          endDate: query.endDate ? new Date(query.endDate) : undefined,
        };

        const sessions = isManager
          ? await sessionService.getAllSessions(filters, 500)
          : await sessionService.getUserSessions(request.user!.userId, filters, 500);

        // Generate CSV
        const csv = await exportService.generateCSV(sessions as any, isManager);
        const filename = exportService.getFilename('csv');

        reply
          .header('Content-Type', 'text/csv')
          .header('Content-Disposition', `attachment; filename="${filename}"`)
          .send(csv);
      } catch (error) {
        fastify.log.error(error);
        reply.code(500).send({
          error: 'Internal Server Error',
          message: 'Failed to generate CSV export',
        });
      }
    },
  });

  /**
   * GET /exports/sessions/excel
   * Export sessions to Excel
   */
  fastify.get('/sessions/excel', {
    preHandler: [fastify.authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          userId: { type: 'number' },
          status: { type: 'string', enum: ['active', 'completed'] },
          priority: { type: 'string', enum: ['normal', 'escalated'] },
          startDate: { type: 'string', format: 'date-time' },
          endDate: { type: 'string', format: 'date-time' },
        },
      },
    },
    handler: async (request, reply) => {
      try {
        const query = request.query as any;
        const isManager = request.user!.role === 'manager';

        // Get sessions based on role
        const filters = {
          userId: isManager ? query.userId : request.user!.userId,
          status: query.status,
          priority: query.priority,
          startDate: query.startDate ? new Date(query.startDate) : undefined,
          endDate: query.endDate ? new Date(query.endDate) : undefined,
        };

        const sessions = isManager
          ? await sessionService.getAllSessions(filters, 500)
          : await sessionService.getUserSessions(request.user!.userId, filters, 500);

        // Generate Excel
        const buffer = await exportService.generateExcel(sessions as any, isManager);
        const filename = exportService.getFilename('excel');

        reply
          .header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
          .header('Content-Disposition', `attachment; filename="${filename}"`)
          .send(buffer);
      } catch (error: any) {
        if (error.message?.includes('not installed')) {
          reply.code(501).send({
            error: 'Not Implemented',
            message: error.message,
          });
        } else {
          fastify.log.error(error);
          reply.code(500).send({
            error: 'Internal Server Error',
            message: 'Failed to generate Excel export',
          });
        }
      }
    },
  });

  /**
   * GET /exports/analytics/pdf
   * Export analytics report to PDF
   */
  fastify.get('/analytics/pdf', {
    preHandler: [fastify.authenticate],
    handler: async (request, reply) => {
      try {
        const isManager = request.user!.role === 'manager';

        // Get analytics data
        const analytics = isManager
          ? await analyticsService.getTeamAnalytics()
          : await analyticsService.getUserAnalytics(request.user!.userId);

        // Generate PDF
        const buffer = await exportService.generatePDF(
          analytics,
          isManager,
          request.user!.username
        );
        const filename = exportService.getFilename('pdf', 'analytics');

        reply
          .header('Content-Type', 'application/pdf')
          .header('Content-Disposition', `attachment; filename="${filename}"`)
          .send(buffer);
      } catch (error: any) {
        if (error.message?.includes('not installed')) {
          reply.code(501).send({
            error: 'Not Implemented',
            message: error.message,
          });
        } else {
          fastify.log.error(error);
          reply.code(500).send({
            error: 'Internal Server Error',
            message: 'Failed to generate PDF report',
          });
        }
      }
    },
  });
}
