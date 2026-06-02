/**
 * Authentication Context
 * Provides authentication state and methods throughout the application
 * This is a thin wrapper around Redux auth state to ensure single source of truth
 */

import React, { createContext, useContext, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  loginUser,
  logoutUser,
  setUser,
} from '../redux/auth/authSlice';
import { RootState, AppDispatch } from '../redux/store';
import { authService } from '../services/auth/authService';
import {
  LoginDto,
  RegisterDto,
  UserProfileDto,
} from '../types/api/auth.types';

interface AuthContextType {
  user: UserProfileDto | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginDto) => Promise<void>;
  register: (userData: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: UserProfileDto) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.auth
  );

  /**
   * Login user - dispatches Redux action
   */
  const login = useCallback(
    async (credentials: LoginDto): Promise<void> => {
      await dispatch(loginUser(credentials));
    },
    [dispatch]
  );

  /**
   * Register new user
   */
  const register = useCallback(
    async (userData: RegisterDto): Promise<void> => {
      await authService.register(userData);
    },
    []
  );

  /**
   * Logout user - dispatches Redux action
   */
  const logout = useCallback(async (): Promise<void> => {
    await dispatch(logoutUser());
  }, [dispatch]);

  /**
   * Update user profile data - dispatches Redux action
   */
  const updateUser = useCallback(
    (updatedUser: UserProfileDto): void => {
      dispatch(setUser(updatedUser));
    },
    [dispatch]
  );

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to use auth context
 * @throws Error if used outside AuthProvider
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export default AuthContext;
