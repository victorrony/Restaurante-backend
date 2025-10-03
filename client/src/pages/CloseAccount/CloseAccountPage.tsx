import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
   Box,
   Typography,
   Grid,
   Card,
   CardContent,
   Button,
   Chip,
   Paper,
   IconButton,
   CircularProgress,
   Alert,
   Dialog,
   DialogTitle,
   DialogContent,
   DialogActions,
   TextField,
   FormControl,
   InputLabel,
   Select,
   MenuItem,
   Divider,
   List,
   ListItem,
   ListItemText,
   ListItemSecondaryAction,
   Avatar,
} from "@mui/material";
import {
   Receipt as ReceiptIcon,
   Print as PrintIcon,
   Close as CloseIcon,
   Payment as PaymentIcon,
   Restaurant as RestaurantIcon,
   CheckCircle as CheckCircleIcon,
   Warning as WarningIcon,
   People as PeopleIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState } from "../../store/store";
import { setTables, updateTable } from "../../store/slices/tablesSlice";
import { setOrders } from "../../store/slices/ordersSlice";
import { tablesAPI, ordersAPI } from "../../services/api";
import { Table, Order, TableAccount, AccountSummary, PaymentMethod, CloseAccountRequest } from "../../types";
import socketService from "../../services/socket";
import { useAuth } from "../../contexts/AuthContext";

// Payment methods configuration
const PAYMENT_METHODS: PaymentMethod[] = [
   { id: "cash", name: "Dinheiro", icon: "💵", description: "Pagamento em espécie" },
   { id: "credit", name: "Cartão de Crédito", icon: "💳", description: "Cartão de crédito" },
   { id: "debit", name: "Cartão de Débito", icon: "💳", description: "Cartão de débito" },
   { id: "pix", name: "PIX", icon: "📱", description: "Pagamento via PIX" },
];

// Configuration constants
const DEFAULT_SERVICE_CHARGE_RATE = 0.10; // 10%
const DEFAULT_TAX_RATE = 0.00; // 0% (configurable)

