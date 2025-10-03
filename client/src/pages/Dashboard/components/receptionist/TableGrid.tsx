import React, { useState } from "react";
import {
   Box,
   Grid,
   Paper,
   Typography,
   Chip,
   CircularProgress,
   Dialog,
   DialogTitle,
   DialogContent,
   DialogActions,
   Button,
   MenuItem,
   Select,
   FormControl,
   InputLabel,
   TextField,
} from "@mui/material";
import { Table } from "../../../../types";
import {
   getTableStatusColor,
   getTableStatusText,
   getTableStatusBackground,
   calculateTableMetrics
} from "../../../../utils/tableUtils";

interface TableGridProps {
   tables: Table[];
   loading?: boolean;
   onTableClick?: (table: Table) => void;
   onTableStatusUpdate?: (tableId: string, status: Table["status"], capacity?: number) => Promise<void>;
   highlightedTables?: number[];
}

const TableGrid: React.FC<TableGridProps> = ({
   tables,
   loading = false,
   onTableClick,
   onTableStatusUpdate,
   highlightedTables = []
}) => {
   const [editDialog, setEditDialog] = useState<{ open: boolean; table: Table | null }>({
      open: false,
      table: null
   });
   const [updating, setUpdating] = useState<string | null>(null);

   const tableMetrics = calculateTableMetrics(tables);

   const handleTableClick = (table: Table) => {
      if (onTableClick) {
         onTableClick(table);
      } else {
         // Default behavior - open edit dialog
         setEditDialog({ open: true, table });
      }
   };

   const handleStatusUpdate = async (newStatus: Table["status"], newCapacity?: number) => {
      if (!editDialog.table || !onTableStatusUpdate) return;

      try {
         setUpdating(editDialog.table.id);
         await onTableStatusUpdate(
            editDialog.table.id,
            newStatus,
            newCapacity || editDialog.table.capacity
         );
         setEditDialog({ open: false, table: null });
      } catch (error) {
         console.error('Error updating table:', error);
      } finally {
         setUpdating(null);
      }
   };

   const closeDialog = () => {
      setEditDialog({ open: false, table: null });
   };

   return (
      <Box>
         <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" fontWeight="bold">
               Status das Mesas em Tempo Real
            </Typography>
            <Box display="flex" gap={2}>
               <Box display="flex" alignItems="center" gap={0.5}>
                  <Box sx={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: getTableStatusColor('LIVRE') }} />
                  <Typography variant="caption">
                     Livre ({tableMetrics.available})
                  </Typography>
               </Box>
               <Box display="flex" alignItems="center" gap={0.5}>
                  <Box sx={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: getTableStatusColor('OCUPADA') }} />
                  <Typography variant="caption">
                     Ocupada ({tableMetrics.occupied})
                  </Typography>
               </Box>
               <Box display="flex" alignItems="center" gap={0.5}>
                  <Box sx={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: getTableStatusColor('RESERVADA') }} />
                  <Typography variant="caption">
                     Reservada ({tableMetrics.reserved})
                  </Typography>
               </Box>
            </Box>
         </Box>

         {loading ? (
            <Grid container spacing={2}>
               {Array.from({ length: 8 }, (_, i) => (
                  <Grid item xs={6} sm={4} md={3} key={i}>
                     <Paper
                        sx={{
                           p: 2,
                           textAlign: "center",
                           backgroundColor: "#f8fafc",
                           border: "2px solid #e2e8f0",
                           borderRadius: 3,
                           height: 140,
                           display: 'flex',
                           alignItems: 'center',
                           justifyContent: 'center',
                        }}
                     >
                        <CircularProgress size={24} sx={{ color: "#10b981" }} />
                     </Paper>
                  </Grid>
               ))}
            </Grid>
         ) : (
            <Grid container spacing={2}>
               {tables.map((table) => (
                  <Grid item xs={6} sm={4} md={3} key={table.id}>
                     <Paper
                        onClick={() => handleTableClick(table)}
                        sx={{
                           p: 2,
                           textAlign: "center",
                           backgroundColor: getTableStatusBackground(table.status),
                           border: `2px solid ${getTableStatusColor(table.status)}`,
                           borderRadius: 3,
                           position: "relative",
                           transition: "all 0.3s ease",
                           cursor: "pointer",
                           opacity: updating === table.id ? 0.7 : 1,
                           "&:hover": {
                              transform: updating === table.id ? "none" : "scale(1.05)",
                              boxShadow: updating === table.id ? "none" : 3,
                           },
                           // Highlight para mesas atualizadas recentemente
                           ...(highlightedTables.includes(table.number) && {
                              animation: 'tableUpdate 3s ease-in-out',
                              '@keyframes tableUpdate': {
                                 '0%': {
                                    boxShadow: `0 0 0 0 ${getTableStatusColor(table.status)}`,
                                    transform: 'scale(1)',
                                 },
                                 '50%': {
                                    boxShadow: `0 0 0 8px ${getTableStatusColor(table.status)}40`,
                                    transform: 'scale(1.02)',
                                 },
                                 '100%': {
                                    boxShadow: `0 0 0 0 ${getTableStatusColor(table.status)}`,
                                    transform: 'scale(1)',
                                 },
                              },
                           }),
                        }}
                     >
                        {updating === table.id && (
                           <Box
                              sx={{
                                 position: "absolute",
                                 top: '50%',
                                 left: '50%',
                                 transform: 'translate(-50%, -50%)',
                                 zIndex: 2,
                              }}
                           >
                              <CircularProgress size={20} sx={{ color: getTableStatusColor(table.status) }} />
                           </Box>
                        )}

                        <Typography variant="h5" fontWeight="bold" mb={0.5}>
                           {table.number}
                        </Typography>

                        <Typography
                           variant="caption"
                           sx={{
                              color: getTableStatusColor(table.status),
                              fontWeight: "bold",
                              fontSize: "0.75rem",
                              display: "block",
                              mb: 0.5,
                           }}
                        >
                           {getTableStatusText(table.status)}
                        </Typography>

                        <Typography variant="caption" display="block" color="text.secondary" mb={0.5}>
                           Capacidade: {table.capacity} {table.capacity === 1 ? "pessoa" : "pessoas"}
                        </Typography>

                        {table.status === "OCUPADA" && (
                           <Chip
                              label="Em uso"
                              size="small"
                              sx={{
                                 backgroundColor: `${getTableStatusColor(table.status)}20`,
                                 color: getTableStatusColor(table.status),
                                 fontSize: '0.6rem',
                                 height: 20,
                              }}
                           />
                        )}

                        {table.status === "RESERVADA" && (
                           <Chip
                              label="Reservado"
                              size="small"
                              sx={{
                                 backgroundColor: `${getTableStatusColor(table.status)}20`,
                                 color: getTableStatusColor(table.status),
                                 fontSize: '0.6rem',
                                 height: 20,
                              }}
                           />
                        )}

                        {table.status === "MANUTENCAO" && (
                           <Chip
                              label="Manutenção"
                              size="small"
                              sx={{
                                 backgroundColor: `${getTableStatusColor(table.status)}20`,
                                 color: getTableStatusColor(table.status),
                                 fontSize: '0.6rem',
                                 height: 20,
                              }}
                           />
                        )}
                     </Paper>
                  </Grid>
               ))}
            </Grid>
         )}

         {/* Dialog para edição da mesa */}
         <Dialog open={editDialog.open} onClose={closeDialog} maxWidth="sm" fullWidth>
            <DialogTitle>
               Editar Mesa {editDialog.table?.number}
            </DialogTitle>
            <DialogContent>
               <Box sx={{ pt: 2 }}>
                  <Grid container spacing={3}>
                     <Grid item xs={12}>
                        <FormControl fullWidth>
                           <InputLabel>Status da Mesa</InputLabel>
                           <Select
                              value={editDialog.table?.status || 'LIVRE'}
                              label="Status da Mesa"
                              onChange={(e) => {
                                 if (editDialog.table) {
                                    setEditDialog({
                                       open: true,
                                       table: {
                                          ...editDialog.table,
                                          status: e.target.value as Table['status']
                                       }
                                    });
                                 }
                              }}
                           >
                              <MenuItem value="LIVRE">Livre</MenuItem>
                              <MenuItem value="OCUPADA">Ocupada</MenuItem>
                              <MenuItem value="RESERVADA">Reservada</MenuItem>
                              <MenuItem value="MANUTENCAO">Manutenção</MenuItem>
                           </Select>
                        </FormControl>
                     </Grid>
                     <Grid item xs={12}>
                        <TextField
                           fullWidth
                           type="number"
                           label="Capacidade"
                           value={editDialog.table?.capacity || 4}
                           onChange={(e) => {
                              const newCapacity = parseInt(e.target.value);
                              if (editDialog.table && newCapacity > 0) {
                                 setEditDialog({
                                    open: true,
                                    table: {
                                       ...editDialog.table,
                                       capacity: newCapacity
                                    }
                                 });
                              }
                           }}
                           inputProps={{ min: 1, max: 12 }}
                           helperText="Número máximo de pessoas que a mesa comporta"
                        />
                     </Grid>
                  </Grid>
               </Box>
            </DialogContent>
            <DialogActions>
               <Button onClick={closeDialog}>Cancelar</Button>
               <Button
                  onClick={() => handleStatusUpdate(
                     editDialog.table?.status || 'LIVRE',
                     editDialog.table?.capacity
                  )}
                  variant="contained"
                  disabled={updating !== null}
                  sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' } }}
               >
                  {updating ? 'Salvando...' : 'Salvar'}
               </Button>
            </DialogActions>
         </Dialog>
      </Box>
   );
};

export default TableGrid;