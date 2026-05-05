import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '../../src/services/auth.service.js';
import * as passwordUtil from '../../src/utils/password.util.js';

// Mock the database
vi.mock('../../src/db/index.js', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
  },
}));

// Mock password utilities
vi.mock('../../src/utils/password.util.js', () => ({
  hashPassword: vi.fn(),
  verifyPassword: vi.fn(),
}));

describe('AuthService', () => {
  let authService: AuthService;
  let mockDb: any;

  beforeEach(() => {
    authService = new AuthService();
    // Clear all mocks before each test
    vi.clearAllMocks();

    // Import mocked db
    mockDb = require('../../src/db/index.js').db;
  });

  describe('register', () => {
    it('should successfully register a new user', async () => {
      const registerInput = {
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test User',
        password: 'password123',
        team: 'Engineering',
      };

      const hashedPassword = 'hashed_password_123';
      const newUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test User',
        team: 'Engineering',
        role: 'user',
        createdAt: new Date(),
      };

      // Mock: username doesn't exist
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]), // No existing user
          }),
        }),
      });

      // Mock: email doesn't exist
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]), // No existing email
          }),
        }),
      });

      // Mock password hashing
      vi.mocked(passwordUtil.hashPassword).mockResolvedValue(hashedPassword);

      // Mock user creation
      mockDb.insert.mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([newUser]),
        }),
      });

      const result = await authService.register(registerInput);

      expect(result).toEqual(newUser);
      expect(passwordUtil.hashPassword).toHaveBeenCalledWith('password123');
      expect(mockDb.insert).toHaveBeenCalled();
    });

    it('should throw error if username already exists', async () => {
      const registerInput = {
        username: 'existinguser',
        email: 'new@example.com',
        name: 'Test User',
        password: 'password123',
      };

      // Mock: username exists
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([{ id: 1, username: 'existinguser' }]),
          }),
        }),
      });

      await expect(authService.register(registerInput)).rejects.toThrow('Username already exists');
    });

    it('should throw error if email already exists', async () => {
      const registerInput = {
        username: 'newuser',
        email: 'existing@example.com',
        name: 'Test User',
        password: 'password123',
      };

      // Mock: username doesn't exist
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]),
          }),
        }),
      });

      // Mock: email exists
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([{ id: 1, email: 'existing@example.com' }]),
          }),
        }),
      });

      await expect(authService.register(registerInput)).rejects.toThrow('Email already exists');
    });
  });

  describe('login', () => {
    it('should successfully login with valid credentials', async () => {
      const loginInput = {
        username: 'testuser',
        password: 'password123',
      };

      const dbUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashed_password',
        team: 'Engineering',
        role: 'user',
        createdAt: new Date(),
      };

      // Mock: find user
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([dbUser]),
          }),
        }),
      });

      // Mock: password verification succeeds
      vi.mocked(passwordUtil.verifyPassword).mockResolvedValue(true);

      const result = await authService.login(loginInput);

      expect(result).toEqual({
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test User',
        team: 'Engineering',
        role: 'user',
        createdAt: dbUser.createdAt,
      });
      expect(passwordUtil.verifyPassword).toHaveBeenCalledWith('password123', 'hashed_password');
    });

    it('should throw error for non-existent user', async () => {
      const loginInput = {
        username: 'nonexistent',
        password: 'password123',
      };

      // Mock: user not found
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]),
          }),
        }),
      });

      await expect(authService.login(loginInput)).rejects.toThrow('Invalid credentials');
    });

    it('should throw error for invalid password', async () => {
      const loginInput = {
        username: 'testuser',
        password: 'wrongpassword',
      };

      const dbUser = {
        id: 1,
        username: 'testuser',
        password: 'hashed_password',
        email: 'test@example.com',
        name: 'Test User',
        team: null,
        role: 'user',
        createdAt: new Date(),
      };

      // Mock: find user
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([dbUser]),
          }),
        }),
      });

      // Mock: password verification fails
      vi.mocked(passwordUtil.verifyPassword).mockResolvedValue(false);

      await expect(authService.login(loginInput)).rejects.toThrow('Invalid credentials');
    });
  });

  describe('getUserById', () => {
    it('should return user when found', async () => {
      const userId = 1;
      const dbUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test User',
        team: 'Engineering',
        role: 'user',
        createdAt: new Date(),
      };

      // Mock: find user
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([dbUser]),
          }),
        }),
      });

      const result = await authService.getUserById(userId);

      expect(result).toEqual(dbUser);
    });

    it('should throw error when user not found', async () => {
      const userId = 999;

      // Mock: user not found
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]),
          }),
        }),
      });

      await expect(authService.getUserById(userId)).rejects.toThrow('User not found');
    });
  });

  describe('createJWTPayload', () => {
    it('should create JWT payload from user', () => {
      const user = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'user',
        team: 'Engineering',
      };

      const payload = authService.createJWTPayload(user);

      expect(payload).toEqual({
        userId: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'user',
        team: 'Engineering',
      });
    });

    it('should handle null team', () => {
      const user = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'user',
        team: null,
      };

      const payload = authService.createJWTPayload(user);

      expect(payload).toEqual({
        userId: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'user',
        team: undefined,
      });
    });
  });

  describe('validateRole', () => {
    it('should allow manager role for manager-only access', () => {
      expect(authService.validateRole('manager', 'manager')).toBe(true);
    });

    it('should deny user role for manager-only access', () => {
      expect(authService.validateRole('user', 'manager')).toBe(false);
    });

    it('should allow any role for user access', () => {
      expect(authService.validateRole('user', 'user')).toBe(true);
      expect(authService.validateRole('manager', 'user')).toBe(true);
    });
  });
});
