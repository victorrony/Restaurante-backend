import axios, { AxiosResponse } from "axios";
import {
   LoginRequest,
   LoginResponse,
   User,
   MenuItem,
   Category,
   Order,
   CreateOrderRequest,
   UpdateOrderStatusRequest,
   Table,
   Reservation,
   Ingredient,
   Feedback,
   RefreshTokenResponse,
   SessionInfo,
   CloseAccountRequest,
} from "../types";

// Configuração base do axios
// Normalize REACT_APP_API_URL in case someone accidentally put a fallback like:
// "http://localhost:5001/api || https://.../api" in the env (this would be bundled
// literally and cause requests to go to a bad URL). Prefer a safe runtime selection.
function getApiBaseUrl(): string {
   const raw = process.env.REACT_APP_API_URL || "";
   if (!raw) return "";

   // If env contains a literal '||', split and choose dev/prod appropriate value
   if (raw.includes("||")) {
      const parts = raw
         .split("||")
         .map((p) => p.trim())
         .filter(Boolean);
      try {
         const hostname = typeof window !== "undefined" ? window.location.hostname : "";
         // If running locally prefer the localhost entry, otherwise prefer non-localhost
         if (hostname === "localhost" || hostname === "127.0.0.1") {
            return parts.find((p) => p.includes("localhost") || p.includes("127.0.0.1")) || parts[0];
         }
         return parts.find((p) => !p.includes("localhost") && !p.includes("127.0.0.1")) || parts[0];
      } catch (e) {
         return parts[0];
      }
   }

   return raw;
}

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
   baseURL: API_BASE_URL,
   headers: {
      "Content-Type": "application/json",
   },
   withCredentials: true, // Enable cookies for httpOnly refresh tokens
});

// Token storage for interceptors
let currentAccessToken: string | null = null;
let isRefreshing = false;
let failedQueue: Array<{ resolve: Function; reject: Function }> = [];

const processQueue = (error: any, token: string | null = null) => {
   failedQueue.forEach((prom) => {
      if (error) {
         prom.reject(error);
      } else {
         prom.resolve(token);
      }
   });

   failedQueue = [];
};

// Function to set access token from AuthContext
export const setAccessToken = (token: string | null) => {
   currentAccessToken = token;
};

// Function to get current access token
export const getAccessToken = () => currentAccessToken;

// Request interceptor to add access token
api.interceptors.request.use(
   (config) => {
      if (currentAccessToken) {
         config.headers.Authorization = `Bearer ${currentAccessToken}`;
      }
      return config;
   },
   (error) => {
      return Promise.reject(error);
   }
);

