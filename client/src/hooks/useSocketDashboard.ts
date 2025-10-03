import { useEffect, useCallback, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import socketService from '../services/socket';

export interface SocketEvent {
  type: 'table_status_changed' | 'order_status_changed' | 'new_order' | 'order_ready' | 'ingredient_low_stock' | 'table_updated' | 'table_created';
  data: any;
  timestamp: number;
}

export interface NotificationData {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  role: 'ADMIN' | 'RECEPCIONISTA' | 'COZINHEIRA' | 'ALL';
  timestamp: number;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface UseSocketDashboardProps {
  role: 'ADMIN' | 'RECEPCIONISTA' | 'COZINHEIRA';
  enableNotifications?: boolean;
  onTableStatusChanged?: (data: { tableId: string; status: string }) => void;
  onOrderStatusChanged?: (data: any) => void;
  onNewOrder?: (order: any) => void;
  onOrderReady?: (data: any) => void;
  onIngredientLowStock?: (data: any) => void;
  onTableUpdated?: (table: any) => void;
  onTableCreated?: (table: any) => void;
  onConnectionChange?: (connected: boolean) => void;
}

export const useSocketDashboard = ({
  role,
  enableNotifications = true,
  onTableStatusChanged,
  onOrderStatusChanged,
  onNewOrder,
  onOrderReady,
  onIngredientLowStock,
  onTableUpdated,
  onTableCreated,
  onConnectionChange,
}: UseSocketDashboardProps) => {
  const { user, token } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectDelay = useRef(1000);

  // Função para criar notificações baseadas no role
  const createNotification = useCallback((event: SocketEvent): NotificationData | null => {
    const baseNotification = {
      id: `${event.type}_${event.timestamp}_${Math.random()}`,
      timestamp: event.timestamp,
      read: false,
    };

    switch (event.type) {
      case 'new_order':
        if (role === 'COZINHEIRA' || role === 'ADMIN') {
          return {
            ...baseNotification,
            title: 'Novo Pedido',
            message: `Mesa ${event.data.tableNumber}: ${event.data.items?.length || 0} itens`,
            type: 'info',
            role: role,
          };
        }
        break;

      case 'order_ready':
        if (role === 'RECEPCIONISTA' || role === 'ADMIN') {
          return {
            ...baseNotification,
            title: 'Pedido Pronto',
            message: `Mesa ${event.data.tableNumber}: Pedido #${event.data.orderId} pronto para servir`,
            type: 'success',
            role: role,
          };
        }
        break;

      case 'table_status_changed':
        if (role === 'RECEPCIONISTA' || role === 'ADMIN') {
          const statusMessages: { [key: string]: string } = {
            occupied: 'ocupada',
            available: 'liberada',
            reserved: 'reservada',
            cleaning: 'em limpeza',
          };
          const statusText = statusMessages[event.data.status] || event.data.status;
          return {
            ...baseNotification,
            title: 'Status da Mesa',
            message: `Mesa ${event.data.tableNumber} ${statusText}`,
            type: 'info',
            role: role,
          };
        }
        break;

      case 'ingredient_low_stock':
        if (role === 'COZINHEIRA' || role === 'ADMIN') {
          return {
            ...baseNotification,
            title: 'Estoque Baixo',
            message: `${event.data.ingredientName}: apenas ${event.data.currentStock} restante(s)`,
            type: 'warning',
            role: role,
          };
        }
        break;

      case 'order_status_changed':
        if (role === 'ADMIN' || (role === 'RECEPCIONISTA' && event.data.status === 'ready')) {
          const statusMessages: { [key: string]: string } = {
            pending: 'aguardando',
            preparing: 'em preparo',
            ready: 'pronto',
            served: 'servido',
            cancelled: 'cancelado',
          };
          const statusText = statusMessages[event.data.status] || event.data.status;
          return {
            ...baseNotification,
            title: 'Status do Pedido',
            message: `Pedido #${event.data.orderId}: ${statusText}`,
            type: event.data.status === 'ready' ? 'success' : 'info',
            role: role,
          };
        }
        break;
    }

    return null;
  }, [role]);

  // Função para conectar ao Socket.IO
  const connectSocket = useCallback(() => {
    if (!user || !token) return;

    try {
      socketService.connect(token);
      setIsConnected(true);
      onConnectionChange?.(true);
      reconnectAttempts.current = 0;
      reconnectDelay.current = 1000;
    } catch (error) {
      console.error('Socket connection failed:', error);
      setIsConnected(false);
      onConnectionChange?.(false);

      // Tentar reconectar
      if (reconnectAttempts.current < maxReconnectAttempts) {
        setTimeout(() => {
          reconnectAttempts.current++;
          reconnectDelay.current = Math.min(reconnectDelay.current * 2, 10000);
          connectSocket();
        }, reconnectDelay.current);
      }
    }
  }, [user, token, onConnectionChange]);

  // Função para desconectar
  const disconnectSocket = useCallback(() => {
    socketService.disconnect();
    setIsConnected(false);
    onConnectionChange?.(false);
  }, [onConnectionChange]);

  // Configurar listeners baseados no role
  useEffect(() => {
    if (!isConnected) return;

    const handleEvent = (eventType: SocketEvent['type']) => (data: any) => {
      const event: SocketEvent = {
        type: eventType,
        data,
        timestamp: Date.now(),
      };

      // Criar notificação se habilitada
      if (enableNotifications) {
        const notification = createNotification(event);
        if (notification) {
          setNotifications(prev => [notification, ...prev.slice(0, 49)]); // Manter apenas 50 notificações
          setUnreadCount(prev => prev + 1);
        }
      }

      // Chamar callbacks específicos
      switch (eventType) {
        case 'table_status_changed':
          onTableStatusChanged?.(data);
          break;
        case 'order_status_changed':
          onOrderStatusChanged?.(data);
          break;
        case 'new_order':
          onNewOrder?.(data);
          break;
        case 'order_ready':
          onOrderReady?.(data);
          break;
        case 'ingredient_low_stock':
          onIngredientLowStock?.(data);
          break;
        case 'table_updated':
          onTableUpdated?.(data);
          break;
        case 'table_created':
          onTableCreated?.(data);
          break;
      }
    };

    // Configurar listeners baseados no role
    const eventHandlers: { [key: string]: (data: any) => void } = {};

    if (role === 'ADMIN') {
      // Admin recebe todos os eventos
      eventHandlers['table_status_changed'] = handleEvent('table_status_changed');
      eventHandlers['order_status_changed'] = handleEvent('order_status_changed');
      eventHandlers['new_order'] = handleEvent('new_order');
      eventHandlers['order_ready'] = handleEvent('order_ready');
      eventHandlers['ingredient_low_stock'] = handleEvent('ingredient_low_stock');
      eventHandlers['table_updated'] = handleEvent('table_updated');
      eventHandlers['table_created'] = handleEvent('table_created');

      socketService.onTableStatusChanged(eventHandlers['table_status_changed']);
      socketService.onOrderStatusChanged(eventHandlers['order_status_changed']);
      socketService.onNewOrder(eventHandlers['new_order']);
      socketService.onTableUpdated(eventHandlers['table_updated']);
      socketService.onTableCreated(eventHandlers['table_created']);

    } else if (role === 'RECEPCIONISTA') {
      // Recepcionista foca em mesas e pedidos prontos
      eventHandlers['table_status_changed'] = handleEvent('table_status_changed');
      eventHandlers['order_ready'] = handleEvent('order_ready');
      eventHandlers['table_updated'] = handleEvent('table_updated');
      eventHandlers['table_created'] = handleEvent('table_created');

      socketService.onTableStatusChanged(eventHandlers['table_status_changed']);
      socketService.onTableUpdated(eventHandlers['table_updated']);
      socketService.onTableCreated(eventHandlers['table_created']);

    } else if (role === 'COZINHEIRA') {
      // Cozinheira foca em novos pedidos e estoque
      eventHandlers['new_order'] = handleEvent('new_order');
      eventHandlers['order_status_changed'] = handleEvent('order_status_changed');
      eventHandlers['ingredient_low_stock'] = handleEvent('ingredient_low_stock');

      socketService.onNewOrder(eventHandlers['new_order']);
      socketService.onOrderStatusChanged(eventHandlers['order_status_changed']);
    }

    // Cleanup listeners when component unmounts or role changes
    return () => {
      Object.keys(eventHandlers).forEach(eventType => {
        switch (eventType) {
          case 'table_status_changed':
            socketService.offTableStatusChanged();
            break;
          case 'order_status_changed':
            socketService.offOrderStatusChanged();
            break;
          case 'new_order':
            socketService.offNewOrder();
            break;
          case 'table_updated':
            socketService.offTableUpdated();
            break;
          case 'table_created':
            socketService.offTableCreated();
            break;
        }
      });
    };
  }, [
    isConnected,
    role,
    enableNotifications,
    createNotification,
    onTableStatusChanged,
    onOrderStatusChanged,
    onNewOrder,
    onOrderReady,
    onIngredientLowStock,
    onTableUpdated,
    onTableCreated,
  ]);

  // Conectar quando o usuário estiver autenticado
  useEffect(() => {
    if (user && token) {
      connectSocket();
    }

    return () => {
      disconnectSocket();
    };
  }, [user, token, connectSocket, disconnectSocket]);

  // Verificar status de conexão periodicamente
  useEffect(() => {
    const checkConnection = setInterval(() => {
      const socketConnected = socketService.isConnected();
      if (socketConnected !== isConnected) {
        setIsConnected(socketConnected);
        onConnectionChange?.(socketConnected);

        if (!socketConnected && user && token) {
          connectSocket();
        }
      }
    }, 5000);

    return () => clearInterval(checkConnection);
  }, [isConnected, user, token, connectSocket, onConnectionChange]);

  // Funções utilitárias
  const markNotificationAsRead = useCallback((notificationId: string) => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, []);

  const markAllNotificationsAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  const removeNotification = useCallback((notificationId: string) => {
    setNotifications(prev => {
      const notification = prev.find(n => n.id === notificationId);
      const newNotifications = prev.filter(n => n.id !== notificationId);
      if (notification && !notification.read) {
        setUnreadCount(prevCount => Math.max(0, prevCount - 1));
      }
      return newNotifications;
    });
  }, []);

  return {
    isConnected,
    notifications,
    unreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearNotifications,
    removeNotification,
    reconnect: connectSocket,
    disconnect: disconnectSocket,
  };
};