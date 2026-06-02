import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { tokenStorage } from '../../services/auth/tokenStorage';
import { authService } from '../../services/auth/authService';
import {
  LoginDto,
  LoginResponse,
  UserProfileDto,
} from '../../types/api/auth.types';

export interface AuthState {
  user: UserProfileDto | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  loginModalOpen: boolean;
}

// Dummy user data
const DUMMY_USER: UserProfileDto = {
  id: 'demo-user-123',
  email: 'demo@example.com',
  firstName: 'Demo',
  lastName: 'User',
  roles: ['admin'],
  avatarUrl: 'https://i.pravatar.cc/150?img=1',
  createdAt: new Date().toISOString(),
};

const DUMMY_TOKEN = 'dummy-jwt-token-mock-mode';

const initialState: AuthState = {
  user: tokenStorage.isAuthenticated()
    ? (tokenStorage.getUser() as User)
    : null,
  token: tokenStorage.getAccessToken(),
  isAuthenticated: tokenStorage.isAuthenticated(),
  isLoading: false,
  error: null,
  loginModalOpen: false,
};

// Async thunks - Uses authService
export const loginUser = createAsyncThunk<LoginResponse, LoginDto>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);
      return response;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const logoutUser = createAsyncThunk<void, void>(
  'auth/logout',
  async () => {
    await authService.logout();
  }
);

export const refreshToken = createAsyncThunk<string, void>(
  'auth/refreshToken',
  async () => {
    const response = await authService.refreshToken();
    return response.accessToken;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserProfileDto | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      if (action.payload) {
        tokenStorage.setUser(action.payload);
      }
    },
    setToken: (state, action: PayloadAction<string | null>) => {
      state.token = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    clearAuth: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      tokenStorage.clearAuth();
    },
    setLoginModalOpen: (state, action: PayloadAction<boolean>) => {
      state.loginModalOpen = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.loginModalOpen = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.error = (action.payload as Error)?.message || 'Login failed';
      });

    // Logout
    builder
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        // Still clear auth even if logout API fails
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.error = (action.payload as Error)?.message || 'Logout failed';
      });

    // Refresh Token
    builder
      .addCase(refreshToken.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(refreshToken.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
      });
  },
});

export const { setUser, setToken, clearAuth, setLoginModalOpen, clearError } =
  authSlice.actions;

export default authSlice.reducer;
