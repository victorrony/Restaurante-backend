import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "../store/store";
import {
   login as loginAction,
   logout as logoutAction,
   refreshToken as refreshTokenAction,
   logoutAll as logoutAllAction,
   clearError as clearErrorAction,
   getCurrentUser
} from "../store/slices/authSlice";
import { AuthContextType, LoginRequest } from "../types";
import { authAPI, setAccessToken as setApiAccessToken } from "../services/api";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
   children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
   const dispatch = useDispatch<AppDispatch>();
   const { isAuthenticated, user, loading, error, sessionExpiry, refreshTokenExpiry } = useSelector(
      (state: RootState) => state.auth
   );

   // Memory-only token storage - never persisted
   const [accessToken, setAccessToken] = useState<string | null>(null);
   const [initialCheckComplete, setInitialCheckComplete] = useState(false);
   const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
   const refreshPromiseRef = useRef<Promise<boolean> | null>(null);
   const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);


   // Token refresh with deduplication
   const refreshToken = useCallback(async (): Promise<boolean> => {
      // Prevent multiple simultaneous refresh requests
      if (refreshPromiseRef.current) {
         console.log("[AUTH] Refresh already in progress, waiting...");
         return refreshPromiseRef.current;
      }

      const refreshPromise = (async () => {
         try {
            console.log("[AUTH] Starting token refresh process, cookies:", document.cookie);
            const result = await dispatch(refreshTokenAction()).unwrap();

            // Update memory token and API service
            setAccessToken(result.token);
            setApiAccessToken(result.token);

            console.log("[AUTH] Token refresh successful, new token set");
            return true;
         } catch (error: unknown) {
            console.error("[AUTH] Token refresh failed:", {
               error: error,
               cookies: document.cookie,
               isNetworkError: error instanceof Error ? error.message.includes('Network') : false,
               response: (error as any)?.response || 'No response'
            });
            return false;
         } finally {
            refreshPromiseRef.current = null;
         }
      })();

      refreshPromiseRef.current = refreshPromise;
      return refreshPromise;
   }, [dispatch]);

   // Enhanced logout
   const logout = useCallback(async (): Promise<void> => {
      try {
         await authAPI.logout();
      } catch (error) {
         // Continue with logout even if API call fails
         console.warn("Logout API call failed:", error);
      } finally {
         // Clear all state and API service token
         dispatch(logoutAction());
         setAccessToken(null);
         setApiAccessToken(null);

         // Clear refresh timeout
         if (refreshTimeoutRef.current) {
            clearTimeout(refreshTimeoutRef.current);
            refreshTimeoutRef.current = null;
         }

         // Clear refresh promise
         refreshPromiseRef.current = null;
      }
   }, [dispatch]);

   // Automatic token refresh - simplified for now
   const scheduleTokenRefresh = useCallback((expiryTime: string) => {
      // Basic implementation without complex dependencies
      console.log("Token refresh scheduled for:", expiryTime);
   }, []);

   // Enhanced login with automatic refresh scheduling
   const login = useCallback(async (credentials: LoginRequest): Promise<void> => {
      try {
         const result = await dispatch(loginAction(credentials)).unwrap();

         // Store access token in memory only and update API service
         setAccessToken(result.token);
         setApiAccessToken(result.token);

         // TODO: Schedule automatic refresh later
      } catch (error) {
         throw error;
      }
   }, [dispatch]);

   // Logout from all devices
   const logoutAll = useCallback(async (): Promise<void> => {
      try {
         await dispatch(logoutAllAction()).unwrap();
      } catch (error) {
         console.warn("Logout all API call failed:", error);
      } finally {
         // Clear local state and API service token
         setAccessToken(null);
         setApiAccessToken(null);

         if (refreshTimeoutRef.current) {
            clearTimeout(refreshTimeoutRef.current);
            refreshTimeoutRef.current = null;
         }

         refreshPromiseRef.current = null;
      }
   }, [dispatch]);

   // Clear errors
   const clearError = useCallback(() => {
      dispatch(clearErrorAction());
   }, [dispatch]);

   // Check for existing session on mount with retry logic
   useEffect(() => {
      const checkExistingSession = async (retryCount = 0) => {
         const maxRetries = 2;

         try {
            // First try to refresh token to get a new access token
            const refreshResult = await refreshToken();

            if (refreshResult) {
               // If refresh successful, get current user data
               try {
                  const userData = await dispatch(getCurrentUser()).unwrap();
                  console.info("Session restored successfully:", {
                     userId: userData?.id,
                     role: userData?.role,
                     email: userData?.email
                  });
                  // Success - mark as complete
                  setInitialCheckComplete(true);
               } catch (userError) {
                  console.error("Failed to get current user after refresh:", userError);
                  // Refresh worked but getCurrentUser failed - clear everything
                  dispatch(logoutAction());
                  setAccessToken(null);
                  setApiAccessToken(null);
                  setInitialCheckComplete(true);
               }
            } else {
               // Refresh failed, clear everything
               dispatch(logoutAction());
               setAccessToken(null);
               setApiAccessToken(null);
               console.info("No valid refresh token found");
               // Failed but completed - mark as complete
               setInitialCheckComplete(true);
            }
         } catch (error) {
            // Retry logic for network errors or temporary failures
            if (retryCount < maxRetries && error instanceof Error) {
               const isNetworkError = error.message.includes('Network Error') ||
                                     error.message.includes('timeout') ||
                                     error.message.includes('503') ||
                                     error.message.includes('502');

               if (isNetworkError) {
                  console.warn(`Session check failed (attempt ${retryCount + 1}/${maxRetries + 1}), retrying...`, error);
                  setTimeout(() => checkExistingSession(retryCount + 1), 1000 * (retryCount + 1));
                  return; // Early return - don't mark as complete yet
               }
            }

            // No valid session or non-retryable error - this is expected on first visit or expired session
            console.info("No existing session found:", error);
            // Ensure loading is cleared when no session exists
            dispatch(logoutAction());
            setAccessToken(null);
            setApiAccessToken(null);
            // Error but completed - mark as complete
            setInitialCheckComplete(true);
         }
      };

      // Run the initial check once when the component mounts
      // and only if we haven't completed it yet
      if (!initialCheckComplete) {
         checkExistingSession(0);
      }
   }, [dispatch, initialCheckComplete, refreshToken]);

   // Safety timeout to ensure loading never gets stuck indefinitely
   useEffect(() => {
      if (loading && !isAuthenticated) {
         // Clear any existing timeout
         if (loadingTimeoutRef.current) {
            clearTimeout(loadingTimeoutRef.current);
         }

         // Set a timeout to force clear loading state after 30 seconds
         loadingTimeoutRef.current = setTimeout(() => {
            console.warn("Loading timeout reached, forcing logout to clear state");
            dispatch(logoutAction());
            setInitialCheckComplete(true);
         }, 30000);
      } else {
         // Clear timeout if loading is false or user is authenticated
         if (loadingTimeoutRef.current) {
            clearTimeout(loadingTimeoutRef.current);
            loadingTimeoutRef.current = null;
         }
      }

      return () => {
         if (loadingTimeoutRef.current) {
            clearTimeout(loadingTimeoutRef.current);
         }
      };
   }, [loading, isAuthenticated, dispatch]);

   // Schedule refresh when session expiry changes
   useEffect(() => {
      if (sessionExpiry && isAuthenticated && accessToken) {
         scheduleTokenRefresh(sessionExpiry);
      }

      return () => {
         if (refreshTimeoutRef.current) {
            clearTimeout(refreshTimeoutRef.current);
         }
      };
   }, [sessionExpiry, isAuthenticated, accessToken, scheduleTokenRefresh]);

   // Session timeout warning (30 minutes before refresh token expires)
   useEffect(() => {
      if (!refreshTokenExpiry) return;

      const warningTime = new Date(refreshTokenExpiry).getTime() - 30 * 60 * 1000; // 30 minutes before
      const now = Date.now();
      const timeUntilWarning = warningTime - now;

      if (timeUntilWarning > 0) {
         const warningTimeout = setTimeout(() => {
            // Dispatch custom event for session timeout warning
            window.dispatchEvent(new CustomEvent("session-timeout-warning", {
               detail: { expiresAt: refreshTokenExpiry }
            }));
         }, timeUntilWarning);

         return () => clearTimeout(warningTimeout);
      }
   }, [refreshTokenExpiry]);

   // Cleanup on unmount
   useEffect(() => {
      return () => {
         if (refreshTimeoutRef.current) {
            clearTimeout(refreshTimeoutRef.current);
         }
         if (loadingTimeoutRef.current) {
            clearTimeout(loadingTimeoutRef.current);
         }
      };
   }, []);

   const contextValue: AuthContextType = {
      isAuthenticated,
      user,
      token: accessToken,
      login,
      logout,
      logoutAll,
      refreshToken,
      loading: loading || !initialCheckComplete, // Include initial check in loading state
      error,
      sessionExpiry,
      clearError,
      initialCheckComplete, // Expose this to components that need it
   };

   return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
   const context = useContext(AuthContext);
   if (context === undefined) {
      throw new Error("useAuth must be used within an AuthProvider");
   }
   return context;
};

export default AuthContext;