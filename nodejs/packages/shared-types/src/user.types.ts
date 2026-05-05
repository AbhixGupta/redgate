/**
 * User role types
 */
export type UserRole = 'user' | 'manager';

/**
 * User interface
 */
export interface User {
  id: number;
  username: string;
  email: string;
  name: string;
  team?: string;
  role: UserRole;
  createdAt: Date;
}

/**
 * User creation payload
 */
export interface CreateUserDTO {
  username: string;
  email: string;
  name: string;
  password: string;
  team?: string;
}

/**
 * Login credentials
 */
export interface LoginDTO {
  username: string;
  password: string;
}

/**
 * Auth response with tokens
 */
export interface AuthResponse {
  user: Omit<User, 'password'>;
  accessToken: string;
  refreshToken: string;
}