// Response interceptor for automatic token refresh
api.interceptors.response.use(
   (response) => response,
   async (error) => {
      const originalRequest = error.config;

      // Add detailed logging for debugging
      if (error.response?.status === 401) {
         console.log("[AUTH] 401 Unauthorized error details:", {
            url: originalRequest?.url,
            method: originalRequest?.method,
            withCredentials: originalRequest?.withCredentials,
            headers: originalRequest?.headers,
            responseData: error.response?.data,
            cookies: document.cookie,
            isRetry: originalRequest._retry
         });
      }

      if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/refresh')) {
         if (isRefreshing) {
            // If already refreshing, queue the request
            console.log("[AUTH] Queueing request while refresh in progress");
            return new Promise((resolve, reject) => {
               failedQueue.push({ resolve, reject });
            })
               .then((token) => {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                  return api(originalRequest);
               })
               .catch((err) => {
                  return Promise.reject(err);
               });
         }

         originalRequest._retry = true;
         isRefreshing = true;

         try {
            console.log("[AUTH] Attempting token refresh...");

            // Create a fresh axios instance for refresh to avoid interceptor recursion
            const refreshInstance = axios.create({
               baseURL: API_BASE_URL,
               headers: {
                  "Content-Type": "application/json",
               },
               withCredentials: true, // Critical: ensure cookies are sent
               timeout: 10000 // 10 second timeout for refresh
            });

            const response = await refreshInstance.post("/auth/refresh");
            const { token } = response.data;

            console.log("[AUTH] Token refresh successful");
            currentAccessToken = token;
            processQueue(null, token);

            // Retry the original request
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
         } catch (refreshError: unknown) {
            const isAxiosError = (err: unknown): err is { response?: { status?: number; data?: any }; message?: string } => {
               return typeof err === 'object' && err !== null && ('response' in err || 'message' in err);
            };

            console.error("[AUTH] Token refresh failed:", {
               status: isAxiosError(refreshError) ? refreshError.response?.status : undefined,
               data: isAxiosError(refreshError) ? refreshError.response?.data : undefined,
               message: isAxiosError(refreshError) ? refreshError.message : String(refreshError),
               cookies: document.cookie
            });

            processQueue(refreshError, null);
            currentAccessToken = null;

            // Dispatch logout event
            window.dispatchEvent(new CustomEvent("auth-logout", {
               detail: {
                  reason: "token_refresh_failed",
                  error: isAxiosError(refreshError)
                     ? (refreshError.response?.data || refreshError.message)
                     : String(refreshError)
               }
            }));

            return Promise.reject(refreshError);
         } finally {
            isRefreshing = false;
         }
      }

      return Promise.reject(error);
   }
);

// Auth API
export const authAPI = {
   login: async (credentials: LoginRequest): Promise<LoginResponse> => {
      const response: AxiosResponse<{
         accessToken: string;
         expiresAt: string;
         user: User;
         session: { expiresAt: string };
      }> = await api.post("/auth/login", credentials);

      const backendData = response.data;
      currentAccessToken = backendData.accessToken;

      // Map backend response to frontend expected structure
      const mappedResponse: LoginResponse = {
         token: backendData.accessToken,
         expiresAt: backendData.expiresAt,
         refreshExpiresAt: backendData.session.expiresAt,
         user: backendData.user
      };

      return mappedResponse;
   },

   register: async (userData: Omit<User, "id" | "createdAt" | "active"> & { password: string }): Promise<User> => {
      const response: AxiosResponse<{ user: User }> = await api.post("/auth/register", userData);
      return response.data.user;
   },

   getCurrentUser: async (): Promise<User> => {
      const response: AxiosResponse<{ user: User; security: any }> = await api.get("/auth/me");
      return response.data.user;
   },

   refreshToken: async (): Promise<RefreshTokenResponse> => {
      console.log("[AUTH] Manual refresh token call, cookies:", document.cookie);

      // Use a separate instance to avoid interceptor issues
      const refreshInstance = axios.create({
         baseURL: API_BASE_URL,
         headers: {
            "Content-Type": "application/json",
         },
         withCredentials: true,
         timeout: 10000
      });

      const response: AxiosResponse<RefreshTokenResponse> = await refreshInstance.post("/auth/refresh");
      const { token } = response.data;
      console.log("[AUTH] Manual refresh successful");
      currentAccessToken = token;
      return response.data;
   },

   logout: async (): Promise<void> => {
      try {
         await api.post("/auth/logout");
      } finally {
         currentAccessToken = null;
      }
   },

   logoutAll: async (): Promise<void> => {
      try {
         await api.post("/auth/logout-all");
      } finally {
         currentAccessToken = null;
      }
   },

   getSessions: async (): Promise<SessionInfo[]> => {
      const response: AxiosResponse<SessionInfo[]> = await api.get("/auth/sessions");
      return response.data;
   },

   revokeSession: async (sessionId: string): Promise<void> => {
      await api.delete(`/auth/sessions/${sessionId}`);
   },
};

