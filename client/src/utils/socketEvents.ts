// Tipos de eventos Socket.IO
export enum SocketEventTypes {
  // Eventos de mesa
  TABLE_STATUS_CHANGED = 'table_status_changed',
  TABLE_UPDATED = 'table_updated',
  TABLE_CREATED = 'table_created',

  // Eventos de pedido
  ORDER_STATUS_CHANGED = 'order_status_changed',
  NEW_ORDER = 'new_order',
  ORDER_READY = 'order_ready',
  ORDER_CANCELLED = 'order_cancelled',

  // Eventos de estoque
  INGREDIENT_LOW_STOCK = 'ingredient_low_stock',
  STOCK_UPDATED = 'stock_updated',

  // Eventos de sistema
  CONNECTION_STATUS = 'connection_status',
  USER_JOINED = 'user_joined',
  USER_LEFT = 'user_left',

  // Eventos de tempo real
  REAL_TIME_UPDATE = 'real_time_update',
  DASHBOARD_REFRESH = 'dashboard_refresh',
}

// Status das mesas
export enum TableStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  RESERVED = 'reserved',
  CLEANING = 'cleaning',
  OUT_OF_ORDER = 'out_of_order',
}

// Status dos pedidos
export enum OrderStatus {
  PENDING = 'pending',
  PREPARING = 'preparing',
  READY = 'ready',
  SERVED = 'served',
  CANCELLED = 'cancelled',
}

// Roles do sistema
export enum UserRoles {
  ADMIN = 'ADMIN',
  RECEPCIONISTA = 'RECEPCIONISTA',
  COZINHEIRA = 'COZINHEIRA',
}

// Tipos de notificação
export enum NotificationTypes {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
}

// Interface para dados de mesa
export interface TableEventData {
  tableId: string;
  tableNumber: number;
  status: TableStatus;
  occupiedSeats?: number;
  maxSeats?: number;
  customerId?: string;
  reservationId?: string;
  timestamp: number;
}

// Interface para dados de pedido
export interface OrderEventData {
  orderId: string;
  tableId: string;
  tableNumber: number;
  status: OrderStatus;
  items?: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  totalAmount?: number;
  estimatedTime?: number;
  userId?: string;
  userName?: string;
  timestamp: number;
}

// Interface para dados de estoque
export interface StockEventData {
  ingredientId: string;
  ingredientName: string;
  currentStock: number;
  minimumStock: number;
  unit: string;
  category?: string;
  timestamp: number;
}

// Interface para atualizações em tempo real
export interface RealTimeUpdate {
  type: 'stats' | 'chart' | 'notification' | 'alert';
  data: any;
  role?: UserRoles[];
  timestamp: number;
}

// Configurações de reconnection do Socket.IO
export const SOCKET_CONFIG = {
  MAX_RECONNECT_ATTEMPTS: 5,
  RECONNECT_DELAY: 1000,
  MAX_RECONNECT_DELAY: 10000,
  CONNECTION_CHECK_INTERVAL: 5000,
  HEARTBEAT_INTERVAL: 30000,
};

// Mensagens de status para UI
export const STATUS_MESSAGES = {
  [TableStatus.AVAILABLE]: 'Disponível',
  [TableStatus.OCCUPIED]: 'Ocupada',
  [TableStatus.RESERVED]: 'Reservada',
  [TableStatus.CLEANING]: 'Limpeza',
  [TableStatus.OUT_OF_ORDER]: 'Fora de serviço',

  [OrderStatus.PENDING]: 'Aguardando',
  [OrderStatus.PREPARING]: 'Em preparo',
  [OrderStatus.READY]: 'Pronto',
  [OrderStatus.SERVED]: 'Servido',
  [OrderStatus.CANCELLED]: 'Cancelado',
};

// Cores para diferentes tipos de status
export const STATUS_COLORS = {
  [TableStatus.AVAILABLE]: '#10b981',
  [TableStatus.OCCUPIED]: '#f59e0b',
  [TableStatus.RESERVED]: '#3b82f6',
  [TableStatus.CLEANING]: '#8b5cf6',
  [TableStatus.OUT_OF_ORDER]: '#ef4444',

  [OrderStatus.PENDING]: '#6b7280',
  [OrderStatus.PREPARING]: '#f59e0b',
  [OrderStatus.READY]: '#10b981',
  [OrderStatus.SERVED]: '#3b82f6',
  [OrderStatus.CANCELLED]: '#ef4444',

  [NotificationTypes.INFO]: '#3b82f6',
  [NotificationTypes.SUCCESS]: '#10b981',
  [NotificationTypes.WARNING]: '#f59e0b',
  [NotificationTypes.ERROR]: '#ef4444',
};

// Função utilitária para obter configuração de eventos por role
export const getEventConfigForRole = (role: UserRoles) => {
  const baseEvents = [SocketEventTypes.CONNECTION_STATUS];

  switch (role) {
    case UserRoles.ADMIN:
      return [
        ...baseEvents,
        SocketEventTypes.TABLE_STATUS_CHANGED,
        SocketEventTypes.TABLE_UPDATED,
        SocketEventTypes.TABLE_CREATED,
        SocketEventTypes.ORDER_STATUS_CHANGED,
        SocketEventTypes.NEW_ORDER,
        SocketEventTypes.ORDER_READY,
        SocketEventTypes.ORDER_CANCELLED,
        SocketEventTypes.INGREDIENT_LOW_STOCK,
        SocketEventTypes.STOCK_UPDATED,
        SocketEventTypes.REAL_TIME_UPDATE,
        SocketEventTypes.DASHBOARD_REFRESH,
      ];

    case UserRoles.RECEPCIONISTA:
      return [
        ...baseEvents,
        SocketEventTypes.TABLE_STATUS_CHANGED,
        SocketEventTypes.TABLE_UPDATED,
        SocketEventTypes.TABLE_CREATED,
        SocketEventTypes.ORDER_READY,
        SocketEventTypes.ORDER_CANCELLED,
        SocketEventTypes.REAL_TIME_UPDATE,
      ];

    case UserRoles.COZINHEIRA:
      return [
        ...baseEvents,
        SocketEventTypes.NEW_ORDER,
        SocketEventTypes.ORDER_STATUS_CHANGED,
        SocketEventTypes.ORDER_CANCELLED,
        SocketEventTypes.INGREDIENT_LOW_STOCK,
        SocketEventTypes.STOCK_UPDATED,
        SocketEventTypes.REAL_TIME_UPDATE,
      ];

    default:
      return baseEvents;
  }
};

// Função para formatar timestamp para exibição
export const formatTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  // Se for hoje, mostrar apenas a hora
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Se for ontem
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return `Ontem ${date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }

  // Se for há menos de uma semana, mostrar o dia da semana
  const weekInMs = 7 * 24 * 60 * 60 * 1000;
  if (diff < weekInMs) {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Caso contrário, mostrar a data completa
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Função para debounce de eventos
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;

  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(null, args), wait);
  };
};