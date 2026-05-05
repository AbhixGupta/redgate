import '@fastify/jwt';
import { FastifyRequest, FastifyReply } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    requireManager: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }

  interface FastifyRequest {
    user?: {
      userId: number;
      username: string;
      email: string;
      role: string;
      team: string | null;
    };
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    user: {
      userId: number;
      username: string;
      email: string;
      role: string;
      team: string | null;
    };
  }
}
