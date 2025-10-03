import api from './api';

export interface ProfileData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  active: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
}

export interface SessionData {
  sessionId: string;
  ipAddress: string;
  userAgent?: string;
  location?: string;
  createdAt: string;
  lastActivity: string;
}

export interface RestaurantConfig {
  name: string;
  address: string;
  phone: string;
  email: string;
  openingTime: string;
  closingTime: string;
  serviceCharge: number;
  taxRate: number;
  currency: string;
  language: string;
  timezone: string;
  maxTables: number;
  deliveryEnabled: boolean;
  deliveryFee: number;
}

/**
 * Settings API Service
 */
export const settingsAPI = {
  /**
   * Obter perfil do usuário atual
   */
  getProfile: async (): Promise<ProfileData> => {
    const response = await api.get<ProfileData>('/settings/profile');
    return response.data;
  },

  /**
   * Atualizar perfil do usuário
   */
  updateProfile: async (data: { name: string; phone?: string }): Promise<{ message: string; user: ProfileData }> => {
    const response = await api.put('/settings/profile', data);
    return response.data;
  },

  /**
   * Alterar senha
   */
  changePassword: async (data: PasswordChangeData): Promise<{ message: string }> => {
    const response = await api.put('/settings/password', data);
    return response.data;
  },

  /**
   * Obter preferências do usuário
   */
  getPreferences: async <T = any>(): Promise<T> => {
    const response = await api.get<T>('/settings/preferences');
    return response.data;
  },

  /**
   * Atualizar preferências do usuário
   */
  updatePreferences: async <T = any>(preferences: T): Promise<{ message: string; preferences: T }> => {
    const response = await api.put('/settings/preferences', preferences);
    return response.data;
  },

  /**
   * Obter sessões ativas
   */
  getSessions: async (): Promise<SessionData[]> => {
    const response = await api.get<SessionData[]>('/settings/sessions');
    return response.data;
  },

  /**
   * Encerrar uma sessão específica
   */
  terminateSession: async (sessionId: string): Promise<{ message: string }> => {
    const response = await api.delete(`/settings/sessions/${sessionId}`);
    return response.data;
  },

  /**
   * Encerrar todas as outras sessões (exceto a atual)
   */
  terminateOtherSessions: async (): Promise<{ message: string }> => {
    const response = await api.delete('/settings/sessions/other');
    return response.data;
  },

  /**
   * Obter configurações do restaurante (ADMIN only)
   */
  getRestaurantConfig: async (): Promise<RestaurantConfig> => {
    const response = await api.get<RestaurantConfig>('/settings/restaurant');
    return response.data;
  },

  /**
   * Atualizar configurações do restaurante (ADMIN only)
   */
  updateRestaurantConfig: async (config: RestaurantConfig): Promise<{ message: string; config: RestaurantConfig }> => {
    const response = await api.put('/settings/restaurant', config);
    return response.data;
  },
};

export default settingsAPI;
