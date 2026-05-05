import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';

export function useAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    loadUser,
    clearError,
  } = useAuthStore();

  // Load user on mount if token exists
  useEffect(() => {
    if (!isAuthenticated && !isLoading && typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      if (token) {
        loadUser();
      }
    }
  }, [isAuthenticated, isLoading, loadUser]);

  const isManager = user?.role === 'manager';

  return {
    user,
    isAuthenticated,
    isLoading,
    isManager,
    error,
    login,
    register,
    logout,
    clearError,
  };
}
