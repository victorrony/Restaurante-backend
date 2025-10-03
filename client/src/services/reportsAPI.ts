import api from './api';

export interface SalesData {
  totalRevenue: number;
  totalOrders: number;
  averageTicket: number;
  customersServed: number;
  period: string;
}

export interface TopItem {
  name: string;
  quantity: number;
  revenue: number;
}

export interface PerformanceMetric {
  metric: string;
  value: string;
  trend: 'up' | 'down';
  color: 'success' | 'warning' | 'error';
}

export interface RecentOrder {
  id: string;
  table: string;
  items: number;
  total: number;
  status: string;
  time: string;
}

export const reportsAPI = {
  /**
   * Get sales summary data
   */
  getSales: async (period: string = 'today'): Promise<SalesData> => {
    const response = await api.get<SalesData>('/reports/sales', {
      params: { period }
    });
    return response.data;
  },

  /**
   * Get top selling items
   */
  getTopItems: async (period: string = 'today', limit: number = 10): Promise<TopItem[]> => {
    const response = await api.get<TopItem[]>('/reports/top-items', {
      params: { period, limit }
    });
    return response.data;
  },

  /**
   * Get performance metrics
   */
  getPerformanceMetrics: async (period: string = 'today'): Promise<PerformanceMetric[]> => {
    const response = await api.get<PerformanceMetric[]>('/reports/performance', {
      params: { period }
    });
    return response.data;
  },

  /**
   * Get recent orders
   */
  getRecentOrders: async (period: string = 'today', limit: number = 20): Promise<RecentOrder[]> => {
    const response = await api.get<RecentOrder[]>('/reports/recent-orders', {
      params: { period, limit }
    });
    return response.data;
  },
};
