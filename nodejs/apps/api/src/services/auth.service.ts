import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { hashPassword, verifyPassword } from '../utils/password.util.js';
import type { JWTPayload } from '../utils/jwt.util.js';

interface RegisterInput {
  username: string;
  email: string;
  name: string;
  password: string;
  team?: string;
}

interface LoginInput {
  username: string;
  password: string;
}

export class AuthService {
  /**
   * Register a new user
   */
  async register(input: RegisterInput) {
    // Check if username already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.username, input.username))
      .limit(1);

    if (existingUser.length > 0) {
      throw new Error('Username already exists');
    }

    // Check if email already exists
    const existingEmail = await db
      .select()
      .from(users)
      .where(eq(users.email, input.email))
      .limit(1);

    if (existingEmail.length > 0) {
      throw new Error('Email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(input.password);

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        username: input.username,
        email: input.email,
        name: input.name,
        password: hashedPassword,
        team: input.team,
        role: 'user', // Default role
      })
      .returning({
        id: users.id,
        username: users.username,
        email: users.email,
        name: users.name,
        team: users.team,
        role: users.role,
        createdAt: users.createdAt,
      });

    return newUser;
  }

  /**
   * Login user and return user data (password verification only)
   */
  async login(input: LoginInput) {
    // Find user by username
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, input.username))
      .limit(1);

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await verifyPassword(input.password, user.password);

    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Return user without password
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      team: user.team,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: number) {
    const [user] = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        name: users.name,
        team: users.team,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  /**
   * Create JWT payload from user
   */
  createJWTPayload(user: {
    id: number;
    username: string;
    email: string;
    role: string;
    team?: string | null;
  }): JWTPayload {
    return {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      team: user.team || undefined,
    };
  }

  /**
   * Validate user role
   */
  validateRole(userRole: string, requiredRole: 'user' | 'manager'): boolean {
    if (requiredRole === 'manager') {
      return userRole === 'manager';
    }
    return true; // 'user' role is default, everyone has access
  }
}

export const authService = new AuthService();
