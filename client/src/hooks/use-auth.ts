import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';

interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  plan: string;
  onboarded: boolean;
}

interface AuthResponse {
  user: User;
  token: string;
}

export function useAuth() {
  const [token, setToken] = useState<string | null>(() => {
    const storedToken = localStorage.getItem('trndx_token');
    // Clear potentially expired token on initialization
    if (storedToken) {
      console.log('Found stored token, will validate');
    }
    return storedToken;
  });
  const queryClient = useQueryClient();

  const { data: user, isLoading: loading, error } = useQuery({
    queryKey: ['/api/auth/me'],
    enabled: !!token,
    retry: false,
    staleTime: 0,
    cacheTime: 0,
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const response = await apiRequest('POST', '/api/auth/login', credentials);
      return response.json() as Promise<AuthResponse>;
    },
    onSuccess: (data) => {
      setToken(data.token);
      localStorage.setItem('trndx_token', data.token);
      queryClient.setQueryData(['/api/auth/me'], data.user);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (userData: {
      username: string;
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
    }) => {
      const response = await apiRequest('POST', '/api/auth/register', userData);
      return response.json() as Promise<AuthResponse>;
    },
    onSuccess: (data) => {
      setToken(data.token);
      localStorage.setItem('trndx_token', data.token);
      queryClient.setQueryData(['/api/auth/me'], data.user);
    },
  });

  const completeOnboardingMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('PATCH', '/api/auth/onboard');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    },
  });

  const logout = () => {
    setToken(null);
    localStorage.removeItem('trndx_token');
    queryClient.clear();
  };

  // Update API client with token
  useEffect(() => {
    if (token) {
      // This will be handled by the queryClient setup
    }
  }, [token]);

  // Handle auth errors - clear invalid tokens immediately
  useEffect(() => {
    if (error && ((error as any).message?.includes('401') || (error as any).message?.includes('403') || (error as any).message?.includes('Invalid or expired token'))) {
      console.log('Authentication failed, clearing token');
      logout();
    }
  }, [error]);

  return {
    user: user as User | undefined,
    loading: token ? loading : false,
    token,
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout,
    completeOnboarding: completeOnboardingMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isCompletingOnboarding: completeOnboardingMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
  };
}
