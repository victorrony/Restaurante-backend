import React from "react";
import {
   Box,
   Accordion,
   AccordionSummary,
   AccordionDetails,
   Typography,
   Avatar,
   Chip,
   Paper,
   Button,
   Grid,
   LinearProgress,
   Divider,
} from "@mui/material";
import {
   ExpandMore,
   PlayArrow,
   Done,
} from "@mui/icons-material";

interface OrderItem {
   name: string;
   quantity: number;
   prepTime: number;
   status: "waiting" | "preparing" | "ready";
}

interface KitchenOrder {
   id: string;
   table: number;
   items: OrderItem[];
   totalTime: number;
   priority: "urgent" | "high" | "normal";
   startTime: string;
   estimatedReady: string;
}

interface OrderQueueProps {
   orders: KitchenOrder[];
   onUpdateOrderStatus?: (orderId: string, status: string) => void;
   onUpdateItemStatus?: (orderId: string, itemIndex: number, status: string) => void;
}

const OrderQueue: React.FC<OrderQueueProps> = ({
   orders,
   onUpdateOrderStatus,
   onUpdateItemStatus
}) => {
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

   const getPriorityLabel = (priority: string) => {
      switch (priority) {
         case "urgent": return "URGENTE";
         case "high": return "ALTA";
         case "normal": return "NORMAL";
         default: return "N/A";
      }
   };

   return (
      <Box>
         <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ mb: 3 }}>
            Fila de Produção - Pedidos Ativos
         </Typography>

         {orders.map((order, index) => (
            <Accordion
               key={order.id}
               sx={{
                  mb: 2,
                  border: `2px solid ${getOrderPriorityColor(order.priority)}30`,
                  borderRadius: 2,
                  "&:before": { display: "none" },
                  boxShadow: `0 2px 8px ${getOrderPriorityColor(order.priority)}15`,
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
                           label={getPriorityLabel(order.priority)}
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
                     {order.items.map((item, itemIndex) => (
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
                                       onClick={() => onUpdateItemStatus?.(order.id, itemIndex, "preparing")}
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
                                       onClick={() => onUpdateItemStatus?.(order.id, itemIndex, "ready")}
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
                        disabled={!order.items.every(item => item.status === "ready")}
                        onClick={() => onUpdateOrderStatus?.(order.id, "completed")}
                        sx={{
                           borderColor: order.items.every(item => item.status === "ready") ? "#10b981" : undefined,
                           color: order.items.every(item => item.status === "ready") ? "#10b981" : undefined,
                        }}
                     >
                        Finalizar Pedido
                     </Button>
                  </Box>
               </AccordionDetails>
            </Accordion>
         ))}
      </Box>
   );
};

export default OrderQueue;