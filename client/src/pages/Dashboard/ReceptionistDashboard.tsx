import React, { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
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
   ListItemText,
   ListItemIcon,
   Divider,
   Badge,
   Fab,
   Snackbar,
   Grow,
} from "@mui/material";
import {
   TableBar,
   People,
   AttachMoney,
   Schedule,
   Restaurant,
   StarRate,
   Refresh,
   Add,
   AccessTime,
   EventSeat,
   Receipt,
   Notifications,
   RoomService,
   CheckCircle,
   HourglassEmpty,
   LocalDining,
   PersonAdd,
   BookOnline,
   RestaurantMenu,
   PaymentOutlined,
} from "@mui/icons-material";
import {
   AreaChart,
   Area,
   BarChart,
   Bar,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   Legend,
   ResponsiveContainer,
   PieChart,
   Pie,
   Cell,
} from "recharts";
import { useDashboardData } from "../../hooks/useDashboardData";
import { useSocketDashboard } from "../../hooks/useSocketDashboard";
import ConnectionStatus from "../../components/shared/ConnectionStatus";
import NotificationBadge from "../../components/shared/NotificationBadge";
import { useAuth } from "../../contexts/AuthContext";
import { debounce, STATUS_COLORS, TableStatus } from "../../utils/socketEvents";
import { useTablesData } from "../../hooks/useTablesData";
import { getTableStatusColor, getTableStatusText, getTableStatusBackground, calculateTableMetrics } from "../../utils/tableUtils";
import TableGrid from "./components/receptionist/TableGrid";
import dashboardService from "../../services/dashboardService";