const CloseAccountPage: React.FC = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();
   const { user, token } = useAuth();
   const { items: tables } = useSelector((state: RootState) => state.tables);
   const { orders } = useSelector((state: RootState) => state.orders);

   // Component state
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [selectedAccount, setSelectedAccount] = useState<TableAccount | null>(null);
   const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
   const [paymentMethod, setPaymentMethod] = useState("");
   const [serviceChargeRate, setServiceChargeRate] = useState(DEFAULT_SERVICE_CHARGE_RATE);
   const [taxRate, setTaxRate] = useState(DEFAULT_TAX_RATE);
   const [notes, setNotes] = useState("");
   const [closing, setClosing] = useState(false);

   // Check user permissions
   const canCloseAccounts = user?.role === "RECEPCIONISTA" || user?.role === "ADMIN";

   // Fetch data on component mount
   const fetchData = useCallback(async () => {
      try {
         setLoading(true);
         setError(null);

         const [tablesData, ordersData] = await Promise.all([
            tablesAPI.getTables(),
            ordersAPI.getOrders({ status: "SERVIDO" }) // Get served orders
         ]);

         dispatch(setTables(tablesData));
         dispatch(setOrders(ordersData));
      } catch (err: any) {
         console.error('Error fetching data:', err);
         setError(err.response?.data?.message || err.message || "Erro ao carregar dados");
      } finally {
         setLoading(false);
      }
   }, [dispatch]);

   useEffect(() => {
      fetchData();
   }, [fetchData]);

   // Socket.IO integration for real-time updates
   useEffect(() => {
      if (token && !socketService.isConnected()) {
         socketService.connect(token);
      }

      const handleTableStatusChanged = (data: { tableId: string; status: string }) => {
         dispatch(updateTable({ id: data.tableId, status: data.status } as Table));
      };

      const handleOrderStatusChanged = (data: any) => {
         fetchData(); // Refresh data when orders change
      };

      socketService.onTableStatusChanged(handleTableStatusChanged);
      socketService.onOrderStatusChanged(handleOrderStatusChanged);

      return () => {
         socketService.offTableStatusChanged();
         socketService.offOrderStatusChanged();
      };
   }, [token, dispatch, fetchData]);

   // Calculate table accounts with order summaries
   const tableAccounts: TableAccount[] = useMemo(() => {
      if (!Array.isArray(tables) || !Array.isArray(orders)) return [];

      return tables
         .filter(table => table.status === "OCUPADA")
         .map(table => {
            const tableOrders = orders.filter(order =>
               order.tableId === table.id &&
               (order.status === "SERVIDO" || order.status === "PRONTO")
            );

            const totalAmount = tableOrders.reduce((sum, order) => sum + order.totalAmount, 0);
            const totalItems = tableOrders.reduce((sum, order) =>
               sum + order.orderItems.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
            );

            // Check if all orders are served (ready to close)
            const isReadyToClose = tableOrders.length > 0 &&
               tableOrders.every(order => order.status === "SERVIDO");

            return {
               table,
               orders: tableOrders,
               totalAmount,
               totalItems,
               isReadyToClose
            };
         })
         .filter(account => account.orders.length > 0); // Only show tables with orders
   }, [tables, orders]);

   // Calculate account summary with taxes and service charges
   const calculateAccountSummary = (account: TableAccount): AccountSummary => {
      const subtotal = account.totalAmount;
      const serviceCharge = subtotal * serviceChargeRate;
      const tax = subtotal * taxRate;
      const totalAmount = subtotal + serviceCharge + tax;

      return {
         subtotal,
         serviceCharge,
         tax,
         totalAmount,
         itemCount: account.totalItems
      };
   };

   // Handle account selection
   const handleSelectAccount = (account: TableAccount) => {
      setSelectedAccount(account);
      setPaymentDialogOpen(true);
      setPaymentMethod(""); // Reset payment method
      setNotes("");
   };

   // Handle payment dialog close
   const handleClosePaymentDialog = () => {
      setPaymentDialogOpen(false);
      setSelectedAccount(null);
      setPaymentMethod("");
      setNotes("");
   };

   // Handle account closing
   const handleCloseAccount = async () => {
      if (!selectedAccount || !paymentMethod) return;

      try {
         setClosing(true);
         setError(null);

         const closeRequest: CloseAccountRequest = {
            tableId: selectedAccount.table.id,
            paymentMethod,
            serviceChargeRate,
            taxRate,
            notes: notes.trim() || undefined
         };

         await ordersAPI.closeAccount(closeRequest);

         // Update table status to LIVRE
         dispatch(updateTable({
            ...selectedAccount.table,
            status: "LIVRE"
         }));

         // Refresh data
         await fetchData();

         // Close dialog and show success
         handleClosePaymentDialog();

         // Show success message (you could use a snackbar here)
         setError(null);

      } catch (err: any) {
         console.error('Error closing account:', err);
         setError(err.response?.data?.message || err.message || "Erro ao fechar conta");
      } finally {
         setClosing(false);
      }
   };

   // Handle print receipt
   const handlePrintReceipt = () => {
      if (!selectedAccount) return;

      const summary = calculateAccountSummary(selectedAccount);

      // Create printable content
      const printContent = `
         <div style="font-family: monospace; width: 300px; margin: 0 auto;">
            <h2 style="text-align: center; margin-bottom: 20px;">RESTAURANTE</h2>
            <div style="text-align: center; margin-bottom: 20px;">
               <strong>CONTA - MESA ${selectedAccount.table.number}</strong>
            </div>
            <hr>
            <div style="margin: 10px 0;">
               <strong>PEDIDOS:</strong>
            </div>
            ${selectedAccount.orders.map(order => `
               <div style="margin-bottom: 10px;">
                  <div><strong>Pedido #${order.orderNumber}</strong></div>
                  ${order.orderItems.map(item => `
                     <div style="display: flex; justify-content: space-between;">
                        <span>${item.quantity}x ${item.menuItem.name}</span>
                        <span>R$ ${(item.quantity * item.price).toFixed(2)}</span>
                     </div>
                  `).join('')}
               </div>
            `).join('')}
            <hr>
            <div style="display: flex; justify-content: space-between;">
               <span>Subtotal:</span>
               <span>R$ ${summary.subtotal.toFixed(2)}</span>
            </div>
            ${summary.serviceCharge > 0 ? `
            <div style="display: flex; justify-content: space-between;">
               <span>Taxa de Serviço (${(serviceChargeRate * 100).toFixed(0)}%):</span>
               <span>R$ ${summary.serviceCharge.toFixed(2)}</span>
            </div>
            ` : ''}
            ${summary.tax > 0 ? `
            <div style="display: flex; justify-content: space-between;">
               <span>Impostos (${(taxRate * 100).toFixed(1)}%):</span>
               <span>R$ ${summary.tax.toFixed(2)}</span>
            </div>
            ` : ''}
            <hr>
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.2em;">
               <span>TOTAL:</span>
               <span>R$ ${summary.totalAmount.toFixed(2)}</span>
            </div>
            <div style="text-align: center; margin-top: 20px;">
               <div>Método de Pagamento: ${PAYMENT_METHODS.find(pm => pm.id === paymentMethod)?.name || paymentMethod}</div>
               <div style="margin-top: 10px;">Data: ${new Date().toLocaleString('pt-BR')}</div>
               <div>Atendente: ${user?.name}</div>
               ${notes ? `<div>Observações: ${notes}</div>` : ''}
            </div>
            <div style="text-align: center; margin-top: 30px;">
               <div>Obrigado pela preferência!</div>
               <div>Volte sempre!</div>
            </div>
         </div>
      `;

      // Open print window
      const printWindow = window.open('', '_blank');
      if (printWindow) {
         printWindow.document.write(`
            <html>
               <head><title>Conta - Mesa ${selectedAccount.table.number}</title></head>
               <body onload="window.print(); window.close();">
                  ${printContent}
               </body>
            </html>
         `);
         printWindow.document.close();
      }
   };

   // Show loading state
   if (loading) {
      return (
         <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <CircularProgress />
         </Box>
      );
   }

   // Show permission error
   if (!canCloseAccounts) {
      return (
         <Box>
            <Alert severity="error" sx={{ mb: 3 }}>
               Você não tem permissão para fechar contas. Esta funcionalidade é restrita a recepcionistas e administradores.
            </Alert>
         </Box>
      );
   }

   return (
      <Box>
         {/* Page Header */}
         <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
               <Typography variant="h4" gutterBottom fontWeight="bold">
                  Fechar Conta
               </Typography>
               <Typography variant="subtitle1" color="text.secondary">
                  Gerencie o fechamento de contas e pagamentos das mesas
               </Typography>
            </Box>
         </Box>

         {/* Error Alert */}
         {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
               {error}
            </Alert>
         )}

         {/* Summary Statistics */}
         <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={4}>
               <Paper sx={{ p: 2, textAlign: "center" }}>
                  <Typography variant="h4" color="warning.main" fontWeight="bold">
                     {tableAccounts.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                     Mesas com Conta Aberta
                  </Typography>
               </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
               <Paper sx={{ p: 2, textAlign: "center" }}>
                  <Typography variant="h4" color="success.main" fontWeight="bold">
                     {tableAccounts.filter(acc => acc.isReadyToClose).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                     Prontas para Fechar
                  </Typography>
               </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
               <Paper sx={{ p: 2, textAlign: "center" }}>
                  <Typography variant="h4" color="primary.main" fontWeight="bold">
                     R$ {tableAccounts.reduce((sum, acc) => sum + acc.totalAmount, 0).toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                     Total em Aberto
                  </Typography>
               </Paper>
            </Grid>
         </Grid>

         {/* Tables with Open Accounts */}
         <Grid container spacing={3}>
            {tableAccounts.length > 0 ? (
               tableAccounts.map((account) => {
                  const summary = calculateAccountSummary(account);

                  return (
                     <Grid item xs={12} sm={6} md={4} key={account.table.id}>
                        <Card
                           sx={{
                              height: "100%",
                              border: account.isReadyToClose ? "2px solid #4caf50" : "2px solid #ff9800",
                              position: "relative"
                           }}
                        >
                           <CardContent>
                              {/* Table Header */}
                              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                                 <Box display="flex" alignItems="center" gap={1}>
                                    <RestaurantIcon color="primary" />
                                    <Typography variant="h6" fontWeight="bold">
                                       Mesa {account.table.number}
                                    </Typography>
                                 </Box>
                                 <Chip
                                    icon={account.isReadyToClose ? <CheckCircleIcon /> : <WarningIcon />}
                                    label={account.isReadyToClose ? "Pronta" : "Aguardando"}
                                    color={account.isReadyToClose ? "success" : "warning"}
                                    size="small"
                                 />
                              </Box>

                              {/* Account Summary */}
                              <Box mb={2}>
                                 <Typography variant="body2" color="text.secondary" gutterBottom>
                                    <PeopleIcon fontSize="small" sx={{ mr: 1, verticalAlign: "middle" }} />
                                    {account.table.capacity} lugares
                                 </Typography>

                                 <Typography variant="body2" color="text.secondary" gutterBottom>
                                    {account.orders.length} pedido(s) • {account.totalItems} item(s)
                                 </Typography>

                                 <Typography variant="h6" color="primary.main" fontWeight="bold">
                                    R$ {summary.totalAmount.toFixed(2)}
                                 </Typography>

                                 {summary.serviceCharge > 0 && (
                                    <Typography variant="body2" color="text.secondary">
                                       (incl. taxa de serviço)
                                    </Typography>
                                 )}
                              </Box>

                              {/* Action Button */}
                              <Button
                                 variant="contained"
                                 color={account.isReadyToClose ? "success" : "warning"}
                                 fullWidth
                                 startIcon={<ReceiptIcon />}
                                 onClick={() => handleSelectAccount(account)}
                                 disabled={!account.isReadyToClose}
                              >
                                 {account.isReadyToClose ? "Fechar Conta" : "Aguardando Preparo"}
                              </Button>

                              {/* Orders Preview */}
                              <Box mt={2}>
                                 <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Últimos pedidos:
                                 </Typography>
                                 {account.orders.slice(-2).map((order) => (
                                    <Typography key={order.id} variant="body2" sx={{ fontSize: '0.75rem' }}>
                                       #{order.orderNumber} - {order.orderItems.length} item(s)
                                    </Typography>
                                 ))}
                              </Box>
                           </CardContent>
                        </Card>
                     </Grid>
                  );
               })
            ) : (
               <Grid item xs={12}>
                  <Paper sx={{ p: 4, textAlign: "center" }}>
                     <RestaurantIcon sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
                     <Typography variant="h6" color="text.secondary" gutterBottom>
                        Nenhuma conta em aberto
                     </Typography>
                     <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Não há mesas com contas para fechar no momento
                     </Typography>
                     <Button
                        variant="outlined"
                        onClick={() => navigate("/orders")}
                     >
                        Ver Pedidos
                     </Button>
                  </Paper>
               </Grid>
            )}
         </Grid>

         {/* Payment Dialog */}
         <Dialog
            open={paymentDialogOpen}
            onClose={handleClosePaymentDialog}
            maxWidth="md"
            fullWidth
         >
            <DialogTitle>
               <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center" gap={1}>
                     <PaymentIcon />
                     <span>Fechar Conta - Mesa {selectedAccount?.table.number}</span>
                  </Box>
                  <IconButton onClick={handleClosePaymentDialog}>
                     <CloseIcon />
                  </IconButton>
               </Box>
            </DialogTitle>

            <DialogContent>
               {selectedAccount && (
                  <Box>
                     {/* Order Details */}
                     <Typography variant="h6" gutterBottom>
                        Detalhes da Conta
                     </Typography>

                     <List dense>
                        {selectedAccount.orders.map((order) => (
                           <Box key={order.id} mb={2}>
                              <ListItem>
                                 <ListItemText
                                    primary={`Pedido #${order.orderNumber}`}
                                    secondary={`${order.orderItems.length} item(s) - ${new Date(order.createdAt).toLocaleString('pt-BR')}`}
                                 />
                                 <ListItemSecondaryAction>
                                    <Typography variant="body2" fontWeight="bold">
                                       R$ {order.totalAmount.toFixed(2)}
                                    </Typography>
                                 </ListItemSecondaryAction>
                              </ListItem>

                              {order.orderItems.map((item) => (
                                 <ListItem key={item.id} sx={{ pl: 4 }}>
                                    <ListItemText
                                       primary={`${item.quantity}x ${item.menuItem.name}`}
                                       secondary={item.notes}
                                    />
                                    <ListItemSecondaryAction>
                                       <Typography variant="body2">
                                          R$ {(item.quantity * item.price).toFixed(2)}
                                       </Typography>
                                    </ListItemSecondaryAction>
                                 </ListItem>
                              ))}
                           </Box>
                        ))}
                     </List>

                     <Divider sx={{ my: 2 }} />

                     {/* Bill Calculation */}
                     <Box mb={3}>
                        <Typography variant="h6" gutterBottom>
                           Resumo da Conta
                        </Typography>

                        {(() => {
                           const summary = calculateAccountSummary(selectedAccount);

                           return (
                              <Box>
                                 <Box display="flex" justifyContent="space-between" mb={1}>
                                    <Typography>Subtotal:</Typography>
                                    <Typography>R$ {summary.subtotal.toFixed(2)}</Typography>
                                 </Box>

                                 <Box display="flex" justifyContent="space-between" mb={1}>
                                    <Typography>Taxa de Serviço ({(serviceChargeRate * 100).toFixed(0)}%):</Typography>
                                    <Typography>R$ {summary.serviceCharge.toFixed(2)}</Typography>
                                 </Box>

                                 {taxRate > 0 && (
                                    <Box display="flex" justifyContent="space-between" mb={1}>
                                       <Typography>Impostos ({(taxRate * 100).toFixed(1)}%):</Typography>
                                       <Typography>R$ {summary.tax.toFixed(2)}</Typography>
                                    </Box>
                                 )}

                                 <Divider sx={{ my: 1 }} />

                                 <Box display="flex" justifyContent="space-between">
                                    <Typography variant="h6" fontWeight="bold">
                                       TOTAL:
                                    </Typography>
                                    <Typography variant="h6" fontWeight="bold">
                                       R$ {summary.totalAmount.toFixed(2)}
                                    </Typography>
                                 </Box>
                              </Box>
                           );
                        })()}
                     </Box>

                     {/* Payment Method Selection */}
                     <FormControl fullWidth margin="normal">
                        <InputLabel>Método de Pagamento</InputLabel>
                        <Select
                           value={paymentMethod}
                           label="Método de Pagamento"
                           onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                           {PAYMENT_METHODS.map((method) => (
                              <MenuItem key={method.id} value={method.id}>
                                 <Box display="flex" alignItems="center" gap={1}>
                                    <span>{method.icon}</span>
                                    <span>{method.name}</span>
                                 </Box>
                              </MenuItem>
                           ))}
                        </Select>
                     </FormControl>

                     {/* Service Charge Rate */}
                     <TextField
                        fullWidth
                        margin="normal"
                        label="Taxa de Serviço (%)"
                        type="number"
                        value={serviceChargeRate * 100}
                        onChange={(e) => setServiceChargeRate(Number(e.target.value) / 100)}
                        inputProps={{ min: 0, max: 25, step: 1 }}
                     />

                     {/* Tax Rate */}
                     <TextField
                        fullWidth
                        margin="normal"
                        label="Taxa de Impostos (%)"
                        type="number"
                        value={taxRate * 100}
                        onChange={(e) => setTaxRate(Number(e.target.value) / 100)}
                        inputProps={{ min: 0, max: 15, step: 0.1 }}
                     />

                     {/* Notes */}
                     <TextField
                        fullWidth
                        margin="normal"
                        label="Observações (opcional)"
                        multiline
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Observações sobre o pagamento..."
                     />
                  </Box>
               )}
            </DialogContent>

            <DialogActions sx={{ p: 3 }}>
               <Button onClick={handleClosePaymentDialog} disabled={closing}>
                  Cancelar
               </Button>
               <Button
                  variant="outlined"
                  startIcon={<PrintIcon />}
                  onClick={handlePrintReceipt}
                  disabled={!paymentMethod || closing}
               >
                  Imprimir Conta
               </Button>
               <Button
                  variant="contained"
                  startIcon={<CheckCircleIcon />}
                  onClick={handleCloseAccount}
                  disabled={!paymentMethod || closing}
                  color="success"
               >
                  {closing ? <CircularProgress size={20} /> : "Fechar Conta"}
               </Button>
            </DialogActions>
         </Dialog>
      </Box>
   );
};

export default CloseAccountPage;