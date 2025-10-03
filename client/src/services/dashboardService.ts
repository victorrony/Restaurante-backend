import api from './api';

export interface DashboardStats {
  todayOrders: number;
  previousOrders: number;
  occupiedTables: string;
  todayRevenue: number;
  previousRevenue: number;
  todayCustomers: number;
  previousCustomers: number;
  avgServiceTime: number;
  previousServiceTime: number;
  rating: number;
  previousRating: number;
}

export interface SalesData {
  time: string;
  vendas: number;
  pedidos: number;
}

export interface CategoryData {
  name: string;
  value: number;
  color: string;
}

export interface WeeklyData {
  day: string;
  vendas: number;
  pedidos: number;
}

export interface TopProduct {
  name: string;
  sales: number;
  revenue: number;
  image: string;
}

export interface RecentOrder {
  id: string;
  table: string;
  status: string;
  time: string;
}

const dashboardService = {
  // Buscar estatísticas principais
  async getStats(role?: string): Promise<DashboardStats> {
    try {
      const params = role ? { role } : {};
      const response = await api.get('/dashboard/stats', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar estatísticas do dashboard:', error);
      throw error;
    }
  },

  // Buscar dados de vendas por hora
  async getSalesHourly(role?: string): Promise<SalesData[]> {
    try {
      const params = role ? { role } : {};
      const response = await api.get('/dashboard/sales-hourly', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar vendas por hora:', error);
      throw error;
    }
  },

  // Buscar vendas por categoria
  async getCategorySales(role?: string): Promise<CategoryData[]> {
    try {
      const params = role ? { role } : {};
      const response = await api.get('/dashboard/category-sales', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar vendas por categoria:', error);
      throw error;
    }
  },

  // Buscar performance semanal
  async getWeeklyPerformance(role?: string): Promise<WeeklyData[]> {
    try {
      const params = role ? { role } : {};
      const response = await api.get('/dashboard/weekly-performance', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar performance semanal:', error);
      throw error;
    }
  },

  // Buscar produtos mais vendidos
  async getTopProducts(role?: string): Promise<TopProduct[]> {
    try {
      const params = role ? { role } : {};
      const response = await api.get('/dashboard/top-products', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar produtos mais vendidos:', error);
      throw error;
    }
  },

  // Buscar pedidos recentes
  async getRecentOrders(role?: string): Promise<RecentOrder[]> {
    try {
      const params = role ? { role } : {};
      const response = await api.get('/dashboard/recent-orders', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar pedidos recentes:', error);
      throw error;
    }
  },

  // Buscar todos os dados do dashboard de uma vez (com suporte a role)
  async getAllDashboardData(role?: string): Promise<{
    stats: DashboardStats;
    salesData: SalesData[];
    categoryData: CategoryData[];
    weeklyData: WeeklyData[];
    topProducts: TopProduct[];
    recentOrders: RecentOrder[];
  }> {
    try {
      // Determinar quais dados buscar baseado no role
      const promises = [
        this.getStats(role),
        this.getSalesHourly(role),
        this.getCategorySales(role),
        this.getWeeklyPerformance(role),
        this.getTopProducts(role),
        this.getRecentOrders(role),
      ];

      const results = await Promise.all(promises);
      const [stats, salesData, categoryData, weeklyData, topProducts, recentOrders] = results as [
        DashboardStats,
        SalesData[],
        CategoryData[],
        WeeklyData[],
        TopProduct[],
        RecentOrder[]
      ];

      return {
        stats,
        salesData,
        categoryData,
        weeklyData,
        topProducts,
        recentOrders,
      };
    } catch (error) {
      console.error('Erro ao buscar dados do dashboard:', error);
      throw error;
    }
  },

  // Buscar fila de pedidos da cozinha
  async getKitchenQueue(): Promise<any[]> {
    try {
      const response = await api.get('/dashboard/kitchen-queue');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar fila da cozinha:', error);
      throw error;
    }
  },

  // Buscar pedidos pendentes (recepção)
  async getPendingOrders(): Promise<any[]> {
    try {
      const response = await api.get('/dashboard/pending-orders');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar pedidos pendentes:', error);
      throw error;
    }
  },

  // Buscar status do inventário
  async getInventoryStatus(): Promise<any[]> {
    try {
      const response = await api.get('/dashboard/inventory-status');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar status do inventário:', error);
      throw error;
    }
  },

  // Buscar próximas reservas
  async getReservations(): Promise<any[]> {
    try {
      const response = await api.get('/dashboard/reservations');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar reservas:', error);
      throw error;
    }
  },

  // Buscar alertas do sistema (admin)
  async getSystemAlerts(): Promise<any[]> {
    try {
      const response = await api.get('/dashboard/system-alerts');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar alertas do sistema:', error);
      throw error;
    }
  },

  // Buscar performance da equipe (admin)
  async getStaffPerformance(): Promise<any[]> {
    try {
      const response = await api.get('/dashboard/staff-performance');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar performance da equipe:', error);
      throw error;
    }
  },
};

export default dashboardService;