const ReceptionistDashboard: React.FC = () => {
   const [realtimeUpdates, setRealtimeUpdates] = useState(0);
   const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
   const [showUpdateSnackbar, setShowUpdateSnackbar] = useState(false);
   const [readyOrdersAlert, setReadyOrdersAlert] = useState(false);
   const [tablesUpdated, setTablesUpdated] = useState<number[]>([]);

   // Refs para armazenar timers ativos e evitar memory leaks
   const activeTimersRef = useRef<NodeJS.Timeout[]>([]);

   const navigate = useNavigate();
   const {
      stats: dashboardStats,
      salesData,
      categoryData,
      weeklyData,
      topProducts,
      recentOrders,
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

   // Hook para dados reais das mesas (precisa vir antes do useSocketDashboard)
   const {
      tables: tablesData,
      loading: tablesLoading,
      error: tablesError,
      refreshTables,
      updateTableStatus,
      getOccupancyRate,
      getAvailableTables,
      getOccupiedTables,
      getCurrentGuests,
   } = useTablesData();

   // Highlight tables que foram atualizadas recentemente - COM CLEANUP
   const highlightTable = useCallback((tableId: number) => {
      setTablesUpdated(prev => [...prev, tableId]);
      const timerId = setTimeout(() => {
         setTablesUpdated(prev => prev.filter(id => id !== tableId));
      }, 3000);
      activeTimersRef.current.push(timerId);
   }, []);

   // Cleanup de todos os timers ao desmontar componente
   useEffect(() => {
      return () => {
         activeTimersRef.current.forEach(timer => clearTimeout(timer));
         activeTimersRef.current = [];
      };
   }, []);

   // Hook do Socket.IO para Recepcionista (foca em mesas e pedidos prontos)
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
      role: 'RECEPCIONISTA',
      enableNotifications: true,
      onTableStatusChanged: useCallback((data: any) => {
         console.log('Recepção: Mesa alterada', data);
         if (data.tableNumber) {
            highlightTable(data.tableNumber);
         }
         // Refresh both dashboard and tables data
         debouncedRefresh();
         refreshTables();
      }, [debouncedRefresh, highlightTable, refreshTables]),
      onOrderReady: useCallback((data: any) => {
         console.log('Recepção: Pedido pronto', data);
         setReadyOrdersAlert(true);
         // Auto-dismiss alert after 5 seconds - COM CLEANUP
         const timerId = setTimeout(() => setReadyOrdersAlert(false), 5000);
         activeTimersRef.current.push(timerId);
         debouncedRefresh();
      }, [debouncedRefresh]),
      onTableUpdated: useCallback((table: any) => {
         console.log('Recepção: Mesa atualizada', table);
         if (table.tableNumber || table.number) {
            highlightTable(table.tableNumber || table.number);
         }
         // Refresh both dashboard and tables data
         debouncedRefresh();
         refreshTables();
      }, [debouncedRefresh, highlightTable, refreshTables]),
      onTableCreated: useCallback((table: any) => {
         console.log('Recepção: Nova mesa criada', table);
         // Refresh both dashboard and tables data
         debouncedRefresh();
         refreshTables();
      }, [debouncedRefresh, refreshTables]),
      onConnectionChange: useCallback((connected: boolean) => {
         console.log('Recepção: Status de conexão alterado', connected);
      }, []),
   });

   // Calcular métricas das mesas (precisa vir antes de receptionStats)
   const tableMetrics = calculateTableMetrics(tablesData);

   // Dados específicos da recepcionista - MEMOIZADOS PARA PERFORMANCE
   const receptionStats = useMemo(() => [
      {
         title: "Mesas Ocupadas",
         value: `${tableMetrics.occupied}/${tableMetrics.total}`,
         previousValue: `${Math.max(0, tableMetrics.occupied - 1)}/${tableMetrics.total}`,
         icon: <TableBar />,
         color: "#10b981",
         change: `${Math.round(tableMetrics.occupancyRate)}%`,
         trend: tableMetrics.occupancyRate > 50 ? "up" : "down",
         subtitle: "Taxa de ocupação atual",
         urgent: false,
      },
      {
         title: "Clientes Ativos",
         value: getCurrentGuests().toString(),
         previousValue: Math.max(0, getCurrentGuests() - 2).toString(),
         icon: <People />,
         color: "#3b82f6",
         change: getCurrentGuests() > 0 ? "+15%" : "0%",
         trend: getCurrentGuests() > 0 ? "up" : "down",
         subtitle: "Clientes nas mesas",
         urgent: false,
      },
      {
         title: "Tempo Médio Mesa",
         value: `${dashboardStats.avgServiceTime + 15} min`,
         previousValue: `${dashboardStats.previousServiceTime + 15 || 0} min`,
         icon: <AccessTime />,
         color: "#f59e0b",
         change: "12%",
         trend: "up",
         subtitle: "Permanência dos clientes",
         urgent: false,
      },
      {
         title: "Faturamento Hoje",
         value: `R$ ${dashboardStats.todayRevenue.toLocaleString("pt-BR")}`,
         previousValue: `R$ ${dashboardStats.previousRevenue?.toLocaleString("pt-BR") || "0"}`,
         icon: <AttachMoney />,
         color: "#8b5cf6",
         change: dashboardStats.previousRevenue && dashboardStats.previousRevenue !== 0
            ? `${Math.round(
                 ((dashboardStats.todayRevenue - dashboardStats.previousRevenue) / dashboardStats.previousRevenue) * 100
              )}%`
            : dashboardStats.todayRevenue > 0 ? "+100%" : "+0%",
         trend: dashboardStats.previousRevenue && dashboardStats.todayRevenue > dashboardStats.previousRevenue ? "up" : "down",
         subtitle: "Vendas do turno",
         urgent: false,
      },
   ], [tableMetrics, getCurrentGuests, dashboardStats]);

   const quickActions = [
      {
         title: "Nova Mesa",
         icon: <PersonAdd />,
         color: "#10b981",
         description: "Registrar chegada de clientes",
         action: () => handleNewTable()
      },
      {
         title: "Fazer Pedido",
         icon: <RestaurantMenu />,
         color: "#3b82f6",
         description: "Criar novo pedido para mesa",
         action: () => handleNewOrder()
      },
      {
         title: "Fechar Conta",
         icon: <PaymentOutlined />,
         color: "#f59e0b",
         description: "Finalizar e cobrar mesa",
         action: () => handleCloseAccount()
      },
      {
         title: "Reservas",
         icon: <BookOnline />,
         color: "#8b5cf6",
         description: "Gerenciar reservas do dia",
         action: () => handleReservations()
      },
   ];

   // Funções das Ações Rápidas
   const handleNewTable = useCallback(() => {
      navigate('/tables');
   }, [navigate]);

   const handleNewOrder = useCallback(() => {
      navigate('/orders');
   }, [navigate]);

   const handleCloseAccount = useCallback(() => {
      navigate('/recepcao/contas');
   }, [navigate]);

   const handleReservations = useCallback(() => {
      navigate('/reservations');
   }, [navigate]);

   // Estados para dados reais
   const [pendingOrders, setPendingOrders] = useState<any[]>([]);
   const [upcomingReservations, setUpcomingReservations] = useState<any[]>([]);

   // Função unificada para carregar dados - SEM DUPLICAÇÃO
   const loadReceptionData = useCallback(async () => {
      try {
         const [orders, reservations] = await Promise.all([
            dashboardService.getPendingOrders(),
            dashboardService.getReservations()
         ]);
         setPendingOrders(orders);
         setUpcomingReservations(reservations);
      } catch (error) {
         console.error('Erro ao carregar dados da recepção:', error);
      }
   }, []);

   // Carregar dados inicialmente e configurar polling
   useEffect(() => {
      loadReceptionData();

      // Atualizar a cada 30 segundos
      const interval = setInterval(loadReceptionData, 30000);
      return () => clearInterval(interval);
   }, [loadReceptionData]);

   // Atualizar quando houver updates em tempo real
   useEffect(() => {
      if (realtimeUpdates > 0) {
         loadReceptionData();
      }
   }, [realtimeUpdates, loadReceptionData]);


   const getOrderStatusColor = (status: string) => {
      switch (status) {
         case "waiting": return "#f59e0b";
         case "preparing": return "#3b82f6";
         case "ready": return "#10b981";
         default: return "#6b7280";
      }
   };

   const getOrderStatusText = (status: string) => {
      switch (status) {
         case "waiting": return "Aguardando";
         case "preparing": return "Preparando";
         case "ready": return "Pronto!";
         default: return "N/A";
      }
   };

   return (
      <Box>
         <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
               <Box display="flex" alignItems="center" gap={2}>
                  <Typography variant="h4" gutterBottom fontWeight="bold" sx={{ color: "#10b981" }}>
                     Dashboard - Recepção
                  </Typography>
                  <ConnectionStatus
                     isConnected={isConnected}
                     onReconnect={reconnect}
                     size="medium"
                  />
               </Box>
               <Box display="flex" alignItems="center" gap={2}>
                  <Typography variant="subtitle1" color="text.secondary">
                     Controle de mesas, pedidos e atendimento ao cliente
                  </Typography>
                  {lastUpdateTime && (
                     <Chip
                        label={`Última atualização: ${lastUpdateTime.toLocaleTimeString('pt-BR')}`}
                        size="small"
                        variant="outlined"
                        sx={{
                           fontSize: '0.7rem',
                           height: 24,
                           color: '#10b981',
                           borderColor: '#10b981',
                           backgroundColor: '#ecfdf508',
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
                  onClick={() => {
                     refreshData();
                     refreshTables();
                  }}
                  disabled={loading || tablesLoading}
                  sx={{
                     color: "#10b981",
                     "&:hover": { backgroundColor: "#10b981", color: "white" },
                  }}
               >
                  {(loading || tablesLoading) ? <CircularProgress size={20} /> : <Refresh />}
               </IconButton>
            </Box>
         </Box>

         {/* Alertas */}
         {(error || tablesError) && (
            <Alert severity="warning" sx={{ mb: 3 }}>
               {error || tablesError}. Alguns dados podem estar desatualizados.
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
               Sistema desconectado. Atualizações de mesas podem não ser instantâneas.
            </Alert>
         )}
         {readyOrdersAlert && (
            <Grow in={readyOrdersAlert}>
               <Alert
                  severity="success"
                  sx={{
                     mb: 3,
                     backgroundColor: '#ecfdf5',
                     borderColor: '#10b981',
                     '& .MuiAlert-icon': { color: '#10b981' },
                     animation: 'pulse 1s infinite',
                  }}
                  onClose={() => setReadyOrdersAlert(false)}
               >
                  <strong>Pedido Pronto!</strong> Verifique a lista de pedidos em andamento.
               </Alert>
            </Grow>
         )}

         {/* KPIs da Recepção */}
         <Grid container spacing={3} sx={{ mb: 4 }}>
            {receptionStats.map((stat, index) => (
               <Grid item xs={12} sm={6} lg={3} key={index}>
                  <Card
                     sx={{
                        height: "100%",
                        background: `linear-gradient(135deg, ${stat.color}08 0%, ${stat.color}15 100%)`,
                        border: `1px solid ${stat.color}20`,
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
                           <Chip
                              label={stat.change}
                              size="small"
                              sx={{
                                 backgroundColor: stat.trend === "up" ? "#10b98120" : "#ef444420",
                                 color: stat.trend === "up" ? "#10b981" : "#ef4444",
                                 fontWeight: "bold",
                              }}
                           />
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

         {/* Ações Rápidas */}
         <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12}>
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ mb: 3 }}>
                        Ações Rápidas - Recepção
                     </Typography>
                     <Grid container spacing={2}>
                        {quickActions.map((action, index) => (
                           <Grid item xs={12} sm={6} md={3} key={index}>
                              <Button
                                 variant="outlined"
                                 fullWidth
                                 onClick={action.action}
                                 sx={{
                                    height: 100,
                                    flexDirection: "column",
                                    gap: 1,
                                    borderColor: `${action.color}40`,
                                    color: action.color,
                                    "&:hover": {
                                       backgroundColor: `${action.color}08`,
                                       borderColor: action.color,
                                       transform: "translateY(-2px)",
                                    },
                                    transition: "all 0.3s ease",
                                 }}
                              >
                                 <Avatar sx={{ backgroundColor: action.color, width: 32, height: 32 }}>
                                    {action.icon}
                                 </Avatar>
                                 <Typography variant="body2" fontWeight="medium" textAlign="center">
                                    {action.title}
                                 </Typography>
                              </Button>
                           </Grid>
                        ))}
                     </Grid>
                  </CardContent>
               </Card>
            </Grid>
         </Grid>

         <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Status das Mesas - Visão Detalhada */}
            <Grid item xs={12} lg={8}>
               <Card>
                  <CardContent>
                     <TableGrid
                        tables={tablesData}
                        loading={tablesLoading}
                        onTableStatusUpdate={updateTableStatus}
                        highlightedTables={tablesUpdated}
                        onTableClick={(table) => {
                           console.log('Mesa selecionada para edição:', table);
                        }}
                     />
                  </CardContent>
               </Card>
            </Grid>

            {/* Pedidos Pendentes */}
            <Grid item xs={12} lg={4}>
               <Card sx={{ height: "100%" }}>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        Pedidos em Andamento
                     </Typography>
                     <List>
                        {pendingOrders.map((order, index) => (
                           <ListItem
                              key={index}
                              sx={{
                                 backgroundColor: order.priority === "urgent" ? "#fee2e2" : "#f8fafc",
                                 borderRadius: 2,
                                 mb: 1,
                                 border: order.priority === "urgent" ? "1px solid #fecaca" : "1px solid #e2e8f0",
                              }}
                           >
                              <ListItemIcon sx={{ minWidth: 40 }}>
                                 {order.status === "ready" ? (
                                    <CheckCircle sx={{ color: "#10b981" }} />
                                 ) : order.status === "preparing" ? (
                                    <HourglassEmpty sx={{ color: "#3b82f6" }} />
                                 ) : (
                                    <LocalDining sx={{ color: "#f59e0b" }} />
                                 )}
                              </ListItemIcon>
                              <ListItemText
                                 primary={
                                    <Box display="flex" alignItems="center" justifyContent="space-between">
                                       <Typography variant="subtitle2" fontWeight="bold">
                                          Mesa {order.table}
                                       </Typography>
                                       <Chip
                                          label={getOrderStatusText(order.status)}
                                          size="small"
                                          sx={{
                                             backgroundColor: `${getOrderStatusColor(order.status)}20`,
                                             color: getOrderStatusColor(order.status),
                                             fontWeight: "medium",
                                          }}
                                       />
                                    </Box>
                                 }
                                 secondary={`${order.items} itens • ${order.time}`}
                              />
                           </ListItem>
                        ))}
                     </List>
                  </CardContent>
               </Card>
            </Grid>
         </Grid>

         <Grid container spacing={3}>
            {/* Reservas Próximas */}
            <Grid item xs={12} lg={6}>
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        Próximas Reservas
                     </Typography>
                     <List>
                        {upcomingReservations.map((reservation, index) => (
                           <ListItem
                              key={index}
                              sx={{
                                 backgroundColor: "#f0f9ff",
                                 borderRadius: 2,
                                 mb: 1,
                                 border: "1px solid #bae6fd",
                              }}
                           >
                              <ListItemIcon sx={{ minWidth: 40 }}>
                                 <EventSeat sx={{ color: "#3b82f6" }} />
                              </ListItemIcon>
                              <ListItemText
                                 primary={
                                    <Box display="flex" alignItems="center" justifyContent="space-between">
                                       <Typography variant="subtitle2" fontWeight="bold">
                                          {reservation.time} - {reservation.name}
                                       </Typography>
                                       <Typography variant="body2" color="primary" fontWeight="medium">
                                          Mesa {reservation.table}
                                       </Typography>
                                    </Box>
                                 }
                                 secondary={`${reservation.guests} ${reservation.guests === 1 ? "pessoa" : "pessoas"} • ${reservation.phone}`}
                              />
                           </ListItem>
                        ))}
                     </List>
                  </CardContent>
               </Card>
            </Grid>

            {/* Fluxo do Dia */}
            <Grid item xs={12} lg={6}>
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        Fluxo de Clientes Hoje
                     </Typography>
                     <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={salesData}>
                           <defs>
                              <linearGradient id="receptionFlow" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                                 <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                              </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                           <XAxis dataKey="time" stroke="#6b7280" fontSize={12} />
                           <YAxis stroke="#6b7280" fontSize={12} />
                           <Tooltip
                              contentStyle={{
                                 backgroundColor: "white",
                                 border: "1px solid #10b981",
                                 borderRadius: "8px",
                                 boxShadow: "0 4px 12px rgba(16, 185, 129, 0.15)",
                              }}
                           />
                           <Area
                              type="monotone"
                              dataKey="pedidos"
                              stroke="#10b981"
                              strokeWidth={3}
                              fillOpacity={1}
                              fill="url(#receptionFlow)"
                              name="Clientes Atendidos"
                           />
                        </AreaChart>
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
            message="Mesas atualizadas em tempo real"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            sx={{
               '& .MuiSnackbarContent-root': {
                  backgroundColor: '#10b981',
                  color: 'white',
               },
            }}
         />

         {/* FAB para Nova Mesa */}
         <Fab
            color="primary"
            aria-label="nova mesa"
            sx={{
               position: "fixed",
               bottom: 24,
               right: 24,
               backgroundColor: "#10b981",
               "&:hover": {
                  backgroundColor: "#059669",
               },
            }}
         >
            <Add />
         </Fab>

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

export default ReceptionistDashboard;