import React, { useState, useCallback, useEffect, useMemo } from "react";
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
   LinearProgress,
   Snackbar,
} from "@mui/material";
import {
   ShoppingCart,
   TableBar,
   People,
   AttachMoney,
   TrendingUp,
   TrendingDown,
   Schedule,
   Restaurant,
   StarRate,
   Refresh,
   PersonAdd,
   Settings,
   Assessment,
   Warning,
   CheckCircle,
   BusinessCenter,
   Inventory,
   Analytics,
} from "@mui/icons-material";
import {
   AreaChart,
   Area,
   BarChart,
   Bar,
   PieChart,
   Pie,
   Cell,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   Legend,
   ResponsiveContainer,
   LineChart,
   Line,
} from "recharts";
import { useDashboardData } from "../../hooks/useDashboardData";
import { useSocketDashboard } from "../../hooks/useSocketDashboard";
import ConnectionStatus from "../../components/shared/ConnectionStatus";
import NotificationBadge from "../../components/shared/NotificationBadge";
import { useAuth } from "../../contexts/AuthContext";
import { debounce } from "../../utils/socketEvents";
import { useTablesData } from "../../hooks/useTablesData";
import { getTableStatistics, calculateTableMetrics } from "../../utils/tableUtils";
import dashboardService from "../../services/dashboardService";