// Menu API
export const menuAPI = {
   getMenuItems: async (options?: { includeAll?: boolean }): Promise<MenuItem[]> => {
      const response: AxiosResponse<MenuItem[]> = await api.get("/menu", {
         params: options?.includeAll ? { includeAll: true } : undefined,
      });
      return response.data;
   },

   getCategories: async (): Promise<Category[]> => {
      const response: AxiosResponse<Category[]> = await api.get("/menu/categories");
      return response.data;
   },

   createCategory: async (data: { name: string; description?: string; order?: number }): Promise<Category> => {
      const response: AxiosResponse<Category> = await api.post("/menu/categories", data);
      return response.data;
   },

   createMenuItem: async (item: Omit<MenuItem, "id" | "category">): Promise<MenuItem> => {
      const response: AxiosResponse<MenuItem> = await api.post("/menu", item);
      return response.data;
   },

   updateMenuItem: async (id: string, item: Partial<MenuItem>): Promise<MenuItem> => {
      const response: AxiosResponse<MenuItem> = await api.put(`/menu/${id}`, item);
      return response.data;
   },

   deleteMenuItem: async (id: string): Promise<void> => {
      await api.delete(`/menu/${id}`);
   },

   // Get menu items filtered by type for order selection
   getMenuItemsByType: async (
      type: "isBase" | "isProteina" | "isAcompanhamento" | "isBebida" | "isPratoDoDia"
   ): Promise<MenuItem[]> => {
      const response: AxiosResponse<MenuItem[]> = await api.get("/menu");
      return response.data.filter((item) => item[type] && item.available);
   },
};

// Orders API
export const ordersAPI = {
   getOrders: async (params?: { status?: string; tableId?: string }): Promise<Order[]> => {
      const response: AxiosResponse<Order[]> = await api.get("/orders", { params });
      return response.data;
   },

   createOrder: async (order: CreateOrderRequest): Promise<Order> => {
      const response: AxiosResponse<Order> = await api.post("/orders", order);
      return response.data;
   },

   updateOrderStatus: async (id: string, data: UpdateOrderStatusRequest): Promise<Order> => {
      const response: AxiosResponse<Order> = await api.put(`/orders/${id}/status`, data);
      return response.data;
   },

   updateOrderItemStatus: async (orderId: string, itemId: string, data: UpdateOrderStatusRequest): Promise<any> => {
      const response: AxiosResponse<any> = await api.put(`/orders/${orderId}/item/${itemId}/status`, data);
      return response.data;
   },

   // Get orders by table for account closing
   getOrdersByTable: async (tableId: string): Promise<Order[]> => {
      const response: AxiosResponse<Order[]> = await api.get(`/orders`, { params: { tableId } });
      return response.data;
   },

   // Close account for a table
   closeAccount: async (data: { tableId: string; paymentMethod: string; serviceChargeRate?: number; taxRate?: number; notes?: string }): Promise<any> => {
      const response: AxiosResponse<any> = await api.post(`/orders/close-account`, data);
      return response.data;
   },
};

// Tables API
export const tablesAPI = {
   getTables: async (): Promise<Table[]> => {
      const response = await api.get("/tables");
      // A API retorna um objeto com { data, pagination, filters }
      // Extrair apenas os dados das mesas
      return response.data.data || [];
   },

   createTable: async (table: Omit<Table, "id" | "qrCode">): Promise<Table> => {
      const response = await api.post("/tables", table);
      // A API retorna { message, data }
      return response.data.data || response.data;
   },

   updateTableStatus: async (id: string, status: Table["status"], capacity: number): Promise<Table> => {
      const response = await api.put(`/tables/${id}/status`, { status, capacity });
      // A API retorna { message, data }
      return response.data.data || response.data;
   },

   getTableQR: async (number: number): Promise<{ qrCode: string }> => {
      const response: AxiosResponse<{ qrCode: string }> = await api.get(`/tables/${number}/qr`);
      return response.data;
   },
};

