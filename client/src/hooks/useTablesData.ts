import { useState, useEffect, useCallback } from 'react';
import { Table } from '../types';
import { tablesAPI } from '../services/api';

export interface UseTablesDataReturn {
  tables: Table[];
  loading: boolean;
  error: string | null;
  refreshTables: () => Promise<void>;
  updateTableStatus: (id: string, status: Table["status"], capacity?: number) => Promise<void>;
  createTable: (table: Omit<Table, "id" | "qrCode">) => Promise<void>;

  // Computed values/metrics
  getOccupancyRate: () => number;
  getAvailableTables: () => Table[];
  getOccupiedTables: () => Table[];
  getReservedTables: () => Table[];
  getMaintenanceTables: () => Table[];
  getTotalCapacity: () => number;
  getCurrentGuests: () => number;

  // Table operations
  getTableById: (id: string) => Table | undefined;
  getTableByNumber: (number: number) => Table | undefined;
}

export const useTablesData = (): UseTablesDataReturn => {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load tables from API
  const loadTables = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const tablesData = await tablesAPI.getTables();
      setTables(tablesData);
    } catch (err: any) {
      console.error('Error loading tables:', err);
      setError(err.message || 'Erro ao carregar mesas');
      // Keep current tables data on error to avoid clearing the UI
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh tables (public method)
  const refreshTables = useCallback(async () => {
    await loadTables();
  }, [loadTables]);

  // Update table status
  const updateTableStatus = useCallback(async (
    id: string,
    status: Table["status"],
    capacity?: number
  ) => {
    try {
      setError(null);

      // Optimistic update - update local state immediately
      setTables(prevTables =>
        prevTables.map(table =>
          table.id === id
            ? { ...table, status, capacity: capacity ?? table.capacity }
            : table
        )
      );

      // Make API call
      const updatedTable = await tablesAPI.updateTableStatus(
        id,
        status,
        capacity ?? tables.find(t => t.id === id)?.capacity ?? 4
      );

      // Update with server response
      setTables(prevTables =>
        prevTables.map(table =>
          table.id === id ? updatedTable : table
        )
      );
    } catch (err: any) {
      console.error('Error updating table status:', err);
      setError(err.message || 'Erro ao atualizar status da mesa');

      // Revert optimistic update on error
      await loadTables();
      throw err;
    }
  }, [tables, loadTables]);

  // Create new table
  const createTable = useCallback(async (tableData: Omit<Table, "id" | "qrCode">) => {
    try {
      setError(null);
      const newTable = await tablesAPI.createTable(tableData);
      setTables(prevTables => [...prevTables, newTable]);
    } catch (err: any) {
      console.error('Error creating table:', err);
      setError(err.message || 'Erro ao criar mesa');
      throw err;
    }
  }, []);

  // Computed values and metrics
  const getOccupancyRate = useCallback((): number => {
    if (tables.length === 0) return 0;
    const occupiedCount = tables.filter(table => table.status === 'OCUPADA').length;
    return (occupiedCount / tables.length) * 100;
  }, [tables]);

  const getAvailableTables = useCallback((): Table[] => {
    return tables.filter(table => table.status === 'LIVRE');
  }, [tables]);

  const getOccupiedTables = useCallback((): Table[] => {
    return tables.filter(table => table.status === 'OCUPADA');
  }, [tables]);

  const getReservedTables = useCallback((): Table[] => {
    return tables.filter(table => table.status === 'RESERVADA');
  }, [tables]);

  const getMaintenanceTables = useCallback((): Table[] => {
    return tables.filter(table => table.status === 'MANUTENCAO');
  }, [tables]);

  const getTotalCapacity = useCallback((): number => {
    return tables.reduce((total, table) => total + table.capacity, 0);
  }, [tables]);

  const getCurrentGuests = useCallback((): number => {
    // Estimate current guests based on occupied tables
    // This would ideally come from orders or a separate guest tracking system
    return getOccupiedTables().reduce((total, table) => {
      // Estimate ~70% of table capacity as current guests
      return total + Math.round(table.capacity * 0.7);
    }, 0);
  }, [getOccupiedTables]);

  // Table lookup functions
  const getTableById = useCallback((id: string): Table | undefined => {
    return tables.find(table => table.id === id);
  }, [tables]);

  const getTableByNumber = useCallback((number: number): Table | undefined => {
    return tables.find(table => table.number === number);
  }, [tables]);

  // Load tables on mount
  useEffect(() => {
    loadTables();
  }, [loadTables]);

  return {
    tables,
    loading,
    error,
    refreshTables,
    updateTableStatus,
    createTable,

    // Computed values
    getOccupancyRate,
    getAvailableTables,
    getOccupiedTables,
    getReservedTables,
    getMaintenanceTables,
    getTotalCapacity,
    getCurrentGuests,

    // Table operations
    getTableById,
    getTableByNumber,
  };
};