const AdminDashboard: React.FC = () => {
   const [timeFilter, setTimeFilter] = useState("today");
   const [realtimeUpdates, setRealtimeUpdates] = useState(0);
   const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
   const [showUpdateSnackbar, setShowUpdateSnackbar] = useState(false);

   const { user } = useAuth();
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

   // Hook para dados reais das mesas
   const {
      tables,
      loading: tablesLoading,
      error: tablesError,
      refreshTables,
      getOccupancyRate,
      getAvailableTables,
      getOccupiedTables,
      getTotalCapacity,
      getCurrentGuests,
   } = useTablesData();

   // Calcular estatísticas das mesas com pedidos
   const tableStats = getTableStatistics(tables, recentOrders);

   // Debounced refresh para evitar múltiplas chamadas seguidas
   const debouncedRefresh = useCallback(
      debounce(() => {
         refreshData();
         refreshTables();
         setLastUpdateTime(new Date());
         setRealtimeUpdates(prev => prev + 1);
         setShowUpdateSnackbar(true);
      }, 1000),
      [refreshData, refreshTables]
   );

   // Hook do Socket.IO para Admin (recebe todos os eventos)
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
      role: 'ADMIN',
      enableNotifications: true,
      onTableStatusChanged: useCallback((data: any) => {
         console.log('Admin: Mesa alterada', data);
         debouncedRefresh();
      }, [debouncedRefresh]),
      onOrderStatusChanged: useCallback((data: any) => {
         console.log('Admin: Pedido alterado', data);
         debouncedRefresh();
      }, [debouncedRefresh]),
      onNewOrder: useCallback((order: any) => {
         console.log('Admin: Novo pedido', order);
         debouncedRefresh();
      }, [debouncedRefresh]),
      onOrderReady: useCallback((data: any) => {
         console.log('Admin: Pedido pronto', data);
         debouncedRefresh();
      }, [debouncedRefresh]),
      onIngredientLowStock: useCallback((data: any) => {
         console.log('Admin: Estoque baixo', data);
         // Adicionar alerta específico para estoque baixo
      }, []),
      onTableUpdated: useCallback((table: any) => {
         console.log('Admin: Mesa atualizada', table);
         debouncedRefresh();
      }, [debouncedRefresh]),
      onTableCreated: useCallback((table: any) => {
         console.log('Admin: Nova mesa criada', table);
         debouncedRefresh();
      }, [debouncedRefresh]),
      onConnectionChange: useCallback((connected: boolean) => {
         console.log('Admin: Status de conexão alterado', connected);
      }, []),
   });

   // Dados administrativos com métricas reais das mesas - COM PROTEÇÃO DIVISÃO POR ZERO
   const adminStats = useMemo(() => [
      {
         title: "Faturamento Total",
         value: `R$ ${tableStats.todayRevenue.toLocaleString("pt-BR")}`,
         previousValue: `R$ ${dashboardStats.previousRevenue?.toLocaleString("pt-BR") || "0"}`,
         icon: <AttachMoney />,
         color: "#3b82f6",
         change: dashboardStats.previousRevenue && dashboardStats.previousRevenue !== 0
            ? `${Math.round(
                 ((tableStats.todayRevenue - dashboardStats.previousRevenue) / dashboardStats.previousRevenue) * 100
              )}%`
            : tableStats.todayRevenue > 0 ? "+100%" : "+0%",
         trend: dashboardStats.previousRevenue && tableStats.todayRevenue > dashboardStats.previousRevenue ? "up" : "down",
         subtitle: "Meta mensal: 85%",
         target: 85,
      },
      {
         title: "Taxa de Ocupação",
         value: `${Math.round(tableStats.occupancyRate)}%`,
         previousValue: `${Math.max(0, Math.round(tableStats.occupancyRate) - 5)}%`,
         icon: <TableBar />,
         color: "#10b981",
         change: "+8%",
         trend: "up",
         subtitle: `${tableStats.occupied}/${tableStats.total} mesas ocupadas`,
         target: 75,
      },
      {
         title: "Tempo Médio de Atendimento",
         value: `${tableStats.avgServiceTime} min`,
         previousValue: `${tableStats.avgServiceTime + 3} min`,
         icon: <Schedule />,
         color: "#8b5cf6",
         change: "-8%",
         trend: "up",
         subtitle: "Eficiência operacional",
         target: 92,
      },
      {
         title: "Clientes Ativos",
         value: tableStats.currentGuests.toString(),
         previousValue: Math.max(0, tableStats.currentGuests - 3).toString(),
         icon: <People />,
         color: "#f59e0b",
         change: tableStats.currentGuests > 0 ? "+12%" : "0%",
         trend: tableStats.currentGuests > 0 ? "up" : "down",
         subtitle: `Capacidade: ${tableStats.totalCapacity} pessoas`,
         target: tableStats.totalCapacity > 0
            ? Math.round((tableStats.currentGuests / tableStats.totalCapacity) * 100)
            : 0,
      },
   ], [tableStats, dashboardStats]);

   const quickActions = [
      { title: "Gerenciar Usuários", icon: <PersonAdd />, href: "/users", color: "#3b82f6", description: "Criar e editar usuários do sistema" },
      { title: "Configurações", icon: <Settings />, href: "/settings", color: "#6b7280", description: "Configurar sistema e parâmetros" },
      { title: "Relatórios", icon: <Assessment />, href: "/reports", color: "#10b981", description: "Gerar relatórios detalhados" },
      { title: "Inventário", icon: <Inventory />, href: "/inventory", color: "#f97316", description: "Controlar estoque e suprimentos" },
   ];

   // Estados para dados reais
   const [systemAlerts, setSystemAlerts] = useState<any[]>([]);
   const [topStaff, setTopStaff] = useState<any[]>([]);

   // Função unificada para carregar dados - SEM DUPLICAÇÃO
   const loadAdminData = useCallback(async () => {
      try {
         const [alerts, staff] = await Promise.all([
            dashboardService.getSystemAlerts(),
            dashboardService.getStaffPerformance()
         ]);
         setSystemAlerts(alerts);
         setTopStaff(staff);
      } catch (error) {
         console.error('Erro ao carregar dados administrativos:', error);
      }
   }, []);

   // Carregar dados inicialmente e configurar polling
   useEffect(() => {
      loadAdminData();

      // Atualizar a cada 60 segundos
      const interval = setInterval(loadAdminData, 60000);
      return () => clearInterval(interval);
   }, [loadAdminData]);

   // Atualizar quando houver updates em tempo real
   useEffect(() => {
      if (realtimeUpdates > 0) {
         loadAdminData();
      }
   }, [realtimeUpdates, loadAdminData]);

   const getAlertIcon = (type: string) => {
      switch (type) {
         case "warning": return <Warning sx={{ color: "#f59e0b" }} />;
         case "success": return <CheckCircle sx={{ color: "#10b981" }} />;
         case "info": return <Analytics sx={{ color: "#3b82f6" }} />;
         default: return <Analytics sx={{ color: "#6b7280" }} />;
      }
   };

   const getAlertColor = (type: string) => {
      switch (type) {
         case "warning": return "#fef3c7";
         case "success": return "#ecfdf5";
         case "info": return "#dbeafe";
         default: return "#f3f4f6";
      }
   };

   return (
      <Box>
         <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
               <Box display="flex" alignItems="center" gap={2}>
                  <Typography variant="h4" gutterBottom fontWeight="bold" sx={{ color: "#3b82f6" }}>
                     Dashboard Administrativo
                  </Typography>
                  <ConnectionStatus
                     isConnected={isConnected}
                     onReconnect={reconnect}
                     size="medium"
                  />
               </Box>
               <Box display="flex" alignItems="center" gap={2}>
                  <Typography variant="subtitle1" color="text.secondary">
                     Visão executiva e controle geral do restaurante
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
                        label={`${realtimeUpdates} atualizações em tempo real`}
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
                     color: "primary.main",
                     "&:hover": { backgroundColor: "primary.main", color: "white" },
                  }}
               >
                  {loading ? <CircularProgress size={20} /> : <Refresh />}
               </IconButton>
               {["today", "week", "month"].map((filter) => (
                  <Chip
                     key={filter}
                     label={filter === "today" ? "Hoje" : filter === "week" ? "Semana" : "Mês"}
                     onClick={() => setTimeFilter(filter)}
                     variant={timeFilter === filter ? "filled" : "outlined"}
                     color={timeFilter === filter ? "primary" : "default"}
                  />
               ))}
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
               Sistema desconectado. Atualizações em tempo real indisponíveis.
            </Alert>
         )}

         {/* Snackbar para atualizações em tempo real */}
         <Snackbar
            open={showUpdateSnackbar}
            autoHideDuration={3000}
            onClose={() => setShowUpdateSnackbar(false)}
            message="Dashboard atualizado em tempo real"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            sx={{
               '& .MuiSnackbarContent-root': {
                  backgroundColor: '#10b981',
                  color: 'white',
               },
            }}
         />

         {/* KPIs Administrativos */}
         <Grid container spacing={3} sx={{ mb: 4 }}>
            {adminStats.map((stat, index) => (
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
                        <Typography variant="h5" fontWeight="bold" mb={1}>
                           {stat.value}
                        </Typography>
                        <Box mb={1}>
                           <LinearProgress
                              variant="determinate"
                              value={stat.target}
                              sx={{
                                 height: 6,
                                 borderRadius: 3,
                                 backgroundColor: `${stat.color}20`,
                                 '& .MuiLinearProgress-bar': {
                                    backgroundColor: stat.color,
                                    borderRadius: 3,
                                 }
                              }}
                           />
                        </Box>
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
                        Ações Rápidas - Administração
                     </Typography>
                     <Grid container spacing={2}>
                        {quickActions.map((action, index) => (
                           <Grid item xs={12} sm={6} md={3} key={index}>
                              <Button
                                 variant="outlined"
                                 fullWidth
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
                                 onClick={() => navigate(action.href)}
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
            {/* Análise de Vendas Avançada */}
            <Grid item xs={12} lg={8}>
               <Card sx={{ height: 400 }}>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        Análise de Vendas & Performance
                     </Typography>
                     <ResponsiveContainer width="100%" height={320}>
                        <AreaChart data={salesData}>
                           <defs>
                              <linearGradient id="adminColorVendas" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                                 <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                              </linearGradient>
                              <linearGradient id="adminColorPedidos" x1="0" y1="0" x2="0" y2="1">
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
                                 border: "1px solid #e5e7eb",
                                 borderRadius: "12px",
                                 boxShadow: "0 10px 40px rgba(0, 0, 0, 0.1)",
                              }}
                           />
                           <Legend />
                           <Area
                              type="monotone"
                              dataKey="vendas"
                              stroke="#3b82f6"
                              strokeWidth={3}
                              fillOpacity={1}
                              fill="url(#adminColorVendas)"
                              name="Vendas (R$)"
                           />
                           <Area
                              type="monotone"
                              dataKey="pedidos"
                              stroke="#10b981"
                              strokeWidth={3}
                              fillOpacity={1}
                              fill="url(#adminColorPedidos)"
                              name="Pedidos"
                           />
                        </AreaChart>
                     </ResponsiveContainer>
                  </CardContent>
               </Card>
            </Grid>

            {/* Alertas do Sistema */}
            <Grid item xs={12} lg={4}>
               <Card sx={{ height: 400 }}>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        Alertas do Sistema
                     </Typography>
                     <List>
                        {systemAlerts.map((alert, index) => (
                           <React.Fragment key={index}>
                              <ListItem
                                 sx={{
                                    backgroundColor: getAlertColor(alert.type),
                                    borderRadius: 2,
                                    mb: 1,
                                    "&:hover": { backgroundColor: getAlertColor(alert.type) + "80" },
                                 }}
                              >
                                 <ListItemIcon sx={{ minWidth: 40 }}>
                                    {getAlertIcon(alert.type)}
                                 </ListItemIcon>
                                 <ListItemText
                                    primary={alert.message}
                                    secondary={alert.action && (
                                       <Button
                                          size="small"
                                          sx={{ mt: 0.5, textTransform: "none" }}
                                          color="primary"
                                       >
                                          {alert.action}
                                       </Button>
                                    )}
                                 />
                              </ListItem>
                           </React.Fragment>
                        ))}
                     </List>

                     <Box mt={2}>
                        <Button
                           variant="outlined"
                           fullWidth
                           sx={{
                              borderColor: "#3b82f6",
                              color: "#3b82f6",
                              "&:hover": { backgroundColor: "#3b82f608" }
                           }}
                        >
                           Ver Todos os Alertas
                        </Button>
                     </Box>
                  </CardContent>
               </Card>
            </Grid>
         </Grid>

         <Grid container spacing={3}>
            {/* Performance dos Funcionários */}
            <Grid item xs={12} lg={6}>
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        Performance da Equipe
                     </Typography>
                     <Box>
                        {topStaff.map((staff, index) => (
                           <Box
                              key={index}
                              display="flex"
                              alignItems="center"
                              justifyContent="space-between"
                              py={2}
                              borderBottom={index < topStaff.length - 1 ? "1px solid #f0f0f0" : "none"}
                              sx={{
                                 "&:hover": {
                                    backgroundColor: "#f8fafc",
                                    borderRadius: 1,
                                 },
                              }}
                           >
                              <Box display="flex" alignItems="center" gap={2}>
                                 <Avatar
                                    sx={{
                                       backgroundColor: "#3b82f6",
                                       width: 40,
                                       height: 40,
                                       fontSize: "0.9rem",
                                       fontWeight: "bold"
                                    }}
                                 >
                                    {staff.avatar}
                                 </Avatar>
                                 <Box>
                                    <Typography variant="subtitle2" fontWeight="bold">
                                       {staff.name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                       {staff.role} • {staff.orders} pedidos
                                    </Typography>
                                 </Box>
                              </Box>
                              <Box display="flex" alignItems="center" gap={1}>
                                 <StarRate sx={{ fontSize: 16, color: "#f59e0b" }} />
                                 <Typography variant="body2" fontWeight="bold">
                                    {staff.rating}
                                 </Typography>
                              </Box>
                           </Box>
                        ))}
                     </Box>
                  </CardContent>
               </Card>
            </Grid>

            {/* Análise por Categoria Administrativa */}
            <Grid item xs={12} lg={6}>
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        Receita por Categoria
                     </Typography>
                     <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                           <Pie
                              data={categoryData}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={90}
                              paddingAngle={3}
                              dataKey="value"
                           >
                              {categoryData.map((entry, index) => (
                                 <Cell key={`cell-${index}`} fill={entry.color} stroke="white" strokeWidth={2} />
                              ))}
                           </Pie>
                           <Tooltip formatter={(value) => [`${value}%`, "Participação"]} />
                        </PieChart>
                     </ResponsiveContainer>
                     <Box mt={2}>
                        {categoryData.map((item, index) => (
                           <Box key={index} display="flex" alignItems="center" justifyContent="space-between" py={0.5}>
                              <Box display="flex" alignItems="center" gap={1}>
                                 <Box
                                    sx={{
                                       width: 14,
                                       height: 14,
                                       borderRadius: "50%",
                                       backgroundColor: item.color,
                                    }}
                                 />
                                 <Typography variant="body2" fontWeight="medium">{item.name}</Typography>
                              </Box>
                              <Typography variant="body2" fontWeight="bold" color="primary">
                                 {item.value}%
                              </Typography>
                           </Box>
                        ))}
                     </Box>
                  </CardContent>
               </Card>
            </Grid>
         </Grid>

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

export default AdminDashboard;