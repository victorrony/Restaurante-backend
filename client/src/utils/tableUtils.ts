import { Table, Order } from '../types';
import { RecentOrder } from '../services/dashboardService';

// Table status mapping for display
export const getTableStatusColor = (status: Table["status"]): string => {
  switch (status) {
    case "LIVRE": return "#10b981"; // Green
    case "OCUPADA": return "#f59e0b"; // Amber
    case "RESERVADA": return "#3b82f6"; // Blue
    case "MANUTENCAO": return "#ef4444"; // Red
    default: return "#6b7280"; // Gray
  }
};

export const getTableStatusText = (status: Table["status"]): string => {
  switch (status) {
    case "LIVRE": return "Livre";
    case "OCUPADA": return "Ocupada";
    case "RESERVADA": return "Reservada";
    case "MANUTENCAO": return "Manutenção";
    default: return "N/A";
  }
};

export const getTableStatusBackground = (status: Table["status"]): string => {
  switch (status) {
    case "LIVRE": return "#ecfdf5"; // Light green
    case "OCUPADA": return "#fef3c7"; // Light amber
    case "RESERVADA": return "#dbeafe"; // Light blue
    case "MANUTENCAO": return "#fee2e2"; // Light red
    default: return "#f8fafc"; // Light gray
  }
};

// Calculate table metrics
export const calculateOccupancyRate = (tables: Table[]): number => {
  if (tables.length === 0) return 0;
  const occupiedCount = tables.filter(table => table.status === 'OCUPADA').length;
  return (occupiedCount / tables.length) * 100;
};

export const calculateTableMetrics = (tables: Table[]) => {
  const total = tables.length;
  const available = tables.filter(t => t.status === 'LIVRE').length;
  const occupied = tables.filter(t => t.status === 'OCUPADA').length;
  const reserved = tables.filter(t => t.status === 'RESERVADA').length;
  const maintenance = tables.filter(t => t.status === 'MANUTENCAO').length;

  const totalCapacity = tables.reduce((sum, table) => sum + table.capacity, 0);
  const occupancyRate = total > 0 ? (occupied / total) * 100 : 0;

  return {
    total,
    available,
    occupied,
    reserved,
    maintenance,
    totalCapacity,
    occupancyRate,
  };
};

// Calculate estimated wait time based on table turnover
export const calculateEstimatedWaitTime = (tables: Table[], avgTurnoverTime = 45): number => {
  const availableTables = tables.filter(t => t.status === 'LIVRE').length;

  if (availableTables > 0) return 0;

  const occupiedTables = tables.filter(t => t.status === 'OCUPADA').length;
  if (occupiedTables === 0) return 0;

  // Estimate wait time based on average turnover
  return Math.round(avgTurnoverTime / occupiedTables);
};

// Get table statistics for admin dashboard
export const getTableStatistics = (tables: Table[], orders: Order[] | RecentOrder[] = []) => {
  const metrics = calculateTableMetrics(tables);

  // Check if orders are of type Order (has createdAt, updatedAt, totalAmount)
  let fullOrders: Order[] = [];
  if (orders.length > 0 && 'createdAt' in orders[0] && 'updatedAt' in orders[0] && 'totalAmount' in orders[0]) {
    fullOrders = orders as Order[];
  }

  // Calculate average service time from recent full orders
  const recentOrders = fullOrders.filter(order => {
    const orderDate = new Date(order.createdAt);
    const today = new Date();
    return orderDate.toDateString() === today.toDateString() &&
           order.status === 'SERVIDO';
  });

  let avgServiceTime = 35; // Default fallback
  if (recentOrders.length > 0) {
    const serviceTimes = recentOrders.map(order => {
      const start = new Date(order.createdAt);
      const end = new Date(order.updatedAt);
      return (end.getTime() - start.getTime()) / (1000 * 60); // minutes
    });
    avgServiceTime = Math.round(
      serviceTimes.reduce((sum, time) => sum + time, 0) / serviceTimes.length
    );
  }

  // Calculate revenue from today's orders (only from full orders)
  const todayRevenue = recentOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  // Estimate current guests (70% of occupied table capacity)
  const currentGuests = tables
    .filter(t => t.status === 'OCUPADA')
    .reduce((sum, table) => sum + Math.round(table.capacity * 0.7), 0);

  return {
    ...metrics,
    avgServiceTime,
    todayRevenue,
    currentGuests,
    estimatedWaitTime: calculateEstimatedWaitTime(tables),
    peakOccupancy: Math.max(metrics.occupancyRate, 0),
  };
};

// Validate table number (must be unique)
export const validateTableNumber = (number: number, tables: Table[], excludeId?: string): boolean => {
  return !tables.some(table => table.number === number && table.id !== excludeId);
};

// Sort tables for display (by number)
export const sortTablesByNumber = (tables: Table[]): Table[] => {
  return [...tables].sort((a, b) => a.number - b.number);
};

// Filter tables by status
export const filterTablesByStatus = (tables: Table[], status: Table["status"][]): Table[] => {
  return tables.filter(table => status.includes(table.status));
};

// Get recommended table for party size
export const getRecommendedTable = (tables: Table[], partySize: number): Table | null => {
  const availableTables = tables
    .filter(t => t.status === 'LIVRE' && t.capacity >= partySize)
    .sort((a, b) => a.capacity - b.capacity); // Prefer smaller suitable tables

  return availableTables.length > 0 ? availableTables[0] : null;
};

// Calculate table utilization efficiency
export const calculateTableEfficiency = (tables: Table[]): number => {
  const occupiedTables = tables.filter(t => t.status === 'OCUPADA');
  if (occupiedTables.length === 0) return 0;

  // This would be more accurate with actual guest count data
  // For now, assume optimal utilization at 80% of capacity
  const totalOccupiedCapacity = occupiedTables.reduce((sum, t) => sum + t.capacity, 0);
  const estimatedOptimalCapacity = totalOccupiedCapacity * 0.8;

  return Math.round((estimatedOptimalCapacity / totalOccupiedCapacity) * 100);
};

// Format table display information
export const formatTableInfo = (table: Table): string => {
  const statusText = getTableStatusText(table.status);
  const capacityText = `${table.capacity} ${table.capacity === 1 ? 'pessoa' : 'pessoas'}`;
  return `Mesa ${table.number} • ${statusText} • ${capacityText}`;
};