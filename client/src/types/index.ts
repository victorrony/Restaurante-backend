export interface User {
   id: string;
   email: string;
   name: string;
   phone?: string;
   role: "ADMIN" | "RECEPCIONISTA" | "COZINHEIRA";
   active: boolean;
   createdAt: string;
   lastLoginAt?: string;
   failedLoginAttempts?: number;
   lockedUntil?: Date | null;
   passwordChangedAt?: Date | null;
}

export interface AuthState {
   isAuthenticated: boolean;
   user: User | null;
   loading: boolean;
   error: string | null;
   sessionExpiry: string | null;
   refreshTokenExpiry: string | null;
}

export interface MenuItem {
   id: string;
   name: string;
   description?: string;
   price: number;
   image?: string;
   available: boolean;
   preparationTime?: number;
   categoryId: string;
   category: Category;
   // Flags vindos do backend para montagem/agrupamento
   isBase?: boolean;
   isProteina?: boolean;
   isAcompanhamento?: boolean;
   isBebida?: boolean;
   isPratoDoDia?: boolean;
   isSobremesa?: boolean;
}

export interface Category {
   id: string;
   name: string;
   description?: string;
   active: boolean;
   order?: number;
}

export interface Table {
   id: string;
   number: number;
   capacity: number;
   status: "LIVRE" | "OCUPADA" | "RESERVADA" | "MANUTENCAO";
   qrCode?: string;
}

export interface Order {
   id: string;
   orderNumber: string;
   status: "PENDENTE" | "EM_PREPARACAO" | "PRONTO" | "SERVIDO" | "CANCELADO";
   totalAmount: number;
   notes?: string;
   createdAt: string;
   updatedAt: string;
   tableId: string;
   table: Table;
   userId: string;
   user: Pick<User, "name" | "email">;
   orderItems: OrderItem[];
}

export interface OrderItem {
   id: string;
   quantity: number;
   price: number;
   notes?: string;
   status: "PENDENTE" | "EM_PREPARACAO" | "PRONTO" | "SERVIDO" | "CANCELADO";
   orderId: string;
   menuItemId: string;
   menuItem: MenuItem;
}

export interface Reservation {
   id: string;
   date: string;
   time: string;
   guests: number;
   customerName: string;
   customerPhone: string;
   customerEmail?: string;
   status: "CONFIRMADA" | "CANCELADA" | "FINALIZADA";
   notes?: string;
   createdAt: string;
   tableId: string;
   table: Table;
   userId?: string;
   user?: Pick<User, "name" | "email">;
}

export interface Ingredient {
   id: string;
   name: string;
   unit: string;
   stockQty: number;
   minStockQty: number;
   cost: number;
}

export interface Feedback {
   id: string;
   rating: number;
   comment?: string;
   serviceRating?: number;
   foodRating?: number;
   createdAt: string;
   userId?: string;
   user?: Pick<User, "name" | "email">;
}

export interface ApiResponse<T> {
   data?: T;
   message?: string;
   error?: string;
   success: boolean;
}

export interface LoginRequest {
   email: string;
   password: string;
}

export interface LoginResponse {
   token: string;
   user: User;
   expiresAt: string;
   refreshExpiresAt: string;
}

export interface CreateOrderRequest {
   tableId: string;
   items: {
      menuItemId: string;
      quantity: number;
      price: number;
      notes?: string;
   }[];
   notes?: string;
}

export interface UpdateOrderStatusRequest {
   status: "PENDENTE" | "EM_PREPARACAO" | "PRONTO" | "SERVIDO" | "CANCELADO";
}

export interface RefreshTokenResponse {
   token: string;
   expiresAt: string;
}

export interface SessionInfo {
   id: string;
   device: string;
   ipAddress: string;
   lastActivity: string;
   current: boolean;
}

export interface ForgotPasswordRequest {
   email: string;
}

export interface ForgotPasswordResponse {
   message: string;
   success: boolean;
}

export interface ResetPasswordRequest {
   token: string;
   newPassword: string;
   confirmPassword: string;
}

export interface ResetPasswordResponse {
   message: string;
   success: boolean;
}

export interface PasswordStrength {
   score: number;
   label: string;
   color: string;
   hasMinLength: boolean;
   hasUppercase: boolean;
   hasLowercase: boolean;
   hasNumber: boolean;
   hasSpecialChar: boolean;
}

export interface AuthContextType {
   isAuthenticated: boolean;
   user: User | null;
   token: string | null;
   login: (credentials: LoginRequest) => Promise<void>;
   logout: () => Promise<void>;
   logoutAll: () => Promise<void>;
   refreshToken: () => Promise<boolean>;
   loading: boolean;
   error: string | null;
   sessionExpiry: string | null;
   clearError: () => void;
   initialCheckComplete: boolean;
}

export interface TableAccount {
   table: Table;
   orders: Order[];
   totalAmount: number;
   totalItems: number;
   isReadyToClose: boolean;
}

export interface AccountSummary {
   subtotal: number;
   serviceCharge: number;
   tax: number;
   totalAmount: number;
   itemCount: number;
}

export interface PaymentMethod {
   id: string;
   name: string;
   icon: string;
   description?: string;
}

export interface CloseAccountRequest {
   tableId: string;
   paymentMethod: string;
   serviceChargeRate?: number;
   taxRate?: number;
   notes?: string;
}

export interface Receipt {
   id: string;
   tableNumber: number;
   orderIds: string[];
   items: {
      name: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
   }[];
   subtotal: number;
   serviceCharge: number;
   tax: number;
   totalAmount: number;
   paymentMethod: string;
   closedAt: string;
   closedBy: string;
}
