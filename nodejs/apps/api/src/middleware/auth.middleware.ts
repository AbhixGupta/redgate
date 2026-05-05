import type { FastifyRequest, FastifyReply } from 'fastify';

/**
 * Authenticate request using JWT token
 * Adds user data to request.user
 */
export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    // Verify JWT token (automatically extracts from Authorization header or cookies)
    await request.jwtVerify();

    // User payload is now available in request.user
    // Fastify JWT plugin automatically adds it
  } catch (err) {
    reply.code(401).send({
      error: 'Unauthorized',
      message: 'Invalid or missing authentication token',
    });
  }
}

/**
 * Require manager role
 */
export async function requireManager(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    // First authenticate
    await request.jwtVerify();

    if (request.user?.role !== 'manager') {
      reply.code(403).send({
        error: 'Forbidden',
        message: 'This endpoint requires manager role',
      });
    }
  } catch (err) {
    reply.code(401).send({
      error: 'Unauthorized',
      message: 'Invalid or missing authentication token',
    });
  }
}

/**
 * Optional authentication
 * Doesn't fail if no token, just doesn't add user to request
 */
export async function optionalAuth(
  request: FastifyRequest,
  _reply: FastifyReply
) {
  try {
    await request.jwtVerify();
  } catch (err) {
    // Silently fail, no error thrown
    // request.user will be undefined
  }
}
