import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/services/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import type { LoginRequest } from '@/types';

export function useAuth() {
  const navigate = useNavigate();
  const { user, accessToken, refreshToken, setSession, logout } = useAuthStore();

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const response = await authApi.login(credentials);
      setSession(response.access_token, response.refresh_token, response.user);
      navigate('/');
    },
    [setSession, navigate]
  );

  const signOut = useCallback(async () => {
    if (refreshToken) {
      await authApi.logout(refreshToken).catch(() => {});
    }
    logout();
    navigate('/login');
  }, [refreshToken, logout, navigate]);

  return {
    user,
    isAuthenticated: !!accessToken,
    login,
    logout: signOut,
  };
}
