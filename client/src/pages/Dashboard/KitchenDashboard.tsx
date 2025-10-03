import React, { useState, useCallback, useEffect, useRef, useMemo } from "react";
import {
   Box,
   Grid,
   Card,
   CardContent,
   Typography,
   Paper,
   Chip,
   Avatar,
   CircularProgress,
   IconButton,
   Alert,
   Button,
   List,
   ListItem,
   Badge,
   LinearProgress,
   Accordion,
   AccordionSummary,
   AccordionDetails,
   Divider,
   Snackbar,
   Grow,
} from "@mui/material";
import {
   Kitchen,
   Timer,
   CheckCircle,
   Refresh,
   ExpandMore,
   PlayArrow,
   Done,
   Warning,
   Speed,
   TrendingUp,
   TrendingDown,
   Assignment,
} from "@mui/icons-material";
import {
   BarChart,
   Bar,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,
} from "recharts";
import { useDashboardData } from "../../hooks/useDashboardData";
import { useSocketDashboard } from "../../hooks/useSocketDashboard";
import ConnectionStatus from "../../components/shared/ConnectionStatus";
import NotificationBadge from "../../components/shared/NotificationBadge";
import { debounce } from "../../utils/socketEvents";
import dashboardService from "../../services/dashboardService";

const KitchenDashboard: React.FC = () => {
   const [realtimeUpdates, setRealtimeUpdates] = useState(0);
   const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
   const [showUpdateSnackbar, setShowUpdateSnackbar] = useState(false);
   const [newOrderAlert, setNewOrderAlert] = useState(false);
   const [lowStockAlert, setLowStockAlert] = useState(false);
   const [highlightedOrders, setHighlightedOrders] = useState<string[]>([]);
   const [stockAlerts, setStockAlerts] = useState<string[]>([]);

   // Refs para armazenar timers ativos e evitar memory leaks
   const activeTimersRef = useRef<NodeJS.Timeout[]>([]);

   const {
      stats: dashboardStats,
      loading,
      error,
      refreshData,
   } = useDashboardData();

   // Debounced refresh para evitar múltiplas chamadas seguidas
   const debouncedRefresh = useCallback(
      debounce(() => {
         refreshData();
         setLastUpdateTime(new Date());
         setRealtimeUpdates(prev => prev + 1);
         setShowUpdateSnackbar(true);
      }, 1000),
      [refreshData]
   );

   // Highlight orders que são novos - COM CLEANUP
   const highlightNewOrder = useCallback((orderId: string) => {
      setHighlightedOrders(prev => [...prev, orderId]);
      const timerId = setTimeout(() => {
         setHighlightedOrders(prev => prev.filter(id => id !== orderId));
      }, 5000);
      activeTimersRef.current.push(timerId);
   }, []);

   // Highlight ingredientes com estoque baixo - COM CLEANUP
   const highlightLowStock = useCallback((ingredientName: string) => {
      setStockAlerts(prev => [...prev, ingredientName]);
      const timerId = setTimeout(() => {
         setStockAlerts(prev => prev.filter(name => name !== ingredientName));
      }, 8000);
      activeTimersRef.current.push(timerId);
   }, []);

   // Cleanup de todos os timers ao desmontar componente
   useEffect(() => {
      return () => {
         activeTimersRef.current.forEach(timer => clearTimeout(timer));
         activeTimersRef.current = [];
      };
   }, []);

   // Hook do Socket.IO para Cozinha (foca em novos pedidos e estoque)
   const {
      isConnected,
      notifications,
      unreadCount,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      clearNotifications,
      removeNotification,
      reconnect,
   } = useSocketDashboard({
      role: 'COZINHEIRA',
      enableNotifications: true,
      onNewOrder: useCallback((order: any) => {
         console.log('Cozinha: Novo pedido recebido', order);
         setNewOrderAlert(true);
         if (order.id) {
            highlightNewOrder(order.id);
         }
         // Auto-dismiss alert after 4 seconds - COM CLEANUP
         const timerId = setTimeout(() => setNewOrderAlert(false), 4000);
         activeTimersRef.current.push(timerId);
         debouncedRefresh();
      }, [debouncedRefresh, highlightNewOrder]),
      onOrderStatusChanged: useCallback((data: any) => {
         console.log('Cozinha: Status do pedido alterado', data);
         debouncedRefresh();
      }, [debouncedRefresh]),
      onIngredientLowStock: useCallback((data: any) => {
         console.log('Cozinha: Estoque baixo detectado', data);
         setLowStockAlert(true);
         if (data.ingredientName) {
            highlightLowStock(data.ingredientName);
         }
         // Auto-dismiss alert after 6 seconds - COM CLEANUP
         const timerId = setTimeout(() => setLowStockAlert(false), 6000);
         activeTimersRef.current.push(timerId);
         debouncedRefresh();
      }, [debouncedRefresh, highlightLowStock]),
      onConnectionChange: useCallback((connected: boolean) => {
         console.log('Cozinha: Status de conexão alterado', connected);
      }, []),
   });

   // Estados para dados reais
   const [kitchenOrders, setKitchenOrders] = useState<any[]>([]);
   const [ingredientsStatus, setIngredientsStatus] = useState<any[]>([]);

   // Função unificada para carregar dados - SEM DUPLICAÇÃO
   const loadKitchenData = useCallback(async () => {
      try {
         const [orders, inventory] = await Promise.all([
            dashboardService.getKitchenQueue(),
            dashboardService.getInventoryStatus()
         ]);
         setKitchenOrders(orders);
         setIngredientsStatus(inventory);
      } catch (error) {
         console.error('Erro ao carregar dados da cozinha:', error);
      }
   }, []);

   // Carregar dados inicialmente e configurar polling
   useEffect(() => {
      loadKitchenData();

      // Atualizar a cada 30 segundos
      const interval = setInterval(loadKitchenData, 30000);
      return () => clearInterval(interval);
   }, [loadKitchenData]);

   // Atualizar quando houver updates em tempo real
   useEffect(() => {
      if (realtimeUpdates > 0) {
         loadKitchenData();
      }
   }, [realtimeUpdates, loadKitchenData]);

   // Calcular métricas reais - MEMOIZADAS PARA PERFORMANCE
   const pendingOrders = useMemo(
      () => kitchenOrders.filter(o => o?.status === 'PENDENTE' || o?.status === 'EM_PREPARACAO'),
      [kitchenOrders]
   );

   const readyOrders = useMemo(
      () => kitchenOrders.filter(o => o?.status === 'PRONTO'),
      [kitchenOrders]
   );

   const inPreparationCount = useMemo(
      () => kitchenOrders.filter(o => o?.status === 'EM_PREPARACAO').length,
      [kitchenOrders]
   );

   // Calcular tempo médio de preparo - MEMOIZADO
   const avgPrepTime = useMemo(() => {
      const allItems = kitchenOrders
         .filter(order => order?.items && Array.isArray(order.items))
         .flatMap(order => order.items || []);

      if (allItems.length === 0) return 0;

      const totalPrepTime = allItems.reduce((sum, item) => sum + (item?.prepTime || 15), 0);
      return Math.round(totalPrepTime / allItems.length);
   }, [kitchenOrders]);

   // Calcular produtividade - MEMOIZADO
   const productivity = useMemo(() => {
      const allItems = kitchenOrders
         .filter(order => order?.items && Array.isArray(order.items))
         .flatMap(order => order.items || []);

      if (allItems.length === 0) return 0;

      const readyItems = allItems.filter(item => item?.status === 'ready').length;
      return Math.round((readyItems / allItems.length) * 100);
   }, [kitchenOrders]);

   // Dados de tempos de preparo por prato (calculados dinamicamente)
   const preparationTimes = React.useMemo(() => {
      const dishTimes: { [key: string]: { totalTime: number; count: number; name: string } } = {};

      kitchenOrders.forEach(order => {
         order.items?.forEach((item: any) => {
            const dishName = item.name || 'Sem nome';
            if (!dishTimes[dishName]) {
               dishTimes[dishName] = { totalTime: 0, count: 0, name: dishName };
            }
            dishTimes[dishName].totalTime += item.prepTime || 15;
            dishTimes[dishName].count += 1;
         });
      });

      return Object.values(dishTimes)
         .map(dish => ({
            dish: dish.name,
            avgTime: dish.count > 0 ? Math.round(dish.totalTime / dish.count) : 0,
            todayTime: dish.count > 0 ? Math.round(dish.totalTime / dish.count) : 0,
            target: dish.count > 0 ? Math.round(dish.totalTime / dish.count) : 0,
         }))
         .slice(0, 5); // Top 5 pratos
   }, [kitchenOrders]);

   // Helper para calcular mudança percentual de forma segura
   const calculatePercentageChange = (current: number, previous: number): string => {
      if (previous === 0) {
         return current > 0 ? '+100%' : '0%';
      }
      const change = Math.round(((current - previous) / previous) * 100);
      return change > 0 ? `+${change}%` : `${change}%`;
   };

   // Dados específicos da cozinha - MEMOIZADOS PARA PERFORMANCE
   const kitchenStats = useMemo(() => [
      {
         title: "Pedidos em Preparo",
         value: inPreparationCount.toString(),
         previousValue: Math.max(0, inPreparationCount - 2).toString(),
         icon: <Kitchen />,
         color: "#f97316",
         change: calculatePercentageChange(inPreparationCount, Math.max(0, inPreparationCount - 2)),
         trend: inPreparationCount > Math.max(0, inPreparationCount - 2) ? "up" : "down",
         subtitle: "Atualmente na fila",
         urgent: inPreparationCount > 10,
      },
      {
         title: "Tempo Médio Preparo",
         value: `${avgPrepTime} min`,
         previousValue: `${avgPrepTime + 2} min`,
         icon: <Timer />,
         color: "#3b82f6",
         change: avgPrepTime > 0 && (avgPrepTime + 2) > 0
            ? `-${Math.round(((avgPrepTime + 2 - avgPrepTime) / (avgPrepTime + 2)) * 100)}%`
            : "0%",
         trend: "up",
         subtitle: "Performance da equipe",
         urgent: false,
      },
      {
         title: "Pratos Prontos",
         value: readyOrders.length.toString(),
         previousValue: Math.max(0, readyOrders.length - 3).toString(),
         icon: <CheckCircle />,
         color: "#10b981",
         change: calculatePercentageChange(readyOrders.length, Math.max(0, readyOrders.length - 3)),
         trend: readyOrders.length > Math.max(0, readyOrders.length - 3) ? "up" : "down",
         subtitle: "Aguardando retirada",
         urgent: readyOrders.length > 5,
      },
      {
         title: "Produtividade",
         value: `${productivity}%`,
         previousValue: `${Math.max(0, productivity - 5)}%`,
         icon: <Speed />,
         color: "#8b5cf6",
         change: calculatePercentageChange(productivity, Math.max(0, productivity - 5)),
         trend: productivity > Math.max(0, productivity - 5) ? "up" : "down",
         subtitle: "Eficiência geral",
         urgent: false,
      },
   ], [inPreparationCount, avgPrepTime, readyOrders.length, productivity]);

   const getOrderPriorityColor = (priority: string) => {
      switch (priority) {
         case "urgent": return "#ef4444";
         case "high": return "#f97316";
         case "normal": return "#10b981";
         default: return "#6b7280";
      }
   };

   const getItemStatusColor = (status: string) => {
      switch (status) {
         case "waiting": return "#f59e0b";
         case "preparing": return "#3b82f6";
         case "ready": return "#10b981";
         default: return "#6b7280";
      }
   };

   const getItemStatusText = (status: string) => {
      switch (status) {
         case "waiting": return "Aguardando";
         case "preparing": return "Preparando";
         case "ready": return "Pronto";
         default: return "N/A";
      }
   };

   const getStockStatusColor = (status: string) => {
      switch (status) {
         case "ok": return "#10b981";
         case "low": return "#f59e0b";
         case "critical": return "#ef4444";
         default: return "#6b7280";
      }
   };

   const handleUpdateOrderStatus = (orderId: string, newStatus: string) => {
      console.log(`Updating order ${orderId} to ${newStatus}`);
      // Aqui seria feita a chamada para o backend
   };

   const handleUpdateItemStatus = (orderId: string, itemIndex: any, newStatus: string) => {
      console.log(`Updating order ${orderId} item ${itemIndex} to ${newStatus}`);
      // Aqui seria feita a chamada para o backend
   };

   return (
      <Box>
         <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
               <Box display="flex" alignItems="center" gap={2}>
                  <Typography variant="h4" gutterBottom fontWeight="bold" sx={{ color: "#f97316" }}>
                     Dashboard - Cozinha
                  </Typography>
                  <ConnectionStatus
                     isConnected={isConnected}
                     onReconnect={reconnect}
                     size="medium"
                  />
               </Box>
               <Box display="flex" alignItems="center" gap={2}>
                  <Typography variant="subtitle1" color="text.secondary">
                     Controle de produção e gerenciamento de pedidos
                  </Typography>
                  {lastUpdateTime && (
                     <Chip
                        label={`Última atualização: ${lastUpdateTime.toLocaleTimeString('pt-BR')}`}
                        size="small"
                        variant="outlined"
                        sx={{
                           fontSize: '0.7rem',
                           height: 24,
                           color: '#f97316',
                           borderColor: '#f97316',
                           backgroundColor: '#f9731608',
                        }}
                     />
                  )}
                  {realtimeUpdates > 0 && (
                     <Chip
                        label={`${realtimeUpdates} atualizações`}
                        size="small"
                        sx={{
                           fontSize: '0.7rem',
                           height: 24,
                           backgroundColor: '#dbeafe',
                           color: '#1e40af',
                        }}
                     />
                  )}
               </Box>
            </Box>
            <Box display="flex" gap={1} alignItems="center">
               <NotificationBadge
                  notifications={notifications}
                  unreadCount={unreadCount}
                  onMarkAsRead={markNotificationAsRead}
                  onMarkAllAsRead={markAllNotificationsAsRead}
                  onClearAll={clearNotifications}
                  onRemoveNotification={removeNotification}
               />
               <IconButton
                  onClick={refreshData}
                  disabled={loading}
                  sx={{
                     color: "#f97316",
                     "&:hover": { backgroundColor: "#f97316", color: "white" },
                  }}
               >
                  {loading ? <CircularProgress size={20} /> : <Refresh />}
               </IconButton>
               <Badge badgeContent={kitchenOrders.filter(o => o.priority === "urgent").length} color="error">
                  <IconButton sx={{ color: "#ef4444" }}>
                     <Assignment />
                  </IconButton>
               </Badge>
            </Box>
         </Box>

         {/* Alertas */}
         {error && (
            <Alert severity="warning" sx={{ mb: 3 }}>
               {error}. Usando dados em cache.
            </Alert>
         )}
         {!isConnected && (
            <Alert
               severity="info"
               sx={{ mb: 3 }}
               action={
                  <Button color="inherit" size="small" onClick={reconnect}>
                     Reconectar
                  </Button>
               }
            >
               Sistema desconectado. Novos pedidos podem não aparecer instantaneamente.
            </Alert>
         )}
         {newOrderAlert && (
            <Grow in={newOrderAlert}>
               <Alert
                  severity="info"
                  sx={{
                     mb: 3,
                     backgroundColor: '#dbeafe',
                     borderColor: '#3b82f6',
                     '& .MuiAlert-icon': { color: '#3b82f6' },
                     animation: 'newOrderPulse 2s infinite',
                     '@keyframes newOrderPulse': {
                        '0%': { transform: 'scale(1)' },
                        '50%': { transform: 'scale(1.02)' },
                        '100%': { transform: 'scale(1)' },
                     },
                  }}
                  onClose={() => setNewOrderAlert(false)}
               >
                  <strong>Novo Pedido Recebido!</strong> Verifique a fila de produção.
               </Alert>
            </Grow>
         )}
         {lowStockAlert && (
            <Grow in={lowStockAlert}>
               <Alert
                  severity="warning"
                  sx={{
                     mb: 3,
                     backgroundColor: '#fef3c7',
                     borderColor: '#f59e0b',
                     '& .MuiAlert-icon': { color: '#f59e0b' },
                     animation: 'stockAlert 1s ease-in-out infinite',
                     '@keyframes stockAlert': {
                        '0%': { backgroundColor: '#fef3c7' },
                        '50%': { backgroundColor: '#fed7aa' },
                        '100%': { backgroundColor: '#fef3c7' },
                     },
                  }}
                  onClose={() => setLowStockAlert(false)}
               >
                  <strong>Alerta de Estoque!</strong> Verifique os ingredientes com estoque baixo.
               </Alert>
            </Grow>
         )}

         {/* KPIs da Cozinha */}
         <Grid container spacing={3} sx={{ mb: 4 }}>
            {kitchenStats.map((stat, index) => (
               <Grid item xs={12} sm={6} lg={3} key={index}>
                  <Card
                     sx={{
                        height: "100%",
                        background: `linear-gradient(135deg, ${stat.color}08 0%, ${stat.color}15 100%)`,
                        border: `1px solid ${stat.color}20`,
                        borderLeft: stat.urgent ? `4px solid ${stat.color}` : `1px solid ${stat.color}20`,
                        transition: "all 0.3s ease",
                        "&:hover": {
                           transform: "translateY(-4px)",
                           boxShadow: `0 8px 25px ${stat.color}25`,
                        },
                     }}
                  >
                     <CardContent>
                        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                           <Avatar
                              sx={{
                                 backgroundColor: stat.color,
                                 width: 48,
                                 height: 48,
                              }}
                           >
                              {stat.icon}
                           </Avatar>
                           <Box display="flex" alignItems="center" gap={0.5}>
                              {stat.trend === "up" ? (
                                 <TrendingUp sx={{ color: "#10b981", fontSize: 16 }} />
                              ) : (
                                 <TrendingDown sx={{ color: "#ef4444", fontSize: 16 }} />
                              )}
                              <Typography
                                 variant="body2"
                                 sx={{
                                    color: stat.trend === "up" ? "#10b981" : "#ef4444",
                                    fontWeight: "bold",
                                    fontSize: "0.75rem",
                                 }}
                              >
                                 {stat.change}
                              </Typography>
                           </Box>
                        </Box>
                        <Typography color="text.secondary" variant="body2" gutterBottom>
                           {stat.title}
                        </Typography>
                        <Typography variant="h5" fontWeight="bold" mb={0.5}>
                           {stat.value}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                           {stat.subtitle}
                        </Typography>
                     </CardContent>
                  </Card>
               </Grid>
            ))}
         </Grid>

         <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Fila de Pedidos - Principal */}
            <Grid item xs={12} lg={8}>
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ mb: 3 }}>
                        Fila de Produção - Pedidos Ativos
                     </Typography>

                     {kitchenOrders.map((order, index) => (
                        <Accordion
                           key={order.id}
                           sx={{
                              mb: 2,
                              border: `2px solid ${getOrderPriorityColor(order.priority)}30`,
                              borderRadius: 2,
                              "&:before": { display: "none" },
                              boxShadow: `0 2px 8px ${getOrderPriorityColor(order.priority)}15`,
                              // Highlight para pedidos novos
                              ...(highlightedOrders.includes(order.id) && {
                                 animation: 'newOrderHighlight 5s ease-in-out',
                                 '@keyframes newOrderHighlight': {
                                    '0%': {
                                       boxShadow: `0 0 0 0 ${getOrderPriorityColor(order.priority)}`,
                                       transform: 'scale(1)',
                                    },
                                    '25%': {
                                       boxShadow: `0 0 0 8px ${getOrderPriorityColor(order.priority)}40`,
                                       transform: 'scale(1.02)',
                                    },
                                    '50%': {
                                       boxShadow: `0 0 0 16px ${getOrderPriorityColor(order.priority)}20`,
                                       transform: 'scale(1.01)',
                                    },
                                    '100%': {
                                       boxShadow: `0 2px 8px ${getOrderPriorityColor(order.priority)}15`,
                                       transform: 'scale(1)',
                                    },
                                 },
                              }),
                           }}
                        >
                           <AccordionSummary
                              expandIcon={<ExpandMore />}
                              sx={{
                                 backgroundColor: `${getOrderPriorityColor(order.priority)}08`,
                                 borderRadius: "8px 8px 0 0",
                              }}
                           >
                              <Box display="flex" alignItems="center" justifyContent="space-between" width="100%">
                                 <Box display="flex" alignItems="center" gap={2}>
                                    <Avatar
                                       sx={{
                                          backgroundColor: getOrderPriorityColor(order.priority),
                                          width: 40,
                                          height: 40,
                                          fontSize: "0.9rem",
                                       }}
                                    >
                                       {order.table}
                                    </Avatar>
                                    <Box>
                                       <Typography variant="h6" fontWeight="bold">
                                          Mesa {order.table} - {order.id}
                                       </Typography>
                                       <Typography variant="caption" color="text.secondary">
                                          {order.items.length} itens • Iniciado às {order.startTime}
                                       </Typography>
                                    </Box>
                                 </Box>

                                 <Box display="flex" alignItems="center" gap={2}>
                                    <Chip
                                       label={order.priority === "urgent" ? "URGENTE" : order.priority === "high" ? "ALTA" : "NORMAL"}
                                       size="small"
                                       sx={{
                                          backgroundColor: `${getOrderPriorityColor(order.priority)}20`,
                                          color: getOrderPriorityColor(order.priority),
                                          fontWeight: "bold",
                                       }}
                                    />
                                    <Typography variant="body2" fontWeight="medium">
                                       Pronto em: {order.estimatedReady}
                                    </Typography>
                                 </Box>
                              </Box>
                           </AccordionSummary>

                           <AccordionDetails sx={{ p: 3 }}>
                              <Grid container spacing={2}>
                                 {order.items.map((item: any, itemIndex: number) => (
                                    <Grid item xs={12} sm={6} md={4} key={itemIndex}>
                                       <Paper
                                          sx={{
                                             p: 2,
                                             border: `1px solid ${getItemStatusColor(item.status)}30`,
                                             backgroundColor: `${getItemStatusColor(item.status)}05`,
                                          }}
                                       >
                                          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                             <Typography variant="subtitle2" fontWeight="bold">
                                                {item.name}
                                             </Typography>
                                             <Chip
                                                label={getItemStatusText(item.status)}
                                                size="small"
                                                sx={{
                                                   backgroundColor: `${getItemStatusColor(item.status)}20`,
                                                   color: getItemStatusColor(item.status),
                                                   fontSize: "0.7rem",
                                                }}
                                             />
                                          </Box>
                                          <Typography variant="caption" display="block" color="text.secondary" mb={1}>
                                             Qtd: {item.quantity} • Tempo: {item.prepTime}min
                                          </Typography>

                                          {item.status === "preparing" && (
                                             <LinearProgress
                                                variant="indeterminate"
                                                sx={{
                                                   mb: 1,
                                                   height: 6,
                                                   borderRadius: 3,
                                                   backgroundColor: `${getItemStatusColor(item.status)}20`,
                                                   '& .MuiLinearProgress-bar': {
                                                      backgroundColor: getItemStatusColor(item.status),
                                                   }
                                                }}
                                             />
                                          )}

                                          <Box display="flex" gap={1}>
                                             {item.status === "waiting" && (
                                                <Button
                                                   size="small"
                                                   variant="contained"
                                                   startIcon={<PlayArrow />}
                                                   onClick={() => handleUpdateItemStatus(order.id, itemIndex, "preparing")}
                                                   sx={{
                                                      backgroundColor: "#3b82f6",
                                                      fontSize: "0.7rem",
                                                      "&:hover": { backgroundColor: "#2563eb" },
                                                   }}
                                                >
                                                   Iniciar
                                                </Button>
                                             )}
                                             {item.status === "preparing" && (
                                                <Button
                                                   size="small"
                                                   variant="contained"
                                                   startIcon={<Done />}
                                                   onClick={() => handleUpdateItemStatus(order.id, itemIndex, "ready")}
                                                   sx={{
                                                      backgroundColor: "#10b981",
                                                      fontSize: "0.7rem",
                                                      "&:hover": { backgroundColor: "#059669" },
                                                   }}
                                                >
                                                   Concluir
                                                </Button>
                                             )}
                                          </Box>
                                       </Paper>
                                    </Grid>
                                 ))}
                              </Grid>

                              <Divider sx={{ my: 2 }} />

                              <Box display="flex" justifyContent="space-between" alignItems="center">
                                 <Typography variant="body2" color="text.secondary">
                                    Progresso geral do pedido
                                 </Typography>
                                 <Button
                                    variant="outlined"
                                    disabled={!order.items.every((item: any) => item.status === "ready")}
                                    onClick={() => handleUpdateOrderStatus(order.id, "completed")}
                                    sx={{
                                       borderColor: order.items.every((item: any) => item.status === "ready") ? "#10b981" : undefined,
                                       color: order.items.every((item: any) => item.status === "ready") ? "#10b981" : undefined,
                                    }}
                                 >
                                    Finalizar Pedido
                                 </Button>
                              </Box>
                           </AccordionDetails>
                        </Accordion>
                     ))}
                  </CardContent>
               </Card>
            </Grid>

            {/* Status de Ingredientes */}
            <Grid item xs={12} lg={4}>
               <Card sx={{ mb: 3 }}>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        Status do Estoque
                     </Typography>
                     <List>
                        {ingredientsStatus.map((ingredient, index) => (
                           <ListItem
                              key={index}
                              sx={{
                                 backgroundColor: ingredient.status === "critical" ? "#fee2e2" :
                                                ingredient.status === "low" ? "#fef3c7" : "#ecfdf5",
                                 borderRadius: 2,
                                 mb: 1,
                                 border: `1px solid ${getStockStatusColor(ingredient.status)}30`,
                                 // Highlight para ingredientes com alerta recente
                                 ...(stockAlerts.includes(ingredient.name) && {
                                    animation: 'stockHighlight 8s ease-in-out',
                                    '@keyframes stockHighlight': {
                                       '0%': {
                                          boxShadow: `0 0 0 0 ${getStockStatusColor(ingredient.status)}`,
                                       },
                                       '25%': {
                                          boxShadow: `0 0 0 4px ${getStockStatusColor(ingredient.status)}40`,
                                          transform: 'scale(1.02)',
                                       },
                                       '50%': {
                                          boxShadow: `0 0 0 2px ${getStockStatusColor(ingredient.status)}60`,
                                       },
                                       '100%': {
                                          boxShadow: 'none',
                                          transform: 'scale(1)',
                                       },
                                    },
                                 }),
                              }}
                           >
                              <Box width="100%">
                                 <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                    <Typography variant="subtitle2" fontWeight="medium">
                                       {ingredient.name}
                                    </Typography>
                                    {ingredient.status !== "ok" && (
                                       <Warning sx={{ color: getStockStatusColor(ingredient.status), fontSize: 18 }} />
                                    )}
                                 </Box>
                                 <Box display="flex" justifyContent="space-between" alignItems="center">
                                    <Typography variant="caption" color="text.secondary">
                                       Estoque: {ingredient.stock} • Mín: {ingredient.minStock}
                                    </Typography>
                                    <Chip
                                       label={
                                          ingredient.status === "critical" ? "CRÍTICO" :
                                          ingredient.status === "low" ? "BAIXO" : "OK"
                                       }
                                       size="small"
                                       sx={{
                                          backgroundColor: `${getStockStatusColor(ingredient.status)}20`,
                                          color: getStockStatusColor(ingredient.status),
                                          fontWeight: "bold",
                                          fontSize: "0.65rem",
                                       }}
                                    />
                                 </Box>
                              </Box>
                           </ListItem>
                        ))}
                     </List>
                  </CardContent>
               </Card>

               {/* Performance de Tempos */}
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        Tempos de Preparo
                     </Typography>
                     <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={preparationTimes}>
                           <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                           <XAxis dataKey="dish" stroke="#6b7280" fontSize={10} />
                           <YAxis stroke="#6b7280" fontSize={10} />
                           <Tooltip
                              contentStyle={{
                                 backgroundColor: "white",
                                 border: "1px solid #f97316",
                                 borderRadius: "8px",
                                 boxShadow: "0 4px 12px rgba(249, 115, 22, 0.15)",
                              }}
                           />
                           <Bar dataKey="todayTime" fill="#f97316" name="Tempo Hoje (min)" radius={[4, 4, 0, 0]} />
                           <Bar dataKey="target" fill="#e5e7eb" name="Meta (min)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                     </ResponsiveContainer>
                  </CardContent>
               </Card>
            </Grid>
         </Grid>

         {/* Snackbar para atualizações em tempo real */}
         <Snackbar
            open={showUpdateSnackbar}
            autoHideDuration={3000}
            onClose={() => setShowUpdateSnackbar(false)}
            message="Pedidos atualizados em tempo real"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            sx={{
               '& .MuiSnackbarContent-root': {
                  backgroundColor: '#f97316',
                  color: 'white',
               },
            }}
         />

         {/* Status de conexão em tempo real */}
         {isConnected && (
            <Box
               sx={{
                  position: 'fixed',
                  bottom: 24,
                  left: 24,
                  zIndex: 1000,
               }}
            >
               <ConnectionStatus
                  isConnected={isConnected}
                  showLabel
                  onReconnect={reconnect}
               />
            </Box>
         )}
      </Box>
   );
};

export default KitchenDashboard;