// Reservations API
export const reservationsAPI = {
   getReservations: async (params?: { date?: string; status?: string }): Promise<Reservation[]> => {
      const response: AxiosResponse<Reservation[]> = await api.get("/reservations", { params });
      return response.data;
   },

   createReservation: async (reservation: Omit<Reservation, "id" | "createdAt" | "user">): Promise<Reservation> => {
      const response: AxiosResponse<Reservation> = await api.post("/reservations", reservation);
      return response.data;
   },

   updateReservationStatus: async (id: string, status: Reservation["status"]): Promise<Reservation> => {
      const response: AxiosResponse<Reservation> = await api.put(`/reservations/${id}/status`, { status });
      return response.data;
   },

   checkAvailability: async (params: { date: string; time: string; guests: number }): Promise<Table[]> => {
      const response: AxiosResponse<Table[]> = await api.get("/reservations/availability", { params });
      return response.data;
   },
};

// Inventory API
export const inventoryAPI = {
   getIngredients: async (): Promise<{
      ingredients: Ingredient[];
      lowStockCount: number;
      lowStockIngredients: Ingredient[];
   }> => {
      const response = await api.get("/inventory");
      return response.data;
   },

   createIngredient: async (ingredient: Omit<Ingredient, "id">): Promise<Ingredient> => {
      const response: AxiosResponse<Ingredient> = await api.post("/inventory", ingredient);
      return response.data;
   },

   updateIngredient: async (id: string, ingredient: Partial<Ingredient>): Promise<Ingredient> => {
      const response: AxiosResponse<Ingredient> = await api.put(`/inventory/${id}`, ingredient);
      return response.data;
   },

   updateStock: async (id: string, data: { quantity: number; operation: "add" | "subtract" }): Promise<Ingredient> => {
      const response: AxiosResponse<Ingredient> = await api.put(`/inventory/${id}/stock`, data);
      return response.data;
   },

   getLowStock: async (): Promise<Ingredient[]> => {
      const response: AxiosResponse<Ingredient[]> = await api.get("/inventory/low-stock");
      return response.data;
   },
};

// Feedback API
export const feedbackAPI = {
   getFeedbacks: async (): Promise<{ feedbacks: Feedback[]; statistics: any }> => {
      const response = await api.get("/feedback");
      return response.data;
   },

   createFeedback: async (feedback: Omit<Feedback, "id" | "createdAt" | "user">): Promise<Feedback> => {
      const response: AxiosResponse<Feedback> = await api.post("/feedback", feedback);
      return response.data;
   },

   getStatistics: async (period?: string): Promise<any> => {
      const response = await api.get("/feedback/statistics", { params: { period } });
      return response.data;
   },
};

// Reports API
export const reportsAPI = {
   getSalesReport: async (params: { startDate?: string; endDate?: string; period?: string }): Promise<any> => {
      const response = await api.get("/reports/sales", { params });
      return response.data;
   },

   getPerformanceReport: async (date?: string): Promise<any> => {
      const response = await api.get("/reports/performance", { params: { date } });
      return response.data;
   },

   getInventoryReport: async (): Promise<any> => {
      const response = await api.get("/reports/inventory");
      return response.data;
   },
};

// Users API
export const usersAPI = {
   getUsers: async (): Promise<User[]> => {
      const response: AxiosResponse<User[]> = await api.get("/users");
      return response.data;
   },

   createUser: async (userData: Omit<User, "id" | "createdAt"> & { password: string }): Promise<User> => {
      const response: AxiosResponse<{ user: User }> = await api.post("/auth/register", userData);
      return response.data.user;
   },

   updateUser: async (id: string, user: Partial<User>): Promise<User> => {
      const response: AxiosResponse<User> = await api.put(`/users/${id}`, user);
      return response.data;
   },

   deleteUser: async (id: string): Promise<void> => {
      await api.delete(`/users/${id}`);
   },
};

// Export the configured api instance
export default api;

// Initialize token on module load if available
// This will be set by the AuthContext when tokens are available
export const initializeToken = (token: string | null) => {
   currentAccessToken = token;
};
