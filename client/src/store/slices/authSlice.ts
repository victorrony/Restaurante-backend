import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { AuthState, LoginRequest, LoginResponse, User, RefreshTokenResponse } from "../../types";
import { authAPI } from "../../services/api";

// Secure initial state - no localStorage usage
const initialState: AuthState = {
   isAuthenticated: false,
   user: null,
   loading: false,
   error: null,
   sessionExpiry: null,
   refreshTokenExpiry: null,
};

// Async thunks
export const login = createAsyncThunk("auth/login", async (credentials: LoginRequest, { rejectWithValue }) => {
   try {
      const response = await authAPI.login(credentials);
      return response;
   } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro no login");
   }
});

export const refreshToken = createAsyncThunk("auth/refreshToken", async (_, { rejectWithValue }) => {
   try {
      const response = await authAPI.refreshToken();
      return response;
   } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro ao renovar token");
   }
});

export const logoutAll = createAsyncThunk("auth/logoutAll", async (_, { rejectWithValue }) => {
   try {
      await authAPI.logoutAll();
   } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro ao fazer logout de todas as sessões");
   }
});

export const getCurrentUser = createAsyncThunk("auth/getCurrentUser", async (_, { rejectWithValue }) => {
   try {
      const response = await authAPI.getCurrentUser();
      return response;
   } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro ao buscar usuário");
   }
});

export const register = createAsyncThunk(
   "auth/register",
   async (userData: Omit<User, "id" | "createdAt" | "active"> & { password: string }, { rejectWithValue }) => {
      try {
         const response = await authAPI.register(userData);
         return response;
      } catch (error: any) {
         return rejectWithValue(error.response?.data?.message || "Erro no registro");
      }
   }
);

const authSlice = createSlice({
   name: "auth",
   initialState,
   reducers: {
      logout: (state) => {
         state.isAuthenticated = false;
         state.user = null;
         state.loading = false; // Ensure loading is always cleared on logout
         state.error = null;
         state.sessionExpiry = null;
         state.refreshTokenExpiry = null;
      },
      clearError: (state) => {
         state.error = null;
      },
      setTokenExpiry: (state, action: PayloadAction<{ sessionExpiry: string; refreshTokenExpiry: string }>) => {
         state.sessionExpiry = action.payload.sessionExpiry;
         state.refreshTokenExpiry = action.payload.refreshTokenExpiry;
      },
      updateSessionExpiry: (state, action: PayloadAction<string>) => {
         state.sessionExpiry = action.payload;
      },
   },
   extraReducers: (builder) => {
      builder
         // Login
         .addCase(login.pending, (state) => {
            state.loading = true;
            state.error = null;
         })
         .addCase(login.fulfilled, (state, action: PayloadAction<LoginResponse>) => {
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload.user;
            state.error = null;
            state.sessionExpiry = action.payload.expiresAt;
            state.refreshTokenExpiry = action.payload.refreshExpiresAt;
         })
         .addCase(login.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
         })
         // Get Current User
         .addCase(getCurrentUser.pending, (state) => {
            state.loading = true;
         })
         .addCase(getCurrentUser.fulfilled, (state, action: PayloadAction<User>) => {
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload;
         })
         .addCase(getCurrentUser.rejected, (state) => {
            state.loading = false;
            state.isAuthenticated = false;
            state.user = null;
            state.sessionExpiry = null;
            state.refreshTokenExpiry = null;
         })
         // Register
         .addCase(register.pending, (state) => {
            state.loading = true;
            state.error = null;
         })
         .addCase(register.fulfilled, (state) => {
            state.loading = false;
            state.error = null;
         })
         .addCase(register.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
         })
         // Refresh Token
         .addCase(refreshToken.pending, (state) => {
            // Don't set loading for refresh token to avoid UI interruption
         })
         .addCase(refreshToken.fulfilled, (state, action: PayloadAction<RefreshTokenResponse>) => {
            state.sessionExpiry = action.payload.expiresAt;
            state.isAuthenticated = true;
         })
         .addCase(refreshToken.rejected, (state) => {
            state.isAuthenticated = false;
            state.user = null;
            state.sessionExpiry = null;
            state.refreshTokenExpiry = null;
         })
         // Logout All
         .addCase(logoutAll.pending, (state) => {
            state.loading = true;
         })
         .addCase(logoutAll.fulfilled, (state) => {
            state.loading = false;
            state.isAuthenticated = false;
            state.user = null;
            state.sessionExpiry = null;
            state.refreshTokenExpiry = null;
         })
         .addCase(logoutAll.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
         });
   },
});

export const { logout, clearError, setTokenExpiry, updateSessionExpiry } = authSlice.actions;
export default authSlice.reducer;
