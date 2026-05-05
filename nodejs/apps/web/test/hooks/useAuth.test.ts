import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../stores/auth-store';

// Mock the API client
vi.mock('../../lib/api-client', () => ({
  apiClient: {
    login: vi.fn(),
    register: vi.fn(),
    getProfile: vi.fn(),
  },
}));

describe('useAuth Hook', () => {
  beforeEach(() => {
    // Clear localStorage and reset store before each test
    localStorage.clear();
    useAuthStore.setState({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  });

  describe('initial state', () => {
    it('should have unauthenticated initial state', () => {
      const { result } = renderHook(() => useAuth());

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isManager).toBe(false);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });
  });

  describe('login', () => {
    it('should set user and token on successful login', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        name: 'Test User',
        team: 'Engineering',
        role: 'user' as const,
        createdAt: new Date().toISOString(),
      };

      const mockResponse = {
        user: mockUser,
        token: 'mock_access_token',
        refreshToken: 'mock_refresh_token',
      };

      const { apiClient } = await import('../../lib/api-client');
      vi.mocked(apiClient.login).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuth());

      await result.current.login({ username: 'testuser', password: 'password123' });

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
        expect(result.current.user).toEqual(mockUser);
        expect(result.current.isManager).toBe(false);
      });
    });

    it('should identify manager role correctly', async () => {
      const mockManager = {
        id: 1,
        username: 'manager',
        email: 'manager@example.com',
        name: 'Manager User',
        team: 'Management',
        role: 'manager' as const,
        createdAt: new Date().toISOString(),
      };

      const mockResponse = {
        user: mockManager,
        token: 'mock_token',
        refreshToken: 'mock_refresh',
      };

      const { apiClient } = await import('../../lib/api-client');
      vi.mocked(apiClient.login).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuth());

      await result.current.login({ username: 'manager', password: 'password' });

      await waitFor(() => {
        expect(result.current.isManager).toBe(true);
        expect(result.current.user?.role).toBe('manager');
      });
    });

    it('should set error on failed login', async () => {
      const { apiClient } = await import('../../lib/api-client');
      vi.mocked(apiClient.login).mockRejectedValue(new Error('Invalid credentials'));

      const { result } = renderHook(() => useAuth());

      try {
        await result.current.login({ username: 'wrong', password: 'wrong' });
      } catch (error) {
        // Expected to throw
      }

      await waitFor(() => {
        expect(result.current.error).toBe('Invalid credentials');
        expect(result.current.isAuthenticated).toBe(false);
      });
    });
  });

  describe('register', () => {
    it('should set user and token on successful registration', async () => {
      const mockUser = {
        id: 2,
        username: 'newuser',
        email: 'new@example.com',
        name: 'New User',
        team: null,
        role: 'user' as const,
        createdAt: new Date().toISOString(),
      };

      const mockResponse = {
        user: mockUser,
        token: 'mock_token',
        refreshToken: 'mock_refresh',
      };

      const { apiClient } = await import('../../lib/api-client');
      vi.mocked(apiClient.register).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuth());

      await result.current.register({
        username: 'newuser',
        email: 'new@example.com',
        name: 'New User',
        password: 'password123',
      });

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
        expect(result.current.user).toEqual(mockUser);
      });
    });
  });

  describe('logout', () => {
    it('should clear user and token on logout', async () => {
      // Set up authenticated state
      useAuthStore.setState({
        user: {
          id: 1,
          username: 'testuser',
          email: 'test@example.com',
          name: 'Test User',
          team: null,
          role: 'user',
          createdAt: new Date().toISOString(),
        },
        token: 'mock_token',
        refreshToken: 'mock_refresh',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      const { result } = renderHook(() => useAuth());

      expect(result.current.isAuthenticated).toBe(true);

      result.current.logout();

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(false);
        expect(result.current.user).toBeNull();
        expect(localStorage.getItem('auth_token')).toBeNull();
      });
    });
  });

  describe('clearError', () => {
    it('should clear error state', () => {
      useAuthStore.setState({
        error: 'Some error occurred',
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
      });

      const { result } = renderHook(() => useAuth());

      expect(result.current.error).toBe('Some error occurred');

      result.current.clearError();

      expect(result.current.error).toBeNull();
    });
  });
});
