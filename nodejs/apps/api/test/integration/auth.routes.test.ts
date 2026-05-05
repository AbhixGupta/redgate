import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../../src/app.js';
import type { FastifyInstance } from 'fastify';

describe('Auth Routes Integration Tests', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username: `testuser_${Date.now()}`,
          email: `test_${Date.now()}@example.com`,
          name: 'Test User',
          password: 'password123',
          team: 'Engineering',
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('user');
      expect(body).toHaveProperty('token');
      expect(body).toHaveProperty('refreshToken');
      expect(body.user.username).toMatch(/testuser_/);
      expect(body.user.role).toBe('user');
    });

    it('should reject registration with duplicate username', async () => {
      const username = `duplicate_${Date.now()}`;

      // First registration
      await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username,
          email: `${username}@example.com`,
          name: 'Test User',
          password: 'password123',
        },
      });

      // Second registration with same username
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username,
          email: `${username}_2@example.com`,
          name: 'Test User 2',
          password: 'password123',
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.message).toContain('already exists');
    });

    it('should validate required fields', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username: 'testuser',
          // Missing email, name, password
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const username = `logintest_${Date.now()}`;
      const password = 'password123';

      // First, register a user
      await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username,
          email: `${username}@example.com`,
          name: 'Login Test User',
          password,
        },
      });

      // Then, login
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: {
          username,
          password,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('user');
      expect(body).toHaveProperty('token');
      expect(body.user.username).toBe(username);
    });

    it('should reject login with incorrect password', async () => {
      const username = `wrongpass_${Date.now()}`;

      // Register user
      await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username,
          email: `${username}@example.com`,
          name: 'Test User',
          password: 'correctpassword',
        },
      });

      // Try to login with wrong password
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: {
          username,
          password: 'wrongpassword',
        },
      });

      expect(response.statusCode).toBe(401);
      const body = JSON.parse(response.body);
      expect(body.message).toContain('Invalid credentials');
    });

    it('should reject login for non-existent user', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: {
          username: 'nonexistentuser123456',
          password: 'password123',
        },
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /api/auth/profile', () => {
    it('should return user profile with valid token', async () => {
      const username = `profiletest_${Date.now()}`;

      // Register and get token
      const registerResponse = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username,
          email: `${username}@example.com`,
          name: 'Profile Test User',
          password: 'password123',
          team: 'Engineering',
        },
      });

      const { token } = JSON.parse(registerResponse.body);

      // Get profile
      const response = await app.inject({
        method: 'GET',
        url: '/api/auth/profile',
        headers: {
          authorization: `Bearer ${token}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.user.username).toBe(username);
      expect(body.user.team).toBe('Engineering');
    });

    it('should reject request without token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/auth/profile',
      });

      expect(response.statusCode).toBe(401);
    });

    it('should reject request with invalid token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/auth/profile',
        headers: {
          authorization: 'Bearer invalid_token_here',
        },
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health',
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.status).toBe('ok');
      expect(body).toHaveProperty('timestamp');
    });
  });
});
