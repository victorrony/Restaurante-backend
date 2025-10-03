import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import dashboardService, {
  DashboardStats,
  SalesData,
  CategoryData,
  WeeklyData,
  TopProduct,
  RecentOrder,
} from '../services/dashboardService';

export const useDashboardData = (role?: string) => {
  const [stats, setStats] = useState<DashboardStats>({
    todayOrders: 0,
    occupiedTables: '0/12',
    todayRevenue: 0,
    todayCustomers: 0,
    avgServiceTime: 0,
    rating: 0,
    previousOrders: 0,
    previousRevenue: 0,
    previousCustomers: 0,
    previousServiceTime: 0,
    previousRating: 0,
  });

  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user } = useSelector((state: RootState) => state.auth);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Buscar dados do dashboard baseado no role do usuário
      const userRole = role || user?.role;
      const data = await dashboardService.getAllDashboardData(userRole);
      
      setStats(data.stats);
      setSalesData(data.salesData);
      setCategoryData(data.categoryData);
      setWeeklyData(data.weeklyData);
      setTopProducts(data.topProducts);
      setRecentOrders(data.recentOrders);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Erro ao carregar dados do dashboard');
      
      // Em caso de erro, usar dados de fallback para não quebrar a interface
      const fallbackStats: DashboardStats = {
        todayOrders: 0,
        occupiedTables: '0/12',
        todayRevenue: 0,
        todayCustomers: 0,
        avgServiceTime: 0,
        rating: 0,
        previousOrders: 0,
        previousRevenue: 0,
        previousCustomers: 0,
        previousServiceTime: 0,
        previousRating: 0,
      };
      
      setStats(fallbackStats);
      setSalesData([]);
      setCategoryData([]);
      setWeeklyData([]);
      setTopProducts([]);
      setRecentOrders([]);
      
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, role]);

  const refreshData = () => {
    fetchDashboardData();
  };

  return {
    stats,
    salesData,
    categoryData,
    weeklyData,
    topProducts,
    recentOrders,
    loading,
    error,
    refreshData,
  };
};