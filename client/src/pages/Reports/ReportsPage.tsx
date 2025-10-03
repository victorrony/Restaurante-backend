import React, { useState, useEffect, useCallback } from "react";
import {
   Box,
   Typography,
   Grid,
   Card,
   CardContent,
   Button,
   Select,
   MenuItem,
   FormControl,
   InputLabel,
   Paper,
   Table,
   TableBody,
   TableCell,
   TableContainer,
   TableHead,
   TableRow,
   Chip,
   CircularProgress,
   Alert,
   Snackbar,
} from "@mui/material";
import { Assessment, TrendingUp, Restaurant, People, AttachMoney } from "@mui/icons-material";
import { reportsAPI, SalesData, TopItem, PerformanceMetric, RecentOrder } from "../../services/reportsAPI";

const ReportsPage: React.FC = () => {
   const [reportPeriod, setReportPeriod] = useState("today");
   const [loading, setLoading] = useState(true);
   const [salesData, setSalesData] = useState<SalesData | null>(null);
   const [topItems, setTopItems] = useState<TopItem[]>([]);
   const [performanceData, setPerformanceData] = useState<PerformanceMetric[]>([]);
   const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
   const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
      open: false,
      message: "",
      severity: "success",
   });

   const loadReportsData = useCallback(async () => {
      try {
         setLoading(true);
         const [sales, items, performance, orders] = await Promise.all([
            reportsAPI.getSales(reportPeriod),
            reportsAPI.getTopItems(reportPeriod, 3),
            reportsAPI.getPerformanceMetrics(reportPeriod),
            reportsAPI.getRecentOrders(reportPeriod, 10),
         ]);

         setSalesData(sales);
         setTopItems(items);
         setPerformanceData(performance);
         setRecentOrders(orders);
      } catch (error: any) {
         console.error("Error loading reports data:", error);
         setSnackbar({
            open: true,
            message: error.response?.data?.error || "Erro ao carregar relatórios",
            severity: "error",
         });
      } finally {
         setLoading(false);
      }
   }, [reportPeriod]);

   useEffect(() => {
      loadReportsData();
   }, [loadReportsData]);

   if (loading) {
      return (
         <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <CircularProgress />
         </Box>
      );
   }

   if (!salesData) {
      return (
         <Box>
            <Alert severity="error">Erro ao carregar dados dos relatórios</Alert>
         </Box>
      );
   }

   return (
      <Box>
         <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
               <Typography variant="h4" gutterBottom fontWeight="bold">
                  Relatórios
               </Typography>
               <Typography variant="subtitle1" color="text.secondary">
                  Análise de desempenho e vendas
               </Typography>
            </Box>

            <Box display="flex" gap={2}>
               <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel>Período</InputLabel>
                  <Select value={reportPeriod} label="Período" onChange={(e) => setReportPeriod(e.target.value)}>
                     <MenuItem value="today">Hoje</MenuItem>
                     <MenuItem value="week">Esta Semana</MenuItem>
                     <MenuItem value="month">Este Mês</MenuItem>
                     <MenuItem value="year">Este Ano</MenuItem>
                  </Select>
               </FormControl>

               <Button variant="contained" startIcon={<Assessment />}>
                  Exportar PDF
               </Button>
            </Box>
         </Box>

         {/* Resumo Financeiro */}
         <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={3}>
               <Card>
                  <CardContent>
                     <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                           <Typography variant="h4" color="primary" fontWeight="bold">
                              R$ {salesData.totalRevenue.toFixed(2)}
                           </Typography>
                           <Typography variant="body2" color="text.secondary">
                              Receita Total
                           </Typography>
                        </Box>
                        <AttachMoney color="primary" sx={{ fontSize: 40 }} />
                     </Box>
                  </CardContent>
               </Card>
            </Grid>

            <Grid item xs={12} sm={3}>
               <Card>
                  <CardContent>
                     <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                           <Typography variant="h4" color="info.main" fontWeight="bold">
                              {salesData.totalOrders}
                           </Typography>
                           <Typography variant="body2" color="text.secondary">
                              Total de Pedidos
                           </Typography>
                        </Box>
                        <Restaurant color="info" sx={{ fontSize: 40 }} />
                     </Box>
                  </CardContent>
               </Card>
            </Grid>

            <Grid item xs={12} sm={3}>
               <Card>
                  <CardContent>
                     <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                           <Typography variant="h4" color="success.main" fontWeight="bold">
                              R$ {salesData.averageTicket.toFixed(2)}
                           </Typography>
                           <Typography variant="body2" color="text.secondary">
                              Ticket Médio
                           </Typography>
                        </Box>
                        <TrendingUp color="success" sx={{ fontSize: 40 }} />
                     </Box>
                  </CardContent>
               </Card>
            </Grid>

            <Grid item xs={12} sm={3}>
               <Card>
                  <CardContent>
                     <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                           <Typography variant="h4" color="warning.main" fontWeight="bold">
                              {salesData.customersServed}
                           </Typography>
                           <Typography variant="body2" color="text.secondary">
                              Clientes Atendidos
                           </Typography>
                        </Box>
                        <People color="warning" sx={{ fontSize: 40 }} />
                     </Box>
                  </CardContent>
               </Card>
            </Grid>
         </Grid>

         <Grid container spacing={3}>
            {/* Itens Mais Vendidos */}
            <Grid item xs={12} md={6}>
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        🏆 Itens Mais Vendidos
                     </Typography>

                     {topItems.length > 0 ? (
                        topItems.map((item, index) => (
                           <Box key={index} display="flex" justifyContent="space-between" alignItems="center" py={1}>
                              <Box>
                                 <Typography variant="subtitle2" fontWeight="medium">
                                    {item.name}
                                 </Typography>
                                 <Typography variant="caption" color="text.secondary">
                                    {item.quantity} unidades
                                 </Typography>
                              </Box>
                              <Typography variant="subtitle1" fontWeight="bold" color="primary">
                                 R$ {item.revenue.toFixed(2)}
                              </Typography>
                           </Box>
                        ))
                     ) : (
                        <Typography variant="body2" color="text.secondary" py={2}>
                           Nenhum item vendido neste período
                        </Typography>
                     )}
                  </CardContent>
               </Card>
            </Grid>

            {/* Indicadores de Performance */}
            <Grid item xs={12} md={6}>
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        📊 Indicadores de Performance
                     </Typography>

                     {performanceData.map((metric, index) => (
                        <Box key={index} display="flex" justifyContent="space-between" alignItems="center" py={1}>
                           <Typography variant="subtitle2">{metric.metric}</Typography>
                           <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="subtitle1" fontWeight="bold">
                                 {metric.value}
                              </Typography>
                              <Chip
                                 size="small"
                                 label={metric.trend === "up" ? "↑" : "↓"}
                                 color={metric.color as any}
                              />
                           </Box>
                        </Box>
                     ))}
                  </CardContent>
               </Card>
            </Grid>

            {/* Pedidos Recentes */}
            <Grid item xs={12}>
               <Card>
                  <CardContent>
                     <Typography variant="h6" gutterBottom fontWeight="bold">
                        📋 Últimos Pedidos
                     </Typography>

                     <TableContainer component={Paper} variant="outlined">
                        <Table>
                           <TableHead>
                              <TableRow>
                                 <TableCell>ID</TableCell>
                                 <TableCell>Mesa</TableCell>
                                 <TableCell>Itens</TableCell>
                                 <TableCell>Total</TableCell>
                                 <TableCell>Status</TableCell>
                                 <TableCell>Horário</TableCell>
                              </TableRow>
                           </TableHead>
                           <TableBody>
                              {recentOrders.length > 0 ? (
                                 recentOrders.map((order) => (
                                    <TableRow key={order.id}>
                                       <TableCell>#{order.id}</TableCell>
                                       <TableCell>{order.table}</TableCell>
                                       <TableCell>{order.items}</TableCell>
                                       <TableCell>R$ {order.total.toFixed(2)}</TableCell>
                                       <TableCell>
                                          <Chip
                                             label={
                                                order.status === "servido" || order.status === "pronto"
                                                   ? "Concluído"
                                                   : order.status === "cancelado"
                                                   ? "Cancelado"
                                                   : order.status
                                             }
                                             color={
                                                order.status === "servido" || order.status === "pronto"
                                                   ? "success"
                                                   : order.status === "cancelado"
                                                   ? "error"
                                                   : "default"
                                             }
                                             size="small"
                                          />
                                       </TableCell>
                                       <TableCell>{order.time}</TableCell>
                                    </TableRow>
                                 ))
                              ) : (
                                 <TableRow>
                                    <TableCell colSpan={6} align="center">
                                       <Typography variant="body2" color="text.secondary" py={2}>
                                          Nenhum pedido neste período
                                       </Typography>
                                    </TableCell>
                                 </TableRow>
                              )}
                           </TableBody>
                        </Table>
                     </TableContainer>
                  </CardContent>
               </Card>
            </Grid>
         </Grid>

         <Snackbar
            open={snackbar.open}
            autoHideDuration={6000}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
         >
            <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
               {snackbar.message}
            </Alert>
         </Snackbar>
      </Box>
   );
};

export default ReportsPage;
