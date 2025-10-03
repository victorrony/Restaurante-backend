import { useDashboardData } from './useDashboardData';

/**
 * Hook específico para dashboard do administrador
 * Busca dados com foco em métricas administrativas e gestão
 */
export const useAdminDashboard = () => {
  return useDashboardData('ADMIN');
};

/**
 * Hook específico para dashboard da recepcionista
 * Busca dados com foco em operações do salão e atendimento
 */
export const useReceptionistDashboard = () => {
  return useDashboardData('RECEPCIONISTA');
};

/**
 * Hook específico para dashboard da cozinheira
 * Busca dados com foco em produção e gerenciamento de pedidos
 */
export const useKitchenDashboard = () => {
  return useDashboardData('COZINHEIRA');
};

/**
 * Hook genérico que automaticamente seleciona o dashboard baseado no role do usuário autenticado
 */
export const useRoleDashboard = () => {
  // Não passa role específico, deixando o useDashboardData usar o role do usuário logado
  return useDashboardData();
};