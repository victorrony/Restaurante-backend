import React, { useState, useEffect } from 'react';
import {
   Drawer,
   Box,
   Typography,
   IconButton,
   List,
   ListItem,
   Divider,
   Button,
   TextField,
   MenuItem,
   Select,
   FormControl,
   InputLabel,
   Chip,
   Avatar,
   Stack,
   Alert,
   Dialog,
   DialogTitle,
   DialogContent,
   DialogActions,
   CircularProgress,
   Tooltip,
   useTheme,
   useMediaQuery,
} from '@mui/material';
import {
   Close,
   Add,
   Remove,
   Delete,
   ShoppingCart,
   Restaurant,
   Edit,
   Send,
   People,
} from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import {
   closeDrawer,
   removeItem,
   updateQuantity,
   updateItemNotes,
   setTableInfo,
   setNotes,
   clearCart,
   submitOrder,
   clearError,
   selectCartItems,
   selectCartSubtotal,
   selectCartTotal,
   selectCartItemCount,
   selectIsDrawerOpen,
   selectTableInfo,
   selectCartNotes,
   selectCartLoading,
   selectCartError,
} from '../../store/slices/cartSlice';
import { fetchTables } from '../../store/slices/tablesSlice';
import { Table } from '../../types';

const CartDrawer: React.FC = () => {
   const dispatch = useDispatch();
   const theme = useTheme();
   const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

   // Redux state
   const isOpen = useSelector((state: RootState) => selectIsDrawerOpen(state));
   const items = useSelector((state: RootState) => selectCartItems(state));
   const subtotal = useSelector((state: RootState) => selectCartSubtotal(state));
   const total = useSelector((state: RootState) => selectCartTotal(state));
   const itemCount = useSelector((state: RootState) => selectCartItemCount(state));
   const tableInfo = useSelector((state: RootState) => selectTableInfo(state));
   const notes = useSelector((state: RootState) => selectCartNotes(state));
   const loading = useSelector((state: RootState) => selectCartLoading(state));
   const error = useSelector((state: RootState) => selectCartError(state));
   const tables = useSelector((state: RootState) => state.tables.items);
   const tablesLoading = useSelector((state: RootState) => state.tables.loading);

   // Local state
   const [showOrderDialog, setShowOrderDialog] = useState(false);
   const [selectedTableId, setSelectedTableId] = useState(tableInfo.tableId || '');
   const [customerCount, setCustomerCount] = useState(tableInfo.customerCount || 1);
   const [orderNotes, setOrderNotes] = useState(notes || '');

   // Load tables when drawer opens
   useEffect(() => {
      if (isOpen && tables.length === 0) {
         dispatch(fetchTables() as any);
      }
   }, [isOpen, dispatch, tables.length]);

   // Update local state when Redux state changes
   useEffect(() => {
      setSelectedTableId(tableInfo.tableId || '');
      setCustomerCount(tableInfo.customerCount || 1);
      setOrderNotes(notes || '');
   }, [tableInfo, notes]);

   const handleClose = () => {
      dispatch(closeDrawer());
   };

   const handleQuantityChange = (itemId: string, newQuantity: number) => {
      dispatch(updateQuantity({ itemId, quantity: newQuantity }));
   };

   const handleRemoveItem = (itemId: string) => {
      dispatch(removeItem(itemId));
   };

   const handleUpdateNotes = (itemId: string, notes: string) => {
      dispatch(updateItemNotes({ itemId, notes }));
   };

   const handleClearCart = () => {
      if (window.confirm('Tem certeza que deseja limpar o carrinho?')) {
         dispatch(clearCart());
      }
   };

   const handleProceedToOrder = () => {
      setShowOrderDialog(true);
   };

   const handleSubmitOrder = () => {
      // Validate required fields
      if (!selectedTableId) {
         return;
      }

      const selectedTable = tables.find((t: Table) => t.id === selectedTableId);
      if (!selectedTable) {
         return;
      }

      // Set table info and notes in Redux
      dispatch(setTableInfo({
         tableId: selectedTableId,
         tableNumber: selectedTable.number,
         customerCount,
      }));
      dispatch(setNotes(orderNotes));

      // Submit order
      dispatch(submitOrder() as any);
      setShowOrderDialog(false);
   };

   const handleCloseOrderDialog = () => {
      setShowOrderDialog(false);
      if (error) {
         dispatch(clearError());
      }
   };

   // Get available tables (only free tables)
   const availableTables = tables.filter((table: Table) => table.status === 'LIVRE');

   return (
      <>
         <Drawer
            anchor="right"
            open={isOpen}
            onClose={handleClose}
            sx={{
               '& .MuiDrawer-paper': {
                  width: isMobile ? '100%' : 400,
                  maxWidth: '100%',
               },
            }}
         >
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
               {/* Header */}
               <Box
                  sx={{
                     p: 2,
                     bgcolor: 'primary.main',
                     color: 'white',
                     display: 'flex',
                     alignItems: 'center',
                     justifyContent: 'space-between',
                  }}
               >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                     <ShoppingCart />
                     <Typography variant="h6" fontWeight="bold">
                        Carrinho
                     </Typography>
                     <Chip
                        label={`${itemCount} ${itemCount === 1 ? 'item' : 'itens'}`}
                        size="small"
                        sx={{
                           backgroundColor: 'rgba(255, 255, 255, 0.2)',
                           color: 'white',
                           fontWeight: 'bold',
                        }}
                     />
                  </Box>
                  <IconButton onClick={handleClose} sx={{ color: 'white' }}>
                     <Close />
                  </IconButton>
               </Box>

               {/* Cart Items */}
               <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
                  {items.length === 0 ? (
                     <Box
                        sx={{
                           display: 'flex',
                           flexDirection: 'column',
                           alignItems: 'center',
                           justifyContent: 'center',
                           height: '100%',
                           p: 3,
                           textAlign: 'center',
                        }}
                     >
                        <ShoppingCart
                           sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }}
                        />
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                           Carrinho vazio
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                           Adicione itens do menu para começar seu pedido
                        </Typography>
                     </Box>
                  ) : (
                     <List sx={{ p: 0 }}>
                        {items.map((item, index) => (
                           <React.Fragment key={item.id}>
                              <ListItem sx={{ flexDirection: 'column', alignItems: 'stretch', py: 2 }}>
                                 {/* Item Header */}
                                 <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1, width: '100%' }}>
                                    <Avatar
                                       src={item.menuItem.image}
                                       sx={{
                                          width: 50,
                                          height: 50,
                                          mr: 2,
                                          bgcolor: 'grey.200',
                                       }}
                                    >
                                       <Restaurant />
                                    </Avatar>
                                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                       <Typography variant="subtitle1" fontWeight="bold" noWrap>
                                          {item.menuItem.name}
                                       </Typography>
                                       <Typography variant="body2" color="text.secondary" noWrap>
                                          R$ {item.price.toFixed(2)}
                                       </Typography>
                                       {item.menuItem.category && (
                                          <Chip
                                             label={item.menuItem.category.name}
                                             size="small"
                                             variant="outlined"
                                             sx={{ mt: 0.5, fontSize: '0.7rem', height: 20 }}
                                          />
                                       )}
                                    </Box>
                                    <Tooltip title="Remover item">
                                       <IconButton
                                          size="small"
                                          color="error"
                                          onClick={() => handleRemoveItem(item.id)}
                                       >
                                          <Delete />
                                       </IconButton>
                                    </Tooltip>
                                 </Box>

                                 {/* Quantity Controls */}
                                 <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                       <IconButton
                                          size="small"
                                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                          disabled={item.quantity <= 1}
                                       >
                                          <Remove />
                                       </IconButton>
                                       <Typography
                                          variant="h6"
                                          sx={{
                                             mx: 2,
                                             minWidth: 40,
                                             textAlign: 'center',
                                             fontWeight: 'bold',
                                          }}
                                       >
                                          {item.quantity}
                                       </Typography>
                                       <IconButton
                                          size="small"
                                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                       >
                                          <Add />
                                       </IconButton>
                                    </Box>
                                    <Typography variant="h6" fontWeight="bold" color="primary">
                                       R$ {(item.price * item.quantity).toFixed(2)}
                                    </Typography>
                                 </Box>

                                 {/* Item Notes */}
                                 <TextField
                                    fullWidth
                                    size="small"
                                    placeholder="Observações para este item (opcional)"
                                    value={item.notes || ''}
                                    onChange={(e) => handleUpdateNotes(item.id, e.target.value)}
                                    InputProps={{
                                       startAdornment: <Edit sx={{ mr: 1, color: 'text.secondary' }} />,
                                    }}
                                    sx={{ mt: 1 }}
                                 />
                              </ListItem>
                              {index < items.length - 1 && <Divider />}
                           </React.Fragment>
                        ))}
                     </List>
                  )}
               </Box>

               {/* Footer */}
               {items.length > 0 && (
                  <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
                     {/* Totals */}
                     <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                           <Typography variant="body1">Subtotal:</Typography>
                           <Typography variant="body1" fontWeight="bold">
                              R$ {subtotal.toFixed(2)}
                           </Typography>
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                           <Typography variant="h6" fontWeight="bold">
                              Total:
                           </Typography>
                           <Typography variant="h6" fontWeight="bold" color="primary">
                              R$ {total.toFixed(2)}
                           </Typography>
                        </Box>
                     </Box>

                     {/* Action Buttons */}
                     <Stack spacing={1}>
                        <Button
                           variant="contained"
                           fullWidth
                           size="large"
                           onClick={handleProceedToOrder}
                           startIcon={<Send />}
                           sx={{
                              bgcolor: '#f97316',
                              '&:hover': { bgcolor: '#ea580c' },
                              py: 1.5,
                           }}
                        >
                           Fazer Pedido
                        </Button>
                        <Button
                           variant="outlined"
                           fullWidth
                           size="small"
                           onClick={handleClearCart}
                           color="error"
                           startIcon={<Delete />}
                        >
                           Limpar Carrinho
                        </Button>
                     </Stack>
                  </Box>
               )}
            </Box>
         </Drawer>

         {/* Order Confirmation Dialog */}
         <Dialog
            open={showOrderDialog}
            onClose={handleCloseOrderDialog}
            maxWidth="sm"
            fullWidth
            fullScreen={isMobile}
         >
            <DialogTitle>
               <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Restaurant />
                  Finalizar Pedido
               </Box>
            </DialogTitle>
            <DialogContent>
               {error && (
                  <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
                     {error}
                  </Alert>
               )}

               <Stack spacing={3} sx={{ mt: 1 }}>
                  {/* Table Selection */}
                  <FormControl fullWidth>
                     <InputLabel>Mesa *</InputLabel>
                     <Select
                        value={selectedTableId}
                        onChange={(e) => setSelectedTableId(e.target.value)}
                        label="Mesa *"
                        disabled={tablesLoading || loading}
                     >
                        {tablesLoading ? (
                           <MenuItem disabled>
                              <CircularProgress size={20} sx={{ mr: 1 }} />
                              Carregando mesas...
                           </MenuItem>
                        ) : availableTables.length === 0 ? (
                           <MenuItem disabled>Nenhuma mesa disponível</MenuItem>
                        ) : (
                           availableTables.map((table) => (
                              <MenuItem key={table.id} value={table.id}>
                                 Mesa {table.number} - Capacidade: {table.capacity} pessoas
                              </MenuItem>
                           ))
                        )}
                     </Select>
                  </FormControl>

                  {/* Customer Count */}
                  <TextField
                     fullWidth
                     type="number"
                     label="Número de Clientes"
                     value={customerCount}
                     onChange={(e) => setCustomerCount(Math.max(1, parseInt(e.target.value) || 1))}
                     InputProps={{
                        inputProps: { min: 1, max: 20 },
                        startAdornment: <People sx={{ mr: 1, color: 'text.secondary' }} />,
                     }}
                     disabled={loading}
                  />

                  {/* Order Notes */}
                  <TextField
                     fullWidth
                     multiline
                     rows={3}
                     label="Observações do Pedido (opcional)"
                     value={orderNotes}
                     onChange={(e) => setOrderNotes(e.target.value)}
                     placeholder="Alguma observação especial sobre o pedido..."
                     disabled={loading}
                  />

                  {/* Order Summary */}
                  <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                     <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                        Resumo do Pedido
                     </Typography>
                     <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">
                           {itemCount} {itemCount === 1 ? 'item' : 'itens'}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                           R$ {total.toFixed(2)}
                        </Typography>
                     </Box>
                     {selectedTableId && (
                        <Typography variant="body2" color="text.secondary">
                           Mesa: {tables.find((t: Table) => t.id === selectedTableId)?.number}
                        </Typography>
                     )}
                     {customerCount > 1 && (
                        <Typography variant="body2" color="text.secondary">
                           Clientes: {customerCount}
                        </Typography>
                     )}
                  </Box>
               </Stack>
            </DialogContent>
            <DialogActions sx={{ p: 3, gap: 1 }}>
               <Button onClick={handleCloseOrderDialog} disabled={loading}>
                  Cancelar
               </Button>
               <Button
                  variant="contained"
                  onClick={handleSubmitOrder}
                  disabled={!selectedTableId || loading}
                  startIcon={loading ? <CircularProgress size={18} /> : <Send />}
                  sx={{
                     bgcolor: '#f97316',
                     '&:hover': { bgcolor: '#ea580c' },
                  }}
               >
                  {loading ? 'Enviando...' : 'Confirmar Pedido'}
               </Button>
            </DialogActions>
         </Dialog>
      </>
   );
};

export default CartDrawer;