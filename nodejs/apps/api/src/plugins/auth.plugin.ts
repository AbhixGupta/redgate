import fp from 'fastify-plugin';
import type { FastifyInstance } from 'fastify';
import { authenticate, requireManager } from '../middleware/auth.middleware.js';

/**
 * Auth Plugin
 * Registers authentication decorators on Fastify instance
 */
async function authPlugin(fastify: FastifyInstance) {
  // Decorate fastify instance with auth middleware
  fastify.decorate('authenticate', authenticate);
  fastify.decorate('requireManager', requireManager);
}

export default fp(authPlugin, {
  name: 'auth-plugin',
});
